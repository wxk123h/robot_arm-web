"""Interaction regression tests use only in-process Mock/Fake drivers."""
import asyncio
import copy
import json
import threading
import time

import numpy as np
import pytest
from scipy.spatial.transform import Rotation

from backend.config import Settings, load_settings
from backend.drivers.mock import MockDriver
from backend.models import robot_profile
from backend.classroom import MOTION_UNLOCK_CODE
from backend.runtime import Runtime
from backend.safety import ProgramError


class FakeArm(MockDriver):
    allow_motion = True
    halted = False
    halt_reason = None
    connected = True
    age_ms = 0
    guard_error = None

    def __init__(self, q=None):
        super().__init__(q)
        self.sent = []
        self.enables = 0

    def read_state(self):
        state = super().read_state()
        state.connected = self.connected
        state.feedback_age_ms = self.age_ms
        return state

    def enable(self):
        self.enables += 1
        super().enable()

    def send_joints(self, q):
        self.sent.append(np.array(q, copy=True))
        super().send_joints(q)

    def renew_lease(self):
        pass

    def _guard(self, enabled=True):
        if self.guard_error:
            raise ProgramError('DRIVER_GUARD', self.guard_error)

    def keepalive(self):
        pass

    def clear_halt(self):
        self.halted = False


@pytest.fixture
async def rt(request):
    robot = getattr(request, 'param', 'piper')
    q = None if robot == 'piper' else robot_profile(robot)['initial_q']
    settings = Settings() if robot == 'piper' else load_settings(robot)
    runtime = Runtime(hardware=FakeArm(q), settings=settings, time_scale=50, robot_id=robot)
    runtime.sim=MockDriver(q)  # PiPER tests exercise the established singular reference pose.
    runtime.owner = 'a'
    runtime.events = []
    async def capture(event):
        runtime.events.append(copy.deepcopy(event))
    runtime.emit = capture
    yield runtime
    await runtime.shutdown()


async def begin(rt, source='sim'):
    await rt.command('a', {'type': 'target_begin', 'source': source})
    return rt.interaction.target['id']


async def goal_plan(rt, source='sim', angle=3, kind='joint'):
    target_id = await begin(rt, source)
    q = rt.interaction.target['q'].copy()
    q[0] += angle
    await rt.command('a', {'type': 'target_joints', 'target_id': target_id, 'seq': 1, 'q': q})
    await rt.interaction.worker
    assert rt.interaction.target['status'] == 'valid'
    await rt.command('a', {'type': 'target_plan', 'target_id': target_id, 'seq': 1, 'kind': kind, 'speed': 100})
    return rt.interaction.plan['id']


def blocked_ik(rt, monkeypatch):
    entered, release = asyncio.Event(), threading.Event()
    loop = asyncio.get_running_loop()
    def solve(target, seed, **kwargs):
        loop.call_soon_threadsafe(entered.set)
        assert release.wait(3), 'test did not release worker'
        q = np.array(seed, copy=True)
        q[0] += 1
        return q
    monkeypatch.setattr(rt.kin, 'ik', solve)
    return entered, release


async def pose_update(rt, seq=1):
    t = rt.interaction.target
    await rt.command('a', {'type': 'target_update', 'target_id': t['id'], 'seq': seq,
                           'xyz': t['xyz'], 'quat': t['quat']})


async def test_tcp_drag_at_stationary_goal_returns_serializable_ack(rt):
    rt.mode = 'real'
    rt.hardware.enable()
    pose = rt.kin.fk(rt.hardware.read_state().q)
    rt.heartbeats['a'] = time.monotonic()

    await rt.command('a', {'type': 'tcp_drag', 'drag_id': 'stationary', 'constraint': 'position',
                           'begin': True, 'xyz': (pose[:3, 3] * 1000).tolist()})

    assert json.loads(json.dumps(rt.events[-1])) == {
        'type': 'tcp_drag_result', 'drag_id': 'stationary', 'reached': True,
    }
    assert not rt.hardware.sent


