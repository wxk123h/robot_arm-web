"""Derive both parcel stations from the packaged arm MJCF. No hardware imports."""
import json
import hashlib
import tempfile
import math
from pathlib import Path
import xml.etree.ElementTree as ET
import mujoco as mj
from .web_visuals import export_visuals

ROOT = Path(__file__).resolve().parents[1] / 'frontend/web-assets'


def vec(*values):
    return ' '.join(f'{x:.7g}' for x in values)


def pouch(asset):
    # Rounded filled envelope with a wrinkled, pinched perimeter.
    points, faces = [], []
    n = 40
    for j in range(13):
        z = (j-6)/6
        for i in range(n):
            a = math.tau*i/n
            r = (1-.999*z**4)**.25*(1+.018*math.sin(9*a+j))
            def edge(u):
                return math.copysign(abs(u)**.45,u)*r
            points.extend((.044*edge(math.cos(a)),.022*edge(math.sin(a)),
                           .017*z+.0007*math.sin(12*a+j)*r))
            if j:
                b = (j-1)*n+i
                c = (j-1)*n+(i+1)%n
                faces.extend((b,c,b+n,c,c+n,b+n))
    for i in range(1,n-1):
        faces.extend((0,i+1,i,12*n,12*n+i,12*n+i+1))
    ET.SubElement(asset,'mesh',name='pouch',vertex=vec(*points),face=vec(*faces))


