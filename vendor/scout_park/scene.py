import xml.etree.ElementTree as ET
from pathlib import Path
import tempfile
import numpy as np
import mujoco as mj
from scipy.spatial.transform import Rotation
from backend.piper_native import load_arm, add_web_visuals, attach_wrist
from backend.piper_vision import scene_xml, coordinates as xyz, quaternion

E = ET.SubElement
# World origin is the nominal arm base at station A.
ROOF = .166
GROUND = -(.100498 + .080 + ROOF)
MOUNT = .045
HOME = (-5., 0.)
DOCK = (-MOUNT, 0.)
# x, y, half length, half width
BLOCKS = [(-2.75, .12, .48, .51), (-5.85, 2.35, .56, .37), (-1.4,-2.48,.61,.32)]
DARK = '.13 .18 .22 1'
WHITE = '.85 .88 .89 1'
GOLD = '.98 .60 .08 1'
TEAL = '.06 .49 .50 1'
WORKPIECE_NAMES = ('red', 'blue')
WAREHOUSE03 = (3.0, -3.40)

def box(parent,pos,size,color,name=None,solid=False):
    g=E(parent,'geom',type='box',size=xyz(size),pos=xyz(pos),rgba=color,
        contype='1' if solid else '0',conaffinity='15' if solid else '0')
    if name:
        g.set('name',name)
    return g

def meshes(asset,path,work,prefix=''):
    # The two upstream Collada files use identity nodes, Z up and metre units.
    root=ET.parse(path)
    groups={}
    for g in root.findall('.//{*}geometry'):
        rgb=root.find(f".//{{*}}effect[@id='effect_{g.get('name')}']//{{*}}diffuse/{{*}}color")
        color=np.fromstring(rgb.text,sep=' ')[:3] if rgb is not None else np.ones(3)*.5
        vertices=np.fromstring(g.find('.//{*}float_array').text,sep=' ').reshape(-1,3)
        for tri in g.findall('.//{*}triangles'):
            indices=np.fromstring(tri.find('{*}p').text,sep=' ',dtype=int)[::len(tri.findall('{*}input'))]
            groups.setdefault(tuple(color.round(2)),[]).append(vertices[indices].reshape(-1,3,3))
    for i,(color,parts) in enumerate(groups.items()):
        name=prefix+path.stem+str(i)
        faces=np.vstack(parts)
        records=np.zeros(len(faces),dtype=[('normal','<f4',3),('points','<f4',(3,3)),('attr','<u2')])
        records['points']=faces
        target=work/(name+'.stl')
        target.write_bytes(bytes(80)+len(faces).to_bytes(4,'little')+records.tobytes())
        E(asset,'mesh',name=name,file=str(target),inertia='shell')
        yield dict(type='mesh',mesh=name,rgba=xyz([*np.clip(color,.095,.91),1]),contype='0',conaffinity='0')

