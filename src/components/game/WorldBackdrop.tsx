/**
 * Purpose: Biome-agnostic 3D backdrop — renders terrain atmosphere, GPU-instanced GLB props, and ambient life.
 * Caller: PlayClient
 * Dependencies: @react-three/drei, three, react, ./WorldAtmosphere, ./AmbientLife, ../../lib/game/worlds/types
 * Main Exports: WorldBackdrop
 * Side Effects: loads GLB props listed in world.propModels and allocates InstancedMesh buffers.
 */

"use client";

import { useGLTF } from "@react-three/drei";
import { Suspense, memo, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { sampleTerrainHeight } from "@/lib/game/world-math";
import type { PropSpec, WorldConfig } from "@/lib/game/worlds/types";
import { AmbientLife } from "./AmbientLife";
import { WorldAtmosphere } from "./WorldAtmosphere";

interface WorldBackdropProps {
  world: WorldConfig;
  playerPosRef?: MutableRefObject<THREE.Vector3>;
  onTapFloor?: (x: number, z: number) => void;
}

interface UnitPropPart {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  localMatrix: THREE.Matrix4;
}

function extractUnitPropParts(scene: THREE.Object3D): UnitPropPart[] {
  const cloned = scene.clone(true);
  const toRemove: THREE.Object3D[] = [];
  cloned.traverse((node) => {
    if (node instanceof THREE.Mesh && node.name === "polySurface223_planes_0") {
      toRemove.push(node);
    }
  });
  for (const node of toRemove) node.removeFromParent();

  const box = new THREE.Box3().setFromObject(cloned);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  const invScale = 1 / Math.max(size.x, size.y, size.z, 0.001);

  const normalized = new THREE.Group();
  normalized.scale.setScalar(invScale);
  normalized.position.set(-center.x * invScale, -box.min.y * invScale, -center.z * invScale);
  normalized.add(cloned);
  normalized.updateMatrixWorld(true);

  const parts: UnitPropPart[] = [];
  normalized.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const rawMat = Array.isArray(node.material) ? node.material[0] : node.material;
    if (!rawMat) return;
    const mat = rawMat.clone();
    if (mat instanceof THREE.MeshStandardMaterial && mat.transparent && mat.map) {
      mat.transparent = false;
      mat.alphaTest = 0.35;
      mat.depthWrite = true;
      mat.needsUpdate = true;
    }
    parts.push({
      geometry: node.geometry,
      material: mat,
      localMatrix: node.matrixWorld.clone(),
    });
  });
  return parts;
}

interface PlacedProp {
  x: number;
  y: number;
  z: number;
  rotY: number;
  size: number;
}

function InstancedPropPartMesh({
  part,
  items,
  castShadow,
}: {
  part: UnitPropPart;
  items: PlacedProp[];
  castShadow: boolean;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh || items.length === 0) return;
    const parentMat = new THREE.Matrix4();
    const finalMat = new THREE.Matrix4();
    const quat = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const scale = new THREE.Vector3();
    const euler = new THREE.Euler();

    for (let i = 0; i < items.length; i += 1) {
      const it = items[i];
      pos.set(it.x, it.y, it.z);
      euler.set(0, it.rotY, 0);
      quat.setFromEuler(euler);
      scale.setScalar(it.size);
      parentMat.compose(pos, quat, scale);
      finalMat.multiplyMatrices(parentMat, part.localMatrix);
      mesh.setMatrixAt(i, finalMat);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [part, items]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[part.geometry, part.material, items.length]}
      castShadow={castShadow}
      receiveShadow={castShadow}
      frustumCulled={false}
    />
  );
}

function InstancedPropGroup({
  modelUrl,
  items,
  castShadow,
}: {
  modelUrl: string;
  items: PlacedProp[];
  castShadow: boolean;
}) {
  const gltf = useGLTF(modelUrl);
  const parts = useMemo(() => extractUnitPropParts(gltf.scene), [gltf.scene]);

  useEffect(() => {
    return () => {
      for (const p of parts) p.material.dispose();
    };
  }, [parts]);

  return (
    <>
      {parts.map((part, idx) => (
        <InstancedPropPartMesh key={idx} part={part} items={items} castShadow={castShadow} />
      ))}
    </>
  );
}

export const WorldBackdrop = memo(function WorldBackdrop({ world, playerPosRef, onTapFloor }: WorldBackdropProps) {
  const sinkOffset = world.id === "terumbu-karang" ? -0.22 : -0.06;

  const groupedProps = useMemo(() => {
    const allProps: PropSpec[] = [...world.landmarks, ...world.rimProps, ...world.boundaryProps];
    const byUrl = new Map<string, PlacedProp[]>();
    for (const spec of allProps) {
      const url = world.propModels[spec.kind];
      if (!url) continue;
      const isFloating = spec.kind === "lotus" || spec.kind === "lily";
      const y = isFloating
        ? (world.waterSurfaceY ?? 1.65) - 0.06
        : sampleTerrainHeight(spec.pos[0], spec.pos[2], world) + sinkOffset;
      const list = byUrl.get(url) ?? [];
      list.push({ x: spec.pos[0], y, z: spec.pos[2], rotY: spec.rotY, size: spec.size });
      byUrl.set(url, list);
    }
    return Array.from(byUrl.entries());
  }, [world, sinkOffset]);

  return (
    <group>
      <WorldAtmosphere world={world} onTapFloor={onTapFloor} />
      <Suspense fallback={null}>
        {groupedProps.map(([url, items]) => (
          <InstancedPropGroup
            key={`${world.id}-${url}`}
            modelUrl={url}
            items={items}
            castShadow={false}
          />
        ))}
        <AmbientLife world={world} playerPosRef={playerPosRef} />
      </Suspense>
    </group>
  );
});
