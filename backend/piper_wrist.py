"""Import the fixed D435 and bracket subtree without changing the arm servo model."""
from copy import deepcopy
import os
from pathlib import Path
import xml.etree.ElementTree as ET

import numpy as np
from scipy.spatial.transform import Rotation


WRIST_FOVY = 57.
# MuJoCo camera: right/up/back. The URDF camera link is forward/left/up.
LINK_FROM_CAMERA = np.array([[0.,0.,-1.],[-1.,0.,0.],[0.,1.,0.]])
WRIST_JOINTS = ('camera_stand_joint','d435_camera_joint','camera_joint','camera_link_joint')


def asset_urdf(robot_id='piper'):
    if robot_id=='nero':
        default = (Path.home()/'isaacsim'/'piper_isaac_sim_urdf_usd'/'USD'/'agx_arm_sim'
                   /'agx_arm_description'/'urdf'/'nero_gripper_d435.urdf')
        return Path(os.getenv('NERO_D435_URDF',default)).expanduser()
    default = Path.home()/'文档'/'ChatGPT'/'vln_vla'/'assets'/'piper_d435'/'source'/'piper_d435_local.urdf'
    return Path(os.getenv('PIPER_D435_URDF',default)).expanduser()


def urdf_mesh_path(source, filename):
    if filename.startswith('package://'):
        package, relative = filename.removeprefix('package://').split('/',1)
        for folder in source.resolve().parents:
            candidate = folder/package/relative
            if candidate.is_file():
                return candidate.resolve()
        raise FileNotFoundError(f'Missing camera mesh referenced by {source.name}: {filename}')
    return (source.parent/filename).resolve()


def transform(origin):
    matrix = np.eye(4)
    if origin is not None:
        matrix[:3,3] = np.fromstring(origin.get('xyz','0 0 0'),sep=' ')
        matrix[:3,:3] = Rotation.from_euler('xyz',np.fromstring(origin.get('rpy','0 0 0'),sep=' ')).as_matrix()
    return matrix


def pose_attrs(matrix):
    q = Rotation.from_matrix(matrix[:3,:3]).as_quat()
    return {'pos':' '.join(map(str,matrix[:3,3])), 'quat':' '.join(map(str,q[[3,0,1,2]]))}


def collada_to_obj(source, output):
    """Convert the Z-up triangulated CAD used by the two local URDF links."""
    root = ET.parse(source).getroot()
    for node in root.iter():
        node.tag = node.tag.split('}')[-1]
    asset = root.find('asset')
    if asset.findtext('up_axis','Z_UP') != 'Z_UP':
        raise ValueError(f'D435 mesh lacks the expected Z-up convention: {source.name}')
    unit = float(asset.find('unit').get('meter','1'))
    geometries = {node.get('id'):node.find('mesh') for node in root.findall('./library_geometries/geometry')}

    def export(node, parent, file, offset):
        matrix = parent.copy()
        if node.find('matrix') is not None:
            matrix = matrix@np.fromstring(node.findtext('matrix'),sep=' ').reshape(4,4)
        for instance in node.findall('instance_geometry'):
            mesh = geometries[instance.get('url')[1:]]
            sources = {v.get('id'):v for v in mesh.findall('source')}
            vertices = {v.get('id'):v.find("input[@semantic='POSITION']").get('source')[1:]
                        for v in mesh.findall('vertices')}
            for triangles in mesh.findall('triangles'):
                inputs = triangles.findall('input')
                position = next(item for item in inputs if item.get('semantic')=='VERTEX')
                source_node = sources[vertices[position.get('source')[1:]]]
                points = np.fromstring(source_node.findtext('float_array'),sep=' ').reshape(-1,3)
                stride = 1+max(int(item.get('offset','0')) for item in inputs)
                faces = np.fromstring(triangles.findtext('p'),sep=' ',dtype=int).reshape(-1,stride)
                faces = faces[:,int(position.get('offset','0'))].reshape(-1,3)
                world = (points@matrix[:3,:3].T+matrix[:3,3])*unit
                np.savetxt(file,world,fmt='v %.8g %.8g %.8g')
                np.savetxt(file,faces+1+offset,fmt='f %d %d %d')
                offset += len(world)
        for child in node.findall('node'):
            offset = export(child,matrix,file,offset)
        return offset

    with output.open('w',encoding='ascii') as file:
        offset = 0
        for node in root.findall('./library_visual_scenes/visual_scene/node'):
            offset = export(node,np.eye(4),file,offset)
        if not offset:
            raise ValueError(f'D435 mesh contains no usable triangles: {source.name}')


