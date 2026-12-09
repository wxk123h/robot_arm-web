"""Compile Blockly project instructions to an editable SDK script."""

import ast
import inspect
import json
from hashlib import sha256
from pprint import pformat

from . import config, connections, interpreter, kinematics, planner, safety
from .drivers import base, mock, nero, piper_x


SUPPORTED_ROBOTS = ('piper', 'piper_x', 'nero')
COMMANDS = {
    'enable': ('enable', ()),
    'disable': ('disable', ()),
    'home': ('home', ()),
    'zero': ('zero', ()),
    'rest': ('rest', ()),
    'speed': ('set_speed', ('value',)),
    'joint': ('move_joint', ('joint', 'angle')),
    'relative_joint': ('move_joint_by', ('joint', 'angle')),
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
    'movel': ('rpy', 'speed'), 'linear_pose': ('offset', 'speed'),
    'shift': ('frame', 'speed'), 'rotate': ('frame', 'speed'), 'gripper': ('effort',),
}
JOINT_OPERATIONS = {'movej', 'joint', 'relative_joint', 'home', 'zero', 'rest'}
NATIVE_JOINT_OPERATIONS = JOINT_OPERATIONS | {'enable', 'speed', 'repeat', 'wait', 'print', 'checkpoint'}


class Compiler:
    def __init__(self, functions):
        self.functions = {name: f'function_{i}' for i, name in enumerate(functions, 1)}
        self.returning = {name for name, definition in functions.items() if 'return' in definition}

    def call(self, name, args):
        if name not in self.functions:
            raise safety.ProgramError('UNDEFINED_FUNCTION', f'函数 {name!r} 未定义。')
        arguments = ', '.join(['arm', *(self.expression(arg) for arg in args)])
        return f'{self.functions[name]}({arguments})'

    def expression(self, value, depth=0):
        if depth > 24:
            raise safety.ProgramError('EXPRESSION_DEPTH', '表达式嵌套过深。')
        if isinstance(value, list):
            return '[' + ', '.join(self.expression(item, depth+1) for item in value) + ']'
        if not isinstance(value, dict):
            return repr(value)
        if 'var' in value:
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
            return '(' + f' {op} '.join(f'arm.boolean({arg})' for arg in args) + ')'
        if op == 'not':
            if len(args) != 1:
                raise safety.ProgramError('BOOLEAN_ARGS', '非需要一个布尔条件。')
            return f'(not arm.boolean({args[0]}))'
        return 'arm.calculate(' + ', '.join([repr(op), *args]) + ')'

    def statements(self, nodes, indent=4):
        lines = []
        pad = ' ' * indent
        for node in nodes:
            op = node['op']

            def value(key, default=None):
                return self.expression(node.get(key, default))

            if node.get('breakpoint'):
                lines.append(pad + 'arm.breakpoint()')
            if op in COMMANDS or op == 'movej':
                method, fields = COMMANDS.get(op, ('move_j', ('pose',) if 'pose' in node else ('q',)))
                args = [value(key) for key in fields]
                args.extend(f'{key}={value(key)}' for key in MOTION_OPTIONS.get(op, ()) if key in node)
                code = f'arm.{method}({", ".join(args)})'
            elif op in ('set', 'change'):
                method = 'set_variable' if op == 'set' else 'change_variable'
                code = f'arm.{method}({node["name"]!r}, {value("value", 0)})'
            elif op == 'repeat':
                code = f'for _ in arm.repeat({value("count")}):'
            elif op == 'for':
                args = ', '.join(value(key) for key in ('start', 'end', 'step'))
                code = f'for arm.variables[{node["name"]!r}] in arm.inclusive_range({args}):'
            elif op == 'while':
                code = f'for _ in arm.while_condition(lambda: {value("condition")}, until={node.get("until", False)!r}):'
            elif op == 'if':
                code = f'if arm.condition(lambda: {value("condition")}):'
            elif op == 'call':
                code = self.call(node['name'], node.get('args', []))
            elif op == 'wait_until':
                code = f'arm.wait_until(lambda: {value("condition")}, {value("timeout", 10)})'
            elif op == 'print':
                code = f'arm.print_value({value("value", "")})'
            elif op in ('list_set', 'list_remove'):
                items = value('list') if 'list' in node else f'arm.variables.get({node["name"]!r})'
                args = [items, value('where', 'FROM_START'), value('index', 1)]
                if op == 'list_set':
                    args += [value('mode'), value('value')]
                code = f'arm.{op}({", ".join(args)})'
            elif op == 'checkpoint':
                code = 'arm.checkpoint()'
            else:
                raise safety.ProgramError('SDK_EXPORT_OPERATION', f'无法导出指令 {op!r}。', node.get('id'))
            lines.append(pad + code)
            if op in ('repeat', 'for', 'while', 'if'):
                key = 'then' if op == 'if' else 'body'
                lines.extend(self.statements(node.get(key, []), indent+4))
                if op == 'if' and node.get('else'):
                    lines.append(pad + 'else:')
                    lines.extend(self.statements(node['else'], indent+4))
        return lines or [pad + 'pass']

    def program(self, project):
        lines = ['def run(arm):', *self.statements(project.get('program', []))]
        for name, function in project.get('functions', {}).items():
            pure = 'return' in function
            lines += ['', '', f'def {self.functions[name]}(arm, *args):',
                      f'    with arm.function_scope({name!r}, {function.get("args", [])!r}, args, pure={pure}):']
            lines.extend(self.statements(function.get('body', []), 8))
            if pure:
                lines.append(f'        return {self.expression(function["return"])}')
        return '\n'.join(lines)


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
    return {node.attr for node in ast.walk(ast.parse(program))
            if isinstance(node, ast.Attribute) and isinstance(node.value, ast.Name) and node.value.id == 'arm'}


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


