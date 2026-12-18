import subprocess

import numpy as np
import pytest

from backend.config import load_student_settings
from backend.kinematics import Kinematics
from backend.models import PIPER_ZERO_Q
from backend.piper_vision import (LAYOUTS, OBJECTS, TABLE_Z, PiperVisionDriver, detect_objects,
                                  grasp_plan_with_heading, native_python, observe, verify_grasp)
from backend.safety import ProgramError


@pytest.fixture
def workcell(request):
    try:
        python = native_python()
    except ProgramError as error:
        pytest.skip(error.msg)
    probe = subprocess.run([python,'-c','import mujoco; assert mujoco.__version__=="3.10.0"'],
                           capture_output=True)
    if probe.returncode:
        pytest.skip('Install the pinned MuJoCo dependency with ./install.sh to test the native workcell.')
    robot = getattr(request,'param','piper')
    settings = load_student_settings(robot)
    kin = Kinematics(settings.tcp_mm,robot_id=robot)
    now = [0.]
    driver = PiperVisionDriver(kin, settings.max_velocity, clock=lambda: now[0])

    def advance(goal=None, seconds=.02, *, allow_collision=False):
        if goal is not None:
            driver.send_joints(goal)
        for _ in range(round(seconds/.02)):
            now[0] += .02
            state = driver.read_state()
            if not allow_collision:
                assert state.error is None
        return state

    try:
        yield driver, settings, kin, advance
    finally:
        driver.close()


@pytest.mark.parametrize(
    ('workcell', 'tilt'),
    [('piper', None), ('piper_x', None), ('nero', None),
     ('nero', -20), ('nero', -25), ('nero', -30)],
    indirect=['workcell'],
)
@pytest.mark.parametrize('layout', LAYOUTS)
@pytest.mark.parametrize('color', OBJECTS)
def test_rgbd_grasp_with_changed_objects(workcell, layout, color, tilt):
    driver, settings, kin, advance = workcell
    driver.reset(layout)
    state = driver.read_state()
    assert driver.camera_names() == ('overhead', 'wrist')
    image = observe(driver)
    rgb,depth,_,_,_ = driver.frame()
    assert rgb.shape == (240,320,3)
    assert depth.shape == (240,320)
    assert np.isfinite(depth).all()
    assert set(image['detections']) == set(OBJECTS)
    target = image['detections'][color]
    actual = driver.scene_state()['objects'][color]
    assert np.linalg.norm(np.asarray(target['top_m'])[:2]-actual['xyz'][:2]) < .005

    driver.enable()
    plan,heading = grasp_plan_with_heading(settings,state.q,target,kin.robot_id,tilt)
    if color == 'blue':
        expected = LAYOUTS[layout][1][2]
        assert abs(np.angle(np.exp(2j*(target['yaw_rad']-expected)))/2) < np.deg2rad(7)
        close_axis = np.array([-np.sin(heading),np.cos(heading)])
        assert abs(close_axis@target['obb']['short_xy']) > .999
    for phase, path in plan:
        if phase == 'retreat':
            driver.send_gripper(60, 3)
            advance(seconds=.5)
        for pose in path:
            advance(pose)
        advance(seconds=.3)
        if phase == 'descend':
            driver.send_gripper(3, 3)
            advance(seconds=.55)
            assert verify_grasp(driver, color, 'closed')
        if phase == 'lift':
            assert verify_grasp(driver, color, 'lifted')
    assert verify_grasp(driver, color, 'placed')
    np.testing.assert_allclose(kin.fk(driver.read_state().q)[:3,3],
                               driver.scene_state()['tcp_m'], atol=1e-10)


def test_joint_feedback_and_desk_collision(workcell):
    driver, _, kin, advance = workcell
    driver.enable()
    start = np.array(driver.read_state().q)
    target = start.copy()
    target[0] += 7
    step = advance(target, .75)
    assert step.source == 'mujoco'
    assert step.q[0] == pytest.approx(target[0], abs=.15)
    assert advance(start, .75).q[0] == pytest.approx(start[0], abs=.15)

    # Approach the desk with a fixed tool orientation independently of the
    # operator's workcell startup pose.
    approach = [-25.,74.68,-55.88,0.,61.2,0.]
    advance(approach,3.)
    target = kin.fk(approach)
    target[:3,3] = [.275,-.115,.044]
    hit = advance(kin.ik(target,approach),2.,allow_collision=True)
    assert 'desk' in hit.error
    assert 'pad' in hit.error
    assert advance(start, .5, allow_collision=True).q == hit.q
    before = driver.scene_state()
    assert 'desk' in before['collision']
    driver.recover_zero(PIPER_ZERO_Q)
    recovered = driver.read_state()
    after = driver.scene_state()
    np.testing.assert_allclose(recovered.q,PIPER_ZERO_Q,atol=1e-9)
    assert recovered.error is None and after['collision'] is None
    assert after['objects'] == before['objects']
    with pytest.raises(ProgramError,match='没有需要解除'):
        driver.recover_zero(PIPER_ZERO_Q)
    assert advance(start,.85).q[0] == pytest.approx(start[0],abs=.15)
    driver.reset('shifted')
    assert driver.read_state().error is None

