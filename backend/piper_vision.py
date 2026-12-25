"""Offline Piper rigid-body workcell and RGB-D measurements."""
import base64
import json
import os
import select
import subprocess
import sys
import threading
import time
import xml.etree.ElementTree as ET
import zlib

import numpy as np
from scipy import ndimage
from scipy.spatial import ConvexHull, QhullError
from scipy.spatial.transform import Rotation

from .config import ROOT
from .drivers.base import ArmState
from .kinematics import Kinematics
from .piper_wrist import transform
from .planner import Planner
from .safety import ProgramError, Safety
from .workcell_display import DEFAULT_DISPLAY, validate_display

FRAME_WIDTH, FRAME_HEIGHT = 320, 240
WORKCELL_API_VERSION = 5
STEP = .002
TABLE_Z = .062
HOME_Q = [-.6,49.6,-77.6,-7.1,71.8,4.5]
WORKCELL_HOME = {
    'piper':HOME_Q,
    'piper_x':[-2.,38.7,-67.7,80.5,5.,1.8],
    'nero':[-.18,-13.477,.206,98.058,-.068,-.153,66.119],
}

# In the NERO base frame the desk lies along -X. Move the complete bench
# forward relative to the base so that FK, telemetry and URDF keep their origin.
NERO_SETBACK_M = .140

def bench_offset(robot_id):
    return np.array([-NERO_SETBACK_M if robot_id == 'nero' else 0., 0.])

TRAY_CENTER = np.array([.320,.137])
TRAY_HALF = np.array([.154,.044])
TRAY_FLOOR = TABLE_Z+.014
TRAY_TARGETS = {'red':(.211,.137),'blue':(.320,.137),'yellow':(.429,.137)}
TRAY_CELL_HALF = np.array([.051,TRAY_HALF[1]+.004])
SKY_COLORS = ([.94,.95,.97],[.68,.73,.81])
DESK_CENTER = [.334, 0, TABLE_Z-.016]
DESK_HALF = [.198, .191, .016]
OBJECTS = {
    'red': ('box', [.27, -.025], [.016, .016, .016], '.9 .06 .05 1'),
    'blue': ('box', [.375, -.105], [.027, .016, .020], '.04 .15 .9 1'),
    'yellow': ('cylinder', [.371, .035], [.017, .025], '.93 .78 .04 1'),
}
LAYOUTS = {
    'standard': [[0,0,0],[0,0,0],[0,0,0]],
    'shifted': [[.032,-.042,.24],[-.014,.041,-.43],[-.018,-.020,0]],
}


def jaw_names(robot_id):
    if robot_id == 'piper':
        return ('joint7','joint8')
    return ('gripper_joint1','gripper_joint2')

def workcell_direction(robot_id):
    # Preserve the URDF base: PiPER front/left are +X/+Y, NERO -X/-Y.
    return -1 if robot_id=='nero' else 1


def tray_target(robot_id,color):
    return workcell_direction(robot_id)*np.asarray(TRAY_TARGETS[color]) + bench_offset(robot_id)


def coordinates(values):
    return ' '.join(f'{value:.14g}' for value in values)


def quaternion(matrix):
    x, y, z, w = Rotation.from_matrix(matrix).as_quat()
    return coordinates([w, x, y, z])



