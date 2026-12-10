import runpy
import subprocess
import sys
from math import radians
from types import SimpleNamespace

import httpx
import pytest

from backend.app import create_app
from backend.interpreter import preflight
from backend.runtime import Runtime
from backend.safety import ProgramError
from backend.sdk_export import render_sdk_python


def script(tmp_path, project):
    path = tmp_path / 'program.py'
    path.write_text(render_sdk_python(project), encoding='utf-8')
    return path


@pytest.mark.parametrize('robot,dof', [('piper', 6), ('piper_x', 6), ('nero', 7)])
def test_literal_joint_program_only_emits_used_native_sdk_methods(tmp_path, robot, dof):
    project = {
        'robot_id': robot, 'poses': {'A': {'q': [0]*dof}, 'UNUSED': {'q': [0]*dof}},
        'program': [{'op': 'enable'}, {'op': 'zero'}, {'op': 'speed', 'value': 50},
                    {'op': 'movej', 'pose': 'A'}, {'op': 'repeat', 'count': 2, 'body': [
                        {'op': 'joint', 'joint': 1, 'angle': 10}]}],
    }
    path = script(tmp_path, project)
    code = path.read_text(encoding='utf-8')
    assert len(code.splitlines()) < 360
    assert f"ROBOT_ID = '{robot}'" in code
    assert 'create_agx_arm_config(robot=ROBOT_ID' in code
    assert 'for _ in range(2):' in code
    for unused in ('UNUSED', 'class Planner', 'class Kinematics', 'def gripper(', 'def move_joint_by(',
                   'def home(', 'def move_linear(', 'from backend', 'import scipy'):
        assert unused not in code
    preview = subprocess.run([sys.executable, '-I', str(path), '--preview'], cwd=tmp_path,
                             capture_output=True, text=True, timeout=10)
    assert preview.returncode == 0, preview.stderr
    assert preview.stdout.count('目标角度') == 4

    module = runpy.run_path(str(path))
    goals = []
    speeds = []

    class FakeSdk:
        q = [0] * dof
        enabled = False

        def move_j(self, target):
            self.q = list(target)
            goals.append(self.q)

        def get_joint_angles(self):
            return SimpleNamespace(msg=self.q)

        def get_arm_status(self):
            return SimpleNamespace(msg=SimpleNamespace(arm_status=0, err_code=0))

        def get_driver_states(self, joint):
            return SimpleNamespace(msg=SimpleNamespace(foc_status=SimpleNamespace(driver_enable_status=self.enabled)))

        def get_joints_enable_status_list(self):
            return [self.enabled] * dof

        def set_speed_percent(self, value):
            speeds.append(value)

        def enable(self):
            self.enabled = True

    arm = module['JointArm'](FakeSdk())
    arm.received.update(dict.fromkeys(module['FEEDBACK_IDS'], module['monotonic']()))
    module['run'](arm)
    assert goals[-1] == pytest.approx([radians(10)] + [0] * (dof - 1))
    assert speeds[-1] == 10
    arm.received.clear()
    count = len(goals)
    with pytest.raises(RuntimeError, match='反馈'):
        arm.move_j([0] * dof)
    assert len(goals) == count


@pytest.mark.parametrize('robot,dof', [('piper', 6), ('piper_x', 6), ('nero', 7)])
def test_independent_sdk_script_plans_for_each_robot(tmp_path, robot, dof):
    project = {
        'robot_id': robot, 'gripper_effort_unit': 'N',
        'program': [{'op': 'enable'}, {'op': 'home'}, {'op': 'rest'}, {'op': 'zero'},
                    {'op': 'movej', 'q': [0]*dof},
                    {'op': 'gripper', 'width': 40, 'effort': .2},
                    {'op': 'repeat', 'count': 2, 'body': [
                        {'op': 'relative_joint', 'joint': dof, 'angle': 2}]}],
    }
    path = script(tmp_path, project)
    source = path.read_text(encoding='utf-8')
    assert '_RUNTIME' not in source and 'from backend' not in source
    result = subprocess.run([sys.executable, '-I', str(path), '--preview'], cwd=tmp_path,
                            capture_output=True, text=True, timeout=12)
    assert result.returncode == 0, result.stderr
    module = runpy.run_path(str(path))
    settings = module['Settings'](**module['SETTINGS'])
    original = Runtime(robot_id=robot, settings=settings)
    computed = module['_preview'](settings)
    old = preflight(project, original.planner, original.settings, original.start_snapshot('sim'))
    assert len(computed.driver.q) == dof
    assert computed.driver.q.tolist() == pytest.approx(old['end']['q'])
    assert computed.context.elapsed == pytest.approx(old['duration'])


