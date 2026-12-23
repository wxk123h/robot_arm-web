"""Convert packaged arm meshes without importing the live workcell."""
import json
import shutil
import struct
import subprocess
import xml.etree.ElementTree as ET

import numpy as np

from .config import ROOT
from .piper_platform import write_rgb_png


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
