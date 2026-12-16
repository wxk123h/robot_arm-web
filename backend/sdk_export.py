"""Compile Blockly project instructions to an editable SDK script."""

import ast
import builtins
import inspect
import json
import keyword
import re
import sys
import unicodedata
from hashlib import sha256
from pathlib import Path
from pprint import pformat

from . import config, connections, interpreter, kinematics, planner, safety
from .drivers import base, mock, nero, piper_x
from .agilex_blocks import Arm


SUPPORTED_ROBOTS = ('piper', 'piper_x', 'nero')
COMMANDS = {
    'capture_rgbd': ('capture_rgbd', ()),
    'enable': ('enable', ()),
    'disable': ('disable', ()),
    'home': ('home', ()),
    'zero': ('zero', ()),
    'rest': ('rest', ()),
    'speed': ('set_speed', ('value',)),
    'joint': ('move_joint', ('joint', 'angle')),
    'relative_joint': ('move_joint_by', ('joint', 'angle')),
    'movej_xyz': ('move_j_xyz', ('xyz',)),
    'movel': ('move_linear', ('xyz',)),
    'linear_pose': ('move_to_pose_linear', ('pose',)),
    'shift': ('shift', ('delta',)),
    'rotate': ('rotate', ('axis', 'angle')),
    'gripper': ('gripper', ('width',)),
    'wait': ('wait', ('seconds',)),
    'record': ('record_pose', ('name',)),
}
MOTION_OPTIONS = {
    'movej': ('speed',), 'joint': ('speed',), 'relative_joint': ('speed',),
    'home': ('speed',), 'zero': ('speed',), 'rest': ('speed',),
    'movej_xyz': ('rpy', 'quat', 'tool_z', 'speed'),
    'movel': ('rpy', 'quat', 'tool_z', 'speed'), 'linear_pose': ('offset', 'speed'),
    'shift': ('frame', 'speed'), 'rotate': ('frame', 'speed'), 'gripper': ('effort',),
}
JOINT_OPERATIONS = {'movej', 'joint', 'relative_joint', 'home', 'zero', 'rest'}
NATIVE_JOINT_OPERATIONS = JOINT_OPERATIONS | {'enable', 'speed', 'repeat', 'wait', 'print', 'checkpoint'}
INFIX_OPERATORS = {'+', '-', '*', '/', '%', '<', '>', '<=', '>=', '==', '!='}
COMPARISONS = {'<', '>', '<=', '>=', '==', '!='}
SUPPORT_HEADER = '# ==== SDK 运行支持（完整脚本所需） ===='


def load_sdk():
    # The bundled SDK and the installed package can report the same version.
    for directory in (Path(__file__).resolve().parent, Path.cwd()):
        sdk_path = directory / 'vendor' / 'nero_sdk'
        if (sdk_path / 'pyAgxArm' / '__init__.py').is_file():
            sys.path.insert(0, str(sdk_path))
            break
    import pyAgxArm
    if not callable(getattr(pyAgxArm, 'resolve_firmware_profile', None)):
        raise RuntimeError(
            f'当前 SDK 缺少固件档位解析接口（{pyAgxArm.__file__}）。'
            '请在带有 vendor/nero_sdk 的项目目录运行，或使用兼容的 pyAgxArm。'
        )
    return pyAgxArm


def python_name(name, used, prefix):
    candidate = re.sub(r'\W', '_', unicodedata.normalize('NFKC', str(name)))
    if not candidate.isidentifier() or keyword.iskeyword(candidate) or candidate.startswith('_'):
        candidate = prefix + '_' + candidate
    if not candidate.isidentifier():
        candidate = prefix
    original = candidate
    number = 2
    while candidate in used:
        candidate = f'{original}_{number}'
        number += 1
    used.add(candidate)
    return candidate


def variable_names(value):
    if isinstance(value, list):
        for part in value:
            yield from variable_names(part)
    elif isinstance(value, dict):
        if 'var' in value:
            yield value['var']
        if value.get('op') in ('set', 'change', 'for') or (
                value.get('op') == 'list_set' and 'list' not in value):
            yield value['name']
        for part in value.values():
            yield from variable_names(part)


