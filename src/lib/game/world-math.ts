/**
 * Purpose: Shared pure 3D world math — PRNG, radial clamping, headings, collisions, obstacle avoidance, and radar targeting.
 * Caller: worlds/*, ExplorerVehicle, WorldAnimal, AmbientLife, PlayClient, tests.
 * Dependencies: none.
 * Main Exports: seeded, clampToRadius, headingFromDelta, lerpAngle, resolveCircleCollisions, computeObstacleAvoidance, animalOrbitPosition, animalOrbitHeading, findNearestTarget.
 * Side Effects: none.
 */

export type MovementKind = "swim" | "ground" | "surface" | "fly";

export interface HabitatSpot {
  zoneName: string;
  home: [number, number, number];
  roamCenter: [number, number, number];
  rx: number;
  rz: number;
  speed: number;
  phaseOffset: number;
  movement?: MovementKind;
}

export interface Obstacle {
  x: number;
  z: number;
  r: number;
  yMin: number;
  yMax: number;
}

export interface TargetBearing {
  id: string;
  distance: number;
  angleDeg: number;
}

export function seeded(index: number): number {
  const v = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

export function clampToRadius(x: number, z: number, radius: number): { x: number; z: number } {
  const dist = Math.hypot(x, z);
  if (dist <= radius || dist === 0) return { x, z };
  const scale = radius / dist;
  return { x: x * scale, z: z * scale };
}

export function headingFromDelta(dx: number, dz: number, fallback = 0): number {
  if (Math.hypot(dx, dz) < 1e-5) return fallback;
  return Math.atan2(dx, dz);
}

export function lerpAngle(current: number, target: number, alpha: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

export function resolveCircleCollisions(
  x: number,
  z: number,
  y: number,
  radius: number,
  halfHeight: number,
  obstacles: Obstacle[],
): { x: number; z: number } {
  let px = x;
  let pz = z;
  for (let pass = 0; pass < 2; pass += 1) {
    for (const o of obstacles) {
      if (y + halfHeight <= o.yMin || y - halfHeight >= o.yMax) continue;
      const dx = px - o.x;
      const dz = pz - o.z;
      const minDist = radius + o.r;
      const distSq = dx * dx + dz * dz;
      if (distSq >= minDist * minDist) continue;
      const dist = Math.sqrt(distSq);
      const nx = dist > 1e-4 ? dx / dist : 1;
      const nz = dist > 1e-4 ? dz / dist : 0;
      px = o.x + nx * minDist;
      pz = o.z + nz * minDist;
    }
  }
  return { x: px, z: pz };
}

export function computeObstacleAvoidance(
  x: number,
  z: number,
  y: number,
  halfHeight: number,
  padding: number,
  speed: number,
  obstacles: Obstacle[],
  weight = 2.2,
): { ax: number; az: number } {
  let ax = 0;
  let az = 0;
  for (const o of obstacles) {
    if (y + halfHeight <= o.yMin || y - halfHeight >= o.yMax) continue;
    const dx = x - o.x;
    const dz = z - o.z;
    const safeDist = o.r + padding;
    const distSq = dx * dx + dz * dz;
    if (distSq < safeDist * safeDist && distSq > 0.0001) {
      const d = Math.sqrt(distSq);
      const push = ((safeDist - d) / safeDist) * speed * weight;
      ax += (dx / d) * push;
      az += (dz / d) * push;
    }
  }
  return { ax, az };
}

export function swimVerticalBounds(opts: {
  floorY: number;
  minY: number;
  maxY: number;
  waterSurfaceY?: number;
}): { minY: number; maxY: number } {
  if (opts.waterSurfaceY !== undefined) {
    return {
      minY: opts.floorY + 0.45,
      maxY: Math.max(opts.floorY + 0.65, opts.waterSurfaceY - 0.55),
    };
  }
  return { minY: opts.minY, maxY: opts.maxY };
}

export function animalOrbitPosition(
  spot: HabitatSpot | undefined,
  timeSec: number,
  worldRadius: number,
): [number, number, number] {
  if (!spot) return [0, 1.5, 0];
  const angle = spot.phaseOffset + timeSec * spot.speed;
  const wobble = spot.rx > 10 ? Math.sin(angle * 2.0) * 3.0 : 0;
  const rawX = spot.roamCenter[0] + Math.cos(angle) * spot.rx + wobble;
  const rawZ = spot.roamCenter[2] + Math.sin(angle) * spot.rz;
  const clamped = clampToRadius(rawX, rawZ, worldRadius);
  const bobAmp = spot.movement === "ground" ? 0 : spot.movement === "surface" ? 0.05 : 0.14;
  const y = spot.roamCenter[1] + Math.sin(timeSec * 1.4 + spot.phaseOffset) * bobAmp;
  return [clamped.x, y, clamped.z];
}

export function animalOrbitHeading(
  spot: HabitatSpot | undefined,
  timeSec: number,
  worldRadius: number,
): number {
  const p0 = animalOrbitPosition(spot, timeSec, worldRadius);
  const p1 = animalOrbitPosition(spot, timeSec + 0.08, worldRadius);
  return headingFromDelta(p1[0] - p0[0], p1[2] - p0[2]);
}

export function riverChannelInfo(z: number): { centerX: number; halfWidth: number } {
  const centerX = Math.sin(z * 0.042) * 8.5 + Math.cos(z * 0.021) * 4.5;
  const halfWidth = 20 + Math.sin(z * 0.055 + 1.0) * 4;
  return { centerX, halfWidth };
}

export function sampleTerrainHeight(
  x: number,
  z: number,
  opts: {
    floorY: number;
    terrainAmplitude: number;
    worldRadius: number;
    terrainMode?: "hills" | "river";
    waterSurfaceY?: number;
  },
): number {
  const distFromCenter = Math.hypot(x, z);
  if (opts.terrainMode === "river") {
    const { centerX, halfWidth } = riverChannelInfo(z);
    const dx = Math.abs(x - centerX);
    const tRaw = Math.max(0, Math.min(1, (dx - halfWidth) / 6.5));
    const bankMix = tRaw * tRaw * (3 - 2 * tRaw);
    const bedRipple =
      (Math.sin(x * 0.09) * Math.cos(z * 0.08) * 0.25 + Math.sin((x + z) * 0.14) * 0.12) *
      opts.terrainAmplitude;
    const bankTop = (opts.waterSurfaceY ?? 1.65) + 1.15;
    const bankHill =
      (Math.sin(x * 0.06) * Math.cos(z * 0.055) * 0.65 + 0.55) * opts.terrainAmplitude * bankMix;
    return (opts.floorY - 0.05 + bedRipple) * (1 - bankMix) + (bankTop + bankHill) * bankMix;
  }

  const startFlatten = Math.min(1, Math.hypot(x, z - 12) / 14);
  const ridge =
    (Math.sin(x * 0.08) * Math.cos(z * 0.075) * 0.55 + Math.sin((x + z) * 0.14) * 0.25) *
    startFlatten *
    opts.terrainAmplitude;
  const outerSlope = Math.max(0, (distFromCenter - (opts.worldRadius + 6)) * 0.035);
  return opts.floorY - 0.05 + ridge - outerSlope;
}

export function findNearestTarget(
  playerX: number,
  playerZ: number,
  positions: Record<string, [number, number, number]>,
  collectedIds: Set<string>,
  playerY?: number,
  ignoreY = false,
): { nearestAny: TargetBearing | null; nearestUncollected: TargetBearing | null } {
  let nearestAny: TargetBearing | null = null;
  let nearestUncollected: TargetBearing | null = null;

  for (const [id, pos] of Object.entries(positions)) {
    const dx = pos[0] - playerX;
    const dz = pos[2] - playerZ;
    const dy = ignoreY || playerY === undefined ? 0 : pos[1] - playerY;
    const distance = Math.hypot(dx, dy, dz);
    const angleDeg = (Math.atan2(dx, -dz) * 180) / Math.PI;
    const candidate: TargetBearing = { id, distance, angleDeg };

    if (!nearestAny || distance < nearestAny.distance) {
      nearestAny = candidate;
    }
    if (!collectedIds.has(id) && (!nearestUncollected || distance < nearestUncollected.distance)) {
      nearestUncollected = candidate;
    }
  }

  return { nearestAny, nearestUncollected };
}
