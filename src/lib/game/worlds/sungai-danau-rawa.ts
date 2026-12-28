/**
 * Purpose: Sungai & Rawa 3D world configuration (20 hero habitats, winding river channel with left/right vegetated banks, surface-locked boat).
 * Caller: worlds/index
 * Dependencies: ../world-math, ./types
 * Main Exports: SUNGAI_WORLD
 * Side Effects: none.
 */

import { riverChannelInfo, seeded, type HabitatSpot, type Obstacle } from "../world-math";
import type { AmbientPodSpec, PropSpec, WorldConfig } from "./types";

const WORLD_RADIUS = 68;
const FLOOR_Y = -1.2;
const WATER_Y = 1.65;

const PROP_SHAPES: Record<string, { radius: number; height: number }> = {
  lotus: { radius: 1.4, height: 0.9 },
  lily: { radius: 1.2, height: 0.3 },
  bamboo: { radius: 1.3, height: 7.5 },
  tree: { radius: 2.1, height: 10.5 },
  palm: { radius: 1.5, height: 8.5 },
  bush: { radius: 1.2, height: 1.6 },
  grass: { radius: 0.4, height: 0.8 },
  log: { radius: 1.6, height: 1.3 },
  rock: { radius: 1.8, height: 2.2 },
};

function riverSpotX(z: number, offsetNorm: number): number {
  const { centerX, halfWidth } = riverChannelInfo(z);
  return centerX + offsetNorm * (halfWidth - 3.5);
}