def format_pose_table(poses):
    """Use four-space indentation and explicit delimiters for editable poses."""
    def literal(value, depth):
        indent = '    ' * depth
        child_indent = indent + '    '
        if isinstance(value, dict) and value:
            entries = [f'{child_indent}{key!r}: {literal(item, depth + 1)},'
                       for key, item in value.items()]
            return '{\n' + '\n'.join(entries) + '\n' + indent + '}'
        if isinstance(value, list) and len(indent + repr(value)) > 80:
            entries = [f'{child_indent}{literal(item, depth + 1)},' for item in value]
            return '[\n' + '\n'.join(entries) + '\n' + indent + ']'
        return repr(value)

    return literal(poses, 0)


def editable_header(robot, name, poses):
    return '\n'.join((
        f'ROBOT_ID = {robot!r}',
        f'PROJECT_NAME = {name!r}',
        '',
        '# 已保存的姿态，关节角度单位为度。',
        'POSES = ' + format_pose_table(poses),
    ))


class Compiler:
    def __init__(self, functions, nodes=()):
        used = set(dir(builtins)) | {'arm', 'run', 'math', 'time', 'POSES', 'ROBOT_ID',
                                      'PROJECT_NAME', 'np', 'random'}
        shared = set(variable_names(list(functions.values())))
        shared.update(parameter for definition in functions.values() for parameter in definition.get('args', []))
        # Blockly variables may contain spaces, punctuation or Python keywords.
        self.names = {name: python_name(name, used, '变量')
                      for name in dict.fromkeys(variable_names(nodes)) if name not in shared}
        self.functions = {name: python_name('函数_' + name, used, '函数') for name in functions}
        self.returning = {name for name, definition in functions.items() if 'return' in definition}
        self.loop_id = 0
        self.line_blocks = {}
        self._origins = []

    def condition(self, expression):
        code = self.expression(expression, grouping=False)
        if self.contains_feedback(expression):
            return f'arm.condition(lambda: {code})'
        if self.is_boolean(expression):
            return code
        return f'arm.boolean({code})'

    @staticmethod
    def contains_feedback(value):
        if isinstance(value, dict):
            return 'get' in value or 'call' in value or any(
                Compiler.contains_feedback(part) for part in value.values())
        return isinstance(value, list) and any(Compiler.contains_feedback(part) for part in value)

    @staticmethod
    def is_boolean(value):
        return isinstance(value, bool) or isinstance(value, dict) and (
            value.get('calc') in COMPARISONS | {'and', 'or', 'not', 'empty'} or value.get('get') == 'at_pose')

    def call(self, name, args):
        if name not in self.functions:
            raise safety.ProgramError('UNDEFINED_FUNCTION', f'函数 {name!r} 未定义。')
        arguments = ', '.join(['arm', *(self.expression(arg) for arg in args)])
        return f'{self.functions[name]}({arguments})'

    def expression(self, value, depth=0, *, grouping=True):
        if depth > 24:
            raise safety.ProgramError('EXPRESSION_DEPTH', '表达式嵌套过深。')
        if isinstance(value, list):
            return '[' + ', '.join(self.expression(item, depth+1) for item in value) + ']'
        if not isinstance(value, dict):
            return repr(value)
        if 'var' in value:
            if value['var'] in self.names:
                return self.names[value['var']]
            return f'arm.variable({value["var"]!r})'
        if 'pose_ref' in value:
            offset = self.expression(value.get('offset', [0, 0, 0]), depth+1)
            return f'arm.pose_reference({value["pose_ref"]!r}, {offset})'
        if 'call' in value:
            args = ', '.join(['arm', *(self.expression(item, depth+1) for item in value.get('args', []))])
            name = value['call']
            if name not in self.returning:
                raise safety.ProgramError('FUNCTION_RETURN', f'计算需要有返回值的函数 {name!r}。')
            return f'arm.function_value({self.functions[name]}, {args})'
        if 'get' in value:
            key = value['get']
            if key == 'holding':return 'arm.is_holding()'
            if key == 'obb':
                return f'arm.read_obb({value["color"]!r}, {value["metric"]!r})'
            if key == 'at_pose':
                return f'arm.at_pose({value.get("pose")!r}, {value.get("tolerance", .5)!r})'
            if key in ('joint', 'ee'):
                index = self.expression(value.get('index', 1), depth+1)
                return f'arm.read_{"joint" if key == "joint" else "tcp"}({index})'
            if key in ('gripper', 'time'):
                return f'arm.read_{key}()'
            raise safety.ProgramError('SENSOR', f'未知传感量 {key!r}。')
        op = value['calc']
        args = [self.expression(item, depth+1) for item in value.get('args', [])]
        if op in ('and', 'or'):
            if len(args) < 2:
                raise safety.ProgramError('BOOLEAN_ARGS', '且/或需要至少两个布尔条件。')
            return '(' + f' {op} '.join(arg if self.is_boolean(raw) else f'arm.boolean({arg})'
                                       for raw, arg in zip(value['args'], args)) + ')'
        if op == 'not':
            if len(args) != 1:
                raise safety.ProgramError('BOOLEAN_ARGS', '非需要一个布尔条件。')
            arg = args[0] if self.is_boolean(value['args'][0]) else f'arm.boolean({args[0]})'
            return f'(not {arg})'
        if op in INFIX_OPERATORS and len(args) == 2:
            code = f'{args[0]} {op} {args[1]}'
            return f'({code})' if grouping else code
        if op == 'neg' and len(args) == 1:
            return f'(-{args[0]})'
        raw = value.get('args', [])
        if (op=='list_get' and len(raw)==4 and raw[1:3]==['GET','FROM_START_ZERO']
                and isinstance(raw[0],list) and type(raw[3]) is int and 0<=raw[3]<len(raw[0])):
            return f'{args[0]}[{raw[3]}]'
        return 'arm.calculate(' + ', '.join([repr(op), *args]) + ')'

    def statements(self, nodes, indent=4, assigned=None):
        lines = []
        pad = ' ' * indent
        assigned = set() if assigned is None else set(assigned)
        for node in nodes:
            op = node['op']

            def value(key, default=None):
                return self.expression(node.get(key, default))

            if node.get('breakpoint'):
                lines.append(pad + 'arm.breakpoint()')
            if op == 'trajectory':
                code = (f'arm.play_trajectory({node["trajectory_id"]!r}, '
                        f'times={node.get("times", 1)!r}, speed={node.get("speed", 1)!r})')
            elif op in COMMANDS or op == 'movej':
                method, fields = COMMANDS.get(op, ('move_j', ('pose',) if 'pose' in node else ('q',)))
                if op=='rotate' and 'quat' in node:
                    method, fields = 'rotate_quaternion', ('quat',)
                args = [value(key) for key in fields]
                args.extend(f'{key}={value(key)}' for key in MOTION_OPTIONS.get(op, ()) if key in node)
                code = f'arm.{method}({", ".join(args)})'
            elif op in ('set', 'change'):
                if node['name'] in self.names:
                    name = self.names[node['name']]
                    lines.append(pad + 'arm.checkpoint()')
                    expression = self.expression(node.get('value', 0), grouping=False)
                    # A Blockly change on an unassigned variable starts at zero.
                    if op == 'change' and name in assigned:
                        if type(node.get('value', 0)) in (int, float):
                            code = f'{name} += {expression}'
                        else:
                            code = f'{name} = {name} + {value("value", 0)}'
                    else:
                        if op == 'change':
                            expression = f'locals().get({name!r}, 0) + {value("value", 0)}'
                        code = f'{name} = {expression}'
                    assigned.add(name)
                else:
                    method = 'set_variable' if op == 'set' else 'change_variable'
                    code = f'arm.{method}({node["name"]!r}, {value("value", 0)})'
            elif op == 'repeat':
                count = value('count')
                if type(node['count']) is int and node['count'] >= 0:
                    code = f'for _ in range({count}):'
                else:
                    code = f'for _ in arm.repeat({count}):'
            elif op == 'for':
                args = ', '.join(value(key) for key in ('start', 'end', 'step'))
                name = self.names.get(node['name'], f'arm.variables[{node["name"]!r}]')
                code = f'for {name} in arm.inclusive_range({args}):'
            elif op == 'while':
                self.loop_id += 1
                counter = f'_while_{self.loop_id}'
                lines.append(pad + f'{counter} = 0')
                condition = self.condition(node['condition'])
                if node.get('until', False):
                    condition = f'not ({condition})'
                code = f'while {condition}:'
            elif op == 'if':
                lines.append(pad + 'arm.checkpoint()')
                code = f'if {self.condition(node["condition"])}:'
            elif op == 'call':
                code = self.call(node['name'], node.get('args', []))
            elif op == 'wait_until':
                code = f'arm.wait_until(lambda: {value("condition")}, {value("timeout", 10)})'
            elif op == 'print':
                code = f'arm.print_value({value("value", "")})'
            elif op in ('list_set', 'list_remove'):
                items = value('list') if 'list' in node else (
                    self.names.get(node['name'], f'arm.variables.get({node["name"]!r})'))
                args = [items, value('where', 'FROM_START'), value('index', 1)]
                if op == 'list_set':
                    args += [value('mode'), value('value')]
                code = f'arm.{op}({", ".join(args)})'
            elif op == 'checkpoint':
                code = 'arm.checkpoint()'
            else:
                raise safety.ProgramError('SDK_EXPORT_OPERATION', f'无法导出指令 {op!r}。', node.get('id'))
            if node.get('id'):
                # Track generated statement positions without putting Blockly IDs into source.
                self._origins.append(node['id'])
                lines.append(f'@block:{len(self._origins) - 1}')
            lines.append(pad + code)
            if op in ('repeat', 'for', 'while', 'if'):
                key = 'then' if op == 'if' else 'body'
                if op == 'repeat' and type(node['count']) is int and node['count'] >= 0:
                    lines.append(pad + '    arm.check_repeat_step(_)')
                elif op == 'while':
                    lines.append(pad + f'    {counter} = arm.while_step({counter})')
                body_assigned = assigned | ({self.names[node['name']]} if op == 'for' and node['name'] in self.names else set())
                lines.extend(self.statements(node.get(key, []), indent+4, body_assigned))
                if op == 'if' and node.get('else'):
                    lines.append(pad + 'else:')
                    lines.extend(self.statements(node['else'], indent+4, assigned))
        return lines or [pad + 'pass']

    def program(self, project):
        self.loop_id = 0
        self._origins.clear()
        self.line_blocks.clear()
        lines = ['def run(arm):', *self.statements(project.get('program', []))]
        if self.names:
            # Retain the existing diagnostic variable snapshot without making users
            # write dictionary assignments throughout the action program.
            entries = ', '.join(f'{original!r}: {name!r}' for original, name in self.names.items())
            lines += ['', f'    arm.save_variables(locals(), {{{entries}}})']
        for name, function in project.get('functions', {}).items():
            pure = 'return' in function
            parameters = function.get('args', [])
            used = {'arm'}
            arguments = [python_name(parameter, used, '参数') for parameter in parameters]
            signature = ', '.join(['arm', *arguments])
            values = '(' + ', '.join(arguments) + (',' if len(arguments) == 1 else '') + ')'
            lines += ['', '', f'def {self.functions[name]}({signature}):',
                      f'    with arm.function_scope({name!r}, {parameters!r}, {values}, pure={pure}):']
            lines.extend(self.statements(function.get('body', []), 8))
            if pure:
                lines.append(f'        return {self.expression(function["return"], grouping=False)}')
        source = []
        for line in lines:
            if line.startswith('@block:'):
                index = int(line[7:])
                self.line_blocks[len(source) + 1] = self._origins[index]
            else:
                source.append(line)
        self.source = '\n'.join(source)
        return self.source


