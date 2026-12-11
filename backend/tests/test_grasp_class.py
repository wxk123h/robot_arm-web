import copy

import numpy as np
import pytest
from fastapi.testclient import TestClient

from backend.app import create_app
from backend.config import load_settings
from backend.grasp_class import compile_lesson, example
from backend.runtime import Runtime
from backend.safety import ProgramError


@pytest.mark.parametrize('robot',['piper','piper_x','nero'])
def test_class_compiles_model_geometry_and_exact_checkpoint_times(robot):
    demo=example(robot)
    data=compile_lesson(robot,load_settings(robot),demo,0)
    assert data['robot']==robot and data['duration']>4
    assert np.isclose(data['scene']['block'][2]-.016,data['scene']['table_z'])
    assert data['scene']['max_width_mm']==(70 if robot=='piper' else 100)
    assert all(a['t']<b['t'] for a,b in zip(data['samples'],data['samples'][1:]))
    assert [c['kind'] for c in data['checks']]==['held','lifted','placed']
    assert all(c['block'] for c in data['checks'])
    assert [c['width'] for c in data['commands']]==[65,3 if robot=='piper' else 0,65]


def test_static_midi_gripper_and_feedback_branches_are_explicit():
    with pytest.raises(ProgramError,match='独立平行夹指'):example('midi')
    p=example('piper');p['program'].append({'op':'if','condition':{'calc':'>','args':[{'get':'gripper'},2]},'then':[]})
    with pytest.raises(ProgramError,match='接触'):compile_lesson('piper',load_settings('piper'),p,0)


@pytest.mark.parametrize('mode',['sim','real'])
async def test_class_program_cannot_enter_regular_motion_even_when_checks_are_nested(mode):
    rt=Runtime();rt.owner='student'
    p={'schema':1,'poses':{},'program':[{'op':'enable'},{'op':'if','condition':False,'then':[{'op':'grasp_check','kind':'held'}]}]}
    with pytest.raises(ProgramError,match='接触仿真'):await rt.prepare(p,mode)
    p=example('piper');p['program']=[{'op':'enable'}]
    with pytest.raises(ProgramError,match='桌面抓放实验'):await rt.prepare(p,mode)
    assert rt.sim.commands==0 and rt.run['status']=='idle'


def test_read_only_class_route_never_mutates_simulation_or_issues_real_receipt():
    rt=Runtime()
    with TestClient(create_app(rt)) as client:
        with client.websocket_connect('/ws') as ws:
            while True:
                packet=ws.receive_json()
                if packet['type']=='welcome':break
            headers={'x-piper-session':packet['session']}
            p=client.get('/api/classroom/grasp/example').json()
            original=copy.deepcopy(rt.sim.q)
            request={'project':p,'offset_y_mm':80}
            assert client.post('/api/classroom/grasp/trajectory',json=request).status_code==403
            response=client.post('/api/classroom/grasp/trajectory',headers=headers,json=request)
            assert response.status_code==200
            assert len(response.json()['checks'])==3
            np.testing.assert_array_equal(rt.sim.q,original)
            assert not rt.receipts and rt.sim.commands==0 and not rt.busy
            rt.mode='observe'
            assert client.post('/api/classroom/grasp/trajectory',headers=headers,json=request).json()['code']=='GRASP_MODE'
            rt.mode='sim'
        csp=client.get('/grasp-lab/worker.js').headers['content-security-policy']
        assert "'wasm-unsafe-eval'" in csp and "'unsafe-eval'" not in csp
        assert "'wasm-unsafe-eval'" not in client.get('/').headers['content-security-policy']


def test_export_with_real_flag_is_rejected_before_device_selection(monkeypatch):
    from backend import export_runner
    import sys
    def unexpected(*args, **kwargs):
        pytest.fail('The classroom export must not initialize a connection.')
    monkeypatch.setattr(sys,'argv',['lesson.py','--real'])
    monkeypatch.setattr(export_runner,'resolve_launch',unexpected)
    with pytest.raises(ProgramError,match='桌面抓放实验'):
        export_runner.main(example('piper_x'))
