"""Resolve the external park scene after moving the web worktree."""
import os
from pathlib import Path
from .config import ROOT


def park_source(path=None):
    explicit = path or os.environ.get("SCOUT_PARK_DIR")
    candidates = [Path(explicit).expanduser()] if explicit else [
        ROOT.parent / "scout_park",
        ROOT.parent / "microduck-lumimoon" / "scout_park",
    ]
    for directory in candidates:
        if (directory / "scene.py").is_file() and (directory / "scout/scout_mini.urdf").is_file():
            return directory.resolve()
    raise FileNotFoundError("请将 SCOUT_PARK_DIR 指向包含 scene.py 和 scout 的园区源目录")
