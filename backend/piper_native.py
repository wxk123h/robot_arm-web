"""Own the Piper workcell in an independent process using MuJoCo's native viewer."""
import base64
import mmap
from contextlib import nullcontext
import json
import os
from pathlib import Path
import select
import shutil
import struct
import subprocess
import sys
import tempfile
import threading
import time
import xml.etree.ElementTree as ET
import zlib

import numpy as np
from scipy.spatial.transform import Rotation

from .config import ROOT
from .models import robot_profile
from .piper_platform import add_platform, write_rgb_png, THEME_GROUPS
from .workcell_display import WorkcellDisplay
from .piper_wrist import attach_overhead_housing, attach_wrist
from .piper_vision import (NERO_SETBACK_M, CANDIDATE_ANGLES, candidate_heading, FRAME_HEIGHT, FRAME_WIDTH, OBJECTS, STEP, coordinates, jaw_names,
                           quaternion, scene_xml, workcell_direction)


def convert_mesh(source,target,visual=None):
    """Convert an uncompressed GLB and preserve per-part colours if requested."""
    blob = source.read_bytes()
    size, = struct.unpack_from('<I',blob,12)
    doc = json.loads(blob[20:20+size])
    if doc.get('extensionsUsed'):
        raise ValueError(f'unsupported GLB mesh variant: {source.name}')

    def read(index, components):
        accessor = doc['accessors'][index]
        view = doc['bufferViews'][accessor['bufferView']]
        types = {5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}
        dtype = np.dtype(types[accessor['componentType']])
        stride = dtype.itemsize*components
        offset = 28+size+view.get('byteOffset',0)+accessor.get('byteOffset',0)
        return np.ndarray((accessor['count'],components), dtype=dtype, buffer=blob,
                          offset=offset, strides=(view.get('byteStride',stride),dtype.itemsize))

    palette = {}
    painted = []

    def visit(index,parent,output,offset):
        node = doc['nodes'][index]
        local = np.array(node.get('matrix',np.eye(4).ravel())).reshape(4,4).T
        matrix = parent@local
        if 'mesh' in node:
            for mesh in doc['meshes'][node['mesh']]['primitives']:
                if mesh.get('mode',4) != 4:
                    raise ValueError(f'unsupported GLB topology: {source.name}')
                vertices = read(mesh['attributes']['POSITION'],3)
                indices = read(mesh['indices'],1).reshape(-1,3)
                points = vertices@matrix[:3,:3].T+matrix[:3,3]
                faces = indices.astype(np.int64)+1+offset
                np.savetxt(output,points,fmt='v %.9g %.9g %.9g')
                np.savetxt(output,faces,fmt='f %d %d %d')
                if visual is not None:
                    material = doc['materials'][mesh['material']].get('pbrMetallicRoughness',{})
                    linear = np.asarray(material.get('baseColorFactor',[.1,.1,.1,1])[:3])
                    # Match the NERO viewer's black floor in linear RGB.
                    if not linear.any():
                        linear = np.array([.035, .035, .04])
                    srgb = np.where(linear<=.0031308,12.92*linear,1.055*linear**(1/2.4)-.055)
                    key = tuple(np.uint8(np.clip(np.round(255*srgb),12,255)))
                    uv = palette.setdefault(key,len(palette)+1)
                    painted.append((points,faces,uv))
                offset += len(points)
        for child in node.get('children',[]):
            offset = visit(child,matrix,output,offset)
        return offset

    with target.open('w',encoding='ascii') as output:
        offset = 0
        for index in doc['scenes'][doc.get('scene',0)]['nodes']:
            offset = visit(index,np.eye(4),output,offset)
    if visual is not None:
        with visual.open('w',encoding='ascii') as output:
            for points,_,_ in painted:
                np.savetxt(output,points,fmt='v %.9g %.9g %.9g')
            for index in range(len(palette)):
                output.write(f'vt {(index+.5)/len(palette)} .5\n')
            for _,faces,uv in painted:
                for face in faces:
                    output.write('f '+' '.join(f'{index}/{uv}' for index in face)+'\n')
    return list(palette)


