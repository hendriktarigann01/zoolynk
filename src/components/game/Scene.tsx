/**
 * Purpose: R3F canvas shell — per-world lighting, ACES tone mapping, dive/fly swoop, and non-occluding framing.
 * Caller: PlayClient
 * Dependencies: @react-three/fiber, three, react, ../ui/BigButton, ../../lib/game/worlds/types
 * Main Exports: Scene, ScenePhase
 * Side Effects: allocates WebGL context and lighting rig.
 */

"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, Suspense, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import * as THREE from "three";
import { BigButton } from "@/components/ui/BigButton";
import { SWIM_TIME_UNIFORM } from "@/lib/game/model-tuning";
import { getQualityProfile } from "@/lib/game/quality";
import { sampleTerrainHeight } from "@/lib/game/world-math";
import type { WorldConfig } from "@/lib/game/worlds/types";
import { SceneEnvironment } from "./SceneEnvironment";

export type ScenePhase = "explore" | "amati" | "misi" | "koleksi";

export interface CameraOrbit {
  yaw: number;
  pitch: number;
}

interface SceneProps {
  children: ReactNode;
  world: WorldConfig;
  phase: ScenePhase;
  entering?: boolean;
  assetsReady?: boolean;
  onSceneReady?: () => void;
  playerPosRef: MutableRefObject<THREE.Vector3>;
  focusPosRef: MutableRefObject<THREE.Vector3>;
  focusSizeRef: MutableRefObject<number>;
  cameraOrbitRef?: MutableRefObject<CameraOrbit>;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  { children: ReactNode; onRetry: () => void },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="grid h-full w-full place-items-center bg-deep p-6 text-foam">
          <div className="w-full max-w-xs rounded-[2rem] border-2 border-ink bg-foam p-6 text-center text-ink shadow-[0_6px_0_0_var(--color-ink)]">
            <p className="mb-4 text-xl font-bold">Gagal memuat</p>
            <BigButton
              tone="sea"
              className="w-full"
              onClick={() => {
                this.setState({ hasError: false });
                this.props.onRetry();
              }}
            >
              Coba lagi
            </BigButton>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function avoidStaticObstaclesForCamera(
  camX: number,
  camY: number,
  camZ: number,
  lookX: number,
  lookZ: number,
  world: WorldConfig,
): [number, number, number] {
  let x = camX;
  let y = camY;
  let z = camZ;
  for (let i = 0; i < world.staticObstacles.length; i += 1) {
    const obs = world.staticObstacles[i];
    if (y < obs.yMin - 0.5 || y > obs.yMax + 1.2) continue;
    const dx = x - obs.x;
    const dz = z - obs.z;
    const dist = Math.hypot(dx, dz);
    const minClear = obs.r + 1.1;
    if (dist < minClear) {
      const toLookX = lookX - x;
      const toLookZ = lookZ - z;
      const toLookDist = Math.hypot(toLookX, toLookZ) || 1;
      const push = minClear - dist + 0.35;
      x += (toLookX / toLookDist) * push;
      z += (toLookZ / toLookDist) * push;
      y = Math.max(y, sampleTerrainHeight(x, z, world) + 0.9);
    }
  }
  return [x, y, z];
}

function SceneCamera({
  world,
  phase,
  entering,
  playerPosRef,
  focusPosRef,
  focusSizeRef,
  cameraOrbitRef,
  startPos,
}: {
  world: WorldConfig;
  phase: ScenePhase;
  entering: boolean;
  playerPosRef: MutableRefObject<THREE.Vector3>;
  focusPosRef: MutableRefObject<THREE.Vector3>;
  focusSizeRef: MutableRefObject<number>;
  cameraOrbitRef?: MutableRefObject<CameraOrbit>;
  startPos: [number, number, number];
}) {
  const { camera, size } = useThree();
  const targetPos = useRef(new THREE.Vector3(startPos[0], startPos[1] + 14, startPos[2] + 15));
  const targetLook = useRef(new THREE.Vector3(startPos[0], startPos[1] - 0.2, startPos[2] - 2.5));
  const currentLook = useRef(new THREE.Vector3(startPos[0], startPos[1] - 0.2, startPos[2] - 2.5));

  useFrame((state, delta) => {
    SWIM_TIME_UNIFORM.value = state.clock.elapsedTime;
    const p = playerPosRef.current;
    const f = focusPosRef.current;
    const focusSize = Math.max(0.8, focusSizeRef.current);
    const dist = Math.max(3.8, focusSize * 1.65 + 1.1);
    const aspect = size.width / Math.max(size.height, 1);

    if (entering && phase === "explore") {
      targetPos.current.set(p.x, p.y + 4.9, p.z + 10.5);
      targetLook.current.set(p.x, p.y - 0.2, p.z - 2.5);
    } else if (phase === "explore") {
      const orbit = cameraOrbitRef?.current ?? { yaw: 0, pitch: 0.43 };
      const camDist = 11.6;
      const horiz = Math.cos(orbit.pitch) * camDist;
      const height = Math.sin(orbit.pitch) * camDist;
      const lookX = p.x - Math.sin(orbit.yaw) * 2.5;
      const lookZ = p.z - Math.cos(orbit.yaw) * 2.5;
      const [cx, cy, cz] = avoidStaticObstaclesForCamera(
        p.x + Math.sin(orbit.yaw) * horiz,
        p.y + height,
        p.z + Math.cos(orbit.yaw) * horiz,
        lookX,
        lookZ,
        world,
      );
      targetPos.current.set(cx, cy, cz);
      targetLook.current.set(lookX, p.y - 0.2, lookZ);
    } else if (phase === "amati" || phase === "misi") {
      const lookY = f.y + Math.min(focusSize * 0.45, 2.2);
      const rawCamY = f.y + Math.max(0.85, focusSize * 0.55);
      if (aspect >= 1.15) {
        const camX = f.x + dist * 0.22;
        const camZ = f.z + dist * 1.15;
        const camY = Math.max(rawCamY, sampleTerrainHeight(camX, camZ, world) + 0.9);
        const [cx, cy, cz] = avoidStaticObstaclesForCamera(camX, camY, camZ, f.x, f.z, world);
        targetPos.current.set(cx, cy, cz);
        targetLook.current.set(f.x + dist * 0.34, lookY, f.z);
      } else {
        const camX = f.x;
        const camZ = f.z + dist * 1.25;
        const camY = Math.max(rawCamY, sampleTerrainHeight(camX, camZ, world) + 0.9);
        const [cx, cy, cz] = avoidStaticObstaclesForCamera(camX, camY, camZ, f.x, f.z, world);
        targetPos.current.set(cx, cy, cz);
        targetLook.current.set(f.x, lookY - dist * 0.22, f.z);
      }
    } else {
      const camX = f.x;
      const camZ = f.z + dist * 1.2;
      const camY = Math.max(f.y + Math.max(0.85, focusSize * 0.55), sampleTerrainHeight(camX, camZ, world) + 0.9);
      targetPos.current.set(camX, camY, camZ);
      targetLook.current.set(f.x, f.y - 0.35, f.z);
    }

    const alpha = Math.min(1, delta * (entering ? 2.4 : 5.5));
    camera.position.lerp(targetPos.current, alpha);
    currentLook.current.lerp(targetLook.current, alpha);
    camera.lookAt(currentLook.current);
  });

  return null;
}

function SunLight({ world }: { world: WorldConfig }) {
  return (
    <directionalLight
      position={[18, 34, 16]}
      color={world.sunColor}
      intensity={1.9}
    />
  );
}

function SceneReadyProbe({
  assetsReady,
  onSceneReady,
}: {
  assetsReady: boolean;
  onSceneReady?: () => void;
}) {
  const { gl, scene, camera } = useThree();
  const compiledRef = useRef(false);
  const framesRef = useRef(0);
  const notifiedRef = useRef(false);

  useEffect(() => {
    compiledRef.current = false;
    framesRef.current = 0;
    notifiedRef.current = false;
  }, [scene]);

  useFrame(() => {
    if (!assetsReady || notifiedRef.current) return;
    if (!compiledRef.current) {
      compiledRef.current = true;
      try {
        gl.compile(scene, camera);
      } catch {
        // Fallback to standard frame render if compile throws on unsupported material
      }
      return;
    }
    framesRef.current += 1;
    if (framesRef.current >= 2) {
      notifiedRef.current = true;
      onSceneReady?.();
    }
  });

  return null;
}

export function Scene({
  children,
  world,
  phase,
  entering = false,
  assetsReady = true,
  onSceneReady,
  playerPosRef,
  focusPosRef,
  focusSizeRef,
  cameraOrbitRef,
}: SceneProps) {
  const [retryKey, setRetryKey] = useState(0);
  const [sx, sy, sz] = world.playerStart;
  const quality = useMemo(() => getQualityProfile(), []);

  return (
    <SceneErrorBoundary onRetry={() => setRetryKey((k) => k + 1)}>
      <Canvas
        key={`${world.id}-${retryKey}`}
        dpr={quality.dpr}
        camera={{ position: [sx, sy + 4.9, sz + 10.5], fov: 48, far: 175 }}
        gl={{
          antialias: quality.antialias,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
        style={{ width: "100%", height: "100%" }}
        className="touch-none"
      >
        <color attach="background" args={[world.bgColor]} />
        <fog attach="fog" args={[world.fogColor, world.fogRange[0], world.fogRange[1]]} />
        <SceneEnvironment world={world} />
        <hemisphereLight args={world.hemiLight} />
        <SunLight world={world} />
        <directionalLight position={[-24, 14, -30]} color={world.skyColors[2]} intensity={0.75} />
        <SceneCamera
          world={world}
          phase={phase}
          entering={entering}
          playerPosRef={playerPosRef}
          focusPosRef={focusPosRef}
          focusSizeRef={focusSizeRef}
          cameraOrbitRef={cameraOrbitRef}
          startPos={world.playerStart}
        />
        <Suspense fallback={null}>
          {children}
          <SceneReadyProbe assetsReady={assetsReady} onSceneReady={onSceneReady} />
        </Suspense>
      </Canvas>
    </SceneErrorBoundary>
  );
}
