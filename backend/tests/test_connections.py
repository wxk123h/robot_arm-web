"""Startup/config integration tests; all interfaces and profiles are fixtures."""
import importlib
import json
import os
import shutil
import subprocess
from pathlib import Path
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from backend.connections import (
    ConnectionConfigError, connection_metadata, default_connections,
    load_connections, resolve_launch,
)
from backend.runtime import Runtime


def write_connections(root, **entry):
    data = default_connections()
    data['robots']['piper'].update(entry)
    path = root/'config/connections.json'
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data))
    return data


def test_default_sim_needs_no_can_binding(tmp_path):
    result = resolve_launch(root=tmp_path)
    assert result['robot_id'] == 'piper'
    assert result['interface'] == ''
    assert result['hardware_requested'] is False
    with pytest.raises(ConnectionConfigError, match='接口名不能为空'):
        resolve_launch(hardware=True, root=tmp_path)


def test_selected_robot_mapping_and_explicit_overrides(tmp_path):
    data = write_connections(tmp_path, interface='can_piper', match={'device_path':'/devices/usb-fixture'})
    data['default_robot'] = 'nero'
    data['robots']['nero']['interface'] = 'can_nero'
    (tmp_path/'config/connections.json').write_text(json.dumps(data))
    assert resolve_launch(hardware=True, root=tmp_path)['interface'] == 'can_nero'
    resolved = resolve_launch('piper', True, interface='can_test', profile='/tmp/explicit-profile.json', root=tmp_path)
    assert resolved['interface'] == 'can_test'
    assert resolved['profile'] == '/tmp/explicit-profile.json'
    assert resolved['interface_source'] == 'command_line'
    assert load_connections(tmp_path)['robots']['piper']['interface'] == 'can_piper'


@pytest.mark.parametrize('interface', ['can0;exit', 'a'*16, '../can0', 'can 0', 'can0\nother'])
def test_invalid_interface_is_rejected(tmp_path, interface):
    with pytest.raises(ConnectionConfigError):
        resolve_launch(interface=interface, hardware=True, root=tmp_path)


@pytest.mark.parametrize('profile', ['/tmp/outside.json', '../outside.json', 'config/../outside.json'])
def test_configured_profile_stays_inside_project(tmp_path, profile):
    write_connections(tmp_path, hardware_profile=profile)
    with pytest.raises(ConnectionConfigError):
        load_connections(tmp_path)


def test_symlink_cannot_escape_project(tmp_path):
    outside = tmp_path.parent/'outside-hardware-fixture'
    outside.mkdir(exist_ok=True)
    (tmp_path/'linked').symlink_to(outside, target_is_directory=True)
    write_connections(tmp_path, hardware_profile='linked/piper.json')
    with pytest.raises(ConnectionConfigError):
        load_connections(tmp_path)


def test_duplicate_and_bad_bitrate_rejected(tmp_path):
    data = write_connections(tmp_path, interface='can_robot')
    data['robots']['midi']['interface'] = 'can_robot'
    (tmp_path/'config/connections.json').write_text(json.dumps(data))
    with pytest.raises(ConnectionConfigError, match='相同'):
        load_connections(tmp_path)
    data['robots']['midi']['interface'] = ''
    data['robots']['piper']['bitrate'] = 500000
    (tmp_path/'config/connections.json').write_text(json.dumps(data))
    with pytest.raises(ConnectionConfigError, match='1000000'):
        load_connections(tmp_path)


def test_allow_motion_requires_actual_profile(tmp_path):
    write_connections(tmp_path, interface='can_piper')
    with pytest.raises(ConnectionConfigError, match='缺少实际'):
        resolve_launch(hardware=True, allow_motion=True, root=tmp_path)
    path = tmp_path/'config/hardware/piper.json'
    path.parent.mkdir(parents=True)
    path.write_text('{"commissioned":false}')
    # Startup resolution checks the file; create_hardware enforces commissioning.
    assert resolve_launch(hardware=True, allow_motion=True, root=tmp_path)['profile'] == str(path)


def test_motion_settings_canonical_priority_and_legacy_fallback(tmp_path, monkeypatch):
    import backend.config as cfg
    monkeypatch.setattr(cfg, 'ROOT', tmp_path)
    (tmp_path/'config.json').write_text('{"speed":41}')
    assert cfg.load_settings().speed == 41
    path = cfg.settings_path()
    path.parent.mkdir(parents=True)
    path.write_text('{"speed":52}')
    assert cfg.load_settings().speed == 52
    assert cfg.settings_path('nero') == tmp_path/'config/robots/nero.json'


def test_legacy_sim_workspace_expands_and_custom_bounds_are_preserved(tmp_path, monkeypatch):
    import backend.config as cfg
    monkeypatch.setattr(cfg, 'ROOT', tmp_path)
    path = cfg.student_settings_path('piper')
    path.parent.mkdir(parents=True)
    data = {'speed': 44, 'table_z': -85, 'workspace_min': [-600, -600, -100], 'workspace_max': [600, 600, 700]}
    path.write_text(json.dumps(data))
    loaded = cfg.load_student_settings('piper')
    assert loaded.workspace_min == [-800, -800, -680] and loaded.workspace_max == [800, 800, 920]
    assert loaded.table_z == -85 and loaded.speed == 44 and json.loads(path.read_text()) == data

    data['workspace_max'] = [500, 510, 650]
    path.write_text(json.dumps(data))
    loaded = cfg.load_student_settings('piper')
    assert loaded.workspace_min == data['workspace_min'] and loaded.workspace_max == data['workspace_max']
    data.pop('workspace_min')
    path.write_text(json.dumps(data))
    loaded = cfg.load_student_settings('piper')
    assert loaded.workspace_min == [-800, -800, -680] and loaded.workspace_max == data['workspace_max']


