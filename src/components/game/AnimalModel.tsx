/**
 * Purpose: Load, normalize, clone, and distance-culled animate real GLB animal models and colonies.
 * Caller: WorldAnimal
 * Dependencies: @react-three/drei, @react-three/fiber, three, react, ../../lib/game/*
 * Main Exports: AnimalModel
 * Side Effects: fetches GLB asset and allocates cloned scene nodes and animation mixers.
 */

"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { buildNormalizedCreature, getModelTuning, groundSkinnedCreatureToY0 } from "@/lib/game/model-tuning";
import { getQualityProfile } from "@/lib/game/quality";
import type { MovementKind } from "@/lib/game/world-math";
import type { ScenePhase } from "./Scene";

interface AnimalModelProps {
  modelUrl: string;
  targetSize?: number;
  colonyCount?: number;
  alignBottom?: boolean;
  movement?: MovementKind;
  position?: [number, number, number];
  phase: ScenePhase;
  observeStep: number;
  playerPosRef?: MutableRefObject<THREE.Vector3>;
  worldPosRef?: MutableRefObject<[number, number, number]>;
  onSelect?: () => void;
}

const COLONY_OFFSETS: [number, number, number][] = [
  [1.05, 0.16, -0.7],
  [-0.95, -0.12, -0.85],
];

function pickClip(
  names: string[],
  phase: ScenePhase,
  observeStep: number,
  movement?: MovementKind,
): string | null {
  if (names.length === 0) return null;
  if (phase === "amati" && observeStep >= 1) {
    for (const candidate of [
      "Swimming_Fast",
      "Swimming_Impulse",
      "Swim Cycle",
      "SWIM",
      "Action",
      "unique",
      "Swim",
    ]) {
      if (names.includes(candidate)) return candidate;
    }
  }
  if (movement === "fly") {
    const fly = names.find((n) => /^fly$/i.test(n)) ?? names.find((n) => /fly|flap|parrot/i.test(n));
    if (fly) return fly;
  }
  if (movement === "ground") {
    const walk =
      names.find((n) => /^walk$/i.test(n)) ??
      names.find((n) => /walk|gallop|hop|run/i.test(n));
    if (walk) return walk;
  }
  if (movement === "swim" || movement === "surface") {
    const swim = names.find((n) => /^swim$|swim-delphinidae|swim cycle/i.test(n));
    if (swim) return swim;
  }
  const locomotion = names.find((n) => /walk|swim|fly|gallop|hop|slither|parrot|run|flap/i.test(n));
  if (locomotion) return locomotion;
  for (const candidate of ["Swim Cycle", "SWIM", "Action", "Swimming_Normal", "Swim", "idle"]) {
    if (names.includes(candidate)) return candidate;
  }
  return names[0];
}

function resolvePlayableClip(
  animations: THREE.AnimationClip[],
  clipName: string | null,
  clipRange?: [number, number],
): THREE.AnimationClip | null {
  if (!clipName || animations.length === 0) return null;
  const base = animations.find((a) => a.name === clipName) ?? animations[0];
  if (!base) return null;
  if (!clipRange) return base;
  const fps = 30;
  const startFrame = Math.max(0, Math.round(clipRange[0] * fps));
  const endFrame = Math.max(startFrame + 2, Math.round(clipRange[1] * fps));
  return THREE.AnimationUtils.subclip(base, `${base.name}_loop`, startFrame, endFrame, fps);
}

