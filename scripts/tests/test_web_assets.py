import json
import shutil
import tempfile
import unittest
from pathlib import Path

from scripts.check_web_assets import FRONTEND, check, check_scene


class WebAssetsTest(unittest.TestCase):
    def test_offline_bundle(self):
        check()

    def test_broken_scene(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp) / "park"
            shutil.copytree(FRONTEND / "web-assets/park", folder)
            manifest = json.loads((folder / "manifest.json").read_text())
            version = manifest["version"]
            with self.assertRaises(ValueError):
                check_scene(folder, "nero", version)
            with self.assertRaises(ValueError):
                check_scene(folder, "piper", "0.0.0")
            mesh = folder / manifest["visuals"]["file"]
            mesh.write_bytes(b"broken")
            with self.assertRaisesRegex(ValueError, "SHA-256"):
                check_scene(folder, "piper", version)
            mesh.unlink()
            with self.assertRaises(FileNotFoundError):
                check_scene(folder, "piper", version)