def class_source(cls, exclude=()):
    source = inspect.getsource(cls)
    if not exclude:
        return source
    methods = ast.parse(source).body[0].body
    lines = source.splitlines(keepends=True)
    for node in reversed(methods):
        if isinstance(node, ast.FunctionDef) and node.name in exclude:
            del lines[node.lineno-1:node.end_lineno]
    return ''.join(lines)


def used_methods(source, class_name, roots):
    """Include the requested methods and their self.method dependencies."""
    node = next(node for node in ast.parse(source).body
                if isinstance(node, ast.ClassDef) and node.name == class_name)
    methods = {method.name: method for method in node.body if isinstance(method, ast.FunctionDef)}
    required = set()
    remaining = set(roots) & methods.keys()
    while remaining:
        name = remaining.pop()
        required.add(name)
        for call in ast.walk(methods[name]):
            if (isinstance(call, ast.Attribute) and isinstance(call.value, ast.Name)
                    and call.value.id == 'self' and call.attr in methods and call.attr not in required):
                remaining.add(call.attr)
    lines = source.splitlines(keepends=True)
    for name, method in reversed(methods.items()):
        if name not in required:
            start = min([method.lineno, *(item.lineno for item in method.decorator_list)]) - 1
            if not lines[start - 1].strip():
                start -= 1
            del lines[start:method.end_lineno]
    return ''.join(lines)


