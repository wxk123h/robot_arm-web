from dataclasses import dataclass,field,asdict
from typing import Protocol

@dataclass
class ArmState:
    q: list[float]=field(default_factory=lambda:[0,30,-30,0,0,0])
    gripper: float=35
    enabled: bool=False
    connected: bool=False
    error: str|None=None
    feedback_age_ms: float|None=None
    temperatures: list=field(default_factory=list)
    currents: list=field(default_factory=list)
    firmware: str|None=None
    hz: float=0
    source: str='mock'
    gripper_effort: float|None=None
    gripper_effort_unit: str|None=None
    gripper_feedback_age_ms: float|None=None
    gripper_enabled: bool|None=None
    gripper_status_code: int|None=None
    gripper_fault: bool|None=None
    gripper_mode: str|None=None
    gripper_angle_deg: float|None=None
    gripper_report_age_ms: float|None=None
    flange_pose: list[float]|None=None
    flange_feedback_age_ms: float|None=None
    # Local monotonic receipt times of precisely the data in this snapshot.
    joint_received_at: float|None=None
    gripper_received_at: float|None=None
    flange_received_at: float|None=None

    def stale_control_sample(self,now):
        return any(t is not None and not 0<=now-t<=.100
                   for t in (self.joint_received_at,self.gripper_received_at))

    def refresh_ages(self,now):
        for stamp,fieldname in ((self.joint_received_at,'feedback_age_ms'),(self.gripper_received_at,'gripper_feedback_age_ms'),
                                (self.flange_received_at,'flange_feedback_age_ms')):
            if stamp is not None:setattr(self,fieldname,round((now-stamp)*1000,3))
        if self.stale_control_sample(now):self.connected=False
        return self

    def dict(self):
        data=asdict(self)
        for key in ('joint_received_at','gripper_received_at','flange_received_at'):data.pop(key)
        return data

FAULT_FLAGS=('voltage_too_low','motor_overheating','driver_overcurrent','driver_overheating','collision_status','driver_error_status','stall_status')

class Driver(Protocol):
    def read_state(self)->ArmState: ...
    def enable(self): ...
    def disable(self): ...
    def send_joints(self,q): ...
    def send_gripper(self,width,effort): ...
    def send_gripper_only(self,width,effort): ...
    def hold(self): ...
    def close(self): ...
