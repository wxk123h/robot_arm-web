"""Isolated native dynamics for the parcel lab. One RPC advances 40 ms."""
import json
import math
import os
from pathlib import Path
import select
import sys

import mujoco as mj
import numpy as np


class Parcel:
    def __init__(self, robot):
        if robot not in ('piper', 'piper_x', 'nero') or mj.__version__ != '3.10.0':
            raise ValueError('不支持的机型或 MuJoCo 版本')
        path = Path(__file__).resolve().parents[1]/'frontend/web-assets'
        if robot != 'piper':
            path /= robot
        self.p = json.loads((path/'parcel.json').read_text())
        self.m = mj.MjModel.from_xml_path(str(path/'parcel.xml'))
        self.d = mj.MjData(self.m)
        self.reset()

    def reset(self):
        mj.mj_resetData(self.m, self.d)
        self.d.qpos[:self.m.nu] = self.d.ctrl[:] = self.p['q']
        mj.mj_forward(self.m, self.d)

    def step(self, frame):
        m, d, p = self.m, self.d, self.p
        q = np.asarray(frame['q'], dtype=float)
        speed = float(frame['speed'])
        if (q.shape != (m.nu,) or not np.isfinite(q).all() or np.max(abs(q)) > 4
                or not abs(speed) <= .15 or len(frame['spawn']) > 11):
            raise ValueError('无效的仿真步')
        for i,x,y,z,r in frame['spawn']:
            if not (0 <= i < 10 and abs(x)<=1.1 and abs(y)<=.3 and z in (.081,-2) and abs(r)<=1):
                raise ValueError('无效的上料位置')
            a = p['objects'][i]
            d.qpos[a:a+7] = [x,y,z,math.cos(r/2),0,0,math.sin(r/2)]
            v = p['belt']+1+i*6
            d.qvel[v:v+6] = 0
        path = np.asarray(frame.get('path') or [q]*20,dtype=float)
        if path.shape != (20,m.nu) or not np.isfinite(path).all() or np.max(abs(path)) > 4:
            raise ValueError('无效的仿真关节轨迹')
        for j in range(1,21):
            d.ctrl[:] = path[j-1]
            # Recenter the invariant belt surface, never the cargo. Friction
            # transfers tangential velocity only while the surfaces touch.
            d.qpos[p['belt']] = 0
            d.qvel[p['belt']] = speed
            mj.mj_step(m,d)
        sign = -1 if p['benchX'] < 0 else 1
        d.mocap_pos[0,1] = (d.mocap_pos[0,1]+sign*speed*.04+.043) % .086-.043
        mj.mj_forward(m,d)
        return dict(time=d.time,qpos=d.qpos.tolist(),qvel=d.qvel.tolist(),marks=d.mocap_pos[0,1])


def draw_grasp_candidates(scene, preview):
    scene.ngeom = 0
    if not isinstance(preview, dict) or preview.get('visible') is not True:
        return
    try:
        x,y,yaw,pitch = (float(preview[key]) for key in ('x','y','yaw','pitch'))
        active = preview['active']
    except (TypeError, ValueError, KeyError, OverflowError):
        return
    if not all(map(math.isfinite,(x,y,yaw,pitch))) or abs(x)>1.1 or abs(y)>.4 or active not in (-3,0,3):
        return
    for angle in (-3,0,3):
        heading = yaw
        tilt = math.radians(pitch+angle)
        c,s = math.cos(heading),math.sin(heading)
        def point(u,v,z=.103):
            h=z-.103
            u,h = math.cos(tilt)*u-math.sin(tilt)*h,math.sin(tilt)*u+math.cos(tilt)*h
            return np.array([x+c*u-s*v,y+s*u+c*v,.103+h])
        color = np.array([0,.93,.34,1] if angle==active else [.67,.28,1,.55],dtype=np.float32)
        for a,b in ((point(-.035,0),point(.035,0)),
                    (point(-.035,-.025),point(-.035,.025)),
                    (point(.035,-.025),point(.035,.025)),
                    (point(0,0),point(0,0,.143))):
            if scene.ngeom >= scene.maxgeom:
                return
            g = scene.geoms[scene.ngeom]
            mj.mjv_initGeom(g,mj.mjtGeom.mjGEOM_CAPSULE,np.zeros(3),np.zeros(3),np.eye(3).ravel(),color)
            mj.mjv_connector(g,mj.mjtGeom.mjGEOM_CAPSULE,.0018 if angle==active else .001,a,b)
            scene.ngeom += 1


def main():
    output = os.fdopen(os.dup(1),'w',buffering=1)
    os.dup2(2,1)
    world = Parcel(sys.argv[1])
    from mujoco import viewer
    # Keep passive-viewer initialization, resets and mouse perturbations out
    # of the physics state used by the controller and its RGB-D observations.
    display = mj.MjData(world.m)
    mj.mj_copyData(display, world.m, world.d)
    with viewer.launch_passive(world.m,display,show_left_ui=False,show_right_ui=False) as view:
        with view.lock():
            view.cam.type = mj.mjtCamera.mjCAMERA_FIXED
            view.cam.fixedcamid = world.m.camera('survey').id
            view.opt.geomgroup[3] = 1
        view.sync()
        print('{}', file=output)
        while view.is_running():
            if not select.select([sys.stdin],[],[],20)[0]:
                break
            line = sys.stdin.readline()
            if not line:
                break
            frame = json.loads(line)
            if frame.get('reset'):
                world.reset()
            state = world.step(frame) if 'q' in frame else {}
            with view.lock():
                mj.mj_copyData(display, world.m, world.d)
                if 'grasp' in frame or frame.get('reset'):
                    draw_grasp_candidates(view.user_scn,frame.get('grasp'))
            view.sync(state_only=True)
            print(json.dumps(state,allow_nan=False),file=output)


if __name__=='__main__':
    main()
