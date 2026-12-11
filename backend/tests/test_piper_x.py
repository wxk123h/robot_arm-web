"""PiPER X contract and transport checks. No real CAN interfaces are opened."""
import hashlib
import json
import math
import socket
import struct
import time
from pathlib import Path
from types import SimpleNamespace

import can
import numpy as np
import pytest
from fastapi.testclient import TestClient
from scipy.spatial.transform import Rotation

from backend.config import ROOT
from backend.connections import default_connections,load_connections,resolve_launch
from backend.drivers.piper_x import FRAME,REQUIRED_IDS,PiperXDriver,validate_profile
from backend.interpreter import validate_project
from backend.kinematics import Kinematics
from backend.models import robot_profile
from backend.safety import ProgramError


def frame(identifier, payload=bytes(8)):
    return can.Message(arbitration_id=identifier,data=payload,is_extended_id=False)


def sample():
    values=[0,12.123,-20.456,15,-3,-18]
    flange=[110.125,32.225,220.550,-88.,24.,-90.]
    data={i:bytes(8) for i in REQUIRED_IDS}
    for base,values_to_pack in ((0x2A5,values),(0x2A2,flange)):
        for pair in range(3):
            data[base+pair]=struct.pack('>ii',*[round(value*1000) for value in values_to_pack[2*pair:2*pair+2]])
    data[0x2A8]=struct.pack('>ihBB',45500,725,64,0)
    return data,values,flange


def test_model_matches_official_chain_and_retains_narrower_urdf_limit():
    from xml.etree import ElementTree as ET
    x=ET.parse(ROOT/'frontend/public/urdf/piper_x/piper_x.urdf')
    original=ET.parse(ROOT/'vendor/piper_x/piper_x_description.urdf')
    gripper=ET.parse(ROOT/'vendor/piper_x/piper_x_with_gripper_description.xacro')
    for j in [*original.findall('joint'),*gripper.findall('joint')]:
        current=x.find(f'joint[@name="{j.get("name")}"]')
        assert current is not None and current.attrib == j.attrib
        assert [(el.tag,el.attrib) for el in current] == [(el.tag,el.attrib) for el in j]
    k=Kinematics(robot_id='piper_x');standard=Kinematics(robot_id='piper')
    assert not np.allclose(k.origins,standard.origins)
    np.testing.assert_allclose(k.upper,[150,180,0,89,89,120],atol=.001)
    assert not np.allclose(k.fk([0]*6),standard.fk([0]*6))
    p=robot_profile('piper_x')
    assert p['gripper_max']==100
    np.testing.assert_allclose(k.tcp[:3,3],[0.,0.,.0045+.138],atol=1e-9)
    np.testing.assert_allclose(k.tcp[:3,:3],Rotation.from_euler('z',1.5707963).as_matrix(),atol=1e-9)
    assert p['gripper_joints']==[{'name':'gripper','multiplier':.001}]
    assert sum(abs(float(j.find('mimic').get('multiplier'))) for j in x.findall('joint') if j.find('mimic') is not None)==1
    manifest=json.loads((ROOT/'vendor/piper_x/model-provenance.json').read_text())
    assert len(manifest['files'])==11
    for row in manifest['files']:
        for name,hash_key in [('output_file','glb_sha256'),('collision_file','collision_sha256')]:
            assert hashlib.sha256((ROOT/'frontend/public/urdf/piper_x'/row[name]).read_bytes()).hexdigest()==row[hash_key]


def test_settings_and_old_three_model_station_configs(tmp_path):
    config=default_connections();config['robots'].pop('piper_x')
    config['robots']['midi']['interface']='can_teaching'
    (tmp_path/'config').mkdir()
    (tmp_path/'config/connections.json').write_text(json.dumps(config))
    migrated=load_connections(tmp_path)
    assert migrated['robots']['midi']['interface']=='can_teaching'
    assert migrated['robots']['piper_x']['interface']==''
    assert resolve_launch('piper_x',hardware=True,interface='can_x',root=tmp_path)['interface']=='can_x'
    assert json.loads((tmp_path/'config/connections.json').read_text())==config


