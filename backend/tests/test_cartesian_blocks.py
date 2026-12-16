import json
from pathlib import Path
from types import SimpleNamespace

import numpy as np
import pytest
from scipy.spatial.transform import Rotation

from backend.block_resources import BlockResources
from backend.interpreter import Context, motion_target
from backend.python_runner import render_source
from backend.runtime import Runtime
from backend.safety import ProgramError
from backend.sdk_export import render_sdk_python


@pytest.mark.parametrize('attitude', ['keep','quat','tool_z','rpy'])
def test_cartesian_joint_target(attitude):
    r=Runtime()
    state=r.start_snapshot('sim')
    state.q=[0,52,-60,8,30,12]
    ctx=Context({},r.kin,lambda: state,r.settings)
    t=r.kin.fk(state.q)
    xyz=t[:3,3]*1000+[4,0,0]
    rot=Rotation.from_matrix(t[:3,:3])
    options={'rpy':rot.as_euler('xyz',degrees=True),'tool_z':t[:3,2],'quat':rot.as_quat()}
    node={'op':'movej_xyz','xyz':xyz.tolist()}
    if attitude!='keep':node[attitude]=options[attitude].tolist()
    path=motion_target(node,ctx,state,r.planner,geometry=True)
    assert path.shape==(2,6)
    assert r.kin.fk(path[-1])[:3,3]*1000==pytest.approx(xyz,abs=.15)
    with pytest.raises(ProgramError):
        motion_target(dict(node,quat=[0]*4),ctx,state,r.planner)
    p={'program':[{'op':'enable'},{'op':'movej','q':state.q},node]}
    code=render_sdk_python(p,compact=False)
    assert 'arm.move_j_xyz(' in code
    ns={'__name__':'test','__file__':__file__}
    exec(compile(code,'preview.py','exec'),ns)
    arm=ns['_preview'](ns['Settings'](**ns['SETTINGS']))
    np.testing.assert_allclose(arm.driver.q,path[-1],atol=.001)


def test_same_object_required():
    r=Runtime()
    ctx=Context({},r.kin,r.sim.read_state,r.settings)
    condition={'get':'holding'}
    with pytest.raises(ProgramError,match='MuJoCo'):
        ctx.condition(condition)
    objects={'a':{'forces_n':[1,0]},'b':{'forces_n':[0,1]}}
    ctx.resources=BlockResources(SimpleNamespace(scene_state=lambda:{'objects':objects}))
    assert not ctx.condition(condition)
    objects['a']['forces_n']=[.08,1]
    assert not ctx.condition(condition)
    objects['a']['forces_n']=[.081,1]
    assert ctx.condition(condition)
    with pytest.raises(ProgramError,match='MuJoCo'):
        ctx.resources.prepare({'program':[{'op':'print','value':condition}]},None,r.planner,True)


def test_station_source():
    p=json.loads(Path('examples/12-mujoco-sort.piper.json').read_text())
    code=render_source(p,'teaching').text
    compile(code,'teaching.py','exec')
    assert 'arm.is_holding()' in code and 'arm.move_j_xyz(' in code


def test_visibility_after_motion_refreshes_only_once():
    resources=BlockResources()
    resources.detections={'red':{'obb':{'center_m':[.2,0,0]}}}
    resources.view_changed=True
    calls=[]
    def refresh():
        calls.append(1)
        resources.detections={}
        resources.view_changed=False
    resources.capture=refresh
    assert resources.read('red','x')==200
    assert not resources.read('red','visible')
    assert not resources.read('red','visible')
    assert calls==[1]


def test_preview_rejects_persistent_visibility_loop():
    from backend.interpreter import preflight
    rt=Runtime()
    resources=BlockResources()
    resources.detections={'red':{}}
    project={'program':[{'op':'while','condition':{'get':'obb','color':'red','metric':'visible'},'body':[]}]}
    with pytest.raises(ProgramError) as error:
        preflight(project,rt.planner,rt.settings,rt.start_snapshot('sim'),resources=resources)
    assert error.value.code=='VISION_LOOP'