@pytest.mark.parametrize('constraint', ['position', 'locked', 'rotate'])
async def test_tcp_drag_follows_with_bounded_steps_from_measured_joints(rt, constraint):
    rt.mode = 'real'
    driver = rt.hardware
    driver.q[:] = [0, 52, -60, 8, 30, 12]
    driver.target[:] = driver.q
    driver.enable()
    anchor = rt.kin.fk(driver.q)
    goal = anchor.copy()
    goal[0, 3] += .012
    goal[:3, :3] = Rotation.from_euler('x', 6, degrees=True).as_matrix() @ anchor[:3, :3]
    msg = {'type': 'tcp_drag', 'drag_id': 'test', 'constraint': constraint, 'begin': True,
           'xyz': (goal[:3, 3] * 1000).tolist(),
           'quat': Rotation.from_matrix(goal[:3, :3]).as_quat().tolist()}
    step_limit = 3.0
    for _ in range(12):
        rt.heartbeats['a'] = time.monotonic()
        previous = driver.q.copy()
        await rt.command('a', msg)
        msg['begin'] = False
        if driver.sent:
            np.testing.assert_array_less(np.abs(driver.sent[-1] - previous), step_limit + 1e-8)
            driver.q[:] = driver.sent[-1]
        await asyncio.sleep(.034)
    assert driver.sent
    actual = rt.kin.fk(driver.q)
    orientation = Rotation.from_matrix(actual[:3, :3] @ anchor[:3, :3].T).magnitude()
    if constraint == 'locked':
        assert orientation <= np.deg2rad(.1001)
    elif constraint == 'position':
        assert orientation > np.deg2rad(.1)
    else:
        assert np.linalg.norm(actual[:3, 3] - anchor[:3, 3]) <= .00101
        assert orientation > np.deg2rad(.1)
    await rt.command('a', {'type': 'tcp_drag_end', 'drag_id': 'test'})
    sent = len(driver.sent)
    with pytest.raises(ProgramError, match='会话已结束'):
        await rt.command('a', msg)
    assert len(driver.sent) == sent


async def test_tcp_drag_stops_when_feedback_is_stale(rt):
    rt.mode = 'real'
    rt.hardware.enable()
    rt.heartbeats['a'] = time.monotonic()
    msg = {'type': 'tcp_drag', 'drag_id': 'stale', 'constraint': 'position', 'begin': True,
           'xyz': rt.kin.pose(rt.hardware.q)[:3]}
    await rt.command('a', msg)
    rt.hardware.age_ms = 101
    with pytest.raises(ProgramError, match='超过 100 ms'):
        await rt.command('a', {**msg, 'begin': False})
    assert rt.tcp_drag is None
    assert not rt.hardware.sent


async def test_tcp_drag_advances_between_browser_updates_at_100_hz(rt):
    rt.mode = 'real'
    rt.settings.speed = 10
    driver = rt.hardware
    driver.q[:] = [0, 52, -60, 8, 30, 12]
    driver.target[:] = driver.q
    driver.enable()
    initial = driver.q.copy()
    goal = rt.kin.fk(initial)[:3, 3] * 1000
    goal[0] += 60
    rt.heartbeats['a'] = time.monotonic()

    await rt.command('a', {'type': 'tcp_drag', 'drag_id': 'slow-browser', 'constraint': 'position',
                           'begin': True, 'xyz': goal.tolist()})
    started = rt.tcp_drag['started']
    first_step=np.max(np.abs(driver.sent[0] - initial))
    assert rt.settings.max_velocity * .01 < first_step <= 3.0

    await rt.follow_tcp_drag(started + .005)
    assert len(driver.sent) == 1

    # Seven control ticks fit in one 80 ms wait for a browser update.
    for tick in range(1, 8):
        driver.q[:] = driver.sent[-1]
        tick_at=started + tick * .0101
        await rt.follow_tcp_drag(tick_at)
        assert rt.tcp_drag['last_step'] == tick_at
    assert len(driver.sent) > 1
    increments = np.diff(driver.sent, axis=0)
    np.testing.assert_array_less(np.max(np.abs(increments), axis=1), 3.0 + 1e-7)

    sent = len(driver.sent)
    await rt.follow_tcp_drag(started + .301)
    assert rt.tcp_drag is None
    assert len(driver.sent) == sent
    assert rt.events[-1]['drag_id'] == 'slow-browser'
    assert 'error' in rt.events[-1]


