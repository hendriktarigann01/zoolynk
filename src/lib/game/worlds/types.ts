/**
 * Purpose: Declarative WorldConfig schema shared across all playable 3D regions.
 * Caller: worlds/*, Scene, WorldAtmosphere, WorldBackdrop, AmbientLife, ExplorerVehicle, WorldAnimal, WorldMap, WorldTransition, PlayClient.
 * Dependencies: ../world-math
 * Main Exports: WorldConfig, PropSpec, ZoneLabel, AmbientPodSpec
 * Side Effects: none.
 */

import type { HabitatSpot, Obstacle } from "../world-math";

export interface PropSpec {
  kind: string;
  pos: [number, number, number];
  size: number;
  rotY: number;
}

export interface ZoneLabel {
  name: string;
  x: number;
  z: number;
}

export interface AmbientPodSpec {
  modelUrl: string;
  cx: number;
  cz: number;
  y: number;
  rx: number;
  rz: number;
  speed: number;
  phase: number;
  baseSize: number;
  podCount: number;
  movement: "swim" | "fly";
}

export interface WorldConfig {
  id: string;
  name: string;
  greeting: string;
  transitionText: string;
  mapTitle: string;
  iconKind: "waves" | "trees" | "droplets";
  cardBgClass: string;
  mapWaterColor: string;
  mapRingColor: string;
  explorerModelUrl: string;
  explorerSize: number;
  explorerEffect: "bubbles" | "glow" | "wake";
  playerStart: [number, number, number];
  minY: number;
  maxY: number;
  worldRadius: number;
  softEdgeRadius: number;
  floorY: number;
  bgColor: string;
  fogColor: string;
  fogRange: [number, number];
  skyColors: [string, string, string];
  hemiLight: [string, string, number];
  sunColor: string;
  terrainColors: [string, string, string];
  terrainAmplitude: number;
  terrainMode?: "hills" | "river";
  groundTexture?: "caustics" | "forest" | "riverbank";
  surfaceLocked?: boolean;
  useCaustics: boolean;
  waterSurfaceY?: number;
  waterSurfaceColor?: string;
  waterSurfaceOpacity?: number;
  beamColor?: string;
  skySunPos?: [number, number, number];
  skySunColor?: string;
  cloudColor?: string;
  particleColor: string;
  zones: ZoneLabel[];
  habitats: Record<string, HabitatSpot>;
  propModels: Record<string, string>;
  propShapes: Record<string, { radius: number; height: number }>;
  landmarks: PropSpec[];
  rimProps: PropSpec[];
  boundaryProps: PropSpec[];
  staticObstacles: Obstacle[];
  ambientPods: AmbientPodSpec[];
  outerWhaleUrl?: string;
  jellyfishUrl?: string;
}