def program_methods(program):
    calls = (node for node in ast.walk(ast.parse(program))
             if isinstance(node, ast.Attribute) and isinstance(node.value, ast.Name) and node.value.id == 'arm')
    return tuple(dict.fromkeys(node.attr for node in sorted(calls, key=lambda node: (node.lineno, node.col_offset))))


def action_class(source, class_name, actions):
    """Place the program's methods first, then the helpers they call."""
    cls = next(node for node in ast.parse(source).body
               if isinstance(node, ast.ClassDef) and node.name == class_name)
    lines = source.splitlines(keepends=True)
    methods = {}
    for method in cls.body:
        start = min([method.lineno, *(item.lineno for item in method.decorator_list)])
        methods[method.name] = ''.join(lines[start - 1:method.end_lineno]).rstrip()
    direct = [methods.pop(name) for name in actions if name in methods]
    header = ''.join(lines[cls.lineno - 1:cls.body[0].lineno - 1]).rstrip()
    helpers = '\n\n'.join(methods.values())
    if direct:
        heading = '# run() 通过 arm 调用这些方法，self 代表当前机械臂。'
        action_code = '\n'.join((heading, header, '\n\n'.join(direct),
                                 '', '    ' + SUPPORT_HEADER, helpers))
    else:
        action_code = '\n'.join((SUPPORT_HEADER, header, helpers))
    support = ''.join(lines[:cls.lineno - 1] + lines[cls.end_lineno:]).strip()
    return action_code, support