async def test_tcp_drag_advances_from_last_command_with_bounded_feedback_lead(rt, monkeypatch):
    rt.mode = 'real'
    rt.settings.speed = 100
    driver = rt.hardware
    driver.q[:] = [0, 52, -60, 8, 30, 12]
    driver.target[:] = driver.q
    driver.enable()
    initial = driver.q.copy()
    feedback = initial.copy()
    fixed = driver.read_state()

    def read_feedback():
        state = copy.copy(fixed)
        state.q = feedback.tolist()
        return state

    monkeypatch.setattr(driver, 'read_state', read_feedback)
    xyz = rt.kin.fk(initial)[:3, 3] * 1000
    xyz[0] += 60
    msg = {'type': 'tcp_drag', 'drag_id': 'lagged', 'constraint': 'position', 'begin': True,
           'xyz': xyz.tolist()}
    rt.heartbeats['a'] = time.monotonic()
    await rt.command('a', msg)
    msg['begin'] = False
    first = driver.sent[-1].copy()
    rt.tcp_drag['last_step'] = time.monotonic() - .045
    await rt.command('a', msg)
    second = driver.sent[-1].copy()
    assert 0 < np.max(np.abs(second - first)) and np.max(np.abs(second - feedback)) <= 3.0 + 1e-8
    for sign in (1, -1, 1, -1):
        feedback[0] = initial[0] + sign * .08
        rt.tcp_drag['last_step'] = time.monotonic() - .045
        await rt.command('a', msg)
        assert np.max(np.abs(driver.sent[-1] - feedback)) <= 3.0 + 1e-8
    axis = int(np.argmax(np.abs(second - initial)))
    direction = np.sign(second[axis] - initial[axis])
    assert np.all(np.diff([q[axis] for q in driver.sent]) * direction >= -1e-8)


@pytest.mark.parametrize('rt', ['piper', 'piper_x', 'nero'], indirect=True)
async def test_real_blockly_uses_slider_and_sdk_speed_blocks(rt, monkeypatch):
    rt.mode = 'real'
    driver = rt.hardware
    commands = []
    def send(q):
        commands.append((driver.joint_speed, q.tolist()))
        driver.q[:] = driver.target[:] = q
    monkeypatch.setattr(driver, 'send_joints', send)
    await rt.command('a', {'type': 'heartbeat'})
    await rt.command('a', {'type': 'sdk_speed', 'value': 35})
    assert rt.state()['active_sdk_speed'] == 35 and not commands

    program = {'schema': 1, 'robot_id': rt.robot_id, 'poses': {}, 'program': [
        {'op': 'enable'}, {'op': 'joint', 'joint': 1, 'angle': 5},
        {'op': 'speed', 'value': 100}, {'op': 'joint', 'joint': 1, 'angle': 10},
        {'op': 'speed', 'value': 25}, {'op': 'joint', 'joint': 1, 'angle': 0},
    ]}
    await rt.launch('a', program, 'real', confirmed=True)
    await rt.task

    assert rt.run['status'] == 'completed'
    assert [(speed, q[0]) for speed, q in commands] == [(35, 5), (50, 10), (25, 0)]
    assert all(len(q) == rt.profile['dof'] for _,q in commands)
    assert rt.state()['active_sdk_speed'] == 35


async def test_real_blockly_slider_changes_the_current_sdk_move(rt, monkeypatch):
    rt.mode = 'real'
    driver = rt.hardware
    first_write = asyncio.Event()
    speeds = []

    def send(q):
        speeds.append(driver.joint_speed)
        if driver.joint_speed == 50:
            driver.q[:] = driver.target[:] = q
        first_write.set()

    monkeypatch.setattr(driver, 'send_joints', send)
    await rt.command('a', {'type': 'heartbeat'})
    program = {'schema': 1, 'poses': {}, 'program': [
        {'op': 'enable'}, {'op': 'joint', 'joint': 1, 'angle': 5},
    ]}
    await rt.launch('a', program, 'real', confirmed=True)
    await asyncio.wait_for(first_write.wait(), .25)
    await rt.command('a', {'type': 'sdk_speed', 'value': 50})
    await rt.task

    assert rt.run['status'] == 'completed'
    assert speeds == [20, 50]


@pytest.mark.parametrize('mode', ['sim', 'observe', 'real'])
async def test_target_edit_is_independent_of_drivers_and_mode(rt, mode):
    rt.mode = mode
    await begin(rt, 'auto')
    source = 'real' if mode != 'sim' else 'sim'
    assert rt.interaction.target['source'] == source
    q = rt.interaction.target['q'].copy()
    q[0] = 4
    await rt.command('a', {'type': 'target_joints', 'target_id': rt.interaction.target['id'], 'seq': 1, 'q': q})
    await rt.interaction.worker
    assert rt.state()['target']['q'][0] == 4
    assert rt.mode == mode
    assert rt.sim.commands == rt.hardware.commands == rt.hardware.enables == 0
    assert not rt.sim.enabled and not rt.hardware.enabled
    assert rt.sim.read_state().q[0] == rt.hardware.read_state().q[0] == 0


