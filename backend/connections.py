"""Project-local CAN assignments shared by startup and the browser.

This module uses only the Python standard library and never opens a CAN socket.
"""
import argparse
import copy
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ROBOT_IDS = ('piper', 'piper_x', 'nero', 'midi')
INTERFACE_PATTERN = re.compile(r'[A-Za-z][A-Za-z0-9_-]{0,14}')


class ConnectionConfigError(ValueError):
    pass


def default_connections():
    return {
        'schema': 1,
        'default_robot': 'piper',
        'robots': {
            robot_id: {
                'interface': '',
                'bitrate': 1_000_000,
                'hardware_profile': f'config/hardware/{robot_id}.json',
                'match': {},
            } for robot_id in ROBOT_IDS
        },
    }


def validate_interface(value, allow_empty=False):
    if not isinstance(value, str) or (not value and not allow_empty):
        raise ConnectionConfigError('CAN 接口名不能为空。请先绑定接口或显式传入 --can。')
    if value and not INTERFACE_PATTERN.fullmatch(value):
        raise ConnectionConfigError('CAN 接口名需为 1～15 个字母、数字、下划线或连字符，并以字母开头。')
    return value


def project_profile(value, root=ROOT):
    if not isinstance(value, str) or not value or any(ord(c) < 32 for c in value):
        raise ConnectionConfigError('hardware_profile 需为有效的项目相对路径。')
    path = Path(value)
    if path.is_absolute() or '..' in path.parts:
        raise ConnectionConfigError('connections.json 中的 hardware_profile 必须位于项目内。')
    resolved = (root / path).resolve()
    if not resolved.is_relative_to(root.resolve()):
        raise ConnectionConfigError('hardware_profile 解析到项目目录之外。')
    return resolved


def load_connections(root=ROOT):
    path = root / 'config/connections.json'
    data = default_connections()
    if not path.exists():
        return data
    try:
        stored = json.loads(path.read_text())
    except (OSError, ValueError) as exc:
        raise ConnectionConfigError(f'无法读取 config/connections.json：{exc}') from exc
    if not isinstance(stored, dict) or stored.get('schema') != 1:
        raise ConnectionConfigError('connections.json 的 schema 必须为 1。')
    if stored.get('default_robot') not in ROBOT_IDS:
        raise ConnectionConfigError('default_robot 必须为 piper、piper_x、nero 或 midi。')
    robots = stored.get('robots')
    if isinstance(robots, dict) and set(robots)=={'piper','nero','midi'}:
        robots['piper_x']=copy.deepcopy(data['robots']['piper_x'])
    if not isinstance(robots, dict) or set(robots) != set(ROBOT_IDS):
        raise ConnectionConfigError('robots 需完整包含各支持机型的配置。')
    interfaces = set()
    for robot_id in ROBOT_IDS:
        entry = robots[robot_id]
        if not isinstance(entry, dict):
            raise ConnectionConfigError(f'{robot_id} 连接配置需为对象。')
        interface = validate_interface(entry.get('interface'), allow_empty=True)
        if interface and interface in interfaces:
            raise ConnectionConfigError('多个机械臂不能绑定相同的 CAN 接口名。')
        interfaces.add(interface)
        if type(entry.get('bitrate')) is not int or entry['bitrate'] != 1_000_000:
            raise ConnectionConfigError('当前支持的机械臂的 CAN bitrate 均需为 1000000。')
        project_profile(entry.get('hardware_profile'), root)
        match = entry.get('match')
        if not isinstance(match, dict):
            raise ConnectionConfigError(f'{robot_id} 的 match 需为对象。')
        for key, value in match.items():
            if not isinstance(key, str) or any(ord(c) < 32 for c in key):
                raise ConnectionConfigError('设备匹配字段名称无效。')
            if not isinstance(value, (str, int, type(None))) or isinstance(value, bool):
                raise ConnectionConfigError('设备匹配字段需为字符串、整数或 null。')
            if isinstance(value, str) and any(ord(c) < 32 for c in value):
                raise ConnectionConfigError('设备匹配字段不能包含控制字符。')
    return copy.deepcopy(stored)


