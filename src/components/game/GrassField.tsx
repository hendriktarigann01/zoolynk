/**
 * Purpose: GPU-instanced swaying 3D grass field (1 draw call) for forest floors and riverbanks.
 * Caller: WorldAtmosphere
 * Dependencies: three, react, ../../lib/game/model-tuning, ../../lib/game/world-math, ../../lib/game/worlds/types
 * Main Exports: GrassField
 * Side Effects: allocates and disposes InstancedMesh grass geometry and wind-sway ShaderMaterial.
 */

"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { SWIM_TIME_UNIFORM } from "@/lib/game/model-tuning";
import { riverChannelInfo, sampleTerrainHeight, seeded } from "@/lib/game/world-math";
import type { WorldConfig } from "@/lib/game/worlds/types";

function buildGrassTuftGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const blades = [
    { ox: -0.14, oz: 0.06, rotY: 0.2, arch: 0.34, h: 0.72 },
    { ox: 0.14, oz: -0.05, rotY: -0.85, arch: 0.38, h: 0.80 },
    { ox: 0.02, oz: 0.14, rotY: 1.3, arch: 0.32, h: 0.66 },
    { ox: -0.08, oz: -0.13, rotY: 2.35, arch: 0.36, h: 0.76 },
    { ox: 0.11, oz: 0.10, rotY: -2.1, arch: 0.30, h: 0.62 },
    { ox: 0.0, oz: 0.0, rotY: 0.7, arch: 0.28, h: 0.88 },
  ];

  const baseCol = new THREE.Color("#1e5218");
  const midCol = new THREE.Color("#3f8224");
  const tipCol = new THREE.Color("#6eb835");

  for (const b of blades) {
    const w0 = 0.068;
    const w1 = 0.042;
    const c = Math.cos(b.rotY);
    const s = Math.sin(b.rotY);
    const dx = Math.sin(b.rotY);
    const dz = Math.cos(b.rotY);

    // Base left/right
    const bLx = b.ox - w0 * c;
    const bLz = b.oz - w0 * s;
    const bRx = b.ox + w0 * c;
    const bRz = b.oz + w0 * s;

    // Mid arched segment
    const mX = b.ox + dx * (b.arch * 0.38);
    const mY = b.h * 0.54;
    const mZ = b.oz + dz * (b.arch * 0.38);
    const mLx = mX - w1 * c;
    const mLz = mZ - w1 * s;
    const mRx = mX + w1 * c;
    const mRz = mZ + w1 * s;

    // Curved tip
    const tX = b.ox + dx * b.arch;
    const tY = b.h;
    const tZ = b.oz + dz * b.arch;

    // Lower quad (2 triangles)
    positions.push(
      bLx, 0, bLz,
      bRx, 0, bRz,
      mRx, mY, mRz,
      bLx, 0, bLz,
      mRx, mY, mRz,
      mLx, mY, mLz,
    );
    colors.push(
      baseCol.r, baseCol.g, baseCol.b,
      baseCol.r, baseCol.g, baseCol.b,
      midCol.r, midCol.g, midCol.b,
      baseCol.r, baseCol.g, baseCol.b,
      midCol.r, midCol.g, midCol.b,
      midCol.r, midCol.g, midCol.b,
    );

    // Upper tip triangle
    positions.push(mLx, mY, mLz, mRx, mY, mRz, tX, tY, tZ);
    colors.push(
      midCol.r, midCol.g, midCol.b,
      midCol.r, midCol.g, midCol.b,
      tipCol.r, tipCol.g, tipCol.b,
    );
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

export function GrassField({ world, count }: { world: WorldConfig; count: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => buildGrassTuftGeometry(), []);

  const material = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.88,
      side: THREE.DoubleSide,
    });
    mat.customProgramCacheKey = () => "zoolynk-grass-sway";
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uWindTime = SWIM_TIME_UNIFORM;
      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
uniform float uWindTime;`,
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
#ifdef USE_INSTANCING
float gPhase = instanceMatrix[3].x * 0.35 + instanceMatrix[3].z * 0.25;
float tipWeight = clamp(position.y, 0.0, 1.0);
transformed.x += sin(uWindTime * 2.1 + gPhase) * 0.14 * tipWeight;
transformed.z += cos(uWindTime * 1.7 + gPhase * 1.3) * 0.09 * tipWeight;
#endif`,
        );
    };
    return mat;
  }, []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let placed = 0;
    let attempt = 0;

    while (placed < count && attempt < count * 5) {
      attempt += 1;
      const angle = seeded(attempt * 13 + 7) * Math.PI * 2;
      const rad = 4 + Math.sqrt(seeded(attempt * 17 + 11)) * (world.worldRadius - 4);
      const x = Math.cos(angle) * rad;
      const z = Math.sin(angle) * rad;

      if (world.terrainMode === "river") {
        const { centerX, halfWidth } = riverChannelInfo(z);
        if (Math.abs(x - centerX) < halfWidth + 4.0) continue;
      } else if (Math.hypot(x - world.playerStart[0], z - world.playerStart[2]) < 5.5) {
        continue;
      }

      const y = sampleTerrainHeight(x, z, world) - 0.04;
      const scale = 0.75 + seeded(attempt * 23 + 3) * 0.85;
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, seeded(attempt * 29 + 5) * Math.PI * 2, 0);
      dummy.scale.set(scale, scale * (0.85 + seeded(attempt * 31) * 0.45), scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(placed, dummy.matrix);
      placed += 1;
    }

    mesh.count = placed;
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();

    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [world, count, geometry, material]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, count]}
      frustumCulled={false}
    />
  );
}
