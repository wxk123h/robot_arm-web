"""Generate editable PiPER scripts with the existing runtime bundled."""

import base64
import io
import json
from pprint import pformat
from textwrap import wrap
from zipfile import ZIP_DEFLATED, ZipFile

from .config import ROOT, load_settings, load_student_settings
from .connections import default_connections, load_connections, project_profile
from .interpreter import validate_project
from .safety import ProgramError


RUNTIME_FILES = (
    'backend/__init__.py',
    'backend/classroom.py',
    'backend/config.py',
    'backend/connections.py',
    'backend/export_runner.py',
    'backend/feedback_view.py',
    'backend/gripper_control.py',
    'backend/interaction.py',
    'backend/interpreter.py',
    'backend/block_resources.py',
    'backend/joint_trajectories.py',
    'backend/kinematics.py',
    'backend/models.py',
    'backend/planner.py',
    'backend/runtime.py',
    'backend/safety.py',
    'backend/drivers/__init__.py',
    'backend/drivers/base.py',
    'backend/drivers/mock.py',
    'backend/drivers/piper_x.py',
    'scripts/can_tools.py',
    'frontend/public/urdf/piper/piper.urdf',
    'vendor/piper_description.original.urdf',
    'vendor/licenses/piper_ros-MIT.txt',
    'vendor/nero/LICENSE.agx_arm_ros',
    'vendor/nero_sdk/LICENSE',
    'vendor/nero_sdk/README.md',
    'vendor/nero_sdk/pyproject.toml',
)

COMMANDS = {
    'enable': ('enable', ()),
    'home': ('home', ()),
    'zero': ('zero', ()),
    'rest': ('rest', ()),
    'speed': ('set_speed', ('value',)),
    'joint': ('move_joint', ('joint', 'angle')),
    'relative_joint': ('move_joint_by', ('joint', 'angle')),
    'wait': ('wait', ('seconds',)),
}


def unsupported(node, reason):
    raise ProgramError('STANDALONE_UNSUPPORTED', reason, node.get('id'))


def require_fields(node, *fields):
    if set(node) - {'id'} != {'op', *fields}:
        unsupported(node, f'「{node["op"]}」包含独立脚本暂未支持的参数。')


def number(node, value):
    if type(value) not in (int, float):
        unsupported(node, f'独立脚本暂只支持「{node["op"]}」使用固定数字。')
    return repr(value)


def render_actions(nodes, poses, used_poses, indent=4):
    lines = []
    pad = ' ' * indent
    for node in nodes:
        op = node['op']
        if op == 'movej':
            if 'pose' in node:
                require_fields(node, 'pose')
                name = node['pose']
                if not isinstance(name, str):
                    unsupported(node, '独立脚本暂只支持按名称引用姿态。')
                if name not in poses:
                    raise ProgramError('POSE_MISSING', f'找不到姿态 {name}。', node.get('id'))
                used_poses[name] = poses[name]['q']
                angles = f'POSES[{name!r}]'
            else:
                require_fields(node, 'q')
                if not isinstance(node['q'], list) or len(node['q']) != 6:
                    unsupported(node, '关节运动需要六个固定角度。')
                angles = '[' + ', '.join(number(node, angle) for angle in node['q']) + ']'
            lines.append(f'{pad}arm.move_j({angles})')
        elif op == 'repeat':
            require_fields(node, 'count', 'body')
            lines.append(f'{pad}with arm.repeat({number(node, node["count"])}):')
            lines.extend(render_actions(node['body'], poses, used_poses, indent + 4))
        elif op in COMMANDS:
            method, fields = COMMANDS[op]
            require_fields(node, *fields)
            args = ', '.join(number(node, node[field]) for field in fields)
            lines.append(f'{pad}arm.{method}({args})')
        else:
            unsupported(node, f'独立脚本暂未支持「{op}」积木。')
    return lines or [pad + 'pass']


