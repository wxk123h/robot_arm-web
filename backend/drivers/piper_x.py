"""PiPER X adapter. Passive observation only binds a receive socket and feeds offline SDK parsers."""
import copy
import math
import socket
import struct
import sys
import threading
import time
from collections import deque
from pathlib import Path

from ..config import ROOT
from ..kinematics import Kinematics
from ..safety import JOINT_LIMIT_EPSILON_DEG, SDK_SPEED_MAX, ProgramError, finite, sdk_joint_limits, sdk_speed_percent, software_joint_limits
from .base import ArmState, FAULT_FLAGS

JOINT_IDS = (0x2A5, 0x2A6, 0x2A7)
FLANGE_IDS = (0x2A2, 0x2A3, 0x2A4)
MOTOR_IDS = tuple(range(0x261, 0x267))
REQUIRED_IDS = (*JOINT_IDS, 0x2A1, 0x2A8, *MOTOR_IDS)
FRAME = struct.Struct('=IB3x8s')
FRESH_S = .1


def load_sdk():
    sdk_path = str(ROOT/'vendor/nero_sdk')
    if sdk_path not in sys.path:
        sys.path.insert(0, sdk_path)
    import pyAgxArm
    return pyAgxArm


PIPER_SOURCES = {
    'piper': ROOT/'vendor/piper_description.original.urdf',
    'piper_x': ROOT/'frontend/public/urdf/piper_x/piper_x.urdf',
}


def validate_profile(profile):
    required = ('zero_alignment', 'tcp_calibrated', 'physical_estop_reachable', 'hold_behavior_verified', 'workspace_clear')
    robot = profile.get('robot_id')
    if robot not in PIPER_SOURCES:
        raise RuntimeError('pyAgxArm 驱动只支持 PiPER 与 PiPER X 机型。')
    if (profile.get('commissioned') is not True or profile.get('sdk_version') != '1.0.0' or
            not profile.get('operator') or
            not all(profile.get('checks', {}).get(check) is True for check in required)):
        raise RuntimeError('PiPER 的独立硬件验收记录不完整。')
    from hashlib import sha256
    expected = sha256(PIPER_SOURCES[robot].read_bytes()).hexdigest()
    if profile.get('model_sha256') != expected:
        raise RuntimeError('PiPER 硬件模型哈希与所选机型不匹配。')
    try:
        fw = load_sdk().resolve_firmware_profile(robot, profile.get('firmware_version'))
    except (ValueError, TypeError) as exc:
        raise RuntimeError('PiPER 固件版本需填写现场核实的 S-V 版本号。') from exc
    if profile.get('firmware_profile') != fw:
        raise RuntimeError('PiPER 固件版本与 SDK 选择档位不一致。')
    speed = profile.get('firmware_speed', 20)
    if type(speed) is not int or not 1 <= speed <= SDK_SPEED_MAX:
        raise RuntimeError('PiPER 验收速度应在 1～50% 之间。')


class ReceiveOnlyCAN:
    """No send API. No SDK transport, interface activation, firmware query, or startup frames."""
    def __init__(self, interface, on_frame):
        self._closed = threading.Event()
        self._socket = socket.socket(socket.AF_CAN, socket.SOCK_RAW, socket.CAN_RAW)
        try:
            self._socket.settimeout(.1)
            self._socket.bind((interface,))
        except BaseException:
            self._socket.close()
            raise
        self._on_frame = on_frame
        self._thread = threading.Thread(target=self._read, daemon=True, name='piper-x-can-rx')
        self._thread.start()

    def _read(self):
        import can
        while not self._closed.is_set():
            try:
                data = self._socket.recv(FRAME.size)
            except socket.timeout:
                continue
            except OSError:
                break
            if len(data) != FRAME.size:
                continue
            can_id, dlc, payload = FRAME.unpack(data)
            if can_id > 0x7FF or dlc != 8:
                continue
            try:
                self._on_frame(can.Message(arbitration_id=can_id, data=payload, is_extended_id=False))
            except (ValueError, IndexError, TypeError, struct.error):
                # Reject malformed input without refreshing timestamps for this bank.
                continue

    def close(self):
        self._closed.set()
        self._socket.close()
        self._thread.join(.3)