def vehicle(root,work):
    urdf=ET.parse('scout/scout_mini.urdf')
    world=root.find('worldbody')
    arm=world.find('body')
    assert arm.get('name') in ('world','base_link')
    world.remove(arm)
    chassis=E(world,'body',name='scout',pos=xyz([0,0,-ROOF]))
    for name,axis in zip(('x','y','z','yaw'),('1 0 0','0 1 0','0 0 1','0 0 1')):
        E(chassis,'joint',name=name,type='hinge' if name=='yaw' else 'slide',axis=axis)
    def inertia(node,link):
        spec=urdf.find(f"link[@name='{link}']/inertial")
        E(node,'inertial',mass=spec.find('mass').get('value'),pos='0 0 0',
          diaginertia=' '.join(spec.find('inertia').get(k) for k in ('ixx','iyy','izz')))
    inertia(chassis,'inertial_link')
    def visual(link):
        v=urdf.find(f"link[@name='{link}']/visual")
        path=Path('scout/meshes')/Path(v.find('geometry/mesh').get('filename')).name
        rot=Rotation.from_euler('xyz',np.fromstring(v.find('origin').get('rpy'),sep=' '))
        return [dict(part,quat=quaternion(rot.as_matrix())) for part in meshes(root.find('asset'),path,work)]
    for part in visual('base_link'):
        E(chassis,'geom',**part)
    box(chassis,(0,0,0),(.28,.17,.071),'0 0 0 0','bumper',True)
    # Tapered adapter from the side view. +X is the nose.
    vertices=[v for z,a,b in ((.069,.203,.143),(.162,.144,.112))
              for x in (-a,a) for y in (-b,b) for v in (x,y,z)]
    E(root.find('asset'),'mesh',name='adapter',vertex=xyz(vertices))
    E(chassis,'geom',type='mesh',name='adapter',mesh='adapter',rgba=WHITE,
      contype='1',conaffinity='15',mass='2')
    box(chassis,(0,0,.164),(.147,.116,.002),WHITE)
    for sign in (-1,1):
        box(chassis,(0,sign*.142,.079),(.202,.004,.007),DARK)
        for i in range(4):
            box(chassis,(.102,sign*(.136-.004*i),.095+.012*i),(.038,.003,.003),DARK)
        box(chassis,(-.04,sign*.129,.117),(.078,.003,.024),DARK).set('euler',f'{sign*.32} 0 0')
        for x in (-.09,-.04,.115):
            box(chassis,(x,sign*.085,.166),(.014,.009,.001),DARK)
    def decal(parent,name,image,center,right,up):
        # Explicit UVs keep the screen readable from behind the vehicle.
        verts=[np.array(center)+i*np.array(right)+j*np.array(up)
               for i,j in ((-1,-1),(1,-1),(1,1),(-1,1))]
        asset=root.find('asset')
        E(asset,'texture',type='2d',name=name,file=str(Path(image).resolve()))
        E(asset,'material',name=name,texture=name,emission='.25',specular='0')
        E(asset,'mesh',name=name,vertex=xyz(np.ravel(verts)),face='0 1 2 0 2 3',
          texcoord='0 1 1 1 1 0 0 0',inertia='shell')
        E(parent,'geom',type='mesh',mesh=name,material=name,mass='0',
          contype='0',conaffinity='0')
    for side in (-1,1):
        decal(chassis,'badge'+str(side),'badge.png',(-.04,side*.133,.117),
              (-side*.076,0,0),(0,-side*.007,.021))
    panel=E(chassis,'body',name='console',pos='-.208 0 .143',euler='0 .52 0')
    box(panel,(0,0,0),(.008,.133,.078),DARK)
    decal(panel,'screen','console.png',(-.009,0,0),(0,-.125,0),(0,0,.071))
    for z,r,h,c in ((.078,.047,.009,DARK),(.095,.042,.009,WHITE),(.111,.037,.009,DARK)):
        E(chassis,'geom',type='cylinder',size=xyz([r,h]),pos=xyz([.232,0,z]),
          rgba=c,contype='0',conaffinity='0')
    E(chassis,'geom',type='ellipsoid',size='.032 .032 .023',pos='.232 0 .119',
      rgba='.035 .34 .78 1',contype='0',conaffinity='0')
    arm.set('pos',xyz([MOUNT,0,ROOF]))
    chassis.append(arm)
    parts=visual('front_left_wheel_link')
    for j in urdf.findall("joint[@type='continuous']"):
        name=j.get('name')
        pos=np.fromstring(j.find('origin').get('xyz'),sep=' ')
        # Equalize the 1 mm left-right height mismatch on level ground.
        pos[2]=-.100498
        side=np.sign(pos[1])
        b=E(chassis,'body',name=name,pos=xyz(pos),euler=xyz([-side*np.pi/2,0,0]))
        inertia(b,j.find('child').get('link'))
        E(b,'joint',name=name,axis=j.find('axis').get('xyz'))
        for part in parts:
            E(b,'geom',**part)
        E(b,'geom',name='tire_'+name,type='sphere',size='.08',rgba='0 0 0 0',
          friction='.36 .001 .0001',priority='2',condim='3',solref='.005 1')
        E(root.find('actuator'),'velocity',joint=name,kv='28',forcerange='-18 18')

