"""Boolean control flow and live waiting, using only model/Mock state."""
import asyncio
import copy
import json

import numpy as np
import pytest

from backend.config import Settings, ROOT
from backend.drivers.base import ArmState
from backend.interpreter import Context, preflight
from backend.kinematics import Kinematics
from backend.planner import Planner
from backend.runtime import Runtime
from backend.safety import ProgramError, Safety


def project(nodes):
    return {'schema':1,'name':'条件语义回归','poses':{},'functions':{},'program':nodes}


def joint_at(target=30,tolerance=.5):
    return {'calc':'<=','args':[{'calc':'abs','args':[{'calc':'-','args':[{'get':'joint','index':1},target]}]},tolerance]}


def clock_at(seconds):
    return {'calc':'>=','args':[{'get':'time'},seconds]}


def context(state=None,settings=None):
    state=state or ArmState()
    return Context(project([]),Kinematics(),lambda:state,settings or Settings())


def preview(nodes,settings=None,state=None):
    settings=settings or Settings();kin=Kinematics();planner=Planner(kin,Safety(kin,settings))
    return preflight(project(nodes),planner,settings,state or ArmState())


@pytest.mark.parametrize('angle,expected',[(29.4999,False),(29.5,True),(30,True),(30.5,True),(30.5001,False)])
def test_j1_30_plus_minus_half_degree_boundary(angle,expected):
    state=ArmState(q=[angle,30,-30,0,0,0]);ctx=context(state)
    assert ctx.condition(joint_at()) is expected


def test_condition_takes_one_fresh_snapshot_per_evaluation():
    calls=[]
    def state():
        calls.append(1)
        return ArmState(q=[30 if len(calls)==1 else 40,30,-30,0,0,0])
    ctx=Context(project([]),Kinematics(),state,Settings())
    expr={'calc':'and','args':[joint_at(),joint_at()]}
    assert ctx.condition(expr) is True and len(calls)==1
    assert ctx.condition(expr) is False and len(calls)==2


@pytest.mark.parametrize('bad',[0,1,-1,.25,'','false','true',[],[True],None])
@pytest.mark.parametrize('op',['if','while','until'])
def test_control_flow_rejects_non_boolean_conditions(bad,op):
    node={'op':'while' if op=='until' else op,'condition':bad,'id':'bad-condition'}
    if op=='until':node['until']=True
    with pytest.raises(ProgramError) as exc:list(context().walk([node]))
    assert exc.value.code=='CONDITION_TYPE' and exc.value.block=='bad-condition'


@pytest.mark.parametrize('bad',[0,1,'false',[],None])
@pytest.mark.parametrize('op',['and','or','not'])
def test_logical_operands_are_strict_boolean(bad,op):
    args=[bad] if op=='not' else [True,bad] if op=='and' else [False,bad]
    with pytest.raises(ProgramError) as exc:context().value({'calc':op,'args':args})
    assert exc.value.code=='CONDITION_TYPE'


def test_and_or_short_circuit_and_not_boolean_result():
    ctx=context();invalid={'calc':'/','args':[1,0]}
    assert ctx.value({'calc':'and','args':[False,invalid]}) is False
    assert ctx.value({'calc':'or','args':[True,invalid]}) is True
    assert ctx.value({'calc':'not','args':[False]}) is True
    assert ctx.value({'calc':'and','args':[True,True]}) is True
    assert ctx.value({'calc':'or','args':[False,False]}) is False


@pytest.mark.parametrize('expr',[{'calc':'and','args':[]},{'calc':'or','args':[True]},
                                {'calc':'not','args':[]},{'calc':'not','args':[True,False]}])
def test_boolean_arity_is_checked(expr):
    with pytest.raises(ProgramError) as exc:context().value(expr)
    assert exc.value.code=='BOOLEAN_ARGS'


@pytest.mark.parametrize('truth',[False,True])
def test_if_selects_only_the_boolean_branch(truth):
    actions=list(context().walk([{'op':'if','condition':truth,
                                 'then':[{'op':'print','value':'yes'}],
                                 'else':[{'op':'print','value':'no'}]}]))
    assert [a['value'] for a in actions if a['op']=='print']==(['yes'] if truth else ['no'])


@pytest.mark.parametrize('until',[False,True])
def test_while_and_until_recheck_changed_variable(until):
    ctx=context();ctx.vars['n']=0
    condition={'calc':'>=' if until else '<','args':[{'var':'n'},3]}
    actions=list(ctx.walk([{'op':'while','until':until,'condition':condition,
                           'body':[{'op':'change','name':'n','value':1}]}]))
    assert ctx.vars['n']==3
    assert sum(a.get('condition_poll') is True for a in actions)==3


@pytest.mark.parametrize('until,condition',[(False,False),(True,True)])
def test_already_terminated_loop_does_not_enter_body(until,condition):
    actions=list(context().walk([{'op':'while','until':until,'condition':condition,
                                 'body':[{'op':'print','value':'must not run'}]}]))
    assert actions==[]


