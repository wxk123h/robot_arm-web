"""Named six-joint pose predicates: no gripper check and no motion command."""
import asyncio
import copy

import numpy as np
import pytest

from backend.config import Settings
from backend.drivers.base import ArmState
from backend.interpreter import Context, preflight
from backend.kinematics import Kinematics
from backend.planner import Planner
from backend.runtime import Runtime
from backend.safety import ProgramError, Safety


Q=[0,30,-30,0,0,0]
def predicate(name='A',tolerance=.5):return {'get':'at_pose','pose':name,'tolerance':tolerance}
def project(program=None,poses=None):
    return {'schema':1,'name':'命名姿态判断','poses':copy.deepcopy(poses if poses is not None else {'A':{'q':Q,'gripper':70}}),
            'functions':{},'program':program or []}
def context(state=None,poses=None):
    state=state or ArmState(q=Q.copy(),gripper=5)
    return Context(project(poses=poses),Kinematics(),lambda:state,Settings()),state


@pytest.mark.parametrize('axis',range(6))
@pytest.mark.parametrize('offset,expected',[(-.500001,False),(-.5,True),(.5,True),(.500001,False)])
def test_every_joint_inclusive_half_degree_boundary(axis,offset,expected):
    ctx,state=context();state.q[axis]+=offset
    assert ctx.condition(predicate()) is expected


def test_all_six_joints_must_match_and_gripper_is_ignored():
    ctx,state=context();state.q=(np.array(Q)+[-.5,.5,-.5,.5,-.5,.5]).tolist()
    assert ctx.condition(predicate()) is True
    state.gripper=0
    assert ctx.condition(predicate()) is True
    state.q[5]+=.000001
    assert ctx.condition(predicate()) is False


def test_zero_tolerance_default_tolerance_and_no_angle_wrapping():
    ctx,state=context()
    assert ctx.condition(predicate(tolerance=0)) is True
    assert ctx.condition({'get':'at_pose','pose':'A'}) is True
    state.q[0]=1e-9
    assert ctx.condition(predicate(tolerance=0)) is False
    ctx.project['poses']['A']['q'][0]=179;state.q[0]=-179
    assert ctx.condition(predicate(tolerance=2)) is False


def test_named_pose_resolves_current_execution_library_each_time():
    ctx,state=context();ast=predicate()
    assert ctx.condition(ast) is True
    ctx.project['poses']['A']['q'][0]=8
    assert ctx.condition(ast) is False
    state.q[0]=8
    assert ctx.condition(ast) is True
    assert ast=={'get':'at_pose','pose':'A','tolerance':.5}


@pytest.mark.parametrize('name',[None,True,42,'','   ','__none__','x'*81,[]])
def test_pose_name_type_validation(name):
    ctx,_=context()
    with pytest.raises(ProgramError) as exc:ctx.condition(predicate(name))
    assert exc.value.code=='POSE_NAME'


@pytest.mark.parametrize('tolerance',[None,True,False,'0.5',[],{},-1,float('nan'),float('inf'),1e9+1])
def test_pose_tolerance_type_validation(tolerance):
    ctx,_=context()
    with pytest.raises(ProgramError) as exc:ctx.condition(predicate(tolerance=tolerance))
    assert exc.value.code=='POSE_TOLERANCE'


def test_missing_name_is_an_error_not_false_or_first_pose():
    ctx,_=context()
    with pytest.raises(ProgramError,match='不存在') as exc:ctx.condition(predicate('missing'))
    assert exc.value.code=='POSE_MISSING'
    ctx.project['poses']={}
    with pytest.raises(ProgramError) as exc:ctx.condition(predicate())
    assert exc.value.code=='POSE_MISSING'


@pytest.mark.parametrize('q',[None,[0]*5,[0]*7,['0',30,-30,0,0,0],[True,30,-30,0,0,0],[float('nan'),30,-30,0,0,0]])
def test_malformed_named_pose_is_rejected(q):
    ctx,_=context();ctx.project['poses']['A']['q']=q
    with pytest.raises(ProgramError) as exc:ctx.condition(predicate())
    assert exc.value.code=='POSE_FORMAT'


