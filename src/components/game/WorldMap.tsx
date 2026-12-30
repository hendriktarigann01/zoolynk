/**
 * Purpose: Biome-agnostic circular minimap button and full-map modal polling ref positions locally without triggering parent PlayClient re-renders.
 * Caller: PlayClient
 * Dependencies: lucide-react, react, ../../lib/game/types, ../../lib/game/world-math, ../../lib/game/worlds/types
 * Main Exports: WorldMap
 * Side Effects: polls live ref positions at 300ms (minimap) or 150ms (full map open).
 */

"use client";

import { X } from "lucide-react";
import { memo, useEffect, useMemo, useState, type MouseEvent, type MutableRefObject } from "react";
import type * as THREE from "three";
import type { Animal, CollectionEntry } from "@/lib/game/types";
import { animalOrbitPosition, clampToRadius } from "@/lib/game/world-math";
import type { WorldConfig } from "@/lib/game/worlds/types";

interface WorldMapProps {
  world: WorldConfig;
  animals: Animal[];
  collection: Record<string, CollectionEntry>;
  playerPosRef: MutableRefObject<THREE.Vector3>;
  playerYawRef: MutableRefObject<number>;
  animalPositionsRef: MutableRefObject<Record<string, [number, number, number]>>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigateTo: (x: number, z: number, y?: number, animalId?: string) => void;
}

function project(wx: number, wz: number, cx: number, cy: number, radiusPx: number, worldRadius: number) {
  return {
    mx: cx + (wx / worldRadius) * radiusPx,
    my: cy + (wz / worldRadius) * radiusPx,
  };
}

