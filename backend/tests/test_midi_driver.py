"""MIDI v3 model/hardware sign mapping without opening CAN."""
import time
import pytest
from types import SimpleNamespace as NS
from backend.drivers.midi import MidiDriver
from backend.drivers.midi_base import JOINT_IDS,SAFETY_IDS
from backend.drivers.base import ArmState, FAULT_FLAGS
from backend.safety import ProgramError

class FakeSDK:
    def __init__(self):self.calls=[]
    def JointCtrl(self,*args):self.calls.append(('joint',args))
    def MotionCtrl_2(self,*args):self.calls.append(('mode',args))
    def GripperCtrl(self,*args):self.calls.append(('gripper',args))
    def EnableArm(self,*args):self.calls.append(('enable',args))
    def DisableArm(self,*args):self.calls.append(('disable',args))
    def DisconnectPort(self):self.calls.append(('disconnect',()))
    def GetArmJointMsgs(self):return NS(Hz=50,joint_state=NS(**{f'joint_{i}':int(v*1000) for i,v in enumerate([1,30,-30,2,3,4],1)}))
    def GetArmGripperMsgs(self):return NS(gripper_state=NS(grippers_angle=35000))
    def GetArmStatus(self):return NS(arm_status=NS(err_code=0,arm_status=0,ctrl_mode=self.ctrl_mode,teach_status=self.teach_status))
    def GetArmLowSpdInfoMsgs(self):return NS(**{f'motor_{i}':NS(motor_temp=30,bus_current=123,foc_status=NS(driver_enable_status=True,**{k:False for k in FAULT_FLAGS})) for i in range(1,7)})
    firmware=-0x4AF;ctrl_mode=1;teach_status=0
    def GetPiperFirmwareVersion(self):return self.firmware
    def SearchPiperFirmwareVersion(self):self.calls.append(('fw_query',()))

def driver():
    d=MidiDriver(allow_motion=True,profile={'protocol':'MIDI-V1','commissioned':True,'firmware_version':'MIDI-test-fw'})
    d.sdk=FakeSDK();d.sdk.firmware='MIDI-test-fw'
    d.snapshot=ArmState(q=[1,30,-30,2,3,4],gripper=35,enabled=True,connected=True,firmware='MIDI-test-fw')
    d.receipts={i:time.monotonic() for i in JOINT_IDS+SAFETY_IDS};d.renew_lease()
    return d

def test_midi_v1_sdk_and_bidirectional_j1_mapping():
    d=driver();assert d.sdk_interface_name=='C_PiperInterface'
    assert d._read().q==[-1,30,-30,2,3,4]
    assert d._read().source=='midi'
    d.enable()
    assert d.sdk.calls[0]==('joint',(-1000,30000,-30000,2000,3000,4000))
    d.send_joints([12.34,20,-20,1,2,3])
    assert d.sdk.calls[-1]==('joint',(-12340,20000,-20000,1000,2000,3000))
    d.hold()
    assert d.sdk.calls[-1]==('joint',(-1000,30000,-30000,2000,3000,4000))
    d.send_gripper(60,.5);assert d.sdk.calls[-1]==('gripper',(60000,500,1,0))

@pytest.mark.parametrize('missing',JOINT_IDS+SAFETY_IDS)
def test_midi_requires_every_fresh_feedback_bank(missing):
    d=driver();d.receipts[missing]=time.monotonic()-1
    with pytest.raises(ProgramError):d.enable()
    assert d.sdk.calls==[]

def test_midi_readonly_and_firmware_mismatch_block_motion():
    d=driver();d.allow_motion=False
    with pytest.raises(ProgramError):d.send_joints([0]*6)
    d.hold();assert d.sdk.calls==[]
    d.allow_motion=True;d.snapshot.firmware='other'
    with pytest.raises(ProgramError):d.enable()
    assert d.sdk.calls==[]