@pytest.mark.parametrize('robot,pose', [
    ('piper', [0, 22, -35, 30, 22, 2]),
    ('piper_x', [0, 22, -35, 30, 22, 2]),
    ('nero', [0, 22, -35, 30, 22, 2, 8]),
])
def test_python_control_flow_and_cartesian_blocks(tmp_path, robot, pose):
    calc = lambda name, *args: {'calc': name, 'args': list(args)}
    variable = lambda name: {'var': name}
    project = {
        'robot_id': robot, 'poses': {'A': {'q': pose}},
        'functions': {
            'double': {'args': ['n'], 'body': [], 'return': calc('*', variable('n'), 2)},
            'mark': {'args': [], 'body': [{'op': 'change', 'name': 'counter', 'value': 1}]},
        },
        'program': [
            {'op': 'enable'}, {'op': 'speed', 'value': 70}, {'op': 'movej', 'pose': 'A'},
            {'op': 'shift', 'frame': 'tool', 'delta': [0, 0, 1]},
            {'op': 'rotate', 'frame': 'base', 'axis': 'z', 'angle': .1},
            {'op': 'linear_pose', 'pose': {'pose_ref': 'A'}},
            {'op': 'movel', 'xyz': [{'get': 'ee', 'index': i} for i in range(1, 4)]},
            {'op': 'record', 'name': 'B'},
            {'op': 'wait_until', 'timeout': .2, 'condition': {'get': 'at_pose', 'pose': 'B'}},
            {'op': 'set', 'name': 'items', 'value': [1, 2]},
            {'op': 'list_set', 'list': variable('items'), 'where': 'LAST', 'mode': 'INSERT', 'value': 3},
            {'op': 'list_remove', 'list': variable('items'), 'where': 'FIRST'},
            {'op': 'for', 'name': 'i', 'start': 0, 'end': 2, 'step': 1,
             'body': [{'op': 'call', 'name': 'mark'}]},
            {'op': 'while', 'condition': calc('<', variable('counter'), 4),
             'body': [{'op': 'change', 'name': 'counter', 'value': 1}]},
            {'op': 'if', 'condition': calc('and', calc('==', variable('counter'), 4), True),
             'then': [{'op': 'set', 'name': 'result', 'value': {'call': 'double', 'args': [
                 calc('list_get', variable('items'), 'GET', 'LAST')]}}],
             'else': [{'op': 'set', 'name': 'result', 'value': 0}]},
            {'op': 'checkpoint'}, {'op': 'wait', 'seconds': .02},
            {'op': 'print', 'value': variable('result')}, {'op': 'disable'},
        ],
    }
    module = runpy.run_path(str(script(tmp_path, project)))
    result = module['_preview'](module['Settings'](**module['SETTINGS']))
    assert result.variables['counter'] == 4
    assert result.variables['result'] == 6
    assert len(result.trace) == 5
    assert not result.driver.enabled


