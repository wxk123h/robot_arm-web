import asyncio

import numpy as np
import pytest

from backend.drivers.mock import MockDriver
from backend.interpreter import Context
from backend.runtime import Runtime
from backend.safety import ProgramError
from backend.tests.test_classroom import ClassroomArm


@pytest.mark.parametrize('robot', ['piper', 'nero', 'midi'])
async def test_zero_is_simulated_motion_with_constant_gripper(robot):
    rt = Runtime(robot_id=robot, time_scale=60)
    rt.owner = 'a'
    start = list(rt.profile['rest_q'])
    start[0] = 12
    rt.sim = MockDriver(start, 27)
    await rt.command('a', {'type':'return_zero','mode':'sim'})
    assert rt.run['status']=='running'
    await rt.task
    assert rt.run['status']=='completed'
    assert rt.sim.commands>2
    np.testing.assert_allclose(rt.sim.read_state().q,rt.profile['zero_q'],atol=1e-9)
    assert rt.sim.gripper==27 and rt.interaction.plan is None
    if robot=='piper':
        state=rt.state()
        np.testing.assert_allclose(state['ee'][:3],rt.kin.pose([0]*6)[:3],atol=1e-5)
        np.testing.assert_allclose(state['ee'][3:],[0,90,0],atol=1e-5)
        np.testing.assert_allclose(state['ee_quat'],[0,2**-.5,0,2**-.5],atol=1e-7)
    await rt.shutdown()


async def test_simulation_pause_freezes_active_move_and_resumes():
    rt=Runtime(robot_id='piper',time_scale=20)
    rt.owner='a'
    rt.settings.speed=50
    project={'schema':1,'poses':{},'program':[
        {'op':'enable'},{'op':'speed','value':20},
        {'op':'zero'},{'op':'movel','xyz':[200,0,30],'quat':[0,1,0,0],'id':'linear'},
    ]}
    try:
        await rt.launch('a',project)
        assert rt.preview['duration']<26
        async def wait_for_linear_motion():
            while rt.run['block']!='linear' or not rt.in_motion:
                await asyncio.sleep(.002)
        await asyncio.wait_for(wait_for_linear_motion(),5)
        await rt.command('a',{'type':'pause'})
        assert rt.run['status']=='paused'
        paused=rt.state()
        elapsed=rt.run['elapsed']
        commands=rt.sim.commands
        await asyncio.sleep(.08)
        assert rt.run['elapsed']==elapsed
        assert rt.sim.read_state().q==paused['q']
        assert rt.sim.commands==commands
        await rt.command('a',{'type':'resume'})
        await rt.task
        assert rt.run['status']=='completed'
        assert rt.sim.commands>commands
        np.testing.assert_allclose(rt.kin.pose(rt.preview['end']['q'])[:3],[200,0,30],atol=.15)
    finally:
        await rt.shutdown()


async def test_simulation_ends_at_goal_without_skipping_intermediate_motion():
    rt=Runtime(robot_id='piper',time_scale=50)
    rt.sim.enable()
    start=np.array(rt.sim.read_state().q)
    context=Context({'program':[]},rt.kin,rt.sim.read_state,rt.settings)
    nearby=start.copy();nearby[0]+=rt.settings.tolerance/2
    try:
        await rt.move(rt.planner.joint(start,nearby,20),context)
        assert context.elapsed==0 and rt.sim.commands==0

        midpoint=start.copy();midpoint[0]+=5
        outward=rt.planner.joint(start,midpoint,30)
        inward=rt.planner.joint(midpoint,start,30)
        path=np.concatenate([outward,inward[1:]])
        await rt.move(path,context)
        assert rt.sim.commands>=len(outward)
        assert context.elapsed>0
        np.testing.assert_allclose(rt.sim.read_state().q,start,atol=rt.settings.tolerance)
    finally:
        await rt.shutdown()


@pytest.mark.parametrize('robot',['piper','midi','nero'])
async def test_real_zero_obeys_owner_and_sends_model_zero_goal(robot):
    arm=ClassroomArm(7 if robot=='nero' else 6)
    rt=Runtime(arm,robot_id=robot,time_scale=60)
    arm.q[:]=rt.profile['rest_q'];arm.target[:]=arm.q;arm.gripper=arm.gripper_target=25
    rt.owner='a';rt.mode='observe';rt.motion_lock.set_active(True)
    with pytest.raises(ProgramError):await rt.command('a',{'type':'return_zero','mode':'observe'})
    rt.mode='real'
    with pytest.raises(ProgramError):await rt.command('b',{'type':'return_zero','mode':'real'})
    assert arm.enables==arm.commands==0
    expected=np.clip(rt.profile['zero_q'],rt.safety.lower,rt.safety.upper)
    await rt.command('a',{'type':'heartbeat'})
    await rt.command('a',{'type':'return_zero','mode':'real'})
    assert arm.enables==1 and arm.commands==1
    np.testing.assert_allclose(arm.target,expected,atol=1e-8)
    assert arm.gripper==25
    await rt.shutdown()


async def test_zero_respects_workspace_estop_and_mode_changes():
    rt=Runtime();rt.owner='a';rt.sim=MockDriver([0,35,-35,0,0,0])
    with pytest.raises(ProgramError):await rt.command('a',{'type':'return_zero','mode':'real'})
    await rt.command('a',{'type':'estop'})
    with pytest.raises(ProgramError):await rt.command('a',{'type':'return_zero','mode':'sim'})
    await rt.command('a',{'type':'estop_clear','confirmed':True})
    rt.settings.table_z=300;rt.reconfigure()
    with pytest.raises(ProgramError,match='工作空间'):await rt.command('a',{'type':'return_zero','mode':'sim'})
    assert rt.sim.commands==0 and rt.task is None
    await rt.shutdown()


@pytest.mark.parametrize('motion_station',[False,True])
async def test_blockly_zero_action_uses_same_goal_for_preview_and_run(motion_station):
    arm=ClassroomArm() if motion_station else None
    rt=Runtime(arm,time_scale=60);rt.owner='a'
    start=[10,20,-30,0,0,0]
    rt.sim=MockDriver(start,31)
    if arm:arm.q[:]=start;arm.target[:]=start
    program={'schema':1,'poses':{},'program':[{'op':'enable'},{'op':'zero','id':'z'}]}
    preview=await rt.prepare(program)
    expected=np.clip(rt.profile['zero_q'],rt.safety.lower,rt.safety.upper) if arm else rt.profile['zero_q']
    np.testing.assert_allclose(preview['end']['q'],expected,atol=1e-9)
    if arm:
        real_preview=await rt.prepare(program,'real')
        np.testing.assert_allclose(real_preview['end']['q'],expected,atol=1e-9)
        assert real_preview['warnings']
    await rt.launch('a',program);await rt.task
    assert rt.run['status']=='completed'
    np.testing.assert_allclose(rt.sim.read_state().q,expected,atol=rt.settings.tolerance)
    assert rt.sim.gripper==31 and (not arm or arm.commands==0)
    await rt.shutdown()