def attach_wrist(model,workspace,profile):
    source = asset_urdf(profile['id'])
    if not source.is_file():
        return None
    root = ET.parse(source).getroot()
    parent = model.find(".//body[@name='gripper_base']")
    sensor_from_gripper = np.eye(4)
    for name in WRIST_JOINTS:
        joint = root.find(f"joint[@name='{name}']")
        if joint is None or joint.get('type') != 'fixed' or joint.find('parent').get('link') != parent.get('name'):
            raise ValueError(f'Unexpected fixed camera joint {name} in {source.name}')
        link = joint.find('child').get('link')
        offset = transform(joint.find('origin'))
        sensor_from_gripper = sensor_from_gripper@offset
        parent = ET.SubElement(parent,'body',name=link,**pose_attrs(offset))
        visual = root.find(f"link[@name='{link}']/visual")
        if visual is None:
            continue
        mesh = urdf_mesh_path(source,visual.find('geometry/mesh').get('filename'))
        obj = workspace/(link+'.obj')
        collada_to_obj(mesh,obj)
        ET.SubElement(model.find('asset'),'mesh',name=link,file=str(obj))
        ET.SubElement(parent,'geom',name=link+'_visual',type='mesh',mesh=link,
                      rgba='.18 .20 .24 1' if link=='camera_stand_link' else '.22 .25 .28 1',
                      contype='0',conaffinity='0',mass='0',**pose_attrs(transform(visual.find('origin'))))
    camera_in_link = np.eye(4)
    camera_in_link[:3,:3] = LINK_FROM_CAMERA
    ET.SubElement(parent,'camera',name='wrist',fovy=str(WRIST_FOVY),**pose_attrs(camera_in_link))
    bounding = root.find("link[@name='camera_link']/collision")
    half_size = .5*np.fromstring(bounding.find('geometry/box').get('size'),sep=' ')
    ET.SubElement(parent,'geom',name='wrist_camera_collision',type='box',
                  size=' '.join(map(str,half_size)),rgba='0 0 0 0',mass='0',
                  contype='1',conaffinity='15',**pose_attrs(transform(bounding.find('origin'))))
    exclusions = model.find('contact')
    near = set(profile['link_names'][-2:]) | {'gripper_base','flange_link','gripper_flange',
                                           'link7','link8','gripper_link1','gripper_link2'}
    for link in sorted(near):
        if model.find(f".//body[@name='{link}']") is not None:
            ET.SubElement(exclusions,'exclude',body1=link,body2='camera_link')
    return sensor_from_gripper@camera_in_link


def attach_overhead_housing(model):
    """Mount the same housing geometry around the fixed overhead optical frame."""
    overhead = model.find(".//body[@name='overhead_camera']")
    wrist = model.find(".//body[@name='camera_link']")
    if wrist is None:
        # Keep the fixed camera usable on a host without the optional D435 CAD.
        ET.SubElement(overhead,'geom',name='overhead_d435_housing',type='box',
                      pos='.0175 0 .0125',size='.045 .0125 .0125',
                      rgba='.22 .25 .28 1',contype='1',conaffinity='15')
        return
    optical_to_link = np.eye(4)
    optical_to_link[:3,:3] = LINK_FROM_CAMERA.T
    housing = ET.SubElement(overhead,'body',name='overhead_d435',**pose_attrs(optical_to_link))
    for original in wrist.findall('geom'):
        geom = deepcopy(original)
        geom.set('name', 'overhead_d435_collision'
                 if original.get('name') == 'wrist_camera_collision' else 'overhead_d435_visual')
        housing.append(geom)
