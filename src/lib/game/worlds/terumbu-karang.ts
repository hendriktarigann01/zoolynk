/**
 * Purpose: Terumbu Karang 3D world configuration (20 hero habitats, coral landmarks, reef fish pods, whales, jellyfish).
 * Caller: worlds/index, reef-world, reef-props
 * Dependencies: ../world-math, ./types
 * Main Exports: TERUMBU_WORLD, TERUMBU_PROPS_SHAPE
 * Side Effects: none.
 */

import { seeded, type HabitatSpot, type Obstacle } from "../world-math";
import type { AmbientPodSpec, PropSpec, WorldConfig } from "./types";

const WORLD_RADIUS = 72;
const FLOOR_Y = -1.2;

const HABITATS: Record<string, HabitatSpot> = {
  "ikan-badut": {
    zoneName: "Laguna Anemon",
    home: [0.0, 1.5, 7.0],
    roamCenter: [0.0, 1.5, -12.0],
    rx: 24,
    rz: 19,
    speed: 0.16,
    phaseOffset: Math.PI / 2,
  },
  "botana-biru": {
    zoneName: "Laguna Anemon",
    home: [-22.0, 2.2, 22.0],
    roamCenter: [-22.0, 2.2, 22.0],
    rx: 15,
    rz: 13,
    speed: 0.18,
    phaseOffset: 0.4,
  },
  "bintang-laut": {
    zoneName: "Taman Koral",
    home: [32.0, 0.55, 16.0],
    roamCenter: [32.0, 0.55, 16.0],
    rx: 4.2,
    rz: 4.2,
    speed: 0.08,
    phaseOffset: 0,
  },
  "ikan-lepu": {
    zoneName: "Taman Koral",
    home: [46.0, 2.3, -6.0],
    roamCenter: [44.0, 2.3, -6.0],
    rx: 15,
    rz: 16,
    speed: 0.15,
    phaseOffset: 1.7,
  },
  "kuda-laut": {
    zoneName: "Padang Lamun",
    home: [28.0, 1.6, -34.0],
    roamCenter: [28.0, 1.6, -34.0],
    rx: 12,
    rz: 12,
    speed: 0.14,
    phaseOffset: 2.5,
  },
  "penyu-hijau": {
    zoneName: "Padang Lamun",
    home: [20.0, 3.2, 40.0],
    roamCenter: [18.0, 3.2, 38.0],
    rx: 22,
    rz: 15,
    speed: 0.15,
    phaseOffset: 0.9,
  },
  gurita: {
    zoneName: "Gua Karang",
    home: [-42.0, 1.1, -12.0],
    roamCenter: [-42.0, 1.1, -12.0],
    rx: 12,
    rz: 14,
    speed: 0.13,
    phaseOffset: 3.6,
  },
  "pari-manta": {
    zoneName: "Tepi Laut Dalam",
    home: [-36.0, 4.6, -38.0],
    roamCenter: [-34.0, 4.6, -36.0],
    rx: 20,
    rz: 18,
    speed: 0.17,
    phaseOffset: 4.2,
  },
  "lumba-lumba": {
    zoneName: "Tepi Laut Dalam",
    home: [-44.0, 5.2, 16.0],
    roamCenter: [-42.0, 5.2, 14.0],
    rx: 18,
    rz: 22,
    speed: 0.21,
    phaseOffset: 5.1,
  },
  "hiu-karang-sirip-hitam": {
    zoneName: "Tepi Laut Dalam",
    home: [4.0, 3.6, -52.0],
    roamCenter: [4.0, 3.6, -48.0],
    rx: 26,
    rz: 14,
    speed: 0.2,
    phaseOffset: 2.1,
  },
  "hiu-paus": {
    zoneName: "Tepi Laut Dalam",
    home: [24.0, 7.6, -46.0],
    roamCenter: [22.0, 7.6, -42.0],
    rx: 22,
    rz: 16,
    speed: 0.13,
    phaseOffset: 1.1,
  },
  "ikan-napoleon": {
    zoneName: "Gua Karang",
    home: [-26.0, 2.6, -24.0],
    roamCenter: [-26.0, 2.6, -24.0],
    rx: 14,
    rz: 12,
    speed: 0.14,
    phaseOffset: 2.7,
  },
  "ikan-mandarin": {
    zoneName: "Laguna Anemon",
    home: [-12.0, 1.3, 14.0],
    roamCenter: [-12.0, 1.3, 14.0],
    rx: 9,
    rz: 8,
    speed: 0.15,
    phaseOffset: 0.8,
  },
  "ikan-buntal-kotak": {
    zoneName: "Taman Koral",
    home: [18.0, 2.0, 14.0],
    roamCenter: [18.0, 2.0, 14.0],
    rx: 10,
    rz: 9,
    speed: 0.15,
    phaseOffset: 3.1,
  },
  "ikan-buntal-landak": {
    zoneName: "Gua Karang",
    home: [-36.0, 2.2, 2.0],
    roamCenter: [-34.0, 2.2, 2.0],
    rx: 12,
    rz: 12,
    speed: 0.14,
    phaseOffset: 4.5,
  },
  "ikan-mola-mola": {
    zoneName: "Tepi Laut Dalam",
    home: [-14.0, 5.8, -50.0],
    roamCenter: [-14.0, 5.8, -46.0],
    rx: 18,
    rz: 14,
    speed: 0.12,
    phaseOffset: 5.4,
  },
  "ikan-layaran": {
    zoneName: "Tepi Laut Dalam",
    home: [44.0, 5.4, -22.0],
    roamCenter: [40.0, 5.4, -20.0],
    rx: 18,
    rz: 16,
    speed: 0.22,
    phaseOffset: 0.6,
  },
  "ikan-platak": {
    zoneName: "Taman Koral",
    home: [34.0, 3.0, 28.0],
    roamCenter: [32.0, 3.0, 26.0],
    rx: 14,
    rz: 12,
    speed: 0.16,
    phaseOffset: 2.2,
  },
  "ikan-barakuda": {
    zoneName: "Padang Lamun",
    home: [42.0, 4.2, -36.0],
    roamCenter: [38.0, 4.2, -34.0],
    rx: 16,
    rz: 14,
    speed: 0.2,
    phaseOffset: 3.9,
  },
  "ubur-ubur-kristal": {
    zoneName: "Padang Lamun",
    home: [-18.0, 5.2, 42.0],
    roamCenter: [-18.0, 5.2, 38.0],
    rx: 14,
    rz: 12,
    speed: 0.1,
    phaseOffset: 1.5,
  },
};