def test_observe_driver_has_no_sdk_transport_and_separates_feedback_frames(monkeypatch):
    data,q,flange=sample()
    queued=[FRAME.pack(i,8,b) for i,b in data.items()]
    class Reader:
        def __init__(self,*args):
            assert args==(socket.AF_CAN,socket.SOCK_RAW,socket.CAN_RAW)
            self.closed=False;self.bound=None
        def settimeout(self,value):assert value>0
        def bind(self,addr):self.bound=addr
        def recv(self,size):
            assert size==16
            if queued:return queued.pop(0)
            time.sleep(.002)
            raise socket.timeout()
        def close(self):self.closed=True
    reader=Reader(socket.AF_CAN,socket.SOCK_RAW,socket.CAN_RAW)
    monkeypatch.setattr('backend.drivers.piper_x.socket.socket',lambda *args:reader)
    d=PiperXDriver('test_x')
    try:
        d.connect()
        for _ in range(60):
            state=d.read_state()
            if state.connected:break
            time.sleep(.002)
        assert reader.bound==('test_x',) and d.sdk.get_context().get_comm() is None
        assert 'drivers.piper_x.' in type(d.sdk).__module__
        assert state.error is None and not state.enabled
        np.testing.assert_allclose(state.q,q,atol=1e-9)
        np.testing.assert_allclose(state.flange_pose,flange,atol=1e-9)
        assert state.gripper==45.5 and state.gripper_effort==pytest.approx(.725)
        assert state.gripper_effort_unit=='N' and state.gripper_status_code==64
        assert state.gripper_enabled and not state.gripper_fault and state.gripper_feedback_age_ms<100
        for action in (d.enable,d.disable,lambda:d.send_gripper_only(30,.5),lambda:d.send_joints(q)):
            with pytest.raises(ProgramError):action()
        with d.lock:d.receipts.pop(0x2A6)
        assert not d._read().connected
        d.hold()
    finally:d.close()
    assert reader.closed and d.sdk.get_context().get_comm() is None


def test_commissioning_requires_x_model_and_matching_sdk_firmware_profile():
    p=json.loads((ROOT/'config/hardware/piper_x.pyagxarm.example.json').read_text())
    p.update(commissioned=True,operator='test',firmware_version='S-V1.8-9',firmware_profile='v189')
    p['checks']={k:True for k in p['checks']}
    validate_profile(p)
    for changes in ({'model_sha256':'wrong'},{'robot_id':'piper'},{'firmware_profile':'v188'},
                    {'firmware_version':''},{'firmware_speed':100},{'operator':''}):
        with pytest.raises(RuntimeError):validate_profile({**p,**changes})


@pytest.mark.parametrize('robot', ['piper', 'piper_x'])
def test_future_sdk_motion_and_independent_gripper_via_memory_only(robot):
    calls=[]
    d=PiperXDriver('memory',True,{'robot_id':robot,'commissioned':True,'firmware_version':'S-V1.8-9','firmware_speed':15})
    # Official decoder first establishes the arm, gripper and status independently.
    d._make_sdk();data,q,_=sample()
    for i,payload in data.items():d.ingest(frame(i,payload))
    d.firmware='S-V1.8-9';d.snapshot=d._read();d.renew_lease()
    assert not d.snapshot.enabled
    d.sdk=SimpleNamespace(**{name:(lambda *args,n=name:calls.append((n,args)))
                              for name in ['enable','disable','move_j','set_speed_percent','set_leader_mode','set_follower_mode']})
    d.gripper_sdk=SimpleNamespace(move_gripper_m=lambda *args:calls.append(('gripper',args)))
    d.sdk.get_driver_states=lambda i:SimpleNamespace(msg=SimpleNamespace(foc_status=SimpleNamespace(driver_enable_status=False)))
    d.commanded_joints=True
    manual_limit = 3 if robot == 'piper' else 1
    with pytest.raises(ProgramError,match='力度'):
        d.send_gripper_only(26,manual_limit+.01)
    d.send_gripper_only(26,manual_limit);d.hold()
    assert calls==[('gripper',(.026,manual_limit)),('gripper',(.0455,manual_limit))]
    with pytest.raises(ProgramError):d.send_joints(q)
    calls.clear();d.enable()
    assert [name for name,_ in calls]==['set_speed_percent','move_j','enable']
    np.testing.assert_allclose(calls[1][1][0],np.radians(q))
    d.snapshot.enabled=True
    d.send_joints([0,30,-35,42,60,119])
    upper=d._upper[-1]
    d.send_joints([0,30,-35,42,60,upper])
    with pytest.raises(ProgramError):d.send_joints([0,30,-35,42,60,upper+.01])
    d.disable();calls.clear()
    for i in (0x151,0x155,0x156,0x157,0x159):d.receipts[i]=time.monotonic()
    d.active=d.commanded_joints=True
    d.hold()