const HABITATS: Record<string, HabitatSpot> = {
  "ikan-arwana": {
    zoneName: "Arus Arwana",
    home: [riverSpotX(5, 0), 0.85, 5],
    roamCenter: [riverSpotX(-3, 0), 0.85, -3],
    rx: 8,
    rz: 11,
    speed: 0.17,
    phaseOffset: Math.PI / 2,
    movement: "swim",
  },
  "itik-rawa": {
    zoneName: "Laguna Teratai",
    home: [riverChannelInfo(16).centerX - (riverChannelInfo(16).halfWidth + 5.2), WATER_Y + 0.85, 16],
    roamCenter: [riverChannelInfo(14).centerX - (riverChannelInfo(14).halfWidth + 5.4), WATER_Y + 0.85, 14],
    rx: 1.1,
    rz: 6,
    speed: 0.14,
    phaseOffset: 0.5,
    movement: "ground",
  },
  "katak-rawa": {
    zoneName: "Laguna Teratai",
    home: [riverChannelInfo(18).centerX + (riverChannelInfo(18).halfWidth + 5.2), WATER_Y + 0.85, 18],
    roamCenter: [riverChannelInfo(18).centerX + (riverChannelInfo(18).halfWidth + 5.4), WATER_Y + 0.85, 18],
    rx: 1.0,
    rz: 4.5,
    speed: 0.12,
    phaseOffset: 1.4,
    movement: "ground",
  },
  "capung-rawa": {
    zoneName: "Laguna Teratai",
    home: [riverSpotX(26, 0.2), 2.2, 26],
    roamCenter: [riverSpotX(26, 0.2), 2.2, 26],
    rx: 7,
    rz: 8,
    speed: 0.28,
    phaseOffset: 2.1,
    movement: "fly",
  },
  "ikan-cupang": {
    zoneName: "Laguna Teratai",
    home: [riverSpotX(32, -0.5), 0.7, 32],
    roamCenter: [riverSpotX(32, -0.5), 0.7, 32],
    rx: 6,
    rz: 7,
    speed: 0.18,
    phaseOffset: 0.8,
    movement: "swim",
  },
  "ikan-koi": {
    zoneName: "Laguna Teratai",
    home: [riverSpotX(30, 0.45), 0.75, 30],
    roamCenter: [riverSpotX(30, 0.45), 0.75, 30],
    rx: 7,
    rz: 9,
    speed: 0.16,
    phaseOffset: 2.7,
    movement: "swim",
  },
  "buaya-muara": {
    zoneName: "Muara Buaya",
    home: [riverSpotX(-22, -0.55), WATER_Y, -22],
    roamCenter: [riverSpotX(-22, -0.5), WATER_Y, -22],
    rx: 7,
    rz: 10,
    speed: 0.12,
    phaseOffset: 3.4,
    movement: "surface",
  },
  "berang-berang": {
    zoneName: "Muara Buaya",
    home: [riverSpotX(-36, -0.35), 1.0, -36],
    roamCenter: [riverSpotX(-36, -0.35), 1.0, -36],
    rx: 7,
    rz: 9,
    speed: 0.19,
    phaseOffset: 4.1,
    movement: "swim",
  },
  "lele-raksasa": {
    zoneName: "Muara Buaya",
    home: [riverSpotX(-14, 0.35), 0.2, -14],
    roamCenter: [riverSpotX(-14, 0.3), 0.2, -14],
    rx: 7,
    rz: 10,
    speed: 0.12,
    phaseOffset: 1.9,
    movement: "swim",
  },
  "ikan-aligator": {
    zoneName: "Muara Buaya",
    home: [riverSpotX(-48, 0.1), 0.65, -48],
    roamCenter: [riverSpotX(-48, 0.1), 0.65, -48],
    rx: 8,
    rz: 10,
    speed: 0.14,
    phaseOffset: 5.0,
    movement: "swim",
  },
  "ikan-pemanah": {
    zoneName: "Arus Arwana",
    home: [riverSpotX(-10, 0.55), 1.05, -10],
    roamCenter: [riverSpotX(-10, 0.55), 1.05, -10],
    rx: 6,
    rz: 8,
    speed: 0.2,
    phaseOffset: 2.3,
    movement: "swim",
  },
  "ikan-gurame": {
    zoneName: "Rawa Bambu",
    home: [riverSpotX(8, 0.55), 0.7, 8],
    roamCenter: [riverSpotX(8, 0.55), 0.7, 8],
    rx: 6,
    rz: 8,
    speed: 0.15,
    phaseOffset: 0.4,
    movement: "swim",
  },
  "ikan-gabus": {
    zoneName: "Rawa Bambu",
    home: [riverSpotX(-28, 0.5), 0.55, -28],
    roamCenter: [riverSpotX(-28, 0.5), 0.55, -28],
    rx: 6,
    rz: 8,
    speed: 0.16,
    phaseOffset: 1.6,
    movement: "swim",
  },
  "ikan-betok": {
    zoneName: "Rawa Bambu",
    home: [riverSpotX(-42, 0.45), 0.5, -42],
    roamCenter: [riverSpotX(-42, 0.45), 0.5, -42],
    rx: 6,
    rz: 7,
    speed: 0.18,
    phaseOffset: 3.1,
    movement: "swim",
  },
  "ikan-pelangi-papua": {
    zoneName: "Danau Pelangi",
    home: [riverSpotX(44, 0), 0.85, 44],
    roamCenter: [riverSpotX(44, 0), 0.85, 44],
    rx: 8,
    rz: 8,
    speed: 0.23,
    phaseOffset: 4.5,
    movement: "swim",
  },
  "ikan-diskus": {
    zoneName: "Danau Pelangi",
    home: [riverSpotX(38, 0.45), 0.8, 38],
    roamCenter: [riverSpotX(38, 0.45), 0.8, 38],
    rx: 6,
    rz: 8,
    speed: 0.17,
    phaseOffset: 2.9,
    movement: "swim",
  },
  "ikan-manfish": {
    zoneName: "Danau Pelangi",
    home: [riverSpotX(40, -0.45), 0.9, 40],
    roamCenter: [riverSpotX(40, -0.45), 0.9, 40],
    rx: 6,
    rz: 8,
    speed: 0.18,
    phaseOffset: 0.9,
    movement: "swim",
  },
  "ikan-piranha": {
    zoneName: "Arus Arwana",
    home: [riverSpotX(-16, -0.55), 0.75, -16],
    roamCenter: [riverSpotX(-16, -0.55), 0.75, -16],
    rx: 6,
    rz: 8,
    speed: 0.22,
    phaseOffset: 1.2,
    movement: "swim",
  },
  "ikan-belalai-gajah": {
    zoneName: "Rawa Bambu",
    home: [riverSpotX(-44, -0.45), 0.35, -44],
    roamCenter: [riverSpotX(-44, -0.45), 0.35, -44],
    rx: 6,
    rz: 7,
    speed: 0.17,
    phaseOffset: 3.8,
    movement: "swim",
  },
  axolotl: {
    zoneName: "Danau Pelangi",
    home: [riverSpotX(2, -0.55), 0.35, 2],
    roamCenter: [riverSpotX(2, -0.55), 0.35, 2],
    rx: 6,
    rz: 7,
    speed: 0.14,
    phaseOffset: 5.4,
    movement: "swim",
  },
};

