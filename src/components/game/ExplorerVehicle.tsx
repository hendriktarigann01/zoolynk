/**
 * Purpose: Controllable real GLB explorer vehicle (submarine, drone, riverboat) — 3D movement, obstacle-avoiding autopilot, soft edge, solid collisions.
 * Caller: PlayClient
 * Dependencies: @react-three/drei, @react-three/fiber, three, react, ../../lib/game/model-tuning, ../../lib/game/world-math, ../../lib/game/worlds/types
 * Main Exports: ExplorerVehicle, SwimInput, TapTarget
 * Side Effects: loads world.explorerModelUrl and updates playerPosRef.
 */

"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Suspense, memo, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { buildNormalizedCreature } from "@/lib/game/model-tuning";
import {
  clampToRadius,
  computeObstacleAvoidance,
  resolveCircleCollisions,
  riverChannelInfo,
  sampleTerrainHeight,
  type Obstacle,
} from "@/lib/game/world-math";
import type { WorldConfig } from "@/lib/game/worlds/types";

export interface SwimInput {
  x: number;
  y: number;
  z: number;
}

export interface TapTarget {
  x: number;
  z: number;
  y?: number;
  animalId?: string;
}

interface ExplorerVehicleProps {
  world: WorldConfig;
  inputRef: MutableRefObject<SwimInput>;
  tapTargetRef: MutableRefObject<TapTarget | null>;
  playerPosRef: MutableRefObject<THREE.Vector3>;
  playerYawRef: MutableRefObject<number>;
  solidsRef: MutableRefObject<Record<string, Obstacle>>;
  animalPositionsRef?: MutableRefObject<Record<string, [number, number, number]>>;
  onArrivedTarget?: () => void;
  frozen: boolean;
  visible?: boolean;
}

const SPEED = 11.5;
const VERTICAL_SPEED = 6.5;
const VEHICLE_RADIUS = 1.2;
const VEHICLE_HALF_HEIGHT = 0.7;

function VehicleMesh({ modelUrl, size }: { modelUrl: string; size: number }) {
  const gltf = useGLTF(modelUrl);
  const normalized = useMemo(
    () => buildNormalizedCreature(gltf.scene, modelUrl, size, 0),
    [gltf.scene, modelUrl, size],
  );
  return <primitive object={normalized} />;
}

function VehicleFallback() {
  return (
    <mesh scale={[0.9, 0.75, 1.35]}>
      <sphereGeometry args={[0.75, 12, 10]} />
      <meshStandardMaterial color="#ffd15c" flatShading />
    </mesh>
  );
}