async def test_explicit_real_source_never_falls_back(rt):
    rt.hardware.connected = False
    with pytest.raises(ProgramError, match='反馈'):
        await begin(rt, 'real')
    assert rt.interaction.target is None
    rt.hardware = None
    with pytest.raises(ProgramError, match='反馈'):
        await begin(rt, 'real')


async def test_quaternion_goal_and_nondefault_margin(rt):
    rt.settings.margin = 7
    rt.reconfigure()
    await begin(rt)
    q = rt.interaction.target['q'].copy()
    q[5] = 1
    desired = rt.kin.fk(q)
    quat = -2 * Rotation.from_matrix(desired[:3, :3]).as_quat()
    await rt.command('a', {'type': 'target_update', 'target_id': rt.interaction.target['id'], 'seq': 1,
                           'xyz': (desired[:3, 3] * 1000).tolist(), 'quat': quat.tolist()})
    await rt.interaction.worker
    target = rt.interaction.target
    assert target['status'] == 'valid'
    reached = rt.kin.fk(target['q'])
    assert np.linalg.norm(reached[:3, 3] - desired[:3, 3]) < .00016
    assert Rotation.from_matrix(desired[:3, :3].T @ reached[:3, :3]).magnitude() < .0011
    assert np.linalg.norm(target['quat']) == pytest.approx(1)
    assert np.all(np.array(target['q']) >= rt.kin.lower + 7)
    assert rt.sim.commands == 0


@pytest.mark.parametrize('kind,axis,sign', [(kind, axis, sign) for kind in ('translation', 'rotation')
                                         for axis in range(3) for sign in (-1, 1)])
@pytest.mark.parametrize('phase', ['drag', 'release'])
async def test_singular_pose_tracks_local_directions_and_rejects_remote_branches(rt, kind, axis, sign, phase):
    await begin(rt)
    q0 = np.array(rt.interaction.target['q'])
    desired = rt.kin.fk(q0)
    if kind == 'translation':
        desired[axis, 3] += sign * .009
    else:
        desired[:3, :3] = Rotation.from_rotvec(np.eye(3)[axis] * sign * .075).as_matrix() @ desired[:3, :3]
    await rt.command('a', {'type': 'target_update', 'target_id': rt.interaction.target['id'], 'seq': 1,
                           'xyz': (desired[:3, 3] * 1000).tolist(),
                           'quat': Rotation.from_matrix(desired[:3, :3]).as_quat().tolist(), 'phase': phase})
    await rt.interaction.worker
    target = rt.interaction.target
    assert rt.sim.commands == rt.hardware.commands == 0 and not rt.sim.enabled
    if (kind=='translation' and axis==1) or (kind=='rotation' and axis in (0,2)):
        # These tiny motions formerly selected a wrist posture >20° away.
        assert target['status']=='invalid' and target['solution_seq']==0
        assert np.max(np.abs(np.array(target['q'])-q0))<6
        return
    assert target['status']=='valid',target.get('reason')
    assert target['seq']==target['solved_seq']==target['solution_seq']==1
    actual=rt.kin.fk(target['q'])
    assert np.linalg.norm(actual[:3,3]-desired[:3,3])<.00016
    assert Rotation.from_matrix(desired[:3,:3].T@actual[:3,:3]).magnitude()<.0011
    rt.safety.joints(target['q'])
    assert rt.sim.commands == rt.hardware.commands == 0 and not rt.sim.enabled


async def test_virtual_ik_follows_nearby_valid_branch_and_rejects_unreachable_goal(rt):
    q0 = np.array([0, 30, -30, 0, 0, 0])
    pose = rt.kin.fk(q0)
    pose[:3, :3] = Rotation.from_rotvec([0, .025, 0]).as_matrix() @ pose[:3, :3]
    first = rt.kin.ik(pose, q0, robust=True)
    nearby = pose.copy()
    nearby[2, 3] += .0005
    second = rt.kin.ik(nearby, first, robust=True)
    assert np.max(np.abs(second - first)) < 5  # No unnecessary wrist-branch switch.
    await begin(rt)
    await rt.command('a', {'type': 'target_update', 'target_id': rt.interaction.target['id'], 'seq': 1,
                           'xyz': [2000, 0, 361], 'quat': rt.interaction.target['quat']})
    await rt.interaction.worker
    assert rt.interaction.target['status'] == 'invalid'
    assert rt.interaction.target['solution_seq'] == 0
    assert rt.sim.commands == rt.hardware.commands == 0


