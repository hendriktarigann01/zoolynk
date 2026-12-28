/**
 * Purpose: Biome atmosphere — contoured 3D terrain, gradient sky dome, optional water/caustics, sunbeams, and particles.
 * Caller: WorldBackdrop
 * Dependencies: @react-three/fiber, three, react, ../../lib/game/world-math, ../../lib/game/worlds/types
 * Main Exports: WorldAtmosphere
 * Side Effects: creates/disposes procedural terrain, sky dome, caustic texture, and particle buffer.
 */

"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { clampToRadius, sampleTerrainHeight, seeded } from "@/lib/game/world-math";
import { getQualityProfile } from "@/lib/game/quality";
import type { WorldConfig } from "@/lib/game/worlds/types";
import { GrassField } from "./GrassField";
import { WaterSurface } from "./WaterSurface";

interface WorldAtmosphereProps {
  world: WorldConfig;
  onTapFloor?: (x: number, z: number) => void;
}

const SUNBEAMS = [
  { x: -24, z: -22, r: 4.5, tilt: 0.16 },
  { x: 0, z: 4, r: 5.5, tilt: 0.14 },
  { x: 26, z: -8, r: 4.8, tilt: 0.18 },
  { x: 18, z: -34, r: 5.2, tilt: 0.15 },
  { x: -16, z: -42, r: 5.8, tilt: 0.17 },
  { x: 34, z: -38, r: 4.4, tilt: 0.14 },
  { x: -6, z: -56, r: 6.0, tilt: 0.16 },
];

function buildCausticTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "rgba(182, 245, 252, 0.34)";
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 26; i += 1) {
    const cx = ((i * 59) % 244) + 6;
    const cy = ((i * 89) % 244) + 6;
    const r = 14 + (i % 5) * 7;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.quadraticCurveTo(cx, cy - r * 0.85, cx + r, cy);
    ctx.quadraticCurveTo(cx, cy + r * 0.85, cx - r, cy);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(42, 42);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function buildForestFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#9cb36b";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 950; i += 1) {
    const x = seeded(i * 13 + 1) * 512;
    const y = seeded(i * 17 + 3) * 512;
    const r = 7 + seeded(i * 19 + 5) * 24;
    const pick = i % 4;
    ctx.fillStyle =
      pick === 0
        ? "rgba(106, 153, 66, 0.38)"
        : pick === 1
          ? "rgba(179, 201, 110, 0.34)"
          : pick === 2
            ? "rgba(156, 120, 73, 0.24)"
            : "rgba(88, 138, 56, 0.30)";
    for (const ox of [-512, 0, 512]) {
      for (const oy of [-512, 0, 512]) {
        ctx.beginPath();
        ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  for (let i = 0; i < 1500; i += 1) {
    const x = seeded(i * 23 + 7) * 512;
    const y = seeded(i * 29 + 11) * 512;
    ctx.fillStyle = i % 3 === 0 ? "rgba(192, 166, 102, 0.34)" : "rgba(74, 120, 44, 0.38)";
    ctx.fillRect(x, y, 2.5, 2.5);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(34, 34);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function buildRiverbankTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#b0a27e";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 650; i += 1) {
    const x = seeded(i * 31 + 2) * 512;
    const y = seeded(i * 37 + 4) * 512;
    const r = 8 + seeded(i * 41 + 6) * 20;
    ctx.fillStyle = i % 2 === 0 ? "rgba(76, 114, 52, 0.2)" : "rgba(118, 94, 62, 0.18)";
    for (const ox of [-512, 0, 512]) {
      for (const oy of [-512, 0, 512]) {
        ctx.beginPath();
        ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(36, 36);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function buildTerrainBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 700; i += 1) {
    const x = seeded(i * 43 + 3) * 256;
    const y = seeded(i * 47 + 9) * 256;
    const r = 2 + seeded(i * 53 + 11) * 7;
    const v = i % 2 === 0 ? 175 : 90;
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(36, 36);
  return tex;
}

function buildTerrainGeometry(world: WorldConfig, segments: number): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(360, 360, segments, segments);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const valley = new THREE.Color(world.terrainColors[0]);
  const crest = new THREE.Color(world.terrainColors[1]);
  const edge = new THREE.Color(world.terrainColors[2]);
  const mud = new THREE.Color("#735b3f");
  const bankGrass = new THREE.Color("#4f7533");
  const temp = new THREE.Color();

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const h = sampleTerrainHeight(x, z, world);
    pos.setY(i, h);

    if (world.terrainMode === "river") {
      const waterY = world.waterSurfaceY ?? 1.65;
      if (h < waterY - 0.15) {
        temp.copy(valley).lerp(mud, Math.max(0, Math.min(1, (h - world.floorY) / 2.2)));
      } else if (h < waterY + 0.45) {
        temp.copy(mud).lerp(bankGrass, Math.max(0, Math.min(1, (h - (waterY - 0.15)) / 0.6)));
      } else {
        temp.copy(bankGrass).lerp(edge, Math.max(0, Math.min(1, (h - (waterY + 0.45)) / 1.8)));
      }
    } else {
      const distFromCenter = Math.hypot(x, z);
      const rel = h - (world.floorY - 0.05);
      const crestMix = Math.max(
        0,
        Math.min(1, (rel + 0.6 * world.terrainAmplitude) / Math.max(1.3 * world.terrainAmplitude, 0.1)),
      );
      temp.copy(valley).lerp(crest, crestMix);
      const edgeMix = Math.max(0, Math.min(1, (distFromCenter - (world.worldRadius - 14)) / 55));
      temp.lerp(edge, edgeMix);
    }

    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function buildSkyDomeGeometry(skyColors: [string, string, string]): THREE.SphereGeometry {
  const geo = new THREE.SphereGeometry(156, 24, 16);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const bottom = new THREE.Color(skyColors[0]);
  const mid = new THREE.Color(skyColors[1]);
  const top = new THREE.Color(skyColors[2]);
  const temp = new THREE.Color();

  for (let i = 0; i < pos.count; i += 1) {
    const y = pos.getY(i);
    const t = Math.max(0, Math.min(1, (y + 35) / 145));
    if (t < 0.45) {
      temp.copy(bottom).lerp(mid, t / 0.45);
    } else {
      temp.copy(mid).lerp(top, (t - 0.45) / 0.55);
    }
    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geo;
}

const CLOUDS = Array.from({ length: 20 }, (_, idx) => {
  const angle = (idx / 20) * Math.PI * 2 + seeded(idx * 11 + 3) * 0.3;
  const dist = 46 + seeded(idx * 19 + 7) * 68;
  return {
    x: Math.cos(angle) * dist,
    y: 18 + seeded(idx * 23 + 5) * 11,
    z: Math.sin(angle) * dist - 10,
    scale: 1.5 + seeded(idx * 29 + 2) * 1.6,
  };
});

const CLOUD_PUFFS = [
  { x: 0, y: 0, z: 0, r: 2.6 },
  { x: -2.1, y: -0.35, z: 0.3, r: 1.9 },
  { x: 2.2, y: -0.3, z: -0.2, r: 2.0 },
  { x: 0.5, y: 0.7, z: 0.4, r: 1.8 },
];

function InstancedClouds({ color }: { color: string }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = CLOUDS.length * CLOUD_PUFFS.length;
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 10, 8);
    const pos = g.attributes.position;
    const cols = new Float32Array(pos.count * 3);
    const topCol = new THREE.Color("#ffffff");
    const botCol = new THREE.Color(color).lerp(new THREE.Color("#9ab6d9"), 0.35);
    const tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i += 1) {
      const t = Math.max(0, Math.min(1, (pos.getY(i) + 1) * 0.5));
      tmp.copy(botCol).lerp(topCol, t);
      cols[i * 3] = tmp.r;
      cols[i * 3 + 1] = tmp.g;
      cols[i * 3 + 2] = tmp.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(cols, 3));
    return g;
  }, [color]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (const cloud of CLOUDS) {
      for (const puff of CLOUD_PUFFS) {
        dummy.position.set(
          cloud.x + puff.x * cloud.scale,
          cloud.y + puff.y * cloud.scale,
          cloud.z + puff.z * cloud.scale,
        );
        dummy.scale.setScalar(puff.r * cloud.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx++, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    return () => geo.dispose();
  }, [geo]);

  return (
    <instancedMesh ref={meshRef} args={[geo, undefined, count]} frustumCulled={false}>
      <meshBasicMaterial vertexColors transparent opacity={0.86} fog={false} />
    </instancedMesh>
  );
}

export function WorldAtmosphere({ world, onTapFloor }: WorldAtmosphereProps) {
  const beamsRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const floorMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const quality = useMemo(() => getQualityProfile(), []);

  const groundMode = world.groundTexture ?? (world.useCaustics ? "caustics" : "forest");
  const groundTex = useMemo(() => {
    if (groundMode === "caustics") return buildCausticTexture();
    if (groundMode === "riverbank") return buildRiverbankTexture();
    return buildForestFloorTexture();
  }, [groundMode]);
  const bumpTex = useMemo(() => buildTerrainBumpTexture(), []);

  const terrainGeo = useMemo(
    () => buildTerrainGeometry(world, quality.terrainSegments),
    [world, quality.terrainSegments],
  );
  const skyDomeGeo = useMemo(() => buildSkyDomeGeometry(world.skyColors), [world.skyColors]);

  const particleGeo = useMemo(() => {
    const count = quality.particleCount;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const angle = ((i * 137.5) % 360) * (Math.PI / 180);
      const radius = 4 + ((i * 29) % 68);
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = 0.2 + ((i * 17) % 120) / 10;
      positions[i * 3 + 2] = Math.sin(angle) * radius - 16;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [quality.particleCount]);

  useEffect(() => {
    return () => {
      groundTex?.dispose();
      bumpTex.dispose();
      terrainGeo.dispose();
      skyDomeGeo.dispose();
      particleGeo.dispose();
    };
  }, [groundTex, bumpTex, terrainGeo, skyDomeGeo, particleGeo]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const map = floorMatRef.current?.map;
    if (map && groundMode === "caustics") {
      map.offset.set((t * 0.015) % 1, (t * 0.01) % 1);
    }
    if (beamsRef.current) {
      beamsRef.current.rotation.z = Math.sin(t * 0.25) * 0.03;
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.008;
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.y += delta * 0.012;
    }
  });

  function handleFloorClick(event: ThreeEvent<MouseEvent>) {
    if (!onTapFloor) return;
    event.stopPropagation();
    const clamped = clampToRadius(event.point.x, event.point.z, world.worldRadius);
    onTapFloor(clamped.x, clamped.z);
  }

  return (
    <group>
      <mesh geometry={skyDomeGeo}>
        <meshBasicMaterial vertexColors side={THREE.BackSide} fog={false} />
      </mesh>

      <mesh geometry={terrainGeo} receiveShadow onClick={handleFloorClick}>
        <meshStandardMaterial
          ref={floorMatRef}
          map={groundTex}
          bumpMap={bumpTex}
          bumpScale={0.32}
          vertexColors
          roughness={0.92}
        />
      </mesh>

      {world.id !== "terumbu-karang" ? (
        <GrassField world={world} count={quality.grassCount} />
      ) : null}

      {world.skySunPos ? (
        <group>
          <group position={world.skySunPos}>
            <mesh>
              <sphereGeometry args={[7.5, 24, 16]} />
              <meshBasicMaterial color={world.skySunColor ?? "#fff4c4"} fog={false} />
            </mesh>
            <mesh>
              <sphereGeometry args={[12.5, 24, 16]} />
              <meshBasicMaterial
                color={world.skySunColor ?? "#fff4c4"}
                transparent
                opacity={0.28}
                depthWrite={false}
                fog={false}
              />
            </mesh>
            <mesh>
              <sphereGeometry args={[19, 24, 16]} />
              <meshBasicMaterial
                color={world.skySunColor ?? "#fff4c4"}
                transparent
                opacity={0.1}
                depthWrite={false}
                fog={false}
              />
            </mesh>
          </group>

          <group ref={cloudsRef}>
            <InstancedClouds color={world.cloudColor ?? "#ffffff"} />
          </group>
        </group>
      ) : null}

      {world.waterSurfaceY !== undefined ? (
        <WaterSurface world={world} onClick={handleFloorClick} />
      ) : null}

      {world.beamColor ? (
        <group ref={beamsRef}>
          {SUNBEAMS.map((beam, idx) => (
            <mesh key={idx} position={[beam.x, 9, beam.z]} rotation={[0, 0, beam.tilt]}>
              <cylinderGeometry args={[beam.r * 0.45, beam.r, 22, 12, 1, true]} />
              <meshBasicMaterial
                color={world.beamColor}
                transparent
                opacity={0.075}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          ))}
        </group>
      ) : null}

      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial color={world.particleColor} size={0.2} transparent opacity={0.6} />
      </points>
    </group>
  );
}
