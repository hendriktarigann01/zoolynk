/**
 * Purpose: Biome-agnostic circular minimap button and full-map modal showing player, zone labels, and animal status.
 * Caller: PlayClient
 * Dependencies: lucide-react, react, ../../lib/game/world-math, ../../lib/game/worlds/types
 * Main Exports: WorldMap, MapAnimalPoint, MapPlayerPoint
 * Side Effects: none.
 */

"use client";

import { X } from "lucide-react";
import type { MouseEvent } from "react";
import { clampToRadius } from "@/lib/game/world-math";
import type { WorldConfig } from "@/lib/game/worlds/types";

export interface MapAnimalPoint {
  id: string;
  name: string;
  zoneName: string;
  x: number;
  y: number;
  z: number;
  collected: boolean;
}

export interface MapPlayerPoint {
  x: number;
  y: number;
  z: number;
  yaw: number;
}

interface WorldMapProps {
  world: WorldConfig;
  player: MapPlayerPoint;
  animals: MapAnimalPoint[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigateTo: (x: number, z: number, y?: number) => void;
}

function project(wx: number, wz: number, cx: number, cy: number, radiusPx: number, worldRadius: number) {
  return {
    mx: cx + (wx / worldRadius) * radiusPx,
    my: cy + (wz / worldRadius) * radiusPx,
  };
}

export function WorldMap({ world, player, animals, open, onOpenChange, onNavigateTo }: WorldMapProps) {
  const collectedCount = animals.filter((a) => a.collected).length;
  const uncollectedCount = animals.length - collectedCount;
  const arrowDeg = 180 - (player.yaw * 180) / Math.PI;
  const miniPlayer = project(player.x, player.z, 50, 50, 42, world.worldRadius);
  const fullPlayer = project(player.x, player.z, 160, 160, 136, world.worldRadius);

  const sortedAnimals = [...animals].sort((a, b) => Number(a.collected) - Number(b.collected));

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
        className="pointer-events-auto h-20 w-20 shrink-0 rounded-full p-0 drop-shadow-[0_4px_0_var(--color-ink)] transition active:translate-y-0.5 sm:h-24 sm:w-24"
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
          {animals.map((a) => {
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
            <path d="M0 -8 L6 7 L0 3.5 L-6 7 Z" fill="#ffd15c" stroke="#072a3a" strokeWidth="2" />
          </g>
        </svg>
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
                return (
                  <text
                    key={zone.name}
                    x={pt.mx}
                    y={pt.my}
                    textAnchor="middle"
                    fill="#f4fbf8"
                    fillOpacity="0.78"
                    fontSize="10"
                    fontWeight="700"
                  >
                    {zone.name}
                  </text>
                );
              })}

              {animals.map((a) => {
                const pt = project(a.x, a.z, 160, 160, 136, world.worldRadius);
                return (
                  <g
                    key={a.id}
                    transform={`translate(${pt.mx} ${pt.my})`}
                    onClick={(event) => {
                      event.stopPropagation();
                      onNavigateTo(a.x, a.z, a.y);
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

            <div className="mt-3 grid grid-cols-2 gap-2">
              {sortedAnimals.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => onNavigateTo(a.x, a.z, a.y)}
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
                  <span className="shrink-0 text-[10px] font-extrabold text-deep/70">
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
}