def native_joint_ops(project):
    """Select native execution only for bounded, literal joint programs."""
    if project.get('functions'):
        return None
    found = set()

    def literal(value):
        return type(value) in (str, int, float) or (isinstance(value, list) and all(literal(item) for item in value))

    def visit(nodes):
        for node in nodes:
            op = node['op']
            if op not in NATIVE_JOINT_OPERATIONS or node.get('breakpoint'):
                return False
            if op in ('repeat', 'print', 'checkpoint'):
                fields = {'repeat': ('count',), 'print': ('value',), 'checkpoint': ()}[op]
            elif op == 'movej':
                fields = ('pose',) if 'pose' in node else ('q',)
            else:
                fields = COMMANDS[op][1]
            optional = MOTION_OPTIONS.get(op, ())
            if set(node) - {'id', 'op', 'breakpoint', *fields, *optional, *({'body'} if op == 'repeat' else ())}:
                return False
            if not all(literal(node.get(key)) for key in fields):
                return False
            if not all(key not in node or literal(node[key]) for key in optional):
                return False
            if op == 'repeat' and not visit(node.get('body', [])):
                return False
            found.add(op)
        return True

    return found if visit(project.get('program', [])) and found & JOINT_OPERATIONS else None


def sources(module, names):
    source = inspect.getsource(module)
    return '\n'.join(ast.get_source_segment(source, node)
                     for node in ast.parse(source).body
                     if (isinstance(node, ast.FunctionDef) and node.name in names)
                     or (isinstance(node, ast.Assign) and any(
                         isinstance(target, ast.Name) and target.id in names for target in node.targets)))