def runtime_payload():
    connections = default_connections()
    entry = load_connections()['robots']['piper'].copy()
    profile = project_profile(entry['hardware_profile'])
    entry['hardware_profile'] = 'config/hardware/piper.json'
    connections['robots']['piper'] = entry
    data = io.BytesIO()
    with ZipFile(data, 'w', compression=ZIP_DEFLATED) as archive:
        for name in RUNTIME_FILES:
            archive.write(ROOT / name, name)
        sdk = ROOT / 'vendor/nero_sdk/pyAgxArm'
        for source in sorted(sdk.rglob('*.py')):
            archive.write(source, source.relative_to(ROOT))
        archive.writestr('config/connections.json', json.dumps(connections))
        archive.writestr('config/robots/piper.json', load_settings('piper').model_dump_json())
        archive.writestr('.runtime/simulation-settings/piper.json', load_student_settings('piper').model_dump_json())
        if profile.is_file():
            archive.write(profile, entry['hardware_profile'])
    return '\n'.join(f'    {line!r}' for line in wrap(base64.b85encode(data.getvalue()).decode('ascii'), 100))


BOOTSTRAP = '''
# 以下是执行动作所需的代码。上面的 run() 负责定义动作顺序。
import base64
import io
import json
import sys
import tempfile
import zipfile
from contextlib import contextmanager
from pathlib import Path


class Program:
    def __init__(self):
        self.actions = []

    def enable(self):
        self.actions.append({"op": "enable"})

    def home(self):
        self.actions.append({"op": "home"})

    def zero(self):
        self.actions.append({"op": "zero"})

    def rest(self):
        self.actions.append({"op": "rest"})

    def set_speed(self, percent):
        self.actions.append({"op": "speed", "value": percent})

    def move_j(self, angles_deg):
        self.actions.append({"op": "movej", "q": list(angles_deg)})

    def move_joint(self, joint, angle_deg):
        self.actions.append({"op": "joint", "joint": joint, "angle": angle_deg})

    def move_joint_by(self, joint, delta_deg):
        self.actions.append({"op": "relative_joint", "joint": joint, "angle": delta_deg})

    def wait(self, seconds):
        self.actions.append({"op": "wait", "seconds": seconds})

    @contextmanager
    def repeat(self, times):
        parent = self.actions
        self.actions = []
        try:
            yield
            parent.append({"op": "repeat", "count": times, "body": self.actions})
        finally:
            self.actions = parent


def _hardware(connection):
    from backend.drivers.piper_x import PiperXDriver, validate_profile

    profile = json.loads(Path(connection["profile"]).read_text(encoding="utf-8"))
    if not isinstance(profile, dict) or profile.get("robot_id") != "piper":
        raise ValueError("硬件验收配置必须对应 PiPER。")
    validate_profile(profile)
    return PiperXDriver(connection["interface"], True, profile)


def main():
    program = Program()
    run(program)
    project = {"schema": 1, "name": PROJECT_NAME, "robot_id": "piper",
               "poses": {}, "program": program.actions, "functions": {}}
    with tempfile.TemporaryDirectory(prefix="piper-program-") as directory:
        with zipfile.ZipFile(io.BytesIO(base64.b85decode(_RUNTIME))) as archive:
            archive.extractall(directory)
        sys.path.insert(0, directory)
        try:
            from backend.export_runner import main as execute
            execute(project, hardware_factory=_hardware)
        finally:
            sys.path.remove(directory)


# 随脚本携带的运行器、模型和本次导出的工位配置。
'''


def render_standalone_python(project):
    validate_project(project, 'piper')
    if project.get('functions'):
        raise ProgramError('STANDALONE_UNSUPPORTED', '独立脚本暂未支持自定义函数。')
    used_poses = {}
    actions = render_actions(project.get('program', []), project.get('poses', {}), used_poses)
    source = '\n'.join((
        '#!/usr/bin/env python3',
        '# PiPER 单文件程序。默认仿真；--real 请求执行真机运动。',
        '# 运行需要 NumPy、SciPy 和 Pydantic 2。已附带 pyAgxArm 1.0.0。',
        '# 真机另需 python-can、typing_extensions 和已配置的 CAN。',
        '# 关节角度为度；速度为百分比。',
        '',
        f'PROJECT_NAME = {project.get("name", "新工程")!r}',
        f'POSES = {pformat(used_poses, width=96, sort_dicts=False)}',
        '',
        '',
        'def run(arm):',
        *actions,
        '',
        BOOTSTRAP,
        '_RUNTIME = (',
        runtime_payload(),
        ')',
        '',
        '',
        'if __name__ == "__main__":',
        '    main()',
        '',
    ))
    return source
