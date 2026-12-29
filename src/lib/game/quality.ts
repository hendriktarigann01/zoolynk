/**
 * Purpose: Permanent Opsi A sweet-spot 3D performance configuration for smooth FPS across low-end phones and desktop.
 * Caller: Scene, WorldAtmosphere, WorldBackdrop, AmbientLife, AnimalModel
 * Dependencies: none
 * Main Exports: QualityProfile, getQualityProfile
 * Side Effects: none (reads coarse pointer/hardware capabilities only for DPR/antialias cap).
 */

export interface QualityProfile {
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

const MOBILE_SWEET_SPOT: QualityProfile = {
  dpr: [1, 1.2],
  antialias: false,
  terrainSegments: 36,
  particleCount: 70,
  podScale: 0.45,
  maxColony: 2,
  jellyfishCount: 5,
  animFullDist: 18,
  animCullDist: 36,
  shadows: false,
  grassCount: 340,
};

const DESKTOP_SWEET_SPOT: QualityProfile = {
  dpr: [1, 1.35],
  antialias: true,
  terrainSegments: 36,
  particleCount: 90,
  podScale: 0.55,
  maxColony: 2,
  jellyfishCount: 6,
  animFullDist: 22,
  animCullDist: 42,
  shadows: false,
  grassCount: 480,
};

export function getQualityProfile(): QualityProfile {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return DESKTOP_SWEET_SPOT;
  }
  const cores = navigator.hardwareConcurrency ?? 8;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;

  if (coarse || cores <= 4 || mem <= 4) {
    return MOBILE_SWEET_SPOT;
  }
  return DESKTOP_SWEET_SPOT;
}
