/**
 * Purpose: Smooth autonomous steering AI for hero animals across ocean, forest, and wetland biomes.
 * Caller: PlayClient
 * Dependencies: @react-three/fiber, three, react, ./AnimalModel, ./PlaceholderAnimal, ../../lib/game/*
 * Main Exports: WorldAnimal
 * Side Effects: updates animalPositionsRef and solidsRef for radar, proximity, and collisions.
 */

"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { memo, Suspense, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { getModelTuning } from "@/lib/game/model-tuning";
import type { Animal } from "@/lib/game/types";
import {
  animalOrbitHeading,
  animalOrbitPosition,
  clampToRadius,
  computeObstacleAvoidance,
  headingFromDelta,
  lerpAngle,
  resolveCircleCollisions,
  riverChannelInfo,
  sampleTerrainHeight,
  swimVerticalBounds,
  type Obstacle,
} from "@/lib/game/world-math";
import type { WorldConfig } from "@/lib/game/worlds/types";
import { AnimalModel } from "./AnimalModel";
import { PlaceholderAnimal } from "./PlaceholderAnimal";
import type { ScenePhase } from "./Scene";

interface WorldAnimalProps {
  world: WorldConfig;
  animal: Animal;
  collected: boolean;
  isFocused: boolean;
  hiddenForMission?: boolean;
  phase: ScenePhase;
  playerPosRef: MutableRefObject<THREE.Vector3>;
  animalPositionsRef: MutableRefObject<Record<string, [number, number, number]>>;
  solidsRef: MutableRefObject<Record<string, Obstacle>>;
  onTapAnimal: (animalId: string) => void;
}

const PROXIMITY_DETECT = 7.5;

let sharedContactShadowTex: THREE.CanvasTexture | null = null;
function getContactShadowTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  if (sharedContactShadowTex) return sharedContactShadowTex;
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, "rgba(10, 18, 12, 0.45)");
  grad.addColorStop(0.55, "rgba(10, 18, 12, 0.2)");
  grad.addColorStop(1, "rgba(10, 18, 12, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  sharedContactShadowTex = new THREE.CanvasTexture(c);
  return sharedContactShadowTex;
}