def load_arm(mujoco,workspace,profile):
    source = ROOT/'frontend/public'/profile['urdf'].lstrip('/')
    root = ET.parse(source).getroot()
    conversion = ET.SubElement(root,'mujoco')
    ET.SubElement(conversion,'compiler',strippath='false',discardvisual='false',
                  fusestatic='false',balanceinertia='true')
    # The URDF virtual gripper joint is a command input, with no moving geometry.
    # Keep each physical slide as its own MuJoCo actuator for contact and width.
    virtual = root.find("joint[@name='gripper']")
    if virtual is not None:
        virtual.set('type','fixed')
        for joint in root.findall('joint'):
            mimic = joint.find('mimic')
            if mimic is not None:
                joint.remove(mimic)
    for link in root.findall('link'):
        collision = link.find('collision/geometry/mesh')
        for mesh in link.findall('.//mesh'):
            path = source.parent/mesh.get('filename')
            if path.name.endswith('.visual.glb'):
                path = source.parent/collision.get('filename')
            if path.suffix == '.glb':
                obj = workspace/(path.stem+'.obj')
                if not obj.exists():
                    convert_mesh(path,obj)
                path = obj
            mesh.set('filename',str(path))
    urdf = workspace/'piper.urdf'
    ET.ElementTree(root).write(urdf)
    arm = mujoco.MjModel.from_xml_path(str(urdf))
    mjcf = workspace/'piper-arm.xml'
    mujoco.mj_saveLastXML(str(mjcf),arm)
    return ET.parse(mjcf).getroot(), root


def add_web_visuals(model, workspace, profile):
    """Use the same CAD mesh, vertex normals and color palette as Three.js."""
    directory = (ROOT/'frontend/public'/profile['urdf'].lstrip('/')).parent
    files = sorted(directory.glob('*.visual.glb'))
    if profile['id']=='nero':
        source = ET.parse(directory/'nero.urdf').getroot()
        palettes = {}
        for link in source.findall('link'):
            mesh = link.find('visual/geometry/mesh')
            if mesh is not None:
                name = link.get('name')
                palettes[name] = convert_mesh(directory/mesh.get('filename'),
                                              workspace/(name+'.obj'),workspace/(name+'-web.obj'))
    elif files:
        node = shutil.which('node')
        if node is None:
            raise RuntimeError('PiPER 原生模型转换需要 Node.js。请按 README 安装 nodejs，再从图形桌面终端重启服务。')
        command = [node,str(ROOT/'scripts/piper_native_visuals.mjs'),str(workspace),*map(str,files)]
        result = subprocess.run(command,capture_output=True,text=True,timeout=15)
        if result.returncode:
            raise RuntimeError('PiPER 网页模型配色转换失败：'+result.stderr.strip())
        palettes = json.loads((workspace/'visual-palettes.json').read_text())
    else:
        return
    assets = model.find('asset')
    for name,palette in palettes.items():
        texture = workspace/(name+'-palette.png')
        pixels = np.repeat(np.asarray(palette,dtype=np.uint8),16,axis=0)
        write_rgb_png(texture,np.broadcast_to(pixels,(16,*pixels.shape)))
        visual = name+'_web'
        ET.SubElement(assets,'mesh',name=visual,file=str(workspace/(name+'-web.obj')))
        ET.SubElement(assets,'texture',name=visual,type='2d',file=str(texture))
        ET.SubElement(assets,'material',name=visual,texture=visual,specular='.18',shininess='.30')
        body = model.find(f".//body[@name='{name}']")
        geom = next(geom for geom in body.findall('geom') if geom.get('contype')=='0')
        geom.set('mesh',visual)
        geom.set('material',visual)
        geom.attrib.pop('rgba',None)



def orient_workcell(model,direction):
    """Face the worktable toward the native approach side of the chosen arm."""
    if direction==1:
        return
    rotation = Rotation.from_euler('z',np.pi)
    for node in model.find('worldbody'):
        if node.get('name') in ('world','base_link'):
            continue
        fixed_base = node.get('name','').startswith(('robot_island_', 'robot_deck_'))
        if not fixed_base and node.tag in ('body','geom') and not {'pos','fromto'}.intersection(node.attrib):
            node.set('pos','0 0 0')
        for field in ('pos','dir','fromto'):
            if field in node.attrib:
                values = np.fromstring(node.get(field),sep=' ').reshape(-1,3)
                transformed = rotation.apply(values)
                if not fixed_base and field != 'dir':
                    transformed[:,0] -= NERO_SETBACK_M
                node.set(field,coordinates(transformed.ravel()))
        if node.tag in ('body','geom') and 'fromto' not in node.attrib:
            local = np.eye(3)
            if 'euler' in node.attrib:
                local = Rotation.from_euler('XYZ',np.fromstring(node.attrib.pop('euler'),sep=' ')).as_matrix()
            if 'quat' in node.attrib:
                q = np.fromstring(node.get('quat'),sep=' ')
                local = Rotation.from_quat(q[[1,2,3,0]]).as_matrix()
            node.set('quat',quaternion(rotation.as_matrix()@local))


