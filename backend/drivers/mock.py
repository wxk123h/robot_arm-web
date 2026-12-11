import time,math
import numpy as np
from .base import ArmState

class MockDriver:
    """First-order tracking model; no forces, contacts or collision simulation."""
    def __init__(self,q=None,gripper=35):
        self.q=np.array(q if q is not None else [0,30,-30,0,0,0],dtype=float)
        self.target=self.q.copy();self.gripper=gripper;self.gripper_target=gripper
        self.enabled=False;self.gripper_enabled=False;self.error=None;self.last=time.monotonic();self.commands=0
        self.paused=False
    def advance(self,dt):
        if self.paused:return
        if self.enabled and not self.error:
            a=1-math.exp(-min(.1,dt)/.035);self.q+=(self.target-self.q)*a
        if (self.enabled or self.gripper_enabled) and not self.error:
            self.gripper+=(self.gripper_target-self.gripper)*(1-math.exp(-dt/.08))
    def read_state(self):
        now=time.monotonic();self.advance(now-self.last);self.last=now
        return ArmState(q=self.q.tolist(),gripper=float(self.gripper),enabled=self.enabled,connected=True,error=self.error,feedback_age_ms=0,source='mock',hz=50,
                        gripper_enabled=self.enabled or self.gripper_enabled,gripper_feedback_age_ms=0,joint_received_at=now,gripper_received_at=now)
    def enable(self):self.enabled=True
    def set_paused(self,paused):
        if self.paused==paused:return
        self.read_state()
        self.paused=paused
    def disable(self):self.hold();self.enabled=False;self.gripper_enabled=False
    def send_joints(self,q):self.target=np.array(q,dtype=float);self.commands+=1
    def send_gripper(self,width,effort):self.gripper_target=width;self.commands+=1
    def send_gripper_only(self,width,effort):
        self.gripper_enabled=True
        self.send_gripper(width,effort)
    def hold(self):self.read_state();self.target=self.q.copy();self.gripper_target=self.gripper
    def close(self):self.hold()
