import asyncio
import json
import time

import httpx
import pytest

from backend.app import create_app
from backend.drivers.base import ArmState
from backend.drivers.piper_x import PiperXDriver
from backend.models import robot_profile
from backend.runtime import Runtime
from backend.safety import ProgramError


class FakeArm:
    allow_motion = True
    halted = False
    halt_reason = None

    def __init__(self, robot='piper'):
        self.robot_id = robot
        self.q = list(robot_profile(robot)['initial_q'])
        self.enabled = False
        self.stamp = None
        self.writes = []
        self.holds = 0
        self.track = True
        self.pending_positions = []

    def read_state(self):
        now = time.monotonic()
        if self.pending_positions and now >= self.pending_positions[0][0]:
            _, self.q = self.pending_positions.pop(0)
        stamp = now if self.stamp is None else self.stamp
        return ArmState(q=list(self.q), connected=True, enabled=self.enabled, joint_received_at=stamp,
                        feedback_age_ms=(now - stamp) * 1000)

    def _guard(self, enabled=True):
        if enabled and not self.enabled:
            raise ProgramError('NOT_ENABLED', 'Fake drive disabled')

    def enable(self):
        self.enabled = True

    def send_joints(self, q):
        self._guard()
        self.writes.append((time.monotonic(), list(q)))
        if self.track:
            self.pending_positions.append((time.monotonic() + .025, list(q)))

    def hold(self):
        self.holds += 1

    def keepalive(self):
        pass


def setup_runtime(tmp_path, robot):
    fake = FakeArm(robot)
    rt = Runtime(fake, robot_id=robot)
    rt.joint_trajectories.root = tmp_path
    rt.owner = 'owner'
    rt.heartbeats['owner'] = time.monotonic()
    rt.sessions['owner'] = 'token'
    return rt, fake


@pytest.mark.parametrize('robot', ('piper','piper_x','nero'))
async def test_capture_holds_measured_timestamps_and_names_file(tmp_path, robot):
    rt, fake = setup_runtime(tmp_path, robot)
    rt.mode = 'observe'
    initial = time.monotonic()
    fake.stamp = initial
    auth = {'X-Piper-Session': 'token'}
    transport = httpx.ASGITransport(app=create_app(rt))
    async with httpx.AsyncClient(transport=transport, base_url='http://testserver') as client:
        assert (await client.post('/api/joint-trajectories/start')).status_code == 403
        response = await client.post('/api/joint-trajectories/start', headers=auth)
        assert response.status_code == 200 and response.json()['recording']
        await asyncio.sleep(.025)
        assert rt.joint_trajectories.state()['sample_count'] == 1
        fake.q[0] = 2.
        fake.stamp = time.monotonic()
        await asyncio.sleep(.025)
        response = await client.post('/api/joint-trajectories/stop', headers=auth)
        saved = response.json()['file']
        ident = saved['id']
        assert saved['sample_count'] == 2 and saved['sample_hz'] > 0
        path = tmp_path / robot / f'{ident}.joint.jsonl'
        before = path.read_text(encoding='utf-8').splitlines()
        rows = [json.loads(line) for line in before[1:]]
        assert rows[0]['t'] == 0
        assert rows[1]['t'] == pytest.approx(fake.stamp - initial)
        assert rows[1]['q'] == fake.q
        assert (await client.post(f'/api/joint-trajectories/{ident}/rename', headers=auth,
                                  json={'name':'离线示教'})).status_code == 200
        after = path.read_text(encoding='utf-8').splitlines()
        assert after[1:] == before[1:]
        listed = (await client.get('/api/joint-trajectories', headers=auth)).json()
        assert listed[0]['name'] == '离线示教（真机）'
    assert fake.writes == [] and not fake.enabled