def implementation(robot, program):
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
    methods = program_methods(program)
    runtime = used_methods(runtime, 'Arm', {'__init__', *methods})
    needs_inverse = bool(methods & {'move_linear', 'move_to_pose_linear', 'shift', 'rotate', 'pose_reference'})
    # An expression returning a recorded/offset pose may also request inverse kinematics.
    if 'move_j' in methods and methods & {'variable', 'function_value', 'calculate'}:
        needs_inverse = True
    kin = class_source(kinematics.Kinematics, ('__init__', 'elbow_geometry', 'elbow_ik', '_virtual_ik'))
    kin_methods = {'fk', 'pose', 'ik'} if needs_inverse else {'fk', 'pose'}
    plan = inspect.getsource(planner.Planner)
    plan_methods = {'__init__', 'joint', 'zero', 'linear'} if needs_inverse else {'__init__', 'joint', 'zero'}
    return '\n\n'.join((
        imports, sources(safety, {'JOINT_LIMIT_PADDING_DEG', 'JOINT_LIMIT_EPSILON_DEG',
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


def render_sdk_python(project):
    robot = project.get('robot_id', 'piper')
    if robot not in SUPPORTED_ROBOTS:
        raise safety.ProgramError('SDK_EXPORT_ROBOT', '直调 SDK 导出支持 PiPER、PiPER X 和 NERO。')
    interpreter.validate_project(project, robot, allow_grasp=False)
    settings = config.load_settings(robot)
    kin = kinematics.Kinematics(settings.tcp_mm, robot_id=robot)
    binding = connections.load_connections()['robots'][robot]
    profile_path = connections.project_profile(binding['hardware_profile'])
    profile = profile_path.read_text(encoding='utf-8') if profile_path.is_file() else None
    reference = piper_x.PIPER_SOURCES[robot] if robot in piper_x.PIPER_SOURCES else (
        config.ROOT/'frontend/public'/kin.profile['urdf'].lstrip('/'))
    program = Compiler(project.get('functions', {})).program(project)
    native = native_joint_ops(project)
    if native:
        return render_joint_script(project, program, native, settings, kin, binding, profile, reference)
    constants = {
        'ROBOT_ID': robot, 'PROJECT_NAME': project.get('name', '新工程'),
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
    heading = '#!/usr/bin/env python3\n# Edit POSES and run(). Joint angles are in degrees. TCP positions are in mm.\n'
    editable = '\n'.join(f'{key} = {pformat(constants.pop(key), width=100, sort_dicts=False)}'
                         for key in ('ROBOT_ID', 'PROJECT_NAME', 'POSES'))
    metadata = '\n'.join(f'{key} = {pformat(value, width=100, sort_dicts=False)}'
                         for key, value in constants.items())
    source = '\n\n'.join((heading + editable, program, '# SDK support and station settings', metadata,
                          implementation(robot, program)))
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
    template = used_methods(template, 'JointArm', {
        '__init__', 'receive', 'wait_ready', 'close', *program_methods(program),
    })
    source = '\n\n'.join((
        '#!/usr/bin/env python3\n# 编辑 POSES 和 run()。关节角度为度，运动轨迹由 SDK 和机械臂控制器执行。',
        '\n'.join(f'{key} = {pformat(value, width=100, sort_dicts=False)}' for key, value in editable.items()),
        program,
        '# 机型与工位参数\n' + '\n'.join(f'{key} = {pformat(value, width=100, sort_dicts=False)}'
                                         for key, value in station.items()),
        template,
    ))
    compile(source, '<sdk-joint-export>', 'exec')
    return source


def _uses_gripper(nodes):
    return any(node['op'] == 'gripper' or any(_uses_gripper(node.get(key, []))
                                        for key in ('body', 'then', 'else')) for node in nodes)
