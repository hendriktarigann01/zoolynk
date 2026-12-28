/**
 * Purpose: Hutan Tropis Indonesia 3D world configuration (20 hero habitats, dense rainforest flora, butterflies & canopy birds).
 * Caller: worlds/index
 * Dependencies: ../world-math, ./types
 * Main Exports: HUTAN_WORLD
 * Side Effects: none.
 */

import { seeded, type HabitatSpot, type Obstacle } from "../world-math";
import type { AmbientPodSpec, PropSpec, WorldConfig } from "./types";

const WORLD_RADIUS = 68;
const FLOOR_Y = 0;

const PROP_SHAPES: Record<string, { radius: number; height: number }> = {
  tree1: { radius: 2.2, height: 11.5 },
  tree2: { radius: 2.0, height: 10.5 },
  palm: { radius: 1.5, height: 9.0 },
  bamboo: { radius: 1.3, height: 8.5 },
  bush: { radius: 1.2, height: 1.6 },
  grass: { radius: 0.4, height: 0.8 },
  log: { radius: 1.6, height: 1.4 },
  mushroom: { radius: 0.9, height: 1.2 },
  rock: { radius: 1.9, height: 2.4 },
};

const HABITATS: Record<string, HabitatSpot> = {
  "harimau-sumatra": {
    zoneName: "Lembah Harimau",
    home: [-4, 0, 5],
    roamCenter: [-4, 0, -2],
    rx: 13,
    rz: 11,
    speed: 0.14,
    phaseOffset: Math.PI / 2,
    movement: "ground",
  },
  "rusa-timor": {
    zoneName: "Lembah Harimau",
    home: [-18, 0, 18],
    roamCenter: [-18, 0, 16],
    rx: 14,
    rz: 12,
    speed: 0.18,
    phaseOffset: 0.6,
    movement: "ground",
  },
  "babi-hutan": {
    zoneName: "Lembah Harimau",
    home: [18, 0, 18],
    roamCenter: [18, 0, 16],
    rx: 10,
    rz: 9,
    speed: 0.16,
    phaseOffset: 1.4,
    movement: "ground",
  },
  "kera-hutan": {
    zoneName: "Lembah Harimau",
    home: [-12, 0, -14],
    roamCenter: [-12, 0, -14],
    rx: 9,
    rz: 8,
    speed: 0.19,
    phaseOffset: 2.1,
    movement: "ground",
  },
  "gajah-sumatra": {
    zoneName: "Rimba Raksasa",
    home: [34, 0, 12],
    roamCenter: [34, 0, 10],
    rx: 15,
    rz: 14,
    speed: 0.11,
    phaseOffset: 0.3,
    movement: "ground",
  },
  "badak-jawa": {
    zoneName: "Rimba Raksasa",
    home: [44, 0, -12],
    roamCenter: [44, 0, -12],
    rx: 12,
    rz: 11,
    speed: 0.11,
    phaseOffset: 2.7,
    movement: "ground",
  },
  "beruang-madu": {
    zoneName: "Rimba Raksasa",
    home: [24, 0, -28],
    roamCenter: [24, 0, -28],
    rx: 11,
    rz: 10,
    speed: 0.14,
    phaseOffset: 3.4,
    movement: "ground",
  },
  "macan-kumbang": {
    zoneName: "Puncak Rimba",
    home: [-34, 0, -24],
    roamCenter: [-34, 0, -24],
    rx: 14,
    rz: 12,
    speed: 0.17,
    phaseOffset: 4.1,
    movement: "ground",
  },
  komodo: {
    zoneName: "Puncak Rimba",
    home: [-44, 0, 6],
    roamCenter: [-44, 0, 6],
    rx: 11,
    rz: 10,
    speed: 0.12,
    phaseOffset: 1.9,
    movement: "ground",
  },
  "ular-sanca": {
    zoneName: "Puncak Rimba",
    home: [-26, 0, -44],
    roamCenter: [-26, 0, -44],
    rx: 9,
    rz: 9,
    speed: 0.13,
    phaseOffset: 5.0,
    movement: "ground",
  },
  "bunglon-hutan": {
    zoneName: "Taman Kupu-Kupu",
    home: [14, 0, 38],
    roamCenter: [14, 0, 38],
    rx: 7,
    rz: 7,
    speed: 0.11,
    phaseOffset: 2.3,
    movement: "ground",
  },
  "elang-jawa": {
    zoneName: "Kanopi Burung",
    home: [0, 7.5, -46],
    roamCenter: [0, 7.5, -44],
    rx: 20,
    rz: 16,
    speed: 0.2,
    phaseOffset: 0.8,
    movement: "fly",
  },
  "burung-tukan": {
    zoneName: "Kanopi Burung",
    home: [36, 5.2, 32],
    roamCenter: [36, 5.2, 32],
    rx: 12,
    rz: 11,
    speed: 0.22,
    phaseOffset: 1.6,
    movement: "fly",
  },
  "burung-nuri": {
    zoneName: "Kanopi Burung",
    home: [16, 4.8, -14],
    roamCenter: [16, 4.8, -14],
    rx: 11,
    rz: 10,
    speed: 0.24,
    phaseOffset: 3.1,
    movement: "fly",
  },
  "burung-hantu-hutan": {
    zoneName: "Puncak Rimba",
    home: [-40, 5.6, -10],
    roamCenter: [-40, 5.6, -10],
    rx: 11,
    rz: 11,
    speed: 0.18,
    phaseOffset: 4.5,
    movement: "fly",
  },
  "burung-kolibri": {
    zoneName: "Taman Kupu-Kupu",
    home: [-10, 3.4, 34],
    roamCenter: [-10, 3.4, 34],
    rx: 8,
    rz: 8,
    speed: 0.3,
    phaseOffset: 2.9,
    movement: "fly",
  },
  "merpati-hutan": {
    zoneName: "Kanopi Burung",
    home: [-30, 4.0, 32],
    roamCenter: [-30, 4.0, 32],
    rx: 11,
    rz: 10,
    speed: 0.22,
    phaseOffset: 0.4,
    movement: "fly",
  },
  "kupu-sayap-burung": {
    zoneName: "Taman Kupu-Kupu",
    home: [8, 3.2, 26],
    roamCenter: [8, 3.2, 26],
    rx: 9,
    rz: 8,
    speed: 0.25,
    phaseOffset: 1.2,
    movement: "fly",
  },
  "belalang-sembah": {
    zoneName: "Taman Kupu-Kupu",
    home: [-26, 0, 20],
    roamCenter: [-26, 0, 20],
    rx: 5.5,
    rz: 5.5,
    speed: 0.1,
    phaseOffset: 3.8,
    movement: "ground",
  },
  "lebah-hutan": {
    zoneName: "Taman Kupu-Kupu",
    home: [40, 4.2, -36],
    roamCenter: [40, 4.2, -36],
    rx: 9,
    rz: 9,
    speed: 0.28,
    phaseOffset: 5.4,
    movement: "fly",
  },
};