export const ExplorerVehicle = memo(function ExplorerVehicle({
  world,
  inputRef,
  tapTargetRef,
  playerPosRef,
  playerYawRef,
  solidsRef,
  animalPositionsRef,
  onArrivedTarget,
  frozen,
  visible = true,
}: ExplorerVehicleProps) {
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const trailRef = useRef<THREE.Group>(null);
  const stuckRef = useRef(0);
  const pitchRef = useRef(0);
  const obstaclesBufRef = useRef<Obstacle[]>([]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const pos = playerPosRef.current;
    let vx = 0;
    let vy = 0;
    let vz = 0;

    const obstacles = obstaclesBufRef.current;
    obstacles.length = 0;
    for (let i = 0; i < world.staticObstacles.length; i += 1) {
      obstacles.push(world.staticObstacles[i]);
    }
    for (const id in solidsRef.current) {
      obstacles.push(solidsRef.current[id]);
    }

    if (!frozen) {
      const manual = inputRef.current;
      const mag = Math.hypot(manual.x, manual.z);
      if (mag > 0.08) {
        tapTargetRef.current = null;
        const norm = mag > 1 ? 1 / mag : 1;
        vx = manual.x * norm * SPEED;
        vz = manual.z * norm * SPEED;
      }
      if (Math.abs(manual.y) > 0.1) {
        vy = manual.y * VERTICAL_SPEED;
      }

      const tap = tapTargetRef.current;
      if (tap && mag <= 0.08) {
        const live = tap.animalId ? animalPositionsRef?.current[tap.animalId] : undefined;
        const targetX = live ? live[0] : tap.x;
        const targetY = live ? live[1] : tap.y;
        const targetZ = live ? live[2] : tap.z;
        const dx = targetX - pos.x;
        const dz = targetZ - pos.z;
        const dist = Math.hypot(dx, dz);
        const dyTarget = targetY === undefined ? 0 : targetY - pos.y;
        const targetSolidR = tap.animalId ? (solidsRef.current[tap.animalId]?.r ?? 1.0) : 0;
        const stopDist = tap.animalId ? Math.max(2.6, targetSolidR + VEHICLE_RADIUS + 1.4) : 0.75;
        const verticalTolerance = tap.animalId ? Math.max(1.8, targetSolidR * 0.7) : 1.2;
        if (dist < stopDist && (world.surfaceLocked || Math.abs(dyTarget) < verticalTolerance)) {
          if (tap.animalId && dist > 0.2) {
            playerYawRef.current = Math.atan2(dx, dz);
          }
          tapTargetRef.current = null;
          onArrivedTarget?.();
        } else {
          if (dist >= stopDist) {
            const { ax, az } = computeObstacleAvoidance(
              pos.x,
              pos.z,
              pos.y,
              VEHICLE_HALF_HEIGHT,
              VEHICLE_RADIUS + 2.0,
              SPEED,
              obstacles,
              1.6,
            );
            // Gently steer tangentially if stalled against an obstacle
            const tangentBoost = stuckRef.current > 0.45 ? 0.65 : 0;
            const rx = (dx / dist) * SPEED + ax + (-dz / dist) * SPEED * tangentBoost;
            const rz = (dz / dist) * SPEED + az + (dx / dist) * SPEED * tangentBoost;
            const rMag = Math.hypot(rx, rz);
            if (rMag > 0.01) {
              vx = (rx / rMag) * SPEED;
              vz = (rz / rMag) * SPEED;
            }
          }
          if (targetY !== undefined && Math.abs(manual.y) <= 0.1 && Math.abs(dyTarget) >= 0.3) {
            vy = Math.sign(dyTarget) * Math.min(VERTICAL_SPEED, Math.abs(dyTarget) * 2.5);
          }
        }
      }
    }

    const r0 = Math.hypot(pos.x, pos.z);
    if (r0 > world.softEdgeRadius) {
      const nxr = pos.x / r0;
      const nzr = pos.z / r0;
      const outward = vx * nxr + vz * nzr;
      if (outward > 0) {
        const keep = Math.max(
          0,
          1 - (r0 - world.softEdgeRadius) / Math.max(world.worldRadius - world.softEdgeRadius, 1),
        );
        vx -= outward * nxr * (1 - keep);
        vz -= outward * nzr * (1 - keep);
      }
    }

    const minFloorY = world.surfaceLocked
      ? world.waterSurfaceY ?? world.playerStart[1]
      : Math.max(world.minY, sampleTerrainHeight(pos.x, pos.z, world) + 1.05);
    const nextY = world.surfaceLocked
      ? world.waterSurfaceY ?? world.playerStart[1]
      : Math.min(world.maxY, Math.max(minFloorY, pos.y + vy * dt));
    const wanted = clampToRadius(pos.x + vx * dt, pos.z + vz * dt, world.worldRadius);
    const resolved = resolveCircleCollisions(
      wanted.x,
      wanted.z,
      nextY,
      VEHICLE_RADIUS,
      VEHICLE_HALF_HEIGHT,
      obstacles,
    );
    const final = clampToRadius(resolved.x, resolved.z, world.worldRadius);
    if (world.terrainMode === "river" && world.surfaceLocked) {
      const { centerX, halfWidth } = riverChannelInfo(final.z);
      const margin = 0.8;
      final.x = Math.max(centerX - halfWidth + margin, Math.min(centerX + halfWidth - margin, final.x));
    }

    const movedDist = Math.hypot(final.x - pos.x, final.z - pos.z);
    const wantedDist = Math.hypot(vx, vz) * dt;
    if (tapTargetRef.current && wantedDist > 0.01 && movedDist < wantedDist * 0.2) {
      stuckRef.current += dt;
      if (stuckRef.current > 1.8) {
        tapTargetRef.current = null;
        stuckRef.current = 0;
        onArrivedTarget?.();
      }
    } else {
      stuckRef.current = 0;
    }

    pos.set(final.x, nextY, final.z);

    const moving = Math.hypot(vx, vz) > 0.25;
    if (moving) {
      const targetYaw = Math.atan2(vx, vz);
      let diff = targetYaw - playerYawRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      playerYawRef.current += diff * Math.min(1, dt * 10);
    }

    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.position.set(pos.x, pos.y + Math.sin(t * 2.1) * 0.1, pos.z);
      groupRef.current.rotation.y = playerYawRef.current;
    }

    const targetPitch = -vy * 0.035 + (moving ? 0.06 : 0);
    pitchRef.current += (targetPitch - pitchRef.current) * Math.min(1, dt * 6);
    if (bodyRef.current) {
      bodyRef.current.rotation.x = pitchRef.current;
    }

    if (trailRef.current) {
      const isMoving = moving || Math.abs(vy) > 0.5;
      trailRef.current.visible = visible && isMoving;
      const cycle = (t * 1.8) % 1;
      trailRef.current.position.z = -1.1 - cycle * 0.7;
      if (world.explorerEffect === "wake") {
        const s = 0.75 + cycle * 0.9;
        trailRef.current.scale.set(s, 1, s);
      } else {
        trailRef.current.position.y = world.explorerEffect === "glow" ? Math.sin(t * 4) * 0.08 : cycle * 0.25;
      }
    }
  });

  return (
    <group ref={groupRef} position={world.playerStart} visible={visible}>
      <group ref={bodyRef}>
        <Suspense fallback={<VehicleFallback />}>
          <VehicleMesh modelUrl={world.explorerModelUrl} size={world.explorerSize} />
        </Suspense>
      </group>
      <group ref={trailRef} position={[0, 0, -1.1]}>
        {world.explorerEffect === "wake" ? (
          <>
            <mesh position={[0, -0.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.28, 0.42, 16]} />
              <meshStandardMaterial color="#e0f7fa" transparent opacity={0.42} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, -0.18, -0.45]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.42, 0.58, 16]} />
              <meshStandardMaterial color="#bae6fd" transparent opacity={0.28} side={THREE.DoubleSide} />
            </mesh>
          </>
        ) : world.explorerEffect === "glow" ? (
          <>
            <mesh position={[-0.16, 0.08, 0]}>
              <dodecahedronGeometry args={[0.07, 0]} />
              <meshStandardMaterial color="#fde68a" transparent opacity={0.65} emissive="#f59e0b" emissiveIntensity={0.4} />
            </mesh>
            <mesh position={[0.14, -0.04, -0.3]}>
              <dodecahedronGeometry args={[0.06, 0]} />
              <meshStandardMaterial color="#a7f3d0" transparent opacity={0.6} emissive="#34d399" emissiveIntensity={0.35} />
            </mesh>
            <mesh position={[0.02, 0.14, -0.55]}>
              <dodecahedronGeometry args={[0.05, 0]} />
              <meshStandardMaterial color="#fef08a" transparent opacity={0.5} />
            </mesh>
          </>
        ) : (
          <>
            <mesh position={[-0.14, 0.06, 0]}>
              <sphereGeometry args={[0.08, 8, 8]} />
              <meshStandardMaterial color="#bae6fd" transparent opacity={0.5} />
            </mesh>
            <mesh position={[0.12, 0.16, -0.28]}>
              <sphereGeometry args={[0.06, 8, 8]} />
              <meshStandardMaterial color="#e0f2fe" transparent opacity={0.45} />
            </mesh>
            <mesh position={[-0.04, 0.28, -0.52]}>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshStandardMaterial color="#ffffff" transparent opacity={0.4} />
            </mesh>
          </>
        )}
      </group>
    </group>
  );
});