function ensureDryBankX(x: number, z: number, minClearance = 12): number {
  const { centerX, halfWidth } = riverChannelInfo(z);
  const dx = x - centerX;
  const minAbs = halfWidth + minClearance;
  if (Math.abs(dx) >= minAbs) return x;
  return centerX + (dx >= 0 ? minAbs : -minAbs);
}

const BANK_PROPS: PropSpec[] = Array.from({ length: 76 }, (_, idx) => {
  const side = idx % 2 === 0 ? -1 : 1;
  const z = -62 + (idx / 76) * 124 + seeded(idx * 17 + 3) * 4;
  const { centerX, halfWidth } = riverChannelInfo(z);
  const offset = halfWidth + 12 + seeded(idx * 23 + 7) * 22;
  const x = centerX + side * offset;
  const kinds = ["tree", "palm", "bamboo", "bush", "grass", "rock", "log"] as const;
  const kind = kinds[idx % kinds.length];
  const size =
    kind === "tree"
      ? 11.5
      : kind === "palm"
        ? 9.5
        : kind === "bamboo"
          ? 8.5
          : kind === "bush"
            ? 3.2
            : kind === "grass"
              ? 1.8
              : kind === "rock"
                ? 3.6
                : 4.5;
  return {
    kind,
    pos: [x, FLOOR_Y, z],
    size,
    rotY: seeded(idx * 29 + 11) * Math.PI * 2,
  };
});

const WATER_FLORA: PropSpec[] = Array.from({ length: 28 }, (_, idx) => {
  const side = idx % 2 === 0 ? -1 : 1;
  const z = -54 + (idx / 28) * 108;
  const { centerX, halfWidth } = riverChannelInfo(z);
  const x = centerX + side * (halfWidth - 2.5 - seeded(idx * 31 + 5) * 4.5);
  const kind = idx % 3 === 0 ? "lotus" : "lily";
  return {
    kind,
    pos: [x, WATER_Y, z],
    size: kind === "lotus" ? 2.1 : 1.7,
    rotY: seeded(idx * 37 + 9) * Math.PI * 2,
  };
});

const LANDMARKS: PropSpec[] = [...BANK_PROPS, ...WATER_FLORA];

const RIM_PROPS: PropSpec[] = Array.from({ length: 24 }, (_, idx) => {
  const angle = (idx / 24) * Math.PI * 2 + 0.11;
  const dist = 56 + seeded(idx * 17 + 9) * 8;
  const rawX = Math.cos(angle) * dist;
  const z = Math.sin(angle) * dist;
  const x = ensureDryBankX(rawX, z, 12);
  const kind = idx % 3 === 0 ? "bamboo" : idx % 2 === 0 ? "tree" : "palm";
  return {
    kind,
    pos: [x, FLOOR_Y, z],
    size: kind === "bamboo" ? 8.5 : 11.0,
    rotY: seeded(idx * 23 + 3) * Math.PI * 2,
  };
});

