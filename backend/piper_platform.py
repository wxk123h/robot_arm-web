"""PiPER display platforms and the fixed overhead camera mount."""
from pathlib import Path
import struct
import xml.etree.ElementTree as ET
import zlib

import numpy as np

THEME_GROUPS = {'lab': 4, 'factory': 5, 'studio': 2}

GRAPHITE = '.115 .132 .15 1'
DECK = '.29 .326 .37 1'
RED = '.59 .038 .055 1'
METAL = '.35 .39 .44 1'


def write_rgb_png(path, pixels):
    height,width,channels = pixels.shape
    assert channels == 3

    def chunk(kind, data):
        return struct.pack('>I',len(data))+kind+data+struct.pack('>I',zlib.crc32(kind+data))

    rows = b''.join(b'\0'+row.tobytes() for row in pixels)
    path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',width,height,8,2,0,0,0))
                     +chunk(b'IDAT',zlib.compress(rows))+chunk(b'IEND',b''))


def add_platform(model, workspace):
    world,assets = model.find('worldbody'),model.find('asset')

    def coords(values):
        return ' '.join(f'{float(value):.9g}' for value in values)

    def geom(name,shape,position,size,color,*,solid=False,**attrs):
        if size is not None:
            attrs['size'] = coords(size)
        if position is not None:
            attrs['pos'] = coords(position)
        return ET.SubElement(world,'geom',name=name,type=shape,rgba=color,group='3',
                             contype='1' if solid else '0',conaffinity='15' if solid else '0',**attrs)

    def cylinder(name,xy,z,radius,half_height,color,**attrs):
        geom(name,'cylinder',[*xy,z],[radius,half_height],color,**attrs)

    def bar(name,start,end,radius,color,**attrs):
        geom(name,'cylinder',None,[radius],color,fromto=coords([*start,*end]),**attrs)

    def body_mesh(name, polygon, rings, color, **attrs):
        polygon = np.asarray(polygon)
        center = polygon.mean(axis=0)
        vertex = np.concatenate([np.c_[center+(polygon-center)*scale,np.full(len(polygon),z)]
                                 for z,scale in rings])
        ET.SubElement(assets,'mesh',name=name,vertex=coords(vertex.ravel()))
        geom(name,'mesh',None,None,color,mesh=name,**attrs)

    def material(name, color, specular, shininess, **attrs):
        ET.SubElement(assets,'material',name=name,rgba=color,specular=str(specular),
                      shininess=str(shininess),**attrs)

    material('graphite_coat','1 1 1 1',.21,.43)
    material('satin_metal','1 1 1 1',.40,.49)
    material('red_inlay','1 1 1 1',.14,.3)
    # All scenery is visual only. The original two islands sit at z = -83 mm.
    material('bench_finish','1 1 1 1',.09,.28)
    material('aluminium','1 1 1 1',.27,.43)
    material('floor_finish','1 1 1 1',.035,.2)
    geom('studio_floor','plane',[0,0,-.843],[0,0,.1],'.43 .49 .54 1',material='floor_finish')
    add_backdrops(assets, world)

    def block(name, position, dimensions, color, finish='bench_finish', group=3):
        part = geom(name,'box',position,np.asarray(dimensions)/2,color,material=finish)
        part.set('group', str(group))

    steel = '.44 .51 .56 1'
    edge = '.16 .2 .23 1'
    panel = '.35 .425 .47 1'
    block('bench_top',[.22,0,-.101],[1.22,.8,.036],'.48 .55 .59 1')
    block('bench_edge',[.22,0,-.121],[1.218,.798,.007],edge)
    for side in (-1,1):
        x = .22 + side*.555
        y = side*.352
        for end in (-1,1):
            corner = [x,end*.352]
            key = f'leg_{side}_{end}'
            block(key,[*corner,-.465],[.042,.042,.682],steel,'aluminium')
            for axis in range(2):
                slot = np.array([*corner,-.465])
                slot[axis] += (side if axis==0 else end)*.021
                width = [.006,.006,.68]
                width[axis] = .001
                block(f'{key}_slot_{axis}',slot,width,edge)
            cylinder(key+'_stem',corner,-.813,.011,.009,steel)
            cylinder(key+'_foot',corner,-.832,.034,.011,GRAPHITE)
        block(f'rail_{side}',[.22,y,-.157],[1.07,.041,.064],steel,'aluminium')
        block(f'channel_{side}',[.22,y+side*.021,-.157],[1.067,.002,.009],edge)
        block(f'end_rail_{side}',[x,0,-.157],[.041,.664,.064],steel,'aluminium')
        block(f'brace_{side}',[x,0,-.669],[.041,.665,.041],steel,'aluminium')
    block('rear_brace',[.22,.352,-.669],[1.07,.041,.041],steel,'aluminium')
    block('control_box',[.54,0,-.39],[.36,.62,.405],edge)
    block('cabinet_panel',[.54,-.313,-.39],[.348,.008,.39],panel)
    block('cabinet_latch',[.679,-.321,-.36],[.014,.011,.082],GRAPHITE)
    for i in range(6):
        block(f'cabinet_vent_{i}',[.462,-.318,-.486-.011*i],[.127,.003,.005],edge)
    for theme, stripe in [('lab','.035 .38 .42 1'),('factory','.97 .55 .07 1')]:
        group = THEME_GROUPS[theme]
        for end in (-1,1):
            block(f'{theme}_edging_{end}',[.22,end*.4004,-.107],[1.20,.001,.006],stripe,group=group)
            for side in (-1,1):
                x, y = .22+end*.78, side*.58
                block(f'{theme}_floor_x_{end}_{side}',[x-end*.15,y,-.842],[.32,.022,.001],stripe,group=group)
                block(f'{theme}_floor_y_{end}_{side}',[x,y-side*.12,-.842],[.022,.24,.001],stripe,group=group)
    for end in (-1,1):
        for side in (-1,1):
            x, y = .22+end*.51, side*.325
            block(f'mark_x_{end}_{side}',[x-end*.044,y,-.0826],[.094,.005,.0007],edge)
            block(f'mark_y_{end}_{side}',[x,y-side*.035,-.0826],[.005,.07,.0007],edge)

    # Layered, beveled form and recessed coloured gasket on both islands.
    angle = np.linspace(0,2*np.pi,48,endpoint=False)
    circle = [-.04,0]+.138*np.column_stack([np.cos(angle),np.sin(angle)])
    island = [[.117,-.192],[.126,-.219],[.15,-.241],[.174,-.248],[.559,-.248],
              [.585,-.241],[.611,-.218],[.619,-.192],[.619,.192],[.611,.218],
              [.585,.241],[.559,.248],[.174,.248],[.15,.241],[.126,.219],[.117,.192]]
    for prefix,polygon,top in [('robot_island',circle,0.),('work_island',island,.014)]:
        body_mesh(prefix+'_foot',polygon,[(-.083,.88),(-.070,.92)],GRAPHITE,material='graphite_coat')
        body_mesh(prefix+'_chassis',polygon,[(-.074,.93),(-.062,1.),(top-.023,1.),
                                            (top-.017,.975)],GRAPHITE,material='graphite_coat')
        body_mesh(prefix+'_trim',polygon,[(top-.018,.969),(top-.015,.977),(top-.012,.977)],
                  RED,material='red_inlay')
        body_mesh(prefix+'_deck',polygon,[(top-.013,.971),(top-.006,.976),(top,.943)],
                  DECK,material='satin_metal')
    for i,(x_pos,y_pos) in enumerate(((-.12,-.06),(-.12,.06),(.052,-.06),(.052,.06))):
        cylinder(f'robot_deck_insert_{i}',[x_pos,y_pos],.0005,.006,.0007,GRAPHITE)
        cylinder(f'robot_deck_screw_{i}',[x_pos,y_pos],.0011,.0037,.0005,METAL)
    for i,(x_pos,y_pos) in enumerate((x,y) for x in (.163,.503) for y in (-.156,.156)):
        cylinder(f'worktop_standoff_{i}',[x_pos,y_pos],.022,.017,.008,GRAPHITE,material='graphite_coat')
    # Low relief cooling slots and a removable access panel on the work island.
    geom('work_island_access','box',[.44,-.247,-.031],[.105,.002,.014],'.18 .20 .23 1')
    for i,x_pos in enumerate(np.linspace(.357,.523,12)):
        geom(f'work_island_vent_{i}','box',[x_pos,-.2492,-.031],[.003,.0008,.009],'.035 .043 .052 1')
    for i,x_pos in enumerate((.342,.538)):
        geom(f'work_island_panel_screw_{i}','sphere',[x_pos,-.2495,-.031],[.003],METAL)

    # Round telescoping post and modular ball-joint arm, adapted to the D435 pose.
    pole = (.565,.204)
    cylinder('camera_column_foot',pole,.021,.038,.007,GRAPHITE,solid=True,material='graphite_coat')
    cylinder('camera_column_flange',pole,.032,.027,.007,METAL,solid=True,material='satin_metal')
    cylinder('camera_column',pole,.244,.016,.211,GRAPHITE,solid=True,material='graphite_coat')
    cylinder('camera_column_lock',pole,.454,.022,.014,METAL,solid=True,material='satin_metal')
    cylinder('camera_column_index',pole,.458,.0225,.0011,RED)
    cylinder('camera_column_upper',pole,.551,.011,.091,DECK,solid=True,material='satin_metal')
    for i,theta in enumerate(np.linspace(0,2*np.pi,4,endpoint=False)):
        xy = np.array(pole)+.030*np.array([np.cos(theta),np.sin(theta)])
        cylinder(f'camera_anchor_{i}',xy,.029,.0036,.0016,METAL)
    bar('camera_post_lock_lever',[.583,.204,.453],[.611,.204,.453],.004,GRAPHITE)
    geom('camera_post_lock_knob','sphere',[.611,.204,.453],[.007],GRAPHITE)
    pivots = [np.array(point) for point in ([*pole,.647],[.434,.126,.706],[.327,0,.673])]
    for i,point in enumerate(pivots):
        geom(f'camera_ball_{i}','sphere',point,[.016],METAL,solid=True,material='satin_metal')
        p = point+[0,.016,0]
        bar(f'camera_lock_{i}',p,p+[0,.012,0],.0095,GRAPHITE)
        bar(f'camera_lock_index_{i}',p+[0,.010,0],p+[0,.013,0],.006,RED)
    for i,(start,end) in enumerate(zip(pivots,pivots[1:])):
        direction=(end-start)/np.linalg.norm(end-start)
        bar(f'camera_arm_{i}',start,end,.0105,GRAPHITE,solid=True,material='graphite_coat')
        bar(f'camera_arm_collar_{i}',start+direction*.015,start+direction*.030,.013,DECK)
    cylinder('camera_mounting_neck',[.327,0],.6625,.009,.0075,GRAPHITE,solid=True)
    geom('camera_mounting_plate','box',[.327,0,.656],[.040,.013,.0028],
         GRAPHITE,solid=True,material='graphite_coat')
    for i,x_pos in enumerate((.300,.354)):
        cylinder(f'camera_plate_screw_{i}',[x_pos,0],.659,.0035,.0012,METAL)


