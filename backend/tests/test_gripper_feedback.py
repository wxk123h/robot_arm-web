import asyncio
import time

import numpy as np
import pytest

from backend.classroom import MOTION_UNLOCK_CODE
from backend.drivers.mock import MockDriver
from backend.runtime import Runtime
from backend.safety import ProgramError
from backend.tests.test_classroom import ClassroomArm


def rig(mode='sim', robot='piper_x', writable=True):
    fixture=ClassroomArm(7 if robot=='nero' else 6)
    fixture.robot_id=robot;fixture.allow_motion=writable
    rt=Runtime(fixture,robot_id=robot)
    rt.owner='operator';rt.mode=mode;rt.motion_lock.set_active(writable)
    rt.heartbeats['operator']=time.monotonic()
    return rt,fixture


async def preview(rt,width=22,effort=.2):
    await rt.command('operator',{'type':'gripper_preview','mode':rt.mode,'width':width,'effort':effort,'request_id':'gesture1'})
    return rt.grip_control.ticket[-1]['id']


@pytest.mark.parametrize('robot', ['piper','piper_x','nero','midi'])
async def test_manual_gripper_moves_mock_jaw_only_and_gives_reached_feedback(robot):
    rt,arm=rig(robot=robot)
    q=rt.sim.q.copy()
    token=await preview(rt)
    assert not rt.sim.enabled and not arm.commands and rt.sim.commands==0
    await rt.command('operator',{'type':'gripper_execute','mode':'sim','id':token})
    await rt.task
    assert rt.run['status']=='completed' and abs(rt.sim.read_state().gripper-22)<=.5
    np.testing.assert_array_equal(q,rt.sim.q)
    assert rt.sim.gripper_enabled and not rt.sim.enabled and arm.commands==0


@pytest.mark.parametrize('mode', ['sim', 'real'])
@pytest.mark.parametrize('robot', ['piper', 'piper_x', 'nero', 'midi'])
async def test_direct_gripper_retargets_only_the_jaw(mode,robot,monkeypatch):
    rt,arm=rig(mode, robot)
    driver=rt.driver
    original=driver.send_gripper_only
    joints=driver.q.copy()
    writes=[]
    first=asyncio.Event()

    def send(width,effort):
        writes.append((width,effort))
        original(width,effort)
        first.set()

    monkeypatch.setattr(driver,'send_gripper_only',send)
    command={'type':'gripper_move','mode':mode,'width':8,'effort':.2}
    async def beat():
        while True:
            await rt.command('operator',{'type':'heartbeat'})
            await asyncio.sleep(.05)
    heartbeat=asyncio.create_task(beat())
    try:
        await rt.command('operator',command)
        await asyncio.wait_for(first.wait(),1)
        task=rt.task
        await rt.command('operator',{**command,'width':22})
        await rt.command('operator',{**command,'width':48,'effort':.24})
        assert rt.task is task
        await asyncio.wait_for(task,3)
        assert writes==[(8,.2),(48,.24)]
        assert rt.run['status']=='completed'
        assert abs(driver.read_state().gripper-48)<=.5
        np.testing.assert_array_equal(joints,driver.q)
        assert not driver.enabled and arm.enables==0
    finally:
        heartbeat.cancel()
        await asyncio.gather(heartbeat,return_exceptions=True)
        await rt.shutdown()


async def test_direct_gripper_rejects_stale_feedback_and_invalid_effort(monkeypatch):
    rt,arm=rig('real')
    command={'type':'gripper_move','mode':'real','width':8,'effort':.2}
    with pytest.raises(ProgramError,match='力度'):
        await rt.command('operator',{**command,'effort':999})
    read=arm.read_state
    def stale():
        state=read()
        state.gripper_feedback_age_ms=150
        return state
    monkeypatch.setattr(arm,'read_state',stale)
    with pytest.raises(ProgramError,match='夹爪反馈'):
        await rt.command('operator',command)
    assert not arm.commands and not arm.enables and rt.task is None
    await rt.shutdown()