def scene_xml(model, urdf, tcp, profile):
    """Extend the model that MuJoCo compiled from the PiPER URDF."""
    model.set('model',profile['name']+' RGB-D')
    compiler = model.find('compiler')
    compiler.set('angle','radian')
    compiler.set('balanceinertia','true')
    ET.SubElement(model, 'option', timestep=str(STEP), integrator='implicitfast',
                  gravity='0 0 -9.81', cone='elliptic', iterations='60')
    ET.SubElement(model, 'statistic', extent='1')
    visual = ET.SubElement(model, 'visual')
    ET.SubElement(visual, 'global', offwidth=str(FRAME_WIDTH), offheight=str(FRAME_HEIGHT))
    ET.SubElement(visual, 'quality', offsamples='0')
    ET.SubElement(visual, 'map', znear='.015', zfar='8')
    default = ET.SubElement(model, 'default')
    ET.SubElement(default, 'geom', condim='4', friction='.85 .005 .0001')
    ET.SubElement(model.find('asset'),'texture',name='workcell_sky',type='skybox',builtin='gradient',
                  rgb1=coordinates(SKY_COLORS[0]),rgb2=coordinates(SKY_COLORS[1]),width='64',height='64')
    world = model.find('worldbody')
    ET.SubElement(world,'light',pos='.3 -.35 .86',dir='0 .25 -1',directional='true',
                  ambient='.10 .10 .10',diffuse='.8 .8 .8',specular='.12 .12 .12')
    ET.SubElement(world,'light',pos='-.5 .35 .6',dir='.6 -.4 -.7',directional='true',
                  ambient='.10 .10 .10',diffuse='.26 .28 .32',specular='0 0 0',castshadow='false')
    ET.SubElement(world,'light',pos='.25 .7 1',dir='0 -1 -.35',directional='true',
                  diffuse='.19 .18 .16',specular='.23 .22 .20',castshadow='false')
    camera = ET.SubElement(world,'body',name='overhead_camera',pos='.310 0 .635')
    ET.SubElement(camera,'camera',name='overhead',fovy='54')
    ET.SubElement(world, 'geom', name='desk', type='box',
                  pos=coordinates(DESK_CENTER), size=coordinates(DESK_HALF),
                  rgba='.59 .60 .62 1', contype='2', conaffinity='13')
    # Fixed shallow tray. The workpieces can settle on its raised floor, while
    # the arm may still collide with the rim or floor.
    def tray_geom(name, xy, z, half_size, color, solid=True):
        ET.SubElement(world,'geom',name=name,type='box',pos=coordinates([*xy,z]),
                      size=coordinates(half_size),rgba=color,contype='2' if solid else '0',
                      conaffinity='13' if solid else '0')

    tray_geom('tray_floor',TRAY_CENTER,(TABLE_Z+TRAY_FLOOR)/2,
              [*(TRAY_HALF+.004),(TRAY_FLOOR-TABLE_Z)/2],'.30 .36 .40 1')
    wall_z = TRAY_FLOOR+.006
    for side in (-1,1):
        tray_geom(f'tray_rim_x_{side}',TRAY_CENTER+[side*(TRAY_HALF[0]+.002),0],
                  wall_z,[.002,TRAY_HALF[1]+.004,.006],'.21 .27 .31 1')
        tray_geom(f'tray_rim_y_{side}',TRAY_CENTER+[0,side*(TRAY_HALF[1]+.002)],
                  wall_z,[TRAY_HALF[0],.002,.006],'.21 .27 .31 1')
    for color,xy in TRAY_TARGETS.items():
        # Muted destination pads distinguish the three cells without triggering
        # the colour mask used for unplaced objects.
        tray_geom(f'tray_slot_{color}',xy,TRAY_FLOOR+.00015,[.049,.039,.00015],
                  '.37 .45 .44 1',solid=False)
    for name, (shape, xy, size, color) in OBJECTS.items():
        body = ET.SubElement(world, 'body', name=name,
                             pos=coordinates([*xy, TABLE_Z + size[-1] + .001]))
        ET.SubElement(body, 'freejoint')
        ET.SubElement(body, 'geom', name=name, type=shape, size=coordinates(size),
                      rgba=color, mass='.030', contype='4', conaffinity='15')

    # Preserve the unrounded URDF transforms so the web FK matches the scene.
    bodies = {node.get('name'):node for node in world.iter('body')}
    jaw_joints = jaw_names(profile['id'])
    urdf_joints = {joint.find('child').get('link'):joint for joint in urdf.findall('joint')}
    fingers = [urdf.find(f"joint[@name='{name}']/child").get('link') for name in jaw_joints]
    flange = profile['flange_link']
    links = ['base_link',*profile['link_names']]
    wrist = [name for name in ('flange_link','gripper_flange','gripper_base') if name in bodies]
    for name in [*links,*wrist,*fingers]:
        body = bodies[name]
        if name != 'base_link':
            body.set('gravcomp','1')
            local = transform(urdf_joints[name].find('origin'))
            body.set('pos',coordinates(local[:3,3]))
            body.set('quat',quaternion(local[:3,:3]))
        for geom in body.findall('geom'):
            if geom.get('contype') == '0':
                continue
            geom.set('name',name+'_collision')
            geom.set('rgba','0 0 0 0')
            geom.set('contype','0' if name in fingers else '1')
            geom.set('conaffinity','0' if name in fingers else '15')
        joint = body.find('joint')
        if joint is not None:
            joint.set('damping','4' if name in fingers else '1.2')
            joint.set('armature','.001' if name in fingers else '.015')

    tcp = np.asarray(tcp)
    ET.SubElement(bodies[flange],'site',name='tcp',pos=coordinates(tcp[:3,3]),
                  quat=quaternion(tcp[:3,:3]),size='.001',rgba='0 0 0 0')
    # The pad belongs to each original URDF slide. In NERO their order is reversed.
    for side,name in zip(('left','right'),fingers):
        joint = urdf_joints[name]
        sign = float(joint.find('limit').get('upper')) > 0
        motion_axis = np.fromstring(joint.find('axis').get('xyz'),sep=' ')
        pad_pos = motion_axis*(.003 if sign else -.003)
        ET.SubElement(bodies[name],'geom',name=side+'_pad',type='box',pos=coordinates(pad_pos),
                      size='.013 .009 .003',rgba='.22 .25 .29 1',
                      friction='1.35 .009 .001',contype='8',conaffinity='7',
                      **({'solref':'.004 1','solimp':'.985 .995 .001'} if profile['id']!='piper' else {}))
    exclusions = ET.SubElement(model,'contact')
    for i,name in enumerate(links):
        for neighbour in links[i+1:i+3]:
            ET.SubElement(exclusions,'exclude',body1=name,body2=neighbour)
    # NERO's flange insert and its neighbouring wrist housing overlap in
    # the supplied collision meshes, including at zero.
    if profile['id']=='nero':
        ET.SubElement(exclusions,'exclude',body1='link5',body2='gripper_flange')
    wrist_near = [*links[-2:],*wrist]
    for i,name in enumerate(wrist_near):
        if i >= 2:
            for neighbour in wrist_near[:i]:
                ET.SubElement(exclusions,'exclude',body1=name,body2=neighbour)
        for finger in fingers:
            ET.SubElement(exclusions,'exclude',body1=name,body2=finger)
    actuators = ET.SubElement(model,'actuator')
    gains = [(320,19,55),(380,24,65),(300,19,55),(135,9,22),
             (155,10,22),(85,5,15),(85,5,15)]
    for name,(kp,kv,force) in zip(profile['joint_names'],gains):
        ET.SubElement(actuators,'position',joint=name,kp=str(kp),kv=str(kv),
                      forcerange=f'-{force} {force}')
    for name in jaw_joints:
        ET.SubElement(actuators,'position',joint=name,kp='520',kv='9',forcerange='-5 5')
    return model