def test_empty_timed_loop_advances_preview_time_but_still_has_iteration_limit():
    data=preview([{'op':'while','id':'clock-loop','condition':{'calc':'<','args':[{'get':'time'},.06]},'body':[]}])
    assert data['duration']==pytest.approx(.06)
    assert len(data['steps'])==3 and all(x['op']=='while' for x in data['steps'])
    with pytest.raises(ProgramError) as exc:preview([{'op':'while','condition':True,'body':[]}],Settings(max_iterations=3))
    assert exc.value.code=='LOOP_LIMIT'


def test_preview_waits_for_model_clock_and_labels_unresolved_feedback():
    data=preview([{'op':'wait_until','id':'time-wait','condition':clock_at(.06),'timeout':.2},
                  {'op':'wait_until','id':'joint-wait','condition':joint_at(),'timeout':.04},
                  {'op':'print','value':'conditional suffix'}])
    assert data['duration']==pytest.approx(.1)
    assert data['condition_scope']=='model_only'
    assert data['condition_checks'][0]=={'block':'time-wait','scope':'model_only','result':'satisfied_in_model',
                                       'waited_s':.06,'timeout_s':.2,'at_s':0}
    assert data['condition_checks'][1]['result']=='unresolved_in_model'
    assert any('joint-wait' in x and '仍未满足' in x for x in data['warnings'])
    assert any('不代表真实反馈' in x for x in data['warnings'])


def test_preview_unresolved_wait_can_be_cancelled_inside_polling():
    settings=Settings();kin=Kinematics();planner=Planner(kin,Safety(kin,settings));calls=0
    def cancelled():
        nonlocal calls
        calls+=1
        return calls>=4
    with pytest.raises(ProgramError) as exc:
        preflight(project([{'op':'wait_until','condition':False,'timeout':30}]),planner,settings,ArmState(),cancelled)
    assert exc.value.code=='PREVIEW_CANCELLED'


@pytest.fixture
async def rt():
    runtime=Runtime(settings=Settings(),time_scale=20);runtime.owner='a'
    yield runtime
    await runtime.shutdown()


@pytest.mark.parametrize('bad',[0,1,'false',[],None])
async def test_runtime_wait_rejects_non_boolean_even_without_preview(rt,bad):
    ctx=Context(project([]),rt.kin,rt.sim.read_state,rt.settings)
    with pytest.raises(ProgramError) as exc:await rt.delay(.1,ctx,bad)
    assert exc.value.code=='CONDITION_TYPE'


@pytest.mark.parametrize('timeout',[0,-1,31,True,float('nan'),float('inf'),'1'])
async def test_runtime_conditional_timeout_validation_without_preview(rt,timeout):
    ctx=Context(project([]),rt.kin,rt.sim.read_state,rt.settings)
    with pytest.raises(ProgramError) as exc:await rt.delay(timeout,ctx,True)
    assert exc.value.code=='WAIT_LIMIT'


@pytest.mark.parametrize('timeout',[0,-1,31,True,'1','abc'])
def test_preview_rejects_bad_timeout_without_numeric_coercion(timeout):
    with pytest.raises(ProgramError) as exc:
        preview([{'op':'wait_until','condition':True,'timeout':timeout}])
    assert exc.value.code=='WAIT_LIMIT'


async def test_wait_enforces_total_program_time_without_preview(rt):
    rt.settings.max_runtime=5
    ctx=Context(project([]),rt.kin,rt.sim.read_state,rt.settings);ctx.elapsed=4.99
    with pytest.raises(ProgramError) as exc:await rt.delay(.1,ctx,False)
    assert exc.value.code=='RUNTIME_LIMIT'


async def test_wait_true_is_immediate_and_final_timeout_tick_can_satisfy(rt):
    ctx=Context(project([]),rt.kin,rt.sim.read_state,rt.settings)
    await rt.delay(.1,ctx,True)
    assert ctx.elapsed==0
    await rt.delay(.04,ctx,clock_at(.04))
    assert ctx.elapsed==pytest.approx(.04)


async def test_runtime_false_wait_stops_and_never_grants_success_receipt(rt):
    p=project([{'op':'wait_until','id':'false-wait','condition':False,'timeout':.05},
               {'op':'print','value':'must not run'}])
    await rt.launch('a',p)
    assert rt.preview['condition_checks'][0]['result']=='unresolved_in_model'
    await rt.task
    assert rt.run['status']=='error' and rt.run['block']=='false-wait'
    assert not rt.receipts and rt.sim.commands==0
    assert not any(x['msg']=='must not run' for x in rt.logs)
    assert any('等待条件未满足' in x['msg'] for x in rt.logs)


