import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { VOCAL_ANIMAL_IDS, synthesizeAnimalCall } from "../src/lib/game/animal-sfx";
import { computeSkinnedLocalBox3, groundSkinnedCreatureToY0 } from "../src/lib/game/model-tuning";
import { getQualityProfile } from "../src/lib/game/quality";
import { swimVerticalBounds } from "../src/lib/game/world-math";

describe("world-fixes & low-end optimizations", () => {
  it("keeps river swim bounds underwater below waterSurfaceY", () => {
    const river = swimVerticalBounds({
      floorY: -1.2,
      minY: 1.65,
      maxY: 1.65,
      waterSurfaceY: 1.65,
    });
    expect(river.minY).toBeCloseTo(-0.75);
    expect(river.maxY).toBeCloseTo(1.1);
    expect(river.maxY).toBeLessThan(1.65);

    const ocean = swimVerticalBounds({ floorY: -1.2, minY: 0.4, maxY: 10.5 });
    expect(ocean.minY).toBe(0.4);
    expect(ocean.maxY).toBe(10.5);
  });

  it("returns permanent Opsi A sweet-spot quality profile with shadows disabled", () => {
    const q = getQualityProfile();
    expect(q.terrainSegments).toBeLessThanOrEqual(40);
    expect(q.animCullDist).toBeGreaterThan(q.animFullDist);
    expect(q.shadows).toBe(false);
    expect(q.maxColony).toBeLessThanOrEqual(2);
  });

  it("restricts vocal calls to vocal species only and skips silent fish/insects", () => {
    expect(VOCAL_ANIMAL_IDS.has("harimau-sumatra")).toBe(true);
    expect(VOCAL_ANIMAL_IDS.has("lumba-lumba")).toBe(true);
    expect(VOCAL_ANIMAL_IDS.has("katak-rawa")).toBe(true);
    expect(VOCAL_ANIMAL_IDS.has("ikan-badut")).toBe(false);
    expect(VOCAL_ANIMAL_IDS.has("ikan-arwana")).toBe(false);
    expect(VOCAL_ANIMAL_IDS.has("belalang-sembah")).toBe(false);

    const fakeCtx = {} as AudioContext;
    expect(synthesizeAnimalCall(fakeCtx, "ikan-badut", 1)).toBe(false);
    expect(synthesizeAnimalCall(fakeCtx, "belalang-sembah", 1)).toBe(false);
  });

  it("grounds a creature wrapper so its lowest point sits flush at Y = 0", () => {
    const wrapper = new THREE.Group();
    const inner = new THREE.Group();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2));
    mesh.position.set(1.5, 2.4, -0.8);
    inner.add(mesh);
    wrapper.add(inner);

    groundSkinnedCreatureToY0(wrapper, true);
    const grounded = computeSkinnedLocalBox3(wrapper);
    expect(grounded.min.y).toBeCloseTo(0, 4);
    expect((grounded.min.x + grounded.max.x) * 0.5).toBeCloseTo(0, 4);
    expect((grounded.min.z + grounded.max.z) * 0.5).toBeCloseTo(0, 4);
  });
});