def implementation(robot, program, *, linked=False):
    driver_module = nero if robot == 'nero' else piper_x
    driver_cls = nero.NeroDriver if robot == 'nero' else piper_x.PiperXDriver
    can_source = (config.ROOT/'scripts/can_tools.py').read_text(encoding='utf-8')
    can_statements = ast.parse(can_source).body
    can_functions = {'CanError', 'run_command', 'read_text', 'valid_name', 'inventory',
                     'matches', 'resolve_binding', 'check_binding'}
    can_code = '\n\n'.join(ast.get_source_segment(can_source, node)
                           for node in can_statements if getattr(node, 'name', None) in can_functions)
    driver_parts = [class_source(driver_cls)]
    if robot != 'nero':
        driver_parts.insert(0, class_source(piper_x.ReceiveOnlyCAN))
    template = (config.ROOT/'backend/sdk_script_runtime.py.template').read_text(encoding='utf-8')
    imports, runtime = template.split('# SDK_EXPORT_RUNTIME\n', 1)
    if linked:
        # The shorter SDK edition inherits the installed driver checks while showing
        # the very same unit conversions that are used to issue SDK commands.
        driver = driver_cls.__name__
        grip = '_write_gripper' if robot == 'nero' else '_write_gripper_target'
        methods = [driver_cls._write_joint_target, getattr(driver_cls, grip)]
        adapter = '\n\n'.join(inspect.getsource(method).rstrip() for method in methods)
        action_code = f"""import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path.cwd()))
from backend.agilex_blocks import Arm as BaseArm
from backend.drivers.{driver_module.__name__.split('.')[-1]} import {driver} as BaseDriver
from backend.safety import ProgramError, finite


class {driver}(BaseDriver):
{adapter}
"""
        dependencies = """from backend.config import Settings
from backend.kinematics import Kinematics
from backend.drivers.mock import MockDriver
from backend.safety import SDK_SPEED_MAX
from backend.sdk_export import load_sdk
from scripts.can_tools import CanError, check_binding, inventory, valid_name
"""
        runtime = runtime.replace('# SDK_ARM_CLASS', """class Arm(BaseArm):
    def __init__(self, driver, settings, *, preview):
        super().__init__(driver, settings, preview=preview, kin=Kinematics(), poses=POSES)
""")
        return action_code, '\n'.join((imports, dependencies, runtime))

    runtime = runtime.replace('# SDK_ARM_CLASS', inspect.getsource(Arm))
    methods = program_methods(program)
    runtime = used_methods(runtime, 'Arm', {'__init__', *methods})
    action_code, runtime = action_class(runtime, 'Arm', methods)
    if 'function_scope' in methods:
        action_code = 'from contextlib import contextmanager\n\n' + action_code
    method_names = set(methods)
    needs_inverse = bool(method_names & {'move_j_xyz', 'move_linear', 'move_to_pose_linear', 'shift', 'rotate', 'rotate_quaternion', 'pose_reference'})
    # An expression returning a recorded/offset pose may also request inverse kinematics.
    if 'move_j' in method_names and method_names & {'variable', 'function_value', 'calculate', 'save_variables'}:
        needs_inverse = True
    kin = class_source(kinematics.Kinematics, ('__init__', 'elbow_geometry', 'elbow_ik', '_virtual_ik'))
    kin_methods = {'fk', 'pose', 'ik'} if needs_inverse else {'fk', 'pose'}
    plan = inspect.getsource(planner.Planner)
    plan_methods = {'__init__', 'joint', 'zero', 'linear', 'linear_intent'} if needs_inverse else {'__init__', 'joint', 'zero'}
    return action_code, '\n\n'.join((
        imports, inspect.getsource(load_sdk),
        sources(safety, {'JOINT_LIMIT_PADDING_DEG', 'JOINT_LIMIT_EPSILON_DEG',
                                  'SDK_SPEED_MAX', 'sdk_speed_percent',
                                  'software_joint_limits', 'sdk_joint_limits'}),
        inspect.getsource(safety.ProgramError), inspect.getsource(safety.finite),
        inspect.getsource(config.Settings), used_methods(kin, 'Kinematics', kin_methods),
        inspect.getsource(safety.Safety), 'DT = .02', used_methods(plan, 'Planner', plan_methods),
        class_source(interpreter.Context, ('walk',)),
        inspect.getsource(interpreter.motion_target), sources(base, {'FAULT_FLAGS'}),
        '@dataclass\n' + class_source(base.ArmState).removeprefix('@dataclass\n'),
        inspect.getsource(mock.MockDriver),
        sources(driver_module, {'FRAME', 'FRESH_S', 'REQUIRED_IDS', 'JOINT_IDS', 'FLANGE_IDS', 'MOTOR_IDS', 'SAFETY_IDS'}),
        '\n\n'.join(driver_parts), can_code, runtime,
    ))


