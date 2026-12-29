/**
 * Purpose: Interactive 3-step biome-aware trail-following mini-game guiding animal safely (zero extra voice lines).
 * Caller: MissionPanel
 * Dependencies: lucide-react, ../MissionPanel, react
 * Main Exports: TrailGuideMission
 * Side Effects: none.
 */

"use client";

import { Check, Compass, Footprints, Heart } from "lucide-react";
import { useMemo, useState } from "react";
import { pickDeterministicSlot } from "@/lib/game/mission-select";
import type { MissionViewProps } from "../MissionPanel";

const TOTAL_STEPS = 3;

const REGION_SAFE_PATHS: Record<string, readonly [string, string, string]> = {
  "terumbu-karang": ["Arus Tenang", "Celah Karang", "Pasir Bersih"],
  "hutan-tropis-asia": ["Jalan Setapak", "Rerumputan Rata", "Jembatan Akar"],
  "sungai-danau-rawa": ["Air Tenang", "Tepian Dangkal", "Aliran Teduh"],
};

const REGION_HAZARDS: Record<string, readonly [string, string, string]> = {
  "terumbu-karang": ["Arus Deras", "Jaring Sampah", "Karang Tajam"],
  "hutan-tropis-asia": ["Semak Duri", "Kayu Tumbang", "Batu Licin"],
  "sungai-danau-rawa": ["Pusaran Air", "Sampah Plastik", "Lumpur Dalam"],
};

export function TrailGuideMission({
  mission,
  regionId,
  hintShown,
  onAnswer,
  onWrongAttempt,
}: MissionViewProps) {
  const [step, setStep] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const safePaths = REGION_SAFE_PATHS[regionId ?? ""] ?? REGION_SAFE_PATHS["hutan-tropis-asia"];
  const hazards = REGION_HAZARDS[regionId ?? ""] ?? REGION_HAZARDS["hutan-tropis-asia"];

  const tiles = useMemo(() => {
    const safeSlot = pickDeterministicSlot(`${mission.id}-${step}`, 3);
    const safeLabel = safePaths[step % safePaths.length];
    return [0, 1, 2].map((slot) => {
      const isSafe = slot === safeSlot;
      const label = isSafe ? safeLabel : hazards[(slot + step) % hazards.length];
      return { slot, isSafe, label };
    });
  }, [mission.id, step, safePaths, hazards]);

  function handleStep(isSafe: boolean) {
    if (done) return;
    if (isSafe) {
      const next = step + 1;
      setFeedback("Langkah tepat!");
      if (next >= TOTAL_STEPS) {
        setDone(true);
        window.setTimeout(() => onAnswer(mission.answer), 360);
      } else {
        setStep(next);
      }
      return;
    }
    onWrongAttempt?.();
    setFeedback("Ada rintangan! Pilih jalur yang aman.");
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 rounded-2xl bg-deep/10 px-3 py-2 text-xs font-extrabold text-deep">
        <span>Ikuti jalur aman!</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-sun px-2.5 py-0.5 text-ink">
          <Footprints className="h-3.5 w-3.5" />
          Langkah {Math.min(step + 1, TOTAL_STEPS)}/{TOTAL_STEPS}
        </span>
      </div>

      <div className="flex items-center justify-between gap-1.5 rounded-2xl border-2 border-ink/20 bg-sea/15 px-3 py-2.5">
        {Array.from({ length: TOTAL_STEPS }, (_, idx) => {
          const cleared = done || idx < step;
          return (
            <div
              key={idx}
              className={`flex h-9 flex-1 items-center justify-center rounded-xl border-2 text-xs font-extrabold transition ${
                cleared
                  ? "border-leaf bg-leaf/35 text-ink"
                  : idx === step
                    ? "border-sun bg-sun/45 text-ink"
                    : "border-ink/25 bg-white/70 text-deep/45"
              }`}
            >
              {cleared ? <Check className="h-4 w-4" /> : <Footprints className="h-4 w-4" />}
            </div>
          );
        })}
        <div
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 ${
            done ? "border-coral bg-coral text-white" : "border-ink bg-white text-coral"
          }`}
          aria-label="Tujuan aman"
        >
          <Heart className="h-5 w-5" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {tiles.map((tile) => (
          <button
            key={`${step}-${tile.slot}`}
            type="button"
            onClick={() => handleStep(tile.isSafe)}
            className={`flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 px-2 py-2 text-xs font-extrabold shadow-[0_4px_0_0_var(--color-ink)] transition active:scale-95 ${
              tile.isSafe && hintShown
                ? "border-sun bg-sun/35 text-ink ring-2 ring-coral"
                : "border-ink bg-white text-ink"
            }`}
          >
            <Compass className="h-6 w-6 text-sea" />
            <span className="line-clamp-2 text-center type-caption leading-tight">{tile.label}</span>
          </button>
        ))}
      </div>

      {feedback ? (
        <p className="text-center text-xs font-bold text-deep">{feedback}</p>
      ) : null}
    </div>
  );
}