async def test_latest_mailbox_is_bounded_and_keeps_new_marker(rt, monkeypatch):
    await begin(rt)
    first_started, second_started = asyncio.Event(), asyncio.Event()
    first_release, second_release = threading.Event(), threading.Event()
    loop = asyncio.get_running_loop()
    calls = []
    x0 = rt.interaction.target['xyz'][0]
    def solve(pose, seed, **kwargs):
        calls.append(float(pose[0, 3] * 1000 - x0))
        gate, event = (first_release, first_started) if len(calls) == 1 else (second_release, second_started)
        loop.call_soon_threadsafe(event.set)
        assert gate.wait(3)
        q = np.array(seed, copy=True)
        q[0] = calls[-1]
        return q
    monkeypatch.setattr(rt.kin, 'ik', solve)
    target_id = rt.interaction.target['id']
    async def send(seq):
        xyz = rt.interaction.target['xyz'].copy()
        xyz[0] = x0 + seq / 100
        await rt.command('a', {'type': 'target_update', 'target_id': target_id, 'seq': seq,
                               'xyz': xyz, 'quat': rt.interaction.target['quat']})
    try:
        await send(1)
        await asyncio.wait_for(first_started.wait(), 1)
        # Holding the interpreter lock must not stall virtual intent updates.
        async with rt.command_lock:
            for seq in range(2, 201):
                await asyncio.wait_for(send(seq), 1)
        assert rt.interaction.pending[4] == 200 and len(calls) == 1
        first_release.set()
        await asyncio.wait_for(second_started.wait(), 1)
        target = rt.interaction.target
        assert target['seq'] == 200 and target['solution_seq'] == 1
        assert target['status'] == 'solving' and target['xyz'][0] == pytest.approx(x0 + 2)
        second_release.set()
        await asyncio.wait_for(rt.interaction.worker, 2)
        assert calls == pytest.approx([.01, 2])
        assert target['status'] == 'valid' and target['solved_seq'] == target['solution_seq'] == 200
        await send(199)
        assert target['seq'] == 200 and target['q'][0] == pytest.approx(2)
        assert rt.sim.commands == rt.hardware.commands == 0
    finally:
        first_release.set()
        second_release.set()


@pytest.mark.parametrize('action', ['stop', 'estop', 'takeover', 'disconnect', 'settings', 'clear'])
async def test_lifecycle_cannot_commit_inflight_target(rt, monkeypatch, tmp_path, action):
    import backend.config as config_module
    monkeypatch.setattr(config_module, 'ROOT', tmp_path)
    if action=='settings':rt.hardware.allow_motion=False
    await begin(rt)
    initial = rt.interaction.target['q'].copy()
    entered, release = blocked_ik(rt, monkeypatch)
    try:
        await pose_update(rt)
        await asyncio.wait_for(entered.wait(), 1)
        if action == 'disconnect':
            await rt.detach('a')
        elif action == 'settings':
            cfg = rt.settings.model_dump();cfg['margin'] = 3
            await rt.command('a', {'type': 'settings', 'settings': cfg})
        elif action == 'takeover':
            await rt.command('b', {'type': 'takeover', 'confirmed': True})
        else:
            await rt.command('a', {'type': 'target_clear' if action == 'clear' else action})
        release.set()
        await asyncio.wait_for(rt.interaction.worker, 2)
        target = rt.interaction.target
        assert target is None or (target['status'] == 'invalid' and target['q'] == initial)
        assert rt.sim.commands == rt.hardware.commands == 0
        assert not rt.sim.enabled
    finally:
        release.set()


@pytest.mark.parametrize('action', ['stop', 'estop', 'takeover', 'disconnect'])
async def test_legacy_ik_commit_guard_after_stop(rt, monkeypatch, action):
    entered, release = blocked_ik(rt, monkeypatch)
    pose = rt.kin.fk(rt.sim.read_state().q)
    task = asyncio.create_task(rt.command('a', {'type': 'ik', 'xyz': (pose[:3, 3] * 1000).tolist()}))
    try:
        await asyncio.wait_for(entered.wait(), 1)
        if action == 'disconnect':
            await rt.detach('a')
        elif action == 'takeover':
            await rt.command('b', {'type': 'takeover', 'confirmed': True})
        else:
            await rt.command('a', {'type': action})
        release.set()
        with pytest.raises(ProgramError, match='控制权|停止'):
            await asyncio.wait_for(task, 2)
        assert not rt.sim.enabled and rt.sim.commands == 0
    finally:
        release.set()


