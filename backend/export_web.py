"""Build static resources without reading station settings or opening a device."""
import contextlib
import sys
import hashlib
import json
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

import mujoco
import numpy as np

from .config import ROOT, Settings
from .runtime import Runtime
from .piper_native import load_arm, orient_workcell
from .piper_wrist import attach_wrist, attach_overhead_housing
from .piper_vision import scene_xml, WORKCELL_HOME, OBJECTS, LAYOUTS, jaw_names


def export(park=None):
    out = ROOT / "frontend/web-assets"
    if park:
        out = out / "park"
    out.mkdir(exist_ok=True)
    runtime = Runtime(settings=Settings())
    profile = runtime.profile.copy()
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp)
        arm, urdf = load_arm(mujoco, folder, profile)
        scene_xml(arm, urdf, runtime.kin.tcp, profile)
        attach_wrist(arm, folder, profile)
        if park:
            with contextlib.chdir(Path(park.__file__).parent):
                park.vehicle(arm, folder)
                park.park(arm.find("worldbody"))
        else:
            attach_overhead_housing(arm)
            for geom in arm.findall(".//body[@name='overhead_d435']//geom"):
                geom.set("group", "3")
        orient_workcell(arm, 1)
        assets = {}
        for element in arm.iter():
            if "file" in element.attrib:
                path = Path(element.get("file"))
                data = path.read_bytes()
                digest = hashlib.sha256(data).hexdigest()
                name = digest + path.suffix
                (out / name).write_bytes(data)
                element.set("file", name)
                assets[name] = digest
        ET.ElementTree(arm).write(out / "desk.xml")
    m = mujoco.MjModel.from_xml_path(str(out / "desk.xml"))
    d = mujoco.MjData(m)
    names = [*profile["joint_names"], *jaw_names("piper")]
    ids = [m.joint(n).id for n in names]
    assert ids == m.actuator_trnid[:8, 0].tolist()
    q = np.r_[np.deg2rad(WORKCELL_HOME["piper"]), .03, -.03]
    d.qpos[m.jnt_qposadr[ids]] = d.ctrl[:8] = q
    base = [int(m.joint(n).qposadr[0]) for n in ("x", "y", "yaw")] if park else []
    if park:
        d.qpos[base[:2]] = park.HOME
    mujoco.mj_forward(m, d)
    geoms = []
    for i in range(m.ngeom):
        name = m.geom(i).name
        if name in OBJECTS or name.startswith(("desk", "tray_")):
            geoms.append(dict(id=i, name=name, size=m.geom_size[i].tolist(),
                              color=m.geom_rgba[i].tolist(), cylinder=name=="yellow"))
    profile["urdf"] = "." + profile["urdf"]
    config = dict(robot=profile, robots=[profile], settings=runtime.settings.model_dump(),
                  limits=np.array([runtime.safety.lower, runtime.safety.upper]).T.tolist(),
                  gripper_width_limits=runtime.safety.gripper_width_limits(), sdk_speed=20,
                  sdk_speed_max=100, hardware_requested=False, motion_allowed=False,
                  protocol_info=runtime.protocol_info(), model="PiPER", warnings=[])
    env = []
    if park:
        for i in range(m.ngeom):
            if any(g["id"]==i for g in geoms):
                continue
            name = m.geom(i).name
            shape = int(m.geom_type[i])
            if m.geom_bodyid[i] == 0 and shape in (0, 6):
                env.append(dict(size=m.geom_size[i].tolist(), color=m.geom_rgba[i].tolist(),
                                plane=shape==0, pos=d.geom_xpos[i].tolist(), rot=d.geom_xmat[i].tolist()))
    manifest = dict(base=base, env=env, road=m.geom("road").id if park else -1,
                    tires=[i for i in range(m.ngeom) if m.geom(i).name.startswith("tire_")],
                    version=mujoco.__version__, config=config, state=runtime.state(),
                    assets=assets, xml="desk.xml", geoms=geoms, q=q.tolist(),
                    joints=names, addresses=m.jnt_qposadr[ids].tolist(),
                    tcp=m.site("tcp").id, layouts=LAYOUTS,
                    cameras={k:m.camera(k).id for k in ("overhead","wrist")},
                    pads=[m.geom(n+"_pad").id for n in ("left","right")],
                    objects=[int(m.jnt_qposadr[m.body_jntadr[m.body(n).id]]) for n in OBJECTS])
    (out / "manifest.json").write_text(json.dumps(manifest, allow_nan=False))
    if park:
        mujoco.mj_step(m,d,nstep=250)
        print("park", d.qpos[base], d.ncon)
        return
    for path in (ROOT / "examples").glob("*.piper.json"):
        (out / path.name).write_bytes(path.read_bytes())
    (out / "examples.json").write_text(json.dumps([dict(file=p.name, name=v["name"],
        level=v.get("level",1), description=v.get("description","")) for p in
        sorted(out.glob("*.piper.json")) if (v:=json.loads(p.read_text())).get("robot_id","piper")=="piper"]))
    mujoco.mj_step(m, d, nstep=250)
    print(mujoco.__version__, d.time, d.qpos[m.jnt_qposadr[ids]], d.ncon)


if __name__ == "__main__":
    export()
    location = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else ROOT.parent/"scout_park"
    sys.path.insert(0,str(location))
    import scene
    export(scene)