def replace_workpieces(root, work):
    """Add a standalone tire and the white miniature chassis on its black stand."""
    world = root.find('worldbody')
    for name in ('red', 'blue', 'yellow'):
        body = world.find(f"body[@name='{name}']")
        if body is not None:
            world.remove(body)
    def add_wheel():
        # Desk top is z=.062 m. The free wheel's collision cylinder has a
        # 14 mm half-height, so this leaves it resting directly on the desk.
        name='red';body=E(world,'body',name=name,pos=xyz([.36,-.02,.076]))
        E(body,'freejoint')
        # Explicit inertia excludes decorative meshes from the payload mass.
        E(body,'inertial',pos='0 0 0',mass='.032',diaginertia='.00000792 .00000792 .000011664')
        for part in meshes(root.find('asset'),Path('scout/meshes/wheel.dae'),work,'workpiece_red_'):
            mesh=root.find(f"asset/mesh[@name='{part['mesh']}']")
            if mesh is not None:mesh.set('scale','.38 .38 .38')
            part.update(name=f"park_part_{name}_{part['mesh']}",rgba='.018 .020 .023 1',contype='0',conaffinity='0')
            E(body,'geom',**part)
        E(body,'geom',name='red',type='cylinder',size='.027 .014',
          rgba='0 0 0 0',mass='.032',friction='4 .03 .002',contype='4',conaffinity='15')
    def beam(body,name,pos,size,*,collision=False):
        E(body,'geom',name=name,type='box',pos=xyz(pos),size=xyz(size),
          rgba='0 0 0 0' if collision else '.018 .020 .023 1',mass='.040' if collision else '0',
          friction='4 .03 .002' if collision else '.8 .01 .001',
          contype='4' if collision else '0',conaffinity='15' if collision else '0')
    add_wheel()
    # The chassis visual is converted from the LIMO mesh used by demo.sh 01.
    # White chassis on a black stand, with two mounted tires and a centre grasp post.
    stand_x,stand_y=.15,.14
    box(world,(stand_x,stand_y,.073),(.18,.12,.011),DARK,'chassis_stand',True)
    body=E(world,'body',name='blue',pos=xyz([stand_x,stand_y,.150]));E(body,'freejoint')
    E(body,'inertial',pos='0 0 0',mass='.032',diaginertia='.00010 .00011 .00016')
    box(body,(0,0,.018),(.085,.060,.006),WHITE)
    box(body,(.078,0,.006),(.012,.074,.010),WHITE)
    box(body,(-.078,0,.006),(.012,.074,.010),WHITE)
    for side in (-1,1):
        for x in (-.060,.060):
            E(body,'geom',name=f'blue_tire_{side}_{x}',type='cylinder',
              pos=xyz([x,side*.073,-.027]),euler='1.5707963267948966 0 0',size='.039 .015',
              rgba='.025 .030 .035 1',contype='0',conaffinity='0')
            E(body,'geom',name=f'blue_wheel_hub_{side}_{x}',type='cylinder',
              pos=xyz([x,side*.089,-.027]),euler='1.5707963267948966 0 0',size='.018 .003',
              rgba='.38 .42 .44 1',contype='0',conaffinity='0')
    beam(body,'blue_body',(0,0,-.052),(.080,.054,.010),collision=True)
    E(body,'geom',name='blue',type='box',pos='0 0 .052',size=xyz([.014,.014,.034]),
      rgba='0 0 0 0',mass='.060',friction='100 .2 .01',contype='4',conaffinity='15')
    E(body,'geom',name='blue_grasp_post',type='box',pos='0 0 .052',size=xyz([.014,.014,.034]),
      rgba='.035 .045 .052 1',contype='0',conaffinity='0')
    E(world,'body',name='park_grasp_anchor',pos='.15 .14 .150',mocap='true')
    equality=ET.SubElement(root,'equality')
    E(equality,'weld',name='park_blue_grasp',body1='park_grasp_anchor',body2='blue',
      relpose='0 0 0 1 0 0 0')