def test_joint_writes_use_configured_sdk_speed_when_arm_is_already_enabled(monkeypatch):
    driver = PiperXDriver('memory', True, {'robot_id': 'piper', 'firmware_speed': 20})
    calls = []
    driver.sdk = SimpleNamespace(
        set_speed_percent=lambda speed: calls.append(('speed', speed)),
        move_j=lambda joints: calls.append(('move_j', joints)),
    )
    monkeypatch.setattr(driver, '_guard', lambda: None)

    driver.send_joints([0, 30, -30, 0, 0, 0])
    driver.send_joints([0, 31, -29, 0, 0, 0])
    driver.joint_speed = 50
    driver.send_joints([0, 32, -28, 0, 0, 0])

    assert [call for call in calls if call[0]=='speed'] == [('speed', 20), ('speed', 50)]
    assert [name for name, _ in calls] == ['speed', 'move_j', 'move_j', 'speed', 'move_j']


def test_api_model_selection_and_x_export(tmp_path,monkeypatch):
    from backend import app as module
    from backend.runtime import Runtime
    app=module.create_app(Runtime())
    monkeypatch.setattr(module,'ROOT',tmp_path)
    with TestClient(app) as http,http.websocket_connect('/ws') as ws:
        welcome=ws.receive_json();headers={'X-Piper-Session':welcome['session']}
        ws.send_json({'type':'robot_select','robot_id':'piper_x'})
        for _ in range(60):
            event=ws.receive_json()
            if event['type']=='error':pytest.fail(event.get('msg','robot switch rejected'))
            if event['type']=='robot_selected':break
        else:pytest.fail('missing model switch acknowledgement')
        config=http.get('/api/config').json()
        assert config['robot']['id']=='piper_x' and config['robot']['dof']==6
        assert config['limits'][3]==pytest.approx([-91,91],abs=.001)
        project=json.loads((ROOT/'examples/piper_x/01-hello-piper-x.piper.json').read_text())
        assert validate_project(project,'piper_x')
        response=http.post('/api/export-python',headers=headers,json=project)
        assert response.status_code==200
        compile(response.text,'example.py','exec')


def test_official_x_sdk_encodes_motion_and_gripper_on_virtual_bus_only():
    import uuid
    from backend.drivers.piper_x import load_sdk
    lib=load_sdk()
    channel='piper-x-unit-'+uuid.uuid4().hex
    observer=can.Bus(interface='virtual',channel=channel)
    cfg=lib.create_agx_arm_config(robot='piper_x',firmeware_version='v189',interface='virtual',channel=channel,
                                  auto_connect=False,enable_check_can=False)
    sdk=lib.AgxArmFactory.create_arm(cfg)
    driver=PiperXDriver(channel,True,{'commissioned':True,'firmware_version':'S-V1.8-9'})
    driver.sdk=sdk
    driver.gripper_sdk=sdk.init_effector(sdk.OPTIONS.EFFECTOR.AGX_GRIPPER)
    sdk._ctx.register_parser_packet_fun(driver._received)
    data,q,_=sample()
    try:
        sdk.connect()
        assert observer.recv(.015) is None
        for i,payload in data.items():observer.send(frame(i,payload))
        for _ in range(40):
            if driver._fresh(REQUIRED_IDS):break
            time.sleep(.002)
        driver.firmware='S-V1.8-9';driver.snapshot=driver._read();driver.renew_lease()
        assert not driver.snapshot.enabled
        driver.send_gripper_only(26,.4)
        msg=observer.recv(.02)
        assert msg.arbitration_id==0x159 and struct.unpack('>ihBB',msg.data)==(26000,400,1,0)
        assert observer.recv(.005) is None
        driver.hold()
        assert observer.recv(.02).arbitration_id==0x159 and observer.recv(.005) is None
        driver.enable()
        enabled=[observer.recv(.02) for _ in range(6)]
        ids=[m.arbitration_id for m in enabled if m]
        assert ids[-1]==0x471 and {0x151,0x155,0x156,0x157}.issubset(ids)
        assert bytes(enabled[-1].data[:2])==bytes([7,2])
        for pair in range(3):
            positions=next(m for m in enabled if m.arbitration_id==0x155+pair)
            np.testing.assert_allclose(np.array(struct.unpack('>ii',positions.data))/1000,q[2*pair:2*pair+2],atol=.001)
    finally:
        driver.active=False
        driver.close()
        observer.shutdown()


