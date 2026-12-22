/**
 * Purpose: R3F canvas shell for the play area — lighting, camera, error retry.
 * Caller: PlayClient
 * Dependencies: @react-three/fiber, three, react
 * Main Exports: Scene
 * Side Effects: allocates WebGL context.
 */

"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, type ReactNode } from "react";

interface SceneProps {
  children: ReactNode;
  onReady?: () => void;
}

export function Scene({ children }: SceneProps) {
  return (
    <Canvas
      dpr={[1, 1.6]}
      camera={{ position: [0, 1.6, 7], fov: 45 }}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      style={{ width: "100%", height: "100%" }}
      className="touch-none"
    >
      <color attach="background" args={["#0d3b4a"]} />
      <fog attach="fog" args={["#0d3b4a", 9, 22]} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 6, 4]} intensity={1.6} />
      <Suspense fallback={null}>
        {children}
      </Suspense>
    </Canvas>
  );
}
