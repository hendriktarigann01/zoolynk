/**
 * Purpose: Adaptive 3D rendering quality tier for 2026 low-end mobile devices vs desktop GPUs.
 * Caller: Scene, WorldAtmosphere, AmbientLife, AnimalModel
 * Dependencies: none.
 * Main Exports: QualityProfile, getQualityProfile
 * Side Effects: none (reads navigator/window capabilities).
 */

export interface QualityProfile {
  tier: "low" | "high";
  dpr: number | [number, number];
  antialias: boolean;
  terrainSegments: number;
  particleCount: number;
  podScale: number;
  maxColony: number;
  jellyfishCount: number;
  animFullDist: number;
  animCullDist: number;
  shadows: boolean;
  grassCount: number;
}

const HIGH_PROFILE: QualityProfile = {
  tier: "high",
  dpr: [1, 1.5],
  antialias: true,
  terrainSegments: 48,
  particleCount: 200,
  podScale: 0.75,
  maxColony: 3,
  jellyfishCount: 8,
  animFullDist: 28,
  animCullDist: 52,
  shadows: true,
  grassCount: 1600,
};

const LOW_PROFILE: QualityProfile = {
  tier: "low",
  dpr: 1,
  antialias: false,
  terrainSegments: 44,
  particleCount: 110,
  podScale: 0.5,
  maxColony: 2,
  jellyfishCount: 5,
  animFullDist: 22,
  animCullDist: 42,
  shadows: false,
  grassCount: 650,
};

export function getQualityProfile(): QualityProfile {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return HIGH_PROFILE;
  }
  const cores = navigator.hardwareConcurrency ?? 8;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  const smallViewport = Math.min(window.innerWidth, window.innerHeight) < 900;

  if (cores <= 4 || mem <= 4 || (coarse && smallViewport)) {
    return LOW_PROFILE;
  }
  return HIGH_PROFILE;
}