def native_python():
    executable = os.getenv('PIPER_MUJOCO_PYTHON',sys.executable)
    if not os.access(executable,os.X_OK):
        raise ProgramError('PIPER_MUJOCO_PYTHON','PIPER_MUJOCO_PYTHON 需要指向可执行的 Python。')
    return executable


class PiperVisionDriver:
    """Web driver for one native MuJoCo process and its official viewer."""
    def __init__(self, kin, speed, layout='standard', clock=time.monotonic, show_viewer=False, scene='desk'):
        if layout not in LAYOUTS:
            raise ProgramError('PIPER_VISION_LAYOUT','请选择标准或移位工位。')
        if kin.robot_id not in WORKCELL_HOME:
            raise ProgramError('PIPER_VISION_MODE','该机型未配置 MuJoCo 工位。')
        self.lock = threading.Lock()
        self.scene = scene
        self.layout = layout
        self.clock = clock
        self.speed = float(np.deg2rad(speed))
        self.kin = kin
        self.display = DEFAULT_DISPLAY.copy()
        self.profile = kin.profile
        self.dof = kin.dof
        self.enabled = self.paused = False
        self.error = None
        self.force = 3.
        self.last = clock()
        self.residual = 0.
        home = np.clip(WORKCELL_HOME[kin.robot_id],kin.lower,kin.upper)
        self.home_target = np.r_[np.deg2rad(home),.030,-.030]
        self.target = self.home_target.copy()
        self.process = subprocess.Popen([native_python(),'-u','-m','backend.piper_native'],
                                        cwd=ROOT,stdin=subprocess.PIPE,stdout=subprocess.PIPE,
                                        text=True,bufsize=1)
        try:
            self._write({'q':self.target.tolist(),'offsets':LAYOUTS[layout],
                         'tcp':kin.tcp.tolist(),'viewer':show_viewer,'scene':scene,'robot_id':kin.robot_id})
            self.measured = self._read(20.)
            self._advance(125)
        except Exception:
            self.close()
            raise

    def _write(self, message):
        try:
            stream = self.process.stdin
            stream.write(json.dumps(message,allow_nan=False)+'\n')
            stream.flush()
        except (BrokenPipeError, ValueError) as error:
            raise ProgramError('PIPER_VISION_PROCESS','MuJoCo 原生窗口已关闭。请重置或退出工位。') from error

    def _read(self, timeout=4.):
        stream = self.process.stdout
        ready, _, _ = select.select([stream],[],[],timeout)
        if not ready:
            raise ProgramError('PIPER_VISION_PROCESS','MuJoCo 原生进程响应超时。')
        line = stream.readline()
        if not line:
            raise ProgramError('PIPER_VISION_PROCESS','MuJoCo 原生窗口已关闭。请重置或退出工位。')
        response = json.loads(line)
        if response.get('error'):
            raise ProgramError('PIPER_VISION_PROCESS',response['error'])
        return response['value']

    def _call(self, name, *args):
        self._write([name,args])
        return self._read()

    def _advance(self, count):
        self.measured = self._call('step', count,self.target.tolist(),self.speed,self.force)
        self.error = self.measured['error']

    def start_drive(self, operation, target=None):
        if self.scene != 'park':
            raise ProgramError('PIPER_VISION_MODE','车辆导航仅适用于 SCOUT MINI 园区。')
        with self.lock:
            return self._call('start_drive',operation,target)

    def reset(self,layout='standard'):
        if layout not in LAYOUTS:
            raise ProgramError('PIPER_VISION_LAYOUT','请选择标准或移位工位。')
        with self.lock:
            self.layout = layout
            self.error = None
            self.target[:] = self.home_target
            self.enabled = self.paused = False
            self.last = self.clock()
            self.residual = 0.
            self.measured = self._call('reset',self.target.tolist(),LAYOUTS[layout])
            self._advance(125)

    def _tick(self):
        now = self.clock()
        if self.process.poll() is not None:
            self.error = 'MuJoCo 原生窗口已关闭。请重置或退出工位。'
        if not self.paused and not self.error:
            self.residual += min(.10,max(0.,now-self.last))
            count = int((self.residual+1e-10)/STEP)
            if count:
                self.residual = max(0.,self.residual-count*STEP)
                try:
                    self._advance(count)
                except ProgramError as error:
                    self.error = error.msg
        self.last = now

    def read_state(self):
        with self.lock:
            self._tick()
            q = self.measured['q']
            return ArmState(q=np.rad2deg(q[:self.dof]).tolist(),gripper=1000*(q[-2]-q[-1]),
                            enabled=self.enabled,connected=self.process.poll() is None,source='mujoco',
                            error=self.error,hz=1/STEP,feedback_age_ms=0,
                            gripper_enabled=True,gripper_feedback_age_ms=0)

    def scene_state(self):
        with self.lock:
            objects = {}
            specs = ({'red':('cylinder',np.array([.027,.014,0.])),
                      'blue':('box',np.array([.100,.092,.074]))} if self.scene=='park' else
                     {name:(shape,sizes) for name,(shape,_,sizes,_) in OBJECTS.items()})
            for name,(shape,sizes) in specs.items():
                sample = self.measured['objects'][name]
                rotation = Rotation.from_quat(sample['quat']).as_matrix()
                if shape == 'box':
                    extent = np.abs(rotation)@sizes
                else:
                    axis = rotation[:,2]
                    extent = np.abs(axis)*sizes[1]+np.sqrt(np.maximum(0,1-axis**2))*sizes[0]
                obj = {**sample,
                                 'clearance_mm':float((sample['xyz'][2]-extent[2]-TABLE_Z)*1000),
                                 'footprint_half_m':extent[:2].tolist()}
                if self.scene=='park' and name=='blue':
                    grasp_offset=rotation@np.array([0.,0.,.054])
                    obj['grasp_xyz']=(np.asarray(sample['xyz'])+grasp_offset).tolist()
                objects[name] = obj
            return {'scene':self.scene,'base':self.measured.get('base',[]),'docked':self.measured.get('docked',True),'layout':self.layout,'time':self.measured['time'],
                    'tcp_m':self.measured['tcp'],'objects':objects,
                    'collision':self.measured.get('collision'),'cameras':self.measured.get('cameras',[]),
                    'rgb_windows':self.measured.get('rgb_windows',[]),
                    'display':self.display.copy(), 'api_version':WORKCELL_API_VERSION}

    def camera_names(self):
        with self.lock:
            return tuple(self.measured.get('cameras',[]))

    def frame(self,camera='overhead'):
        with self.lock:
            self._tick()
            frame = self._call('frame',camera)
        def decode(key,dtype,shape):
            return np.frombuffer(zlib.decompress(base64.b64decode(frame[key])),dtype=dtype).reshape(shape)
        color = decode('rgb',np.uint8,(FRAME_HEIGHT,FRAME_WIDTH,3))
        depth = decode('depth',np.float32,(FRAME_HEIGHT,FRAME_WIDTH))
        return color,depth,np.asarray(frame['intrinsic']),np.asarray(frame['pose']),frame['time']

    def configure_display(self, changes):
        validate_display(changes)
        points = None
        if changes.get('workspace'):
            # Sample positions with the active model and TCP. No collision or path claims.
            rng = np.random.default_rng(41)
            samples = rng.uniform(self.kin.lower, self.kin.upper, (420,self.dof))
            points = [self.kin.fk(q)[:3,3].tolist() for q in samples]
        with self.lock:
            self.display = self._call('display', changes, points)
            return self.display.copy()

    def overlay(self, boxes, pick_q=None):
        with self.lock:
            self._call('overlay',boxes,pick_q)


    def recover_zero(self, zero_q):
        with self.lock:
            goal = np.r_[np.deg2rad(zero_q),self.measured['q'][self.dof:]]
            measured = self._call('recover_zero',goal.tolist())
            self.measured = measured
            self.target[:] = goal
            self.error = measured['error']
            self.last = self.clock()
            self.residual = 0.
            self.paused = False
            self.enabled = False

    def enable(self):
        if not self.error:
            self.enabled = True

    def disable(self):
        self.hold(stop_gripper=True)
        self.enabled = False

    def send_joints(self,q):
        with self.lock:
            if not self.error:
                self.target[:self.dof] = np.deg2rad(q)

    def send_gripper(self,width,effort):
        with self.lock:
            if not self.error:
                width = np.clip(width,0,self.profile['gripper_max'])/2000
                self.target[self.dof:] = [width,-width]
                self.force = float(np.clip(effort,0,3.))

    send_gripper_only = send_gripper

    def hold(self,stop_gripper=False):
        with self.lock:
            count = self.dof+2 if stop_gripper else self.dof
            self.target[:count] = self.measured['q'][:count]
            if self.process.poll() is None:
                try:
                    self._call('hold',stop_gripper)
                except ProgramError as error:
                    self.error = error.msg

    def set_paused(self,paused):
        with self.lock:
            self._tick()
            self.paused = paused

    def close(self):
        with self.lock:
            process = self.process
            if process.poll() is None:
                try:
                    self._call('close')
                    process.wait(timeout=2)
                except (ProgramError,subprocess.TimeoutExpired):
                    process.terminate()
                    try:
                        process.wait(timeout=2)
                    except subprocess.TimeoutExpired:
                        process.kill()
                        process.wait()
            process.stdin.close()
            process.stdout.close()