def resolve_launch(robot_id=None, hardware=False, allow_motion=False, interface=None,
                   profile=None, root=ROOT):
    config = load_connections(root)
    robot_id = robot_id or config['default_robot']
    if robot_id not in ROBOT_IDS:
        raise ConnectionConfigError('机械臂型号必须为 piper、piper_x、nero 或 midi。')
    entry = config['robots'][robot_id]
    selected_interface = entry['interface'] if interface is None else interface
    validate_interface(selected_interface, allow_empty=not hardware)
    if profile is None:
        profile_path = project_profile(entry['hardware_profile'], root)
    else:
        if not profile or any(ord(c) < 32 for c in profile):
            raise ConnectionConfigError('--profile 路径无效。')
        explicit = Path(profile).expanduser()
        profile_path = explicit.resolve() if explicit.is_absolute() else (root / explicit).resolve()
    if allow_motion and not profile_path.is_file():
        raise ConnectionConfigError(f'缺少实际硬件验收配置 {profile_path}，请根据 example 文件填写。')
    return {
        'robot_id': robot_id,
        'interface': selected_interface,
        'bitrate': entry['bitrate'],
        'profile': str(profile_path),
        'hardware_requested': bool(hardware),
        'allow_motion': bool(allow_motion),
        'interface_source': 'command_line' if interface is not None else 'config/connections.json',
        'profile_source': 'command_line' if profile is not None else 'config/connections.json',
    }


def profile_summary(path):
    result = {'exists': path.is_file(), 'commissioned': False}
    if result['exists']:
        try:
            data = json.loads(path.read_text())
            result['commissioned'] = isinstance(data, dict) and data.get('commissioned') is True
        except (OSError, ValueError):
            result['error'] = '硬件验收配置无法读取或 JSON 格式错误。'
    return result


def connection_metadata(robot_id, mode='sim', startup_hardware=None,
                        startup_robot_id=None, root=ROOT):
    runtime_id = getattr(startup_hardware, 'robot_id', startup_robot_id) if startup_hardware else None
    actual_profile = os.getenv('PIPER_PROFILE') if startup_hardware else None
    runtime = {
        'hardware_requested': startup_hardware is not None,
        'robot_id': runtime_id,
        'interface': getattr(startup_hardware, 'can_name', None),
        'profile': actual_profile,
        'mode': mode,
        'motion_allowed': bool(startup_hardware and startup_hardware.allow_motion),
        'active_for_selected': startup_hardware is not None and runtime_id == robot_id,
    }
    if actual_profile:
        runtime.update(profile_summary(Path(actual_profile)))
    try:
        entry = load_connections(root)['robots'][robot_id]
        path = project_profile(entry['hardware_profile'], root)
        return {
            'robot_id': robot_id,
            'configured_interface': entry['interface'],
            'bitrate': entry['bitrate'],
            'hardware_profile': entry['hardware_profile'],
            'match': entry['match'],
            'bound': bool(entry['interface'] and entry['match']),
            'profile': profile_summary(path),
            'runtime': runtime,
        }
    except (ConnectionConfigError, KeyError) as exc:
        return {
            'robot_id': robot_id, 'configured_interface': '', 'bitrate': 1_000_000,
            'hardware_profile': '', 'match': {}, 'bound': False,
            'profile': {'exists': False, 'commissioned': False},
            'runtime': runtime, 'error': str(exc),
        }


def main():
    parser = argparse.ArgumentParser(description='解析网页启动的本地连接配置；不修改 CAN。')
    parser.add_argument('--robot', default=None)
    parser.add_argument('--can', dest='interface', default=None)
    parser.add_argument('--profile', default=None)
    parser.add_argument('--hardware', action='store_true')
    parser.add_argument('--allow-motion', action='store_true')
    parser.add_argument('--lines', action='store_true')
    args = parser.parse_args()
    try:
        result = resolve_launch(args.robot, args.hardware or args.allow_motion,
                                args.allow_motion, args.interface, args.profile)
    except ConnectionConfigError as exc:
        print(str(exc), file=sys.stderr)
        return 2
    if args.lines:
        print(result['robot_id'])
        print(result['interface'])
        print(result['profile'])
    else:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