def test_frozen_decoder_snapshot_ages_even_if_can_receiver_keeps_running():
    now=[time.monotonic()]
    d=PiperXDriver('memory',True,{'commissioned':True,'firmware_version':'S-V1.8-9'},clock=lambda:now[0])
    d._make_sdk()
    data,q,_=sample()
    for identifier,payload in data.items():d.ingest(frame(identifier,payload))
    d.firmware='S-V1.8-9';d.snapshot=d._read();d.renew_lease()
    assert d.read_state().gripper_feedback_age_ms==0
    now[0]+=.15
    # Receiver is alive, but no new state snapshot was assembled after these messages.
    for identifier,payload in data.items():d.ingest(frame(identifier,payload))
    state=d.read_state()
    assert not state.connected
    for age in (state.feedback_age_ms,state.gripper_feedback_age_ms,state.flange_feedback_age_ms):
        assert age==pytest.approx(150,abs=1e-4)
    assert d._fresh(REQUIRED_IDS)
    d.snapshot.enabled=True;d.active=d.commanded_joints=d.commanded_gripper=True
    # No SDK transport exists: any accidental write in hold would raise.
    with pytest.raises(ProgramError,match='反馈'):d.send_gripper_only(40,.3)
    with pytest.raises(ProgramError,match='反馈'):d.send_joints(q)
    d.hold()
    assert not d.active and not d.commanded_joints and not d.commanded_gripper
    # Fresh state from the same real parser restores ordinary guard operation.
    d.snapshot=d._read();d.renew_lease();d._guard(False)


def test_hold_never_reenables_a_separately_disabled_gripper_or_retries_failed_write():
    d=PiperXDriver('memory',True,{'commissioned':True,'firmware_version':'S-V1.8-9'})
    d._make_sdk();data,_,_=sample()
    for i,payload in data.items():d.ingest(frame(i,payload))
    d.firmware='S-V1.8-9';d.snapshot=d._read();d.snapshot.enabled=True
    calls=[]
    def fail(*args):
        calls.append(args)
        raise OSError('disconnected memory transport')
    d.gripper_sdk=SimpleNamespace(move_gripper_m=fail)
    d.active=d.commanded_gripper=True;d.snapshot.gripper_enabled=False
    d.hold()
    assert calls==[] and not d.commanded_gripper
    d.active=d.commanded_gripper=True;d.snapshot.gripper_enabled=True
    with pytest.raises(OSError):d.hold()
    d.hold()
    assert len(calls)==1 and not d.active and not d.commanded_gripper


@pytest.mark.parametrize('reconnect',[False,True])
def test_close_waits_for_inflight_receive_socket_creation_and_leaves_no_rx_thread(monkeypatch,reconnect):
    import threading
    entered,released=threading.Event(),threading.Event()
    instances=[];thread_errors=[]
    class DelayedReceiver:
        def __init__(self,interface,on_frame):
            self.closes=0
            instances.append(self)
            if len(instances)==(2 if reconnect else 1):
                entered.set()
                assert released.wait(3)
        def close(self):self.closes+=1
    monkeypatch.setattr('backend.drivers.piper_x.ReceiveOnlyCAN',DelayedReceiver)
    d=PiperXDriver('memory')
    if reconnect:d.connect()
    def run(operation):
        try:operation()
        except Exception as exc:thread_errors.append(exc)
    start=threading.Thread(target=run,args=(d.reconnect_receive if reconnect else d.connect,))
    stop=threading.Thread(target=run,args=(d.close,))
    start.start()
    try:
        assert entered.wait(2)
        stop.start()
        assert d.stop_event.wait(1)
        released.set()
    finally:
        released.set()
        start.join(3)
        if stop.ident is not None:stop.join(3)
    assert not thread_errors and not start.is_alive() and not stop.is_alive()
    assert d.reader is None and all(r.closes==1 for r in instances)
    assert d.thread is None or not d.thread.is_alive()
    assert d.sdk.get_context().get_comm() is None
    count=len(instances);d.reconnect_receive();d.connect()
    assert len(instances)==count
