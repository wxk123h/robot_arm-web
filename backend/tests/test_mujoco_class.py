import os
import platform
import shutil
import subprocess
import sys

import pytest
from fastapi.testclient import TestClient

from backend import grasp_mujoco
from backend.app import create_app
from backend.config import ROOT, load_settings
from backend.grasp_class import compile_lesson, example
from backend.runtime import Runtime
from backend.safety import ProgramError


pytestmark=pytest.mark.skipif((platform.system()!='Linux' or platform.machine().lower()!='x86_64') and not grasp_mujoco.available(),reason='MuJoCo classroom library unavailable on this host architecture')


@pytest.mark.parametrize('robot',['piper','piper_x','nero'])
@pytest.mark.parametrize('variation',['normal','miss','no_lift'])
def test_native_physics_uses_actual_contacts(robot,variation):
    program=example(robot)
    if variation=='no_lift':
        program['program']=program['program'][:7]+[{'op':'wait','seconds':.3},{'op':'grasp_check','kind':'lifted'}]
    inputs=compile_lesson(robot,load_settings(robot),program,80 if variation=='miss' else 0)
    result=grasp_mujoco.simulate(inputs)
    assert (result['engine'],result['engine_version'],result['solver_hz'])==('mujoco','3.10.0',480)
    assert result['native_steps']>int(inputs['duration']*480)
    assert result['pass']==(variation=='normal')
    assert result['held']==(variation!='miss')
    assert result['lifted']==result['placed']==(variation=='normal')
    if variation=='normal':
        assert all(v['pass'] for v in result['checks'])
        assert 30<result['checks'][0]['width_mm']<33
        assert result['checks'][1]['clearance_mm']>=25
        assert {ev['kind'] for ev in result['events']}=={'held','lifted','placed'}
    elif variation=='miss':
        assert all(not v['pass'] for v in result['checks'])
    else:
        assert [v['pass'] for v in result['checks']]==[True,False]


def test_native_request_can_cancel_and_release_models():
    lesson=compile_lesson('piper',load_settings('piper'),example('piper'),0)
    with pytest.raises(ProgramError,match='取消'):
        grasp_mujoco.simulate(lesson,lambda:True)
    assert grasp_mujoco.simulate(lesson)['pass']


def test_relocated_bundled_engine_loads_without_python_package(tmp_path):
    folder=ROOT/'vendor/mujoco'/('linux-'+platform.machine().lower())
    if not folder.is_dir():pytest.skip('This arch needs its matching local build')
    shutil.copytree(folder,tmp_path/'copied directory')
    script="""import ctypes, sys
from pathlib import Path
root=Path(sys.argv[1]).resolve()
dll=ctypes.CDLL(str(root/'grasp_bridge.so'))
dll.classroom_mj_version.restype=ctypes.c_char_p
assert dll.classroom_mj_version()==b'3.10.0'
assert str(root/'libmujoco.so.3.10.0') in Path('/proc/self/maps').read_text()
assert 'mujoco' not in sys.modules
"""
    env={k:v for k,v in os.environ.items() if k not in ('LD_LIBRARY_PATH','PYTHONPATH','LD_PRELOAD')}
    subprocess.run([sys.executable,'-I','-S','-c',script,str(tmp_path/'copied directory')],check=True,cwd=tmp_path,env=env)


def test_native_http_is_simulation_only_and_issues_no_receipts():
    rt=Runtime();p=example('piper');q=rt.sim.q.copy()
    with TestClient(create_app(rt)) as client:
        engines=client.get('/api/classroom/grasp/engines').json()
        assert engines['default']=='mujoco' and engines['mujoco']['available']
        with client.websocket_connect('/ws') as ws:
            while True:
                msg=ws.receive_json()
                if msg['type']=='welcome':break
            data={'project':p};headers={'x-piper-session':msg['session']}
            assert client.post('/api/classroom/grasp/mujoco',json=data).status_code==403
            payload=client.post('/api/classroom/grasp/mujoco',json=data,headers=headers).json()
            assert payload['engine']=='mujoco' and payload['result']['pass']
            rt.mode='observe'
            assert client.post('/api/classroom/grasp/mujoco',json=data,headers=headers).json()['code']=='GRASP_MODE'
            assert not rt.receipts and rt.sim.commands==0 and not rt.busy
            assert (q==rt.sim.q).all()
            rt.mode='sim'
