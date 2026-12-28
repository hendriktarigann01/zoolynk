/**
 * Purpose: Recolor macan-kumbang & ular-sanca, strip prop-log skeleton, and add skeletal rigs + animations to komodo, bunglon, katak, berang-berang, and axolotl.
 * Caller: node --experimental-strip-types scripts/rig-and-tune-assets.mts
 * Dependencies: playwright, three, node:fs, node:path
 * Main Exports: none (CLI script).
 * Side Effects: writes tuned/rigged GLB files into public/assets/.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

if (typeof globalThis.self === "undefined") {
  (globalThis as unknown as { self: typeof globalThis }).self = globalThis;
}

const TMP = "C:/Users/hendr/.gemini/antigravity/brain/48ad5d18-daac-454d-98ea-0dbbade119d2/scratch/glb-tmp";

interface GlbData {
  json: Record<string, unknown>;
  bin: Buffer;
}

function readGlb(filePath: string): GlbData {
  const buf = readFileSync(filePath);
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8"));
  const binOff = 20 + jsonLen;
  const binLen = binOff + 8 <= buf.length ? buf.readUInt32LE(binOff) : 0;
  const bin = binLen > 0 ? Buffer.from(buf.subarray(binOff + 8, binOff + 8 + binLen)) : Buffer.alloc(0);
  return { json, bin };
}

function writeGlb(filePath: string, json: Record<string, unknown>, bin: Buffer): void {
  const jsonStr = JSON.stringify(json);
  const jsonPad = (4 - (Buffer.byteLength(jsonStr) % 4)) % 4;
  const jsonBuf = Buffer.concat([Buffer.from(jsonStr, "utf8"), Buffer.alloc(jsonPad, 0x20)]);

  const binPad = (4 - (bin.length % 4)) % 4;
  const binBuf = Buffer.concat([bin, Buffer.alloc(binPad, 0x00)]);

  const totalLen = 12 + 8 + jsonBuf.length + 8 + binBuf.length;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(totalLen, 8);

  const jsonChunkHdr = Buffer.alloc(8);
  jsonChunkHdr.writeUInt32LE(jsonBuf.length, 0);
  jsonChunkHdr.writeUInt32LE(0x4e4f534a, 4);

  const binChunkHdr = Buffer.alloc(8);
  binChunkHdr.writeUInt32LE(binBuf.length, 0);
  binChunkHdr.writeUInt32LE(0x004e4942, 4);

  writeFileSync(filePath, Buffer.concat([header, jsonChunkHdr, jsonBuf, binChunkHdr, binBuf]));
}

function appendToBin(
  json: Record<string, unknown>,
  binChunks: Buffer[],
  currentByteLen: { value: number },
  data: Buffer,
  target?: number,
): number {
  const pad = (4 - (currentByteLen.value % 4)) % 4;
  if (pad > 0) {
    binChunks.push(Buffer.alloc(pad, 0));
    currentByteLen.value += pad;
  }
  const byteOffset = currentByteLen.value;
  binChunks.push(data);
  currentByteLen.value += data.length;

  const bvs = (json.bufferViews as Record<string, unknown>[]) ?? [];
  const idx = bvs.length;
  const bv: Record<string, unknown> = { buffer: 0, byteOffset, byteLength: data.length };
  if (target !== undefined) bv.target = target;
  bvs.push(bv);
  json.bufferViews = bvs;
  return idx;
}

function addAccessor(
  json: Record<string, unknown>,
  bufferView: number,
  componentType: number,
  count: number,
  type: string,
  min?: number[],
  max?: number[],
): number {
  const accs = (json.accessors as Record<string, unknown>[]) ?? [];
  const idx = accs.length;
  const acc: Record<string, unknown> = { bufferView, componentType, count, type };
  if (min) acc.min = min;
  if (max) acc.max = max;
  accs.push(acc);
  json.accessors = accs;
  return idx;
}

function eulerYZXToQuat(rx: number, ry: number, rz: number): [number, number, number, number] {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ"));
  return [q.x, q.y, q.z, q.w];
}

async function recolorEmbeddedImages(
  browserPage: Awaited<ReturnType<Awaited<ReturnType<typeof chromium.launch>>["newPage"]>>,
  glbPath: string,
  mode: "panther" | "sanca" | "axolotl" | "frog",
): Promise<void> {
  const { json, bin } = readGlb(glbPath);
  const images = (json.images as { bufferView?: number; mimeType?: string }[]) ?? [];
  const bvs = (json.bufferViews as { buffer: number; byteOffset?: number; byteLength: number }[]) ?? [];
  const binChunks = [bin];
  const byteLen = { value: bin.length };

  for (const img of images) {
    if (img.bufferView === undefined) continue;
    const bv = bvs[img.bufferView];
    const start = bv.byteOffset ?? 0;
    const rawBytes = bin.subarray(start, start + bv.byteLength);
    const mime = img.mimeType ?? "image/png";
    const dataUrl = `data:${mime};base64,${rawBytes.toString("base64")}`;

    const outBase64 = await browserPage.evaluate(
      async ({ src, recMode }) => {
        const im = new Image();
        im.src = src;
        await new Promise((res, rej) => {
          im.onload = res;
          im.onerror = rej;
        });
        const c = document.createElement("canvas");
        c.width = Math.min(512, im.width || 512);
        c.height = Math.min(512, im.height || 512);
        const ctx = c.getContext("2d")!;
        ctx.drawImage(im, 0, 0, c.width, c.height);
        const imgData = ctx.getImageData(0, 0, c.width, c.height);
        const d = imgData.data;

        if (recMode === "panther") {
          for (let i = 0; i < d.length; i += 4) {
            const lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
            const v = Math.round(14 + lum * 30);
            d[i] = v;
            d[i + 1] = v + 1;
            d[i + 2] = v + 4;
          }
        } else if (recMode === "sanca") {
          for (let y = 0; y < c.height; y += 1) {
            for (let x = 0; x < c.width; x += 1) {
              const i = (y * c.width + x) * 4;
              const lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
              const diamond = Math.abs(Math.sin(x * 0.085) * Math.cos(y * 0.085));
              const ring = diamond > 0.48 && diamond < 0.72 ? 0.32 : diamond >= 0.72 ? 1.15 : 0.85;
              const shade = (0.45 + lum * 0.55) * ring;
              d[i] = Math.min(255, Math.round(138 * shade));
              d[i + 1] = Math.min(255, Math.round(112 * shade));
              d[i + 2] = Math.min(255, Math.round(54 * shade));
            }
          }
        } else if (recMode === "axolotl") {
          for (let i = 0; i < d.length; i += 4) {
            const lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
            d[i] = Math.min(255, Math.round(215 + lum * 38));
            d[i + 1] = Math.min(255, Math.round(145 + lum * 55));
            d[i + 2] = Math.min(255, Math.round(165 + lum * 50));
          }
        } else if (recMode === "frog") {
          for (let y = 0; y < c.height; y += 1) {
            for (let x = 0; x < c.width; x += 1) {
              const i = (y * c.width + x) * 4;
              const lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
              const spot = Math.sin(x * 0.11) * Math.cos(y * 0.11) > 0.62 ? 0.65 : 1.0;
              const shade = (0.55 + lum * 0.45) * spot;
              d[i] = Math.min(255, Math.round(47 * shade + 12));
              d[i + 1] = Math.min(255, Math.round(148 * shade + 24));
              d[i + 2] = Math.min(255, Math.round(52 * shade + 8));
            }
          }
        }
        ctx.putImageData(imgData, 0, 0);
        return c.toDataURL("image/jpeg", 0.88).split(",")[1];
      },
      { src: dataUrl, recMode: mode },
    );

    const newImgBuf = Buffer.from(outBase64, "base64");
    img.mimeType = "image/jpeg";
    img.bufferView = appendToBin(json, binChunks, byteLen, newImgBuf);
  }

  // Strip EXT_texture_webp if present since recolored images are now standard JPEG
  const texs = (json.textures as { source?: number; extensions?: { EXT_texture_webp?: { source?: number } } }[]) ?? [];
  for (const t of texs) {
    if (t.extensions?.EXT_texture_webp?.source !== undefined) {
      t.source = t.extensions.EXT_texture_webp.source;
      delete t.extensions.EXT_texture_webp;
      if (Object.keys(t.extensions).length === 0) delete t.extensions;
    }
  }
  if (Array.isArray(json.extensionsUsed)) {
    json.extensionsUsed = (json.extensionsUsed as string[]).filter((e) => e !== "EXT_texture_webp");
    if ((json.extensionsUsed as string[]).length === 0) delete json.extensionsUsed;
  }
  if (Array.isArray(json.extensionsRequired)) {
    json.extensionsRequired = (json.extensionsRequired as string[]).filter((e) => e !== "EXT_texture_webp");
    if ((json.extensionsRequired as string[]).length === 0) delete json.extensionsRequired;
  }

  const finalBin = Buffer.concat(binChunks);
  const buffers = (json.buffers as { byteLength: number }[]) ?? [{ byteLength: 0 }];
  buffers[0].byteLength = finalBin.length;
  json.buffers = buffers;
  writeGlb(glbPath, json, finalBin);
}

function fixSancaAnimation(glbPath: string): void {
  const { json, bin } = readGlb(glbPath);
  const nodes = (json.nodes as { name?: string }[]) ?? [];
  const spineBones = nodes
    .map((n, idx) => ({ idx, name: n.name ?? "" }))
    .filter((n) => /^Bone\d+_/i.test(n.name))
    .sort((a, b) => a.name.localeCompare(b.name));

  if (spineBones.length === 0) return;

  const binChunks = [bin];
  const byteLen = { value: bin.length };
  const frames = 25;
  const dur = 1.6;
  const times = new Float32Array(frames);
  for (let f = 0; f < frames; f += 1) times[f] = (f / (frames - 1)) * dur;
  const timeBv = appendToBin(json, binChunks, byteLen, Buffer.from(times.buffer));
  const timeAcc = addAccessor(json, timeBv, 5126, frames, "SCALAR", [0], [dur]);

  const samplers: Record<string, unknown>[] = [];
  const channels: Record<string, unknown>[] = [];

  spineBones.forEach((bone, bIdx) => {
    const quats = new Float32Array(frames * 4);
    const amp = bIdx < 2 ? 0.08 : 0.22;
    for (let f = 0; f < frames; f += 1) {
      const phase = (f / (frames - 1)) * Math.PI * 2 - bIdx * 0.55;
      const yaw = Math.sin(phase) * amp;
      const q = eulerYZXToQuat(0, yaw, 0);
      quats[f * 4] = q[0];
      quats[f * 4 + 1] = q[1];
      quats[f * 4 + 2] = q[2];
      quats[f * 4 + 3] = q[3];
    }
    const qBv = appendToBin(json, binChunks, byteLen, Buffer.from(quats.buffer));
    const qAcc = addAccessor(json, qBv, 5126, frames, "VEC4");
    const sIdx = samplers.length;
    samplers.push({ input: timeAcc, interpolation: "LINEAR", output: qAcc });
    channels.push({ sampler: sIdx, target: { node: bone.idx, path: "rotation" } });
  });

  json.animations = [{ name: "Slither", channels, samplers }];
  const finalBin = Buffer.concat(binChunks);
  const buffers = (json.buffers as { byteLength: number }[]) ?? [{ byteLength: 0 }];
  buffers[0].byteLength = finalBin.length;
  json.buffers = buffers;
  writeGlb(glbPath, json, finalBin);
}

interface BoneDef {
  name: string;
  parent: number;
  pos: [number, number, number];
}

type WeightAssignFn = (
  x: number,
  y: number,
  z: number,
  size: [number, number, number],
) => { joints: [number, number, number, number]; weights: [number, number, number, number] };

type AnimSampleFn = (boneIdx: number, phase: number) => [number, number, number];

async function buildRiggedFromMeshes(
  loader: GLTFLoader,
  srcPath: string,
  outPath: string,
  bones: BoneDef[],
  assignWeights: WeightAssignFn,
  clipName: string,
  duration: number,
  sampleAnim: AnimSampleFn,
  opts?: { addAxolotlGills?: boolean },
): Promise<void> {
  const srcBuf = readFileSync(srcPath);
  const ab = srcBuf.buffer.slice(srcBuf.byteOffset, srcBuf.byteOffset + srcBuf.byteLength);
  const gltf = await new Promise<{ scene: THREE.Group }>((res, rej) => loader.parse(ab, "", res, rej));

  // Normalize source meshes into +Z forward, +Y up, unit maxDim=1, bottom at Y=0
  gltf.scene.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(gltf.scene);
  const rawSize = new THREE.Vector3();
  const rawCenter = new THREE.Vector3();
  rawBox.getSize(rawSize);
  rawBox.getCenter(rawCenter);
  const invScale = 1 / Math.max(rawSize.x, rawSize.y, rawSize.z, 0.001);
  const normSize: [number, number, number] = [rawSize.x * invScale, rawSize.y * invScale, rawSize.z * invScale];

  // Collect source meshes & materials
  const srcData = readGlb(srcPath);
  const json: Record<string, unknown> = {
    asset: { version: "2.0", generator: "zoolynk-auto-rigger" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    materials: srcData.json.materials ?? [{ name: "default", pbrMetallicRoughness: { baseColorFactor: [0.8, 0.8, 0.8, 1] } }],
    textures: srcData.json.textures,
    images: srcData.json.images,
    samplers: srcData.json.samplers,
    extensionsUsed: srcData.json.extensionsUsed,
  };
  if (!json.textures) delete json.textures;
  if (!json.images) delete json.images;
  if (!json.samplers) delete json.samplers;
  if (!json.extensionsUsed) delete json.extensionsUsed;

  const binChunks: Buffer[] = [];
  const byteLen = { value: 0 };

  // Copy existing images into new bin
  const oldBvs = (srcData.json.bufferViews as { byteOffset?: number; byteLength: number }[]) ?? [];
  const newImgs = (json.images as { bufferView?: number }[]) ?? [];
  for (const im of newImgs) {
    if (im.bufferView === undefined) continue;
    const oldBv = oldBvs[im.bufferView];
    const start = oldBv.byteOffset ?? 0;
    const slice = Buffer.from(srcData.bin.subarray(start, start + oldBv.byteLength));
    im.bufferView = appendToBin(json, binChunks, byteLen, slice);
  }

  // Build primitives per mesh, transformed to normalized space & skinned
  const primitives: Record<string, unknown>[] = [];
  const vPos = new THREE.Vector3();
  const vNorm = new THREE.Vector3();
  const normMat = new THREE.Matrix3();

  // Map Three.js material to glTF material index by name and strip undeclared clearcoat extensions
  const matList = json.materials as { name?: string; extensions?: Record<string, unknown> }[];
  for (const m of matList) {
    if (m.extensions?.KHR_materials_clearcoat) {
      delete m.extensions.KHR_materials_clearcoat;
      if (Object.keys(m.extensions).length === 0) delete m.extensions;
    }
  }
  if (Array.isArray(json.extensionsUsed)) {
    json.extensionsUsed = (json.extensionsUsed as string[]).filter((e) => e !== "KHR_materials_clearcoat");
    if ((json.extensionsUsed as string[]).length === 0) delete json.extensionsUsed;
  }

  gltf.scene.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const geo = node.geometry as THREE.BufferGeometry;
    const posAttr = geo.attributes.position;
    if (!posAttr) return;
    const normAttr = geo.attributes.normal;
    const uvAttr = geo.attributes.uv;
    const count = posAttr.count;

    const positions = new Float32Array(count * 3);
    const normals = new Float32Array(count * 3);
    const uvs = uvAttr ? new Float32Array(count * 2) : null;
    const joints = new Uint16Array(count * 4);
    const weights = new Float32Array(count * 4);

    normMat.getNormalMatrix(node.matrixWorld);
    const pMin = [Infinity, Infinity, Infinity];
    const pMax = [-Infinity, -Infinity, -Infinity];

    for (let i = 0; i < count; i += 1) {
      vPos.fromBufferAttribute(posAttr, i).applyMatrix4(node.matrixWorld);
      const nx = (vPos.x - rawCenter.x) * invScale;
      const ny = (vPos.y - rawBox.min.y) * invScale;
      const nz = (vPos.z - rawCenter.z) * invScale;
      positions[i * 3] = nx;
      positions[i * 3 + 1] = ny;
      positions[i * 3 + 2] = nz;
      if (nx < pMin[0]) pMin[0] = nx;
      if (ny < pMin[1]) pMin[1] = ny;
      if (nz < pMin[2]) pMin[2] = nz;
      if (nx > pMax[0]) pMax[0] = nx;
      if (ny > pMax[1]) pMax[1] = ny;
      if (nz > pMax[2]) pMax[2] = nz;

      if (normAttr) {
        vNorm.fromBufferAttribute(normAttr, i).applyMatrix3(normMat).normalize();
        normals[i * 3] = vNorm.x;
        normals[i * 3 + 1] = vNorm.y;
        normals[i * 3 + 2] = vNorm.z;
      } else {
        normals[i * 3 + 1] = 1;
      }

      if (uvAttr && uvs) {
        uvs[i * 2] = uvAttr.getX(i);
        uvs[i * 2 + 1] = uvAttr.getY(i);
      }

      const w = assignWeights(nx, ny, nz, normSize);
      const sum = w.weights[0] + w.weights[1] + w.weights[2] + w.weights[3] || 1;
      for (let k = 0; k < 4; k += 1) {
        joints[i * 4 + k] = w.joints[k];
        weights[i * 4 + k] = w.weights[k] / sum;
      }
    }

    const posBv = appendToBin(json, binChunks, byteLen, Buffer.from(positions.buffer), 34962);
    const posAcc = addAccessor(json, posBv, 5126, count, "VEC3", pMin, pMax);
    const normBv = appendToBin(json, binChunks, byteLen, Buffer.from(normals.buffer), 34962);
    const normAcc = addAccessor(json, normBv, 5126, count, "VEC3");
    const jntBv = appendToBin(json, binChunks, byteLen, Buffer.from(joints.buffer), 34962);
    const jntAcc = addAccessor(json, jntBv, 5123, count, "VEC4");
    const wgtBv = appendToBin(json, binChunks, byteLen, Buffer.from(weights.buffer), 34962);
    const wgtAcc = addAccessor(json, wgtBv, 5126, count, "VEC4");

    const attributes: Record<string, number> = {
      POSITION: posAcc,
      NORMAL: normAcc,
      JOINTS_0: jntAcc,
      WEIGHTS_0: wgtAcc,
    };
    if (uvs) {
      const uvBv = appendToBin(json, binChunks, byteLen, Buffer.from(uvs.buffer), 34962);
      attributes.TEXCOORD_0 = addAccessor(json, uvBv, 5126, count, "VEC2");
    }

    let indicesAcc: number | undefined;
    if (geo.index) {
      const idxArr = new Uint32Array(geo.index.count);
      for (let i = 0; i < geo.index.count; i += 1) idxArr[i] = geo.index.getX(i);
      const idxBv = appendToBin(json, binChunks, byteLen, Buffer.from(idxArr.buffer), 34963);
      indicesAcc = addAccessor(json, idxBv, 5125, geo.index.count, "SCALAR");
    }

    const threeMat = Array.isArray(node.material) ? node.material[0] : node.material;
    const matIdx = Math.max(0, matList.findIndex((m) => m.name && threeMat?.name && m.name === threeMat.name));

    const prim: Record<string, unknown> = { attributes, material: matIdx, mode: 4 };
    if (indicesAcc !== undefined) prim.indices = indicesAcc;
    primitives.push(prim);
  });

  // Optional: add 6 pink external gill fronds to axolotl!
  if (opts?.addAxolotlGills) {
    const gillMatIdx = matList.length;
    matList.push({
      name: "Axolotl_Gills",
      pbrMetallicRoughness: { baseColorFactor: [0.96, 0.36, 0.56, 1.0], roughnessFactor: 0.55 },
    } as unknown as { name?: string });

    const gillPositions: number[] = [];
    const gillNormals: number[] = [];
    const gillJoints: number[] = [];
    const gillWeights: number[] = [];
    const gillIndices: number[] = [];
    const gillMin = [Infinity, Infinity, Infinity];
    const gillMax = [-Infinity, -Infinity, -Infinity];
    let vOff = 0;

    for (const side of [-1, 1]) {
      for (let g = 0; g < 3; g += 1) {
        const frond = new THREE.ConeGeometry(0.022, 0.14, 6);
        frond.rotateZ(side * (-0.9 - g * 0.28));
        frond.rotateY(side * (0.25 - g * 0.12));
        frond.translate(side * 0.11, 0.13 + (g - 1) * 0.026, 0.26 - g * 0.02);
        const fPos = frond.attributes.position;
        const fNorm = frond.attributes.normal;
        for (let i = 0; i < fPos.count; i += 1) {
          const gx = fPos.getX(i);
          const gy = fPos.getY(i);
          const gz = fPos.getZ(i);
          gillPositions.push(gx, gy, gz);
          gillNormals.push(fNorm.getX(i), fNorm.getY(i), fNorm.getZ(i));
          gillJoints.push(1, 0, 0, 0); // bound to Head bone (index 1)
          gillWeights.push(1, 0, 0, 0);
          if (gx < gillMin[0]) gillMin[0] = gx;
          if (gy < gillMin[1]) gillMin[1] = gy;
          if (gz < gillMin[2]) gillMin[2] = gz;
          if (gx > gillMax[0]) gillMax[0] = gx;
          if (gy > gillMax[1]) gillMax[1] = gy;
          if (gz > gillMax[2]) gillMax[2] = gz;
        }
        if (frond.index) {
          for (let i = 0; i < frond.index.count; i += 1) {
            gillIndices.push(vOff + frond.index.getX(i));
          }
        }
        vOff += fPos.count;
      }
    }

    const gpBv = appendToBin(json, binChunks, byteLen, Buffer.from(new Float32Array(gillPositions).buffer), 34962);
    const gnBv = appendToBin(json, binChunks, byteLen, Buffer.from(new Float32Array(gillNormals).buffer), 34962);
    const gjBv = appendToBin(json, binChunks, byteLen, Buffer.from(new Uint16Array(gillJoints).buffer), 34962);
    const gwBv = appendToBin(json, binChunks, byteLen, Buffer.from(new Float32Array(gillWeights).buffer), 34962);
    const giBv = appendToBin(json, binChunks, byteLen, Buffer.from(new Uint16Array(gillIndices).buffer), 34963);
    const gCount = gillPositions.length / 3;
    primitives.push({
      attributes: {
        POSITION: addAccessor(json, gpBv, 5126, gCount, "VEC3", gillMin, gillMax),
        NORMAL: addAccessor(json, gnBv, 5126, gCount, "VEC3"),
        JOINTS_0: addAccessor(json, gjBv, 5123, gCount, "VEC4"),
        WEIGHTS_0: addAccessor(json, gwBv, 5126, gCount, "VEC4"),
      },
      indices: addAccessor(json, giBv, 5123, gillIndices.length, "SCALAR"),
      material: gillMatIdx,
      mode: 4,
    });
  }

  json.meshes = [{ name: "RiggedCreature", primitives }];

  // Nodes: [0]=RootGroup, [1]=MeshNode, [2..2+N-1]=Bone nodes
  const boneStartNode = 2;
  const nodes: Record<string, unknown>[] = [
    { name: "CreatureRoot", children: [1, boneStartNode] },
    { name: "SkinnedBody", mesh: 0, skin: 0 },
  ];

  // Compute world positions & inverseBindMatrices for bones
  const worldPos: [number, number, number][] = [];
  for (let i = 0; i < bones.length; i += 1) {
    const b = bones[i];
    if (b.parent < 0) {
      worldPos.push([...b.pos]);
    } else {
      const p = worldPos[b.parent];
      worldPos.push([p[0] + b.pos[0], p[1] + b.pos[1], p[2] + b.pos[2]]);
    }
    const nodeObj: Record<string, unknown> = { name: b.name, translation: b.pos, children: [] as number[] };
    nodes.push(nodeObj);
  }
  for (let i = 0; i < bones.length; i += 1) {
    const p = bones[i].parent;
    if (p >= 0) {
      (nodes[boneStartNode + p].children as number[]).push(boneStartNode + i);
    }
  }
  for (const n of nodes) {
    if (Array.isArray(n.children) && n.children.length === 0) delete n.children;
  }
  json.nodes = nodes;

  const ibm = new Float32Array(bones.length * 16);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < bones.length; i += 1) {
    const wp = worldPos[i];
    m4.makeTranslation(-wp[0], -wp[1], -wp[2]);
    ibm.set(m4.elements, i * 16);
  }
  const ibmBv = appendToBin(json, binChunks, byteLen, Buffer.from(ibm.buffer));
  const ibmAcc = addAccessor(json, ibmBv, 5126, bones.length, "MAT4");
  json.skins = [
    {
      name: "CreatureSkin",
      inverseBindMatrices: ibmAcc,
      joints: bones.map((_, i) => boneStartNode + i),
    },
  ];

  // Build AnimationClip
  const frames = 25;
  const times = new Float32Array(frames);
  for (let f = 0; f < frames; f += 1) times[f] = (f / (frames - 1)) * duration;
  const timeBv = appendToBin(json, binChunks, byteLen, Buffer.from(times.buffer));
  const timeAcc = addAccessor(json, timeBv, 5126, frames, "SCALAR", [0], [duration]);

  const samplers: Record<string, unknown>[] = [];
  const channels: Record<string, unknown>[] = [];
  for (let bIdx = 0; bIdx < bones.length; bIdx += 1) {
    const quats = new Float32Array(frames * 4);
    let anyNonZero = false;
    for (let f = 0; f < frames; f += 1) {
      const phase = (f / (frames - 1)) * Math.PI * 2;
      const [rx, ry, rz] = sampleAnim(bIdx, phase);
      if (Math.abs(rx) > 1e-4 || Math.abs(ry) > 1e-4 || Math.abs(rz) > 1e-4) anyNonZero = true;
      const q = eulerYZXToQuat(rx, ry, rz);
      quats[f * 4] = q[0];
      quats[f * 4 + 1] = q[1];
      quats[f * 4 + 2] = q[2];
      quats[f * 4 + 3] = q[3];
    }
    if (!anyNonZero) continue;
    const qBv = appendToBin(json, binChunks, byteLen, Buffer.from(quats.buffer));
    const qAcc = addAccessor(json, qBv, 5126, frames, "VEC4");
    const sIdx = samplers.length;
    samplers.push({ input: timeAcc, interpolation: "LINEAR", output: qAcc });
    channels.push({ sampler: sIdx, target: { node: boneStartNode + bIdx, path: "rotation" } });
  }
  json.animations = [{ name: clipName, channels, samplers }];

  const finalBin = Buffer.concat(binChunks);
  json.buffers = [{ byteLength: finalBin.length }];
  writeGlb(outPath, json, finalBin);
}

function stripSkeletonFromProp(glbPath: string): void {
  const { json } = readGlb(glbPath);
  delete json.animations;
  delete json.skins;
  const nodes = (json.nodes as Record<string, unknown>[]) ?? [];
  for (const n of nodes) delete n.skin;
  const meshes = (json.meshes as { primitives?: { attributes?: Record<string, number> }[] }[]) ?? [];
  for (const m of meshes) {
    for (const p of m.primitives ?? []) {
      if (p.attributes) {
        delete p.attributes.JOINTS_0;
        delete p.attributes.WEIGHTS_0;
      }
    }
  }
  const { bin } = readGlb(glbPath);
  writeGlb(glbPath, json, bin);
}

// --- Weight & Animation Definitions ---
function quadrupedRig(strideSpeed: number, strideAmp: number, tailAmp: number): {
  bones: BoneDef[];
  weights: WeightAssignFn;
  anim: AnimSampleFn;
} {
  // 0:Root, 1:Spine, 2:Head, 3:Tail1, 4:Tail2, 5:Tail3, 6:Leg_FL, 7:Leg_FR, 8:Leg_HL, 9:Leg_HR
  const bones: BoneDef[] = [
    { name: "Root", parent: -1, pos: [0, 0.14, 0] },
    { name: "Spine", parent: 0, pos: [0, 0, 0.05] },
    { name: "Head", parent: 1, pos: [0, 0.03, 0.22] },
    { name: "Tail1", parent: 0, pos: [0, -0.02, -0.15] },
    { name: "Tail2", parent: 3, pos: [0, -0.01, -0.16] },
    { name: "Tail3", parent: 4, pos: [0, 0, -0.16] },
    { name: "Leg_FL", parent: 0, pos: [0.1, 0, 0.18] },
    { name: "Leg_FR", parent: 0, pos: [-0.1, 0, 0.18] },
    { name: "Leg_HL", parent: 0, pos: [0.1, 0, -0.14] },
    { name: "Leg_HR", parent: 0, pos: [-0.1, 0, -0.14] },
  ];

  const weights: WeightAssignFn = (x, y, z, [sx, sy, sz]) => {
    const zn = z / Math.max(sz, 0.01); // roughly [-0.5..0.5]
    const yn = y / Math.max(sy, 0.01); // [0..1]
    const xn = x / Math.max(sx * 0.5, 0.01); // [-1..1]

    if (yn < 0.48 && Math.abs(xn) > 0.26) {
      if (zn > 0.02) {
        const leg = xn >= 0 ? 6 : 7;
        return { joints: [leg, 1, 0, 0], weights: [0.85, 0.15, 0, 0] };
      }
      if (zn > -0.35) {
        const leg = xn >= 0 ? 8 : 9;
        return { joints: [leg, 3, 0, 0], weights: [0.85, 0.15, 0, 0] };
      }
    }
    if (zn >= 0.24) return { joints: [2, 1, 0, 0], weights: [0.8, 0.2, 0, 0] };
    if (zn >= 0.0) return { joints: [1, 2, 0, 0], weights: [0.82, 0.18, 0, 0] };
    if (zn >= -0.18) return { joints: [3, 1, 0, 0], weights: [0.78, 0.22, 0, 0] };
    if (zn >= -0.34) return { joints: [4, 3, 0, 0], weights: [0.8, 0.2, 0, 0] };
    return { joints: [5, 4, 0, 0], weights: [0.85, 0.15, 0, 0] };
  };

  const anim: AnimSampleFn = (b, phase) => {
    const p = phase * strideSpeed;
    if (b === 1) return [0, Math.sin(p) * 0.07, 0];
    if (b === 2) return [Math.sin(p * 2) * 0.04, -Math.sin(p) * 0.06, 0];
    if (b === 3) return [0, Math.sin(p - 0.6) * tailAmp * 0.5, 0];
    if (b === 4) return [0, Math.sin(p - 1.3) * tailAmp * 0.75, 0];
    if (b === 5) return [0, Math.sin(p - 2.0) * tailAmp, 0];
    if (b === 6 || b === 9) return [Math.sin(p) * strideAmp, 0, 0];
    if (b === 7 || b === 8) return [Math.sin(p + Math.PI) * strideAmp, 0, 0];
    return [0, 0, 0];
  };

  return { bones, weights, anim };
}

async function main() {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  const browser = await chromium.launch();
  const page = await browser.newPage();

  try {
    // 1. Recolor macan-kumbang.glb to black panther
    await recolorEmbeddedImages(page, resolve("public/assets/hutan-tropis-asia/macan-kumbang.glb"), "panther");
    console.log("OK recolor macan-kumbang.glb");

    // 2. Recolor & fix slither animation on ular-sanca.glb
    await recolorEmbeddedImages(page, resolve("public/assets/hutan-tropis-asia/ular-sanca.glb"), "sanca");
    fixSancaAnimation(resolve("public/assets/hutan-tropis-asia/ular-sanca.glb"));
    console.log("OK recolor + smooth slither ular-sanca.glb");

    // 3. Strip skeleton from prop-log.glb in both biomes for instancing
    stripSkeletonFromProp(resolve("public/assets/hutan-tropis-asia/prop-log.glb"));
    stripSkeletonFromProp(resolve("public/assets/sungai-danau-rawa/prop-log.glb"));
    console.log("OK stripped prop-log.glb skeletons");

    // 4. Rig komodo.glb
    const komodoRig = quadrupedRig(1, 0.44, 0.28);
    await buildRiggedFromMeshes(
      loader,
      `${TMP}/komodo-prep.glb`,
      resolve("public/assets/hutan-tropis-asia/komodo.glb"),
      komodoRig.bones,
      komodoRig.weights,
      "Walk",
      1.2,
      komodoRig.anim,
    );
    console.log("OK rigged komodo.glb");

    // 5. Rig bunglon-hutan.glb
    const bunglonRig = quadrupedRig(1, 0.36, 0.14);
    await buildRiggedFromMeshes(
      loader,
      `${TMP}/bunglon-prep.glb`,
      resolve("public/assets/hutan-tropis-asia/bunglon-hutan.glb"),
      bunglonRig.bones,
      bunglonRig.weights,
      "Walk",
      1.4,
      bunglonRig.anim,
    );
    console.log("OK rigged bunglon-hutan.glb");

    // 6. Rig katak-rawa.glb (5-bone Hop)
    const frogBones: BoneDef[] = [
      { name: "Root", parent: -1, pos: [0, 0.08, 0] },
      { name: "Body", parent: 0, pos: [0, 0.04, 0.04] },
      { name: "Head", parent: 1, pos: [0, 0.05, 0.12] },
      { name: "Leg_L", parent: 0, pos: [0.09, 0.02, -0.14] },
      { name: "Leg_R", parent: 0, pos: [-0.09, 0.02, -0.14] },
    ];
    await recolorEmbeddedImages(page, `${TMP}/katak-prep.glb`, "frog");
    await buildRiggedFromMeshes(
      loader,
      `${TMP}/katak-prep.glb`,
      resolve("public/assets/sungai-danau-rawa/katak-rawa.glb"),
      frogBones,
      (x, _y, z, [sx, , sz]) => {
        const zn = z / Math.max(sz, 0.01);
        const xn = x / Math.max(sx * 0.5, 0.01);
        if (zn < -0.05 && Math.abs(xn) > 0.22) {
          return { joints: [xn >= 0 ? 3 : 4, 1, 0, 0], weights: [0.85, 0.15, 0, 0] };
        }
        if (zn > 0.16) return { joints: [2, 1, 0, 0], weights: [0.75, 0.25, 0, 0] };
        return { joints: [1, 0, 0, 0], weights: [1, 0, 0, 0] };
      },
      "Hop",
      1.0,
      (b, phase) => {
        const s = Math.max(0, Math.sin(phase));
        if (b === 1) return [-s * 0.24, 0, 0];
        if (b === 2) return [s * 0.1, 0, 0];
        if (b === 3 || b === 4) return [s * 0.58, 0, 0];
        return [0, 0, 0];
      },
    );
    console.log("OK rigged katak-rawa.glb");

    // 7. Rig berang-berang.glb (7-bone Swim from river-otter)
    const otterSrc = `${TMP}/otter-poly.glb`;
    const otterRes = await fetch(
      "https://huggingface.co/datasets/codepawl/google-poly-glb/resolve/main/objects/river-otter-djw3jeuwxq-/river-otter-djw3jeuwxq-.glb",
    );
    writeFileSync(otterSrc, Buffer.from(await otterRes.arrayBuffer()));
    const otterBones: BoneDef[] = [
      { name: "Root", parent: -1, pos: [0, 0.14, 0] },
      { name: "Head", parent: 0, pos: [0, 0.06, 0.24] },
      { name: "Tail1", parent: 0, pos: [0, -0.02, -0.14] },
      { name: "Tail2", parent: 2, pos: [0, -0.02, -0.18] },
      { name: "Leg_HL", parent: 0, pos: [0.08, -0.04, -0.14] },
      { name: "Leg_HR", parent: 0, pos: [-0.08, -0.04, -0.14] },
    ];
    await buildRiggedFromMeshes(
      loader,
      otterSrc,
      resolve("public/assets/sungai-danau-rawa/berang-berang.glb"),
      otterBones,
      (x, y, z, [sx, sy, sz]) => {
        const zn = z / Math.max(sz, 0.01);
        const yn = y / Math.max(sy, 0.01);
        const xn = x / Math.max(sx * 0.5, 0.01);
        if (yn < 0.4 && zn < -0.05 && Math.abs(xn) > 0.28) {
          return { joints: [xn >= 0 ? 4 : 5, 0, 0, 0], weights: [0.85, 0.15, 0, 0] };
        }
        if (zn > 0.18) return { joints: [1, 0, 0, 0], weights: [0.85, 0.15, 0, 0] };
        if (zn < -0.25) return { joints: [3, 2, 0, 0], weights: [0.82, 0.18, 0, 0] };
        if (zn < -0.05) return { joints: [2, 0, 0, 0], weights: [0.8, 0.2, 0, 0] };
        return { joints: [0, 0, 0, 0], weights: [1, 0, 0, 0] };
      },
      "Swim",
      1.1,
      (b, phase) => {
        if (b === 1) return [Math.sin(phase) * 0.06, Math.cos(phase) * 0.1, 0];
        if (b === 2) return [Math.sin(phase - 0.5) * 0.16, Math.sin(phase) * 0.12, 0];
        if (b === 3) return [Math.sin(phase - 1.2) * 0.26, Math.sin(phase - 0.8) * 0.2, 0];
        if (b === 4) return [Math.sin(phase) * 0.45, 0, 0];
        if (b === 5) return [Math.sin(phase + Math.PI) * 0.45, 0, 0];
        return [0, 0, 0];
      },
    );
    console.log("OK rigged berang-berang.glb");

    // 8. Upgrade + Rig axolotl.glb (salamander + pink external gills + pink skin + Swim)
    const salSrc = `${TMP}/salamander-poly.glb`;
    const salRes = await fetch(
      "https://huggingface.co/datasets/codepawl/google-poly-glb/resolve/main/objects/salamander-eqjmagmr-pm/salamander-eqjmagmr-pm.glb",
    );
    writeFileSync(salSrc, Buffer.from(await salRes.arrayBuffer()));
    await recolorEmbeddedImages(page, salSrc, "axolotl");
    const axoBones: BoneDef[] = [
      { name: "Root", parent: -1, pos: [0, 0.1, 0] },
      { name: "Head", parent: 0, pos: [0, 0.02, 0.22] },
      { name: "Tail1", parent: 0, pos: [0, 0, -0.1] },
      { name: "Tail2", parent: 2, pos: [0, 0, -0.16] },
      { name: "Tail3", parent: 3, pos: [0, 0, -0.16] },
    ];
    await buildRiggedFromMeshes(
      loader,
      salSrc,
      resolve("public/assets/sungai-danau-rawa/axolotl.glb"),
      axoBones,
      (_x, _y, z, [, , sz]) => {
        const zn = z / Math.max(sz, 0.01);
        if (zn > 0.18) return { joints: [1, 0, 0, 0], weights: [0.85, 0.15, 0, 0] };
        if (zn < -0.3) return { joints: [4, 3, 0, 0], weights: [0.85, 0.15, 0, 0] };
        if (zn < -0.14) return { joints: [3, 2, 0, 0], weights: [0.8, 0.2, 0, 0] };
        if (zn < 0.02) return { joints: [2, 0, 0, 0], weights: [0.78, 0.22, 0, 0] };
        return { joints: [0, 0, 0, 0], weights: [1, 0, 0, 0] };
      },
      "Swim",
      1.2,
      (b, phase) => {
        if (b === 1) return [0, Math.sin(phase) * 0.08, 0];
        if (b === 2) return [0, Math.sin(phase - 0.7) * 0.18, 0];
        if (b === 3) return [0, Math.sin(phase - 1.4) * 0.28, 0];
        if (b === 4) return [0, Math.sin(phase - 2.1) * 0.36, 0];
        return [0, 0, 0];
      },
      { addAxolotlGills: true },
    );
    console.log("OK upgraded & rigged axolotl.glb");
  } finally {
    await browser.close();
  }
}

void main();