export const WorldAnimal = memo(function WorldAnimal({
  world,
  animal,
  collected,
  isFocused,
  hiddenForMission = false,
  phase,
  playerPosRef,
  animalPositionsRef,
  solidsRef,
  onTapAnimal,
}: WorldAnimalProps) {
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const markerRef = useRef<THREE.Group>(null);

  const spot = world.habitats[animal.id];
  const movement = spot?.movement ?? "swim";
  const alignBottom = movement === "ground" || movement === "surface";
  const tuning = getModelTuning(animal.modelUrl ?? "");
  const surfaceOffset = tuning.surfaceSink ?? -0.08;
  const groundOffset = (tuning.groundOffset ?? 0) * ((animal.targetSize ?? 2) / 3.2);
  const swimBounds = swimVerticalBounds(world);
  const detectRange =
    world.terrainMode === "river" && movement === "ground" ? 10.5 : PROXIMITY_DETECT;

  const initialPos = animalOrbitPosition(spot, 0, world.worldRadius);
  if (movement === "ground") {
    initialPos[1] = sampleTerrainHeight(initialPos[0], initialPos[2], world) + groundOffset;
  } else if (movement === "surface") {
    initialPos[1] = (world.waterSurfaceY ?? 1.65) + surfaceOffset;
  } else if (movement === "swim") {
    initialPos[1] = Math.max(swimBounds.minY, Math.min(swimBounds.maxY, initialPos[1]));
  }
  const initialYaw = animalOrbitHeading(spot, 0, world.worldRadius);

  const posRef = useRef<[number, number, number]>(initialPos);
  const velRef = useRef<[number, number, number]>([
    Math.sin(initialYaw) * 1.8,
    0,
    Math.cos(initialYaw) * 1.8,
  ]);
  const orbitAngleRef = useRef(spot?.phaseOffset ?? 0);
  const yawRef = useRef(initialYaw);
  const rollRef = useRef(0);
  const pitchRef = useRef(0);
  const obstaclesBufRef = useRef<Obstacle[]>([]);
  const playerObstacleRef = useRef<Obstacle>({ x: 0, z: 0, r: 1.2, yMin: 0, yMax: 0 });
  const bodyRadius = Math.max(0.7, (animal.targetSize ?? 2) * 0.35);
  const markerBaseY = alignBottom
    ? (animal.targetSize ?? 2) * 0.92 + 0.85
    : (animal.targetSize ?? 2) * 0.48 + 0.95;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const p = playerPosRef.current;
    const cur = posRef.current;
    const distToPlayer = world.surfaceLocked
      ? Math.hypot(cur[0] - p.x, cur[2] - p.z)
      : Math.hypot(cur[0] - p.x, cur[1] - p.y, cur[2] - p.z);
    const paused = isFocused || distToPlayer <= detectRange;
    const nearPlayer = distToPlayer <= 44;

    let desiredYaw = yawRef.current;
    let rollTarget = 0;
    let pitchTarget = 0;

    if (paused) {
      desiredYaw = headingFromDelta(p.x - cur[0], p.z - cur[2], yawRef.current);
    } else if (spot) {
      const movement = spot.movement ?? "swim";
      const meanRadius = Math.max(4, 0.5 * (spot.rx + spot.rz));
      const baseSpeed = animal.id === "bintang-laut" ? 0.55 : 2.4 + spot.speed * 6;
      const cruiseSpeed = baseSpeed * (0.88 + 0.16 * Math.sin(t * 0.8 + spot.phaseOffset));

      const targetX = spot.roamCenter[0] + Math.cos(orbitAngleRef.current) * spot.rx;
      const targetZ = spot.roamCenter[2] + Math.sin(orbitAngleRef.current) * spot.rz;
      const verticalRange =
        movement === "ground"
          ? 0
          : movement === "surface"
            ? 0.08
            : animal.id === "bintang-laut" || animal.id === "gurita"
              ? 0.15
              : 0.75;
      const targetY =
        spot.roamCenter[1] + Math.sin(t * 0.9 + spot.phaseOffset * 1.7) * verticalRange;

      let steerX = targetX - cur[0];
      let steerZ = targetZ - cur[2];
      const steerDist = Math.hypot(steerX, steerZ);

      const angularStep = (cruiseSpeed / meanRadius) * dt;
      orbitAngleRef.current += steerDist < 9 ? angularStep : angStepSlow(angularStep);

      if (steerDist > 0.01) {
        steerX = (steerX / steerDist) * cruiseSpeed;
        steerZ = (steerZ / steerDist) * cruiseSpeed;
      }

      let avoidX = 0;
      let avoidZ = 0;
      const allObstacles = obstaclesBufRef.current;
      if (nearPlayer) {
        allObstacles.length = 0;
        for (let i = 0; i < world.staticObstacles.length; i += 1) {
          allObstacles.push(world.staticObstacles[i]);
        }
        for (const id in solidsRef.current) {
          if (id !== animal.id) allObstacles.push(solidsRef.current[id]);
        }
        const po = playerObstacleRef.current;
        po.x = p.x;
        po.z = p.z;
        po.yMin = p.y - 0.7;
        po.yMax = p.y + 0.7;
        allObstacles.push(po);

        const avoided = computeObstacleAvoidance(
          cur[0],
          cur[2],
          cur[1],
          bodyRadius * 0.6,
          bodyRadius + 2.6,
          cruiseSpeed,
          allObstacles,
        );
        avoidX = avoided.ax;
        avoidZ = avoided.az;
      }

      const rCur = Math.hypot(cur[0], cur[2]);
      if (rCur > world.softEdgeRadius - 4) {
        const pull = ((rCur - (world.softEdgeRadius - 4)) / 8) * cruiseSpeed * 1.6;
        avoidX -= (cur[0] / rCur) * pull;
        avoidZ -= (cur[2] / rCur) * pull;
      }

      const desiredVx = steerX + avoidX;
      const desiredVz = steerZ + avoidZ;
      const desiredVy = (targetY - cur[1]) * 1.4;

      const blend = Math.min(1, dt * 2.6);
      velRef.current[0] += (desiredVx - velRef.current[0]) * blend;
      velRef.current[1] += (desiredVy - velRef.current[1]) * blend;
      velRef.current[2] += (desiredVz - velRef.current[2]) * blend;

      const speedNow = Math.hypot(velRef.current[0], velRef.current[2]);
      if (speedNow > cruiseSpeed * 1.35) {
        const cap = (cruiseSpeed * 1.35) / speedNow;
        velRef.current[0] *= cap;
        velRef.current[2] *= cap;
      }

      const wantedX = cur[0] + velRef.current[0] * dt;
      const wantedZ = cur[2] + velRef.current[2] * dt;
      const preY =
        movement === "ground"
          ? sampleTerrainHeight(wantedX, wantedZ, world)
          : movement === "surface"
            ? (world.waterSurfaceY ?? 1.65) + surfaceOffset
            : Math.max(swimBounds.minY, Math.min(swimBounds.maxY, cur[1] + velRef.current[1] * dt));
      const resolved = nearPlayer
        ? resolveCircleCollisions(
            wantedX,
            wantedZ,
            preY,
            bodyRadius,
            bodyRadius * 0.6,
            allObstacles,
          )
        : { x: wantedX, z: wantedZ };
      const clamped = clampToRadius(resolved.x, resolved.z, world.worldRadius);
      if (world.terrainMode === "river") {
        const { centerX, halfWidth } = riverChannelInfo(clamped.z);
        if (movement === "swim" || movement === "surface") {
          const margin = Math.max(2.0, bodyRadius + 1.2);
          clamped.x = Math.max(centerX - halfWidth + margin, Math.min(centerX + halfWidth - margin, clamped.x));
        } else if (movement === "ground") {
          const homeSide = spot.home[0] >= riverChannelInfo(spot.home[2]).centerX ? 1 : -1;
          const minBank = centerX + homeSide * (halfWidth + 4.8);
          const maxBank = centerX + homeSide * (halfWidth + 7.2);
          const lo = Math.min(minBank, maxBank);
          const hi = Math.max(minBank, maxBank);
          clamped.x = Math.max(lo, Math.min(hi, clamped.x));
        }
      }
      const hopOffset =
        movement === "ground" && animal.id === "katak-rawa"
          ? Math.max(0, Math.sin(t * 3.4 + spot.phaseOffset)) * 0.28
          : 0;
      const nextY =
        movement === "ground"
          ? sampleTerrainHeight(clamped.x, clamped.z, world) + groundOffset + hopOffset
          : preY;
      cur[0] = clamped.x;
      cur[1] = nextY;
      cur[2] = clamped.z;

      desiredYaw = headingFromDelta(velRef.current[0], velRef.current[2], yawRef.current);
      if (movement !== "ground") {
        let yawDelta = desiredYaw - yawRef.current;
        while (yawDelta > Math.PI) yawDelta -= Math.PI * 2;
        while (yawDelta < -Math.PI) yawDelta += Math.PI * 2;
        rollTarget = Math.max(-0.26, Math.min(0.26, -yawDelta * 0.65));
        pitchTarget = Math.max(-0.2, Math.min(0.2, -velRef.current[1] * 0.12));
      }
    }

    const posSlot = animalPositionsRef.current[animal.id];
    if (posSlot) {
      posSlot[0] = cur[0];
      posSlot[1] = cur[1];
      posSlot[2] = cur[2];
    } else {
      animalPositionsRef.current[animal.id] = [cur[0], cur[1], cur[2]];
    }

    const solid = solidsRef.current[animal.id];
    if (solid) {
      solid.x = cur[0];
      solid.z = cur[2];
      solid.yMin = cur[1] - bodyRadius * 0.6;
      solid.yMax = cur[1] + bodyRadius * 0.6;
    } else {
      solidsRef.current[animal.id] = {
        x: cur[0],
        z: cur[2],
        r: bodyRadius,
        yMin: cur[1] - bodyRadius * 0.6,
        yMax: cur[1] + bodyRadius * 0.6,
      };
    }

    yawRef.current = lerpAngle(yawRef.current, desiredYaw, Math.min(1, dt * 4.5));
    rollRef.current += (rollTarget - rollRef.current) * Math.min(1, dt * 5);
    pitchRef.current += (pitchTarget - pitchRef.current) * Math.min(1, dt * 5);

    if (groupRef.current) {
      groupRef.current.position.set(cur[0], cur[1], cur[2]);
      groupRef.current.rotation.y = yawRef.current;
    }
    if (bodyRef.current) {
      bodyRef.current.rotation.z = rollRef.current;
      bodyRef.current.rotation.x = pitchRef.current;
    }
    if (markerRef.current) {
      const pPos = playerPosRef.current;
      const dx = cur[0] - pPos.x;
      const dy = cur[1] - pPos.y;
      const dz = cur[2] - pPos.z;
      const withinBeaconRadius = dx * dx + dy * dy + dz * dz < 26 * 26;
      const showMarker = phase === "explore" && !collected && !isFocused && withinBeaconRadius;
      markerRef.current.visible = showMarker;
      if (showMarker) {
        markerRef.current.position.y = markerBaseY + Math.sin(t * 2.8 + (spot?.phaseOffset ?? 0)) * 0.14;
        markerRef.current.rotation.y = t * 1.8;
      }
    }
  });

  function handleSelect(event?: ThreeEvent<MouseEvent>) {
    event?.stopPropagation();
    onTapAnimal(animal.id);
  }

  const observeStep = isFocused && phase === "amati" ? 1 : 0;
  const shadowTex = movement === "ground" ? getContactShadowTexture() : null;
  const shadowRadius = Math.max(0.65, (animal.targetSize ?? 2) * 0.52);

  return (
    <group ref={groupRef} onClick={handleSelect} visible={!hiddenForMission}>
      {movement === "ground" && shadowTex ? (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -groundOffset + 0.04, 0]}
        >
          <circleGeometry args={[shadowRadius, 16]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>
      ) : null}
      <group ref={markerRef} position={[0, markerBaseY, 0]} visible={false}>
        <mesh scale={[0.85, 1.3, 0.85]}>
          <octahedronGeometry args={[0.15, 0]} />
          <meshBasicMaterial color="#ff6b4a" fog={false} />
        </mesh>
        <mesh position={[0, 0.27, 0]}>
          <sphereGeometry args={[0.065, 8, 8]} />
          <meshBasicMaterial color="#ffd15c" fog={false} />
        </mesh>
      </group>

      <group ref={bodyRef}>
        {animal.modelUrl ? (
          <Suspense
            fallback={
              <PlaceholderAnimal
                silhouette={animal.silhouette}
                color={animal.color}
                position={[0, 0, 0]}
                phase={phase}
                observeStep={observeStep}
                onSelect={() => onTapAnimal(animal.id)}
              />
            }
          >
            <AnimalModel
              modelUrl={animal.modelUrl}
              targetSize={animal.targetSize}
              colonyCount={animal.colonyCount}
              alignBottom={alignBottom}
              movement={movement}
              position={[0, 0, 0]}
              phase={phase}
              observeStep={observeStep}
              playerPosRef={playerPosRef}
              worldPosRef={posRef}
              onSelect={() => onTapAnimal(animal.id)}
            />
          </Suspense>
        ) : (
          <PlaceholderAnimal
            silhouette={animal.silhouette}
            color={animal.color}
            position={[0, 0, 0]}
            phase={phase}
            observeStep={observeStep}
            onSelect={() => onTapAnimal(animal.id)}
          />
        )}
      </group>
    </group>
  );
});

function angStepSlow(step: number): number {
  return step * 0.25;
}
