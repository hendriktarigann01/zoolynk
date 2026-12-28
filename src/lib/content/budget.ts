/**
 * Purpose: Inspect GLB buffers and enforce per-region download and triangle budgets (PRD §13).
 * Caller: scripts/check-budget.mts, tests/check-budget.test.ts.
 * Dependencies: none.
 * Main Exports: inspectGlbBuffer, evaluateRegionBudget, MAX_REGION_BYTES, MAX_MODEL_TRIANGLES.
 * Side Effects: none.
 */

export const MAX_REGION_BYTES = 8 * 1024 * 1024;
export const MAX_MODEL_TRIANGLES = 10_000;

export interface GlbInfo {
  bytes: number;
  triangles: number;
  animations: string[];
}

export interface RegionAssetFile {
  path: string;
  bytes: number;
  triangles?: number;
}

interface GltfJson {
  meshes?: {
    primitives?: {
      indices?: number;
      mode?: number;
      attributes?: Record<string, number>;
    }[];
  }[];
  accessors?: { count?: number }[];
  animations?: { name?: string }[];
}

export function inspectGlbBuffer(buffer: Uint8Array): GlbInfo {
  if (buffer.byteLength < 20) {
    throw new Error("GLB buffer too small");
  }
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const magic = view.getUint32(0, true);
  if (magic !== 0x46546c67) {
    throw new Error("Invalid GLB magic header");
  }

  const jsonLen = view.getUint32(12, true);
  const jsonType = view.getUint32(16, true);
  if (jsonType !== 0x4e4f534a || 20 + jsonLen > buffer.byteLength) {
    throw new Error("Invalid GLB JSON chunk");
  }

  const jsonText = new TextDecoder().decode(buffer.subarray(20, 20 + jsonLen));
  const gltf = JSON.parse(jsonText) as GltfJson;

  let triangles = 0;
  const accessors = gltf.accessors ?? [];
  for (const mesh of gltf.meshes ?? []) {
    for (const primitive of mesh.primitives ?? []) {
      const mode = primitive.mode ?? 4;
      if (mode !== 4) continue;
      if (typeof primitive.indices === "number") {
        const count = accessors[primitive.indices]?.count ?? 0;
        triangles += Math.floor(count / 3);
      } else if (typeof primitive.attributes?.POSITION === "number") {
        const count = accessors[primitive.attributes.POSITION]?.count ?? 0;
        triangles += Math.floor(count / 3);
      }
    }
  }

  const animations = (gltf.animations ?? [])
    .map((clip) => clip.name ?? "")
    .filter((name) => name.length > 0);

  return {
    bytes: buffer.byteLength,
    triangles,
    animations,
  };
}

export function evaluateRegionBudget(files: RegionAssetFile[]): {
  totalBytes: number;
  errors: string[];
} {
  const errors: string[] = [];
  let totalBytes = 0;

  for (const file of files) {
    totalBytes += file.bytes;
    if (typeof file.triangles === "number" && file.triangles > MAX_MODEL_TRIANGLES) {
      errors.push(
        `${file.path}: ${file.triangles} triangles exceeds ${MAX_MODEL_TRIANGLES}`,
      );
    }
  }

  if (totalBytes >= MAX_REGION_BYTES) {
    errors.push(`Region total ${totalBytes} bytes exceeds ${MAX_REGION_BYTES} bytes`);
  }

  return { totalBytes, errors };
}