def test_wrist_calibration_and_overhead_occlusion(workcell):
    driver, _, _, advance = workcell
    driver.enable()
    for q, color in [([-11,65,-55,0,61,0],'red'),([-16,80,-60,0,54,0],'blue'),
                     ([0,74,-56,0,61,0],'red')]:
        advance(q,1.4)
        overhead = detect_objects(*driver.frame()[:4])
        wrist = detect_objects(*driver.frame('wrist')[:4],camera='wrist')
        actual = driver.scene_state()['objects'][color]['xyz'][:2]
        assert not wrist[color]['clipped']
        assert np.linalg.norm(np.asarray(wrist[color]['top_m'][:2])-actual) < .005
    assert 'red' not in overhead
    assert observe(driver)['detections']['red']['camera'] == 'wrist'

def test_horizontal_yellow_cylinder_uses_curved_surface():
    u,v = np.meshgrid(np.arange(160),np.arange(120))
    camera_height = .27
    intrinsics = [160.,160.,80.,60.]
    ray_x,ray_y = (u+.5-80)/160,(60-v-.5)/160
    radius,half_length = OBJECTS['yellow'][2]
    center_z = TABLE_Z+radius
    height = camera_height-center_z
    discriminant = radius**2*(1+ray_y**2)-height**2*ray_y**2
    depth = (height-np.sqrt(np.maximum(0,discriminant)))/(1+ray_y**2)
    mask = (discriminant>0)&(abs(ray_x*depth)<half_length)
    rgb = np.zeros((120,160,3),dtype=np.uint8)
    rgb[mask] = [240,200,10]
    pose = np.r_[0.,0.,camera_height,np.eye(3).ravel()]
    detection = detect_objects(rgb,depth,intrinsics,pose,'wrist')['yellow']
    assert detection['horizontal'] and detection['obb']['rectangular']
    np.testing.assert_allclose(detection['top_m'],[0,0,TABLE_Z+2*radius],atol=.002)
    assert abs(detection['obb']['long_xy'][0])>.99


def test_display_changes_preserve_workcell_and_camera_measurements(workcell):
    driver, _, _, _ = workcell
    before = driver.scene_state()
    rgb, depth, *_ = driver.frame()
    assert before['display']['theme'] == 'lab'
    for theme, view in [('factory', 'wide'), ('studio', 'top'), ('lab', 'default')]:
        options = driver.configure_display({'theme': theme, 'view': view, 'projection': True})
        assert (options['theme'], options['view']) == (theme, view)
        after = driver.scene_state()
        assert after['display'] == options
        assert after['objects'] == before['objects']
        assert after['time'] == before['time']
        new_rgb, new_depth, *_ = driver.frame()
        np.testing.assert_array_equal(new_rgb, rgb)
        np.testing.assert_array_equal(new_depth, depth)
    for invalid in ({'theme': 'invalid'}, {'grid': 1}, {'view': []}, {'joints': []}):
        with pytest.raises(ProgramError, match='显示|场景'):
            driver.configure_display(invalid)
    assert driver.scene_state()['display'] == options


def test_release_requires_fresh_opening_within_one_mm():
    import asyncio
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    from backend.runtime import Runtime

    runtime = Runtime(robot_id='nero')
    sample = SimpleNamespace(gripper=64., error=None)
    driver = SimpleNamespace(read_state=lambda: sample, error=None)
    runtime.set_vision_driver(driver)
    runtime.delay = AsyncMock()
    with pytest.raises(ProgramError, match='夹爪未张开到位'):
        asyncio.run(runtime.wait_vision_open(driver, 65, None))
    assert runtime.delay.await_count == 500
    sample.gripper = 64.01
    asyncio.run(runtime.wait_vision_open(driver, 65, None))
    sample.error = 'collision'
    with pytest.raises(ProgramError, match='collision'):
        asyncio.run(runtime.wait_vision_open(driver, 65, None))
