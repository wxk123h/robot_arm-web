"""Display-only brackets for the built-in camera envelope. Units are metres."""
import xml.etree.ElementTree as ET


def camera_mounts(root, park):
    dark = '.14 .17 .21 1'
    steel = '.49 .55 .61 1'

    def part(parent, name, shape, size, color, **attrs):
        ET.SubElement(parent, 'geom', name=name, type=shape, size=size, rgba=color,
                      group='3', contype='0', conaffinity='0', mass='0', **attrs)

    world = root.find('worldbody')
    if not park:
        # Plate underside z=.6532, camera roof z=.647525. Seat overlaps both.
        part(world, 'overhead_seat', 'box', '.033 .011 .004', steel, pos='.3275 0 .6504')
        for sign in (-1, 1):
            x = .3275 + sign*.030
            part(world, f'camera_clamp_{sign}', 'box', '.006 .0135 .006', dark,
                 pos=f'{x} 0 .647')
            part(world, f'camera_bolt_{sign}', 'cylinder', '.0028 .0016', steel,
                 pos=f'{x} -.014 .647', euler='1.5707963 0 0')

    stand = root.find(".//body[@name='camera_stand_link']")
    # In this frame the gripper centreline passes through x=.034, y=.001.
    part(stand, 'wrist_flange_shoe', 'box', '.012 .014 .007', dark, pos='.008 0 .001')
    part(stand, 'wrist_flange_lip', 'box', '.004 .014 .012', steel, pos='.002 0 -.003')
    part(stand, 'wrist_saddle', 'box', '.007 .016 .005', steel, pos='-.030 -.021 .002')
    for i, y in enumerate((-.009, -.026)):
        part(stand, f'wrist_stay_{i}', 'capsule', '.0035', steel,
             fromto=f'.003 -.008 -.010 -.033 {y} .006')
    for parent in ('camera_link', 'overhead_d435'):
        body = root.find(f".//body[@name='{parent}']")
        if body is None:
            continue
        part(body, parent+'_face', 'box', '.001 .043 .0105', dark, pos='.0124 -.0175 0')
        for i, y in enumerate((-.050, -.029, 0., .015)):
            for label, radius, x, color in [('rim', .006, .0136, steel), ('glass', .0048, .0144, '.025 .085 .14 1')]:
                part(body, f'{parent}_{label}_{i}', 'cylinder', f'{radius} .00055', color,
                     pos=f'{x} {y} 0', euler='0 1.5707963 0')
