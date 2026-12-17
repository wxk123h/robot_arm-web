"""Display-only controls for the native viewer. Coordinates are in base-frame metres."""
from collections import deque
from itertools import pairwise

import numpy as np

from .piper_platform import THEME_GROUPS
from .safety import ProgramError

PRESETS = {
    # distance (m), azimuth, elevation, look-at height (m)
    'default': (1.49, 79, -19, .25),
    'front': (1.46, 90, -7, .285),
    'top': (1.36, 90, -85, .09),
    'wide': (2.35, 64, -16, .012),
}
DEFAULT_DISPLAY = {
    'theme': 'lab', 'view': 'default', 'grid': True, 'base': True,
    'tcp': False, 'workspace': False, 'frustum': True, 'projection': True,
    'obb': True, 'ghost': False, 'trail': False,
}


def validate_display(changes):
    if not isinstance(changes, dict) or not changes or changes.keys() - DEFAULT_DISPLAY.keys():
        raise ProgramError('DISPLAY', '未知的工位显示选项。')
    for key, value in changes.items():
        if key in ('theme', 'view'):
            choices = THEME_GROUPS if key == 'theme' else PRESETS
            if not isinstance(value, str) or value not in choices:
                raise ProgramError('DISPLAY', '未知的场景或观察视角。')
        elif not isinstance(value, bool):
            raise ProgramError('DISPLAY', '辅助显示选项需要布尔值。')


class WorkcellDisplay:
    def __init__(self, mj, model, direction):
        self.mj = mj
        self.model = model
        self.direction = direction
        self.options = DEFAULT_DISPLAY.copy()
        self.trail = deque(maxlen=240)
        self.ghost = []
        self.workspace = []

    def apply(self, viewer, changes):
        validate_display(changes)
        self.options.update(changes)
        if not self.options['trail']:
            self.trail.clear()
        if viewer is None:
            return
        if 'theme' in changes:
            for theme, group in THEME_GROUPS.items():
                viewer.opt.geomgroup[group] = int(theme == changes['theme'])
        if 'view' in changes:
            distance, azimuth, elevation, height = PRESETS[changes['view']]
            viewer.cam.type = self.mj.mjtCamera.mjCAMERA_FREE
            viewer.cam.lookat[:] = [.22*self.direction, 0, height]
            viewer.cam.distance = distance
            viewer.cam.azimuth = azimuth if self.direction == 1 else azimuth+180
            viewer.cam.elevation = elevation

    def reset(self):
        self.trail.clear()
        self.ghost.clear()

    def remember_tcp(self, data):
        if self.options['trail']:
            point = data.site('tcp').xpos
            if not self.trail or np.linalg.norm(point-self.trail[-1]) >= .004:
                self.trail.append(point.copy())

    def set_grasp(self, joints, goal, data=None):
        """Pose a copy of the actual gripper meshes at the planned pick configuration."""
        self.ghost.clear()
        if goal is None:
            return
        sample = self.mj.MjData(self.model)
        if data is not None:
            sample.qpos[:] = data.qpos
        sample.qpos[joints] = np.r_[np.deg2rad(goal), .030, -.030]
        self.mj.mj_forward(self.model, sample)
        bodies = {int(self.model.geom(key).bodyid[0]) for key in ('left_pad', 'right_pad')}
        bodies.add(self.model.body('gripper_base').id)
        for i in range(self.model.ngeom):
            geom = self.model.geom(i)
            if (self.model.geom_bodyid[i] in bodies and self.model.geom_contype[i] == 0
                    and self.model.geom_rgba[i,3] > 0 and self.model.geom_type[i] == self.mj.mjtGeom.mjGEOM_MESH):
                self.ghost.append((geom.id, sample.geom_xpos[i].copy(), sample.geom_xmat[i].copy()))

    def draw(self, world, scene, aspect):
        opts = self.options
        data = world.data
        kind = self.mj.mjtGeom

        def marker(shape, size, pos, color, matrix=None):
            if scene.ngeom >= scene.maxgeom:
                return None
            geom = scene.geoms[scene.ngeom]
            if matrix is None:
                matrix = np.eye(3).ravel()
            self.mj.mjv_initGeom(geom, shape, np.asarray(size), pos, matrix, np.asarray(color,dtype=np.float32))
            geom.category = self.mj.mjtCatBit.mjCAT_DECOR
            geom.transparent = int(color[3] < 1)
            scene.ngeom += 1
            return geom

        def line(a, b, color, width=.001):
            world.draw_segment(scene, a, b, np.asarray(color,dtype=np.float32), width)

        def axes(origin, rotation, length):
            for axis, color in zip(rotation.T, ((.9,.09,.08,1),(.04,.62,.26,1),(.08,.30,.95,1))):
                geom = marker(kind.mjGEOM_ARROW, [.003]*3, origin, color)
                if geom is not None:
                    self.mj.mjv_connector(geom,kind.mjGEOM_ARROW,.003,origin,origin+axis*length)

        if opts['grid']:
            for i in range(-3,4):
                line([-.35*self.direction, i*.1,-.082],[.79*self.direction,i*.1,-.082],(.26,.32,.36,1),.00087)
            for i in range(-3,8):
                x = self.direction*i*.1
                line([x,-.36,-.082],[x,.36,-.082],(.26,.32,.36,1),.00087)
        base, rotation = np.zeros(3), np.eye(3)
        if getattr(world,'park',False):
            link = data.body('base_link')
            base, rotation = link.xpos, link.xmat.reshape(3,3)
        if opts['base']:
            # Show the base orientation at a visible corner instead of burying it in J1.
            axes(base+rotation@np.array([-.24*self.direction,-.225*self.direction,-.078]),rotation,.095)
        if opts['tcp']:
            site = data.site('tcp')
            axes(site.xpos,site.xmat.reshape(3,3),.075)
        if opts['workspace']:
            for point in self.workspace:
                marker(kind.mjGEOM_SPHERE,[.004]*3,base+rotation@point,(.12,.59,.91,.48))
        if opts['frustum'] or opts['projection']:
            for name, index in world.cameras.items():
                camera = data.camera(name)
                rotation = camera.xmat.reshape(3,3)
                origin = camera.xpos
                if opts['frustum']:
                    distance = .35 if name == 'wrist' else .573
                    half = distance*np.tan(np.deg2rad(self.model.cam_fovy[index]/2))
                    corners = [origin+rotation@[x*half*aspect,y*half,-distance]
                               for x,y in [(-1,-1),(1,-1),(1,1),(-1,1)]]
                    for i, corner in enumerate(corners):
                        line(origin,corner,(.08,.49,.76,1))
                        line(corner,corners[i-1],(.08,.49,.76,1))
                if opts['projection']:
                    for detection in world.boxes.values():
                        if detection['camera']==name:
                            line(origin,detection['top_m'],(.92,.45,.07,1),.0015)
        if opts['ghost']:
            for i, pos, rotation in self.ghost:
                geom = marker(kind.mjGEOM_MESH,self.model.geom_size[i],pos,(.12,.85,.76,.4),rotation)
                if geom is not None:
                    geom.dataid = self.model.geom_dataid[i]
        if opts['trail']:
            for a,b in pairwise(self.trail):
                line(a,b,(.05,.58,.83,1),.0017)
