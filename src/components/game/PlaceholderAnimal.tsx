/**
 * Purpose: Distinct procedural 3D animal silhouettes until real GLB assets exist.
 * Caller: PlayClient
 * Dependencies: @react-three/fiber, three, react, ../../lib/game/types
 * Main Exports: PlaceholderAnimal
 * Side Effects: creates/disposes canvas textures per mount.
 */

"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { AnimalSilhouette } from "@/lib/game/types";
import type { ScenePhase } from "./Scene";

interface PlaceholderAnimalProps {
  silhouette: AnimalSilhouette;
  color: string;
  position?: [number, number, number];
  phase: ScenePhase;
  observeStep: number;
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

function FishMesh({ color, active }: { color: string; active: boolean }) {
  const tail = useRef<THREE.Mesh>(null);
  const texture = useMemo(() => stripeTexture(color, "#ffffff"), [color]);

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (tail.current) {
      tail.current.rotation.y = Math.sin(t * (active ? 11 : 7)) * 0.55;
    }
  });

  return (
    <group>
      <mesh scale={[1.25, 0.95, 0.8]}>
        <sphereGeometry args={[0.72, 16, 12]} />
        <meshStandardMaterial map={texture} flatShading />
      </mesh>
      <mesh position={[0, 0.72, 0]} rotation={[0.2, 0, 0]}>
        <coneGeometry args={[0.25, 0.42, 4]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
      <mesh ref={tail} position={[-1.02, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.48, 0.8, 4]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
      <mesh position={[0.55, 0.25, 0.38]}>
        <sphereGeometry args={[0.09, 8, 8]} />
        <meshStandardMaterial color="#0e2530" />
      </mesh>
      <mesh position={[0.55, 0.25, -0.38]}>
        <sphereGeometry args={[0.09, 8, 8]} />
        <meshStandardMaterial color="#0e2530" />
      </mesh>
    </group>
  );
}

function TurtleMesh({ color, active }: { color: string; active: boolean }) {
  const flippers = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (flippers.current) {
      flippers.current.rotation.x = Math.sin(t * (active ? 6 : 3)) * 0.22;
    }
  });

  return (
    <group>
      <mesh scale={[1.2, 0.62, 1.0]}>
        <sphereGeometry args={[0.8, 14, 10]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
      <mesh position={[0, -0.15, 0]} scale={[1.26, 0.22, 1.06]}>
        <cylinderGeometry args={[0.75, 0.78, 0.5, 12]} />
        <meshStandardMaterial color="#f3dfae" flatShading />
      </mesh>
      <mesh position={[0.92, 0.08, 0]}>
        <sphereGeometry args={[0.28, 10, 8]} />
        <meshStandardMaterial color="#58b97c" flatShading />
      </mesh>
      <mesh position={[1.08, 0.16, 0.16]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial color="#0e2530" />
      </mesh>
      <mesh position={[1.08, 0.16, -0.16]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial color="#0e2530" />
      </mesh>
      <group ref={flippers}>
        <mesh position={[0.38, -0.18, 0.75]} rotation={[0.4, 0.4, 0]} scale={[0.55, 0.14, 0.28]}>
          <sphereGeometry args={[0.7, 8, 6]} />
          <meshStandardMaterial color="#58b97c" flatShading />
        </mesh>
        <mesh position={[0.38, -0.18, -0.75]} rotation={[-0.4, -0.4, 0]} scale={[0.55, 0.14, 0.28]}>
          <sphereGeometry args={[0.7, 8, 6]} />
          <meshStandardMaterial color="#58b97c" flatShading />
        </mesh>
        <mesh position={[-0.58, -0.18, 0.55]} rotation={[0.3, -0.3, 0]} scale={[0.4, 0.12, 0.22]}>
          <sphereGeometry args={[0.6, 8, 6]} />
          <meshStandardMaterial color="#58b97c" flatShading />
        </mesh>
        <mesh position={[-0.58, -0.18, -0.55]} rotation={[-0.3, 0.3, 0]} scale={[0.4, 0.12, 0.22]}>
          <sphereGeometry args={[0.6, 8, 6]} />
          <meshStandardMaterial color="#58b97c" flatShading />
        </mesh>
      </group>
    </group>
  );
}

const OCTOPUS_ARMS = Array.from({ length: 8 }, (_, idx) => (idx * Math.PI * 2) / 8);

function OctopusMesh({ color, active }: { color: string; active: boolean }) {
  const armsRef = useRef<THREE.Group>(null);
  const tint = active ? "#7a8589" : color;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (armsRef.current) {
      armsRef.current.rotation.y = Math.sin(t * 2.2) * 0.25;
      armsRef.current.scale.y = 1 + Math.sin(t * 4) * 0.08;
    }
  });

  return (
    <group>
      <mesh position={[0, 0.32, 0]} scale={[0.92, 1.15, 0.92]}>
        <sphereGeometry args={[0.62, 14, 10]} />
        <meshStandardMaterial color={tint} flatShading />
      </mesh>
      <mesh position={[0.32, 0.28, 0.44]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial color="#0e2530" />
      </mesh>
      <mesh position={[-0.32, 0.28, 0.44]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial color="#0e2530" />
      </mesh>
      <group ref={armsRef} position={[0, -0.18, 0]}>
        {OCTOPUS_ARMS.map((angle, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(angle) * 0.56, -0.25, Math.sin(angle) * 0.56]}
            rotation={[Math.sin(angle) * 0.55, 0, -Math.cos(angle) * 0.55]}
          >
            <cylinderGeometry args={[0.14, 0.06, 0.78, 6]} />
            <meshStandardMaterial color={tint} flatShading />
          </mesh>
        ))}
      </group>
    </group>
  );
}