export function AnimalModel({
  modelUrl,
  targetSize = 2.0,
  colonyCount = 1,
  alignBottom = false,
  movement,
  position = [0, 0, 0],
  phase,
  observeStep,
  playerPosRef,
  worldPosRef,
  onSelect,
}: AnimalModelProps) {
  const rootRef = useRef<THREE.Group>(null);
  const motionRef = useRef<THREE.Group>(null);
  const companionGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const frameAccumRef = useRef(0);
  const frameCountRef = useRef(0);

  const gltf = useGLTF(modelUrl);
  const quality = useMemo(() => getQualityProfile(), []);
  const tuning = getModelTuning(modelUrl);
  const effectiveColony = Math.min(colonyCount, quality.maxColony);

  const primary = useMemo(() => {
    const grp = buildNormalizedCreature(gltf.scene, modelUrl, targetSize, 0, alignBottom);
    if (quality.shadows) {
      grp.traverse((n) => {
        if (n instanceof THREE.Mesh) n.castShadow = true;
      });
    }
    return grp;
  }, [gltf.scene, modelUrl, targetSize, alignBottom, quality.shadows]);

  const companions = useMemo(() => {
    const count = Math.max(0, Math.min(2, effectiveColony - 1));
    const spread = Math.max(1.2, targetSize * 0.9);
    return Array.from({ length: count }, (_, idx) => {
      const base = COLONY_OFFSETS[idx];
      const offset: [number, number, number] = [
        base[0] * spread,
        alignBottom ? 0 : base[1] * spread,
        base[2] * spread,
      ];
      const model = buildNormalizedCreature(
        gltf.scene,
        modelUrl,
        targetSize * 0.72,
        (idx + 1) * 1.3,
        alignBottom,
      );
      if (quality.shadows) {
        model.traverse((n) => {
          if (n instanceof THREE.Mesh) n.castShadow = true;
        });
      }
      return { offset, model };
    });
  }, [gltf.scene, modelUrl, targetSize, effectiveColony, alignBottom, quality.shadows]);

  const clipNames = useMemo(() => gltf.animations.map((a) => a.name), [gltf.animations]);
  const clipName = pickClip(clipNames, phase, observeStep, movement);
  const activeClip = useMemo(
    () => resolvePlayableClip(gltf.animations, clipName, tuning.clipRange),
    [gltf.animations, clipName, tuning.clipRange],
  );

  const primaryMixer = useMemo(() => new THREE.AnimationMixer(primary), [primary]);
  const companionMixers = useMemo(
    () => companions.map((comp) => new THREE.AnimationMixer(comp.model)),
    [companions],
  );

  useEffect(() => {
    if (!activeClip) {
      if (alignBottom) groundSkinnedCreatureToY0(primary, true);
      return;
    }
    const action = primaryMixer.clipAction(activeClip);
    action.setEffectiveTimeScale(phase === "amati" ? 1.35 : 1.0);
    action.reset().play();
    primaryMixer.update(0);
    if (alignBottom) groundSkinnedCreatureToY0(primary, true);
    return () => {
      primaryMixer.stopAllAction();
    };
  }, [primaryMixer, primary, activeClip, phase, alignBottom]);

  useEffect(() => {
    if (!activeClip || companionMixers.length === 0) {
      if (alignBottom) {
        for (const comp of companions) groundSkinnedCreatureToY0(comp.model, true);
      }
      return;
    }
    companionMixers.forEach((mixer, idx) => {
      const action = mixer.clipAction(activeClip);
      action.timeScale = 0.92 + idx * 0.14;
      action.time = idx * 0.45;
      action.reset().play();
      mixer.update(0);
      if (alignBottom && companions[idx]) {
        groundSkinnedCreatureToY0(companions[idx].model, true);
      }
    });
    return () => {
      for (const mixer of companionMixers) {
        mixer.stopAllAction();
      }
    };
  }, [companionMixers, companions, activeClip, alignBottom]);

  const hasSwimShader = tuning.swimMode !== "none";

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    let dist = 0;
    if (phase === "explore" && playerPosRef && worldPosRef) {
      const p = playerPosRef.current;
      const w = worldPosRef.current;
      dist = Math.hypot(w[0] - p.x, w[1] - p.y, w[2] - p.z);
    }

    if (activeClip) {
      if (dist <= quality.animFullDist || phase !== "explore") {
        primaryMixer.update(dt);
        for (const mixer of companionMixers) mixer.update(dt);
        frameAccumRef.current = 0;
      } else if (dist <= quality.animCullDist) {
        frameAccumRef.current += dt;
        frameCountRef.current = (frameCountRef.current + 1) % 3;
        if (frameCountRef.current === 0) {
          primaryMixer.update(frameAccumRef.current);
          for (const mixer of companionMixers) mixer.update(frameAccumRef.current);
          frameAccumRef.current = 0;
        }
      }
    }

    if (!motionRef.current || dist > quality.animCullDist) return;
    const t = state.clock.elapsedTime;
    const isStatic = clipNames.length === 0 && !hasSwimShader;
    const bobAmp = alignBottom ? 0 : phase === "amati" ? 0.14 : 0.08;
    motionRef.current.position.y = Math.sin(t * 2.2) * bobAmp;
    if (isStatic && !alignBottom) {
      motionRef.current.rotation.z = Math.sin(t * 1.9) * (phase === "amati" ? 0.12 : 0.07);
      motionRef.current.rotation.x = Math.cos(t * 1.5) * 0.06;
    } else if (isStatic && alignBottom) {
      motionRef.current.rotation.z = Math.sin(t * 2.4) * 0.03;
    }

    companions.forEach((comp, idx) => {
      const grp = companionGroupRefs.current[idx];
      if (!grp) return;
      grp.position.set(
        comp.offset[0] + Math.sin(t * 1.3 + idx * 2.1) * 0.18,
        comp.offset[1] + (alignBottom ? 0 : Math.cos(t * 2.0 + idx * 1.4) * 0.12),
        comp.offset[2] + Math.sin(t * 1.1 + idx) * 0.16,
      );
      if (isStatic) {
        grp.rotation.z = Math.sin(t * 2.1 + idx) * 0.09;
      }
    });
  });

  const hitboxRadius = Math.max(1.4, targetSize * 0.75);

  return (
    <group ref={rootRef} position={position} onClick={onSelect}>
      {phase === "explore" ? (
        <mesh>
          <sphereGeometry args={[hitboxRadius, 10, 8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      ) : null}
      <group ref={motionRef}>
        <primitive object={primary} />
        {companions.map((item, idx) => (
          <group
            key={idx}
            ref={(el) => {
              companionGroupRefs.current[idx] = el;
            }}
            position={item.offset}
          >
            <primitive object={item.model} />
          </group>
        ))}
      </group>
    </group>
  );
}
