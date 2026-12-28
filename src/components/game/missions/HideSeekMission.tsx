/**
 * Purpose: Interactive 3-round hide-and-seek camouflage mini-game (zero extra voice lines).
 * Caller: MissionPanel
 * Dependencies: lucide-react, ../MissionPanel, react
 * Main Exports: HideSeekMission
 * Side Effects: none.
 */

"use client";

import { Check, Eye, Flower2, Leaf, Shell, Sparkles, Trees, Waves } from "lucide-react";
import { useMemo, useState } from "react";
import { pickDeterministicSlot } from "@/lib/game/mission-select";
import type { MissionViewProps } from "../MissionPanel";

const TOTAL_ROUNDS = 3;
const SPOT_COUNT = 6;

const SPOT_DEFS = [
  { label: "Pohon", Icon: Trees },
  { label: "Daun", Icon: Leaf },
  { label: "Karang", Icon: Shell },
  { label: "Bunga", Icon: Flower2 },
  { label: "Ombak", Icon: Waves },
  { label: "Semak", Icon: Sparkles },
] as const;

export function HideSeekMission({ mission, hintShown, onAnswer }: MissionViewProps) {
  const [round, setRound] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [foundSpot, setFoundSpot] = useState<number | null>(null);

  const hiddenIndex = useMemo(
    () => pickDeterministicSlot(`${mission.id}-${round}`, SPOT_COUNT),
    [mission.id, round],
  );
  const spots = useMemo(
    () =>
      Array.from({ length: SPOT_COUNT }, (_, idx) => {
        const def = SPOT_DEFS[(idx + round) % SPOT_DEFS.length];
        return { id: idx, label: def.label, Icon: def.Icon };
      }),
    [round],
  );

  function handlePick(idx: number) {
    if (foundSpot !== null) return;
    if (idx === hiddenIndex) {
      setFoundSpot(idx);
      setFeedback("Ketemu!");
      window.setTimeout(() => {
        const nextRound = round + 1;
        setFoundSpot(null);
        setFeedback(null);
        if (nextRound >= TOTAL_ROUNDS) {
          onAnswer(mission.answer);
        } else {
          setRound(nextRound);
        }
      }, 360);
      return;
    }
    setFeedback("Bukan di sini, coba tempat lain!");
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 rounded-2xl bg-deep/10 px-3 py-2 text-xs font-extrabold text-deep">
        <span>Ketuk persembunyiannya!</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-sun px-2.5 py-0.5 text-ink">
          <Eye className="h-3.5 w-3.5" />
          Ronde {round + 1}/{TOTAL_ROUNDS}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5 rounded-2xl border-2 border-ink/20 bg-sea/15 p-3">
        {spots.map((spot) => {
          const isHidden = spot.id === hiddenIndex;
          const isFound = foundSpot === spot.id;
          const Icon = spot.Icon;
          return (
            <button
              key={`${round}-${spot.id}`}
              type="button"
              onClick={() => handlePick(spot.id)}
              aria-label={`Periksa ${spot.label}`}
              className={`relative flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border-2 px-2 py-2 text-xs font-extrabold transition active:scale-95 ${
                isFound
                  ? "border-leaf bg-leaf/30 text-ink shadow-[0_3px_0_0_var(--color-ink)]"
                  : isHidden
                    ? hintShown
                      ? "animate-bounce border-sun bg-sun/40 text-ink ring-2 ring-coral shadow-[0_4px_0_0_var(--color-ink)]"
                      : "animate-pulse border-ink bg-white text-ink shadow-[0_4px_0_0_var(--color-ink)]"
                    : "border-ink/70 bg-white/90 text-deep/80 shadow-[0_4px_0_0_var(--color-ink)]"
              }`}
            >
              {isFound ? (
                <Check className="h-6 w-6 text-deep" />
              ) : (
                <Icon className="h-6 w-6" />
              )}
              <span className="line-clamp-1 text-[11px]">{isFound ? "Ketemu!" : spot.label}</span>
              {isHidden && !isFound ? (
                <span className="absolute top-1 right-1 text-coral" aria-hidden="true">
                  <Eye className="h-3.5 w-3.5" />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {feedback ? (
        <p className="text-center text-xs font-bold text-deep">{feedback}</p>
      ) : null}
    </div>
  );
}