def test_beginner_code_uses_python_names_and_control_flow(tmp_path):
    var = lambda name: {'var': name}
    calc = lambda op, a, b: {'calc': op, 'args': [a, b]}
    project = {'robot_id': 'piper', 'program': [
        {'op': 'enable'},
        {'op': 'set', 'name': '次数', 'value': 2},
        {'op': 'set', 'name': '目标 角度', 'value': 3},
        {'op': 'repeat', 'count': var('次数'), 'body': [
            {'op': 'joint', 'joint': 1, 'angle': var('目标 角度')},
            {'op': 'change', 'name': '目标 角度', 'value': 1}]},
        {'op': 'if', 'condition': calc('==', var('目标 角度'), 5),
         'then': [{'op': 'set', 'name': 'class', 'value': True}]},
        {'op': 'while', 'condition': calc('<', var('次数'), 3),
         'body': [{'op': 'change', 'name': '次数', 'value': 1}]},
    ]}
    path = script(tmp_path, project)
    code = path.read_text(encoding='utf-8')
    editable, support = code.split('# ==== SDK 运行支持（完整脚本所需） ====', 1)
    assert '次数 = 2' in editable
    assert '目标_角度 = 3' in editable
    assert 'if (目标_角度 == 5):' in editable
    assert 'while (次数 < 3):' in editable
    assert 'for _ in range(arm.repeat_count(次数)):' in editable
    assert 'arm.set_variable' not in editable
    assert 'class Arm:' in support
    module = runpy.run_path(str(path))
    result = module['_preview'](module['Settings'](**module['SETTINGS']))
    assert result.variables == {'次数': 3, '目标 角度': 5, 'class': True}
    assert result.driver.q[0] == pytest.approx(4)


def test_export_pose_table_has_explicit_brackets_and_indentation(tmp_path):
    angles = [0.00077416510219629, 14.460927373338537, -28.819594282398043,
              -0.0031098698343275215, 14.358584052495626, 0.0029453142143891064]
    project = {'robot_id': 'piper', 'poses': {'姿态 1': {'q': angles, 'gripper': 35}},
               'program': [{'op': 'enable'}, {'op': 'movej', 'pose': '姿态 1'}]}
    path = script(tmp_path, project)
    source = path.read_text(encoding='utf-8')
    assert "POSES = {\n    '姿态 1': [\n        " in source
    assert '\n    ],\n}\n\n\ndef run(arm):\n' in source
    assert runpy.run_path(str(path))['POSES']['姿态 1'] == angles


def test_default_confirmation_precedes_profile_and_can(tmp_path, monkeypatch):
    module = runpy.run_path(str(script(tmp_path, {'robot_id': 'piper', 'program': []})))
    namespace = module['main'].__globals__
    monkeypatch.setattr(sys, 'argv', ['program.py'])
    monkeypatch.setattr(sys.stdin, 'isatty', lambda: True)
    monkeypatch.setattr('builtins.input', lambda _: '')
    for name in ('_profile', '_interface', '_execute'):
        monkeypatch.setitem(namespace, name, lambda *args: pytest.fail('cancel must precede hardware setup'))
    assert module['main']() == 0

    flow = []
    monkeypatch.setattr('builtins.input', lambda _: 'RUN')
    monkeypatch.setitem(namespace, '_profile', lambda args: flow.append('profile') or {})
    monkeypatch.setitem(namespace, '_interface', lambda can: flow.append('CAN') or 'testcan')
    monkeypatch.setitem(namespace, '_execute', lambda *args: flow.append('execute'))
    assert module['main']() == 0
    assert flow == ['profile', 'CAN', 'execute']


async def test_sdk_download_route_and_classroom_boundary():
    runtime = Runtime(robot_id='nero')
    runtime.owner = 'a'
    runtime.sessions['a'] = 'test-session'
    project = {'robot_id': 'nero', 'program': []}
    headers = {'X-Piper-Session': 'test-session'}
    transport = httpx.ASGITransport(app=create_app(runtime))
    async with httpx.AsyncClient(transport=transport, base_url='http://testserver') as client:
        url = '/api/export-python-sdk'
        assert (await client.post(url, json=project)).status_code == 403
        result = await client.post(url, headers=headers, json=project)
        assert result.status_code == 200
        assert 'nero_sdk.py' in result.headers['content-disposition']
        assert 'class NeroDriver' in result.text
        blocked = await client.post(url, headers=headers, json={
            **project, 'program': [{'op': 'grasp_check', 'kind': 'held'}]})
        assert blocked.status_code == 400
        assert blocked.json()['code'] == 'CLASSROOM_ONLY'