const LANDMARKS: PropSpec[] = [
  { kind: "anemone", pos: [-1.8, FLOOR_Y, 6.2], size: 2.6, rotY: 0.2 },
  { kind: "anemone", pos: [2.1, FLOOR_Y, 5.4], size: 2.4, rotY: 1.5 },
  { kind: "anemone", pos: [0.4, FLOOR_Y, 8.6], size: 2.0, rotY: 2.8 },
  { kind: "anemone", pos: [-14.2, FLOOR_Y, 2.5], size: 2.5, rotY: 0.9 },
  { kind: "coral1", pos: [-5.5, FLOOR_Y, 9.0], size: 2.8, rotY: 0.4 },
  { kind: "coral2", pos: [5.8, FLOOR_Y, 10.5], size: 3.1, rotY: 1.1 },
  { kind: "coral1", pos: [-17.5, FLOOR_Y, 4.8], size: 3.2, rotY: 2.1 },
  { kind: "coral2", pos: [-12.0, FLOOR_Y, -0.5], size: 2.9, rotY: 0.6 },
  { kind: "rock1", pos: [-8.5, FLOOR_Y, 2.0], size: 3.8, rotY: 0.8 },
  { kind: "rock2", pos: [9.0, FLOOR_Y, 4.2], size: 4.0, rotY: 2.4 },
  { kind: "coral2", pos: [20.0, FLOOR_Y, 9.5], size: 3.8, rotY: 0.3 },
  { kind: "coral1", pos: [24.5, FLOOR_Y, 5.5], size: 3.6, rotY: 1.7 },
  { kind: "clam", pos: [21.5, FLOOR_Y, 11.2], size: 2.2, rotY: -0.4 },
  { kind: "clam", pos: [27.0, FLOOR_Y, 3.0], size: 2.5, rotY: 0.7 },
  { kind: "coral2", pos: [35.0, FLOOR_Y, -8.5], size: 4.2, rotY: 2.2 },
  { kind: "coral1", pos: [41.0, FLOOR_Y, -12.5], size: 3.9, rotY: 0.9 },
  { kind: "rock1", pos: [30.0, FLOOR_Y, -3.5], size: 4.6, rotY: 1.2 },
  { kind: "rock2", pos: [43.0, FLOOR_Y, -6.0], size: 5.2, rotY: 2.8 },
  { kind: "coral1", pos: [33.5, FLOOR_Y, 12.0], size: 3.4, rotY: 1.4 },
  { kind: "seaweed", pos: [16.5, FLOOR_Y, -22.0], size: 3.6, rotY: 0.3 },
  { kind: "seaweed", pos: [20.5, FLOOR_Y, -25.5], size: 4.1, rotY: 1.6 },
  { kind: "seaweed", pos: [15.0, FLOOR_Y, -27.0], size: 3.2, rotY: 2.5 },
  { kind: "seaweed", pos: [24.0, FLOOR_Y, -21.0], size: 3.8, rotY: 0.8 },
  { kind: "seaweed", pos: [32.0, FLOOR_Y, -34.0], size: 4.2, rotY: 1.1 },
  { kind: "seaweed", pos: [39.0, FLOOR_Y, -41.0], size: 4.5, rotY: 2.2 },
  { kind: "seaweed", pos: [28.0, FLOOR_Y, -40.0], size: 3.7, rotY: 0.4 },
  { kind: "clam", pos: [26.0, FLOOR_Y, -29.0], size: 2.1, rotY: 1.9 },
  { kind: "rock1", pos: [42.0, FLOOR_Y, -32.0], size: 4.5, rotY: 0.5 },
  { kind: "rock1", pos: [-31.0, FLOOR_Y, -14.0], size: 7.2, rotY: 0.2 },
  { kind: "rock2", pos: [-24.5, FLOOR_Y, -18.5], size: 6.5, rotY: 1.8 },
  { kind: "rock1", pos: [-33.0, FLOOR_Y, -21.0], size: 6.8, rotY: 2.6 },
  { kind: "coral1", pos: [-25.0, FLOOR_Y, -12.0], size: 3.2, rotY: 0.7 },
  { kind: "coral2", pos: [-35.5, FLOOR_Y, -10.5], size: 3.5, rotY: 2.1 },
  { kind: "clam", pos: [-26.5, FLOOR_Y, -14.0], size: 2.0, rotY: 0.5 },
  { kind: "rock2", pos: [-22.0, FLOOR_Y, -4.0], size: 4.8, rotY: 1.3 },
  { kind: "rock2", pos: [-18.0, FLOOR_Y, -52.0], size: 7.5, rotY: 0.6 },
  { kind: "rock1", pos: [4.0, FLOOR_Y, -62.0], size: 8.2, rotY: 1.9 },
  { kind: "rock2", pos: [22.0, FLOOR_Y, -54.0], size: 7.0, rotY: 2.9 },
  { kind: "coral1", pos: [-10.0, FLOOR_Y, -46.0], size: 4.0, rotY: 0.4 },
  { kind: "coral2", pos: [14.0, FLOOR_Y, -50.0], size: 4.4, rotY: 1.5 },
  { kind: "seaweed", pos: [-26.0, FLOOR_Y, -44.0], size: 4.2, rotY: 2.0 },
  { kind: "anemone", pos: [-6.0, FLOOR_Y, -38.0], size: 2.8, rotY: 1.1 },
  { kind: "rock1", pos: [0, FLOOR_Y, 34.0], size: 5.5, rotY: 0.5 },
  { kind: "rock2", pos: [-24, FLOOR_Y, 26.0], size: 6.2, rotY: 1.2 },
  { kind: "rock1", pos: [28, FLOOR_Y, 24.0], size: 5.8, rotY: 2.3 },
  { kind: "rock2", pos: [-48, FLOOR_Y, 10.0], size: 7.4, rotY: 0.8 },
  { kind: "rock1", pos: [52, FLOOR_Y, 6.0], size: 7.0, rotY: 1.9 },
  { kind: "rock2", pos: [-50, FLOOR_Y, -30.0], size: 7.6, rotY: 2.7 },
  { kind: "rock1", pos: [50, FLOOR_Y, -32.0], size: 7.4, rotY: 0.4 },
  { kind: "coral1", pos: [-12, FLOOR_Y, 20.0], size: 3.1, rotY: 1.0 },
  { kind: "coral2", pos: [14, FLOOR_Y, 18.0], size: 3.2, rotY: 2.2 },
];