@pytest.mark.parametrize('mujoco', [False, True])
async def test_sim_capture_records_selected_source_and_blocks_real_replay(tmp_path,mujoco):
    rt,fake = setup_runtime(tmp_path,'piper')
    recorder = rt.joint_trajectories
    measured_file,_ = saved_fixture(rt,fake)
    if mujoco:
        rt._vision_previous = object()
    await rt.command('owner',{'type':'target_begin','source':'sim'})
    target = rt.interaction.target
    recorder.start('owner','sim')
    await asyncio.sleep(.025)
    assert recorder.state()['sample_count'] == 1
    command = {'type':'target_joints','target_id':target['id'],'seq':1,'q':[3.,0.,0.,0.,0.,0.]}
    await rt.command('owner',command)
    await rt.interaction.worker
    for _ in range(25):
        if recorder.capture['points'][-1][1][0] == 3.:
            break
        await asyncio.sleep(.01)
    header = await recorder.stop()
    assert header['source'] == 'simulated_joints'
    assert header['sample_count'] == 2
    assert header['name'].endswith('（仿真）')
    recorder.rename(rt.robot_id,header['id'],'桌面拖动（实机）')
    listed = {item['id']:item['name'] for item in recorder.list(rt.robot_id)}
    assert listed[header['id']] == '桌面拖动（仿真）'
    assert listed[measured_file['id']].endswith('（真机）')
    with recorder._path(rt.robot_id,header['id']).open(encoding='utf-8') as stream:
        rows = [json.loads(line) for line in stream][1:]
    assert rows[0]['q'][0] == 0. and rows[-1]['q'][0] == 3.
    assert all(a['t']<b['t'] for a,b in zip(rows,rows[1:]))
    rt.mode = 'real'
    with pytest.raises(ProgramError,match='真实关节反馈'):
        await rt.command('owner',{'type':'joint_trajectory_play','id':header['id'],'confirmed':True})
    assert not fake.writes


def saved_fixture(rt, fake):
    points = []
    for i in range(3):
        q = list(fake.q)
        q[0] = i + 4
        points.append((i * .02, q))
    return rt.joint_trajectories._save({'robot':rt.robot_id,'created':'fixture','points':points}), points


@pytest.mark.parametrize('source,suffix', [('simulated_joints','仿真'),('joint_feedback','真机')])
def test_default_and_legacy_names_use_local_month_day_and_minute(tmp_path,source,suffix):
    rt,fake = setup_runtime(tmp_path,'piper')
    recorder = rt.joint_trajectories
    created = '2026-12-15T09:49:09+08:00'
    expected = f'关节轨迹12150949（{suffix}）'
    record = {'robot':rt.robot_id,'created':created,'source':source,'points':[
        (0.,[0.]*6),(.2,[1.,0.,0.,0.,0.,0.]),
    ]}
    header = recorder._save(record)
    assert header['name'] == expected
    path = recorder._path(rt.robot_id,header['id'])
    rows = [json.loads(line) for line in path.read_text().splitlines()[1:]]
    header['name'] = '关节轨迹 '+created+'（实机）'
    recorder._write(path,header,rows)
    original = path.read_bytes()
    assert recorder.list(rt.robot_id)[0]['name'] == expected
    assert path.read_bytes() == original
    recorder.rename(rt.robot_id,header['id'],'自定义轨迹')
    assert recorder.list(rt.robot_id)[0]['name'] == f'自定义轨迹（{suffix}）'


@pytest.mark.parametrize('source', ['joint_feedback','simulated_joints','mujoco_joint_feedback'])
async def test_simulated_replay_accepts_both_recording_types(tmp_path,source):
    rt,fake = setup_runtime(tmp_path,'piper')
    rt.time_scale = 25
    recorder = rt.joint_trajectories
    record = {'robot':rt.robot_id,'created':'fixture','source':source,'points':[
        (0.,[3.,0.,0.,0.,0.,0.]),(.03,[6.,0.,0.,0.,0.,0.]),(.05,[9.,0.,0.,0.,0.,0.]),
    ]}
    file = recorder._save(record)
    await rt.command('owner',{'type':'joint_trajectory_play','id':file['id'],'mode':'sim'})
    await asyncio.wait_for(rt.task,timeout=1)
    assert rt.run['status']=='completed'
    assert rt.run['total_duration']>.05
    assert rt.sim.read_state().q[0] == pytest.approx(9.,abs=rt.settings.tolerance)
    assert not fake.writes and not fake.enabled
    rt.mode = 'real'
    with pytest.raises(ProgramError,match='对应的回放模式'):
        await rt.command('owner',{'type':'joint_trajectory_play','id':file['id'],'mode':'sim'})
    assert not fake.writes