const CORE_LANDMARKS: PropSpec[] = [
  { kind: "tree1", pos: [-16, FLOOR_Y, 6], size: 12, rotY: 0.4 },
  { kind: "tree2", pos: [15, FLOOR_Y, 4], size: 11, rotY: 1.3 },
  { kind: "palm", pos: [-9, FLOOR_Y, 22], size: 9.0, rotY: 2.1 },
  { kind: "bamboo", pos: [12, FLOOR_Y, 22], size: 8.5, rotY: 0.8 },
  { kind: "log", pos: [-8, FLOOR_Y, -7], size: 4.5, rotY: 0.6 },
  { kind: "mushroom", pos: [-6, FLOOR_Y, 9], size: 1.8, rotY: 0.3 },
  { kind: "rock", pos: [8, FLOOR_Y, -10], size: 3.8, rotY: 1.1 },
  { kind: "tree1", pos: [28, FLOOR_Y, 20], size: 12.5, rotY: 2.4 },
  { kind: "tree2", pos: [38, FLOOR_Y, -2], size: 11.5, rotY: 0.9 },
  { kind: "palm", pos: [48, FLOOR_Y, -24], size: 9.5, rotY: 1.7 },
  { kind: "bamboo", pos: [22, FLOOR_Y, -38], size: 9.0, rotY: 2.9 },
  { kind: "rock", pos: [36, FLOOR_Y, -22], size: 4.4, rotY: 0.5 },
  { kind: "log", pos: [30, FLOOR_Y, 2], size: 5.0, rotY: 2.2 },
  { kind: "tree1", pos: [-30, FLOOR_Y, -10], size: 12.5, rotY: 1.8 },
  { kind: "tree2", pos: [-46, FLOOR_Y, -22], size: 11.5, rotY: 0.2 },
  { kind: "palm", pos: [-36, FLOOR_Y, 24], size: 9.0, rotY: 2.7 },
  { kind: "bamboo", pos: [-18, FLOOR_Y, -36], size: 8.5, rotY: 1.4 },
  { kind: "mushroom", pos: [-22, FLOOR_Y, 12], size: 2.1, rotY: 1.9 },
  { kind: "rock", pos: [-48, FLOOR_Y, 16], size: 4.6, rotY: 0.7 },
  { kind: "tree1", pos: [4, FLOOR_Y, -32], size: 13, rotY: 3.1 },
  { kind: "tree2", pos: [14, FLOOR_Y, 44], size: 11.0, rotY: 0.6 },
  { kind: "palm", pos: [-14, FLOOR_Y, 42], size: 9.2, rotY: 2.5 },
  { kind: "mushroom", pos: [20, FLOOR_Y, 32], size: 1.9, rotY: 1.2 },
  { kind: "log", pos: [-32, FLOOR_Y, -38], size: 4.8, rotY: 1.5 },
];