export const WorldMap = memo(function WorldMap({
  world,
  animals,
  collection,
  playerPosRef,
  playerYawRef,
  animalPositionsRef,
  open,
  onOpenChange,
  onNavigateTo,
}: WorldMapProps) {
  const [, setTick] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTick((t) => (t + 1) % 100000);
    }, open ? 150 : 300);
    return () => window.clearInterval(interval);
  }, [open]);

  const player = {
    x: playerPosRef.current.x,
    y: playerPosRef.current.y,
    z: playerPosRef.current.z,
    yaw: playerYawRef.current,
  };

  const mapAnimals = animals.map((item) => {
    const pos =
      animalPositionsRef.current[item.id] ??
      animalOrbitPosition(world.habitats[item.id], 0, world.worldRadius);
    return {
      id: item.id,
      name: item.name,
      x: pos[0],
      y: pos[1],
      z: pos[2],
      collected: Boolean(collection[item.id]),
    };
  });

  const collectedCount = mapAnimals.filter((a) => a.collected).length;
  const uncollectedCount = mapAnimals.length - collectedCount;
  const arrowDeg = 180 - (player.yaw * 180) / Math.PI;
  const miniPlayer = project(player.x, player.z, 50, 50, 42, world.worldRadius);
  const fullPlayer = project(player.x, player.z, 160, 160, 136, world.worldRadius);

  const sortedAnimals = useMemo(
    () => [...mapAnimals].sort((a, b) => Number(a.collected) - Number(b.collected)),
    // Re-sort only when collection ownership changes or modal opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [collection, animals, open],
  );

  function handleFullMapClick(event: MouseEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const svgX = ((event.clientX - rect.left) / rect.width) * 320;
    const svgY = ((event.clientY - rect.top) / rect.height) * 320;
    const rawX = ((svgX - 160) / 136) * world.worldRadius;
    const rawZ = ((svgY - 160) / 136) * world.worldRadius;
    const clamped = clampToRadius(rawX, rawZ, world.worldRadius);
    onNavigateTo(clamped.x, clamped.z);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => onOpenChange(true)}
        aria-label={`Buka ${world.mapTitle.toLowerCase()}`}
        className="pointer-events-auto relative h-20 w-20 shrink-0 rounded-full p-0 drop-shadow-[0_4px_0_var(--color-ink)] transition active:translate-y-0.5 sm:h-24 sm:w-24"
      >
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
          <circle cx="50" cy="50" r="47" fill={world.mapWaterColor} stroke="#072a3a" strokeWidth="4.5" />
          <circle
            cx="50"
            cy="50"
            r="31"
            fill="none"
            stroke={world.mapRingColor}
            strokeOpacity="0.35"
            strokeWidth="1.8"
            strokeDasharray="4 4"
          />
          <circle
            cx="50"
            cy="50"
            r="16"
            fill="none"
            stroke={world.mapRingColor}
            strokeOpacity="0.25"
            strokeWidth="1.5"
            strokeDasharray="3 4"
          />
          {mapAnimals.map((a) => {
            const pt = project(a.x, a.z, 50, 50, 42, world.worldRadius);
            return a.collected ? (
              <circle key={a.id} cx={pt.mx} cy={pt.my} r="3.6" fill="#3f9d63" />
            ) : (
              <circle
                key={a.id}
                cx={pt.mx}
                cy={pt.my}
                r="4.8"
                fill="#ff6b4a"
                stroke="#f4fbf8"
                strokeWidth="1.5"
              />
            );
          })}
          <g transform={`translate(${miniPlayer.mx} ${miniPlayer.my}) rotate(${Math.round(arrowDeg)})`}>
            <circle r="10.5" fill="#072a3a" fillOpacity="0.4" />
            <path
              d="M0 -9.5 L7 8 L0 4 L-7 8 Z"
              fill="#ffd15c"
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </g>
        </svg>
        <span className="pointer-events-none absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full border border-ink bg-foam px-2 py-0.5 text-xs font-extrabold leading-none text-ink">
          Peta
        </span>
      </button>

      {open ? (
        <div
          className="pointer-events-auto fixed inset-0 z-40 grid place-items-center bg-ink/80 p-4"
          onClick={() => onOpenChange(false)}
        >
          <div
            className="zoolynk-scroll max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-[2rem] border-2 border-ink bg-foam p-4 shadow-[0_8px_0_0_var(--color-ink)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-lg font-extrabold text-ink">{world.mapTitle}</p>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="flex min-h-10 items-center gap-1 rounded-full border-2 border-ink bg-white px-4 text-sm font-bold text-ink"
              >
                <X className="h-4 w-4" />
                <span>Tutup</span>
              </button>
            </div>

            <svg
              viewBox="0 0 320 320"
              onClick={handleFullMapClick}
              className="mx-auto aspect-square w-full max-w-[290px] cursor-pointer touch-none"
              role="img"
              aria-label={`Peta interaktif ${world.name}`}
            >
              <circle cx="160" cy="160" r="146" fill={world.mapWaterColor} stroke="#072a3a" strokeWidth="4" />
              <circle
                cx="160"
                cy="160"
                r="102"
                fill="none"
                stroke={world.mapRingColor}
                strokeOpacity="0.28"
                strokeWidth="2"
                strokeDasharray="6 6"
              />
              <circle
                cx="160"
                cy="160"
                r="54"
                fill="none"
                stroke={world.mapRingColor}
                strokeOpacity="0.28"
                strokeWidth="2"
                strokeDasharray="6 6"
              />

              {world.zones.map((zone) => {
                const pt = project(zone.x, zone.z, 160, 160, 136, world.worldRadius);
                const pillWidth = Math.max(66, zone.name.length * 6.8 + 18);
                const lx = Math.max(
                  pillWidth / 2 + 12,
                  Math.min(320 - pillWidth / 2 - 12, pt.mx),
                );
                const ly = Math.max(34, Math.min(286, pt.my));
                return (
                  <g key={zone.name} className="pointer-events-none">
                    <rect
                      x={lx - pillWidth / 2}
                      y={ly - 10}
                      width={pillWidth}
                      height={18}
                      rx={9}
                      fill="#072a3a"
                      fillOpacity="0.72"
                    />
                    <text
                      x={lx}
                      y={ly + 2.5}
                      textAnchor="middle"
                      fill="#f4fbf8"
                      fontSize="10"
                      fontWeight="700"
                    >
                      {zone.name}
                    </text>
                  </g>
                );
              })}

              {mapAnimals.map((a) => {
                const pt = project(a.x, a.z, 160, 160, 136, world.worldRadius);
                return (
                  <g
                    key={a.id}
                    transform={`translate(${pt.mx} ${pt.my})`}
                    onClick={(event) => {
                      event.stopPropagation();
                      const live = animalPositionsRef.current[a.id];
                      onNavigateTo(live?.[0] ?? a.x, live?.[2] ?? a.z, live?.[1] ?? a.y, a.id);
                    }}
                    className="cursor-pointer"
                  >
                    {a.collected ? (
                      <>
                        <circle r="7" fill="#3f9d63" stroke="#f4fbf8" strokeWidth="2" />
                        <path
                          d="M-3 0.2 L-0.8 2.4 L3.4 -2.2"
                          fill="none"
                          stroke="#f4fbf8"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </>
                    ) : (
                      <>
                        <circle r="8" fill="#ff6b4a" stroke="#f4fbf8" strokeWidth="2" />
                        <circle r="2.2" fill="#f4fbf8" />
                      </>
                    )}
                  </g>
                );
              })}

              <g transform={`translate(${fullPlayer.mx} ${fullPlayer.my}) rotate(${Math.round(arrowDeg)})`}>
                <path
                  d="M0 -11 L8 9 L0 4.5 L-8 9 Z"
                  fill="#ffd15c"
                  stroke="#072a3a"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
              </g>
            </svg>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-deep">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 rounded-sm border border-ink bg-sun" />
                Posisimu
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 rounded-full border border-ink bg-coral" />
                Belum ({uncollectedCount})
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 rounded-full border border-ink bg-leaf" />
                Sudah ({collectedCount})
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {sortedAnimals.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    const live = animalPositionsRef.current[a.id];
                    onNavigateTo(live?.[0] ?? a.x, live?.[2] ?? a.z, live?.[1] ?? a.y, a.id);
                  }}
                  className="flex min-h-10 items-center justify-between gap-2 rounded-2xl border-2 border-ink bg-white px-2.5 py-1.5 text-left text-xs font-bold text-ink"
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        a.collected ? "bg-leaf" : "bg-coral"
                      }`}
                    />
                    <span className="truncate">{a.name}</span>
                  </span>
                  <span className="shrink-0 text-xs font-extrabold text-deep/70">
                    {a.collected ? "Sudah" : "Belum"}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
});