async def test_invalid_latest_goal_keeps_last_solution_and_cannot_plan(rt):
    await begin(rt)
    original = rt.interaction.target['q'].copy()
    await rt.command('a', {'type': 'target_joints', 'target_id': rt.interaction.target['id'], 'seq': 1,
                           'q': [0, 0, 0, 0, 0, 0]})
    await rt.interaction.worker
    target = rt.interaction.target
    assert target['status'] == 'invalid' and target['q'] == original
    assert target['solved_seq'] == 1 and target['solution_seq'] == 0
    with pytest.raises(ProgramError, match='求解成功'):
        await rt.command('a', {'type': 'target_plan', 'target_id': target['id'], 'seq': 1})
    with pytest.raises(ProgramError):
        await rt.command('b', {'type': 'target_clear'})


async def test_plan_and_rehearsal_leave_both_drivers_untouched(rt):
    plan_id = await goal_plan(rt)
    plan = rt.interaction.plan
    assert plan['status'] == 'ready' and rt.interaction.receipt_time is None
    assert rt.interaction.qs.flags.writeable is False
    assert 'trace' not in rt.state()['target_plan']
    assert plan['trace'][0]['q'] == plan['start']['q']
    await rt.command('a', {'type': 'plan_rehearse', 'plan_id': plan_id})
    await rt.interaction.rehearsal
    assert plan['status'] == 'rehearsed' and rt.interaction.receipt_time is not None
    assert any(e['type'] == 'target_preview' and e['done'] for e in rt.events)
    assert rt.sim.commands == rt.hardware.commands == rt.hardware.enables == 0
    assert not rt.sim.enabled and not rt.hardware.enabled
    assert rt.sim.q[0] == rt.hardware.q[0] == 0


async def test_linear_goal_plan_keeps_cartesian_endpoint(rt):
    await goal_plan(rt, angle=.5, kind='linear')
    target = rt.interaction.target
    actual = rt.kin.fk(rt.interaction.qs[-1])
    assert np.linalg.norm(actual[:3, 3] * 1000 - target['xyz']) < .16
    assert Rotation.from_matrix(Rotation.from_quat(target['quat']).as_matrix().T @ actual[:3, :3]).magnitude() < .0011
    assert rt.sim.commands == rt.hardware.commands == 0


async def test_valid_endpoint_does_not_bypass_path_workspace_check(rt):
    rt.settings.workspace_max[0] = 20
    rt.reconfigure()
    rt.sim.q[0] = rt.sim.target[0] = -90
    target_id = await begin(rt)
    await rt.command('a', {'type': 'target_joints', 'target_id': target_id, 'seq': 1,
                           'q': [90, 30, -30, 0, 0, 0]})
    await rt.interaction.worker
    assert rt.interaction.target['status'] == 'valid'
    with pytest.raises(ProgramError) as exc:
        await rt.command('a', {'type': 'target_plan', 'target_id': target_id, 'seq': 1, 'kind': 'joint'})
    assert exc.value.code == 'WORKSPACE_LIMIT'
    assert rt.interaction.qs is None and rt.sim.commands == rt.hardware.commands == 0


@pytest.mark.parametrize('start,joint,target,axis,old_limit', [
    ([0, 23.9, -144.9, 0, 7.5, 0], 2, -133.9, 2, 700),
    ([-52.9, 149.8, -141.7, 14.2, -14, -32.6], 0, -102.9, 1, 600),
])
def test_piper_workspace_covers_reported_joint_paths(start, joint, target, axis, old_limit):
    rt = Runtime(settings=load_settings('piper'))
    goal = start.copy()
    goal[joint] = target
    end_mm = rt.kin.fk(goal)[:3, 3] * 1000
    assert abs(end_mm[axis]) > old_limit
    path = rt.planner.joint(start, goal, rt.settings.speed)
    np.testing.assert_allclose(path[-1], goal)
    with pytest.raises(ProgramError) as error:
        rt.safety.workspace(np.array([0, 0, rt.settings.table_z - 1]))
    assert error.value.code == 'WORKSPACE_LIMIT'


def test_ik_has_cooperative_cancel_and_budget():
    from backend.kinematics import Kinematics
    kin = Kinematics()
    q = [0, 30, -30, 0, 0, 0]
    with pytest.raises(ProgramError) as exc:
        kin.ik(kin.fk(q), q, cancelled=lambda: True)
    assert exc.value.code == 'IK_CANCELLED'
    with pytest.raises(ProgramError) as exc:
        kin.ik(kin.fk(q), q, deadline=time.perf_counter() - 1)
    assert exc.value.code == 'IK_TIMEOUT'


