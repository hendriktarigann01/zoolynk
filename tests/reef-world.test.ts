/**
 * Purpose: Unit tests for open-map world math, +Z heading alignment, full-map roaming, and audio sprite lookup.
 * Caller: vitest run
 * Dependencies: ../src/lib/game/world-math, ../src/lib/game/worlds, ../src/lib/content/voice-manifest, vitest
 * Main Exports: none.
 * Side Effects: none.
 */

import { describe, expect, it } from "vitest";
import { resolveVoiceSlug } from "../src/lib/content/voice-manifest";
import {
  animalOrbitHeading,
  animalOrbitPosition,
  clampToRadius,
  computeObstacleAvoidance,
  findNearestTarget,
  headingFromDelta,
  resolveCircleCollisions,
} from "../src/lib/game/world-math";
import { WORLDS } from "../src/lib/game/worlds";
import { TERUMBU_WORLD } from "../src/lib/game/worlds/terumbu-karang";

const REEF_RADIUS = TERUMBU_WORLD.worldRadius;
const HABITATS = TERUMBU_WORLD.habitats;
const SWIM_MIN_Y = TERUMBU_WORLD.minY;
const SWIM_MAX_Y = TERUMBU_WORLD.maxY;

describe("reef-world", () => {
  it("clamps coordinates inside REEF_RADIUS", () => {
    const inside = clampToRadius(12, 16, REEF_RADIUS);
    expect(inside).toEqual({ x: 12, z: 16 });

    const outside = clampToRadius(120, 160, REEF_RADIUS);
    expect(Math.hypot(outside.x, outside.z)).toBeCloseTo(REEF_RADIUS, 5);
  });

  it("spawns ikan-badut ahead of player at t=0 and spreads habitats across all 4 quadrants", () => {
    expect(Object.keys(HABITATS)).toHaveLength(20);
    const start = animalOrbitPosition(HABITATS["ikan-badut"], 0, REEF_RADIUS);
    expect(start[0]).toBeCloseTo(0, 4);
    expect(start[2]).toBeCloseTo(7, 4);

    const later = animalOrbitPosition(HABITATS["ikan-badut"], 16, REEF_RADIUS);
    expect(Math.hypot(later[0] - start[0], later[2] - start[2])).toBeGreaterThan(20);

    const centers = Object.values(HABITATS).map((spot) => spot.roamCenter);
    expect(centers.some(([x, , z]) => x > 10 && z > 10)).toBe(true);
    expect(centers.some(([x, , z]) => x < -10 && z > 10)).toBe(true);
    expect(centers.some(([x, , z]) => x > 10 && z < -10)).toBe(true);
    expect(centers.some(([x, , z]) => x < -10 && z < -10)).toBe(true);

    const avgDist =
      centers.reduce((sum, [x, , z]) => sum + Math.hypot(x, z), 0) / centers.length;
    expect(avgDist).toBeGreaterThan(28);
  });

  it("computes +Z forward headings matching Three.js rotation.y", () => {
    expect(headingFromDelta(0, 1)).toBeCloseTo(0, 5);
    expect(headingFromDelta(1, 0)).toBeCloseTo(Math.PI / 2, 5);
    expect(headingFromDelta(-1, 0)).toBeCloseTo(-Math.PI / 2, 5);

    const p0 = animalOrbitPosition(HABITATS["lumba-lumba"], 2, REEF_RADIUS);
    const p1 = animalOrbitPosition(HABITATS["lumba-lumba"], 2.08, REEF_RADIUS);
    expect(animalOrbitHeading(HABITATS["lumba-lumba"], 2, REEF_RADIUS)).toBeCloseTo(
      headingFromDelta(p1[0] - p0[0], p1[2] - p0[2]),
      5,
    );
  });

  it("finds nearest overall and nearest uncollected animal with bearing angle", () => {
    const positions: Record<string, [number, number, number]> = {
      "ikan-badut": [0, 1.5, 7],
      "bintang-laut": [22, 0.55, 14],
    };
    const res = findNearestTarget(0, 14, positions, new Set(["ikan-badut"]));
    expect(res.nearestAny?.id).toBe("ikan-badut");
    expect(res.nearestAny?.distance).toBeCloseTo(7, 5);
    expect(res.nearestAny?.angleDeg).toBeCloseTo(0, 5);
    expect(res.nearestUncollected?.id).toBe("bintang-laut");
    expect(res.nearestUncollected?.angleDeg).toBeCloseTo(90, 5);

    const res3d = findNearestTarget(0, 14, positions, new Set(), 6.5);
    expect(res3d.nearestAny?.distance).toBeCloseTo(Math.hypot(5, 7), 5);
    expect(SWIM_MIN_Y).toBeLessThan(SWIM_MAX_Y);
  });

  it("resolves solid collisions horizontally and allows swimming over low rocks", () => {
    const rock = { x: 10, z: 10, r: 2, yMin: -1.2, yMax: 2.0 };
    const pushed = resolveCircleCollisions(11.5, 10, 1.0, 1.2, 0.7, [rock]);
    expect(pushed.x).toBeCloseTo(13.2, 5);
    expect(pushed.z).toBeCloseTo(10, 5);

    const above = resolveCircleCollisions(11.5, 10, 2.8, 1.2, 0.7, [rock]);
    expect(above).toEqual({ x: 11.5, z: 10 });

    const otherFish = { x: 0, z: 0, r: 0.9, yMin: 1.0, yMax: 2.2 };
    const separated = resolveCircleCollisions(0.5, 0, 1.5, 1.2, 0.7, [otherFish]);
    expect(Math.hypot(separated.x, separated.z)).toBeCloseTo(2.1, 5);
  });

  it("registers all 3 playable worlds with 20 habitats each and steers around obstacles", () => {
    expect(Object.keys(WORLDS)).toEqual([
      "terumbu-karang",
      "hutan-tropis-asia",
      "sungai-danau-rawa",
    ]);
    for (const world of Object.values(WORLDS)) {
      expect(Object.keys(world.habitats)).toHaveLength(20);
    }

    const obstacle = { x: 0, z: 5, r: 2, yMin: 0, yMax: 6 };
    const steer = computeObstacleAvoidance(0.5, 3, 2, 0.5, 1, 2, [obstacle]);
    expect(Math.abs(steer.ax) + Math.abs(steer.az)).toBeGreaterThan(0);
  });
});

describe("voice-manifest", () => {
  it("resolves Indonesian UI and multi-region lines to sprite slugs", () => {
    expect(resolveVoiceSlug("Pilih umurmu")).toBe("ui-pick-age");
    expect(resolveVoiceSlug("Apa makanan ikan badut?")).toBe("ikan-badut-q1");
    expect(resolveVoiceSlug("Apa makanan pari manta?")).toBe("pari-manta-q1");
    expect(
      resolveVoiceSlug("Ayo jelajahi hutan tropis Indonesia!", "hutan-tropis-asia"),
    ).toBe("ui-explore-hutan");
    expect(resolveVoiceSlug("Ayo jelajahi sungai dan rawa!", "sungai-danau-rawa")).toBe(
      "ui-explore-sungai",
    );
    expect(resolveVoiceSlug("Kalimat tidak terdaftar")).toBeNull();
  });
});
