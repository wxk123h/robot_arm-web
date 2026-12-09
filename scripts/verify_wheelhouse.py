"""Check offline requirement closure, supported wheel tags and the single pinned Piper SDK wheel hash."""
from email import message_from_bytes
from hashlib import sha256
import json
from pathlib import Path
from zipfile import ZipFile

from packaging.markers import default_environment
from packaging.requirements import Requirement
from packaging.utils import parse_wheel_filename

if __package__:
    from .verify_piper_sdk import verified_wheel
else:
    from verify_piper_sdk import verified_wheel


ROOT = Path(__file__).resolve().parents[1]


def wheel_metadata(path):
    name, version, _, tags = parse_wheel_filename(path.name)
    with ZipFile(path) as wheel:
        meta_path = next(p for p in wheel.namelist() if p.endswith('.dist-info/METADATA'))
        meta = message_from_bytes(wheel.read(meta_path))
    return name, str(version), tags, meta, path


def closure(wheels, requirements, python):
    env = default_environment()
    env.update(python_version=python, python_full_version=python+'.0', sys_platform='linux',
               platform_system='Linux', platform_machine='x86_64', extra='')
    tag = 'cp' + python.replace('.', '')
    seen = {}
    pending = list(requirements)
    while pending:
        requirement = pending.pop()
        if requirement.marker and not requirement.marker.evaluate(env):
            continue
        key = requirement.name.lower().replace('_', '-')
        if key in seen:
            if not requirement.specifier.contains(seen[key]):
                raise RuntimeError(f'Incompatible pin for Python {python}: {requirement} vs {seen[key]}')
            continue
        for name, version, tags, meta, _ in wheels:
            if name != key or not requirement.specifier.contains(version):
                continue
            if any(t.interpreter in ('py3',tag) and (t.platform=='any' or 'x86_64' in t.platform) for t in tags):
                seen[name] = version
                pending.extend(Requirement(spec) for spec in meta.get_all('Requires-Dist', []))
                break
        else:
            raise RuntimeError(f'Missing compatible wheel for Python {python}: {requirement}')
    return seen


def main():
    wheels = [wheel_metadata(p) for p in sorted((ROOT/'vendor/wheels').glob('*.whl'))]
    files = [{'file':p.name,'bytes':p.stat().st_size,'sha256':sha256(p.read_bytes()).hexdigest()} for *_,p in wheels]
    verified_wheel(ROOT)
    requirements = [Requirement(line) for line in (ROOT/'requirements/requirements-lock.txt').read_text().splitlines()
                    if line.strip() and not line.startswith('#')]
    targets = {}
    for python in ('3.10','3.12'):
        default = closure(wheels, requirements, python)
        if default['piper-sdk']!='0.7.0a1':
            raise RuntimeError('Piper SDK version differs from the release pin.')
        targets[python] = {'dependency_closure_ok':True, 'packages':default, 'piper_sdk_wheel_count':1,
                           'actual_os_install_tested_by_this_script':False}
    report = ROOT/'reports/wheelhouse.json'
    report.parent.mkdir(parents=True, exist_ok=True)
    report.write_text(json.dumps({'files':files,'targets':targets},ensure_ascii=False,indent=2))
    print(json.dumps(targets,ensure_ascii=False,indent=2))


if __name__ == '__main__':
    main()
