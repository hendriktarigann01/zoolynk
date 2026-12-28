/**
 * Purpose: Unit tests for GLB inspection and region budget rules (PRD §13).
 * Caller: vitest run
 * Dependencies: node:fs, node:path, ../src/lib/content/budget, vitest
 * Main Exports: none.
 * Side Effects: reads public/assets/terumbu-karang/ikan-badut.glb.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  evaluateRegionBudget,
  inspectGlbBuffer,
  MAX_MODEL_TRIANGLES,
  MAX_REGION_BYTES,
} from "../src/lib/content/budget";

describe("budget", () => {
  it("inspects downloaded ikan-badut.glb with animations and within triangle budget", () => {
    const buf = readFileSync(resolve("public/assets/terumbu-karang/ikan-badut.glb"));
    const info = inspectGlbBuffer(buf);
    expect(info.bytes).toBeLessThan(1_048_576);
    expect(info.triangles).toBeGreaterThan(100);
    expect(info.triangles).toBeLessThanOrEqual(MAX_MODEL_TRIANGLES);
    expect(info.animations).toContain("SWIM");
  });

  it("flags models exceeding triangle limit or regions exceeding 8 MB", () => {
    const result = evaluateRegionBudget([
      { path: "terumbu-karang/heavy.glb", bytes: MAX_REGION_BYTES, triangles: 12_000 },
    ]);
    expect(result.errors).toHaveLength(2);
  });
});
