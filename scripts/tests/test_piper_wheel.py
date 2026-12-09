"""A portable release contains exactly one verified SDK for all three protocol classes."""
import hashlib
import importlib.metadata
import json
from pathlib import Path
import shutil

import pytest

from scripts.verify_piper_sdk import verified_wheel


ROOT = Path(__file__).resolve().parents[2]


def test_runtime_and_offline_wheel_agree_on_single_release():
    import piper_sdk
    from piper_sdk import C_PiperInterface, C_PiperInterface_V2, C_PiperInterface_V3

    receipt=json.loads((ROOT/'vendor/piper-sdk-wheel.json').read_text())
    wheel=verified_wheel(ROOT)
    assert hashlib.sha256(wheel.read_bytes()).hexdigest()==receipt['sha256']
    assert [dist.version for dist in importlib.metadata.distributions(name='piper-sdk')]==[receipt['version']]
    assert piper_sdk.PiperSDKVersion.PIPER_SDK_CURRENT_VERSION.value==receipt['version']
    assert C_PiperInterface_V3.__base__ is C_PiperInterface_V2
    assert all(interface.__module__.startswith('piper_sdk.interface.')
               for interface in (C_PiperInterface,C_PiperInterface_V2,C_PiperInterface_V3))


def test_release_rejects_missing_tampered_or_second_sdk(tmp_path):
    vendor=tmp_path/'vendor'
    wheels=vendor/'wheels';wheels.mkdir(parents=True)
    shutil.copy2(ROOT/'vendor/piper-sdk-wheel.json',vendor)
    original=verified_wheel(ROOT)
    with pytest.raises(ValueError,match='只含'):verified_wheel(tmp_path)
    (wheels/original.name).write_bytes(b'incomplete')
    with pytest.raises(ValueError,match='SHA-256'):verified_wheel(tmp_path)
    shutil.copy2(original,wheels)
    (wheels/'piper_sdk-9.9.9-py3-none-any.whl').write_bytes(b'another release')
    with pytest.raises(ValueError,match='只含'):verified_wheel(tmp_path)
