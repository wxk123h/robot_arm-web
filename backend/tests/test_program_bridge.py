"""Regression checks for the Python tab and station-backed Blockly values."""
import asyncio
import math
import subprocess
import sys
import time
from io import BytesIO
from zipfile import ZipFile

import httpx
import pytest

from backend.agilex_blocks.archive import teaching_archive
from backend.app import create_app
from backend.block_resources import BlockResources
from backend.python_runner import PythonProgram, render_source
from backend.runtime import Runtime
from backend.safety import ProgramError
from backend.tests.test_joint_trajectories import setup_runtime


def exercise():
    return {'robot_id': 'piper', 'poses': {}, 'program': [
        {'op': 'enable', 'id': 'enable'},
        {'op': 'repeat', 'count': 2, 'id': 'repeat', 'body': [
            {'op': 'joint', 'joint': 1, 'angle': 4, 'id': 'joint'},
            {'op': 'wait', 'seconds': .04, 'id': 'wait'},
        ]},
        {'op': 'print', 'value': '完成', 'id': 'print'},
    ]}


@pytest.mark.parametrize('view', ['teaching', 'sdk', 'full'])
async def test_python_view_runs_exact_generated_actions_on_active_station(view):
    rt = Runtime(time_scale=20)
    rt.owner = 'test'
    rt.sessions['test'] = 'session'
    transport = httpx.ASGITransport(app=create_app(rt))
    async with httpx.AsyncClient(transport=transport, base_url='http://localhost',
                                 headers={'X-Piper-Session': 'session'}) as client:
        data = {'project': exercise(), 'view': view, 'mode': 'sim'}
        result = (await client.post('/api/python/source', json=data)).json()
        source = result['source']
        assert 'def run(arm):' in source
        assert any(block == 'joint' and 'arm.move_joint(1, 4)' in source.splitlines()[int(line)-1]
                   for line, block in result['lines'].items())
        assert ('class Planner:' in source) == (view == 'full')
        if view == 'sdk':
            assert 'self.sdk.move_j(' in source
        data['digest'] = result['digest']
        blocked = await client.post('/api/python/run', json={**data, 'source': 'print(1)'})
        assert blocked.status_code == 400
        stale = await client.post('/api/python/run', json={**data, 'digest': 'old'})
        assert stale.json()['code'] == 'PYTHON_STALE'
        assert rt.task is None
        started = (await client.post('/api/python/run', json=data)).json()
        assert started['digest'] == result['digest']
        await asyncio.wait_for(rt.task, 3)
        status = (await client.get('/api/python/run/'+started['id'])).json()
        assert status['returncode'] == 0 and status['output'] == '完成'
        assert rt.run['status'] == 'completed' and 'joint' in rt.run['completed']
        assert rt.sim.read_state().q[0] == pytest.approx(4, abs=rt.settings.tolerance)


async def test_python_stop_discards_later_commands():
    rt = Runtime()
    rt.owner = 'test'
    project = exercise()
    project['program'].insert(1, {'op': 'wait', 'seconds': 2})
    program = PythonProgram(render_source(project, 'teaching'))
    await rt.launch('test', project, python_program=program)
    await asyncio.sleep(.05)
    await rt.hard_stop()
    assert program.stopped.is_set()
    assert rt.run['status'] == 'stopped'
    assert rt.sim.commands == 0


@pytest.mark.parametrize('use_python', [False, True])
async def test_trajectory_blocks_pin_source_and_preserve_repeats(tmp_path, use_python):
    rt, fake = setup_runtime(tmp_path, 'piper')
    rt.time_scale = 25
    bank = rt.joint_trajectories
    track = bank._save({'robot':'piper','created':'test','source':'simulated_joints',
                        'points':[(0., [0]*6), (.3, [6,0,0,0,0,0])]})
    project = {'program': [{'op':'enable'}, {'op':'trajectory', 'trajectory_id':track['id'],
                                             'times':2,'speed':1.5,'id':'track'}]}
    bank.rename('piper', track['id'], '改名后')
    program = PythonProgram(render_source(project, 'teaching')) if use_python else None
    with pytest.raises(ProgramError, match='真机反馈轨迹'):
        await rt.prepare(project, 'real')
    await rt.launch('owner', project, python_program=program)
    await asyncio.wait_for(rt.task, 3)
    assert rt.run['status'] == 'completed'
    assert [step['block'] for step in rt.preview['steps']].count('track') == 2
    assert rt.sim.read_state().q[0] == pytest.approx(6, abs=rt.settings.tolerance)
    assert not fake.writes
    bank.delete('piper', track['id'])
    with pytest.raises(ProgramError) as error:
        await rt.prepare(project)
    assert error.value.block == 'track'


