/**
 * Purpose: Placeholder creature mesh until real GLB assets exist (aset di-skip).
 * Caller: Scene
 * Dependencies: @react-three/fiber, three, react
 * Main Exports: PlaceholderAnimal
 * Side Effects: creates a canvas texture once per mount.
 */

"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

interface PlaceholderAnimalProps {
  color: string;
  accent?: string;
  onSelect?: () => void;
}

function stripeTexture(base: string, stripe: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 128, 64);
  ctx.fillStyle = stripe;
  [22, 64, 106].forEach((x) => ctx.fillRect(x - 11, 0, 22, 64));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function PlaceholderAnimal({ color, accent = "#ffffff", onSelect }: PlaceholderAnimalProps) {
  const group = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Mesh>(null);
  const texture = useMemo(() => stripeTexture(color, accent), [color, accent]);

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.position.y = 1.1 + Math.sin(t * 1.6) * 0.14;
      group.current.rotation.z = Math.sin(t * 0.9) * 0.06;
    }
    if (tail.current) {
      tail.current.rotation.y = Math.sin(t * 7) * 0.55;
    }
  });

  return (
    <group ref={group} position={[0, 1.1, 0]} onClick={onSelect}>
      <mesh scale={[1.25, 0.95, 0.8]}>
        <sphereGeometry args={[0.75, 20, 14]} />
        <meshStandardMaterial map={texture} flatShading />
      </mesh>

      <mesh position={[0, 0.74, 0]} rotation={[0.2, 0, 0]}>
        <coneGeometry args={[0.26, 0.42, 4]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>

      <mesh ref={tail} position={[-1.05, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.5, 0.85, 4]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>

      <mesh position={[0.55, 0.28, 0.4]}>
        <sphereGeometry args={[0.1, 10, 8]} />
        <meshStandardMaterial color="#0e2530" />
      </mesh>
      <mesh position={[0.55, 0.28, -0.4]}>
        <sphereGeometry args={[0.1, 10, 8]} />
        <meshStandardMaterial color="#0e2530" />
      </mesh>
    </group>
  );
}
