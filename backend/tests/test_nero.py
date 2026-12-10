"""Seven-axis geometry, model switching and preserved zero-boundary behavior."""
import asyncio
import copy
import numpy as np
import pytest
from scipy.spatial.transform import Rotation
from backend.config import load_settings,Settings
from backend.kinematics import Kinematics,transform
from backend.safety import Safety,ProgramError
from backend.planner import Planner
from backend.runtime import Runtime
from backend.interpreter import validate_project,Context,preflight,digest
from backend.drivers.base import ArmState


def test_seven_axis_geometry_fk_ik_and_elbow():
    k=Kinematics(robot_id='nero');q=np.array(k.profile['home_q'],dtype=float)
    s=Safety(k,load_settings('nero'));target=k.fk(q)
    assert len(k.lower)==7 and k.chain(q)[3].shape==(7,4,4)
    expected=k.chain(q)[3][-1]@transform([.031,0,-.0235],[-1.5708,0,-1.5708])@transform([0,0,.144])
    np.testing.assert_allclose(target,expected,atol=1e-12)
    s.joints(q)
    goal=target.copy();goal[0,3]+=.005
    solved=k.ik(goal,q,robust=True)
    np.testing.assert_allclose(k.fk(solved)[:3,3],goal[:3,3],atol=.00015)
    angle=k.elbow_geometry(q)['angle']
    new=k.elbow_ik(target,q,angle+15)
    np.testing.assert_allclose(k.fk(new),target,atol=.00015)
    assert abs(k.elbow_geometry(new)['angle']-angle-15)<.1
    assert np.max(np.abs(new-q))>1
    with pytest.raises(ProgramError):k.elbow_ik(target,q,1000,deadline=0)


def test_robot_scoped_program_validation_and_condition():
    k=Kinematics(robot_id='nero');q=k.profile['initial_q']
    p={'schema':1,'robot_id':'nero','poses':{'A':{'q':q,'gripper':35}},'program':[]}
    validate_project(p,'nero')
    with pytest.raises(ProgramError,match='不匹配'):validate_project(p,'piper')
    old=copy.deepcopy(p);old.pop('robot_id')
    with pytest.raises(ProgramError):validate_project(old)
    state=ArmState(q=q);ctx=Context(p,k,lambda:state,load_settings('nero'))
    assert ctx.condition({'get':'at_pose','pose':'A'})
    assert ctx.value({'get':'joint','index':7})==q[6]
    assert digest(p,load_settings('nero'))!=digest({**p,'robot_id':'piper'},load_settings('nero'))


def test_zero_and_nearby_targets_share_the_expanded_joint_limits():
    k=Kinematics();s=Safety(k,Settings());planner=Planner(k,s)
    np.testing.assert_allclose(s.joints([0]*6),[0]*6)
    path=planner.joint([0]*6,k.profile['home_q'])
    np.testing.assert_allclose(path[0],[0]*6)
    np.testing.assert_allclose(path[-1],k.profile['home_q'])
    assert np.all(np.diff(path[:,1])>=-1e-9)
    assert np.all(np.diff(path[:,2])<=1e-9)
    np.testing.assert_allclose(s.path_sample([0,-.3,0,0,0,0],[0]*6),[0,-.3,0,0,0,0])
    with pytest.raises(ProgramError):planner.joint([0]*6,[0,-2.1,0,0,0,0])
    np.testing.assert_allclose(planner.joint([0]*6,[0,1,-1,0,0,0])[-1],[0,1,-1,0,0,0])
    # A reachable teaching pose can be solved directly from the boundary seed.
    desired=k.fk([3,5,-5,0,0,0]);solved=k.ik(desired,[0]*6,robust=True)
    s.joints(solved);np.testing.assert_allclose(k.fk(solved),desired,atol=.001)


async def test_model_switch_and_elbow_messages_are_scoped():
    rt=Runtime();rt.owner='a'
    assert rt.sim.read_state().q==[0]*6
    await rt.command('a',{'type':'robot_select','robot_id':'nero'})
    assert rt.robot_id=='nero' and rt.kin.dof==7 and rt.state()['q']==[0]*7
    await rt.interaction.begin('a')
    assert rt.interaction.target['elbow'] is None
    await rt.command('a',{'type':'target_joints','target_id':rt.interaction.target['id'],'seq':1,'q':rt.profile['home_q']})
    await rt.interaction.worker
    original=copy.deepcopy(rt.interaction.target)
    await rt.command('a',{'type':'target_elbow','target_id':original['id'],'seq':2,'angle':original['elbow_angle']+10})
    await rt.interaction.worker
    assert rt.interaction.target['status']=='valid'
    assert rt.interaction.target['xyz']==original['xyz']
    assert abs(rt.interaction.target['elbow_angle']-original['elbow_angle']-10)<.1
    rt.run['status']='running';rt.task=asyncio.create_task(asyncio.sleep(10))
    with pytest.raises(ProgramError,match='停止'):await rt.command('a',{'type':'robot_select','robot_id':'piper'})
    rt.task.cancel();await asyncio.gather(rt.task,return_exceptions=True)
    await rt.command('a',{'type':'robot_select','robot_id':'piper'})
    assert rt.robot_id=='piper' and rt.sim.read_state().q==[0]*6
    assert rt.interaction.target is None


async def test_default_piper_zero_runs_hello_without_moving_unselected_joints():
    rt=Runtime(settings=Settings(),time_scale=50);rt.owner='a';rt.heartbeats['a']=__import__('time').monotonic()
    p={'schema':1,'program':[{'op':'enable'},{'op':'speed','value':100},{'op':'joint','joint':1,'angle':3}], 'poses':{}}
    await rt.launch('a',p);await rt.task
    assert rt.run['status']=='completed'
    assert abs(rt.sim.read_state().q[0]-3)<.5
    assert rt.sim.read_state().q[1:]==[0]*5
    await rt.shutdown()


async def test_nero_seventh_joint_program_record_condition_and_gripper():
    rt=Runtime(robot_id='nero',time_scale=50);rt.owner='a'
    p={'schema':1,'robot_id':'nero','poses':{},'program':[
        {'op':'enable'},{'op':'speed','value':100},
        {'op':'joint','joint':7,'angle':12},
        {'op':'record','name':'seventh'},
        {'op':'wait_until','condition':{'get':'at_pose','pose':'seventh'},'timeout':.1},
        {'op':'gripper','width':80,'effort':.2}]}
    await rt.launch('a',p);await rt.task
    assert rt.run['status']=='completed'
    assert len(rt.sim.read_state().q)==7 and abs(rt.sim.read_state().q[6]-12)<.5
    assert abs(rt.sim.read_state().gripper-80)<1
    await rt.shutdown()
