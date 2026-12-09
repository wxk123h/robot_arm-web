"""No-hardware verification of NERO units, complete feedback and SDK encoding."""
import math,time,sys
from types import SimpleNamespace as NS
from pathlib import Path
import pytest
from backend.drivers.nero import NeroDriver,JOINT_IDS,SAFETY_IDS
from backend.drivers.base import ArmState
from backend.safety import ProgramError

class SDK:
    def __init__(self):self.calls=[]
    def move_j(self,q):self.calls.append(('move_j',q))
    def set_speed_percent(self,value):self.calls.append(('speed',value))
    def _MSG_MotorEnableDisableConfig(self,**kw):return kw
    def _send_msg(self,msg):self.calls.append(('enable_frame',msg))

def driver():
    d=NeroDriver(allow_motion=True,profile={'commissioned':True,'firmware_version':'1.21'})
    d.sdk=SDK();d.gripper_sdk=NS(move_gripper_m=lambda *args:d.sdk.calls.append(('gripper',args)))
    d.snapshot=ArmState(q=[0,-30,0,60,0,10,0],enabled=True,gripper_enabled=True,connected=True,firmware='1.21')
    d.receipts={i:time.monotonic() for i in JOINT_IDS+SAFETY_IDS}
    d.renew_lease()
    return d

def test_seven_joint_degrees_and_width_force_units():
    d=driver();d.enable()
    assert d.sdk.calls[-1]==('enable_frame',{'joint_index':8,'enable_flag':2})
    assert d.sdk.calls[1][1]==pytest.approx([0,-math.pi/6,0,math.pi/3,0,math.pi/18,0])
    d.send_joints([0,0,0,0,0,0,90]);assert d.sdk.calls[-1][1][-1]==pytest.approx(math.pi/2)
    d.send_gripper(45,.5);assert d.sdk.calls[-1]==('gripper',(.045,.5))
    d.hold();assert d.sdk.calls[-1]==('gripper',(.035,.5))
    with pytest.raises(ProgramError):d.send_joints([0]*6)

@pytest.mark.parametrize('missing',JOINT_IDS+SAFETY_IDS)
def test_every_feedback_bank_including_j7_is_required(missing):
    d=driver();d.receipts[missing]=time.monotonic()-1
    with pytest.raises(ProgramError):d.enable()
    assert d.sdk.calls==[]

def test_read_only_never_enables_or_moves():
    d=driver();d.allow_motion=False
    for fn in (d.enable,lambda:d.send_joints([0]*7),lambda:d.send_gripper(20,.5)):
        with pytest.raises(ProgramError):fn()
    d.hold();assert d.sdk.calls==[]

def test_expired_lease_and_firmware_mismatch():
    d=driver();d.lease_deadline=0
    with pytest.raises(ProgramError):d.enable()
    d.renew_lease();d.snapshot.firmware='1.20'
    with pytest.raises(ProgramError):d.enable()
    assert d.sdk.calls==[]

def test_receive_only_bundled_sdk_startup_on_virtual_bus():
    # Pure in-process python-can virtual transport. There is no SocketCAN access.
    sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'vendor/nero_sdk'))
    import can
    from pyAgxArm import create_agx_arm_config,AgxArmFactory
    channel='nero-ui-sdk-test-'+str(time.monotonic())
    observer=can.Bus(interface='virtual',channel=channel)
    cfg=create_agx_arm_config(robot='nero',firmeware_version='v121',
        channel=channel,interface='virtual',auto_connect=False,enable_check_can=False)
    sdk=AgxArmFactory.create_arm(cfg);gripper=sdk.init_effector(sdk.OPTIONS.EFFECTOR.AGX_GRIPPER)
    d=NeroDriver();d.sdk=sdk;d.gripper_sdk=gripper
    sdk._ctx.register_parser_packet_fun(d._received)
    try:
        sdk.connect()
        assert observer.recv(.05) is None
        for can_id in set(JOINT_IDS+SAFETY_IDS):
            observer.send(can.Message(arbitration_id=can_id,data=bytes(8),is_extended_id=False))
        for _ in range(50):
            if d._fresh(JOINT_IDS+SAFETY_IDS):break
            time.sleep(.002)
        state=d._read()
        assert len(state.q)==7 and state.connected and state.error is None
        assert observer.recv(.05) is None
        # The AGX gripper's bit 4 means sensor failure, unlike Piper's collision bit.
        observer.send(can.Message(arbitration_id=0x2A8,data=bytes([0,0,0,0,0,0,16,0]),is_extended_id=False))
        for _ in range(50):
            if 'sensor_status' in (d._read().error or ''):break
            time.sleep(.002)
        assert '夹爪 sensor_status' in d._read().error
        d.allow_motion=True;d.snapshot=d._read();d.snapshot.firmware='1.21'
        d.profile={'commissioned':True,'firmware_version':'1.21'};d.renew_lease()
        with pytest.raises(ProgramError):d._guard(False)
        d.receipts.pop(0x2A9);assert not d._read().connected
    finally:
        sdk.disconnect();observer.shutdown()