def oriented_box(points):
    """Minimum-area box over the top face in base XY, with a vertical extent."""
    hull = points[ConvexHull(points[:,:2]).vertices,:2]
    edge = np.roll(hull,-1,axis=0)-hull
    angles = np.unique(np.round(np.arctan2(edge[:,1],edge[:,0])%(np.pi/2),6))
    best = None
    for angle in angles:
        axis = np.array([np.cos(angle),np.sin(angle)])
        basis = np.column_stack((axis,[-axis[1],axis[0]]))
        coordinates = hull@basis
        lower,upper = coordinates.min(axis=0),coordinates.max(axis=0)
        span = upper-lower
        area = np.prod(span)
        if best is None or area < best[0]:
            best = (area,basis,span,(upper+lower)/2)
    _,basis,span,midpoint = best
    xy = basis@midpoint
    long = basis[:,int(np.argmax(span))]
    short = np.array([-long[1],long[0]])
    long_size,short_size = sorted(span,reverse=True)
    return xy,long,short,long_size,short_size


def detect_objects(rgb, depth, intrinsic, camera_pose, camera='overhead'):
    """Fit tabletop OBBs to image-derived points in a shared base frame."""
    r,g,b = np.moveaxis(rgb.astype(np.int16),2,0)
    masks = {
        'red': (r > 1.7*g) & (r > 1.7*b),
        'blue': (b > 1.55*r) & (b > 1.55*g),
        'yellow': (r > 1.7*b) & (g > 1.7*b) & (r < 1.75*g),
    }
    fx,fy,cx,cy = intrinsic
    origin,rotation = camera_pose[:3],camera_pose[3:].reshape(3,3)
    results = {}
    for color,mask in masks.items():
        labels,count = ndimage.label(mask)
        if not count:
            continue
        areas = np.bincount(labels.ravel())[1:]
        rows,cols = np.nonzero(labels == 1+areas.argmax())
        if len(rows) < 40:
            continue
        z = depth[rows,cols]
        projected = np.column_stack(((cols+.5-cx)/fx*z,(cy-rows-.5)/fy*z,-z))
        xyz = projected@rotation.T+origin
        plane = np.isfinite(xyz).all(axis=1) & (xyz[:,2]>TABLE_Z+.009) & (xyz[:,2]<TABLE_Z+.078)
        if np.count_nonzero(plane) < 25:
            continue
        top_z = np.percentile(xyz[plane,2],85)
        top = plane & (abs(xyz[:,2]-top_z)<.002)
        # A horizontal cylinder only exposes a thin ridge in the flat-top slice.
        # Use its curved upper surface at tabletop height and fit the footprint.
        radius,half_length = OBJECTS['yellow'][2]
        peak = float(np.percentile(xyz[plane,2],98))
        horizontal = color=='yellow' and abs(peak-TABLE_Z-2*radius)<.004
        if horizontal:
            top = plane & (xyz[:,2]>TABLE_Z+radius)
        if np.count_nonzero(top) < 25:
            continue
        rows,cols = rows[top],cols[top]
        try:
            xy,long,short,length,width = oriented_box(xyz[top])
        except QhullError:
            continue
        if not .020 < width < .065 or not .020 < length < .080:
            continue
        if horizontal:
            if not .8 < length/(2*half_length) < 1.15:
                continue
            # Recover the circular section centre from its visible arc. The axial
            # coordinate still comes from the observed endpoints.
            surface = xyz[top]
            axis_projection = surface[:,:2]@long
            inner = (abs(axis_projection-xy@long)<.85*half_length)
            surface = surface[inner]
            if len(surface)<20:
                continue
            lateral = surface[:,:2]@short
            vertical = surface[:,2]-TABLE_Z-radius
            candidates = np.linspace(xy@short-.010,xy@short+.010,81)
            residual = abs(np.hypot(lateral[:,None]-candidates,vertical[:,None])-radius)
            best = int(np.argmin(np.median(residual,axis=0)))
            if np.median(residual[:,best])>.002:
                continue
            xy = long*(xy@long)+short*candidates[best]
            width = 2*radius
            top_z = TABLE_Z+2*radius
        height = float(top_z-TABLE_Z)
        center = [*xy,float(top_z)]
        rectangular = color != 'yellow' or horizontal
        results[color] = {'top_m':center,'height_mm':float(height*1000),'camera':camera,'color':color,
                          'yaw_rad':float(np.arctan2(long[1],long[0])), 'horizontal':horizontal,
                          'obb':{'center_m':[*xy,TABLE_Z+height/2],
                                 'size_m':[float(length),float(width),height],
                                 'long_xy':long.tolist(),'short_xy':short.tolist(),
                                 'rectangular':rectangular},
                          'clipped':bool(rows.min()<1 or cols.min()<1 or
                                         rows.max()>=rgb.shape[0]-1 or cols.max()>=rgb.shape[1]-1)}
    return results