async def test_runtime_wait_reads_changing_mock_feedback(rt):
    rt.time_scale=1
    p=project([{'op':'wait_until','id':'live-joint','condition':joint_at(),'timeout':.3},
               {'op':'print','value':'feedback arrived'}])
    await rt.launch('a',p)
    assert rt.preview['condition_checks'][0]['result']=='unresolved_in_model'
    async def update():
        await asyncio.sleep(.035)
        rt.sim.q[0]=rt.sim.target[0]=30
    updater=asyncio.create_task(update())
    await rt.task;await updater
    assert rt.run['status']=='completed' and rt.preview['hash'] in rt.receipts
    assert any(x['msg']=='feedback arrived' for x in rt.logs)
    assert 0<rt.run['elapsed']<.3


async def test_complete_mock_move_and_j1_arrival_condition(rt):
    p=project([{'op':'enable'},{'op':'speed','value':100},{'op':'joint','joint':1,'angle':30},
               {'op':'wait_until','id':'arrive','condition':joint_at(),'timeout':1},
               {'op':'if','condition':joint_at(),'then':[{'op':'print','value':'J1 reached 30±0.5'}],
                'else':[{'op':'print','value':'wrong branch'}]}])
    await rt.launch('a',p);await rt.task
    assert rt.run['status']=='completed' and rt.sim.commands>0
    assert abs(rt.sim.read_state().q[0]-30)<=.5
    assert any(x['msg']=='J1 reached 30±0.5' for x in rt.logs)
    assert not any(x['msg']=='wrong branch' for x in rt.logs)
    assert rt.preview['hash'] in rt.receipts


async def test_empty_while_until_and_wait_clock_match_preview(rt):
    p=project([{'op':'set','name':'n','value':0},
               {'op':'while','condition':{'calc':'<','args':[{'get':'time'},.06]},
                'body':[{'op':'change','name':'n','value':1}]},
               {'op':'while','until':True,'condition':clock_at(.1),
                'body':[{'op':'change','name':'n','value':1}]},
               {'op':'if','condition':{'calc':'==','args':[{'var':'n'},5]},
                'then':[{'op':'print','value':'five iterations'}]},
               {'op':'wait_until','condition':clock_at(.15),'timeout':.1}])
    await rt.launch('a',p);await rt.task
    assert rt.run['status']=='completed'
    assert rt.run['elapsed']==pytest.approx(rt.preview['duration'])
    assert rt.run['elapsed']==pytest.approx(.16)
    assert any(x['msg']=='five iterations' for x in rt.logs)


async def test_cycle_preview_and_runtime_share_program_clock(rt):
    p=project([{'op':'wait_until','id':'clock','condition':clock_at(.06),'timeout':.2}])
    await rt.launch('a',p,cycles=2);await rt.task
    assert rt.run['status']=='completed' and rt.preview['duration']==pytest.approx(.06)
    assert rt.run['elapsed']==pytest.approx(.06)
    waits=rt.preview['condition_checks']
    assert len(waits)==2 and waits[0]['waited_s']==pytest.approx(.06) and waits[1]['waited_s']==0
    assert len(rt.preview['warnings'])==1


async def test_estop_interrupts_condition_wait_without_receipt(rt):
    rt.time_scale=1
    await rt.launch('a',project([{'op':'wait_until','condition':False,'timeout':1}]))
    await asyncio.sleep(.025)
    await rt.emergency_stop();await rt.task
    assert rt.estop and not rt.receipts and rt.sim.commands==0


@pytest.mark.parametrize('path',sorted((ROOT/'examples').glob('*.piper.json')),ids=lambda p:p.stem)
async def test_existing_example_completes_full_accelerated_mock(path,monkeypatch,request):
    if path.name=='12-mujoco-sort.piper.json':
        # This example relies on contact physics. Test the Mock boundary here,
        # and run the complete program with scripts.check_blockly_sort.
        rt=Runtime(hardware=None)
        rt.owner='offline'
        try:
            with pytest.raises(ProgramError) as error:
                await rt.launch('offline',json.loads(path.read_text()))
            assert error.value.code=='OBB_SCENE' and not rt.sim.commands
        finally:await rt.shutdown()
        return
    # Verify every interpreter action and Mock command, not physical timing.
    # time_scale advances Mock's explicit model clock; yielding without a wall
    # delay keeps this offline regression finite and does not touch any driver.
    real_sleep=asyncio.sleep
    async def yield_only(seconds):await real_sleep(0)
    monkeypatch.setattr(asyncio,'sleep',yield_only)
    runtime=Runtime(hardware=None,settings=Settings(),time_scale=1000);runtime.owner='offline'
    try:
        await runtime.launch('offline',json.loads(path.read_text()))
        await runtime.task
        assert runtime.run['status']=='completed',list(runtime.logs)[-3:]
        assert runtime.preview['hash'] in runtime.receipts
        request.node.user_properties.extend([('example',path.name),('mock_status',runtime.run['status']),
                                            ('mock_commands',runtime.sim.commands),
                                            ('planned_s',runtime.preview['duration']),
                                            ('hardware_commands_sent',False)])
    finally:await runtime.shutdown()