const EXTRA_TREES: PropSpec[] = Array.from({ length: 36 }, (_, idx) => {
  const angle = (idx / 36) * Math.PI * 2 + seeded(idx * 41 + 9) * 0.25;
  const dist = 16 + seeded(idx * 43 + 11) * 34;
  const kinds = ["tree1", "tree2", "palm", "bamboo"] as const;
  const kind = kinds[idx % kinds.length];
  const treeSize = kind === "tree1" ? 13.5 + seeded(idx * 53) * 3.0 : 12.5 + seeded(idx * 53) * 2.5;
  return {
    kind,
    pos: [Math.cos(angle) * dist, FLOOR_Y, Math.sin(angle) * dist],
    size: kind === "bamboo" ? 9.0 : kind === "palm" ? 10.0 : treeSize,
    rotY: seeded(idx * 47 + 13) * Math.PI * 2,
  };
});

const UNDERGROWTH: PropSpec[] = Array.from({ length: 72 }, (_, idx) => {
  const angle = (idx / 72) * Math.PI * 2 + seeded(idx * 53 + 17) * 0.4;
  const dist = 7 + seeded(idx * 59 + 19) * 48;
  const x = Math.cos(angle) * dist;
  const z = Math.sin(angle) * dist;
  const nearStart = Math.hypot(x, z - 14) < 6;
  const kind = idx % 3 === 0 ? "bush" : idx % 5 === 0 ? "mushroom" : "grass";
  const size = kind === "bush" ? 3.0 + seeded(idx * 61) * 1.6 : kind === "mushroom" ? 1.5 : 1.6 + seeded(idx * 67) * 0.9;
  return {
    kind,
    pos: [nearStart ? x + 8 : x, FLOOR_Y, nearStart ? z - 8 : z],
    size,
    rotY: seeded(idx * 71 + 23) * Math.PI * 2,
  };
});

const LANDMARKS: PropSpec[] = [...CORE_LANDMARKS, ...EXTRA_TREES, ...UNDERGROWTH];

const RIM_KINDS = ["tree1", "tree2", "palm", "bamboo", "bush", "rock"] as const;
const RIM_PROPS: PropSpec[] = Array.from({ length: 28 }, (_, idx) => {
  const angle = (idx / 28) * Math.PI * 2 + 0.14;
  const dist = 54 + seeded(idx * 19 + 5) * 9;
  const kind = RIM_KINDS[idx % RIM_KINDS.length];
  const size = kind === "rock" ? 4.2 : kind === "bush" ? 3.2 : kind === "bamboo" ? 9.0 : 11.5;
  return {
    kind,
    pos: [Math.cos(angle) * dist, FLOOR_Y, Math.sin(angle) * dist],
    size,
    rotY: seeded(idx * 23 + 7) * Math.PI * 2,
  };
});

const BOUNDARY_KINDS = ["tree1", "tree2", "palm", "bamboo"] as const;
const BOUNDARY_PROPS: PropSpec[] = Array.from({ length: 48 }, (_, idx) => {
  const angle = (idx / 48) * Math.PI * 2;
  const dist = 70 + seeded(idx * 31 + 3) * 18;
  const kind = BOUNDARY_KINDS[idx % BOUNDARY_KINDS.length];
  const size = kind === "bamboo" ? 10.5 : 14.0;
  return {
    kind,
    pos: [Math.cos(angle) * dist, FLOOR_Y, Math.sin(angle) * dist],
    size,
    rotY: seeded(idx * 29 + 11) * Math.PI * 2,
  };
});

function obstacleFor(prop: PropSpec): Obstacle {
  const shape = PROP_SHAPES[prop.kind] ?? { radius: 1.5, height: 4 };
  const scale = prop.size / 6;
  return {
    x: prop.pos[0],
    z: prop.pos[2],
    r: shape.radius * Math.max(0.6, scale * 0.55),
    yMin: FLOOR_Y,
    yMax: FLOOR_Y + shape.height * Math.max(0.8, scale * 0.65),
  };
}