def render_sdk_python(project, *, compact=True, linked=False, compiler=None):
    robot = project.get('robot_id', 'piper')
    if robot not in SUPPORTED_ROBOTS:
        raise safety.ProgramError('SDK_EXPORT_ROBOT', '直调 SDK 导出支持 PiPER、PiPER X 和 NERO。')
    interpreter.validate_project(project, robot)
    settings = config.load_settings(robot)
    kin = kinematics.Kinematics(settings.tcp_mm, robot_id=robot)
    binding = connections.load_connections()['robots'][robot]
    profile_path = connections.project_profile(binding['hardware_profile'])
    profile = profile_path.read_text(encoding='utf-8') if profile_path.is_file() else None
    reference = piper_x.PIPER_SOURCES[robot] if robot in piper_x.PIPER_SOURCES else (
        config.ROOT/'frontend/public'/kin.profile['urdf'].lstrip('/'))
    compiler = compiler or Compiler(project.get('functions', {}), project.get('program', []))
    program = compiler.program(project)
    native = native_joint_ops(project) if compact else None
    if native:
        return render_joint_script(project, program, native, settings, kin, binding, profile, reference)
    constants = {
        'ROBOT_ID': robot, 'PROJECT_NAME': project.get('name', '新工程'),
        'STATION_ACTIONS': sorted(set(program_methods(program)) & {'play_trajectory','capture_rgbd','read_obb','is_holding'}),
        'POSES': interpreter.without_pose_images(project).get('poses', {}),
        'GRIPPER_EFFORT_UNIT': project.get('gripper_effort_unit'),
        'USES_GRIPPER': _uses_gripper(project.get('program', [])) or any(
            _uses_gripper(f.get('body', [])) for f in project.get('functions', {}).values()),
        'CAN_BINDING': {k: binding[k] for k in ('interface', 'bitrate', 'match')},
        'HARDWARE_PROFILE_JSON': profile,
        'MODEL_SHA256': sha256(reference.read_bytes()).hexdigest(),
        'MODEL': kin.profile, 'SETTINGS': settings.model_dump(),
        'JOINT_ORIGINS': kin.origins.tolist(), 'JOINT_AXES': kin.axes.tolist(),
        'JOINT_LOWER': kin.lower.tolist(), 'JOINT_UPPER': kin.upper.tolist(),
        'TCP_TRANSFORM': kin.tcp.tolist(),
    }
    heading = ('#!/usr/bin/env python3\n'
               '# 在 run() 里修改动作。关节角用度，末端位置用毫米。\n'
               '# set_speed(30) 表示 SDK 的 30% 速度档，真机最高 50%。\n')
    editable = editable_header(constants.pop('ROBOT_ID'), constants.pop('PROJECT_NAME'),
                               constants.pop('POSES'))
    metadata = '\n'.join(f'{key} = {pformat(value, width=100, sort_dicts=False)}'
                         for key, value in constants.items())
    action_code, support = implementation(robot, program, linked=linked)
    source = '\n\n'.join((heading + editable + '\n', program, action_code,
                          '# ==== 工位、硬件和 CAN 配置 ====', metadata, support))
    compile(source, '<sdk-export>', 'exec')
    return source


