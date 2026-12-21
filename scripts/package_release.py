#!/usr/bin/env python3
"""Package the offline delivery from its declared project directories and entry points.

Run ``python3 scripts/package_release.py --dry-run`` to review readiness, then
``python3 scripts/package_release.py`` after all delivery files are finalized.
Only the manifest, release ZIP, and its checksum sidecar are written. No input
files are removed. The manifest includes this script and excludes itself.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
from pathlib import Path
import stat
import tempfile
import zipfile


MANIFEST = "releases/SHA256SUMS.txt"
DEFAULT_ARCHIVE = "piper-blocks.zip"
PROJECT_DIRS = {"backend", "config", "docs", "examples", "frontend", "projects", "requirements", "scripts", "vendor"}
PROJECT_ROOT_FILES = {
    ".gitignore", "LICENSE", "README.md", "pytest.ini", "build_frontend.sh",
    "can_bind.sh", "can_check.sh", "can_list.sh", "can_setup.sh", "can_up.sh",
    "install.sh", "read_state.sh", "run_python.sh", "start.sh", "test.sh",
}
EXCLUDED_DIRS = {
    ".venv", "node_modules", ".runtime", "__pycache__", ".pytest_cache",
    ".mypy_cache", ".ruff_cache", ".git", "archive", "releases", "reports",
}
REQUIRED_FILES = {
    "docs/Piper图形化编程-方案.md", "README.md", "LICENSE", "docs/README.md", "docs/公开发布说明.md",
    "config/robots/piper.json", "config/robots/nero.json", "config/robots/midi.json",
    "config/hardware/piper.example.json", "config/hardware/nero.example.json", "config/hardware/midi.example.json", "config/connections.example.json", "can_list.sh", "can_bind.sh", "can_up.sh", "can_check.sh", "install.sh", "start.sh", "test.sh",
    "build_frontend.sh", "run_python.sh", "can_setup.sh", "read_state.sh",
    "requirements/requirements.txt", "requirements/requirements-lock.txt", "requirements/requirements-dev.txt",
    "requirements/requirements-dev-lock.txt", "pytest.ini", "projects/.gitkeep",
    "backend/app.py", "backend/drivers/midi_base.py", "backend/drivers/mock.py",
    "frontend/src/main.ts", "frontend/package.json", "frontend/package-lock.json",
    "frontend/dist/index.html", "frontend/dist/urdf/piper/piper.urdf",
    "frontend/dist/fonts/PiperCJK.ttf", "frontend/public/urdf/piper/piper.urdf",
    "frontend/public/fonts/PiperCJK.ttf", "frontend/tests/e2e.mjs",
    "vendor/THIRD_PARTY_NOTICES.md", "vendor/dependency-licenses.json",
    "vendor/model-provenance.json", "vendor/licenses/piper_sdk-MIT.txt",
    "vendor/licenses/piper_ros-MIT.txt", "vendor/licenses/Apache-2.0.txt",
    "docs/manual.md", "docs/CAN接口与配置.md", "docs/硬件验收清单.md",
    "docs/方案对照与验收.md", "docs/命令与接口出处.md",
    "scripts/package_release.py",
}
EXAMPLES = (
    "01-hello", "02-wave", "03-nod", "04-teach", "05-pick-place",
    "06-square", "07-circle", "08-pallet", "09-tower", "10-dance", "11-react",
)
REQUIRED_FILES.update({"frontend/public/urdf/piper_x/piper_x.urdf","frontend/dist/urdf/piper_x/piper_x.urdf","backend/drivers/piper_x.py",
                       "config/robots/piper_x.json","config/hardware/piper_x.example.json","vendor/piper_x/LICENSE","vendor/piper_x/model-provenance.json",
                       "examples/piper_x/01-hello-piper-x.piper.json"})
REQUIRED_FILES.update({
    "vendor/piper-sdk-wheel.json",
    "scripts/verify_piper_sdk.py",
    "vendor/wheels/piper_sdk-0.7.0a1-py3-none-any.whl",
    "vendor/licenses/python/piper_sdk/piper_sdk-0.7.0a1.dist-info/licenses/LICENSE",
})
X_VISUAL_NAMES=("base_link", *(f"link{i}" for i in range(1,7)), "flange_link", "gripper_base", "gripper_link1", "gripper_link2")
for model_dir in ("frontend/public/urdf/piper_x", "frontend/dist/urdf/piper_x"):
    for visual in X_VISUAL_NAMES:
        collision="flange" if visual=="flange_link" else visual
        REQUIRED_FILES.update({f"{model_dir}/{visual}.visual.glb",f"{model_dir}/collision/{collision}.stl"})
REQUIRED_FILES.update({"frontend/public/urdf/nero/nero.urdf","frontend/public/urdf/midi/midi.urdf","frontend/dist/urdf/nero/nero.urdf","frontend/dist/urdf/midi/midi.urdf","backend/connections.py","backend/classroom.py","backend/ai.py","frontend/src/ai_panel.ts","scripts/can_tools.py","backend/drivers/nero.py","backend/drivers/midi.py","vendor/nero_sdk/LICENSE","examples/nero/01-hello-nero.piper.json","examples/midi/01-hello-midi.piper.json"})
REQUIRED_FILES.add("scripts/check_web_assets.py")
for scene in ("", "nero/", "piper_x/", "park/"):
    REQUIRED_FILES.update(f"frontend/web-assets/{scene}{name}" for name in ("manifest.json", "desk.xml"))
REQUIRED_FILES.add("examples/12-mujoco-sort.piper.json")
REQUIRED_FILES.update(f"examples/{name}{ext}" for name in EXAMPLES
                      for ext in (".piper.json", ".gif"))


REQUIRED_FILES.update({
    "backend/workcell_display.py", "backend/scenery/lab.png", "backend/scenery/factory.png",
    "backend/piper_native.py", "backend/piper_platform.py", "backend/piper_vision.py",
    "backend/piper_wrist.py", "backend/scenery/wrist-camera.urdf", "backend/piper_rgb_window.py", "backend/vision_workcell.py",
    "docs/PiPER视觉工位.md", "frontend/src/vision-workcell.ts", "scripts/piper_native_visuals.mjs",
    "vendor/meshoptimizer/meshopt_decoder.cjs", "vendor/licenses/npm/meshoptimizer/LICENSE.md",
    "vendor/mujoco-wheels.json", "backend/block_resources.py", "backend/python_runner.py",
    "backend/agilex_blocks/__init__.py", "backend/agilex_blocks/archive.py", "frontend/src/python-panel.ts",
})


def excluded(relative: Path) -> bool:
    parts = relative.parts
    if len(parts) == 1:
        return parts[0] not in PROJECT_ROOT_FILES and parts[0] not in PROJECT_DIRS
    if parts[0] not in PROJECT_DIRS:
        return True
    if any(part.startswith(".") and part != ".gitkeep" for part in parts[1:]):
        return True
    if any(part in EXCLUDED_DIRS for part in parts):
        return True
    if parts[0] == "config" and relative.suffix == ".lock":
        return True
    if parts[:1] == ("config",) and relative.name.startswith("connections.json"):
        return True
    if len(parts)>2 and parts[:2] == ("config","hardware") and not relative.name.endswith(".example.json"):
        return True
    if parts[:2] == ("config","can"):
        return True
    if parts[0] == "projects" and relative.as_posix() != "projects/.gitkeep":
        return True
    if relative.name in {MANIFEST, "hardware-profile.json", "e2e-failure.png", "MUJOCO_LOG.TXT"}:
        return True
    if relative.name.endswith((".zip", ".zip.sha256", ".pyc", ".pyo")):
        return True
    return relative.name.startswith(".packaging-")


def collect(root: Path) -> list[Path]:
    selected = []
    for directory, subdirs, files in os.walk(root, followlinks=False):
        parent = Path(directory)
        kept_dirs = []
        for name in sorted(subdirs):
            path = parent / name
            relative = path.relative_to(root)
            # Keep the projects directory solely to find projects/.gitkeep.
            skip = excluded(relative) and relative.as_posix() != "projects"
            if skip:
                continue
            if path.is_symlink():
                raise RuntimeError(f"Refusing included symlink directory: {relative}")
            kept_dirs.append(name)
        subdirs[:] = kept_dirs
        for name in sorted(files):
            path = parent / name
            relative = path.relative_to(root)
            if excluded(relative):
                continue
            if path.is_symlink() or not path.is_file():
                raise RuntimeError(f"Refusing non-regular input: {relative}")
            if any(c in relative.as_posix() for c in ("\n", "\r", "\\")):
                raise RuntimeError(f"Unsupported checksum filename: {relative!s}")
            selected.append(relative)
    return sorted(selected, key=lambda p: p.as_posix())


def stream_sha256(stream) -> str:
    digest = hashlib.sha256()
    while chunk := stream.read(1024 * 1024):
        digest.update(chunk)
    return digest.hexdigest()


def sha256(path: Path) -> str:
    with path.open("rb") as stream:
        return stream_sha256(stream)


def atomic_write(path: Path, contents: bytes) -> None:
    descriptor, temporary = tempfile.mkstemp(prefix=".packaging-", dir=path.parent)
    try:
        with os.fdopen(descriptor, "wb") as stream:
            stream.write(contents)
            stream.flush()
            os.fsync(stream.fileno())
        os.chmod(temporary, 0o644)
        os.replace(temporary, path)
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)


def readiness(root: Path, selected: list[Path]) -> dict:
    names = {path.as_posix() for path in selected}
    missing = sorted(REQUIRED_FILES - names)
    wheels = [name for name in names if name.startswith("vendor/wheels/")
              and name.endswith(".whl")]
    pages = [name for name in names if name.startswith("reports/manual-pages/")
             and name.endswith(".png")]
    if not wheels:
        missing.append("vendor/wheels/*.whl")
    errors = []
    if (root/'vendor/piper-sdk-wheel.json').is_file():
        try:
            if __package__:
                from .verify_piper_sdk import verified_wheel
            else:
                from verify_piper_sdk import verified_wheel
            verified_wheel(root)
        except (OSError, ValueError) as exc:
            errors.append(str(exc))
    mujoco_manifest = root / "vendor/mujoco-wheels.json"
    if mujoco_manifest.is_file():
        try:
            for wheel in json.loads(mujoco_manifest.read_text())["wheels"]:
                relative = "vendor/wheels/" + wheel["filename"]
                if relative not in names:
                    missing.append(relative)
                elif hashlib.sha256((root / relative).read_bytes()).hexdigest() != wheel["sha256"]:
                    errors.append("SHA-256 mismatch: " + relative)
        except (OSError, ValueError, KeyError, TypeError) as exc:
            errors.append(str(exc))
    examples = [name for name in names if name.startswith("examples/")
                and name.endswith(".piper.json")]
    return {
        "ready": not missing and not errors,
        "wheel_integrity_errors": errors,
        "missing_required_files": missing,
        "source_file_count": len(selected),
        "source_total_bytes": sum((root / path).stat().st_size for path in selected),
        "example_count": len(examples),
        "wheel_count": len(wheels),
        "manual_page_image_count": len(pages),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--name", default=DEFAULT_ARCHIVE)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    root = args.root.resolve(strict=True)
    if Path(args.name).name != args.name or not args.name.endswith(".zip"):
        parser.error("--name must be a ZIP filename, without directories")
    selected = collect(root)
    status = readiness(root, selected)
    status.update(root=str(root), archive=str(root / "releases" / args.name))
    if args.dry_run:
        print(json.dumps(status, ensure_ascii=False, indent=2))
        return
    if not status["ready"]:
        raise RuntimeError("Delivery is incomplete: " + json.dumps(status, ensure_ascii=False))

    hashes = {relative.as_posix(): sha256(root / relative) for relative in selected}
    manifest = "".join(f"{digest}  {name}\n" for name, digest in hashes.items()).encode("utf-8")
    (root/"releases").mkdir(exist_ok=True)
    atomic_write(root / MANIFEST, manifest)
    all_files = selected + [Path(MANIFEST)]
    prefix = root.name + "/"
    expected = {prefix + name: digest for name, digest in hashes.items()}
    expected[prefix + MANIFEST] = hashlib.sha256(manifest).hexdigest()
    descriptor, temporary_name = tempfile.mkstemp(prefix=".packaging-", dir=root / "releases")
    os.close(descriptor)
    temporary = Path(temporary_name)
    try:
        with zipfile.ZipFile(temporary, "w", compression=zipfile.ZIP_DEFLATED,
                             compresslevel=6, allowZip64=True) as archive:
            for relative in all_files:
                source = root / relative
                info = zipfile.ZipInfo.from_file(source, arcname=prefix + relative.as_posix())
                info.compress_type = zipfile.ZIP_DEFLATED
                info.external_attr = (stat.S_IFREG | (source.stat().st_mode & 0o777)) << 16
                digest = hashlib.sha256()
                with source.open("rb") as reader, archive.open(info, "w") as writer:
                    while chunk := reader.read(1024 * 1024):
                        digest.update(chunk)
                        writer.write(chunk)
                if digest.hexdigest() != expected[info.filename]:
                    raise RuntimeError(f"Source changed during packaging: {relative}")

        with zipfile.ZipFile(temporary) as archive:
            if set(archive.namelist()) != set(expected) or len(archive.infolist()) != len(expected):
                raise RuntimeError("ZIP entry list differs from the selected source files")
            # Reading every member checks its CRC; SHA-256 checks the manifest too.
            for name, digest in expected.items():
                with archive.open(name) as stream:
                    actual = stream_sha256(stream)
                if actual != digest:
                    raise RuntimeError(f"ZIP content hash mismatch: {name}")
        if collect(root) != selected:
            raise RuntimeError("Delivery input file list changed during packaging")
        for relative in selected:
            if sha256(root / relative) != hashes[relative.as_posix()]:
                raise RuntimeError(f"Source changed before finalization: {relative}")
        archive_path = root / "releases" / args.name
        os.chmod(temporary, 0o644)
        os.replace(temporary, archive_path)
        archive_hash = sha256(archive_path)
        atomic_write(root / "releases" / (args.name + ".sha256"),
                     f"{archive_hash}  {args.name}\n".encode("utf-8"))
    finally:
        temporary.unlink(missing_ok=True)

    status.update(
        archive_bytes=archive_path.stat().st_size,
        archive_sha256=archive_hash,
        archive_file_count=len(all_files),
        manifest=str(root / MANIFEST),
        manifest_sha256=hashlib.sha256(manifest).hexdigest(),
        checksum_file=str(root / "releases" / (args.name + ".sha256")),
        archive_crc_and_sha256_verified=True,
        source_manifest_verified=True,
        excluded_user_projects_preserved=True,
    )
    print(json.dumps(status, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