async def test_piper_manual_torque_limit_only_in_real_mode():
    from backend.drivers.piper_x import PiperXDriver

    rt, arm = rig('real', 'piper')
    adapter = PiperXDriver(profile={'robot_id': 'piper'})
    arm.manual_gripper_effort_limit = adapter.manual_gripper_effort_limit
    arm.manual_gripper_effort_default = adapter.manual_gripper_effort_default
    try:
        default = rt.settings.gripper_effort
        assert default == .5 and rt.state()['direct_gripper_effort_max'] == 3
        assert rt.state()['direct_gripper_effort_default'] == 1
        assert rt.safety.gripper_width_limits() == (3, 65)
        cmd = {'type': 'gripper_move', 'mode': 'real', 'width': 35}
        with pytest.raises(ProgramError, match='力度'):
            await rt.command('operator', {**cmd, 'effort': 3.01})
        for width in (2.99, 65.01):
            with pytest.raises(ProgramError, match='3～65 mm'):
                await rt.command('operator', {**cmd, 'width': width, 'effort': 3})
        for width in (3, 65):
            assert rt.safety.gripper(width, .3)[0] == width
        for width in (0, 70):
            rt.safety.gripper_feedback(width)
            with pytest.raises(ProgramError, match='3～65 mm'):
                rt.safety.gripper(width, .3)
        with pytest.raises(ProgramError, match='力度'):
            await preview(rt, 35, 3)
        await rt.command('operator', {**cmd, 'effort': 3})
        await asyncio.wait_for(rt.task, 1)
        assert rt.run['status'] == 'completed'
        assert rt.state()['gripper_action']['effort'] == 3 and arm.enables == 0

        rt.mode = 'sim'
        assert rt.state()['direct_gripper_effort_max'] == default
        assert rt.state()['direct_gripper_effort_default'] == default
        with pytest.raises(ProgramError, match='力度'):
            await rt.command('operator', {**cmd, 'mode': 'sim', 'effort': 3})
    finally:
        await rt.shutdown()


async def test_opening_timeout_holds_measured_position_without_an_error_notice(monkeypatch):
    rt, arm = rig('real', 'piper')
    rt.settings.arrival_timeout = 1
    arm.manual_gripper_effort_limit = 3.0
    goal = rt.safety.gripper_width_limits()[1]
    arm.gripper = arm.gripper_target = goal - 5
    arm.gripper_enabled = True
    events = []
    hold = arm.hold

    async def collect(event):
        events.append(event.copy())

    def hold_position():
        events.append({'type': 'hold'})
        hold()

    monkeypatch.setattr(rt, 'emit', collect)
    monkeypatch.setattr(arm, 'hold', hold_position)
    monkeypatch.setattr(arm, 'send_gripper_only', lambda width, effort: None)
    try:
        await rt.command('operator', {'type': 'gripper_move', 'mode': 'real', 'width': goal, 'effort': 1})
        while not rt.task.done():
            await rt.command('operator', {'type': 'heartbeat'})
            await asyncio.sleep(.025)
        assert rt.run['status'] == 'stopped' and not rt.run['completed']
        assert arm.gripper_target == goal - 5
        assert [event['type'] for event in events].count('hold') == 1
        assert not any(event['type'] == 'error' for event in events)
    finally:
        await rt.shutdown()


async def test_real_jaw_only_requires_rehearsal_confirmation_and_fresh_measured_start():
    rt,arm=rig('real')
    token=await preview(rt,32)
    cmd={'type':'gripper_execute','mode':'real','id':token}
    with pytest.raises(ProgramError,match='确认'):await rt.command('operator',cmd)
    assert arm.commands==arm.enables==0
    cmd.update(id=await preview(rt,32),confirmed=True)
    arm.gripper=arm.gripper_target=29.
    with pytest.raises(ProgramError,match='起点'):await rt.command('operator',cmd)
    assert arm.commands==arm.enables==0
    cmd['id']=await preview(rt,31)
    await rt.command('operator',cmd)
    while not rt.task.done():
        await rt.command('operator',{'type':'heartbeat'});await asyncio.sleep(.025)
    assert rt.run['status']=='completed'
    assert arm.commands==1 and arm.enables==0
    assert list(arm.q)==[0]*6 and not arm.enabled and abs(arm.gripper-31)<=.5
    with pytest.raises(ProgramError,match='预演'):await rt.command('operator',cmd)
    await rt.shutdown()


async def test_read_only_cannot_preview_or_send_real_jaw_and_stale_width_is_unavailable():
    rt,arm=rig('observe',writable=False)
    for mode in ('sim','observe','real'):
        with pytest.raises(ProgramError):await rt.command('operator',{'type':'gripper_preview','mode':mode,'width':8,'effort':.2})
    rt.mode='real'
    with pytest.raises(ProgramError,match='只读'):await preview(rt)
    assert arm.enables==arm.commands==0
    rt,arm=rig('real')
    saved=arm.read_state
    def stale():
        s=saved();s.gripper_feedback_age_ms=170.;return s
    arm.read_state=stale
    with pytest.raises(ProgramError,match='夹爪反馈'):await preview(rt)
    assert not rt.grip_control.ticket and arm.commands==0


async def test_comparison_uses_distinct_sources_and_does_not_publish_fake_stale_deltas():
    rt,arm=rig()
    q=[8.,20.,-25.,4.,10.,0];arm.q[:]=q;arm.target[:]=q
    rt.sim=MockDriver([0]*6,20)
    d=rt.state()['comparison']
    assert d['source']=='hardware' and d['reference']=='simulation' and min(d['delta_q'])==-20
    assert abs(d['tcp_mm']-np.linalg.norm(rt.kin.fk(q)[:3,3]-rt.kin.fk([0]*6)[:3,3])*1000)<1e-8
    arm.age_ms=500
    stale=rt.state()['comparison']
    assert not stale['fresh'] and stale['delta_q'] is None and stale['measured_q'] is None
    rt.hardware=None
    assert rt.state()['comparison']['source']=='simulation'