export const TERUMBU_PROPS_SHAPE: Record<string, { radius: number; height: number }> = {
  rock1: { radius: 0.42, height: 0.65 },
  rock2: { radius: 0.42, height: 0.65 },
  coral1: { radius: 0.32, height: 1.0 },
  coral2: { radius: 0.32, height: 1.0 },
  anemone: { radius: 0.28, height: 0.7 },
  seaweed: { radius: 0.15, height: 1.0 },
  clam: { radius: 0.32, height: 0.5 },
};

const RIM_KINDS = ["rock1", "rock2", "coral1", "coral2", "seaweed"];

function buildRing(
  count: number,
  radiusMin: number,
  radiusMax: number,
  sizeMin: number,
  sizeMax: number,
  seedBase: number,
): PropSpec[] {
  return Array.from({ length: count }, (_, idx) => {
    const angle = (idx / count) * Math.PI * 2 + seeded(seedBase + idx) * 0.18;
    const radius = radiusMin + seeded(seedBase + idx * 3) * (radiusMax - radiusMin);
    const kind = RIM_KINDS[Math.floor(seeded(seedBase + idx * 5) * RIM_KINDS.length)];
    return {
      kind,
      pos: [Math.cos(angle) * radius, FLOOR_Y, Math.sin(angle) * radius],
      size: sizeMin + seeded(seedBase + idx * 7) * (sizeMax - sizeMin),
      rotY: seeded(seedBase + idx * 11) * Math.PI * 2,
    };
  });
}

