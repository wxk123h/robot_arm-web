"""Cross-check the batched URDF transform and world axis used for drag IK."""
import numpy as np
from scipy.spatial.transform import Rotation
from backend.kinematics import Kinematics


def test_chain_matches_sequential_urdf_transforms():
    model = Kinematics()
    rng = np.random.default_rng(742)
    poses = [[0.0] * 6, model.lower, model.upper, *rng.uniform(model.lower, model.upper, (40, 6))]
    for q in poses:
        expected = np.eye(4)
        tcp, origins, axes, links = model.chain(q)
        for index, (origin, axis, angle) in enumerate(zip(model.origins, model.axes, q)):
            joint = expected @ origin
            np.testing.assert_allclose(origins[index], joint[:3, 3], atol=1e-12)
            np.testing.assert_allclose(axes[index], joint[:3, :3] @ axis, atol=1e-12)
            rot = np.eye(4)
            rot[:3, :3] = Rotation.from_rotvec(axis * np.deg2rad(angle)).as_matrix()
            expected = joint @ rot
            np.testing.assert_allclose(links[index], expected, atol=1e-12)
        np.testing.assert_allclose(tcp, expected @ model.tcp, atol=1e-12)


def test_preview_images_do_not_invalidate_motion_receipt():
    from backend.config import Settings
    from backend.interpreter import digest
    pose = {'q':[0,30,-30,0,0,0], 'gripper':35}
    program = {'program':[], 'poses':{'A':pose}}
    settings = Settings()
    expected = digest(program,settings)
    pose.update(thumbnail='data:image/png;base64,AAA=',thumbnailPoseKey='v2')
    assert digest(program,settings)==expected
    pose['q'][0]=5
    assert digest(program,settings)!=expected
    pose['q'][0]=0
    pose['gripper']=30
    assert digest(program,settings)!=expected


def test_project_files_keep_images_out_of_motion_payload_limit(tmp_path,monkeypatch):
    from fastapi.testclient import TestClient
    import importlib
    # This legacy, robot_id-less project belongs to the standard PiPER even on an X-default station.
    monkeypatch.setenv('PIPER_ROBOT','piper')
    module=importlib.import_module('backend.app')
    app=module.create_app()
    monkeypatch.setattr(module,'ROOT',tmp_path)
    (tmp_path/'projects').mkdir()
    image='data:image/png;base64,'+'A'*1_610_000
    project={'schema':1,'program':[],'poses':{'A':{'q':[0]*6,'gripper':0,'thumbnail':image}}}
    with TestClient(app) as client,client.websocket_connect('/ws') as ws:
        headers={'X-Piper-Session':ws.receive_json()['session']}
        assert client.post('/api/projects/image',headers=headers,json=project).status_code==200
        assert client.get('/api/projects/image').json()==project
        assert client.post('/api/export-python',headers=headers,json=project).status_code==413
        project['description']='x'*1_500_100
        assert client.post('/api/projects/image',headers=headers,json=project).status_code==400