def park(w):
    desk=w.find("geom[@name='desk']")
    desk.set('pos','0.334 -0.05 0.046');desk.set('size','0.30 0.35 0.016')
    for geom in w.findall('geom'):
        if not geom.get('name','').startswith('tray_'):
            continue
        pos=np.fromstring(geom.get('pos'),sep=' ');pos[0]+=.10;geom.set('pos',xyz(pos))
    E(w,'geom',type='plane',name='road',pos=xyz([0,0,GROUND]),size='15 15 .1',rgba='.30 .35 .39 1')
    def block(x,y,z,a,b,h,c,*args):
        return box(w,(x,y,GROUND+z),(a,b,h),c,*args)
    # Cantilever the near edge so the front tires clear both legs.
    half_leg=(.030-GROUND)/2
    for x in (.365,.50):
        for y in (-.16,.16):
            block(x,y,half_leg,.017,.017,half_leg,DARK,'leg'+str(x)+str(y),True)
    box(w,(.52,0,.032),(.025,.22,.014),DARK)
    for y in (-.205,.205):
        box(w,(.52,y,.36),(.009,.009,.32),DARK)
        box(w,(.415,y,.68),(.11,.009,.009),DARK)
    box(w,(.31,0,.68),(.01,.21,.01),DARK)
    box(w,(.31,0,.75),(.016,.115,.065),TEAL)
    for sign in (-1,1):
        box(w,(.31,sign*.025,.75),(.018,.007,.048),WHITE).set('euler',f'{sign*.38} 0 0')
    box(w,(.31,0,.74),(.018,.024,.006),WHITE)
    box(w,(.31,0,.66),(.045,.026,.019),WHITE)
    for i,(x,y,a,b) in enumerate(BLOCKS):
        block(x,y,.44,a,b,.44,['.72 .30 .12 1',TEAL,DARK][i],f'cargo{i}',True)
        for t in np.linspace(-a+.04,a-.04,10):
            block(x+t,y,.44,.013,b+.01,.43,'.51 .25 .16 1' if i==0 else DARK)
        for z in (.05,.84):
            block(x,y,z,a+.01,b+.02,.032,DARK)
    # Painted bay markings and numbered loading doors.
    for x in np.arange(-6.7,2.8,.25):
        block(x,2.74,.002,.038,.15,.002,GOLD).set('euler','0 0 .53')
    for x in (-4.7,-3.6,-2.5,-1.4,-.3):
        for side in (-1,1):
            block(x,-1.23+side*.09,.002,.135,.026,.002,WHITE).set('euler',f'0 0 {-.72*side}')
    for side in (-1,1):
        y=side*4.8
        for x in (-7,-2,3):
            if x == 3 and side == -1:
                block(x-1.82,y,1.7,.65,1.45,1.7,'.68 .73 .75 1','hall03_left',True)
                block(x+1.82,y,1.7,.65,1.45,1.7,'.68 .73 .75 1','hall03_right',True)
            else:
                block(x,y,1.7,2.47,1.45,1.7,'.68 .73 .75 1',f'hall{x}_{side}',True)
            block(x,y,3.38,2.51,1.54,.12,TEAL)
            for t in np.linspace(-2.3,2.3,15):
                block(x+t,y-side*1.46,2.62,.14,.025,.28,'.15 .28 .36 1')
            if not (x == 3 and side == -1):
                block(x,y-side*1.47,1.03,1.18,.03,1.03,DARK)
                for z in np.arange(.1,2,.115):
                    block(x,y-side*1.51,z,1.1,.02,.05,'.47 .55 .59 1')
            else:
                block(x,y-side*1.51,2.1,1.17,.08,.14,DARK)
                block(x,-6.18,1.7,1.17,.07,1.7,'.44 .49 .52 1','warehouse03_rear_wall',True)
            block(x,y-side*1.53,2.16,1.33,.19,.035,TEAL)
            block(x,y-side*1.58,2.65,.36,.065,.31,DARK)
            for dx,dz,a,h in [(0,.19,.12,.022),(0,-.19,.12,.022),(-.1,0,.022,.18),(.1,0,.022,.18)]:
                block(x-.15+dx,y-side*1.65,2.65+dz,a,.01,h,WHITE)
            for segment in {-7:'bc',-2:'abged',3:'abgcd'}[x]:
                dx,dz={'a':(0,.19),'b':(.1,.095),'c':(.1,-.095),'d':(0,-.19),'e':(-.1,-.095),'g':(0,0)}[segment]
                block(x+.15+dx,y-side*1.65,2.65+dz,.022 if dx else .12,.01,.096 if dx else .022,GOLD)
            for t in (-1.28,1.28):
                block(x+t,y-side*1.65,.33,.048,.048,.33,GOLD)
            if x == 3 and side == -1:
                # Warehouse 03 stays open and contains one fixed receiving box.
                box(w,(3.0,-3.88,.014),(.31,.20,.010),DARK,'warehouse03_box',True)
                # Keep the wheel and chassis in separate marked receiving areas.
                box(w,(2.78,-3.88,.026),(.12,.15,.003),'.12 .16 .19 1','warehouse03_wheel_pad')
                box(w,(3.00,-3.88,.026),(.10,.15,.003),'.16 .22 .25 1','warehouse03_chassis_pad')
                box(w,(3.0,-4.10,-.165),(.26,.045,.179),DARK,'warehouse03_plinth',True)
                box(w,(2.695,-3.88,.074),(.015,.20,.060),DARK,'warehouse03_side_left',True)
                box(w,(3.305,-3.88,.074),(.015,.20,.060),DARK,'warehouse03_side_right',True)
                box(w,(3.0,-3.665,.074),(.31,.015,.060),DARK,'warehouse03_front',True)
                box(w,(3.0,-4.095,.074),(.31,.015,.060),DARK,'warehouse03_back',True)
        block(-2,side*3,.002,7,.032,.002,GOLD)
    for x in (HOME[0],DOCK[0]):
        for side in (-1,1):
            block(x,side*.41,.002,.415,.022,.002,WHITE)
            block(x+side*.415,0,.002,.022,.43,.002,WHITE)
    for x in np.arange(-7,3,.64):
        block(x,-1.83,.002,.18,.017,.002,WHITE)

def build(kin):
    with tempfile.TemporaryDirectory() as folder:
        work=Path(folder)
        root,u=load_arm(mj,work,kin.profile)
        add_web_visuals(root,work,kin.profile)
        scene_xml(root,u,kin.tcp,kin.profile)
        attach_wrist(root,work,kin.profile)
        vehicle(root,work)
        replace_workpieces(root, work)
        park(root.find('worldbody'))
        root.find('visual/quality').set('offsamples','4')
        root.find('visual/map').set('zfar','40')
        root.find('visual/global').attrib.update(offwidth='1280',offheight='720')
        root.find('statistic').set('center','-2 0 0')
        return mj.MjModel.from_xml_string(ET.tostring(root,encoding='unicode'))