def render_joint_script(project, program, ops, settings, kin, binding, profile, reference):
    driver = nero if kin.robot_id == 'nero' else piper_x
    status_ids = driver.SAFETY_IDS if kin.robot_id == 'nero' else (0x2A1, *driver.MOTOR_IDS)
    feedback_ids = tuple(dict.fromkeys((*driver.JOINT_IDS, *(value for value in status_ids if value != 0x2A8))))
    used_poses = {node.args[0].value for node in ast.walk(ast.parse(program))
                  if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute) and node.func.attr == 'move_j'
                  and node.args and isinstance(node.args[0], ast.Constant) and isinstance(node.args[0].value, str)}
    poses = project.get('poses', {})
    if missing := used_poses - poses.keys():
        raise safety.ProgramError('POSE_MISSING', f'找不到姿态 {sorted(missing)[0]}。')
    editable = {'ROBOT_ID': kin.robot_id, 'PROJECT_NAME': project.get('name', '新工程'),
                'POSES': {name: pose['q'] for name, pose in poses.items() if name in used_poses}}
    try:
        profile_data = json.loads(profile) if profile is not None else None
    except ValueError:
        profile_data = None
    profile_fields = ('robot_id', 'sdk_version', 'firmware_version', 'firmware_profile',
                      'firmware_speed', 'commissioned', 'model_sha256', 'operator', 'checks')
    station = {
        'CAN_INTERFACE': binding['interface'], 'CAN_BITRATE': binding['bitrate'], 'CAN_MATCH': binding['match'],
        'PROFILE': {key: profile_data[key] for key in profile_fields if key in profile_data}
                   if isinstance(profile_data, dict) else None,
        'MODEL_SHA256': sha256(reference.read_bytes()).hexdigest(),
        'JOINT_LIMITS': list(zip(*(bound.tolist() for bound in safety.software_joint_limits(kin.lower, kin.upper)))),
        'JOINT_LIMIT_EPSILON_DEG': safety.JOINT_LIMIT_EPSILON_DEG,
        'INITIAL_Q': kin.profile['initial_q'], 'JOINT_TOLERANCE': settings.tolerance,
        'ARRIVAL_TIMEOUT': settings.arrival_timeout, 'MAX_RUNTIME': settings.max_runtime,
        'MAX_ITERATIONS': settings.max_iterations,
        'FEEDBACK_IDS': feedback_ids, 'FAULT_FLAGS': base.FAULT_FLAGS,
    }
    for action in ('home', 'rest', 'zero'):
        if action in ops:
            station[action.upper() + '_Q'] = kin.profile[action + '_q']
    template = (config.ROOT/'backend/sdk_joint_script.py.template').read_text(encoding='utf-8')
    methods = program_methods(program)
    template = used_methods(template, 'JointArm', {'__init__', 'receive', 'wait_ready', 'close', *methods})
    action_code, support = action_class(template, 'JointArm', methods)
    source = '\n\n'.join((
        '#!/usr/bin/env python3\n# 在 run() 里修改动作。关节角用度，真机 SDK 速度最高 50%。',
        editable_header(editable['ROBOT_ID'], editable['PROJECT_NAME'], editable['POSES']) + '\n',
        program,
        action_code,
        '# ==== 工位、硬件和 CAN 配置 ====\n' + '\n'.join(f'{key} = {pformat(value, width=100, sort_dicts=False)}'
                                                        for key, value in station.items()),
        sources(safety, {'SDK_SPEED_MAX', 'sdk_speed_percent'}),
        inspect.getsource(safety.ProgramError),
        inspect.getsource(load_sdk),
        support,
    ))
    compile(source, '<sdk-joint-export>', 'exec')
    return source


def _uses_gripper(nodes):
    return any(node['op'] == 'gripper' or any(_uses_gripper(node.get(key, []))
                                        for key in ('body', 'then', 'else')) for node in nodes)
