// Convert the pinned, metre-scale COLLADA visual scenes to one indexed draw per link.
// Run via scripts/prepare_assets.py. Runtime only needs the generated GLBs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { JSDOM } from 'jsdom';
import { BufferAttribute, Box3 } from 'three';
import { ColladaLoader } from 'three/addons/loaders/ColladaLoader.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import meshopt from 'meshoptimizer';

const { MeshoptEncoder, MeshoptSimplifier } = meshopt;
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);
globalThis.DOMParser = new JSDOM('').window.DOMParser;
const [input, output, receiptPath] = process.argv.slice(2);
const sha256 = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const align4 = length => (length + 3) & ~3;

function loadParts(bytes) {
  const xml = bytes.toString('utf8');
  assert.ok(/<up_axis>\s*Z_UP\s*<\/up_axis>/.test(xml));
  assert.ok(/<unit\b[^>]*\bmeter="1"/.test(xml));
  const scene = new ColladaLoader().parse(xml, '').scene;
  // ColladaLoader rotates Z-up into Three's usual Y-up. URDF links here are already Z-up.
  scene.rotation.set(0, 0, 0);
  scene.updateMatrixWorld(true);
  const parts = [];
  scene.traverse(mesh => {
    if (!mesh.isMesh) return;
    const source = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    assert.ok(!Array.isArray(mesh.material), 'Unexpected multi-material primitive in the pinned input.');
    assert.ok(mesh.material.color && !mesh.material.map, 'Expected an untextured diffuse source colour.');
    assert.ok(mesh.matrixWorld.determinant() > 0, 'Unexpected mirrored mesh in the pinned input.');
    source.applyMatrix4(mesh.matrixWorld);
    assert.ok(source.attributes.position && source.attributes.normal, 'Official CAD normals required.');
    // Keep position/normal seams and simplify parts individually so trim and lettering survive.
    const geometry = mergeVertices(source, 1e-7);
    const position = geometry.getAttribute('position').array;
    const normal = geometry.getAttribute('normal').array;
    const indices = Uint32Array.from(geometry.index.array);
    assert.equal(indices.length % 3, 0);
    const faces = indices.length / 3;
    const scale = MeshoptSimplifier.getScale(position, 3);
    let index = indices, error = 0;
    if (faces >= 700 && scale > 0) {
      const targetCount = Math.max(600, Math.ceil(faces * 0.36)) * 3;
      [index, error] = MeshoptSimplifier.simplify(indices, position, 3, targetCount, 0.000075 / scale, ['LockBorder']);
    }
    parts.push({ position, normal, index, faces, estimatedError: error * scale,
      color: mesh.material.color.toArray(), srgb: mesh.material.color.getHexString() });
  });
  assert.ok(parts.length);
  return parts;
}

function compile(parts) {
  const position = [], normal = [], color = [], indices = [];
  for (const part of parts) {
    const [remap, count] = MeshoptEncoder.reorderMesh(part.index, true, true);
    const base = position.length / 3;
    for (let i = 0; i < count; i++) color.push(...part.color.map(v => Math.round(v * 65535)), 65535);
    for (let i = 0; i < remap.length; i++) {
      const mapped = remap[i];
      if (mapped === 0xffffffff) continue;
      for (let c = 0; c < 3; c++) {
        position[(base + mapped) * 3 + c] = part.position[i * 3 + c];
        normal[(base + mapped) * 3 + c] = part.normal[i * 3 + c];
      }
    }
    for (const vertex of part.index) indices.push(base + vertex);
  }
  const positions = Float32Array.from(position);
  const normals = Float32Array.from(normal);
  const colors = Uint16Array.from(color);
  const vertices = positions.length / 3;
  assert.equal(colors.length, vertices * 4);
  assert.equal(normals.length, vertices * 3);
  assert.ok(positions.every(Number.isFinite) && normals.every(Number.isFinite));
  const index = vertices <= 65535 ? Uint16Array.from(indices) : Uint32Array.from(indices);
  const bounds = new Box3().setFromBufferAttribute(new BufferAttribute(positions, 3));
  return { positions, normals, colors, index, vertices, min:bounds.min.toArray(), max:bounds.max.toArray() };
}