async def test_programmed_measured_track_requires_confirmation_and_finishes_before_print(tmp_path):
    rt, driver = setup_runtime(tmp_path, 'piper')
    rt.mode = 'real'
    driver.joint_speed = 20
    track = rt.joint_trajectories._save({'robot':'piper','created':'test','source':'joint_feedback',
                                          'points':[(0., [0]*6), (.08, [1,0,0,0,0,0])]})
    project = {'program':[{'op':'enable'}, {'op':'trajectory','trajectory_id':track['id']},
                          {'op':'print','value':'完成'}]}
    program = PythonProgram(render_source(project, 'teaching'))
    with pytest.raises(ProgramError, match='确认'):
        await rt.launch('owner', project, 'real', python_program=program)
    assert not driver.writes
    rt.heartbeats['owner'] = time.monotonic()
    await rt.launch('owner', project, 'real', confirmed=True, python_program=program)
    await asyncio.wait_for(rt.task, 2)
    assert rt.run['status'] == 'completed'
    assert len(driver.writes) == 2 and list(program.output) == ['完成']


def test_rgbd_snapshot_units_and_missing_target():
    resources = BlockResources()
    resources.detections = {'blue': {
        'camera':'wrist', 'top_m':[.2,.1,.09], 'yaw_rad':math.pi/6,
        'obb':{'center_m':[.2,.1,.075], 'size_m':[.06,.04,.03], 'rectangular':True},
    }}
    assert resources.read('blue','camera') == '腕部'
    assert resources.read('blue','yaw') == pytest.approx(30)
    assert resources.read('blue','z') == pytest.approx(75)
    assert resources.read('blue','top_z') == pytest.approx(90)
    assert resources.read('blue','width') == pytest.approx(40)
    assert resources.read('red','visible') is False
    with pytest.raises(ProgramError, match='未识别'):
        resources.read('red','x')
    resources.detections['blue']['obb']['rectangular'] = False
    with pytest.raises(ProgramError, match='唯一长轴'):
        resources.read('blue','yaw')


async def test_vision_program_requires_active_workcell():
    rt = Runtime()
    project = {'program':[{'op':'print','value':{'get':'obb','color':'red','metric':'visible'}}]}
    with pytest.raises(ProgramError, match='MuJoCo'):
        await rt.prepare(project)


async def test_python_conditions_functions_and_dynamic_reads():
    rt = Runtime(time_scale=20)
    rt.owner = 'test'
    project = {'functions':{'求和':{'args':['a','b'],'body':[],
                              'return':{'calc':'+','args':[{'var':'a'},{'var':'b'}]}}},
               'program':[
        {'op':'wait_until','condition':{'calc':'>=','args':[{'get':'time'},.04]},'timeout':1},
        {'op':'print','value':{'call':'求和','args':[2,3]}},
    ]}
    program = PythonProgram(render_source(project, 'teaching'))
    await rt.launch('test', project, python_program=program)
    await asyncio.wait_for(rt.task, 2)
    assert list(program.output) == ['5']
    assert rt.run['elapsed'] >= .04


@pytest.mark.parametrize('robot', ['piper', 'nero', 'piper_x', 'midi'])
def test_teaching_package_previews_outside_project(tmp_path, robot):
    rt = Runtime(robot_id=robot)
    bank = rt.joint_trajectories
    bank.root = tmp_path / 'recordings'
    start = rt.profile['initial_q']
    file = bank._save({'robot':robot, 'source':'simulated_joints', 'created':'test',
                       'points': [(0., start), (.3, [2, *start[1:]])]})
    project = {'robot_id':robot, 'program':[{'op':'enable'},
               {'op':'trajectory', 'trajectory_id':file['id']}]}
    source = render_source(project, 'teaching')
    package = teaching_archive(robot, project, source, bank)
    destination = tmp_path / 'export'
    with ZipFile(BytesIO(package)) as archive:
        assert archive.read(source.filename).decode() == source.text
        assert all('connections.json' not in name and 'hardware/' not in name for name in archive.namelist())
        archive.extractall(destination)
    result = subprocess.run([sys.executable, '-E', source.filename], cwd=destination,
                            capture_output=True, text=True, timeout=12)
    assert result.returncode == 0, result.stderr
    assert '1 个运动目标' in result.stdout

    if robot == 'piper':
        full = render_source(project, 'full')
        standalone = tmp_path / full.filename
        standalone.write_text(full.text, encoding='utf-8')
        result = subprocess.run([sys.executable, '-E', str(standalone), '--preview'], cwd=destination,
                                capture_output=True, text=True, timeout=12)
        assert result.returncode == 0, result.stderr
        assert '1 个运动目标' in result.stdout
