import platform
import pytest
from backend import grasp_mujoco
from backend.safety import ProgramError


def test_unsupported_host_can_identify_missing_native_engine(monkeypatch):
    grasp_mujoco.native.cache_clear()
    with monkeypatch.context() as patch:
        patch.setattr(platform,'machine',lambda:'unpackaged-test-arch')
        assert not grasp_mujoco.available()
        with pytest.raises(ProgramError,match='架构'):grasp_mujoco.native()
    grasp_mujoco.native.cache_clear()