@pytest.mark.parametrize('mode,interrupt', [('sim',False),('sim',True),('real',False)])
async def test_replay_preparation_only_observes_relevant_authorization(tmp_path,monkeypatch,mode,interrupt):
    rt,fake = setup_runtime(tmp_path,'piper')
    rt.mode = mode
    rt.time_scale = 25
    file,points = saved_fixture(rt,fake)
    real_to_thread = asyncio.to_thread

    async def change_state_while_loading(fn,*args,**kwargs):
        result = await real_to_thread(fn,*args,**kwargs)
        if fn == rt.joint_trajectories.load:
            if interrupt:
                await rt.command('owner',{'type':'stop'})
            else:
                # The watchdog can clear real-motion authorization while an
                # offline simulation is still reading its point file.
                rt.motion_lock.clear()
        return result

    monkeypatch.setattr(asyncio,'to_thread',change_state_while_loading)
    request = {'type':'joint_trajectory_play','id':file['id'],'mode':mode,'confirmed':True}
    if mode=='real' or interrupt:
        with pytest.raises(ProgramError,match='工位或授权状态已变化'):
            await rt.command('owner',request)
        assert rt.task is None and rt.sim.commands == 0
    else:
        await rt.command('owner',request)
        await asyncio.wait_for(rt.task,timeout=1)
        assert rt.run['status']=='completed'
        assert rt.sim.read_state().q == pytest.approx(points[-1][1],abs=rt.settings.tolerance)
    assert not fake.writes and not fake.enabled


@pytest.mark.parametrize('robot', ('piper','piper_x','nero'))
async def test_replay_first_target_waits_then_sends_recorded_points(tmp_path, robot):
    rt, fake = setup_runtime(tmp_path, robot)
    rt.mode = 'real'
    file, points = saved_fixture(rt, fake)
    with pytest.raises(ProgramError, match='确认'):
        await rt.command('owner', {'type':'joint_trajectory_play','id':file['id']})
    await rt.command('owner', {'type':'joint_trajectory_play','id':file['id'],'confirmed':True})
    await asyncio.wait_for(rt.task, timeout=.5)
    assert rt.run['status'] == 'completed'
    assert [q for _, q in fake.writes] == [q for _, q in points]
    assert fake.writes[1][0] - fake.writes[0][0] >= .04
    assert fake.writes[2][0] - fake.writes[1][0] >= .019
    assert fake.holds == 1


@pytest.mark.parametrize('manual_stop', (False,True))
async def test_unreached_first_target_and_stop_do_not_send_later_points(tmp_path, manual_stop):
    rt, fake = setup_runtime(tmp_path, 'piper')
    rt.mode = 'real'
    rt.settings = rt.settings.model_copy(update={'arrival_timeout':.065})
    fake.track = False
    file, _ = saved_fixture(rt, fake)
    await rt.command('owner', {'type':'joint_trajectory_play','id':file['id'],'confirmed':True})
    if manual_stop:
        await asyncio.sleep(.02)
        await rt.command('owner', {'type':'stop'})
    await asyncio.wait_for(asyncio.gather(rt.task, return_exceptions=True), timeout=.25)
    assert len(fake.writes) == 1
    assert fake.holds == 1
    assert rt.run['status'] == ('stopped' if manual_stop else 'error')


async def test_wrong_axis_count_rejects_file_before_motion(tmp_path):
    rt, fake = setup_runtime(tmp_path, 'nero')
    rt.mode = 'real'
    file, _ = saved_fixture(rt, fake)
    path = tmp_path / 'nero' / f'{file["id"]}.joint.jsonl'
    content = path.read_text(encoding='utf-8').replace('"dof": 7', '"dof": 6', 1)
    path.write_text(content, encoding='utf-8')
    with pytest.raises(ProgramError, match='轴数'):
        await rt.command('owner', {'type':'joint_trajectory_play','id':file['id'],'confirmed':True})
    assert fake.writes == [] and not fake.enabled


