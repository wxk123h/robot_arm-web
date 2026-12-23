"""Check the shipped web application and scenes without Node or native MuJoCo."""
import hashlib
import json
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET

FRONTEND = Path(__file__).resolve().parents[1] / "frontend"
SCENES = {"": "piper", "piper_x": "piper_x", "nero": "nero", "park": "piper"}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check_scene(folder, robot, version, scene_name="desk"):
    manifest = folder / ("manifest.json" if scene_name == "desk" else "parcel.json")
    m = json.loads(manifest.read_text(encoding="utf-8"))
    require(m["version"] == version, f"{manifest} 与 MuJoCo {version} 版本不符")
    require(m["config"]["robot"]["id"] == robot and (scene_name == "parcel" or m["state"]["mode"] == "sim")
            and not m["config"]["hardware_requested"] and not m["config"]["motion_allowed"],
            f"{manifest} 机型或仿真模式不符")
    require(bool(m["base"]) == (folder.name == "park"), f"{manifest} 底盘配置不符")
    require(m["xml"] == scene_name+".xml", f"{manifest} 场景文件名错误")
    scene = ET.parse(folder / m["xml"])
    if scene_name == "parcel":
        require(scene.find(".//camera[@name='survey']") is not None
                and scene.find(".//joint[@name='travel']") is not None
                and len(m["objects"]) == len(m["cores"]) == 10, f"{manifest} 快递工位不完整")
        profile = m["config"]["robot"]
        required = {"base_link", "gripper_base", *profile["link_names"]}
        required.update(("link7", "link8") if robot == "piper" else
                        ("gripper_link1", "gripper_link2", "gripper_flange" if robot == "nero" else "flange_link"))
        painted = {n["parent"] for n in m["visuals"]["nodes"]
                   if n["texture"] in m["assets"] and n["kind"] == "mesh"
                   and m["visuals"]["shapes"][n["mesh"]]["stride"] == 8}
        require(required <= painted, f"{manifest} 缺少机械臂贴图或 UV {sorted(required - painted)}")
    files = {e.attrib["file"] for e in scene.iter() if "file" in e.attrib}
    require(files and files == set(m["assets"]), f"{manifest} 与 XML 引用不符")
    mesh = m["visuals"]["file"]
    for name, digest in [*m["assets"].items(), (mesh, Path(mesh).stem)]:
        require(Path(name).name == name and Path(name).stem == digest, f"{manifest} 文件名错误")
        path = folder / name
        require(hashlib.sha256(path.read_bytes()).hexdigest() == digest, f"{path} SHA-256 不符")


def check(frontend=FRONTEND):
    dist = frontend / "dist"
    bundle = dist / "assets"
    index = (dist / "index.html").read_text(encoding="utf-8")
    for name in re.findall(r'["\']/assets/([^"\']+)["\']', index):
        require((bundle / name).stat().st_size > 0, name)
    for pattern in ("index-*.js", "blockly-*.js", "physics.worker-*.js", "parcel.worker-*.js", "parcel-lab-*.js", "mujoco-*.wasm"):
        matches = list(bundle.glob(pattern))
        require(len(matches) == 1, f"{bundle}/{pattern} 缺失或重复")
        path = matches[0]
        require(path.stat().st_size > 0, f"{path} 为空")
        if path.suffix == ".wasm":
            with path.open("rb") as f:
                require(f.read(8) == b"\x00asm\x01\x00\x00\x00", f"{path} 无效")
    require((dist / "blockly-media/sprites.svg").is_file(), "缺少 Blockly 媒体")
    version = json.loads((frontend / "package.json").read_text())["dependencies"]["@mujoco/mujoco"]
    root = frontend / "web-assets"
    for name, robot in SCENES.items():
        check_scene(root / name, robot, version)
        if name != "park":
            check_scene(root / name, robot, version, "parcel")
    examples = json.loads((root / "examples.json").read_text(encoding="utf-8"))
    require(examples, "示例库为空")
    for entry in examples:
        name = entry["file"]
        require(Path(name).name == name and (root / name).is_file(), f"缺少示例 {name}")


if __name__ == "__main__":
    try:
        check()
    except (OSError, ValueError, KeyError, TypeError, ET.ParseError) as exc:
        sys.exit(f"网页资源检查失败：{exc}。请恢复同一版本的 frontend/dist 和 frontend/web-assets。")
    print("Blockly、MuJoCo WASM、PiPER / PiPER X / NERO 桌面、快递工厂和 SCOUT MINI 园区资源检查通过。")
