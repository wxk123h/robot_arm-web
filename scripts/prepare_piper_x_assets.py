"""Rebuild the PiPER X visual model from a local copy of the official Git repository."""
import argparse
import copy
import hashlib
import json
import shutil
import subprocess
import tempfile
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
REVISION = 'f6642ce0d7872c686f29c99e9e10cd23d1d49313'
REPOSITORY = 'https://github.com/agilexrobotics/agx_arm_urdf'
XACRO = '{http://www.ros.org/wiki/xacro}'


def rebuild(checkout):
    def source(path):
        return subprocess.check_output(['git', '-C', checkout, 'show', f'{REVISION}:{path}'])

    vendor = ROOT / 'vendor/piper_x'
    output = ROOT / 'frontend/public/urdf/piper_x'
    collision_dir = output / 'collision'
    vendor.mkdir(parents=True, exist_ok=True)
    collision_dir.mkdir(parents=True, exist_ok=True)
    arm_path = 'piper_x/urdf/piper_x_description.urdf'
    tool_path = 'piper_x/urdf/piper_x_with_gripper_description.xacro'
    arm_file, tool_file = source(arm_path), source(tool_path)
    (vendor / Path(arm_path).name).write_bytes(arm_file)
    (vendor / Path(tool_path).name).write_bytes(tool_file)
    (vendor / 'LICENSE').write_bytes(source('LICENSE'))
    robot = ET.fromstring(arm_file)
    tool = ET.fromstring(tool_file)
    includes = tool.findall(XACRO + 'include')
    assert len(includes) == 1 and includes[0].get('filename').endswith(arm_path)
    for node in tool:
        if node.tag != XACRO + 'include':
            assert node.tag in ('joint', 'link')
            robot.append(copy.deepcopy(node))
    with tempfile.TemporaryDirectory() as tmp:
        temp = Path(tmp)
        links, collision = [], {}
        for link in robot.findall('link'):
            visual = link.find('visual/geometry/mesh')
            if visual is None:
                continue
            name = link.get('name')
            visual_path = visual.get('filename').split('/agx_arm_urdf/', 1)[1]
            assert visual_path.startswith('piper_x/meshes/dae/')
            (temp / (name + '.dae')).write_bytes(source(visual_path))
            links.append({'name': name, 'source_path': visual_path, 'source_revision': REVISION})
            visual.set('filename', name + '.visual.glb')
            mesh = link.find('collision/geometry/mesh')
            collision_path = mesh.get('filename').split('/agx_arm_urdf/', 1)[1]
            assert collision_path.startswith('piper_x/meshes/')
            contents = source(collision_path)
            filename = Path(collision_path).name
            (collision_dir / filename).write_bytes(contents)
            mesh.set('filename', 'collision/' + filename)
            collision[name] = {'collision_source': collision_path, 'collision_file': 'collision/' + filename,
                               'collision_sha256': hashlib.sha256(contents).hexdigest()}
        (temp / 'links.json').write_text(json.dumps(links))
        receipt = temp / 'visuals.json'
        subprocess.run(['node', ROOT/'frontend/tools/prepare-piper-visuals.mjs', temp, temp, receipt], check=True)
        files = json.loads(receipt.read_text())
        for row in files:
            row.update(collision[row['name']])
            shutil.copy2(temp / row['output_file'], output / row['output_file'])
    ET.indent(robot, space='  ')
    web = output / 'piper_x.urdf'
    ET.ElementTree(robot).write(web, encoding='utf-8', xml_declaration=True)
    report = {'robot_id': 'piper_x', 'upstream': REPOSITORY, 'revision': REVISION,
              'assembly': 'Official standard 100 mm AgxGripper with fixed flange, two symmetric mimic joints',
              'originals_sha256': {Path(arm_path).name: hashlib.sha256(arm_file).hexdigest(),
                                   Path(tool_path).name: hashlib.sha256(tool_file).hexdigest()},
              'web_urdf_sha256': hashlib.sha256(web.read_bytes()).hexdigest(),
              'tcp': {'reference': 'midpoint of the closed finger joint origins, orientation of gripper_base',
                      'parent': 'link6', 'xyz_mm': [0, 0, 142.5], 'rpy_deg': [0, 0, 89.99999846]},
              'files': files, 'license': 'MIT, vendor/piper_x/LICENSE'}
    (vendor/'model-provenance.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n')
    print(web, len(files), 'visual links,', sum(row['glb_bytes'] for row in files), 'bytes')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('checkout', type=Path)
    rebuild(parser.parse_args().checkout.resolve())