def export(robot):
    out = ROOT if robot=='piper' else ROOT/robot
    p = json.loads((out/'manifest.json').read_text())
    a = ET.parse(out/'desk.xml')
    if robot == 'piper':
        from .piper_native import add_web_visuals
        with tempfile.TemporaryDirectory() as tmp:
            add_web_visuals(a, Path(tmp), p['config']['robot'])
            for asset in a.findall('asset/*[@file]'):
                source = Path(asset.get('file'))
                if not source.is_absolute():
                    continue
                data = source.read_bytes()
                digest = hashlib.sha256(data).hexdigest()
                filename = digest+source.suffix
                (out/filename).write_bytes(data)
                asset.set('file',filename)
                p['assets'][filename] = digest
    w = a.find('worldbody')
    sign = -1 if robot=='nero' else 1
    offset = p['benchX']
    def pos(x,y,z):
        return vec(offset+sign*x,sign*y,z)
    for g in list(w):
        name = g.get('name','')
        if name in ('red','yellow','blue','desk','overhead_camera','lab_walls','studio_walls') or name.startswith(('tray_', 'camera_', 'overhead_', 'worktop_standoff', 'lab_')):
            w.remove(g)
    pouch(a.find('asset'))
    steel, navy, orange = '.55 .63 .68 1','.09 .17 .24 1','.98 .48 .07 1'
    def box(x,y,z,u,v,h,color=steel,solid=False,name=None):
        g = ET.SubElement(w,'geom',type='box',pos=pos(x,y,z),size=vec(u,v,h),rgba=color,
                          contype='2' if solid else '0',conaffinity='13' if solid else '0',group='0')
        if name:
            g.set('name',name)
        return g
    x = .395
    ET.SubElement(w,'camera',name='survey',pos=pos(.27,0,1.12),xyaxes=vec(0,sign,0,-sign,0,0),fovy='66')
    for s in (-1,1):
        box(x+s*.084,0,.028,.009,.535,.028,steel,True)
        box(x+s*.094,0,.033,.002,.535,.004,orange)
        box(x,.525*s,.031,.075,.025,.025,navy)
        for t in (-1,1):
            box(x+s*.084,t*.34,-.04,.013,.014,.042)
        box(.52,.354*s,.543,.012,.012,.625,steel,True)
        box(.52,.354*s,-.075,.035,.035,.006,navy)
        y = s*.18
        color = '.94 .95 .96 1' if s<0 else '.095 .115 .13 1'
        box(.218,y,.019,.086,.092,.008,navy,True)
        for t in (-1,1):
            box(.218+t*.083,y,.052,.003,.092,.034,color,True)
            box(.218,y+t*.089,.052,.081,.003,.034,color,True)
            box(.218+t*.083,y,.086,.006,.094,.004,orange)
        # Industrial shelving and unmarked return totes.
        for row in range(4):
            z = -.64+row*.4
            box(-1.25,s*.6,z,.26,.57,.025,orange)
            for col in range(3):
                box(-1.23,s*(.22+col*.38),z+.15,.18,.15,.12,navy if col==1 else steel)
                box(-1.04,s*(.22+col*.38),z+.18,.012,.06,.018,navy)
        for t in (-1,1):
            box(-.99,s*(.6+t*.56),.06,.023,.023,.9,navy)
        box(.22,s*.73,-.841,.98,.023,.001,orange)
    box(.52,0,1.165,.014,.37,.014)
    box(.395,0,1.165,.125,.012,.009)
    box(.27,0,1.145,.025,.047,.017,navy)
    box(.27,0,1.126,.018,.036,.003,steel)

    belt = ET.SubElement(w,'body',name='belt',pos=pos(x,0,.05))
    ET.SubElement(belt,'joint',name='travel',type='slide',axis=vec(0,sign,0))
    ET.SubElement(belt,'geom',name='rubber',type='box',size='.075 .51 .012',mass='100',
                  rgba='.06 .43 .52 1',contype='2',conaffinity='13',friction='1 .005 .001')
    # A repeating row of registration marks makes speed and direction visible.
    marks = ET.SubElement(w,'body',name='belt_marks',mocap='true',pos=pos(x,0,.0622))
    for j in range(11):
        for side in (-1,1):
            ET.SubElement(marks,'geom',type='box',pos=vec(.069*side,(j-5)*.086,0),
                          size='.002 .011 .0001',rgba='.53 .84 .85 1',contype='0',conaffinity='0')
    for i in range(10):
        body = ET.SubElement(w,'body',name=f'bag{i}',pos=pos(.1*i,0,-2))
        ET.SubElement(body,'freejoint')
        color = '.96 .96 .96 1' if i%2==0 else '.065 .073 .084 1'
        ET.SubElement(body,'geom',name=f'core{i}',type='box',size='.041 .021 .016',mass='.06',
                      rgba='0 0 0 0',group='5',contype='4',conaffinity='31',friction='1.35 .009 .001',
                      solref='.004 1',solimp='.985 .995 .001')
        for attrs in [dict(type='mesh',mesh='pouch')]+[dict(type='box',size='.005 .022 .0006',pos=vec(s*.045,0,0)) for s in (-1,1)]:
            ET.SubElement(body,'geom',**attrs,mass='0',rgba=color,contype='0',conaffinity='0')
    # Park unused bodies on a hidden shelf, outside the camera and workspace.
    box(.45,0,-2.026,.7,.12,.01,'0 0 0 0',True)
    path = out/'parcel.xml'
    a.write(path)
    m = mj.MjModel.from_xml_path(str(path))
    d = mj.MjData(m)
    mj.mj_forward(m,d)
    p['pads'] = [m.geom(side+'_pad').id for side in ('left','right')]
    p['fingers'] = [m.geom(link+'_collision').id for link in ('link7','link8')] if robot=='piper' else []
    p.update(xml=path.name,visuals=export_visuals(out,m,d,a,set(),include_arm=True),
             camera=m.camera('survey').id,cores=[m.geom(f'core{i}').id for i in range(10)],
             belt=m.joint('travel').qposadr.item(),objects=[m.joint(m.body(f'bag{i}').jntadr.item()).qposadr.item() for i in range(10)])
    (out/'parcel.json').write_text(json.dumps({k:p[k] for k in ('config','q','addresses','base','version','assets','xml','visuals','camera','cores','objects','belt','pads','fingers','tcp','benchX')}))


if __name__ == '__main__':
    for robot in ('piper','piper_x','nero'):
        export(robot)
