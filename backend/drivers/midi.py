"""MIDI v3 mapping from midi_ros2_ctrl_single_node.py.

SDK coordinates are millidegrees, with J1 reversed relative to the v3 URDF.
This adapter targets the standalone, unshifted CAN ID bank.
"""
from .midi_base import PiperDriver,JOINT_IDS,SAFETY_IDS
from ..safety import ProgramError,finite
import time

class MidiDriver(PiperDriver):
    robot_id='midi'
    sdk_interface_name='C_PiperInterface'
    directions=(-1,1,1,1,1,1)

    def _joint_units(self,q):
        values=finite(q,6)
        return [int(round(angle*direction*1000)) for angle,direction in zip(values,self.directions)]

    def _read(self):
        state=super()._read()
        state.q=[angle*direction for angle,direction in zip(state.q,self.directions)]
        state.source='midi'
        return state

    def _guard(self,enabled=True):
        if not self.allow_motion or self.profile.get('protocol')!='MIDI-V1' or self.profile.get('commissioned') is not True:
            raise ProgramError('MOTION_LOCKED','MIDI 真机运动未开放。')
        if self.halted:raise ProgramError('DRIVER_HALTED',self.halt_reason or 'MIDI 驱动已锁止。')
        firmware=self.snapshot.firmware
        if not firmware or firmware!=self.profile.get('firmware_version'):
            raise ProgramError('FIRMWARE_CHANGED','MIDI 实际固件与现场验收配置不匹配或尚未读到。')
        if time.monotonic()>self.lease_deadline:raise ProgramError('LEASE_EXPIRED','控制心跳已过期。')
        if not self._fresh(JOINT_IDS+SAFETY_IDS,.1) or self.snapshot.stale_control_sample(time.monotonic()) or self.snapshot.error or not self.snapshot.connected:
            raise ProgramError('FEEDBACK_STALE',self.snapshot.error or 'MIDI 反馈不完整。')
        if enabled and not self.snapshot.enabled:raise ProgramError('NOT_ENABLED','MIDI 六轴尚未全部使能。')