const RIM_PROPS = buildRing(26, 66, 71, 5.5, 8.5, 100);
const BOUNDARY_PROPS = [
  ...buildRing(30, 76, 92, 6, 10, 400),
  ...buildRing(26, 98, 118, 7, 12, 700),
];

function obstacleFor(spec: PropSpec): Obstacle {
  const shape = TERUMBU_PROPS_SHAPE[spec.kind] ?? { radius: 0.35, height: 0.8 };
  return {
    x: spec.pos[0],
    z: spec.pos[2],
    r: spec.size * shape.radius,
    yMin: FLOOR_Y,
    yMax: FLOOR_Y + spec.size * shape.height,
  };
}

const SCHOOL_URLS = [
  "/assets/terumbu-karang/school-butterfly.glb",
  "/assets/terumbu-karang/school-tang.glb",
  "/assets/terumbu-karang/school-moorish.glb",
  "/assets/terumbu-karang/school-angel.glb",
  "/assets/terumbu-karang/school-snapper.glb",
  "/assets/terumbu-karang/school-trigger.glb",
  "/assets/terumbu-karang/botana-biru.glb",
];

function buildReefPods(
  count: number,
  rMin: number,
  rMax: number,
  orbitMin: number,
  orbitMax: number,
  yMin: number,
  yMax: number,
  seedBase: number,
): AmbientPodSpec[] {
  return Array.from({ length: count }, (_, idx) => {
    const angle = (idx / count) * Math.PI * 2 + seeded(seedBase + idx) * 0.3;
    const dist = rMin + seeded(seedBase + idx * 3) * (rMax - rMin);
    const orbit = orbitMin + seeded(seedBase + idx * 5) * (orbitMax - orbitMin);
    return {
      modelUrl: SCHOOL_URLS[(idx + seedBase) % SCHOOL_URLS.length],
      cx: Math.cos(angle) * dist,
      cz: Math.sin(angle) * dist,
      y: yMin + seeded(seedBase + idx * 7) * (yMax - yMin),
      rx: orbit,
      rz: orbit * (0.78 + seeded(seedBase + idx * 11) * 0.35),
      speed: 2.2 + seeded(seedBase + idx * 13) * 1.6,
      phase: seeded(seedBase + idx * 17) * Math.PI * 2,
      baseSize: 0.85,
      podCount: 6,
      movement: "swim",
    };
  });
}