const BOUNDARY_PROPS: PropSpec[] = Array.from({ length: 42 }, (_, idx) => {
  const angle = (idx / 42) * Math.PI * 2;
  const dist = 71 + seeded(idx * 31 + 5) * 16;
  const rawX = Math.cos(angle) * dist;
  const z = Math.sin(angle) * dist;
  const x = ensureDryBankX(rawX, z, 13);
  const kind = idx % 3 === 0 ? "bamboo" : idx % 2 === 0 ? "tree" : "palm";
  return {
    kind,
    pos: [x, FLOOR_Y, z],
    size: kind === "bamboo" ? 10.0 : 13.0,
    rotY: seeded(idx * 29 + 7) * Math.PI * 2,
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

const RIVER_NPC_URLS = [
  "/assets/sungai-danau-rawa/npc-danio.glb",
  "/assets/sungai-danau-rawa/npc-tetra.glb",
  "/assets/sungai-danau-rawa/npc-carp.glb",
];

function buildRiverPods(count: number, seedBase: number): AmbientPodSpec[] {
  return Array.from({ length: count }, (_, idx) => {
    const z = -52 + (idx / count) * 104;
    const { centerX, halfWidth } = riverChannelInfo(z);
    const cx = centerX + (seeded(seedBase + idx * 3) - 0.5) * (halfWidth * 1.1);
    return {
      modelUrl: RIVER_NPC_URLS[(idx + seedBase) % RIVER_NPC_URLS.length],
      cx,
      cz: z,
      y: -0.15 + seeded(seedBase + idx * 7) * 1.25,
      rx: 5 + seeded(seedBase + idx * 5) * 4,
      rz: 6 + seeded(seedBase + idx * 11) * 5,
      speed: 2.0 + seeded(seedBase + idx * 13) * 1.4,
      phase: seeded(seedBase + idx * 17) * Math.PI * 2,
      baseSize: 0.72,
      podCount: 5,
      movement: "swim",
    };
  });
}

export const SUNGAI_WORLD: WorldConfig = {
  id: "sungai-danau-rawa",
  name: "Sungai & Rawa",
  greeting: "Ayo jelajahi sungai dan rawa!",
  transitionText: "Berlayar ke Sungai & Rawa...",
  mapTitle: "Peta Sungai",
  iconKind: "droplets",
  cardBgClass: "bg-[#2b7a6b]",
  mapWaterColor: "#1d5b54",
  mapRingColor: "#6be0c5",
  explorerModelUrl: "/assets/sungai-danau-rawa/riverboat.glb",
  explorerSize: 2.3,
  explorerEffect: "wake",
  playerStart: [riverSpotX(14, 0), WATER_Y, 14],
  minY: WATER_Y,
  maxY: WATER_Y,
  worldRadius: WORLD_RADIUS,
  softEdgeRadius: 60,
  floorY: FLOOR_Y,
  bgColor: "#8ecae6",
  fogColor: "#b4d6c2",
  fogRange: [28, 108],
  skyColors: ["#f7d49c", "#9ec9c8", "#4d88a8"],
  hemiLight: ["#ffecc4", "#2c4c38", 1.3],
  sunColor: "#ffe4a8",
  terrainColors: ["#7a7052", "#b3a274", "#2c4a24"],
  terrainAmplitude: 0.75,
  terrainMode: "river",
  groundTexture: "riverbank",
  surfaceLocked: true,
  useCaustics: true,
  waterSurfaceY: WATER_Y,
  waterSurfaceColor: "#2c7d72",
  waterSurfaceOpacity: 0.34,
  skySunPos: [-45, 19, -78],
  skySunColor: "#ffd480",
  cloudColor: "#ffe8c8",
  particleColor: "#e6f5d5",
  zones: [
    { name: "Laguna Teratai", x: riverSpotX(22, 0), z: 22 },
    { name: "Arus Arwana", x: riverSpotX(-4, 0), z: -4 },
    { name: "Danau Pelangi", x: riverSpotX(38, 0), z: 38 },
    { name: "Muara Buaya", x: riverSpotX(-24, 0), z: -24 },
    { name: "Rawa Bambu", x: riverSpotX(-14, 0), z: -14 },
  ],
  habitats: HABITATS,
  propModels: {
    lotus: "/assets/sungai-danau-rawa/prop-lotus.glb",
    lily: "/assets/sungai-danau-rawa/prop-lily.glb",
    bamboo: "/assets/sungai-danau-rawa/prop-bamboo.glb",
    tree: "/assets/sungai-danau-rawa/prop-tree.glb",
    palm: "/assets/sungai-danau-rawa/prop-palm.glb",
    bush: "/assets/sungai-danau-rawa/prop-bush.glb",
    grass: "/assets/sungai-danau-rawa/prop-grass.glb",
    log: "/assets/sungai-danau-rawa/prop-log.glb",
    rock: "/assets/sungai-danau-rawa/prop-rock.glb",
  },
  propShapes: PROP_SHAPES,
  landmarks: LANDMARKS,
  rimProps: RIM_PROPS,
  boundaryProps: BOUNDARY_PROPS,
  staticObstacles: [...BANK_PROPS, ...RIM_PROPS].map(obstacleFor),
  ambientPods: buildRiverPods(20, 40),
};