function buildForestPods(
  modelUrl: string,
  count: number,
  rMin: number,
  rMax: number,
  yMin: number,
  yMax: number,
  baseSize: number,
  podCount: number,
  seedBase: number,
): AmbientPodSpec[] {
  return Array.from({ length: count }, (_, idx) => {
    const angle = (idx / count) * Math.PI * 2 + seeded(seedBase + idx) * 0.35;
    const dist = rMin + seeded(seedBase + idx * 3) * (rMax - rMin);
    const orbit = 6 + seeded(seedBase + idx * 5) * 6;
    return {
      modelUrl,
      cx: Math.cos(angle) * dist,
      cz: Math.sin(angle) * dist,
      y: yMin + seeded(seedBase + idx * 7) * (yMax - yMin),
      rx: orbit,
      rz: orbit * (0.8 + seeded(seedBase + idx * 11) * 0.3),
      speed: 2.0 + seeded(seedBase + idx * 13) * 1.4,
      phase: seeded(seedBase + idx * 17) * Math.PI * 2,
      baseSize,
      podCount,
      movement: "fly",
    };
  });
}

export const HUTAN_WORLD: WorldConfig = {
  id: "hutan-tropis-asia",
  name: "Hutan Tropis Indonesia",
  greeting: "Ayo jelajahi hutan tropis Indonesia!",
  transitionText: "Terbang ke Hutan Tropis...",
  mapTitle: "Peta Hutan",
  iconKind: "trees",
  cardBgClass: "bg-[#2d8a4e]",
  mapWaterColor: "#1f5c35",
  mapRingColor: "#7de08b",
  explorerModelUrl: "/assets/hutan-tropis-asia/drone.glb",
  explorerSize: 1.8,
  explorerEffect: "glow",
  playerStart: [0, 2.2, 14],
  minY: 1.0,
  maxY: 12,
  worldRadius: WORLD_RADIUS,
  softEdgeRadius: 60,
  floorY: FLOOR_Y,
  bgColor: "#78c8ea",
  fogColor: "#c8e8c6",
  fogRange: [44, 142],
  skyColors: ["#d6f0d8", "#6cc4ea", "#1f78c4"],
  hemiLight: ["#fff8df", "#2d5724", 1.4],
  sunColor: "#fff0b8",
  terrainColors: ["#48752c", "#74a63e", "#20441c"],
  terrainAmplitude: 1.35,
  terrainMode: "hills",
  groundTexture: "forest",
  useCaustics: false,
  beamColor: "#fff2b5",
  skySunPos: [48, 22, -78],
  skySunColor: "#fff4c4",
  cloudColor: "#ffffff",
  particleColor: "#e8f7a6",
  zones: [
    { name: "Lembah Harimau", x: 0, z: 8 },
    { name: "Rimba Raksasa", x: 34, z: -8 },
    { name: "Kanopi Burung", x: 16, z: -34 },
    { name: "Taman Kupu-Kupu", x: 4, z: 34 },
    { name: "Puncak Rimba", x: -36, z: -12 },
  ],
  habitats: HABITATS,
  propModels: {
    tree1: "/assets/hutan-tropis-asia/prop-tree-1.glb",
    tree2: "/assets/hutan-tropis-asia/prop-tree-2.glb",
    palm: "/assets/hutan-tropis-asia/prop-palm.glb",
    bamboo: "/assets/hutan-tropis-asia/prop-bamboo.glb",
    bush: "/assets/hutan-tropis-asia/prop-bush.glb",
    grass: "/assets/hutan-tropis-asia/prop-grass.glb",
    log: "/assets/hutan-tropis-asia/prop-log.glb",
    mushroom: "/assets/hutan-tropis-asia/prop-mushroom.glb",
    rock: "/assets/hutan-tropis-asia/prop-rock.glb",
  },
  propShapes: PROP_SHAPES,
  landmarks: LANDMARKS,
  rimProps: RIM_PROPS,
  boundaryProps: BOUNDARY_PROPS,
  staticObstacles: [...CORE_LANDMARKS, ...EXTRA_TREES, ...RIM_PROPS].map(obstacleFor),
  ambientPods: [
    ...buildForestPods("/assets/hutan-tropis-asia/npc-butterfly.glb", 16, 8, 52, 1.6, 4.8, 0.55, 5, 300),
    ...buildForestPods("/assets/hutan-tropis-asia/npc-bird.glb", 12, 12, 58, 5.5, 10.5, 0.7, 4, 500),
  ],
};