def observe(driver):
    rgb,depth,intrinsic,pose,stamp = driver.frame()
    detections = {color:detection for color,detection in detect_objects(rgb,depth,intrinsic,pose).items()
                  if not detection['clipped']}
    if 'wrist' in driver.camera_names() and len(detections)<len(OBJECTS):
        rgb,depth,intrinsic,pose,_ = driver.frame('wrist')
        for color,detection in detect_objects(rgb,depth,intrinsic,pose,'wrist').items():
            if not detection['clipped']:
                detections.setdefault(color,detection)
    return {'detections':detections,'time':stamp}


CANDIDATE_ANGLES = (-20,-25,-30)


def candidate_heading(detection):
    x,y = detection['top_m'][:2]
    radial = np.arctan2(y,x)
    box = detection['obb']
    if not box['rectangular']:
        return radial
    angle = np.arctan2(*box['short_xy'][::-1])-np.pi/2
    step = np.pi/2 if box['size_m'][0]/box['size_m'][1]<1.15 else np.pi
    return angle+round((radial-angle)/step)*step


def grasp_plan_with_heading(settings,current_q,detection,robot_id='piper',tilt=None):
    """Keep the jaw closing axis on an OBB edge and select a reachable branch."""
    kin = Kinematics(settings.tcp_mm,robot_id=robot_id)
    planner = Planner(kin,Safety(kin,settings))
    top = np.asarray(detection['top_m'])
    xy = top[:2]
    pick_z = (top[2]+TABLE_Z)/2
    drop_xy = tray_target(robot_id,detection['color'])
    # NERO needs 6 mm clearance at the far tray during finger release.
    drop_z = pick_z+TRAY_FLOOR-TABLE_Z+(.006 if robot_id=='nero' else .002)
    transfer_z = max(.162,top[2]+.065,drop_z+.065)
    rad = np.arctan2(xy[1],xy[0])
    drop_rad = np.arctan2(drop_xy[1],drop_xy[0])
    preferred_yaw = rad if robot_id=='nero' else rad+np.pi
    ik_margin = 6 if robot_id=='nero' else 0

    def goal(xy,z,yaw,pitch):
        target = np.eye(4)
        target[:3,:3] = Rotation.from_euler('ZYX',[yaw,np.deg2rad(pitch),np.pi]).as_matrix()
        target[:3,3] = [*xy,z]
        return target

    obb = detection.get('obb')
    if obb and obb['rectangular']:
        short = np.asarray(obb['short_xy'])
        yaw = float(np.arctan2(short[1],short[0])-np.pi/2)
        base_angles = [yaw,yaw+np.pi]
        # Squares admit the other pair of parallel faces.
        length,width,_ = obb['size_m']
        if length/width < 1.15:
            base_angles += [yaw+np.pi/2,yaw-np.pi/2]
    else:
        base_angles = [rad+np.pi,rad,rad+np.pi/2,rad-np.pi/2]
    if tilt is not None:
        if tilt not in CANDIDATE_ANGLES or not 0 < obb['size_m'][1] <= .055:
            raise ProgramError('PIPER_VISION_TARGET','候选角度或预开口无效')
        reference = candidate_heading(detection)
        base_angles = [reference,reference+np.pi]
    base_angles.sort(key=lambda angle:abs(np.angle(np.exp(1j*(angle-preferred_yaw)))))
    last_error = None
    automatic = (-20,-25,-30,0,15) if robot_id=='nero' else (15,0,24,-15,35,-35)
    for yaw in base_angles:
        pitches = automatic if tilt is None else (tilt if np.cos(yaw-reference)>0 else -tilt,)
        for pitch in pitches:
            pick_high,pick_low = goal(xy,transfer_z,yaw,pitch),goal(xy,pick_z,yaw,pitch)
            drop_yaw = yaw+drop_rad-rad
            drop_high = goal(drop_xy,transfer_z,drop_yaw,pitch)
            drop_low = goal(drop_xy,drop_z,drop_yaw,pitch)
            try:
                open_q = kin.ik(pick_high,current_q,margin=ik_margin)
                approach = planner.joint(current_q,open_q,100)
                descend = planner.linear(open_q,pick_low,85,ik_margin=ik_margin)
                lift = planner.linear(descend[-1],pick_high,85,ik_margin=ik_margin)
                drop_q = kin.ik(drop_high,lift[-1],margin=ik_margin)
                transfer = planner.joint(lift[-1],drop_q,100)
                lower = planner.linear(drop_q,drop_low,85,ik_margin=ik_margin)
                retreat = planner.linear(lower[-1],drop_high,85,ik_margin=ik_margin)
            except ProgramError as error:
                last_error = error
                continue
            return [('approach',approach),('descend',descend),('lift',lift),('transfer',transfer),
                    ('lower',lower),('retreat',retreat)], float(np.arctan2(np.sin(yaw),np.cos(yaw)))
    raise ProgramError('PIPER_VISION_OBB_IK','当前 OBB 夹取角和放置姿态无法连续到达。'+
                       (last_error.msg if last_error else ''))


def grasp_plan(settings,current_q,detection):
    return grasp_plan_with_heading(settings,current_q,detection)[0]


def verify_grasp(driver, color, stage):
    obj = driver.scene_state()['objects'][color]
    both = min(obj['forces_n']) > .08
    if stage == 'closed':
        return both
    if stage == 'lifted':
        return both and obj['clearance_mm'] >= 25.
    clearance_over_tray = obj['clearance_mm']-1000*(TRAY_FLOOR-TABLE_Z)
    footprint = np.abs(np.asarray(obj['xyz'][:2])-tray_target(driver.profile['id'],color))+obj['footprint_half_m']
    return (max(obj['forces_n']) < .08 and abs(clearance_over_tray)<3.
            and obj['speed_m_s']<.025 and obj['angular_speed_rad_s']<.6
            and np.all(footprint<TRAY_CELL_HALF))
