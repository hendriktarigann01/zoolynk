/**
 * Purpose: Biome-agnostic roaming ambient wildlife pods (GPU-instanced fish schools + animated birds/butterflies), whales, and jellyfish.
 * Caller: WorldBackdrop
 * Dependencies: @react-three/drei, @react-three/fiber, three, ../../lib/game/*, react
 * Main Exports: AmbientLife
 * Side Effects: loads ambient GLB assets and updates InstancedMesh transforms.
 */

"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import {
  buildNormalizedCreature,
  prepareInstancedMeshData,
} from "@/lib/game/model-tuning";
import { getQualityProfile } from "@/lib/game/quality";
import {
  computeObstacleAvoidance,
  headingFromDelta,
  lerpAngle,
  resolveCircleCollisions,
  seeded,
  type Obstacle,
} from "@/lib/game/world-math";
import type { AmbientPodSpec, WorldConfig } from "@/lib/game/worlds/types";

const POD_OFFSETS: [number, number, number][] = [
  [0, 0, 0],
  [0.9, 0.25, -0.7],
  [-0.85, -0.15, -0.85],
  [0.35, 0.4, -1.55],
  [-0.45, 0.35, -1.75],
  [1.25, -0.1, -1.35],
];

const JELLYFISH_SPOTS: [number, number, number][] = Array.from({ length: 18 }, (_, idx) => {
  const angle = (idx / 18) * Math.PI * 2 + seeded(300 + idx) * 0.25;
  const radius = 22 + seeded(350 + idx) * 72;
  const y = 2.6 + seeded(400 + idx) * 7.8;
  return [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
});

const WHALE_ROUTES = [
  { radius: 82, y: 9.2, speed: 0.08, phase: 0.2 },
  { radius: 92, y: 10.6, speed: 0.065, phase: 2.3 },
  { radius: 78, y: 8.4, speed: 0.09, phase: 4.4 },
];

function podPoint(spec: AmbientPodSpec, angle: number, timeSec: number): [number, number, number] {
  const x = spec.cx + Math.cos(angle) * spec.rx;
  const z = spec.cz + Math.sin(angle) * spec.rz;
  const amp = spec.movement === "fly" ? 0.65 : 0.45;
  const y = spec.y + Math.sin(timeSec * 1.1 + spec.phase) * amp;
  return [x, y, z];
}

interface PodState {
  spec: AmbientPodSpec;
  pos: [number, number, number];
  vel: [number, number];
  orbitAngle: number;
  yaw: number;
  roll: number;
  memberCount: number;
}

function InstancedSchoolGroup({
  modelUrl,
  specs,
  obstacles,
  podScale,
}: {
  modelUrl: string;
  specs: AmbientPodSpec[];
  obstacles: Obstacle[];
  podScale: number;
}) {
  const gltf = useGLTF(modelUrl);
  const parts = useMemo(() => prepareInstancedMeshData(gltf.scene, modelUrl, 1.0), [gltf.scene, modelUrl]);
  const meshRefs = useRef<(THREE.InstancedMesh | null)[]>([]);

  const podStatesRef = useRef<PodState[]>([]);

  const totalInstances = useMemo(
    () =>
      specs.reduce(
        (sum, spec) =>
          sum + Math.max(1, Math.min(POD_OFFSETS.length, Math.round(spec.podCount * podScale))),
        0,
      ),
    [specs, podScale],
  );

  useEffect(() => {
    podStatesRef.current = specs.map((spec) => ({
      spec,
      pos: podPoint(spec, spec.phase, 0),
      vel: [0, 0],
      orbitAngle: spec.phase,
      yaw: 0,
      roll: 0,
      memberCount: Math.max(1, Math.min(POD_OFFSETS.length, Math.round(spec.podCount * podScale))),
    }));
  }, [specs, podScale]);

  const scratch = useMemo(
    () => ({
      podMat: new THREE.Matrix4(),
      localOffsetMat: new THREE.Matrix4(),
      memberMat: new THREE.Matrix4(),
      finalMat: new THREE.Matrix4(),
      pos: new THREE.Vector3(),
      quat: new THREE.Quaternion(),
      scale: new THREE.Vector3(),
      euler: new THREE.Euler(),
      offsetPos: new THREE.Vector3(),
      idQuat: new THREE.Quaternion(),
    }),
    [],
  );

  useEffect(() => {
    return () => {
      for (const p of parts) p.material.dispose();
    };
  }, [parts]);

  useFrame((state, delta) => {
    const podStates = podStatesRef.current;
    if (parts.length === 0 || totalInstances === 0 || podStates.length === 0) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const blend = Math.min(1, dt * 2.8);

    let instanceIdx = 0;
    for (let pIdx = 0; pIdx < podStates.length; pIdx += 1) {
      const pod = podStates[pIdx];
      const spec = pod.spec;
      const cur = pod.pos;
      const target = podPoint(spec, pod.orbitAngle, t);
      const meanRadius = Math.max(6, 0.5 * (spec.rx + spec.rz));
      const speed = spec.speed;

      let sx = target[0] - cur[0];
      let sz = target[2] - cur[2];
      const sd = Math.hypot(sx, sz);
      const angStep = (speed / meanRadius) * dt;
      pod.orbitAngle += sd < 10 ? angStep : angStep * 0.25;
      if (sd > 0.01) {
        sx = (sx / sd) * speed;
        sz = (sz / sd) * speed;
      }

      const { ax, az } = computeObstacleAvoidance(cur[0], cur[2], cur[1], 0.8, 3.2, speed, obstacles);
      pod.vel[0] += (sx + ax - pod.vel[0]) * blend;
      pod.vel[1] += (sz + az - pod.vel[1]) * blend;

      const nextY = cur[1] + (target[1] - cur[1]) * Math.min(1, dt * 2.5);
      const safe = resolveCircleCollisions(
        cur[0] + pod.vel[0] * dt,
        cur[2] + pod.vel[1] * dt,
        nextY,
        1.5,
        0.8,
        obstacles,
      );
      pod.pos[0] = safe.x;
      pod.pos[1] = nextY;
      pod.pos[2] = safe.z;

      const desiredYaw = headingFromDelta(pod.vel[0], pod.vel[1], pod.yaw);
      let diff = desiredYaw - pod.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      pod.yaw = lerpAngle(pod.yaw, desiredYaw, Math.min(1, dt * 5));
      const rollTarget = Math.max(-0.22, Math.min(0.22, -diff * 0.55));
      pod.roll += (rollTarget - pod.roll) * Math.min(1, dt * 5);

      scratch.pos.set(safe.x, nextY, safe.z);
      scratch.euler.set(0, pod.yaw, pod.roll);
      scratch.quat.setFromEuler(scratch.euler);
      scratch.scale.set(1, 1, 1);
      scratch.podMat.compose(scratch.pos, scratch.quat, scratch.scale);

      for (let mIdx = 0; mIdx < pod.memberCount; mIdx += 1) {
        const off = POD_OFFSETS[mIdx];
        const mSize = mIdx === 0 ? spec.baseSize : spec.baseSize * 0.76 + (mIdx % 3) * 0.04;
        scratch.offsetPos.set(off[0], off[1], off[2]);
        scratch.scale.setScalar(mSize);
        scratch.localOffsetMat.compose(scratch.offsetPos, scratch.idQuat, scratch.scale);
        scratch.memberMat.multiplyMatrices(scratch.podMat, scratch.localOffsetMat);

        for (let partIdx = 0; partIdx < parts.length; partIdx += 1) {
          const mesh = meshRefs.current[partIdx];
          if (!mesh) continue;
          scratch.finalMat.multiplyMatrices(scratch.memberMat, parts[partIdx].localMatrix);
          mesh.setMatrixAt(instanceIdx, scratch.finalMat);
        }
        instanceIdx += 1;
      }
    }

    for (let partIdx = 0; partIdx < parts.length; partIdx += 1) {
      const mesh = meshRefs.current[partIdx];
      if (mesh) mesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      {parts.map((part, idx) => (
        <instancedMesh
          key={idx}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
          args={[part.geometry, part.material, totalInstances]}
          frustumCulled={false}
        />
      ))}
    </>
  );
}

function RoamingAnimatedPod({
  spec,
  obstacles,
  podScale,
  playerPosRef,
  animFullDist,
  animCullDist,
}: {
  spec: AmbientPodSpec;
  obstacles: Obstacle[];
  podScale: number;
  playerPosRef?: MutableRefObject<THREE.Vector3>;
  animFullDist: number;
  animCullDist: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const gltf = useGLTF(spec.modelUrl);

  const initialPos = podPoint(spec, spec.phase, 0);
  const posRef = useRef<[number, number, number]>(initialPos);
  const velRef = useRef<[number, number]>([0, 0]);
  const orbitAngleRef = useRef(spec.phase);
  const yawRef = useRef(0);
  const rollRef = useRef(0);
  const animAccumRef = useRef(0);
  const moveAccumRef = useRef(0);
  const frameCountRef = useRef(0);

  const count = Math.max(1, Math.min(POD_OFFSETS.length, Math.round(spec.podCount * podScale)));
  const members = useMemo(
    () =>
      POD_OFFSETS.slice(0, count).map((offset, idx) => ({
        offset,
        model: buildNormalizedCreature(
          gltf.scene,
          spec.modelUrl,
          idx === 0 ? spec.baseSize : spec.baseSize * 0.76 + (idx % 3) * 0.04,
          idx * 0.95 + spec.phase,
        ),
      })),
    [gltf.scene, spec.modelUrl, spec.baseSize, count, spec.phase],
  );

  const mixers = useMemo(
    () => members.map((member) => new THREE.AnimationMixer(member.model)),
    [members],
  );

  useEffect(() => {
    const clip = gltf.animations[0];
    if (!clip) return;
    mixers.forEach((mixer, idx) => {
      const action = mixer.clipAction(clip);
      action.timeScale = 0.95 + (idx % 4) * 0.12;
      action.time = idx * 0.3;
      action.reset().play();
    });
    return () => {
      for (const mixer of mixers) mixer.stopAllAction();
    };
  }, [mixers, gltf.animations]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const cur = posRef.current;
    const dist = playerPosRef
      ? Math.hypot(cur[0] - playerPosRef.current.x, cur[2] - playerPosRef.current.z)
      : 0;

    frameCountRef.current = (frameCountRef.current + 1) % 4;
    if (dist <= animFullDist) {
      for (const mixer of mixers) mixer.update(dt);
      animAccumRef.current = 0;
    } else if (dist <= animCullDist) {
      animAccumRef.current += dt;
      if (frameCountRef.current % 2 === 0) {
        for (const mixer of mixers) mixer.update(animAccumRef.current);
        animAccumRef.current = 0;
      }
    }

    if (!groupRef.current) return;

    // Distant ambient pods advance along their ellipse every 4th frame without obstacle checks
    if (dist > animCullDist) {
      moveAccumRef.current += dt;
      if (frameCountRef.current !== 0) return;
      const farDt = moveAccumRef.current;
      moveAccumRef.current = 0;
      const meanRadius = Math.max(6, 0.5 * (spec.rx + spec.rz));
      orbitAngleRef.current += (spec.speed / meanRadius) * farDt;
      const farTarget = podPoint(spec, orbitAngleRef.current, t);
      const dx = farTarget[0] - cur[0];
      const dz = farTarget[2] - cur[2];
      cur[0] = farTarget[0];
      cur[1] = farTarget[1];
      cur[2] = farTarget[2];
      yawRef.current = headingFromDelta(dx, dz, yawRef.current);
      groupRef.current.position.set(cur[0], cur[1], cur[2]);
      groupRef.current.rotation.y = yawRef.current;
      groupRef.current.rotation.z = 0;
      return;
    }

    const target = podPoint(spec, orbitAngleRef.current, t);
    const meanRadius = Math.max(6, 0.5 * (spec.rx + spec.rz));
    const speed = spec.speed;

    let sx = target[0] - cur[0];
    let sz = target[2] - cur[2];
    const sd = Math.hypot(sx, sz);
    const angStep = (speed / meanRadius) * dt;
    orbitAngleRef.current += sd < 10 ? angStep : angStep * 0.25;
    if (sd > 0.01) {
      sx = (sx / sd) * speed;
      sz = (sz / sd) * speed;
    }

    const { ax, az } = computeObstacleAvoidance(cur[0], cur[2], cur[1], 0.8, 3.2, speed, obstacles);
    const blend = Math.min(1, dt * 2.8);
    velRef.current[0] += (sx + ax - velRef.current[0]) * blend;
    velRef.current[1] += (sz + az - velRef.current[1]) * blend;

    const nextY = cur[1] + (target[1] - cur[1]) * Math.min(1, dt * 2.5);
    const safe = resolveCircleCollisions(
      cur[0] + velRef.current[0] * dt,
      cur[2] + velRef.current[1] * dt,
      nextY,
      1.5,
      0.8,
      obstacles,
    );
    cur[0] = safe.x;
    cur[1] = nextY;
    cur[2] = safe.z;

    const desiredYaw = headingFromDelta(velRef.current[0], velRef.current[1], yawRef.current);
    let diff = desiredYaw - yawRef.current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    yawRef.current = lerpAngle(yawRef.current, desiredYaw, Math.min(1, dt * 5));
    const rollTarget = Math.max(-0.22, Math.min(0.22, -diff * 0.55));
    rollRef.current += (rollTarget - rollRef.current) * Math.min(1, dt * 5);

    groupRef.current.position.set(safe.x, nextY, safe.z);
    groupRef.current.rotation.y = yawRef.current;
    groupRef.current.rotation.z = rollRef.current;
  });

  return (
    <group ref={groupRef}>
      {members.map((member, idx) => (
        <primitive key={idx} object={member.model} position={member.offset} />
      ))}
    </group>
  );
}

function PodModelRouter({
  modelUrl,
  specs,
  obstacles,
  podScale,
  playerPosRef,
  animFullDist,
  animCullDist,
}: {
  modelUrl: string;
  specs: AmbientPodSpec[];
  obstacles: Obstacle[];
  podScale: number;
  playerPosRef?: MutableRefObject<THREE.Vector3>;
  animFullDist: number;
  animCullDist: number;
}) {
  const gltf = useGLTF(modelUrl);
  if (gltf.animations.length === 0) {
    return (
      <InstancedSchoolGroup
        modelUrl={modelUrl}
        specs={specs}
        obstacles={obstacles}
        podScale={podScale}
      />
    );
  }
  return (
    <>
      {specs.map((spec, idx) => (
        <RoamingAnimatedPod
          key={`${modelUrl}-${idx}`}
          spec={spec}
          obstacles={obstacles}
          podScale={podScale}
          playerPosRef={playerPosRef}
          animFullDist={animFullDist}
          animCullDist={animCullDist}
        />
      ))}
    </>
  );
}

function AmbientWhale({
  whaleUrl,
  radius,
  y,
  speed,
  phase,
}: {
  whaleUrl: string;
  radius: number;
  y: number;
  speed: number;
  phase: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const gltf = useGLTF(whaleUrl);

  const model = useMemo(
    () => buildNormalizedCreature(gltf.scene, whaleUrl, 14, phase),
    [gltf.scene, whaleUrl, phase],
  );
  const mixer = useMemo(() => new THREE.AnimationMixer(model), [model]);

  useEffect(() => {
    const clip = gltf.animations[0];
    if (!clip) return;
    const action = mixer.clipAction(clip);
    action.reset().play();
    return () => {
      mixer.stopAllAction();
    };
  }, [mixer, gltf.animations]);

  useFrame((state, delta) => {
    mixer.update(Math.min(delta, 0.05));
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const a0 = phase + t * speed;
    const a1 = phase + (t + 0.08) * speed;
    const x0 = Math.cos(a0) * radius;
    const z0 = Math.sin(a0) * radius;
    const x1 = Math.cos(a1) * radius;
    const z1 = Math.sin(a1) * radius;
    const wy = y + Math.sin(a0 * 3) * 0.65;
    groupRef.current.position.set(x0, wy, z0);
    groupRef.current.rotation.y = headingFromDelta(x1 - x0, z1 - z0);
  });

  return (
    <group ref={groupRef}>
      <primitive object={model} />
    </group>
  );
}

function AmbientJellyfish({
  jellyUrl,
  count,
  playerPosRef,
  animCullDist,
}: {
  jellyUrl: string;
  count: number;
  playerPosRef?: MutableRefObject<THREE.Vector3>;
  animCullDist: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const gltf = useGLTF(jellyUrl);
  const spots = useMemo(() => JELLYFISH_SPOTS.slice(0, count), [count]);

  const models = useMemo(() => {
    return spots.map((spot, idx) => ({
      spot,
      wrapper: buildNormalizedCreature(gltf.scene, jellyUrl, 1.8, idx * 0.4),
    }));
  }, [gltf.scene, jellyUrl, spots]);

  const mixers = useMemo(
    () => models.map((item) => new THREE.AnimationMixer(item.wrapper)),
    [models],
  );

  useEffect(() => {
    const clip = gltf.animations[0];
    if (!clip) return;
    mixers.forEach((mixer, idx) => {
      const action = mixer.clipAction(clip);
      action.timeScale = 0.85 + (idx % 3) * 0.12;
      action.time = idx * 0.35;
      action.reset().play();
    });
    return () => {
      for (const mixer of mixers) mixer.stopAllAction();
    };
  }, [mixers, gltf.animations]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const p = playerPosRef?.current;
    const maxDistSq = (animCullDist + 10) * (animCullDist + 10);

    for (let idx = 0; idx < mixers.length; idx += 1) {
      const spot = spots[idx];
      if (p) {
        const dx = spot[0] - p.x;
        const dz = spot[2] - p.z;
        if (dx * dx + dz * dz > maxDistSq) continue;
      }
      mixers[idx].update(dt);
    }
    if (!groupRef.current) return;
    groupRef.current.children.forEach((child, idx) => {
      child.position.y = spots[idx][1] + Math.sin(t * 1.4 + idx) * 0.45;
      const pulse = 1 + Math.sin(t * 2.4 + idx) * 0.08;
      child.scale.set(pulse, 1 / pulse, pulse);
    });
  });

  return (
    <group ref={groupRef}>
      {models.map((item, idx) => (
        <primitive key={idx} object={item.wrapper} position={item.spot} />
      ))}
    </group>
  );
}

export function AmbientLife({
  world,
  playerPosRef,
}: {
  world: WorldConfig;
  playerPosRef?: MutableRefObject<THREE.Vector3>;
}) {
  const quality = useMemo(() => getQualityProfile(), []);
  const podsByUrl = useMemo(() => {
    const map = new Map<string, AmbientPodSpec[]>();
    for (const spec of world.ambientPods) {
      const list = map.get(spec.modelUrl) ?? [];
      list.push(spec);
      map.set(spec.modelUrl, list);
    }
    return Array.from(map.entries());
  }, [world.ambientPods]);

  return (
    <group>
      {podsByUrl.map(([url, specs]) => (
        <PodModelRouter
          key={`${world.id}-${url}`}
          modelUrl={url}
          specs={specs}
          obstacles={world.staticObstacles}
          podScale={quality.podScale}
          playerPosRef={playerPosRef}
          animFullDist={quality.animFullDist}
          animCullDist={quality.animCullDist}
        />
      ))}
      {world.outerWhaleUrl
        ? WHALE_ROUTES.map((whale, idx) => (
            <AmbientWhale key={idx} whaleUrl={world.outerWhaleUrl!} {...whale} />
          ))
        : null}
      {world.jellyfishUrl ? (
        <AmbientJellyfish
          jellyUrl={world.jellyfishUrl}
          count={quality.jellyfishCount}
          playerPosRef={playerPosRef}
          animCullDist={quality.animCullDist}
        />
      ) : null}
    </group>
  );
}