function writeGlb(mesh) {
  const ext = 'EXT_meshopt_compression';
  const views = [], accessors = [], chunks = [];
  let packedBytes = 0, decodedBytes = 0;
  function add(array, components, componentType, type, mode, extra = {}) {
    const source = new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
    const stride = components * array.BYTES_PER_ELEMENT, count = array.length / components;
    const data = Buffer.from(MeshoptEncoder.encodeGltfBuffer(source, count, stride, mode));
    const padding = Buffer.alloc(align4(data.length) - data.length);
    views.push({buffer:1, byteOffset:decodedBytes, byteLength:source.byteLength,
      target:mode === 'TRIANGLES' ? 34963 : 34962,
      extensions:{[ext]:{buffer:0,byteOffset:packedBytes,byteLength:data.length,byteStride:stride,count,mode}}});
    accessors.push({bufferView:views.length-1, componentType, count, type, ...extra});
    decodedBytes += align4(source.byteLength);
    packedBytes += data.length + padding.length;
    chunks.push(data, padding);
  }
  add(mesh.positions,3,5126,'VEC3','ATTRIBUTES',{min:mesh.min,max:mesh.max});
  add(mesh.normals,3,5126,'VEC3','ATTRIBUTES');
  add(mesh.colors,4,5123,'VEC4','ATTRIBUTES',{normalized:true});
  add(mesh.index,1,mesh.index instanceof Uint16Array ? 5123 : 5125,'SCALAR','TRIANGLES');
  const doc={asset:{version:'2.0', generator:'PiPER official COLLADA visual converter'}, scene:0, scenes:[{nodes:[0]}],
    nodes:[{mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0,NORMAL:1,COLOR_0:2},indices:3,material:0}]}],
    // Diffuse colours are baked in the linear vertex channel. Use a neutral matte substrate.
    materials:[{name:'Official diffuse',pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor:0,roughnessFactor:0.76}}],
    buffers:[{byteLength:packedBytes},{byteLength:decodedBytes,extensions:{[ext]:{fallback:true}}}],
    bufferViews:views,accessors,extensionsUsed:[ext],extensionsRequired:[ext]};
  const jsonBytes=Buffer.from(JSON.stringify(doc));
  const json=Buffer.alloc(align4(jsonBytes.length),0x20);jsonBytes.copy(json);
  const bin=Buffer.concat(chunks), head=Buffer.alloc(20), binHead=Buffer.alloc(8);
  head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(28+json.length+bin.length,8);
  head.writeUInt32LE(json.length,12);head.write('JSON',16);binHead.writeUInt32LE(bin.length);binHead.write('BIN\0',4);
  return Buffer.concat([head,json,binHead,bin]);
}

const report=[];
for (const entry of JSON.parse(fs.readFileSync(path.join(input,'links.json'),'utf8'))) {
  const source=fs.readFileSync(path.join(input,entry.name+'.dae'));
  const parts=loadParts(source), mesh=compile(parts), glb=writeGlb(mesh);
  fs.writeFileSync(path.join(output,entry.name+'.visual.glb'),glb);
  report.push({...entry, output_file:entry.name+'.visual.glb', source_sha256:sha256(source), source_components:parts.length,
    source_faces:parts.reduce((n,p)=>n+p.faces,0), output_faces:mesh.index.length/3,
    output_vertices:mesh.vertices, glb_bytes:glb.length, glb_sha256:sha256(glb),
    palette_srgb:[...new Set(parts.map(p=>p.srgb))].sort(), bounds_m:[mesh.min, mesh.max],
    max_estimated_simplification_error_mm:1000*Math.max(...parts.map(p=>p.estimatedError))});
}
fs.writeFileSync(receiptPath,JSON.stringify(report,null,2)+'\n');
