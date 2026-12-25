"""Build static resources without reading station settings or opening a device."""
import sys
import hashlib
import json
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

import mujoco
import numpy as np

from .config import ROOT, Settings, _model_settings
from .runtime import Runtime
from .web_camera_mounts import camera_mounts
from .web_visuals import export_visuals
from .park_source import park_source, scene_directory
from .piper_platform import add_platform
from .piper_native import load_arm, orient_workcell
from .piper_wrist import attach_wrist, attach_overhead_housing
from .piper_vision import scene_xml, WORKCELL_HOME, OBJECTS, LAYOUTS, jaw_names, workcell_direction, bench_offset


def export(park=None, robot_id="piper"):
    out = ROOT / "frontend/web-assets"
    if robot_id != "piper":
        out = out / robot_id
    if park:
        out = out / "park"
    out.mkdir(parents=True, exist_ok=True)
    runtime = Runtime(robot_id=robot_id, settings=Settings() if robot_id=="piper" else _model_settings(robot_id, {}))
    profile = runtime.profile.copy()
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp)
        arm, urdf = load_arm(mujoco, folder, profile)
        scene_xml(arm, urdf, runtime.kin.tcp, profile)
        if robot_id == "piper":
            # Restore the two finger hulls as secondary collision surfaces.
            for name in ("link7", "link8"):
                hull = arm.find(f".//geom[@name='{name}_collision']")
                hull.attrib.update(contype="16", conaffinity="6", solref=".004 1", solimp=".985 .995 .001",
                                   friction="1.35 .009 .001")
            for side in ("left", "right"):
                pad = arm.find(f".//geom[@name='{side}_pad']")
                pad.attrib.update(pos="0 -.007 .003", size=".012 .007 .003", solref=".004 1", solimp=".985 .995 .001")
            for actuator in arm.findall("actuator/position"):
                if actuator.get("joint") in jaw_names("piper"):
                    actuator.set("forcerange", "-2 2")
        else:
            for actuator in arm.findall("actuator/position"):
                if actuator.get("joint") in jaw_names(robot_id):
                    actuator.set("forcerange", "-3 3")
        attach_wrist(arm, folder, profile)
        if park:
            for actuator in arm.findall("actuator/position"):
                if actuator.get("joint") in jaw_names("piper"):
                    actuator.set("forcerange", "-3 3")
            for name in ("left_pad", "right_pad"):
                pad = arm.find(f".//geom[@name='{name}']")
                if pad is not None:
                    pad.set("friction", "5 .02 .002")
            with scene_directory(Path(park.__file__).parent):
                park.vehicle(arm, folder)
                park.replace_workpieces(arm, folder)
                park.park(arm.find("worldbody"))
                # Browser attachment follows link6 directly, never constrain the released part.
                arm.find(".//weld[@name='park_blue_grasp']").set("active", "false")
        else:
            attach_overhead_housing(arm)
            add_platform(arm, folder)
            for geom in arm.findall(".//body[@name='overhead_d435']//geom"):
                geom.set("group", "3")
        camera_mounts(arm, park)
        orient_workcell(arm, workcell_direction(robot_id))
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
    names = [*profile["joint_names"], *jaw_names(robot_id)]
    ids = [m.joint(n).id for n in names]
    assert ids == m.actuator_trnid[:len(ids), 0].tolist()
    q = np.r_[np.deg2rad(WORKCELL_HOME[robot_id]), .03, -.03]
    d.qpos[m.jnt_qposadr[ids]] = d.ctrl[:len(ids)] = q
    base = [int(m.joint(n).qposadr[0]) for n in ("x", "y", "yaw")] if park else []
    warehouse = [i for i in range(m.ngeom) if m.geom(i).name.startswith('warehouse03_')] if park else []
    if park:
        d.qpos[base[:2]] = park.HOME
    mujoco.mj_forward(m, d)
    object_names = ('red', 'blue') if park else tuple(OBJECTS)
    layouts = {'standard': [[0, 0, 0], [0, 0, 0]]} if park else LAYOUTS
    geoms = []
    for i in range(m.ngeom):
        name = m.geom(i).name
        if name in object_names or name == 'chassis_stand' or name.startswith(("desk", "tray_")):
            geoms.append(dict(id=i, name=name, size=m.geom_size[i].tolist(),
                              color=m.geom_rgba[i].tolist(), cylinder=name=="yellow"))
    profile["urdf"] = "." + profile["urdf"]
    config = dict(robot=profile, robots=[profile], settings=runtime.settings.model_dump(),
                  limits=np.array([runtime.safety.lower, runtime.safety.upper]).T.tolist(),
                  gripper_width_limits=runtime.safety.gripper_width_limits(), sdk_speed=20,
                  sdk_speed_max=100, hardware_requested=False, motion_allowed=False,
                  protocol_info=runtime.protocol_info(), model=profile["name"], warnings=[])
    visuals = export_visuals(out, m, d, arm, {g["id"] for g in geoms})
    manifest = dict(benchX=float(bench_offset(robot_id)[0]), base=base, visuals=visuals, road=m.geom("road").id if park else -1,
                    tires=[i for i in range(m.ngeom) if m.geom(i).name.startswith("tire_")],
                    version=mujoco.__version__, config=config, state=dict(runtime.state(), t=0),
                    assets=assets, xml="desk.xml", geoms=geoms, q=q.tolist(),
                    joints=names, addresses=m.jnt_qposadr[ids].tolist(),
                    tcp=m.site("tcp").id, layouts=layouts,
                    cameras={k:m.camera(k).id for k in ("overhead","wrist")},
                    fingers=[m.geom(n+"_collision").id for n in ("link7","link8")] if robot_id=="piper" else [],
                    pads=[m.geom(n+"_pad").id for n in ("left","right")],
                    objects=[int(m.jnt_qposadr[m.body_jntadr[m.body(n).id]]) for n in object_names])
    if park:
        manifest['grasp_offsets'] = {'red':[0,0,0], 'blue':[0,0,.054]}
    if park:
        manifest["warehouse"] = warehouse
        manifest['warehouse_floor'] = m.geom('warehouse03_box').id
        manifest["park_collision_geoms"] = [i for i in range(m.ngeom)
            if m.geom(i).name == 'blue_body']
        manifest["park_arm_geoms"] = [i for i in range(m.ngeom)
            if m.geom(i).name.endswith('_collision')]
        manifest["park_weld_id"] = int(mujoco.mj_name2id(
            m, mujoco.mjtObj.mjOBJ_EQUALITY, 'park_blue_grasp'))
    (out / "manifest.json").write_text(json.dumps(manifest, allow_nan=False))
    if park:
        mujoco.mj_step(m,d,nstep=250)
        print("park", d.qpos[base], d.ncon)
        return
    if robot_id != "piper":
        return
    for path in (ROOT / "examples").glob("*.piper.json"):
        (out / path.name).write_bytes(path.read_bytes())
    (out / "examples.json").write_text(json.dumps([dict(file=p.name, name=v["name"],
        level=v.get("level",1), description=v.get("description","")) for p in
        sorted(out.glob("*.piper.json")) if (v:=json.loads(p.read_text())).get("robot_id","piper")=="piper"]))
    mujoco.mj_step(m, d, nstep=250)
    print(mujoco.__version__, d.time, d.qpos[m.jnt_qposadr[ids]], d.ncon)


if __name__ == "__main__":
    from .export_parcel import export as export_parcel
    for robot_id in WORKCELL_HOME:
        export(robot_id=robot_id)
        export_parcel(robot_id)
    location = park_source(sys.argv[1] if len(sys.argv)>1 else None)
    sys.path.insert(0,str(location))
    import scene
    export(scene)