class PiperXDriver:
    robot_id = 'piper_x'

    def __init__(self, can_name='can0', allow_motion=False, profile=None, *, clock=time.monotonic):
        self.can_name, self.allow_motion, self.profile = can_name, allow_motion, profile or {}
        self.robot_id = self.profile.get('robot_id', 'piper_x')
        self.gripper_effort_unit = 'N·m' if self.robot_id == 'piper' else 'N'
        self.manual_gripper_effort_limit = 3.0 if self.robot_id == 'piper' else None
        self.manual_gripper_effort_default = 1.0 if self.robot_id == 'piper' else None
        kin=Kinematics(robot_id=self.robot_id)
        self._gripper_width_limits=kin.profile.get('gripper_command_limits',(0,kin.profile['gripper_max']))
        self._lower,self._upper=software_joint_limits(kin.lower,kin.upper)
        self._clock = clock
        self.lock = threading.RLock()
        self._connection_lock = threading.Lock()
        self._transitioning = False
        self._snapshot_guard_received_at = None
        self.stop_event = threading.Event()
        self.receipts = {}
        self.frame_times = deque(maxlen=80)
        self.ack_at = None
        self.sdk = self.gripper_sdk = self.reader = self.thread = None
        self.joint_speed = sdk_speed_percent(self.profile.get('firmware_speed',20))
        self._applied_joint_speed = None
        self.firmware = self.halt_reason = None
        self.lease_deadline = self.last_command = self.last_query = 0.
        self.active = self.halted = self.commanded_joints = self.commanded_gripper = False
        self.last_gripper_effort = 0.
        self.snapshot = ArmState(q=[0.]*6, source=self.robot_id, error=f'等待 {self.robot_id} 真实反馈')

    def _make_sdk(self):
        lib = load_sdk()
        cfg = lib.create_agx_arm_config(robot=self.robot_id, firmeware_version=self.profile.get('firmware_profile','default'),
                                        channel=self.can_name, interface='socketcan', auto_connect=False,
                                        joint_limits=sdk_joint_limits(self._lower,self._upper))
        self.sdk = lib.AgxArmFactory.create_arm(cfg)
        self._applied_joint_speed = None
        self.gripper_sdk = self.sdk.init_effector(self.sdk.OPTIONS.EFFECTOR.AGX_GRIPPER)
        self.sdk._ctx.register_parser_packet_fun(self._received)

    def _received(self, frame):
        if frame.is_error_frame or frame.is_remote_frame or frame.is_extended_id or frame.dlc != 8:
            return
        now = self._clock()
        with self.lock:
            self.receipts[frame.arbitration_id] = now
            if frame.arbitration_id == JOINT_IDS[0]:
                self.frame_times.append(now)
            if frame.arbitration_id == 0x476 and frame.data[0] == 0x70:
                self.ack_at = now

    def ingest(self, frame):
        """Decode an incoming CAN frame with the selected official X arm and gripper parsers."""
        if frame.is_error_frame or frame.is_remote_frame or frame.is_extended_id or frame.dlc != 8:
            return
        with self.lock:
            self.sdk._ctx._run_parser_packet_funs(frame)

    def _close_transport(self):
        reader,self.reader=self.reader,None
        if reader is not None:
            reader.close()
        if self.allow_motion and self.sdk is not None:
            self._disconnect_writer()

    def _connect_writer(self):
        self.sdk.connect()

    def _disconnect_writer(self):
        self.sdk.disconnect()

    def _poll_firmware(self):
        firmware=self.sdk.get_firmware(timeout=0.)
        if firmware:self.firmware=firmware.get('software_version')

    def _open_transport(self):
        # Called under _connection_lock. A fresh parser cannot retain firmware
        # bytes or old joint pairs after a USB adapter is replaced/reconnected.
        self._make_sdk()
        if self.stop_event.is_set():return False
        try:
            if self.allow_motion:
                self._connect_writer()
            else:
                # The offline SDK has no comm object. Only the independent receiver sees the bus.
                self.reader=ReceiveOnlyCAN(self.can_name,self.ingest)
            if self.stop_event.is_set():
                self._close_transport()
                return False
            return True
        except Exception:
            self._close_transport()
            raise

    def connect(self):
        with self._connection_lock:
            if self.stop_event.is_set() or (self.thread is not None and self.thread.is_alive()):return
            self._transitioning=True
            try:
                if self._open_transport():
                    self.thread=threading.Thread(target=self._monitor,daemon=True,name='piper-x-state')
                    self.thread.start()
            finally:
                self._transitioning=False

    def _bank_received_at(self,ids):
        if not all(i in self.receipts for i in ids):return None
        return min(self.receipts[i] for i in ids)

    def _age(self, ids):
        received=self._bank_received_at(ids)
        return None if received is None else max(0.,(self._clock()-received)*1000)

    def _fresh_snapshot(self):
        captured=self._snapshot_guard_received_at
        return captured is not None and 0 <= self._clock()-captured < FRESH_S

    def _fresh(self, ids):
        age = self._age(ids)
        return age is not None and age < FRESH_S*1000

    def _read(self):
        angles, flange = self.sdk.get_joint_angles(), self.sdk.get_flange_pose()
        status = self.sdk.get_arm_status()
        grip = self.gripper_sdk.get_gripper_status()
        motors = [self.sdk.get_driver_states(i) for i in range(1,7)]
        q = self.snapshot.q if angles is None else [math.degrees(x) for x in finite(angles.msg,6)]
        width = self.snapshot.gripper
        gripper_fault = None
        effort = code = grip_enabled = None
        errors = []
        age = self._age(JOINT_IDS)
        connected = angles is not None and self._fresh(JOINT_IDS)
        if not connected:
            errors.append('六轴关节反馈不完整或超过 100 ms')
        if grip is not None:
            g = grip.msg
            code = g.status_code
            gripper_fault = any(getattr(g.foc_status, flag, False) for flag in (*FAULT_FLAGS,'sensor_status'))
            grip_enabled = g.foc_status.driver_enable_status
            if g.mode == 'width':
                width = float(finite([g.value],1)[0])*1000
                effort = float(finite([g.force],1)[0])
            else:
                errors.append('夹爪反馈为角度模式，宽度未知')
            if gripper_fault:errors.append(f'夹爪故障 0x{code:02X}')
        if not self._fresh((0x2A8,)):errors.append('夹爪反馈不完整或超过 100 ms')
        if status and self._fresh((0x2A1,)) and (status.msg.arm_status or status.msg.err_code):
            errors.append(f'机械臂状态 {status.msg.arm_status}，错误码 {status.msg.err_code}')
        if any(self._fresh((i,)) and m and any(getattr(m.msg.foc_status,f,False) for f in FAULT_FLAGS)
               for i,m in zip(MOTOR_IDS,motors)):
            errors.append('关节驱动器报告故障')
        if self.allow_motion:
            if not self._fresh(REQUIRED_IDS):errors.append('执行所需的驱动及状态反馈不完整或超过 100 ms')
            # 按现场要求取消示教模式拦截：部分固件退出示教后仍长时间回报 ctrl_mode=0x02。
            if status is None:errors.append('缺少控制状态')
        complete_motors = self._fresh(MOTOR_IDS) and all(motors)
        enabled = complete_motors and all(m.msg.foc_status.driver_enable_status for m in motors)
        state = ArmState(q=q, gripper=width, enabled=bool(enabled), connected=connected, source=self.robot_id,
                         error='；'.join(errors) or None, feedback_age_ms=age, firmware=self.firmware,
                         currents=[m.msg.bus_current for m in motors] if complete_motors else [],
                         temperatures=[m.msg.motor_temp for m in motors] if complete_motors else [])
        if len(self.frame_times)>1 and self.frame_times[-1]>self.frame_times[0] and connected:
            state.hz=(len(self.frame_times)-1)/(self.frame_times[-1]-self.frame_times[0])
        state.joint_received_at=self._bank_received_at(JOINT_IDS) if angles is not None else None
        state.gripper_received_at=self._bank_received_at((0x2A8,)) if grip and grip.msg.mode=='width' else None
        state.flange_received_at=self._bank_received_at(FLANGE_IDS) if flange is not None else None
        state.gripper_feedback_age_ms=self._age((0x2A8,)) if state.gripper_received_at is not None else None
        state.gripper_effort=effort
        state.gripper_effort_unit=self.gripper_effort_unit
        state.gripper_enabled=grip_enabled
        state.gripper_fault=gripper_fault
        state.gripper_status_code=code
        state.flange_feedback_age_ms=self._age(FLANGE_IDS)
        if flange is not None and state.flange_feedback_age_ms is not None:
            raw=finite(flange.msg,6)
            state.flange_pose=[float(v)*1000 for v in raw[:3]] + [math.degrees(v) for v in raw[3:]]
        self._snapshot_guard_received_at=self._bank_received_at(REQUIRED_IDS)
        return state

    def _monitor(self):
        while not self.stop_event.wait(.01):
            if not self._connection_lock.acquire(blocking=False):continue
            try:
                if self.stop_event.is_set():return
                if self.allow_motion and self._clock()-self.last_query>1:
                    self.last_query=self._clock()
                    self._poll_firmware()
                with self.lock:
                    self.snapshot=self._read()
                    if self.active and (self.snapshot.error or self._clock()>self.lease_deadline):
                        self.halt_reason=self.snapshot.error or f'{self.robot_id} 控制心跳已超时'
                        self.halted=True
                        self.hold()
            except Exception as exc:
                with self.lock:
                    self.snapshot.error=f'PiPER X 反馈读取失败：{exc}'
                    self.active=False
                    self.halted=True
            finally:
                self._connection_lock.release()

    def read_state(self):
        with self.lock:
            state=copy.deepcopy(self.snapshot)
        state.refresh_ages(self._clock())
        return state

    def renew_lease(self):self.lease_deadline=self._clock()+.3
    def keepalive(self):self.last_command=self._clock()

    def _guard(self, enabled=True):
        if not self.allow_motion or self.profile.get('commissioned') is not True:
            raise ProgramError('MOTION_LOCKED','PiPER X 真机运动未开放。')
        if self._transitioning or self.stop_event.is_set():raise ProgramError('NOT_CONNECTED','PiPER X 连接正在关闭或重建。')
        if self.halted:raise ProgramError('DRIVER_HALTED',self.halt_reason or 'PiPER X 驱动已锁止。')
        if not self._firmware_matches(self.snapshot.firmware):
            raise ProgramError('FIRMWARE_CHANGED','PiPER X 实际固件与验收配置不一致或尚未读到。')
        if self._clock()>self.lease_deadline:raise ProgramError('LEASE_EXPIRED','控制心跳已过期。')
        if not self._fresh(REQUIRED_IDS) or not self._fresh_snapshot() or not self.snapshot.connected or self.snapshot.error:
            raise ProgramError('FEEDBACK_STALE',self.snapshot.error or 'PiPER X 反馈不完整。')
        if enabled and not self.snapshot.enabled:raise ProgramError('NOT_ENABLED','六轴尚未全部使能。')

    def _firmware_matches(self,version):
        return bool(version) and version==self.profile.get('firmware_version')

    def _write_joint_target(self,q):
        if self._applied_joint_speed != self.joint_speed:
            self.sdk.set_speed_percent(self.joint_speed)
            self._applied_joint_speed = self.joint_speed
        self.sdk.move_j([math.radians(v) for v in q])

    def _write_gripper_target(self,width,effort):
        self.gripper_sdk.move_gripper_m(float(width)/1000,float(effort))

    def _enable_at_feedback(self):
        q=self.check_joint_target(self.snapshot.q)
        self._applied_joint_speed = None
        self._write_joint_target(q)
        self.sdk.enable()

    def _disable_arm(self):
        self.sdk.disable()

    def enable(self):
        with self.lock:
            self._guard(False)
            self._enable_at_feedback()
            self.active=self.commanded_joints=True;self.keepalive()

    def disable(self):
        with self.lock:
            self._guard(False)
            self._disable_arm()
            self.active=self.commanded_joints=self.commanded_gripper=False

    def check_joint_target(self,q):
        values=finite(q,6)
        if ((values<self._lower-JOINT_LIMIT_EPSILON_DEG)|(values>self._upper+JOINT_LIMIT_EPSILON_DEG)).any():
            raise ProgramError('JOINT_LIMIT',f'角度超出 {self.robot_id} 软件关节范围，请核对现场零点和关节方向。')
        return values

    def send_joints(self,q):
        with self.lock:
            self._guard()
            self._write_joint_target(self.check_joint_target(q))
            self.active=self.commanded_joints=True;self.keepalive()

    def _grip(self,width,effort,*,effort_limit=1.0):
        width,effort=finite([width,effort],2)
        lower,upper=self._gripper_width_limits
        if not lower<=width<=upper or not 0<=effort<=effort_limit:
            raise ProgramError('GRIPPER_LIMIT','夹爪目标超出本平台的开度或力度范围。')
        self._write_gripper_target(width,effort)
        self.last_gripper_effort=float(effort)
        self.active=self.commanded_gripper=True;self.keepalive()

    def send_gripper(self,width,effort):
        with self.lock:
            self._guard()
            self._grip(width,effort)

    def send_gripper_only(self,width,effort):
        with self.lock:
            self._guard(False)
            self.commanded_joints=False
            self._grip(width,effort,effort_limit=self.manual_gripper_effort_limit or 1.0)

    def hold(self):
        with self.lock:
            was_active=self.active
            hold_joints,hold_gripper=self.commanded_joints,self.commanded_gripper
            # Clear intent before an SDK call: a failed hold is never retried by close/reconnect.
            self.active=self.commanded_joints=self.commanded_gripper=False
            if (not was_active or not self.allow_motion or not self.sdk or not self._fresh(REQUIRED_IDS)
                    or not self._fresh_snapshot() or self.snapshot.error):
                return
            if hold_joints and self.snapshot.enabled:
                self._write_joint_target(self.snapshot.q)
            # move_gripper_m encodes an enable bit; never re-enable a jaw disabled on site.
            if hold_gripper and self.snapshot.gripper_enabled is True and self.snapshot.gripper_fault is False:
                self._write_gripper_target(self.snapshot.gripper,self.last_gripper_effort)

    def clear_halt(self):
        with self.lock:
            self.halted=False;self.halt_reason=None;self.active=False

    def reconnect_receive(self):
        with self._connection_lock:
            if self.stop_event.is_set():return
            with self.lock:
                if self.active:
                    self.hold();self.halted=True;self.halt_reason='通信重连后需重新预演'
                # A native leader can broadcast target frames without any follower telemetry.
                if self.receipts and self._clock()-max(self.receipts.values())<.25:return
                self._transitioning=True
            try:
                self._close_transport()
                with self.lock:
                    self.receipts.clear();self.frame_times.clear();self.firmware=None;self.ack_at=None
                    self._snapshot_guard_received_at=None
                    self.snapshot=ArmState(q=list(self.snapshot.q),gripper=self.snapshot.gripper,
                                           source=self.robot_id,error='等待新连接的完整反馈')
                if not self.stop_event.is_set():self._open_transport()
            finally:
                self._transitioning=False

    def close(self):
        # An outstanding asyncio.to_thread(connect/reconnect) may outlive its cancelled awaiter.
        # Announce shutdown first, then wait for transport creation and close its eventual result.
        self.stop_event.set()
        with self._connection_lock:
            self._transitioning=True
            try:
                self.hold()
            finally:
                self._close_transport()
        if self.thread and self.thread.is_alive():self.thread.join(.4)