def test_metadata_keeps_startup_hardware_identity_and_hides_profile_contents(tmp_path, monkeypatch):
    write_connections(tmp_path, interface='can_piper', match={'serial':'fixture-serial'})
    path = tmp_path/'config/hardware/piper.json'
    path.parent.mkdir(parents=True)
    path.write_text('{"commissioned":false,"operator":"private-operator","checks":{"private":true}}')
    monkeypatch.setenv('PIPER_PROFILE', str(path))
    monkeypatch.setenv('PIPER_ACCESS_TOKEN', 'private-session-token')
    hardware = SimpleNamespace(robot_id='piper', can_name='can_override', allow_motion=False)
    metadata = connection_metadata('nero', 'sim', hardware, 'piper', tmp_path)
    assert metadata['runtime']['robot_id'] == 'piper'
    assert metadata['runtime']['interface'] == 'can_override'
    assert metadata['runtime']['hardware_requested']
    assert not metadata['runtime']['active_for_selected']
    assert 'private-operator' not in json.dumps(metadata)
    assert 'private-session-token' not in json.dumps(metadata)


def test_connection_api_uses_same_mapping(tmp_path, monkeypatch):
    module = importlib.import_module('backend.app')
    runtime = Runtime()
    app = module.create_app(runtime)
    write_connections(tmp_path, interface='can_piper', match={'device_path':'/devices/fake'})
    monkeypatch.setattr(module, 'ROOT', tmp_path)
    with TestClient(app) as client:
        result = client.get('/api/config')
        assert result.status_code == 200
        connection = result.json()['connection']
        assert connection['configured_interface'] == 'can_piper'
        assert connection['bound'] and connection['bitrate'] == 1000000
        assert connection['profile'] == {'exists':False, 'commissioned':False}
        assert connection['runtime']['hardware_requested'] is False


def test_start_dry_run_ignores_inherited_device_and_profile(tmp_path):
    root = Path(__file__).resolve().parents[2]
    shutil.copy2(root/'start.sh', tmp_path/'start.sh')
    (tmp_path/'backend').mkdir()
    (tmp_path/'backend/__init__.py').write_text('')
    shutil.copy2(root/'backend/connections.py', tmp_path/'backend/connections.py')
    write_connections(tmp_path, interface='can_bound', match={'device_path':'/devices/fake'})
    env = {**os.environ, 'PIPER_PROFILE':'/old/host/profile.json',
           'PIPER_CAN':'can_wrong', 'PIPER_ROBOT':'midi',
           'PIPER_ACCESS_TOKEN':'private-session-token'}
    result = subprocess.run(['bash','start.sh','--hardware','--dry-run'],cwd=tmp_path,env=env,text=True,capture_output=True)
    assert result.returncode == 0, result.stderr
    assert '"robot_id": "piper"' in result.stdout
    assert '"interface": "can_bound"' in result.stdout
    assert '/old/host' not in result.stdout and 'private-session-token' not in result.stdout
    assert not (tmp_path/'.runtime').exists()


@pytest.mark.parametrize('args', [['--port','1'],['--port','99999'],['--host','bad host'],['--robot','unknown']])
def test_start_dry_run_rejects_invalid_arguments(args):
    root = Path(__file__).resolve().parents[2]
    result = subprocess.run(['bash','start.sh','--dry-run',*args],cwd=root,text=True,capture_output=True)
    assert result.returncode != 0


def test_create_hardware_has_no_implicit_can0(tmp_path, monkeypatch):
    module = importlib.import_module('backend.app')
    monkeypatch.setattr(module, 'ROOT', tmp_path)
    monkeypatch.setenv('PIPER_HARDWARE', '1')
    monkeypatch.setenv('PIPER_ALLOW_MOTION', '0')
    monkeypatch.delenv('PIPER_CAN', raising=False)
    monkeypatch.delenv('PIPER_ROBOT', raising=False)
    monkeypatch.delenv('PIPER_PROFILE', raising=False)
    with pytest.raises(ConnectionConfigError, match='接口名不能为空'):
        module.create_hardware()


def test_start_checks_bound_identity_before_any_hardware_start(tmp_path):
    root = Path(__file__).resolve().parents[2]
    shutil.copy2(root/'start.sh', tmp_path/'start.sh')
    (tmp_path/'backend').mkdir()
    (tmp_path/'backend/__init__.py').write_text('')
    shutil.copy2(root/'backend/connections.py', tmp_path/'backend/connections.py')
    write_connections(tmp_path, interface='can_bound', match={'device_path':'/devices/fake'})
    checker = tmp_path/'can_check.sh'
    checker.write_text('#!/usr/bin/env bash\nprintf called > check-called\nexit 1\n')
    checker.chmod(0o755)
    result = subprocess.run(['bash','start.sh','--hardware'],cwd=tmp_path,text=True,capture_output=True)
    assert result.returncode != 0 and '绑定接口检查未通过' in result.stderr
    assert (tmp_path/'check-called').read_text() == 'called'
    (tmp_path/'check-called').unlink()
    dry = subprocess.run(['bash','start.sh','--hardware','--dry-run'],cwd=tmp_path,text=True,capture_output=True)
    assert dry.returncode == 0 and not (tmp_path/'check-called').exists()
    explicit = subprocess.run(['bash','start.sh','--hardware','--can','can_explicit'],cwd=tmp_path,text=True,capture_output=True)
    assert '环境或前端缺失' in explicit.stderr
    assert not (tmp_path/'check-called').exists()
