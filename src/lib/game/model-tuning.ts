/**
 * Purpose: Per-model orientation normalization (+Z forward, +Y up) and GPU vertex-shader swim waves for static textured GLBs.
 * Caller: AnimalModel, FishSchools
 * Dependencies: three, three/examples/jsm/utils/SkeletonUtils.js
 * Main Exports: SWIM_TIME_UNIFORM, getModelTuning, buildNormalizedCreature
 * Side Effects: clones materials and attaches WebGL vertex-shader hooks via onBeforeCompile.
 */

import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";

export type SwimMode =
  | "none"
  | "fish-wave-x"
  | "manta-flap"
  | "cetacean-wave-z"
  | "reptile-wave-z"
  | "wing-flap-x"
  | "stride-bob";

export interface ModelTuning {
  rot: [number, number, number];
  swimMode: SwimMode;
  waveAmp?: number;
  waveFreq?: number;
  hiddenMeshes?: string[];
  surfaceSink?: number;
  groundOffset?: number;
  allowBlend?: boolean;
  clipRange?: [number, number];
}

export const SWIM_TIME_UNIFORM = { value: 0 };

const DEFAULT_TUNING: ModelTuning = {
  rot: [0, 0, 0],
  swimMode: "none",
};

const MODEL_TUNING: Record<string, ModelTuning> = {
  "/assets/terumbu-karang/ikan-badut.glb": {
    rot: [0, 0, 0],
    swimMode: "none",
  },
  "/assets/terumbu-karang/botana-biru.glb": {
    rot: [0, -Math.PI / 2, 0],
    swimMode: "fish-wave-x",
    waveAmp: 0.095,
    waveFreq: 6.2,
  },
  "/assets/terumbu-karang/ikan-lepu.glb": {
    rot: [0, -Math.PI / 2, 0],
    swimMode: "fish-wave-x",
    waveAmp: 0.07,
    waveFreq: 4.3,
  },
  "/assets/terumbu-karang/kuda-laut.glb": {
    rot: [0, 0, 0],
    swimMode: "none",
  },
  "/assets/terumbu-karang/penyu-hijau.glb": {
    rot: [0, 0, 0],
    swimMode: "none",
  },
  "/assets/terumbu-karang/gurita.glb": {
    rot: [0, 0, 0],
    swimMode: "none",
    hiddenMeshes: ["pPlane1_lambert1_0"],
  },
  "/assets/terumbu-karang/bintang-laut.glb": {
    rot: [0, 0, (85 * Math.PI) / 180],
    swimMode: "none",
  },
  "/assets/terumbu-karang/pari-manta.glb": {
    rot: [0, 0, 0],
    swimMode: "none",
  },
  "/assets/terumbu-karang/lumba-lumba.glb": {
    rot: [0, 0, 0],
    swimMode: "none",
  },
  "/assets/terumbu-karang/hiu-karang-sirip-hitam.glb": {
    rot: [0, Math.PI / 2, 0],
    swimMode: "none",
  },
  "/assets/terumbu-karang/hiu-paus.glb": {
    rot: [0, -Math.PI / 2, 0],
    swimMode: "fish-wave-x",
    waveAmp: 0.08,
    waveFreq: 3.4,
  },
  "/assets/terumbu-karang/ikan-napoleon.glb": {
    rot: [0, -Math.PI / 2, 0],
    swimMode: "fish-wave-x",
    waveAmp: 0.09,
    waveFreq: 5.0,
  },
  "/assets/terumbu-karang/ikan-mandarin.glb": {
    rot: [0, -Math.PI / 2, 0],
    swimMode: "fish-wave-x",
    waveAmp: 0.095,
    waveFreq: 6.4,
  },
  "/assets/terumbu-karang/ikan-buntal-kotak.glb": {
    rot: [0, -Math.PI / 2, 0],
    swimMode: "fish-wave-x",
    waveAmp: 0.055,
    waveFreq: 6.8,
  },
  "/assets/terumbu-karang/ikan-buntal-landak.glb": {
    rot: [0, -Math.PI / 2, 0],
    swimMode: "fish-wave-x",
    waveAmp: 0.065,
    waveFreq: 5.8,
  },
  "/assets/terumbu-karang/ikan-mola-mola.glb": {
    rot: [0, -Math.PI / 2, 0],
    swimMode: "fish-wave-x",
    waveAmp: 0.06,
    waveFreq: 3.6,
  },
  "/assets/terumbu-karang/ikan-layaran.glb": {
    rot: [0, -Math.PI / 2, 0],
    swimMode: "fish-wave-x",
    waveAmp: 0.085,
    waveFreq: 6.5,
  },
  "/assets/terumbu-karang/ikan-platak.glb": {
    rot: [0, -Math.PI / 2, 0],
    swimMode: "fish-wave-x",
    waveAmp: 0.075,
    waveFreq: 4.8,
  },
  "/assets/terumbu-karang/ikan-barakuda.glb": {
    rot: [0, 0, 0],
    swimMode: "none",
  },
  "/assets/terumbu-karang/ubur-ubur-kristal.glb": {
    rot: [0, 0, 0.45],
    swimMode: "none",
    allowBlend: true,
  },
  "/assets/terumbu-karang/school-butterfly.glb": {
    rot: [0, -Math.PI / 2, 0],
    swimMode: "fish-wave-x",
    waveAmp: 0.105,
    waveFreq: 7.0,
  },
  "/assets/terumbu-karang/school-tang.glb": {
    rot: [0, -Math.PI / 2, 0],
    swimMode: "fish-wave-x",
    waveAmp: 0.105,
    waveFreq: 7.0,
  },
  "/assets/terumbu-karang/school-moorish.glb": {
    rot: [0, -Math.PI / 2, 0],
    swimMode: "fish-wave-x",
    waveAmp: 0.105,
    waveFreq: 7.0,
  },
  "/assets/terumbu-karang/school-angel.glb": {
    rot: [0, -Math.PI / 2, 0],
    swimMode: "fish-wave-x",
    waveAmp: 0.105,
    waveFreq: 7.0,
  },
  "/assets/terumbu-karang/school-snapper.glb": {
    rot: [0, -Math.PI / 2, 0],
    swimMode: "fish-wave-x",
    waveAmp: 0.105,
    waveFreq: 7.0,
  },
  "/assets/terumbu-karang/school-trigger.glb": {
    rot: [0, -Math.PI / 2, 0],
    swimMode: "fish-wave-x",
    waveAmp: 0.105,
    waveFreq: 7.0,
  },
  "/assets/terumbu-karang/ambient-whale.glb": {
    rot: [0, 0, 0],
    swimMode: "none",
  },
  "/assets/terumbu-karang/ambient-jellyfish.glb": {
    rot: [0, 0, -0.55],
    swimMode: "none",
    allowBlend: true,
  },
  "/assets/hutan-tropis-asia/drone.glb": {
    rot: [0, 0, 0],
    swimMode: "none",
    hiddenMeshes: ["Drone_Guns_0"],
  },
  "/assets/hutan-tropis-asia/babi-hutan.glb": { rot: [0, 0, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/badak-jawa.glb": { rot: [0, -Math.PI / 2, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/belalang-sembah.glb": { rot: [0, 0, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/beruang-madu.glb": { rot: [0, 0, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/bunglon-hutan.glb": { rot: [0, 0, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/burung-hantu-hutan.glb": { rot: [0, 0, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/burung-kolibri.glb": { rot: [0, Math.PI / 2, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/burung-nuri.glb": { rot: [0, 0, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/burung-tukan.glb": { rot: [0, 0, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/elang-jawa.glb": { rot: [0, -Math.PI / 2, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/gajah-sumatra.glb": { rot: [0, Math.PI, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/harimau-sumatra.glb": { rot: [0, Math.PI, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/kera-hutan.glb": { rot: [0, 0, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/komodo.glb": { rot: [0, 0, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/kupu-sayap-burung.glb": { rot: [0, 0, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/lebah-hutan.glb": { rot: [0, 0, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/macan-kumbang.glb": { rot: [0, -Math.PI / 2, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/merpati-hutan.glb": { rot: [0, 0, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/rusa-timor.glb": { rot: [0, 0, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/ular-sanca.glb": { rot: [0, 0, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/npc-bird.glb": { rot: [0, 0, 0], swimMode: "none" },
  "/assets/hutan-tropis-asia/npc-butterfly.glb": { rot: [0, Math.PI / 2, 0], swimMode: "none" },
  "/assets/sungai-danau-rawa/axolotl.glb": { rot: [0, 0, 0], swimMode: "none" },
  "/assets/sungai-danau-rawa/berang-berang.glb": { rot: [0, 0, 0], swimMode: "none" },
  "/assets/sungai-danau-rawa/buaya-muara.glb": { rot: [0, 0, 0], swimMode: "none", surfaceSink: -0.36 },
  "/assets/sungai-danau-rawa/capung-rawa.glb": { rot: [0, 0, 0], swimMode: "none", allowBlend: true },
  "/assets/sungai-danau-rawa/ikan-cupang.glb": { rot: [0, -Math.PI / 2, 0], swimMode: "fish-wave-x", waveAmp: 0.09, waveFreq: 5.8 },
  "/assets/sungai-danau-rawa/ikan-koi.glb": { rot: [0, -Math.PI / 2, 0], swimMode: "none" },
  "/assets/sungai-danau-rawa/itik-rawa.glb": { rot: [0, 0, 0], swimMode: "none" },
  "/assets/sungai-danau-rawa/katak-rawa.glb": { rot: [0, 0, 0], swimMode: "none" },
  "/assets/sungai-danau-rawa/ikan-arwana.glb": { rot: [0, -Math.PI / 2, 0], swimMode: "fish-wave-x", waveAmp: 0.085, waveFreq: 5.0 },
  "/assets/sungai-danau-rawa/ikan-pemanah.glb": { rot: [0, -Math.PI / 2, 0], swimMode: "fish-wave-x", waveAmp: 0.09, waveFreq: 6.0 },
  "/assets/sungai-danau-rawa/ikan-gurame.glb": { rot: [0, -Math.PI / 2, 0], swimMode: "fish-wave-x", waveAmp: 0.08, waveFreq: 4.8 },
  "/assets/sungai-danau-rawa/lele-raksasa.glb": { rot: [0, -Math.PI / 2, 0], swimMode: "fish-wave-x", waveAmp: 0.075, waveFreq: 3.8 },
  "/assets/sungai-danau-rawa/ikan-gabus.glb": { rot: [0, -Math.PI / 2, 0], swimMode: "fish-wave-x", waveAmp: 0.085, waveFreq: 5.2 },
  "/assets/sungai-danau-rawa/ikan-pelangi-papua.glb": { rot: [0, -Math.PI / 2, 0], swimMode: "fish-wave-x", waveAmp: 0.1, waveFreq: 6.8 },
  "/assets/sungai-danau-rawa/ikan-betok.glb": { rot: [0, -Math.PI / 2, 0], swimMode: "fish-wave-x", waveAmp: 0.095, waveFreq: 6.4 },
  "/assets/sungai-danau-rawa/ikan-piranha.glb": { rot: [0, -Math.PI / 2, 0], swimMode: "fish-wave-x", waveAmp: 0.095, waveFreq: 6.2 },
  "/assets/sungai-danau-rawa/ikan-diskus.glb": { rot: [0, -Math.PI / 2, 0], swimMode: "fish-wave-x", waveAmp: 0.08, waveFreq: 4.5 },
  "/assets/sungai-danau-rawa/ikan-manfish.glb": { rot: [0, -Math.PI / 2, 0], swimMode: "fish-wave-x", waveAmp: 0.085, waveFreq: 5.0 },
  "/assets/sungai-danau-rawa/ikan-belalai-gajah.glb": { rot: [0, -Math.PI / 2, 0], swimMode: "fish-wave-x", waveAmp: 0.09, waveFreq: 5.6 },
  "/assets/sungai-danau-rawa/ikan-aligator.glb": { rot: [0, -Math.PI / 2, 0], swimMode: "fish-wave-x", waveAmp: 0.07, waveFreq: 3.6 },
  "/assets/sungai-danau-rawa/npc-danio.glb": { rot: [0, -Math.PI / 2, 0], swimMode: "fish-wave-x", waveAmp: 0.105, waveFreq: 7.2 },
  "/assets/sungai-danau-rawa/npc-tetra.glb": { rot: [0, -Math.PI / 2, 0], swimMode: "fish-wave-x", waveAmp: 0.105, waveFreq: 7.2 },
  "/assets/sungai-danau-rawa/npc-carp.glb": { rot: [0, -Math.PI / 2, 0], swimMode: "fish-wave-x", waveAmp: 0.09, waveFreq: 5.5 },
};

export function getModelTuning(modelUrl: string): ModelTuning {
  return MODEL_TUNING[modelUrl] ?? DEFAULT_TUNING;
}

function patchStandardMaterial(
  material: THREE.MeshStandardMaterial,
  tuning: ModelTuning,
): void {
  if (material.userData.zoolynkTuned) return;
  material.userData.zoolynkTuned = true;
  material.roughness = Math.min(material.roughness, 0.72);
  if (material.transparent && material.map && !tuning.allowBlend) {
    material.transparent = false;
    material.alphaTest = 0.35;
    material.depthWrite = true;
    material.needsUpdate = true;
  }
}

function attachSwimShader(
  material: THREE.MeshStandardMaterial,
  geometry: THREE.BufferGeometry,
  tuning: ModelTuning,
  phaseOffset: number,
): THREE.MeshStandardMaterial {
  if (tuning.swimMode === "none") {
    patchStandardMaterial(material, tuning);
    return material;
  }
  const mat = material.clone();
  patchStandardMaterial(mat, tuning);

  geometry.computeBoundingBox();
  const bb = geometry.boundingBox;
  if (!bb) return mat;

  const amp = tuning.waveAmp ?? 0.09;
  const freq = tuning.waveFreq ?? 6.0;
  const lenX = Math.max(bb.max.x - bb.min.x, 0.001);
  const lenZ = Math.max(bb.max.z - bb.min.z, 0.001);
  const halfSpanY = Math.max(Math.abs(bb.max.y), Math.abs(bb.min.y), 0.001);
  const halfSpanX = Math.max(Math.abs(bb.max.x), Math.abs(bb.min.x), 0.001);
  const head = tuning.swimMode === "fish-wave-x" ? bb.max.x : bb.max.z;
  const len = tuning.swimMode === "fish-wave-x" ? lenX : lenZ;

  mat.customProgramCacheKey = () => `zoolynk-swim-${tuning.swimMode}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSwimTime = SWIM_TIME_UNIFORM;
    shader.uniforms.uPhase = { value: phaseOffset };
    shader.uniforms.uAmp = { value: amp };
    shader.uniforms.uFreq = { value: freq };
    shader.uniforms.uHead = { value: head };
    shader.uniforms.uLen = { value: len };
    shader.uniforms.uHalfSpan = { value: halfSpanY };
    shader.uniforms.uHalfSpanX = { value: halfSpanX };

    shader.vertexShader = shader.vertexShader.replace(
      "#include <common>",
      `#include <common>
uniform float uSwimTime;
uniform float uPhase;
uniform float uAmp;
uniform float uFreq;
uniform float uHead;
uniform float uLen;
uniform float uHalfSpan;
uniform float uHalfSpanX;`,
    );

    const worldPhaseHeader = `
#ifdef USE_INSTANCING
float worldPhase = (instanceMatrix[3].x + instanceMatrix[3].z) * 0.85 + uPhase;
#else
float worldPhase = (modelMatrix[3].x + modelMatrix[3].z) * 0.85 + uPhase;
#endif`;

    let waveSnippet = "";
    if (tuning.swimMode === "fish-wave-x") {
      waveSnippet = `${worldPhaseHeader}
float tTail = clamp((uHead - position.x) / uLen, 0.0, 1.0);
transformed.z += sin(uSwimTime * uFreq + worldPhase - tTail * 4.4) * (uAmp * uLen * tTail * tTail);`;
    } else if (tuning.swimMode === "manta-flap") {
      waveSnippet = `${worldPhaseHeader}
float w = clamp(abs(position.y) / uHalfSpan, 0.0, 1.0);
transformed.z += sin(uSwimTime * uFreq + worldPhase - w * 2.2) * (uAmp * uHalfSpan * w * w);`;
    } else if (tuning.swimMode === "cetacean-wave-z") {
      waveSnippet = `${worldPhaseHeader}
float tTail = clamp((uHead - position.z) / uLen, 0.0, 1.0);
transformed.y += sin(uSwimTime * uFreq + worldPhase - tTail * 3.8) * (uAmp * uLen * tTail * tTail);`;
    } else if (tuning.swimMode === "reptile-wave-z") {
      waveSnippet = `${worldPhaseHeader}
float tTail = clamp((uHead - position.z) / uLen, 0.0, 1.0);
transformed.x += sin(uSwimTime * uFreq + worldPhase - tTail * 4.5) * (uAmp * uLen * (0.12 + 0.88 * tTail * tTail));`;
    } else if (tuning.swimMode === "wing-flap-x") {
      waveSnippet = `${worldPhaseHeader}
float w = clamp(abs(position.x) / uHalfSpanX, 0.0, 1.0);
transformed.y += sin(uSwimTime * uFreq + worldPhase) * (uAmp * uHalfSpanX * max(0.0, w - 0.12));`;
    } else if (tuning.swimMode === "stride-bob") {
      waveSnippet = `${worldPhaseHeader}
transformed.y += abs(sin(uSwimTime * uFreq + worldPhase)) * (uAmp * uLen * 0.35);
transformed.z += sin(uSwimTime * uFreq + worldPhase) * (uAmp * uLen * 0.12 * clamp(position.y / uLen, -0.5, 0.5));`;
    }

    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>${waveSnippet}`,
    );
  };

  return mat;
}

/**
 * Computes a local-space Box3 that accounts for SkinnedMesh bone transforms
 * so rigged animals with offset bind poses are sized and grounded accurately.
 */
export function computeSkinnedLocalBox3(root: THREE.Object3D): THREE.Box3 {
  root.updateMatrixWorld(true);
  const invRoot = root.matrixWorld.clone().invert();
  const relMat = new THREE.Matrix4();
  const v = new THREE.Vector3();
  const box = new THREE.Box3();

  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const pos = node.geometry?.attributes?.position;
    if (!pos || pos.count === 0) return;

    relMat.multiplyMatrices(invRoot, node.matrixWorld);
    const stride = Math.max(1, Math.floor(pos.count / 600));

    if (node instanceof THREE.SkinnedMesh && node.skeleton) {
      node.skeleton.update();
      for (let i = 0; i < pos.count; i += stride) {
        v.fromBufferAttribute(pos, i);
        node.applyBoneTransform(i, v);
        v.applyMatrix4(relMat);
        if (Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z)) {
          box.expandByPoint(v);
        }
      }
      return;
    }

    for (let i = 0; i < pos.count; i += stride) {
      v.fromBufferAttribute(pos, i).applyMatrix4(relMat);
      if (Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z)) {
        box.expandByPoint(v);
      }
    }
  });

  return box;
}

/**
 * Shifts a normalized creature's inner group so its animated/skinned bottom
 * rests flush at local Y = 0 (and optionally recenters X/Z).
 */
export function groundSkinnedCreatureToY0(wrapper: THREE.Group, recenterXZ = false): void {
  const inner = wrapper.children[0];
  if (!inner) return;
  const box = computeSkinnedLocalBox3(wrapper);
  if (box.isEmpty()) return;
  if (Number.isFinite(box.min.y)) {
    inner.position.y -= box.min.y;
  }
  if (recenterXZ) {
    const cx = (box.min.x + box.max.x) * 0.5;
    const cz = (box.min.z + box.max.z) * 0.5;
    if (Number.isFinite(cx)) inner.position.x -= cx;
    if (Number.isFinite(cz)) inner.position.z -= cz;
  }
}

export function buildNormalizedCreature(
  scene: THREE.Object3D,
  modelUrl: string,
  targetSize: number,
  phaseOffset = 0,
  alignBottom = false,
): THREE.Group {
  const tuning = getModelTuning(modelUrl);
  const cloned = cloneSkinned(scene);

  if (tuning.hiddenMeshes && tuning.hiddenMeshes.length > 0) {
    const hidden = new Set(tuning.hiddenMeshes);
    const toRemove: THREE.Object3D[] = [];
    cloned.traverse((node) => {
      if (node instanceof THREE.Mesh && hidden.has(node.name)) {
        toRemove.push(node);
      }
    });
    for (const node of toRemove) node.removeFromParent();
  }

  const oriented = new THREE.Group();
  oriented.rotation.set(tuning.rot[0], tuning.rot[1], tuning.rot[2]);
  oriented.add(cloned);
  oriented.updateMatrixWorld(true);

  const box = computeSkinnedLocalBox3(oriented);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const scale = targetSize / maxDim;

  const normalized = new THREE.Group();
  normalized.scale.setScalar(scale);
  normalized.position.set(
    -center.x * scale,
    alignBottom ? -box.min.y * scale : -center.y * scale,
    -center.z * scale,
  );
  normalized.add(oriented);

  cloned.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    // Skinned bind poses can sit far from animated mesh positions, causing false Three.js frustum culling
    if (node instanceof THREE.SkinnedMesh) {
      node.frustumCulled = false;
    }
    const useSwimShader = !(node instanceof THREE.SkinnedMesh) && tuning.swimMode !== "none";
    const activeTuning = useSwimShader ? tuning : { ...tuning, swimMode: "none" as const };
    if (Array.isArray(node.material)) {
      node.material = node.material.map((m) =>
        m instanceof THREE.MeshStandardMaterial
          ? attachSwimShader(m, node.geometry, activeTuning, phaseOffset)
          : m,
      );
    } else if (node.material instanceof THREE.MeshStandardMaterial) {
      node.material = attachSwimShader(
        node.material,
        node.geometry,
        activeTuning,
        phaseOffset,
      );
    }
  });

  const wrapper = new THREE.Group();
  wrapper.add(normalized);
  return wrapper;
}

export interface InstancedMeshPart {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  localMatrix: THREE.Matrix4;
}

export function prepareInstancedMeshData(
  scene: THREE.Object3D,
  modelUrl: string,
  targetSize: number,
  alignBottom = false,
): InstancedMeshPart[] {
  const root = buildNormalizedCreature(scene, modelUrl, targetSize, 0, alignBottom);
  root.updateMatrixWorld(true);
  const parts: InstancedMeshPart[] = [];
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh) || node instanceof THREE.SkinnedMesh) return;
    const material = Array.isArray(node.material) ? node.material[0] : node.material;
    if (!material) return;
    parts.push({
      geometry: node.geometry,
      material,
      localMatrix: node.matrixWorld.clone(),
    });
  });
  return parts;
}