async def test_target_update_cancels_plan_being_computed(rt, monkeypatch):
    target_id = await begin(rt)
    entered, release = asyncio.Event(), threading.Event()
    loop = asyncio.get_running_loop()
    original = rt.planner.joint
    def slow(*args, **kwargs):
        loop.call_soon_threadsafe(entered.set)
        assert release.wait(3)
        return original(*args, **kwargs)
    monkeypatch.setattr(rt.planner, 'joint', slow)
    task = asyncio.create_task(rt.command('a', {'type': 'target_plan', 'target_id': target_id, 'seq': 0}))
    try:
        await asyncio.wait_for(entered.wait(), 1)
        await rt.command('a', {'type': 'target_joints', 'target_id': target_id, 'seq': 1, 'q': [2, 30, -30, 0, 0, 0]})
        await rt.interaction.worker
        release.set()
        with pytest.raises(ProgramError, match='已改变'):
            await asyncio.wait_for(task, 2)
        assert rt.interaction.qs is None and rt.interaction.receipt_time is None
    finally:
        release.set()


@pytest.mark.parametrize('change', ['target', 'settings', 'start'])
async def test_stale_plan_and_start_are_rejected(rt, change):
    plan_id = await goal_plan(rt)
    if change == 'target':
        await rt.command('a', {'type': 'target_joints', 'target_id': rt.interaction.target['id'], 'seq': 2,
                               'q': [5, 30, -30, 0, 0, 0]})
        await rt.interaction.worker
    elif change == 'settings':
        rt.settings.speed = 25
    else:
        rt.sim.q[0] = rt.sim.target[0] = 8
    with pytest.raises(ProgramError) as exc:
        await rt.command('a', {'type': 'plan_execute', 'plan_id': plan_id, 'mode': 'sim'})
    assert exc.value.code == ('START_CHANGED' if change == 'start' else 'PLAN_STALE')
    assert rt.sim.commands == 0 and not rt.sim.enabled


async def test_real_cached_execution_keeps_guards_and_exact_samples(rt, monkeypatch):
    rt.mode = 'observe'
    await rt.command('a', {'type':'heartbeat'})
    plan_id = await goal_plan(rt, source='real', angle=1)
    qs = rt.interaction.qs.copy()
    rt.hardware.allow_motion = False
    with pytest.raises(ProgramError) as exc:
        await rt.command('a', {'type': 'plan_execute', 'plan_id': plan_id, 'mode': 'real', 'confirmed': True})
    assert exc.value.code == 'MOTION_LOCKED'
    rt.hardware.allow_motion = True
    with pytest.raises(ProgramError) as exc:
        await rt.command('a', {'type': 'plan_execute', 'plan_id': plan_id, 'mode': 'real', 'confirmed': True})
    assert exc.value.code == 'SIM_REQUIRED'
    await rt.command('a', {'type': 'plan_rehearse', 'plan_id': plan_id})
    await rt.interaction.rehearsal
    assert rt.mode == 'observe'
    with pytest.raises(ProgramError) as exc:
        await rt.command('a', {'type': 'plan_execute', 'plan_id': plan_id, 'mode': 'real', 'confirmed': 1})
    assert exc.value.code == 'CONFIRM_REQUIRED'
    receipt = rt.interaction.receipt_time
    rt.interaction.receipt_time = time.monotonic() - 1801
    with pytest.raises(ProgramError) as exc:
        await rt.command('a', {'type': 'plan_execute', 'plan_id': plan_id, 'mode': 'real', 'confirmed': True})
    assert exc.value.code == 'SIM_REQUIRED'
    rt.interaction.receipt_time = receipt
    rt.hardware.age_ms = 101
    with pytest.raises(ProgramError) as exc:
        await rt.command('a', {'type': 'plan_execute', 'plan_id': plan_id, 'mode': 'real', 'confirmed': True})
    assert exc.value.code == 'FEEDBACK_STALE'
    rt.hardware.age_ms = 0
    await rt.command('a', {'type':'heartbeat'})
    rt.hardware.guard_error = '模拟固件保护拒绝'
    with pytest.raises(ProgramError, match='固件保护'):
        await rt.command('a', {'type': 'plan_execute', 'plan_id': plan_id, 'mode': 'real', 'confirmed': True})
    assert rt.hardware.enables == rt.hardware.commands == 0
    rt.hardware.guard_error = None
    def no_replanning(*args, **kwargs):
        raise AssertionError('cached execution must not replan')
    monkeypatch.setattr(rt.planner, 'joint', no_replanning)
    monkeypatch.setattr(rt.planner, 'linear', no_replanning)
    monkeypatch.setattr(rt.kin, 'ik', no_replanning)
    rt.motion_lock.set_active(True)
    with pytest.raises(ProgramError,match='解锁'):
        await rt.command('a', {'type': 'plan_execute', 'plan_id': plan_id, 'mode': 'real', 'confirmed': True})
    assert not rt.hardware.sent and not rt.hardware.enables
    await rt.command('a', {'type':'motion_unlock','unlock_code':MOTION_UNLOCK_CODE})
    await rt.command('a', {'type':'plan_execute','plan_id':plan_id,'mode':'real','confirmed':True})
    await rt.task
    assert rt.run['status'] == 'completed'
    assert np.allclose(rt.hardware.sent, qs[1:])
    assert rt.hardware.enables == 1 and rt.sim.commands == 0


