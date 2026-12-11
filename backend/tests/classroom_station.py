"""Ephemeral integration fixture: in-process Mock arm only, no SocketCAN code."""
import os
import threading
if os.getenv('PIPER_HARDWARE')=='1' or os.getenv('PIPER_ALLOW_MOTION')=='1':
    raise RuntimeError('The classroom browser test fixture requires a no-hardware environment.')
from backend.app import create_app
from backend.drivers.piper_x import PiperXDriver
from backend.runtime import Runtime
from backend.tests.test_classroom import ClassroomArm
class TestArm(ClassroomArm):
    robot_id='piper'
    def __init__(self):
        super().__init__()
        self.q[:]=[3,30,-30,0,0,0]
        self.target[:]=self.q
        self.stop_event=threading.Event()
        adapter=PiperXDriver(profile={'robot_id':self.robot_id})
        self.manual_gripper_effort_limit=adapter.manual_gripper_effort_limit
        self.manual_gripper_effort_default=adapter.manual_gripper_effort_default
    def connect(self): pass
    def reconnect_receive(self): pass
    def close(self):
        self.stop_event.set()
        super().close()
arm=TestArm()
app=create_app(Runtime(arm))
