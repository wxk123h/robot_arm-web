"""Render native comparison frames without opening a viewer or a hardware driver."""
import sys
import numpy as np
import mujoco as mj
from .config import ROOT, Settings
from .runtime import Runtime
from .piper_native import NativeWorkcell
from .piper_vision import WORKCELL_HOME, LAYOUTS
from .piper_platform import write_rgb_png
from .park_source import park_source


def render(park):
    kin = Runtime(settings=Settings()).kin
    q = np.r_[np.deg2rad(WORKCELL_HOME["piper"]), .03, -.03]
    if park:
        directory = park_source()
        sys.path.insert(0, str(directory))
        import scene
        import contextlib
        with contextlib.chdir(directory):
            model = scene.build(kin)
        eye, target = [-6.495, -1.57, 1.06], [-4.775, 0., .015]
        filename = "park"
    else:
        q[0] = np.deg2rad(20.11)
        cell = NativeWorkcell(mj, dict(tcp=kin.tcp, q=q, offsets=LAYOUTS["standard"], viewer=False))
        model = cell.model
        eye, target = [.98, -1.34, .89], [.18, 0., .23]
        filename = "desk"
    data = mj.MjData(model)
    if park:
        data.qpos[model.joint("x").qposadr[0]] = -5
    data.qpos[model.jnt_qposadr[model.actuator_trnid[:8, 0]]] = data.ctrl[:8] = q
    mj.mj_step(model, data, nstep=500)
    camera = mj.MjvCamera()
    delta = np.subtract(target, eye)
    camera.lookat[:] = target
    camera.distance = np.linalg.norm(delta)
    camera.azimuth = np.rad2deg(np.arctan2(delta[1], delta[0]))
    camera.elevation = np.rad2deg(np.arcsin(delta[2]/camera.distance))
    model.vis.global_.fovy = 38
    model.vis.global_.offwidth, model.vis.global_.offheight = 599, 518
    options = mj.MjvOption()
    options.geomgroup[:] = [1, 1, 0, 1, 1, 0]
    folder = ROOT / "docs" / "web-comparison"
    folder.mkdir(exist_ok=True)
    with mj.Renderer(model, height=518, width=599) as renderer:
        renderer.update_scene(data, camera=camera, scene_option=options)
        write_rgb_png(folder / ("native-"+filename+".png"), renderer.render())


if __name__ == "__main__":
    render(False)
    render(True)