const STAR_ARMS = Array.from({ length: 5 }, (_, idx) => (idx * Math.PI * 2) / 5);

function StarfishMesh({ color, active }: { color: string; active: boolean }) {
  const starRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (starRef.current) {
      starRef.current.rotation.z = active ? Math.sin(t * 2.5) * 0.35 : Math.sin(t * 0.9) * 0.08;
    }
  });

  return (
    <group ref={starRef} rotation={[-0.35, 0, 0]}>
      <mesh scale={[1, 1, 0.45]}>
        <sphereGeometry args={[0.42, 10, 8]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
      {STAR_ARMS.map((angle, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(angle) * 0.58, Math.sin(angle) * 0.58, 0]}
          rotation={[0, 0, angle - Math.PI / 2]}
          scale={[1, 1, 0.45]}
        >
          <coneGeometry args={[0.26, 0.9, 5]} />
          <meshStandardMaterial color={color} flatShading />
        </mesh>
      ))}
      <mesh position={[-0.14, 0.08, 0.18]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshStandardMaterial color="#0e2530" />
      </mesh>
      <mesh position={[0.14, 0.08, 0.18]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshStandardMaterial color="#0e2530" />
      </mesh>
    </group>
  );
}

function SharkMesh({ color, active }: { color: string; active: boolean }) {
  const tail = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (tail.current) {
      tail.current.rotation.y = Math.sin(t * (active ? 10 : 5)) * 0.45;
    }
  });

  return (
    <group>
      <mesh scale={[1.65, 0.72, 0.72]}>
        <sphereGeometry args={[0.68, 14, 10]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
      <mesh position={[-0.05, 0.65, 0]} rotation={[0, 0, 0.2]}>
        <coneGeometry args={[0.26, 0.65, 4]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
      <mesh position={[-0.09, 0.88, 0]} rotation={[0, 0, 0.2]}>
        <coneGeometry args={[0.12, 0.24, 4]} />
        <meshStandardMaterial color="#0e2530" flatShading />
      </mesh>
      <mesh position={[0.15, -0.22, 0.56]} rotation={[0.5, 0, 0.35]} scale={[0.5, 0.1, 0.28]}>
        <coneGeometry args={[0.45, 0.7, 4]} />
        <meshStandardMaterial color="#0e2530" flatShading />
      </mesh>
      <mesh position={[0.15, -0.22, -0.56]} rotation={[-0.5, 0, 0.35]} scale={[0.5, 0.1, 0.28]}>
        <coneGeometry args={[0.45, 0.7, 4]} />
        <meshStandardMaterial color="#0e2530" flatShading />
      </mesh>
      <group ref={tail} position={[-1.15, 0, 0]}>
        <mesh position={[-0.25, 0.2, 0]} rotation={[0, 0, -Math.PI / 2.4]}>
          <coneGeometry args={[0.28, 0.8, 4]} />
          <meshStandardMaterial color={color} flatShading />
        </mesh>
        <mesh position={[-0.52, 0.32, 0]} rotation={[0, 0, -Math.PI / 2.4]}>
          <coneGeometry args={[0.12, 0.28, 4]} />
          <meshStandardMaterial color="#0e2530" flatShading />
        </mesh>
      </group>
      <mesh position={[0.78, 0.14, 0.3]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshStandardMaterial color="#0e2530" />
      </mesh>
      <mesh position={[0.78, 0.14, -0.3]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshStandardMaterial color="#0e2530" />
      </mesh>
    </group>
  );
}

function SearchBubbles() {
  const bubbles = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (bubbles.current) {
      bubbles.current.position.y = 1.2 + ((t * 0.45) % 0.7);
    }
  });

  return (
    <group ref={bubbles} position={[0, 1.2, 0]}>
      <mesh position={[-0.18, 0, 0]}>
        <sphereGeometry args={[0.09, 8, 8]} />
        <meshStandardMaterial color="#f4fbf8" />
      </mesh>
      <mesh position={[0.16, 0.26, 0]}>
        <sphereGeometry args={[0.12, 8, 8]} />
        <meshStandardMaterial color="#f4fbf8" />
      </mesh>
      <mesh position={[0.02, 0.52, 0]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshStandardMaterial color="#f4fbf8" />
      </mesh>
    </group>
  );
}

export function PlaceholderAnimal({
  silhouette,
  color,
  position = [0, 1.1, 0],
  phase,
  observeStep,
  onSelect,
}: PlaceholderAnimalProps) {
  const group = useRef<THREE.Group>(null);
  const active = phase === "amati" && observeStep >= 1;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      const bob = active ? Math.sin(t * 2.8) * 0.18 : Math.sin(t * 1.6) * 0.12;
      group.current.position.set(position[0], position[1] + bob, position[2]);
      group.current.rotation.z = Math.sin(t * 0.9) * 0.05;
    }
  });

  return (
    <group ref={group} position={position} onClick={onSelect}>
      {phase === "explore" ? (
        <>
          <mesh>
            <sphereGeometry args={[1.35, 10, 8]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
          <SearchBubbles />
        </>
      ) : null}

      {silhouette === "fish" ||
      silhouette === "dolphin" ||
      silhouette === "seahorse" ||
      silhouette === "amphibian" ? (
        <FishMesh color={color} active={active} />
      ) : null}
      {silhouette === "turtle" || silhouette === "reptile" || silhouette === "mammal" ? (
        <TurtleMesh color={color} active={active} />
      ) : null}
      {silhouette === "octopus" ? <OctopusMesh color={color} active={active} /> : null}
      {silhouette === "starfish" || silhouette === "insect" ? (
        <StarfishMesh color={color} active={active} />
      ) : null}
      {silhouette === "shark" || silhouette === "manta" || silhouette === "bird" ? (
        <SharkMesh color={color} active={active} />
      ) : null}
    </group>
  );
}
