import {readFile, writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {basename, join} from 'node:path';

const require = createRequire(new URL('../frontend/package.json', import.meta.url));
const {MeshoptDecoder} = require('meshoptimizer');
const [destination, ...sources] = process.argv.slice(2);
await MeshoptDecoder.ready;

function srgb(linear) {
  return Math.round(255 * (linear <= .0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - .055));
}

async function convert(source) {
  const file = await readFile(source);
  const jsonSize = file.readUInt32LE(12);
  const gltf = JSON.parse(file.toString('utf8', 20, 20 + jsonSize));
  const primitive = gltf.meshes[0].primitives[0];
  const material = gltf.materials[primitive.material].pbrMetallicRoughness;
  const name = basename(source, '.visual.glb');
  const cache = new Map();

  function readAccessor(index, components) {
    const accessor = gltf.accessors[index];
    const view = gltf.bufferViews[accessor.bufferView];
    const meshopt = view.extensions?.EXT_meshopt_compression;
    const componentType = {5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array}[accessor.componentType];
    const offset = accessor.byteOffset ?? 0;
    const step = componentType.BYTES_PER_ELEMENT * components;
    if (!cache.has(accessor.bufferView)) {
      if (meshopt) {
        const start = 28 + jsonSize + meshopt.byteOffset;
        const decoded = new Uint8Array(meshopt.count * meshopt.byteStride);
        MeshoptDecoder.decodeGltfBuffer(decoded, meshopt.count, meshopt.byteStride,
          file.subarray(start, start + meshopt.byteLength), meshopt.mode, meshopt.filter ?? 'NONE');
        cache.set(accessor.bufferView, decoded);
      } else {
        const start = 28 + jsonSize + (view.byteOffset ?? 0);
        cache.set(accessor.bufferView, Uint8Array.from(file.subarray(start, start + view.byteLength)));
      }
    }
    const data = cache.get(accessor.bufferView);
    if ((view.byteStride ?? meshopt?.byteStride ?? step) !== step) {
      throw new Error(source + ' has an interleaved accessor');
    }
    return new componentType(data.buffer, data.byteOffset + offset, accessor.count * components);
  }

  const positions = readAccessor(primitive.attributes.POSITION, 3);
  const normals = readAccessor(primitive.attributes.NORMAL, 3);
  const colors = readAccessor(primitive.attributes.COLOR_0, 4);
  const indices = readAccessor(primitive.indices, 1);
  const factor = material.baseColorFactor ?? [1, 1, 1, 1];
  const maxColor = colors instanceof Uint16Array ? 65535 : colors instanceof Uint8Array ? 255 : 1;
  const palette = new Map();
  const uvByVertex = new Uint32Array(positions.length / 3);
  const lines = [];
  for (let i = 0; i < uvByVertex.length; i++) {
    const j = i * 3;
    lines.push('v ' + [positions[j], positions[j + 1], positions[j + 2]].map(v => v.toPrecision(9)).join(' '));
    lines.push('vn ' + [normals[j], normals[j + 1], normals[j + 2]].map(v => v.toPrecision(7)).join(' '));
    const color = factor.slice(0, 3).map((v, channel) => srgb(colors[4 * i + channel] / maxColor * v));
    const key = color.join(',');
    if (!palette.has(key)) palette.set(key, palette.size + 1);
    uvByVertex[i] = palette.get(key);
  }
  for (let i = 0; i < palette.size; i++) lines.push('vt ' + (i + .5) / palette.size + ' 0.5');
  for (let i = 0; i < indices.length; i += 3) {
    const face = [indices[i], indices[i + 1], indices[i + 2]];
    if (face.some(v => uvByVertex[v] !== uvByVertex[face[0]])) {
      throw new Error(source + ' contains a triangle with interpolated vertex colors');
    }
    lines.push('f ' + face.map(v => (v + 1) + '/' + uvByVertex[v] + '/' + (v + 1)).join(' '));
  }
  await writeFile(join(destination, name + '-web.obj'), lines.join('\n') + '\n');
  return [name, [...palette.keys()].map(color => color.split(',').map(Number))];
}

const manifest = Object.fromEntries(await Promise.all(sources.map(convert)));
await writeFile(join(destination, 'visual-palettes.json'), JSON.stringify(manifest));
