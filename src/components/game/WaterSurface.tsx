/**
 * Purpose: Custom animated GLSL water surface with multi-wave ripples, Fresnel sky reflection, sun specular, and shoreline foam.
 * Caller: WorldAtmosphere
 * Dependencies: @react-three/fiber, three, react, ../../lib/game/model-tuning, ../../lib/game/worlds/types
 * Main Exports: WaterSurface
 * Side Effects: compiles and disposes custom GLSL ShaderMaterial.
 */

"use client";

import type { ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { SWIM_TIME_UNIFORM } from "@/lib/game/model-tuning";
import type { WorldConfig } from "@/lib/game/worlds/types";

interface WaterSurfaceProps {
  world: WorldConfig;
  onClick?: (event: ThreeEvent<MouseEvent>) => void;
}

const VERTEX_SHADER = `
varying vec3 vWorldPos;

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const FRAGMENT_SHADER = `
uniform float uTime;
uniform vec3 uDeepColor;
uniform vec3 uSkyColor;
uniform vec3 uSunColor;
uniform float uOpacity;
uniform float uIsRiver;

varying vec3 vWorldPos;

void main() {
  vec2 p = vWorldPos.xz;
  float w1 = sin(p.x * 0.45 + uTime * 1.45) * cos(p.y * 0.38 - uTime * 1.1);
  float w2 = sin((p.x + p.y) * 0.85 - uTime * 1.9) * 0.5;
  float w3 = cos(p.x * 1.6 - p.y * 1.3 + uTime * 2.3) * 0.25;

  float nx = cos(p.x * 0.45 + uTime * 1.45) * 0.08 + cos((p.x + p.y) * 0.85 - uTime * 1.9) * 0.05;
  float nz = -sin(p.y * 0.38 - uTime * 1.1) * 0.08 + sin(p.x * 1.6 - p.y * 1.3 + uTime * 2.3) * 0.04;
  vec3 normal = normalize(vec3(nx, 1.0, nz));

  vec3 viewDir = normalize(cameraPosition - vWorldPos);
  float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.0);

  vec3 sunDir = normalize(vec3(-0.38, 0.52, -0.76));
  vec3 halfVec = normalize(sunDir + viewDir);
  float ndh = max(dot(normal, halfVec), 0.0);
  float ndh4 = ndh * ndh * ndh * ndh;
  float spec = ndh4 * ndh4 * 0.65;

  float shimmer = clamp(0.5 + 0.5 * (w1 + w2 + w3) * 0.55, 0.0, 1.0);
  vec3 waterCol = mix(uDeepColor, uSkyColor, clamp(fresnel * 0.85 + shimmer * 0.14, 0.0, 0.88));
  waterCol += uSunColor * spec;

  float alpha = mix(uOpacity, min(0.88, uOpacity + 0.42), fresnel);

  if (uIsRiver > 0.5) {
    float centerX = sin(vWorldPos.z * 0.042) * 8.5 + cos(vWorldPos.z * 0.021) * 4.5;
    float halfWidth = 20.0 + sin(vWorldPos.z * 0.055 + 1.0) * 4.0;
    float bankDist = halfWidth - abs(vWorldPos.x - centerX);
    float foamBand = smoothstep(2.4, 0.0, abs(bankDist + 0.8));
    float foamWave = 0.55 + 0.45 * sin(vWorldPos.z * 0.9 - uTime * 2.4 + w1 * 2.0);
    float foam = foamBand * foamWave * 0.55;
    waterCol = mix(waterCol, vec3(0.95, 0.98, 0.96), foam);
    alpha = max(alpha, foam * 0.75);
  }

  gl_FragColor = vec4(waterCol, alpha);
}
`;

export function WaterSurface({ world, onClick }: WaterSurfaceProps) {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: SWIM_TIME_UNIFORM,
        uDeepColor: { value: new THREE.Color(world.waterSurfaceColor ?? "#2c7d72") },
        uSkyColor: { value: new THREE.Color(world.skyColors[1]) },
        uSunColor: { value: new THREE.Color(world.sunColor) },
        uOpacity: { value: world.waterSurfaceOpacity ?? 0.34 },
        uIsRiver: { value: world.terrainMode === "river" ? 1 : 0 },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: world.terrainMode === "river" ? THREE.FrontSide : THREE.BackSide,
    });
  }, [world.waterSurfaceColor, world.skyColors, world.sunColor, world.waterSurfaceOpacity, world.terrainMode]);

  useEffect(() => {
    return () => material.dispose();
  }, [material]);

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, world.waterSurfaceY ?? 1.65, -10]}
      material={material}
      onClick={onClick}
    >
      <planeGeometry args={[640, 640]} />
    </mesh>
  );
}
