import runpy
import subprocess
import sys
from types import SimpleNamespace

import httpx
import pytest

from backend.app import create_app
from backend.classroom import MotionLock, motion_service
from backend.runtime import Runtime


PROJECT = {
    'robot_id': 'piper',
    'poses': {'姿态 1': {'q': [0, 14, -28, 0, 14, 0], 'gripper': 35}},
    'program': [
        {'op': 'enable'},
        {'op': 'zero'},
        {'op': 'speed', 'value': 50},
        {'op': 'movej', 'pose': '姿态 1'},
        {'op': 'repeat', 'count': 2, 'body': [{'op': 'joint', 'joint': 1, 'angle': 30}]},
    ],
}


async def test_standalone_download_preserves_motion_and_allows_editing(tmp_path):
    runtime = Runtime()
    runtime.owner = 'owner'
    runtime.sessions['owner'] = 'token'
    headers = {'X-Piper-Session': 'token'}
    transport = httpx.ASGITransport(app=create_app(runtime))
    async with httpx.AsyncClient(transport=transport, base_url='http://testserver') as client:
        url = '/api/export-python-standalone'
        assert (await client.post(url, json=PROJECT)).status_code == 403
        response = await client.post(url, headers=headers, json=PROJECT)
        assert response.status_code == 200, response.text
        assert 'piper_standalone.py' in response.headers['content-disposition']
        invalid = {**PROJECT, 'program': [{'op': 'speed', 'value': {'var': 'x'}}]}
        response_invalid = await client.post(url, headers=headers, json=invalid)
        assert response_invalid.status_code == 400
        assert response_invalid.json()['code'] == 'STANDALONE_UNSUPPORTED'

    script = tmp_path / 'piper_standalone.py'
    script.write_text(response.text, encoding='utf-8')
    export = runpy.run_path(str(script))
    program = export['Program']()
    export['run'](program)
    rebuilt = {**PROJECT, 'poses': {}, 'program': program.actions}
    original_preview = await runtime.prepare(PROJECT)
    rebuilt_preview = await runtime.prepare(rebuilt)
    assert rebuilt_preview['trace'] == original_preview['trace']
    assert rebuilt_preview['duration'] == original_preview['duration']
    assert not runtime.sim.enabled and runtime.sim.commands == 0

    export['POSES']['姿态 1'][1] = 12
    edited = export['Program']()
    export['run'](edited)
    assert edited.actions[3]['q'][1] == 12

    result = subprocess.run([sys.executable, '-I', str(script), '--help'],
                            cwd=tmp_path, capture_output=True, text=True, timeout=10)
    assert result.returncode == 0, result.stderr
    assert '--real' in result.stdout


def test_motion_service_excludes_the_same_interface_across_project_roots(tmp_path):
    def station():
        driver = SimpleNamespace(allow_motion=True, can_name='codextest')
        return SimpleNamespace(hardware_registry={'piper': driver}, motion_lock=MotionLock())

    with motion_service(station(), tmp_path / 'project'):
        with pytest.raises(RuntimeError, match='codextest'):
            with motion_service(station(), tmp_path / 'export'):
                pytest.fail('a second motion owner acquired the same interface')
    with motion_service(station(), tmp_path / 'export'):
        pass
