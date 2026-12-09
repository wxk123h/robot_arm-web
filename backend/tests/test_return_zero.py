import asyncio
import numpy as np
import pytest

from backend.classroom import MOTION_UNLOCK_CODE
from backend.drivers.mock import MockDriver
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
    assert rt.sim.commands>2 and rt.sim.read_state().q==[0]*rt.kin.dof
    assert rt.sim.gripper==27 and rt.interaction.plan is None
    await rt.shutdown()


@pytest.mark.parametrize('robot',['piper','midi','nero'])
async def test_real_zero_rehearses_then_obeys_unlock_and_soft_limits(robot):
    arm=ClassroomArm(7 if robot=='nero' else 6)
    rt=Runtime(arm,robot_id=robot,time_scale=60)
    arm.q[:]=rt.profile['rest_q'];arm.target[:]=arm.q;arm.gripper=arm.gripper_target=25
    rt.owner='a';rt.mode='observe';rt.motion_lock.set_active(True)
    with pytest.raises(ProgramError):await rt.command('a',{'type':'return_zero','mode':'observe'})
    rt.mode='real'
    with pytest.raises(ProgramError):await rt.command('b',{'type':'return_zero','mode':'real'})
    await rt.command('a',{'type':'return_zero','mode':'real'})
    await rt.interaction.rehearsal
    plan=rt.interaction.plan
    assert plan['purpose']=='return_zero' and plan['status']=='rehearsed'
    assert arm.enables==arm.commands==0
    expected=np.clip(rt.profile['zero_q'],rt.safety.lower,rt.safety.upper)
    np.testing.assert_allclose(plan['goal']['q'],expected,atol=1e-8)
    action={'type':'plan_execute','plan_id':plan['id'],'mode':'real','confirmed':True}
    await rt.command('a',{'type':'heartbeat'})
    with pytest.raises(ProgramError,match='解锁'):await rt.command('a',action)
    assert arm.enables==arm.commands==0
    await rt.command('a',{**action,'unlock_code':MOTION_UNLOCK_CODE})
    async def beat():
        while not rt.task.done():
            await rt.command('a',{'type':'heartbeat'});await asyncio.sleep(.05)
    await asyncio.gather(beat(),rt.task)
    assert rt.run['status']=='completed' and arm.enables==1 and arm.commands>1
    np.testing.assert_allclose(arm.read_state().q,expected,atol=rt.settings.tolerance)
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
    expected=np.clip([0]*6,rt.safety.lower,rt.safety.upper) if arm else [0]*6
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