export const TERUMBU_WORLD: WorldConfig = {
  id: "terumbu-karang",
  name: "Terumbu Karang",
  greeting: "Ayo jelajahi terumbu karang!",
  transitionText: "Menyelam ke Terumbu Karang...",
  mapTitle: "Peta Terumbu",
  iconKind: "waves",
  cardBgClass: "bg-sea",
  mapWaterColor: "#0b4f6c",
  mapRingColor: "#4fd4e6",
  explorerModelUrl: "/assets/terumbu-karang/submarine.glb",
  explorerSize: 2.6,
  explorerEffect: "bubbles",
  playerStart: [0, 1.5, 14],
  minY: 0.5,
  maxY: 12,
  worldRadius: WORLD_RADIUS,
  softEdgeRadius: 64,
  floorY: FLOOR_Y,
  bgColor: "#0b4d63",
  fogColor: "#0b4d63",
  fogRange: [22, 96],
  skyColors: ["#062838", "#0d5b73", "#27a5ba"],
  hemiLight: ["#7ae6f5", "#134352", 1.25],
  sunColor: "#fff5db",
  terrainColors: ["#8fa996", "#d4ba84", "#215362"],
  terrainAmplitude: 1,
  useCaustics: true,
  waterSurfaceY: 18,
  waterSurfaceColor: "#6fe4f2",
  waterSurfaceOpacity: 0.16,
  beamColor: "#bdf4fb",
  particleColor: "#dff9fc",
  zones: [
    { name: "Laguna Anemon", x: 0, z: 12 },
    { name: "Taman Koral", x: 38, z: 6 },
    { name: "Padang Lamun", x: 24, z: 36 },
    { name: "Gua Karang", x: -40, z: -12 },
    { name: "Tepi Laut Dalam", x: 0, z: -48 },
  ],
  habitats: HABITATS,
  propModels: {
    anemone: "/assets/terumbu-karang/prop-anemone.glb",
    coral1: "/assets/terumbu-karang/prop-coral-1.glb",
    coral2: "/assets/terumbu-karang/prop-coral-2.glb",
    seaweed: "/assets/terumbu-karang/prop-seaweed.glb",
    clam: "/assets/terumbu-karang/prop-clam.glb",
    rock1: "/assets/terumbu-karang/prop-rock-1.glb",
    rock2: "/assets/terumbu-karang/prop-rock-2.glb",
  },
  propShapes: TERUMBU_PROPS_SHAPE,
  landmarks: LANDMARKS,
  rimProps: RIM_PROPS,
  boundaryProps: BOUNDARY_PROPS,
  staticObstacles: [...LANDMARKS, ...RIM_PROPS].map(obstacleFor),
  ambientPods: [
    ...buildReefPods(12, 10, 26, 9, 14, 1.3, 4.8, 10),
    ...buildReefPods(14, 32, 56, 12, 19, 1.5, 6.8, 110),
    ...buildReefPods(10, 64, 92, 16, 24, 2.0, 8.8, 210),
  ],
  outerWhaleUrl: "/assets/terumbu-karang/ambient-whale.glb",
  jellyfishUrl: "/assets/terumbu-karang/ambient-jellyfish.glb",
};
