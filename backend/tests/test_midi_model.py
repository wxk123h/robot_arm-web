"""MIDI model selection and six-axis programs use the supplied URDF."""
import asyncio
from xml.etree import ElementTree as ET
import numpy as np
import pytest
from backend.config import load_settings,ROOT
from backend.models import robot_profile,robot_profiles
from backend.kinematics import Kinematics,transform
from backend.safety import Safety,ProgramError
from backend.planner import Planner
from backend.interpreter import validate_project
from backend.runtime import Runtime


def test_midi_geometry_and_config_use_link6_without_invented_tool_offset():
    p=robot_profile('midi');k=Kinematics(robot_id='midi');settings=load_settings('midi')
    assert p['link_names']==[f'Link{i}' for i in range(1,7)]
    assert p['gripper_joints']==[] and p['gripper_visual'] is False
    assert settings.tcp_mm==[0,0,0] and settings.gripper_max==80
    assert p['initial_q']==[0]*6
    root=ET.parse(ROOT/'frontend/public/urdf/midi/midi.urdf').getroot()
    for q in [p['zero_q'],p['home_q'],[20,40,-50,10,-15,5]]:
        expected=np.eye(4)
        for name,angle in zip(p['joint_names'],q):
            j=root.find(f"joint[@name='{name}']");o=j.find('origin');axis=np.array(j.find('axis').get('xyz').split(),float)
            origin=transform(np.array(o.get('xyz').split(),float),np.array(o.get('rpy').split(),float))
            from scipy.spatial.transform import Rotation
            rotation=np.eye(4);rotation[:3,:3]=Rotation.from_rotvec(axis*np.deg2rad(angle)).as_matrix()
            expected=expected@origin@rotation
        np.testing.assert_allclose(k.fk(q),expected,atol=1e-12)
    s=Safety(k,settings);s.feedback(p['zero_q']);s.joints(p['home_q'])
    Planner(k,s).joint(p['zero_q'],p['home_q'])
    with pytest.raises(ProgramError):s.gripper(81,.1)


def test_midi_ik_and_model_validation():
    k=Kinematics(robot_id='midi');seed=k.profile['home_q'];target=k.fk(seed);target[0,3]+=.004
    q=k.ik(target,seed,robust=True)
    np.testing.assert_allclose(k.fk(q),target,atol=.001)
    project={'schema':1,'robot_id':'midi','poses':{'A':{'q':seed,'gripper':35}},'program':[]}
    validate_project(project,'midi')
    with pytest.raises(ProgramError):validate_project(project,'piper')
    with pytest.raises(ProgramError):validate_project(project,'nero')
    with pytest.raises(ProgramError):k.elbow_geometry(seed)


async def test_all_robots_keep_independent_sim_states_and_settings():
    assert [p['id'] for p in robot_profiles()]==['piper','piper_x','nero','midi']
    rt=Runtime();rt.owner='a'
    for name in ['midi','nero','piper_x','piper','midi']:
        await rt.command('a',{'type':'robot_select','robot_id':name})
        assert rt.robot_id==name and len(rt.state()['q'])==rt.profile['dof']
    rt.sim.q[0]=12;rt.sim.target[0]=12;rt.settings.speed=44
    for name in ['piper','piper_x','nero','midi']:
        await rt.command('a',{'type':'robot_select','robot_id':name})
    assert rt.sim.read_state().q[0]==12 and rt.settings.speed==44
    assert rt.interaction.target is None and rt.mode=='sim'
    await rt.shutdown()


async def test_default_midi_zero_executes_home_j6_record_condition_and_gripper():
    rt=Runtime(robot_id='midi',time_scale=50);rt.owner='a'
    project={'schema':1,'robot_id':'midi','poses':{},'program':[
        {'op':'enable'},{'op':'speed','value':100},{'op':'home'},
        {'op':'joint','joint':6,'angle':10},{'op':'record','name':'sample'},
        {'op':'wait_until','condition':{'get':'at_pose','pose':'sample'},'timeout':.1},
        {'op':'gripper','width':60,'effort':.2}]}
    await rt.launch('a',project);await rt.task
    assert rt.run['status']=='completed'
    assert abs(rt.sim.read_state().q[5]-10)<.5
    assert abs(rt.sim.read_state().gripper-60)<1
    with pytest.raises(ProgramError):await rt.prepare({**project,'robot_id':'nero'})
    await rt.shutdown()