async def test_invalid_width_or_force_rejected_before_driver_access():
    rt,arm=rig()
    for width,effort in [(101,.2),(12,20),(float('nan'),.2),(True,.2)]:
        with pytest.raises(ProgramError):await preview(rt,width,effort)
    assert rt.sim.commands==arm.commands==0


async def test_same_width_requires_a_new_feedback_frame_and_preserves_unexecuted_joint_goal():
    rt,arm=rig('real')
    await rt.interaction.begin('operator','real')
    target=rt.interaction.target
    first=time.monotonic()
    read=arm.read_state
    def prior_sample():
        s=read()
        s.gripper_received_at=first
        return s.refresh_ages(time.monotonic())
    arm.read_state=prior_sample
    token=await preview(rt,35)
    await rt.command('operator',{'type':'gripper_execute','mode':'real','confirmed':True,'id':token,'unlock_code':MOTION_UNLOCK_CODE})
    await rt.task
    assert rt.run['status']=='error' and arm.commands==1
    assert rt.interaction.target is target and arm.enables==0


@pytest.mark.parametrize('family',['nero'])
def test_jaw_hold_never_reenables_a_disabled_gripper_or_reissues_joint_commands(family):
    from backend.tests.test_nero_driver import driver as nero
    adapter=nero()
    adapter.snapshot.gripper_enabled=True
    adapter.commanded_joints=True
    adapter.send_gripper_only(20,.2)
    n=len(adapter.sdk.calls)
    adapter.snapshot.gripper_enabled=False
    adapter.hold()
    assert len(adapter.sdk.calls)==n
    assert not adapter.commanded_joints and not adapter.commanded_gripper


async def test_jaw_hold_failure_is_reported_and_not_retried():
    rt,arm=rig('real')
    count=[]
    def failed_hold():
        count.append(1)
        raise OSError('in-memory transport closed')
    arm.hold=failed_hold
    token=await preview(rt,35)
    await rt.command('operator',{'type':'gripper_execute','mode':'real','confirmed':True,'id':token,'unlock_code':MOTION_UNLOCK_CODE})
    await rt.task
    assert rt.run['status']=='error' and len(count)==1 and arm.commands==1
    assert any('保持未确认' in entry['msg'] for entry in rt.logs)


def test_command_units_follow_sdk_and_legacy_x_force_program_is_not_relabelled():
    from backend.gripper_control import station_effort_unit, verify_effort_contract
    rt,arm=rig('real')
    arm.gripper_effort_unit='N·m'
    saved={'schema':1,'robot_id':'piper_x','program':[{'op':'enable'},{'op':'gripper','width':4,'effort':.2}],'poses':{}}
    assert station_effort_unit(rt)=='N·m'
    with pytest.raises(ProgramError,match='工程夹爪参数单位为 N'):verify_effort_contract(rt,saved)
    verify_effort_contract(rt,{**saved,'gripper_effort_unit':'N·m'})
    assert arm.commands==arm.enables==0


def test_live_joint_readback_is_raw_even_if_axis_is_outside_x_urdf():
    rt,arm=rig('observe',writable=False)
    q=[-5.808,-2.402,2.388,34.794,-4.9,-2.489]
    arm.q[:]=q;arm.target[:]=q
    d=rt.state()['comparison']
    assert d['outside_urdf']==[2,3] and d['measured_q']==q
    with pytest.raises(ProgramError):rt.interaction.snapshot('real')
    assert arm.commands==0 and list(rt.sim.q)==[0]*6


def test_angular_gripper_data_cannot_become_a_width():
    from backend.gripper_control import fresh_width
    from backend.drivers.base import ArmState
    s=ArmState(gripper=35,gripper_feedback_age_ms=0,gripper_angle_deg=12.5,gripper_mode='angle')
    assert not fresh_width(s)


async def test_only_non_writable_simulation_tolerates_a_render_stall():
    async def compare(writable):
        rt,arm=rig('sim',writable=writable)
        rt.task=asyncio.create_task(asyncio.sleep(8))
        rt.run.update(status='running')
        rt.heartbeats[rt.owner]=time.monotonic()-.45
        await rt.start_services()
        try:
            await asyncio.sleep(.05)
            assert rt.pause_requested==writable
            rt.heartbeats[rt.owner]=time.monotonic()-.9
            await asyncio.sleep(.05)
            assert rt.run['status']=='paused' and not arm.commands
            await rt.command(rt.owner,{'type':'heartbeat'})
            assert rt.pause_requested
        finally:
            await rt.shutdown()
    for writable in (False,True):await compare(writable)
