"""MIDI 专用基类：保留 piper_sdk 适配层，只给 MIDI 单臂映射使用。"""
import copy,json,threading,time,re
from pathlib import Path
from .base import ArmState, FAULT_FLAGS
from ..safety import ProgramError, sdk_speed_percent

JOINT_IDS=(0x2A5,0x2A6,0x2A7)
SAFETY_IDS=(0x2A1,0x2A8,*range(0x261,0x267))

class PiperDriver:
    sdk_interface_name="C_PiperInterface_V2"
    robot_id="piper"
    def __init__(self,can_name='can0',allow_motion=False,profile=None):
        self.can_name=can_name;self.allow_motion=allow_motion;self.profile=profile or {}
        self.joint_speed=sdk_speed_percent(self.profile.get('firmware_speed',30))
        self.sdk=None;self.receipts={};self.lock=threading.RLock();self.stop_event=threading.Event()
        self.role_ack_at=None
        self.snapshot=ArmState(source='piper',error='尚未收到真实反馈')
        self.active=False;self.halted=False;self.halt_reason=None;self.lease_deadline=0;self.last_command=0
        self.commanded_joints=False;self.commanded_gripper=False;self.last_gripper_effort=0
        self.thread=threading.Thread(target=self._monitor,daemon=True,name='piper-feedback-200hz')
    def connect(self):
        if not Path('/sys/class/net',self.can_name).exists():
            raise ProgramError('CAN_MISSING',f'没有检测到 {self.can_name}。请插好 USB-CAN，按手册激活后重试。')
        import piper_sdk
        interface=getattr(piper_sdk,self.sdk_interface_name)
        driver=self
        class TimedInterface(interface):
            def ParseCANFrame(self,msg):
                result=super().ParseCANFrame(msg)
                if not msg.is_error_frame and not msg.is_remote_frame and not msg.is_extended_id and msg.dlc==8:
                    received=time.monotonic()
                    driver.receipts[msg.arbitration_id]=received
                    if msg.arbitration_id==0x476 and len(msg.data)>=2 and msg.data[0]==0x70:
                        driver.role_ack_at=received
                return result
        self.sdk=TimedInterface(self.can_name,can_auto_init=True)
        # Default ConnectPort performs query/config initialization. Disable it explicitly.
        self.sdk.ConnectPort(piper_init=False)
        # Read-only firmware query (0x4AF). Needed so the V2/V3 guard can actually see the
        # firmware string; without it GetPiperFirmwareVersion() always returns -0x4AF.
        # Observe-only mode keeps the promise of sending nothing.
        if self.allow_motion:self.sdk.SearchPiperFirmwareVersion()
        self.thread.start()
    def _fresh(self,ids,limit):
        now=time.monotonic();return all(now-self.receipts.get(i,-1e9)<limit for i in ids)
    def _read(self):
        stamps=self.receipts.copy()
        j=copy.deepcopy(self.sdk.GetArmJointMsgs());g=copy.deepcopy(self.sdk.GetArmGripperMsgs())
        a=copy.deepcopy(self.sdk.GetArmStatus());lo=copy.deepcopy(self.sdk.GetArmLowSpdInfoMsgs())
        motors=[getattr(lo,f'motor_{i}') for i in range(1,7)]
        fresh=self._fresh(JOINT_IDS,.1) and self._fresh(SAFETY_IDS,.1)
        errors=[]
        if not fresh:errors.append('反馈不完整或超过 100 ms；已禁止下发')
        if a.arm_status.err_code:errors.append(f'机械臂错误码 {a.arm_status.err_code}')
        if a.arm_status.arm_status not in (0,):errors.append(f'机械臂状态码 {a.arm_status.arm_status}')
        # 按现场要求取消示教模式拦截：部分固件退出示教后仍长时间回报 ctrl_mode=0x02，
        # 由操作员确认本体已退出示教。其余安全判定保持生效。
        for i,m in enumerate(motors):
            for flag in FAULT_FLAGS:
                if getattr(m.foc_status,flag):errors.append(f'J{i+1} {flag}')
        fw=self.sdk.GetPiperFirmwareVersion()
        now=time.monotonic()
        age=max(now-self.receipts.get(i,-1e9) for i in JOINT_IDS)*1000
        grip_stamp=stamps.get(0x2A8)
        grip=g.gripper_state
        grip_code=getattr(grip,'status_code',None) if grip_stamp is not None else None
        torque=getattr(grip,'grippers_effort',None) if grip_stamp is not None else None
        joint_stamp=min(stamps[i] for i in JOINT_IDS) if all(i in stamps for i in JOINT_IDS) else None
        return ArmState(joint_received_at=joint_stamp,gripper_received_at=stamps.get(0x2A8),q=[getattr(j.joint_state,f'joint_{i}')/1000 for i in range(1,7)],gripper=g.gripper_state.grippers_angle/1000,
            enabled=fresh and all(m.foc_status.driver_enable_status for m in motors),connected=fresh,error='；'.join(errors) or None,
            feedback_age_ms=round(age,1) if age<1e8 else None,temperatures=[m.motor_temp for m in motors],currents=[m.bus_current/1000 for m in motors],
            firmware=fw if isinstance(fw,str) else None,hz=j.Hz,source='piper',
            gripper_feedback_age_ms=(now-grip_stamp)*1000 if grip_stamp is not None else None,
            gripper_effort=torque/1000 if torque is not None else None,gripper_effort_unit='N·m',
            gripper_enabled=bool(grip_code & 0x40) if grip_code is not None else None,
            gripper_fault=bool(grip_code & 0x3F) if grip_code is not None else None,gripper_status_code=grip_code)
    def _monitor(self):
        while not self.stop_event.wait(.005):
            try:
                self.snapshot=self._read()
                if self.active and (self.snapshot.error or time.monotonic()>self.lease_deadline or time.monotonic()-self.last_command>.3):
                    self.halt_reason=self.snapshot.error or '控制心跳或下发线程超过 300 ms';self.hold();self.halted=True
            except Exception as exc:
                self.snapshot.error=f'读取反馈失败：{exc}';self.halted=True;self.active=False
    def read_state(self):return copy.deepcopy(self.snapshot).refresh_ages(time.monotonic())
    def renew_lease(self):self.lease_deadline=time.monotonic()+.3
    def _guard(self,enabled=True):
        if not self.allow_motion or self.profile.get('protocol')!='V2' or self.profile.get('commissioned') is not True:
            raise ProgramError('MOTION_LOCKED','真机运动未开放。请完成硬件验收配置，再用 --allow-motion 启动。')
        if self.halted:raise ProgramError('DRIVER_HALTED',self.halt_reason or '驱动已锁止，需明确解除后重新预演。')
        actual=re.search(r'(\d+)\.(\d+)-(\d+)',self.snapshot.firmware or '')
        if not actual:
            # Re-ask once per guard failure; the answer arrives asynchronously.
            if self.sdk is not None and hasattr(self.sdk,'SearchPiperFirmwareVersion'):self.sdk.SearchPiperFirmwareVersion()
            raise ProgramError('FIRMWARE_UNKNOWN','尚未读到机械臂固件版本，无法确认是 V2 协议。请稍候 1 秒重试；仍失败请检查 CAN 接线。')
        expected=re.search(r'(\d+)\.(\d+)-(\d+)',self.profile.get('firmware_version',''))
        if tuple(map(int,actual.groups()))>=(1,8,8) or not expected or actual.groups()!=expected.groups():
            raise ProgramError('FIRMWARE_CHANGED','实际固件与已验收的 V2 配置不匹配。请重新核对，禁止继续运动。')
        if time.monotonic()>self.lease_deadline:raise ProgramError('LEASE_EXPIRED','控制心跳已过期。')
        if not self._fresh(JOINT_IDS+SAFETY_IDS,.1) or self.snapshot.stale_control_sample(time.monotonic()) or self.snapshot.error:
            raise ProgramError('FEEDBACK_STALE',self.snapshot.error or '反馈已过期。')
        if enabled and not self.snapshot.enabled:raise ProgramError('NOT_ENABLED','六轴尚未全部使能。')
    def _joint_units(self,q):
        return [int(round(x*1000)) for x in q]
    def enable(self):
        with self.lock:
            self._guard(False)
            # Seed the target from fresh feedback before enable to avoid a retained old target.
            self.sdk.JointCtrl(*self._joint_units(self.snapshot.q))
            self.sdk.MotionCtrl_2(0x01,0x01,self.joint_speed,0x00)
            self.commanded_joints=True;self.active=True;self.last_command=time.monotonic();self.sdk.EnableArm(7)
    def disable(self):
        with self.lock:
            self._guard(False);self.sdk.DisableArm(7);self.active=False
    def send_joints(self,q):
        with self.lock:
            self._guard();self.sdk.MotionCtrl_2(0x01,0x01,self.joint_speed,0x00)
            self.sdk.JointCtrl(*self._joint_units(q));self.last_command=time.monotonic();self.active=True;self.commanded_joints=True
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
        if self.snapshot.gripper_fault:raise ProgramError('GRIPPER_FAULT','夹爪反馈报告故障。')
        self.sdk.GripperCtrl(int(round(width*1000)),int(round(effort*1000)),0x01,0)
        self.last_command=time.monotonic();self.active=True;self.commanded_gripper=True
        self.last_gripper_effort=int(round(effort*1000))

    def keepalive(self):
        # Used during wait/pause; a fresh heartbeat cannot mask a stalled interpreter.
        self.last_command=time.monotonic()
    def hold(self):
        with self.lock:
            active=self.active
            self.active=False
            try:
                if (not active or not self.allow_motion or not self.sdk or self.snapshot.error or
                        self.snapshot.stale_control_sample(time.monotonic()) or not (self._fresh(JOINT_IDS+SAFETY_IDS,.1))):
                    return
                if self.commanded_joints and self.snapshot.enabled:
                    self.sdk.JointCtrl(*self._joint_units(self.snapshot.q))
                if self.commanded_gripper and self.snapshot.gripper_enabled is True and not self.snapshot.gripper_fault:
                    self.sdk.GripperCtrl(int(round(self.snapshot.gripper*1000)),self.last_gripper_effort,0x01,0)
            finally:
                self.commanded_joints=False;self.commanded_gripper=False

    def clear_halt(self):
        with self.lock:self.halted=False;self.halt_reason=None;self.active=False
    def reconnect_receive(self):
        """Reopen receive transport only. A running program is never resumed."""
        with self.lock:
            if self.active:
                self.hold();self.halted=True;self.halt_reason='通信重连，旧程序已锁止'
            self.sdk.DisconnectPort()
            self.receipts.clear()
        self.stop_event.wait(.15)
        if not self.stop_event.is_set():self.sdk.ConnectPort(can_init=True,piper_init=False)
    def close(self):
        self.hold();self.stop_event.set()
        if self.thread.is_alive():self.thread.join(.3)
        if self.sdk:self.sdk.DisconnectPort()