class NativeWorkcell:
    def __init__(self, mujoco, params):
        self.mj = mujoco
        self.profile = robot_profile(params.get('robot_id','piper'))
        self.dof = self.profile['dof']
        self.direction = workcell_direction(self.profile['id'])
        self.joint_names = (*self.profile['joint_names'],*jaw_names(self.profile['id']))
        self.park = params.get('scene') == 'park'
        if self.park:
            if self.profile['id'] != 'piper':
                raise ValueError('园区仅支持 PiPER')
            path = ROOT/'frontend/web-assets/park/desk.xml'
            arm = ET.parse(path).getroot()
            for asset in arm.iter():
                if 'file' in asset.attrib:
                    asset.set('file', str(path.parent/asset.get('file')))
            arm.find('visual/global').attrib.update(offwidth='1280',offheight='720')
            arm.find('visual/map').set('zfar','40')
            arm.find('visual/quality').set('offsamples','4')
            with tempfile.TemporaryDirectory(prefix='park-visual-') as folder:
                add_web_visuals(arm,Path(folder),self.profile)
                self.model = mujoco.MjModel.from_xml_string(ET.tostring(arm,encoding='unicode'))
        else:
            with tempfile.TemporaryDirectory(prefix='piper-urdf-') as folder:
                work = Path(folder)
                arm, urdf = load_arm(mujoco,work,self.profile)
                add_web_visuals(arm,work,self.profile)
                path = work/'piper-workcell.xml'
                scene_xml(arm,urdf,params['tcp'],self.profile)
                self.wrist_extrinsic = attach_wrist(arm,work,self.profile)
                attach_overhead_housing(arm)
                add_platform(arm,work)
                orient_workcell(arm,self.direction)
                ET.ElementTree(arm).write(path,encoding='utf-8')
                self.model = mujoco.MjModel.from_xml_path(str(path))
        self.data = mujoco.MjData(self.model)
        self.display = WorkcellDisplay(mujoco, self.model, self.direction)
        self.joints = np.array([self.model.joint(name).qposadr[0] for name in self.joint_names])
        self.pad = [self.model.geom('left_pad').id,self.model.geom('right_pad').id]
        object_names = ('red', 'blue') if self.park else tuple(OBJECTS)
        self.objects = {name:self.model.geom(name).id for name in object_names}
        self.park_collision_geoms = ({i for i in range(self.model.ngeom)
                                      if self.model.geom(i).name == 'blue_body'} if self.park else set())
        self.park_arm_geoms = ({i for i in range(self.model.ngeom)
                                if self.model.geom(i).name.endswith('_collision')} if self.park else set())
        self.park_attached = False
        self.park_relative = np.eye(4)
        if self.park:
            self.park_blue_body = self.model.body('blue').id
            self.park_arm_body = self.model.body('link6').id
            anchor = self.model.body('park_grasp_anchor').id
            self.park_anchor_mocap = int(self.model.body_mocapid[anchor])
            joint = int(self.model.body_jntadr[self.park_blue_body])
            self.park_blue_qpos = int(self.model.jnt_qposadr[joint])
            self.park_blue_dof = int(self.model.jnt_dofadr[joint])
        self.cameras = {name:self.model.camera(name).id for name in ('overhead','wrist')}
        if self.park:
            mujoco.mj_forward(self.model,self.data)
            grip,cam = self.data.body('gripper_base'), self.data.camera('wrist')
            self.wrist_extrinsic = np.linalg.solve(self.rigid_transform(grip.xpos,grip.xmat),
                                                   self.rigid_transform(cam.xpos,cam.xmat))
        self.calibrate_wrist()
        self.work_surfaces = {self.model.geom('desk').id}
        self.work_surfaces.update(i for i in range(self.model.ngeom)
                                  if self.model.geom(i).name.startswith(('tray_floor','tray_rim_')))
        if self.park:
            self.work_surfaces.add(self.model.geom('chassis_stand').id)
        self.renderer = self.viewer = self.sensor_options = None
        self.rgb_windows = {}
        self.rgb_sequence = 0
        self.boxes = {}
        self.error = None
        self.collision = None
        self.drive = None
        if self.park:
            from .park_navigation import ParkDrive
            self.drive = ParkDrive(self)
        self.reset(params['q'],params['offsets'])
        if params['viewer']:
            if self.park:
                from .park_dashboard import Dashboard
                self.viewer_threads = set()
                self.viewer = Dashboard(self)
            else:
                import mujoco.viewer
                existing_threads = set(threading.enumerate())
                self.viewer = mujoco.viewer.launch_passive(self.model,self.data,show_left_ui=True,show_right_ui=False)
                self.viewer_threads = set(threading.enumerate()) - existing_threads
                with self.viewer.lock():
                    self.display.apply(self.viewer, self.display.options)
                    self.viewer.user_scn.flags[self.mj.mjtRndFlag.mjRND_HAZE] = 0
                    self.viewer.opt.geomgroup[3] = 1
                    self.viewer.user_scn.flags[self.mj.mjtRndFlag.mjRND_SKYBOX] = 1
            try:
                for camera in self.cameras:
                    self.open_rgb(camera)
            except Exception:
                self.close()
                raise

    @staticmethod
    def rigid_transform(position, rotation):
        matrix = np.eye(4)
        matrix[:3,3] = position
        matrix[:3,:3] = np.asarray(rotation).reshape(3,3)
        return matrix

    def constrain_observer(self,camera):
        """Keep native mouse navigation in the workcell's usable view volume."""
        if self.park:
            camera.distance = float(np.clip(camera.distance,.6,15))
            return
        camera.distance = float(np.clip(camera.distance,.60,4.8))
        x_min,x_max = (-.42,.88) if self.direction==1 else (-.88,.42)
        camera.lookat[:] = np.clip(camera.lookat,[x_min,-.46,.075],[x_max,.46,.65])
        camera.elevation = float(np.clip(camera.elevation,-85,-4))

    def calibrate_wrist(self):
        """Build and check the fixed eye-in-hand extrinsic against MuJoCo FK."""
        data = self.mj.MjData(self.model)
        self.mj.mj_forward(self.model,data)
        flange,gripper = data.body(self.profile['flange_link']),data.body('gripper_base')
        camera = data.camera('wrist')
        flange_world = self.rigid_transform(flange.xpos,flange.xmat)
        gripper_world = self.rigid_transform(gripper.xpos,gripper.xmat)
        self.flange_from_wrist = np.linalg.solve(flange_world,gripper_world)@self.wrist_extrinsic
        for q in (self.profile['initial_q'],self.profile['rest_q'],
                  np.asarray(self.profile['rest_q'])+.7):
            data.qpos[self.joints[:self.dof]] = np.deg2rad(q)
            self.mj.mj_forward(self.model,data)
            predicted = self.rigid_transform(flange.xpos,flange.xmat)@self.flange_from_wrist
            measured = self.rigid_transform(camera.xpos,camera.xmat)
            if not np.allclose(predicted,measured,rtol=0,atol=1e-9):
                raise ValueError('腕部相机的 URDF 外参与 MuJoCo 光学坐标不一致。')

    def reset(self, q, offsets):
        self.display.reset()
        self.mj.mj_resetData(self.model,self.data)
        if self.park:
            from .park_navigation import HOME
            self.drive.stop('就绪')
            self.data.qpos[self.drive.base[:2]] = HOME
            self.drive.remaining = 0
            if self.viewer:
                self.viewer.goal = None
                self.viewer.select(False)
                self.viewer.full()
        self.data.qpos[self.joints] = q
        self.data.ctrl[:len(self.joints)] = q
        object_names = ('red', 'blue') if self.park else tuple(OBJECTS)
        for name, offset in zip(object_names, offsets):
            body = self.model.body(name).id
            joint = self.model.body_jntadr[body]
            address = self.model.jnt_qposadr[joint]
            self.data.qpos[address:address+2] += self.direction*np.asarray(offset[:2])
            self.data.qpos[address+3:address+7] = [np.cos(offset[2]/2),0,0,np.sin(offset[2]/2)]
        self.error = self.collision = None
        self.boxes = {}
        self.mj.mj_forward(self.model,self.data)
        self.sync_park_grasp()
        return self.snapshot()

    def sync_park_grasp(self, data=None):
        if not self.park:
            return
        data = self.data if data is None else data
        blue = data.body('blue')
        arm = data.body('link6')
        target_width = data.ctrl[self.dof]-data.ctrl[self.dof+1]
        if self.park_attached and target_width > .02:
            self.park_attached = False
        elif not self.park_attached and target_width < .01:
            force = np.empty(6)
            touched = [False,False]
            for i,contact in enumerate(data.contact):
                a,b = contact.geom
                if self.objects['blue'] not in (a,b):
                    continue
                for side,pad in enumerate(self.pad):
                    if pad in (a,b) and contact.efc_address >= 0:
                        self.mj.mj_contactForce(self.model,data,i,force)
                        touched[side] |= force[0] > .08
            if all(touched):
                self.park_relative = np.linalg.inv(self.rigid_transform(arm.xpos,arm.xmat))@self.rigid_transform(blue.xpos,blue.xmat)
                self.park_attached = True
        if self.park_attached:
            transform = self.rigid_transform(arm.xpos,arm.xmat)@self.park_relative
            data.qpos[self.park_blue_qpos:self.park_blue_qpos+3] = transform[:3,3]
            quat = Rotation.from_matrix(transform[:3,:3]).as_quat()
            data.qpos[self.park_blue_qpos+3:self.park_blue_qpos+7] = quat[[3,0,1,2]]
            data.qvel[self.park_blue_dof:self.park_blue_dof+6] = 0
            anchor_pos,anchor_quat = transform[:3,3],quat[[3,0,1,2]]
            self.mj.mj_forward(self.model,data)
        else:
            anchor_pos,anchor_quat = blue.xpos.copy(),blue.xquat.copy()
        self.data.mocap_pos[self.park_anchor_mocap] = anchor_pos
        self.data.mocap_quat[self.park_anchor_mocap] = anchor_quat

    def hold(self, stop_gripper=False):
        if self.drive and self.drive.task:
            self.drive.stop()
        count = len(self.joints) if stop_gripper else self.dof
        self.data.ctrl[:count] = self.data.qpos[self.joints[:count]]

    def unexpected_contact(self, *, allow_grasp=True, data=None):
        allowed = self.work_surfaces | set(self.objects.values()) | set(self.pad) | self.park_collision_geoms
        warehouse = {i for i in range(self.model.ngeom) if self.model.geom(i).name.startswith('warehouse03_')} if self.park else set()
        for contact in (self.data if data is None else data).contact:
            a,b = contact.geom
            if self.park_attached and ((a in self.park_collision_geoms and b in self.park_arm_geoms) or
                                       (b in self.park_collision_geoms and a in self.park_arm_geoms)):
                continue
            if contact.efc_address < 0 or min(a,b) < 0:
                continue
            if self.park and {self.model.geom(i).name for i in (a,b)} & {'road'} and any(
                    self.model.geom(i).name.startswith('tire_') for i in (a,b)):
                continue
            # The park XML includes rigid finger shells as well as force pads.
            # Only pad contact counts towards the two-sided grasp test.
            if self.park and allow_grasp and (a in self.objects.values() or b in self.objects.values()):
                other = b if a in self.objects.values() else a
                if self.model.geom(other).name in ('link7_collision','link8_collision'):
                    continue
            if self.park and ((a in self.objects.values() and b in warehouse) or (b in self.objects.values() and a in warehouse)):
                continue
            pad_contact = any(pad in (a,b) for pad in self.pad)
            if a not in allowed or b not in allowed or (
                pad_contact and (a in self.work_surfaces or b in self.work_surfaces or not allow_grasp)
            ):
                return ' / '.join(self.model.geom(i).name for i in (a,b))
        return None

    def recover_zero(self, q):
        if self.collision is None:
            raise ValueError('当前工位没有需要解除的碰撞暂停。')
        model,data = self.model,self.data
        saved = self.mj.MjData(model)
        self.mj.mj_copyData(saved,model,data)
        data.qpos[self.joints] = q
        data.ctrl[:len(self.joints)] = q
        dofs = [model.joint(name).dofadr[0] for name in self.joint_names]
        data.qvel[dofs] = 0
        data.qacc_warmstart[:] = 0
        data.qfrc_applied[dofs] = 0
        self.mj.mj_forward(model,data)
        if conflict := self.unexpected_contact(allow_grasp=False):
            self.mj.mj_copyData(data,model,saved)
            raise ValueError('零位仍有碰撞：'+conflict+'。请重置摆位。')
        self.error = self.collision = None
        return self.snapshot()

    def step(self, count, target, speed, force):
        if self.error:
            return self.snapshot()
        self.model.actuator_forcerange[self.dof:len(self.joints)] = [-force,force]
        max_change = STEP*speed
        target = np.array(target)
        if self.drive and self.drive.task:
            if not np.allclose(target,self.data.ctrl[:8],atol=.0001):
                self.drive.stop('机械臂指令中断导航')
            else:
                self.drive.remaining += count
                while self.drive.task and self.drive.remaining >= 10:
                    self.drive.remaining -= 10
                    self.drive.tick()
                self.mj.mj_forward(self.model,self.data)
                return self.snapshot()
        for _ in range(count):
            self.data.ctrl[:self.dof] += np.clip(target[:self.dof]-self.data.ctrl[:self.dof],-max_change,max_change)
            self.data.ctrl[self.dof:len(self.joints)] = target[self.dof:]
            self.sync_park_grasp()
            self.mj.mj_step(self.model,self.data)
            self.sync_park_grasp()
            self.display.remember_tcp(self.data)
            if collision := self.unexpected_contact():
                self.collision = collision
                self.error = '碰撞停止：'+collision
                self.hold(stop_gripper=True)
                break
        if not np.isfinite(self.data.qpos).all():
            self.error = 'MuJoCo 数值求解中止。'
        self.mj.mj_forward(self.model,self.data)
        return self.snapshot()

    def start_drive(self,op,target=None):
        if not self.park or self.drive is None:
            raise ValueError('固定路线任务仅适用于 SCOUT MINI 园区。')
        value=self.drive.start(op,target)
        return None if value is None else list(value)

    def snapshot(self):
        data = self.data
        tcp = data.site('tcp')
        measured = {}
        force = np.empty(6)
        velocity = np.empty(6)
        for name, geom in self.objects.items():
            body = data.body(name)
            forces = [0.,0.]
            for i, contact in enumerate(data.contact):
                a,b = contact.geom
                if geom in (a,b) and contact.efc_address >= 0:
                    for side,pad in enumerate(self.pad):
                        if pad in (a,b):
                            self.mj.mj_contactForce(self.model,data,i,force)
                            forces[side] += float(force[0])
            self.mj.mj_objectVelocity(self.model,data,self.mj.mjtObj.mjOBJ_BODY,body.id,velocity,0)
            measured[name] = {'xyz':body.xpos.tolist(),'quat':body.xquat[[1,2,3,0]].tolist(),
                              'forces_n':forces,'speed_m_s':float(np.linalg.norm(velocity[3:])),
                              'angular_speed_rad_s':float(np.linalg.norm(velocity[:3]))}
        return {'docked':self.drive is None or self.drive.docked(),
                'driving':bool(self.drive and self.drive.task),
                'base':self.drive.pose().tolist() if self.drive else [],
                'q':data.qpos[self.joints].tolist(),'tcp':tcp.xpos.tolist(),'objects':measured,
                'time':data.time,'error':self.error,'collision':self.collision,
                'cameras':list(self.cameras),'rgb_windows':list(self.rgb_windows)}

    def render_rgb(self,camera='overhead'):
        if self.renderer is None:
            self.renderer = self.mj.Renderer(self.model,height=FRAME_HEIGHT,width=FRAME_WIDTH)
        if self.sensor_options is None:
            self.sensor_options = self.mj.MjvOption()
            self.sensor_options.geomgroup[3] = 0
            for group in THEME_GROUPS.values():
                self.sensor_options.geomgroup[group] = 0
        self.renderer.update_scene(self.data,camera=self.cameras[camera],scene_option=self.sensor_options)
        return self.renderer.render()

    def open_rgb(self,camera):
        if camera in self.rgb_windows:
            return
        fd = os.memfd_create('piper-'+camera+'-rgb')
        buffer = process = None
        try:
            size = 8+FRAME_WIDTH*FRAME_HEIGHT*3
            os.ftruncate(fd,size)
            buffer = mmap.mmap(fd,size)
            self.publish_rgb(camera,buffer)
            process = subprocess.Popen(
                [sys.executable,'-m','backend.piper_rgb_window',str(fd),str(FRAME_WIDTH),
                 str(FRAME_HEIGHT),str(os.getpid()),camera,self.profile['name']],
                cwd=ROOT,pass_fds=(fd,),stdout=subprocess.PIPE,text=True)
            ready,_,_ = select.select([process.stdout],[],[],2)
            if not ready or process.stdout.readline().strip() != 'RGB_READY':
                raise RuntimeError('RGB 窗口未能启动，请检查本机桌面和 Python 的 Tk 支持。')
            self.rgb_windows[camera] = (process,buffer)
        except Exception:
            self.close_rgb(process,buffer)
            raise
        finally:
            os.close(fd)

    def publish_rgb(self,camera,buffer):
        color = self.render_rgb(camera).tobytes()
        self.rgb_sequence += 2
        struct.pack_into('<Q',buffer,0,self.rgb_sequence-1)
        buffer[8:] = color
        struct.pack_into('<Q',buffer,0,self.rgb_sequence)

    def refresh_rgb(self):
        for camera in tuple(self.rgb_windows):
            process,buffer = self.rgb_windows[camera]
            if process.poll() is not None:
                self.close_rgb(*self.rgb_windows.pop(camera))
            else:
                self.publish_rgb(camera,buffer)
        if self.viewer is not None:
            for camera in self.cameras:
                if camera not in self.rgb_windows:
                    self.open_rgb(camera)

    @staticmethod
    def close_rgb(process,buffer):
        if process is not None:
            if process.poll() is None:
                process.terminate()
            try:
                process.wait(timeout=2)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait()
            process.stdout.close()
        if buffer is not None:
            buffer.close()

    def configure_display(self, changes, workspace):
        self.display.apply(self.viewer, changes)
        if self.park and self.viewer and 'view' in changes:
            self.viewer.following = False
            if changes['view']=='default':
                self.viewer.full()
            else:
                self.viewer.cam.lookat[:2] = self.drive.pose()[:2]
        if workspace is not None:
            self.display.workspace = np.asarray(workspace)
        return self.display.options

    def set_overlay(self, boxes, pick_q=None):
        self.boxes = boxes
        if pick_q is not None:
            self.display.set_grasp(self.joints, pick_q, self.data)

    def update_overlay(self,scene=None):
        if scene is None:
            scene = self.viewer.user_scn
            scene.ngeom = 0
        self.display.draw(self, scene, FRAME_WIDTH/FRAME_HEIGHT)
        for detection in self.boxes.values():
            if detection.get('tilt') not in CANDIDATE_ANGLES:
                continue
            center = np.array(detection['obb']['center_m'])
            half = detection['obb']['size_m'][1]/2+.005
            for tilt in CANDIDATE_ANGLES:
                selected = tilt == detection['tilt']
                tint = np.array([0,1,.35,1] if selected else [.65,.28,1,.5],dtype=np.float32)
                rotation = Rotation.from_euler('ZY',[candidate_heading(detection),np.deg2rad(tilt)])
                a,b,c,d,e,f = center+rotation.apply([[0,-half,0],[0,-half,.05],[0,half,.05],
                                                     [0,half,0],[0,0,.05],[0,0,.085]])
                for start,end in ((a,b),(b,c),(c,d),(e,f)):
                    self.draw_segment(scene,start,end,tint,.002 if selected else .001)
        if not self.display.options['obb']:
            return
        for color, detection in self.boxes.items():
            obb = detection['obb']
            center = np.asarray(obb['center_m'])
            long = np.r_[obb['long_xy'],0.]
            short = np.r_[obb['short_xy'],0.]
            length,width,height = .5*np.asarray(obb['size_m'])
            corners = [center+i*length*long+j*width*short+[0,0,k*height]
                       for k in (-1,1) for i,j in ((-1,-1),(1,-1),(1,1),(-1,1))]
            lines = [(i,i//4*4+(i+1)%4) for i in range(8)]+[(i,i+4) for i in range(4)]
            tint = np.array([.12,.95,.82,1],dtype=np.float32)
            for i,j in lines:
                self.draw_segment(scene,corners[i],corners[j],tint)
            tip = center+[0,0,height+.008]
            angle = detection.get('grasp_heading_rad')
            if angle is not None:
                short = np.array([-np.sin(angle),np.cos(angle),0.])
            if angle is not None or obb['rectangular']:
                self.draw_segment(scene,tip-short*(width+.01),tip+short*(width+.01),
                                  np.array([1,.58,.12,1],dtype=np.float32),.0025)

    def draw_segment(self,scene,start,end,color,width=.0016):
        if scene.ngeom >= scene.maxgeom:
            return
        geom = scene.geoms[scene.ngeom]
        self.mj.mjv_initGeom(geom,self.mj.mjtGeom.mjGEOM_CAPSULE,
                             np.zeros(3),np.zeros(3),np.eye(3).ravel(),color)
        self.mj.mjv_connector(geom,self.mj.mjtGeom.mjGEOM_CAPSULE,width,
                              np.asarray(start),np.asarray(end))
        geom.category = self.mj.mjtCatBit.mjCAT_DECOR
        geom.objtype = self.mj.mjtObj.mjOBJ_UNKNOWN
        geom.objid = -1
        geom.segid = -1
        geom.emission = .65
        geom.transparent = 0
        scene.ngeom += 1

    def frame(self,camera='overhead'):
        color = self.render_rgb(camera)
        self.renderer.enable_depth_rendering()
        try:
            depth = self.renderer.render()
        finally:
            self.renderer.disable_depth_rendering()
        focal = FRAME_HEIGHT/(2*np.tan(np.deg2rad(self.model.cam_fovy[self.cameras[camera]])/2))
        cam = self.data.camera(camera)
        camera_world = self.rigid_transform(cam.xpos,cam.xmat)
        if camera == 'wrist':
            flange = self.data.body(self.profile['flange_link'])
            camera_world = self.rigid_transform(flange.xpos,flange.xmat)@self.flange_from_wrist
        def encode(array):
            return base64.b64encode(zlib.compress(array.tobytes(),1)).decode('ascii')
        return {'rgb':encode(color),'depth':encode(depth),
                'intrinsic':[focal,focal,FRAME_WIDTH/2,FRAME_HEIGHT/2],
                'pose':np.r_[camera_world[:3,3],camera_world[:3,:3].ravel()].tolist(),
                'time':self.data.time}

    def close(self):
        for process,buffer in self.rgb_windows.values():
            self.close_rgb(process,buffer)
        self.rgb_windows.clear()
        if self.renderer is not None:
            self.renderer.close()
        if self.viewer is not None:
            self.viewer.close()
            # Passive close signals the render loop. Wait for its GLX cleanup before glfw.terminate.
            for thread in self.viewer_threads:
                thread.join(timeout=1)


def main():
    # Keep messages isolated from native diagnostics on stdout.
    output = os.fdopen(os.dup(1),'w',encoding='utf-8',buffering=1)
    os.dup2(2,1)
    world = None

    def respond(value=None, error=None):
        print(json.dumps({'value':value,'error':error},allow_nan=False),file=output,flush=True)

    try:
        params = json.loads(sys.stdin.readline())
        if params['viewer']:
            if not (os.getenv('DISPLAY') or os.getenv('WAYLAND_DISPLAY')):
                raise RuntimeError('请在本机图形桌面的终端运行 ./start.sh，再打开 MuJoCo 原生窗口。')
            try:
                import tkinter
            except ImportError as error:
                raise RuntimeError('RGB 窗口需要 Python Tk。Ubuntu 可安装 python3-tk，再重启服务。') from error
        # Use compatible window and offscreen contexts in the visible process.
        os.environ['MUJOCO_GL'] = 'glfw' if params['viewer'] and params.get('scene')!='park' else 'egl'
        import mujoco
        if mujoco.__version__ != '3.10.0':
            raise ValueError(f'需要 MuJoCo 3.10.0，当前是 {mujoco.__version__}')
        world = NativeWorkcell(mujoco,params)
        respond(world.snapshot())
        last_visual = last_rgb = 0.
        while world.viewer is None or world.viewer.is_running():
            now = time.monotonic()
            if world.viewer is not None and now-last_visual >= 1/30:
                with world.viewer.lock():
                    world.constrain_observer(world.viewer.cam)
                    if not world.park:
                        world.update_overlay()
                world.viewer.sync(state_only=True)
                last_visual = now
            if world.viewer is not None and now-last_rgb >= .125:
                try:
                    with world.viewer.lock() if world.viewer else nullcontext():
                        world.refresh_rgb()
                except RuntimeError as error:
                    print(f'RGB 窗口停止：{error}',file=sys.stderr)
                    for process,buffer in world.rgb_windows.values():
                        world.close_rgb(process,buffer)
                    world.rgb_windows.clear()
                last_rgb = now
            ready, _, _ = select.select([sys.stdin],[],[],.03)
            if not ready:
                continue
            line = sys.stdin.readline()
            if not line:
                break
            try:
                command, args = json.loads(line)
                if command == 'close':
                    respond()
                    break
                with world.viewer.lock() if world.viewer else nullcontext():
                    method = {'reset':world.reset,'step':world.step,'hold':world.hold,'frame':world.frame,'start_drive':world.start_drive,
                              'overlay':world.set_overlay,'display':world.configure_display,
                              'recover_zero':world.recover_zero}[command]
                    respond(method(*args))
            except Exception as error:
                respond(error=str(error))
    except Exception as error:
        respond(error=str(error))
        return 1
    finally:
        if world is not None:
            world.close()
    return 0


if __name__ == '__main__':
    sys.exit(main())