def add_backdrops(assets, world):
    """Inward-facing panels allow the observer to orbit outside the room."""
    corners = [(-1.88,2.1),(2.32,2.1),(2.32,-2.1),(-1.88,-2.1)]
    vertices, faces, normals, uv = [], [], [], []
    for i, normal in enumerate([(0,-1,0),(-1,0,0),(0,1,0),(1,0,0)]):
        left, right = corners[i], corners[(i+1)%4]
        vertices.extend([(*left,-.844),(*right,-.844),(*right,2.0435),(*left,2.0435)])
        normals.extend([normal]*4)
        # The room sign belongs only to the rear wall.
        start_u, end_u = (0,1) if i==0 else (.395,.998)
        uv.extend([(start_u,1),(end_u,1),(end_u,0),(start_u,0)])
        start = 4*i
        faces.extend([(start,start+1,start+2),(start,start+2,start+3)])

    def values(rows):
        return ' '.join(str(v) for row in rows for v in row)

    ET.SubElement(assets,'mesh',name='room',vertex=values(vertices),face=values(faces),
                  normal=values(normals),texcoord=values(uv),inertia='shell')
    for theme,group in THEME_GROUPS.items():
        if theme=='studio':
            # A curved sweep avoids a hard horizon behind the product.
            angles = np.linspace(0,2*np.pi,65)[:-1]
            rings = [(1.05,-.842),(1.4,-.81),(1.68,-.69),(1.89,-.48),
                     (2.01,-.20),(2.05,.15),(2.05,2.8)]
            verts = [(.22+r*np.cos(a),r*np.sin(a),z) for r,z in rings for a in angles]
            triangles = []
            for ring in range(len(rings)-1):
                for i in range(64):
                    a,b = 64*ring+i,64*ring+(i+1)%64
                    triangles.extend([(a,b+64,b),(a,a+64,b+64)])
            ET.SubElement(assets,'mesh',name='sweep',vertex=values(verts),face=values(triangles),
                          inertia='shell',smoothnormal='true')
            ET.SubElement(assets,'material',name=theme,rgba='.60 .64 .67 1',specular='0',emission='.43')
        else:
            path = Path(__file__).with_name('scenery')/(theme+'.png')
            ET.SubElement(assets,'texture',name=theme,type='2d',file=str(path))
            ET.SubElement(assets,'material',name=theme,texture=theme,specular='0',emission='.12')
        ET.SubElement(world,'geom',name=theme+'_walls',type='mesh',mesh='sweep' if theme=='studio' else 'room',group=str(group),
                      contype='0',conaffinity='0',material=theme)