async def test_rehearsal_stop_never_produces_receipt(rt):
    rt.time_scale = 1
    plan_id = await goal_plan(rt, angle=20)
    await rt.command('a', {'type': 'plan_rehearse', 'plan_id': plan_id})
    await asyncio.sleep(.025)
    await rt.command('a', {'type': 'stop'})
    await rt.interaction.rehearsal
    assert rt.interaction.plan['status'] == 'invalid' and rt.interaction.receipt_time is None
    assert rt.sim.commands == rt.hardware.commands == 0


async def test_rehearsal_requires_arrival_not_just_preview_frames(rt, monkeypatch):
    import backend.interaction as interaction_module
    class StuckMock(MockDriver):
        def advance(self, dt):
            pass
    rt.settings.tolerance = .1
    rt.settings.arrival_timeout = 1
    rt.time_scale = 100
    plan_id = await goal_plan(rt, angle=.5)
    monkeypatch.setattr(interaction_module, 'MockDriver', StuckMock)
    await rt.command('a', {'type': 'plan_rehearse', 'plan_id': plan_id})
    await rt.interaction.rehearsal
    assert rt.interaction.plan['status'] == 'invalid' and rt.interaction.receipt_time is None
    assert any(e.get('code') == 'ARRIVAL_TIMEOUT' for e in rt.events)


async def test_cached_run_estop_and_watchdog_are_retained(rt):
    rt.time_scale = 1
    plan_id = await goal_plan(rt, angle=20)
    await rt.start_services()
    await rt.command('a', {'type': 'heartbeat'})
    await rt.command('a', {'type': 'plan_execute', 'plan_id': plan_id, 'mode': 'sim'})
    deadline = time.monotonic() + 2
    while rt.run['status'] != 'paused' and time.monotonic() < deadline:
        await asyncio.sleep(.01)
    assert rt.run['status'] == 'paused'
    count = rt.sim.commands
    await rt.command('a', {'type': 'heartbeat'})
    await asyncio.sleep(.03)
    assert rt.run['status'] == 'paused' and rt.sim.commands == count
    await rt.command('a', {'type': 'estop'})
    await rt.task
    assert rt.estop and rt.interaction.plan['status'] == 'invalid'
    assert rt.sim.commands == count


def test_websocket_drag_bypasses_four_job_backlog():
    from fastapi.testclient import TestClient
    from backend.app import create_app
    runtime = Runtime(settings=Settings())
    entered, release = threading.Event(), threading.Event()
    async def slow_prepare(*args, **kwargs):
        entered.set()
        await asyncio.to_thread(release.wait, 3)
        return {'trace': [], 'duration': 0}
    runtime.prepare = slow_prepare
    try:
        with TestClient(create_app(runtime)) as client, client.websocket_connect('/ws') as ws:
            welcome = ws.receive_json()
            for _ in range(4):
                ws.send_json({'type': 'preview', 'project': {'schema': 1, 'program': []}})
            assert entered.wait(1)
            ws.send_json({'type': 'target_begin', 'source': 'sim'})
            while True:
                event = ws.receive_json()
                if event['type'] == 'target_state':
                    target = event['target'];break
            ws.send_json({'type': 'target_joints', 'target_id': target['id'], 'seq': 1, 'q': [2, 30, -30, 0, 0, 0]})
            while True:
                event = ws.receive_json()
                if event['type'] == 'target_state' and event['target']['status'] == 'valid' and event['target']['seq'] == 1:
                    break
            ws.send_json({'type': 'heartbeat', 'sent': 123})
            while ws.receive_json().get('type') != 'pong':
                pass
            assert runtime.owner == welcome['client'] and runtime.sim.commands == 0
            ws.send_json({'type': 'estop'})
            while ws.receive_json().get('type') != 'estop':
                pass
            assert runtime.estop
            release.set()
    finally:
        release.set()