@pytest.mark.parametrize('q',[[0]*5,[True,30,-30,0,0,0],['0',30,-30,0,0,0]])
def test_malformed_feedback_is_rejected(q):
    ctx,state=context();state.q=q
    with pytest.raises(ProgramError) as exc:ctx.condition(predicate())
    assert exc.value.code=='CONDITION_FEEDBACK'


def test_condition_composition_and_preview_record_resolve_runtime_name():
    p=project([{'op':'record','name':'later','id':'record'},
               {'op':'if','id':'check','condition':{'calc':'and','args':[predicate('later'),{'calc':'not','args':[False]}]},
                'then':[{'op':'print','value':'recorded'}]},
               {'op':'wait_until','id':'wait','condition':predicate('later'),'timeout':.1}],poses={})
    settings=Settings();kin=Kinematics();planner=Planner(kin,Safety(kin,settings))
    result=preflight(p,planner,settings,ArmState(q=Q.copy()))
    assert result['condition_checks'][0]['result']=='satisfied_in_model'
    assert result['condition_checks'][0]['waited_s']==0
    assert result['condition_scope']=='model_only'


@pytest.fixture
async def rt():
    runtime=Runtime(hardware=None,settings=Settings(),time_scale=50);runtime.owner='a'
    runtime.sim.q=np.array(Q,dtype=float);runtime.sim.target=runtime.sim.q.copy()
    yield runtime
    await runtime.shutdown()


async def test_pose_predicate_only_reads_feedback_without_commands(rt):
    ctx=Context(project(),rt.kin,rt.sim.read_state,rt.settings)
    for _ in range(20):assert ctx.condition(predicate()) is True
    assert rt.sim.commands==0 and not rt.sim.enabled


async def test_runtime_record_then_condition_without_initial_library_entry(rt):
    p=project([{'op':'record','name':'during_run'},
               {'op':'if','condition':predicate('during_run'),
                'then':[{'op':'print','value':'recorded name matched'}]},
               {'op':'wait_until','condition':predicate('during_run'),'timeout':.1}],poses={})
    await rt.launch('a',p);await rt.task
    assert rt.run['status']=='completed'
    assert any(x['msg']=='recorded name matched' for x in rt.logs)
    assert rt.sim.commands==0 and rt.preview['hash'] in rt.receipts


async def test_complete_mock_movej_then_named_pose_wait_and_false_branch(rt):
    poses={'A':{'q':Q,'gripper':70},'B':{'q':[3,35,-35,2,2,1],'gripper':0}}
    p=project([{'op':'enable'},{'op':'movej','pose':'B'},
               {'op':'wait_until','id':'arrived','condition':predicate('B'),'timeout':1},
               {'op':'if','condition':predicate('B'),'then':[{'op':'print','value':'B reached'}]},
               {'op':'if','condition':predicate('A'),'then':[{'op':'print','value':'wrong A'}],
                'else':[{'op':'print','value':'A not reached'}]}],poses)
    await rt.launch('a',p);await rt.task
    assert rt.run['status']=='completed'
    assert np.max(np.abs(np.array(rt.sim.read_state().q)-poses['B']['q']))<=.5
    assert rt.sim.gripper==pytest.approx(35)
    assert any(x['msg']=='B reached' for x in rt.logs)
    assert any(x['msg']=='A not reached' for x in rt.logs)
    assert not any(x['msg']=='wrong A' for x in rt.logs)


async def test_missing_pose_prevents_launch_and_does_not_command_motion(rt):
    p=project([{'op':'if','id':'missing-name','condition':predicate('not-recorded'),
                'then':[{'op':'enable'},{'op':'joint','joint':1,'angle':10}]}],poses={})
    with pytest.raises(ProgramError) as exc:await rt.launch('a',p)
    assert exc.value.code=='POSE_MISSING' and exc.value.block=='missing-name'
    assert rt.sim.commands==0 and not rt.sim.enabled and not rt.receipts