async def test_delete_only_selected_file_and_protect_active_replay(tmp_path):
    rt, fake = setup_runtime(tmp_path, 'piper')
    rt.mode = 'real'
    fake.track = False
    selected, _ = saved_fixture(rt, fake)
    other, _ = saved_fixture(rt, fake)
    ident = selected['id']
    path = tmp_path / 'piper' / f'{ident}.joint.jsonl'
    auth = {'X-Piper-Session': 'token'}
    url = f'/api/joint-trajectories/{ident}'
    transport = httpx.ASGITransport(app=create_app(rt))
    async with httpx.AsyncClient(transport=transport, base_url='http://testserver') as client:
        assert (await client.delete(url)).status_code == 403
        assert path.exists()
        await rt.command('owner', {'type': 'joint_trajectory_play', 'id': ident, 'confirmed': True})
        active = await client.delete(url, headers=auth)
        assert active.status_code == 400 and active.json()['code'] == 'JOINT_BUSY'
        assert path.exists()
        await rt.command('owner', {'type': 'stop'})
        for _ in range(2):
            deleted = await client.delete(url, headers=auth)
            assert deleted.status_code == 200 and deleted.json()['deleted'] == ident
        assert not path.exists()
        listed = await client.get('/api/joint-trajectories', headers=auth)
        assert [entry['id'] for entry in listed.json()] == [other['id']]


async def test_piper_replay_accepts_j2_and_j3_inside_expanded_software_limits(tmp_path):
    rt, fake = setup_runtime(tmp_path, 'piper')
    rt.mode = 'real'
    fake.q[1:3] = [-1.3, 1.03]
    driver = PiperXDriver(profile={'robot_id': 'piper'})
    assert rt.safety.lower == pytest.approx(rt.kin.lower - 2)
    assert rt.safety.upper == pytest.approx(rt.kin.upper + 2)
    assert driver._lower == pytest.approx(rt.safety.lower)
    assert driver._upper == pytest.approx(rt.safety.upper)
    assert driver.check_joint_target(fake.q)[1:3] == pytest.approx([-1.3, 1.03])
    outside = fake.q.copy()
    outside[1] = -2.1
    with pytest.raises(ProgramError, match='J2'):
        rt.safety.feedback(outside)
    with pytest.raises(ProgramError, match='软件关节范围'):
        driver.check_joint_target(outside)
    outside[1:3] = [-1.3, 2.1]
    with pytest.raises(ProgramError, match='J3'):
        rt.safety.feedback(outside)

    file, points = saved_fixture(rt, fake)
    await rt.command('owner', {'type': 'joint_trajectory_play', 'id': file['id'], 'confirmed': True})
    await asyncio.wait_for(rt.task, timeout=.5)
    assert rt.run['status'] == 'completed'
    assert [q for _, q in fake.writes] == [q for _, q in points]


@pytest.mark.parametrize('robot', ('piper', 'piper_x', 'nero'))
def test_ik_and_feedback_diagnostics_use_the_same_expanded_limits(tmp_path, robot):
    rt, fake = setup_runtime(tmp_path, robot)
    angle = rt.kin.lower[1] - 1.3
    q = list(rt.kin.profile['rest_q'])
    q[1] = angle
    rt.safety.feedback(q)
    pose = rt.kin.fk(q)
    assert rt.kin.ik(pose, q)[1] == pytest.approx(angle)
    assert rt.kin.ik(pose, q, robust=True)[1] == pytest.approx(angle)
    fake.q = q
    comparison = rt.state()['comparison']
    assert comparison['outside_urdf'] == [2]
    assert not comparison['outside_software_limits']
    fake.q[1] = rt.kin.lower[1] - 2.1
    assert rt.state()['comparison']['outside_software_limits'] == [2]
