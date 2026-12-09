"""Rebuild the bundled PiPER visual meshes from an existing official agx_arm_urdf Git checkout."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import tempfile
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
STANDARD_REVISION = 'f6642ce0d7872c686f29c99e9e10cd23d1d49313'
# This revision retains the 70 mm gripper body for the installed 135.8 mm TCP.
GRIPPER_REVISION = '50d6dd1856cca8e8314ee1d73b80eccd2b5ed726'
REPO_URL = 'https://github.com/agilexrobotics/agx_arm_urdf'


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('checkout', type=Path, help='Existing agx_arm_urdf Git checkout with the pinned revisions')
    args = parser.parse_args()
    source = args.checkout.resolve()
    out = ROOT / 'frontend/public/urdf/piper'
    chassis = 'gripper_base_v1'
    inputs = {name: name for name in ['base_link', *(f'link{i}' for i in range(1, 7))]}
    inputs.update(gripper_base=chassis, link7='gripper_link1', link8='gripper_link2')
    # Only visual assets change. The delivered joint tree, mounting, TCP and jaw travel remain the project contract.
    with tempfile.TemporaryDirectory() as folder:
        temp = Path(folder)
        links = []
        for link, dae in inputs.items():
            revision = GRIPPER_REVISION if dae == chassis else STANDARD_REVISION
            path = f'piper/meshes/dae/{dae}.dae'
            blob = subprocess.check_output(['git', '-C', source, 'show', f'{revision}:{path}'])
            (temp / f'{link}.dae').write_bytes(blob)
            links.append({'name': link, 'source_path': path, 'source_revision': revision})
        (temp / 'links.json').write_text(json.dumps(links))
        report = temp / 'receipt.json'
        subprocess.run(['node', ROOT / 'frontend/tools/prepare-piper-visuals.mjs', temp, temp, report], check=True)
        files = json.loads(report.read_text())
        for row in files:
            name = row['output_file']
            (out / name).write_bytes((temp / name).read_bytes())
    # Retain the legacy collision mesh paths for consumers of the web URDF.
    source_urdf = ROOT / 'vendor/piper_description.original.urdf'
    tree = ET.parse(source_urdf)
    for link in tree.findall('link'):
        for kind in ('visual', 'collision'):
            mesh = link.find(f'{kind}/geometry/mesh')
            if mesh is None:
                continue
            stem = Path(mesh.get('filename')).stem
            filename = f'{stem}.visual.glb' if kind == 'visual' else f'{stem}.glb'
            if not (out / filename).is_file():
                raise FileNotFoundError(out / filename)
            mesh.set('filename', filename)
    tree.write(out / 'piper.urdf', encoding='utf-8', xml_declaration=True)
    for row in files:
        row['collision_file'] = row['name'] + '.glb'
        row['collision_sha256'] = digest(out / row['collision_file'])
    receipt = {
        'upstream': REPO_URL, 'model': 'Standard PiPER with the 70 mm parallel gripper',
        'kinematics': {'source': 'piper_ros humble / piper_description (bundled original)',
                       'original_urdf_sha256': digest(ROOT / 'vendor/piper_description.original.urdf'),
                       'web_urdf_sha256': digest(out / 'piper.urdf'), 'tcp_mm': [0, 0, 135.8]},
        'conversion': 'Metres, URDF link coordinates, official diffuse colours and corner normals. Simplify each larger component separately using locked boundaries and a 0.075 mm estimated geometric error limit. Indexed meshopt GLB, one draw per link.',
        'files': files, 'total_glb_bytes': sum(f['glb_bytes'] for f in files),
        'license_evidence': {'visual_model': 'agx_arm_urdf MIT, vendor/nero/LICENSE.agx_arm_ros',
                             'original_urdf': 'piper_ros MIT, vendor/licenses/piper_ros-MIT.txt; piper_description package.xml declares TODO'}
    }
    (ROOT / 'vendor/model-provenance.json').write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + '\n')
    print(f'{len(files)} links, {sum(f["output_faces"] for f in files)} triangles, {receipt["total_glb_bytes"]} bytes')


if __name__ == '__main__':
    main()
