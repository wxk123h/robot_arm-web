"""Extract render data from the same compiled MJCF as the WASM worker."""
import hashlib
import numpy as np
import mujoco


def export_visuals(out, model, data, xml, excluded, *, include_arm=False):
    textures = {t.get("name"): t.get("file") for t in xml.findall("asset/texture")}
    materials = {m.get("name"): textures.get(m.get("texture")) for m in xml.findall("asset/material")}
    shapes, nodes, moving = {}, [], []
    binary = bytearray()

    def triangles(index):
        key = str(index)
        if key in shapes:
            return key
        first = model.mesh_faceadr[index]
        faces = slice(first, first + model.mesh_facenum[index])
        # MuJoCo uses separate indices for positions, normals and texture coordinates.
        xyz = model.mesh_vert[model.mesh_vertadr[index] + model.mesh_face[faces]]
        normal = model.mesh_normal[model.mesh_normaladr[index] + model.mesh_facenormal[faces]]
        attributes = [xyz, normal]
        if model.mesh_texcoordadr[index] >= 0:
            attributes.append(model.mesh_texcoord[model.mesh_texcoordadr[index] + model.mesh_facetexcoord[faces]])
        array = np.concatenate(attributes, axis=-1).astype("<f4")
        shapes[key] = dict(offset=len(binary), count=array.size, stride=array.shape[-1])
        binary.extend(array.tobytes())
        return key

    for i in range(model.ngeom):
        body = int(model.geom_bodyid[i])
        parent = model.body(body).name
        name = model.geom(i).name
        if i in excluded or model.geom_rgba[i, 3] == 0:
            continue
        if not include_arm and body and parent not in ("scout", "console", "blue", "camera_link", "camera_stand_link",
                                    "overhead_d435", "overhead_camera") and "wheel" not in parent and not name.startswith("park_part_"):
            continue
        material = int(model.geom_matid[i])
        mat = model.material(material).name if material >= 0 else ""
        color = model.geom_rgba[i]
        if material >= 0 and np.allclose(color, [.5, .5, .5, 1]):
            color = model.mat_rgba[material]
        kind = mujoco.mjtGeom(model.geom_type[i]).name[7:].lower()
        dynamic = body and not parent.startswith("overhead")
        nodes.append(dict(name=name, parent=parent, kind=kind, group=int(model.geom_group[i]),
                          mesh=triangles(model.geom_dataid[i]) if kind == "mesh" else None,
                          size=model.geom_size[i].tolist(), color=color.tolist(), mat=mat,
                          texture=materials.get(mat), frame=len(moving) if dynamic else -1,
                          pose=[*data.geom_xpos[i], *data.geom_xmat[i]]))
        if dynamic:
            moving.append(i)
    filename = hashlib.sha256(binary).hexdigest() + ".bin"
    (out / filename).write_bytes(binary)
    print("visuals", len(nodes), "moving", len(moving), "meshes", len(shapes), len(binary))
    return dict(nodes=nodes, shapes=shapes, moving=moving, file=filename)
