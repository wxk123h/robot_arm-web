"""Seven-axis NERO adapter for the bundled pyAgxArm SDK.

Public angles are degrees, gripper width millimetres, gripper force newtons.
Receive-only connections do not query firmware or configure the arm.
"""
import copy
import math
import sys
import threading
import time
from pathlib import Path
from .base import ArmState, FAULT_FLAGS
from ..config import ROOT
from ..kinematics import Kinematics
from ..safety import JOINT_LIMIT_EPSILON_DEG, ProgramError, finite, sdk_joint_limits, sdk_speed_percent, software_joint_limits

JOINT_IDS=(0x2A5,0x2A6,0x2A7,0x2A9)
SAFETY_IDS=(0x2A1,0x2A8,*range(0x261,0x268))

class NeroDriver:
    robot_id='nero'
    def __init__(self,can_name='can0',allow_motion=False,profile=None):
        self.can_name=can_name
        self.allow_motion=allow_motion
        self.profile=profile or {}
        self.joint_speed=sdk_speed_percent(self.profile.get('firmware_speed',20))
        self._applied_joint_speed=None
        kin=Kinematics(robot_id=self.robot_id)
        self._lower,self._upper=software_joint_limits(kin.lower,kin.upper)
        self.sdk=None
        self.gripper_sdk=None
        self.receipts={}
        self.lock=threading.RLock()
        self.stop_event=threading.Event()
        self.snapshot=ArmState(q=[0.]*7,source='nero',error='尚未收到 NERO 真实反馈')
        self.thread=None
        self.active=False
        self.halted=False
        self.halt_reason=None
        self.lease_deadline=0
        self.last_command=0
        self.commanded_joints=False
        self.commanded_gripper=False
        self.last_gripper_effort=0.
        self.last_firmware_query=0.
        self.firmware=None

    def connect(self):
        if not Path('/sys/class/net',self.can_name).exists():
            raise ProgramError('CAN_MISSING',f'没有检测到 {self.can_name}。')
        sdk_path=str(ROOT/'vendor/nero_sdk')
        if sdk_path not in sys.path:sys.path.insert(0,sdk_path)
        from pyAgxArm import create_agx_arm_config,AgxArmFactory
        config=create_agx_arm_config(robot='nero',
            firmeware_version=self.profile.get('firmware_profile','default'),
            channel=self.can_name,interface='socketcan',auto_connect=False,
            joint_limits=sdk_joint_limits(self._lower,self._upper))
        sdk=AgxArmFactory.create_arm(config)
        self.sdk=sdk
        self._applied_joint_speed=None
        self.gripper_sdk=sdk.init_effector(sdk.OPTIONS.EFFECTOR.AGX_GRIPPER)
        # Timestamp each bank independently. SDK aggregate timestamps can mask a
        # missing joint pair or a missing seventh joint.
        sdk._ctx.register_parser_packet_fun(self._received)
        sdk.connect()
        self.thread=threading.Thread(target=self._monitor,daemon=True,name='nero-feedback')
        self.thread.start()

    def _received(self,frame):
        if not frame.is_error_frame and not frame.is_remote_frame and frame.dlc==8:
            with self.lock:self.receipts[frame.arbitration_id]=time.monotonic()

    def _fresh(self,ids):
        return all(time.monotonic()-self.receipts.get(i,-1e9)<.1 for i in ids)

    def _read(self):
        stamps=self.receipts.copy()
        angles=self.sdk.get_joint_angles()
        status=self.sdk.get_arm_status()
        gripper=self.gripper_sdk.get_gripper_status()
        motors=[self.sdk.get_driver_states(i) for i in range(1,8)]
        errors=[]
        fresh=self._fresh(JOINT_IDS+SAFETY_IDS)
        if not fresh:errors.append('反馈不完整或超过 100 ms')
        q=self.snapshot.q
        width=self.snapshot.gripper
        if angles is not None:
            q=[math.degrees(x) for x in finite(angles.msg,7)]
        else:errors.append('缺少七轴关节反馈')
        if status is None:errors.append('缺少机械臂状态')
        else:
            msg=status.msg
            if msg.arm_status!=0:errors.append(f'机械臂状态 {msg.arm_status}')
            # 按现场要求取消示教模式拦截，由操作员确认本体状态。
            if msg.err_code:errors.append(f'机械臂错误码 {msg.err_code}')
        for i,motor in enumerate(motors,1):
            if motor is None:errors.append(f'缺少 J{i} 驱动状态');continue
            for flag in FAULT_FLAGS:
                if getattr(motor.msg.foc_status,flag,False):errors.append(f'J{i} {flag}')
        if gripper is None:errors.append('缺少夹爪反馈')
        elif gripper.msg.mode!='width':errors.append('夹爪未使用宽度反馈模式')
        else:
            width=float(finite([gripper.msg.value],1)[0])*1000
            for flag in (*FAULT_FLAGS,'sensor_status'):
                if getattr(gripper.msg.foc_status,flag,False):errors.append(f'夹爪 {flag}')
        age=max(time.monotonic()-self.receipts.get(i,-1e9) for i in JOINT_IDS)*1000
        joint_stamp=min(stamps[i] for i in JOINT_IDS) if all(i in stamps for i in JOINT_IDS) else None
        return ArmState(joint_received_at=joint_stamp,gripper_received_at=stamps.get(0x2A8) if gripper and gripper.msg.mode=='width' else None,q=q,gripper=width,enabled=fresh and all(
            motor is not None and motor.msg.foc_status.driver_enable_status for motor in motors),
            connected=fresh and angles is not None and status is not None and gripper is not None,
            error='；'.join(errors) or None,feedback_age_ms=round(age,1) if age<1e8 else None,
            firmware=self.firmware,source='nero',hz=angles.hz if angles else 0,
            temperatures=[m.msg.motor_temp for m in motors if m],
            currents=[m.msg.bus_current for m in motors if m],
            gripper_feedback_age_ms=(time.monotonic()-self.receipts[0x2A8])*1000 if gripper and gripper.msg.mode=='width' and 0x2A8 in self.receipts else None,
            gripper_effort=getattr(gripper.msg,'force',None) if gripper else None,gripper_effort_unit='N',
            gripper_enabled=getattr(gripper.msg.foc_status,'driver_enable_status',None) if gripper else None,
            gripper_status_code=getattr(gripper.msg,'status_code',None) if gripper else None,
            gripper_fault=any(getattr(gripper.msg.foc_status,flag,False) for flag in (*FAULT_FLAGS,'sensor_status')) if gripper else None)

    def _monitor(self):
        while not self.stop_event.wait(.005):
            try:
                if self.allow_motion and time.monotonic()-self.last_firmware_query>1:
                    self.last_firmware_query=time.monotonic()
                    value=self.sdk.get_firmware(timeout=0.)
                    if value:self.firmware=value.get('software_version')
                with self.lock:
                    self.snapshot=self._read()
                    if self.active and (self.snapshot.error or time.monotonic()>self.lease_deadline
                                        or time.monotonic()-self.last_command>.3):
                        self.halt_reason=self.snapshot.error or '心跳或指令超过 300 ms'
                        self.hold()
                        self.halted=True
            except Exception as exc:
                with self.lock:
                    self.snapshot.error=f'NERO 反馈读取失败：{exc}'
                    self.halted=True
                    self.active=False

    def read_state(self):
        with self.lock:return copy.deepcopy(self.snapshot).refresh_ages(time.monotonic())
    def renew_lease(self):self.lease_deadline=time.monotonic()+.3

    def _guard(self,enabled=True):
        if not self.allow_motion or self.profile.get('commissioned') is not True:
            raise ProgramError('MOTION_LOCKED','NERO 真机运动未开放。')
        if self.halted:raise ProgramError('DRIVER_HALTED',self.halt_reason or 'NERO 驱动已锁止。')
        if self.snapshot.firmware!=self.profile.get('firmware_version') or not self.snapshot.firmware:
            raise ProgramError('FIRMWARE_CHANGED','NERO 实际固件与验收配置不匹配或尚未读到。')
        if time.monotonic()>self.lease_deadline:raise ProgramError('LEASE_EXPIRED','控制心跳已过期。')
        if not self._fresh(JOINT_IDS+SAFETY_IDS) or self.snapshot.stale_control_sample(time.monotonic()) or self.snapshot.error or not self.snapshot.connected:
            raise ProgramError('FEEDBACK_STALE',self.snapshot.error or 'NERO 反馈不完整。')
        if enabled and not self.snapshot.enabled:raise ProgramError('NOT_ENABLED','七轴尚未全部使能。')

    def _write_joint_target(self,q):
        if self._applied_joint_speed != self.joint_speed:
            self.sdk.set_speed_percent(self.joint_speed)
            self._applied_joint_speed=self.joint_speed
        self.sdk.move_j([math.radians(x) for x in q])

    def enable(self):
        with self.lock:
            self._guard(False)
            q=self.check_joint_target(self.snapshot.q)
            self._applied_joint_speed=None
            self._write_joint_target(q)
            # The SDK's v112+ enable() waits for feedback while this adapter
            # holds its snapshot lock. Send the same bounded enable frame and
            # let Runtime's asynchronous enable wait observe fresh feedback.
            self.sdk._send_msg(self.sdk._MSG_MotorEnableDisableConfig(joint_index=8,enable_flag=2))
            self.commanded_joints=True
            self.active=True
            self.last_command=time.monotonic()
    def disable(self):
        with self.lock:
            self._guard(False)
            self.sdk._send_msg(self.sdk._MSG_MotorEnableDisableConfig(joint_index=8,enable_flag=1))
            self.active=False
    def check_joint_target(self,q):
        q=finite(q,7)
        if ((q<self._lower-JOINT_LIMIT_EPSILON_DEG)|(q>self._upper+JOINT_LIMIT_EPSILON_DEG)).any():
            raise ProgramError('JOINT_LIMIT','角度超出 NERO 软件关节范围，请核对现场零点和关节方向。')
        return q

    def send_joints(self,q):
        q=self.check_joint_target(q)
        with self.lock:
            self._guard()
            self._write_joint_target(q)
            self.last_command=time.monotonic()
            self.active=True
            self.commanded_joints=True
    def send_gripper(self,width,effort):
        with self.lock:
            self._guard()
            self._write_gripper(width,effort)

    def send_gripper_only(self,width,effort):
        with self.lock:
            self._guard(False)
            self.commanded_joints=False
            self._write_gripper(width,effort)

    def _write_gripper(self,width,effort):
        width,effort=finite([width,effort],2)
        if self.snapshot.gripper_fault:raise ProgramError('GRIPPER_FAULT','夹爪反馈报告故障。')
        self.gripper_sdk.move_gripper_m(float(width)/1000,float(effort))
        self.last_command=time.monotonic();self.active=True;self.commanded_gripper=True
        self.last_gripper_effort=float(effort)

    def keepalive(self):self.last_command=time.monotonic()
    def hold(self):
        with self.lock:
            active=self.active
            self.active=False
            try:
                if (not active or not self.allow_motion or not self.sdk or self.snapshot.error or
                        self.snapshot.stale_control_sample(time.monotonic()) or not (self._fresh(JOINT_IDS+SAFETY_IDS))):
                    return
                if self.commanded_joints and self.snapshot.enabled:
                    self.sdk.move_j([math.radians(x) for x in self.snapshot.q])
                if self.commanded_gripper and self.snapshot.gripper_enabled is True and not self.snapshot.gripper_fault:
                    self.gripper_sdk.move_gripper_m(self.snapshot.gripper/1000,self.last_gripper_effort)
            finally:
                self.commanded_joints=False;self.commanded_gripper=False

    def clear_halt(self):
        with self.lock:
            self.halted=False;self.halt_reason=None;self.active=False
    def reconnect_receive(self):
        if self.active:
            self.hold();self.halted=True;self.halt_reason='通信重连，旧程序已锁止'
        self.sdk.disconnect()
        with self.lock:
            self.receipts.clear()
            self.firmware=None
            self._applied_joint_speed=None
        if not self.stop_event.is_set():self.sdk.connect()
    def close(self):
        self.hold()
        self.stop_event.set()
        if self.thread and self.thread.is_alive():self.thread.join(.3)
        if self.sdk:self.sdk.disconnect()
