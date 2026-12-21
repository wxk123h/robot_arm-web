"""Resolve the bundled SCOUT MINI export inputs or an explicit source override."""
import os
from contextlib import contextmanager
from pathlib import Path

from .config import ROOT


def park_source(path=None):
    source = path or os.environ.get("SCOUT_PARK_DIR") or ROOT / "vendor/scout_park"
    directory = Path(source).expanduser().resolve()
    for name in ("scene.py", "scout/scout_mini.urdf", "badge.png", "console.png",
                 "scout/meshes/scout_mini_base_link2.dae", "scout/meshes/wheel.dae"):
        if not (directory / name).is_file():
            raise FileNotFoundError(f"园区导出缺少 {directory / name}")
    return directory


@contextmanager
def scene_directory(directory):
    """The standalone exporters also support Python 3.10 (no contextlib.chdir)."""
    previous = Path.cwd()
    try:
        os.chdir(directory)
        yield
    finally:
        os.chdir(previous)
