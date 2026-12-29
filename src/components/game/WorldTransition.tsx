/**
 * Purpose: Tactile biome expedition preloader — tracks real GLB & shader warmup progress before gameplay starts.
 * Caller: PlayClient
 * Dependencies: react, ../../lib/game/worlds/types
 * Main Exports: WorldTransition
 * Side Effects: none.
 */

"use client";

import type { WorldConfig } from "@/lib/game/worlds/types";

interface WorldTransitionProps {
  visible: boolean;
  world: WorldConfig;
  progress?: number;
  stageLabel?: string;
}

function VehicleSilhouette({ worldId }: { worldId: string }) {
  if (worldId === "hutan-tropis-asia") {
    // Explorer Quad-Drone
    return (
      <svg viewBox="0 0 64 40" className="h-9 w-14" aria-hidden="true">
        <rect x="18" y="14" width="28" height="14" rx="7" fill="#ffd15c" stroke="#0e2530" strokeWidth="2.5" />
        <circle cx="32" cy="21" r="4.5" fill="#1c8ea3" stroke="#0e2530" strokeWidth="2" />
        <line x1="18" y1="18" x2="8" y2="10" stroke="#0e2530" strokeWidth="3" strokeLinecap="round" />
        <line x1="46" y1="18" x2="56" y2="10" stroke="#0e2530" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="8" cy="9" rx="7" ry="2.2" fill="#f4fbf8" stroke="#0e2530" strokeWidth="2" />
        <ellipse cx="56" cy="9" rx="7" ry="2.2" fill="#f4fbf8" stroke="#0e2530" strokeWidth="2" />
      </svg>
    );
  }
  if (worldId === "sungai-danau-rawa") {
    // Explorer Riverboat
    return (
      <svg viewBox="0 0 64 40" className="h-9 w-14" aria-hidden="true">
        <path
          d="M8 22 H56 L48 33 H16 Z"
          fill="#f4fbf8"
          stroke="#0e2530"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <rect x="22" y="14" width="18" height="8" rx="3" fill="#ff6b4a" stroke="#0e2530" strokeWidth="2.2" />
        <circle cx="31" cy="18" r="2.2" fill="#ffd15c" />
      </svg>
    );
  }
  // Explorer Submarine (Terumbu Karang)
  return (
    <svg viewBox="0 0 64 40" className="h-9 w-14" aria-hidden="true">
      <path d="M26 11 V6 H33" fill="none" stroke="#0e2530" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="14" y="12" width="36" height="18" rx="9" fill="#ffd15c" stroke="#0e2530" strokeWidth="2.5" />
      <circle cx="36" cy="21" r="4.5" fill="#7ae6f5" stroke="#0e2530" strokeWidth="2" />
      <circle cx="24" cy="21" r="2.5" fill="#7ae6f5" stroke="#0e2530" strokeWidth="1.8" />
      <path d="M10 17 L14 21 L10 25 Z" fill="#ff6b4a" stroke="#0e2530" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export function WorldTransition({
  visible,
  world,
  progress = 0,
  stageLabel = "Menyiapkan dunia 3D...",
}: WorldTransitionProps) {
  const pct = Math.max(4, Math.min(100, Math.round(progress)));

  return (
    <div
      aria-hidden={!visible}
      style={{
        background: `linear-gradient(160deg, ${world.skyColors[2]}, ${world.skyColors[1]}, ${world.skyColors[0]})`,
      }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-foam transition-opacity duration-500 ${
        visible ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div className="w-full max-w-xs rounded-[2rem] border-2 border-ink bg-foam/95 p-6 text-ink shadow-[0_8px_0_0_var(--color-ink)]">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="rounded-full border border-ink bg-sun px-3 py-0.5 text-xs font-extrabold text-ink">
            {world.name}
          </span>
          <span className="text-sm font-extrabold tabular-nums text-sea">{pct}%</span>
        </div>

        <p className="mb-5 text-lg font-extrabold leading-tight text-ink">{world.transitionText}</p>

        <div className="relative mb-3 pt-8">
          <div
            className="absolute top-0 -translate-x-1/2 transition-all duration-200 ease-out"
            style={{ left: `${Math.min(90, Math.max(10, pct))}%` }}
          >
            <VehicleSilhouette worldId={world.id} />
          </div>
          <div className="h-4 w-full overflow-hidden rounded-full border-2 border-ink bg-ink/10">
            <div
              className="h-full rounded-full bg-coral transition-all duration-200 ease-out"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <p className="text-center text-xs font-bold text-deep/75">{stageLabel}</p>
      </div>
    </div>
  );
}
