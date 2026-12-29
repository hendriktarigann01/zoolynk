/**
 * Purpose: Interactive 3-round biome-aware hide-and-seek camouflage mini-game (zero extra voice lines).
 * Caller: MissionPanel
 * Dependencies: lucide-react, ../MissionPanel, react
 * Main Exports: HideSeekMission
 * Side Effects: none.
 */

"use client";

import {
  Check,
  Eye,
  Flower2,
  Leaf,
  Mountain,
  Shell,
  Sparkles,
  Trees,
  Waves,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState } from "react";
import { pickDeterministicSlot } from "@/lib/game/mission-select";
import type { MissionViewProps } from "../MissionPanel";

const TOTAL_ROUNDS = 3;
const SPOT_COUNT = 6;

interface SpotDef {
  label: string;
  Icon: LucideIcon;
}

const REGION_SPOTS: Record<string, readonly SpotDef[]> = {
  "terumbu-karang": [
    { label: "Karang", Icon: Shell },
    { label: "Anemon", Icon: Flower2 },
    { label: "Lamun", Icon: Leaf },
    { label: "Batu Laut", Icon: Mountain },
    { label: "Ombak", Icon: Waves },
    { label: "Celah", Icon: Sparkles },
  ],
  "hutan-tropis-asia": [
    { label: "Semak", Icon: Sparkles },
    { label: "Pohon", Icon: Trees },
    { label: "Dedaunan", Icon: Leaf },
    { label: "Bunga", Icon: Flower2 },
    { label: "Batu Lumut", Icon: Mountain },
    { label: "Rumpun", Icon: Trees },
  ],
  "sungai-danau-rawa": [
    { label: "Teratai", Icon: Flower2 },
    { label: "Akar Bakau", Icon: Trees },
    { label: "Rumput Air", Icon: Leaf },
    { label: "Arus", Icon: Waves },
    { label: "Batu Kali", Icon: Mountain },
    { label: "Semak Rawa", Icon: Sparkles },
  ],
};

export function HideSeekMission({
  mission,
  regionId,
  hintShown,
  onAnswer,
  onWrongAttempt,
}: MissionViewProps) {
  const [round, setRound] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [foundSpot, setFoundSpot] = useState<number | null>(null);
  const [checkedWrong, setCheckedWrong] = useState<number[]>([]);

  const spotPool = REGION_SPOTS[regionId ?? ""] ?? REGION_SPOTS["hutan-tropis-asia"];
  const hiddenIndex = useMemo(
    () => pickDeterministicSlot(`${mission.id}-${round}`, SPOT_COUNT),
    [mission.id, round],
  );
  const spots = useMemo(
    () =>
      Array.from({ length: SPOT_COUNT }, (_, idx) => {
        const def = spotPool[(idx + round) % spotPool.length];
        return { id: idx, label: def.label, Icon: def.Icon };
      }),
    [round, spotPool],
  );

  function handlePick(idx: number) {
    if (foundSpot !== null || checkedWrong.includes(idx)) return;
    if (idx === hiddenIndex) {
      setFoundSpot(idx);
      setFeedback("Ketemu!");
      window.setTimeout(() => {
        const nextRound = round + 1;
        setFoundSpot(null);
        setFeedback(null);
        setCheckedWrong([]);
        if (nextRound >= TOTAL_ROUNDS) {
          onAnswer(mission.answer);
        } else {
          setRound(nextRound);
        }
      }, 360);
      return;
    }
    setCheckedWrong((prev) => [...prev, idx]);
    onWrongAttempt?.();
    setFeedback("Belum di sini, coba periksa tempat lain!");
  }

  const rowClue = hiddenIndex < 3 ? "baris atas" : "baris bawah";

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 rounded-2xl bg-deep/10 px-3 py-2 text-xs font-extrabold text-deep">
        <span>Periksa tempat sembunyi!</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-sun px-2.5 py-0.5 text-ink">
          <Eye className="h-3.5 w-3.5" />
          Ronde {round + 1}/{TOTAL_ROUNDS}
        </span>
      </div>

      {hintShown && foundSpot === null ? (
        <p className="rounded-xl border border-sun bg-sun/30 px-3 py-1.5 text-center text-xs font-extrabold text-ink">
          Petunjuk: Coba periksa di {rowClue}!
        </p>
      ) : null}

      <div className="grid grid-cols-3 gap-2.5 rounded-2xl border-2 border-ink/20 bg-sea/15 p-3">
        {spots.map((spot) => {
          const isFound = foundSpot === spot.id;
          const isCheckedWrong = checkedWrong.includes(spot.id);
          const Icon = spot.Icon;
          return (
            <button
              key={`${round}-${spot.id}`}
              type="button"
              disabled={isCheckedWrong || foundSpot !== null}
              onClick={() => handlePick(spot.id)}
              aria-label={`Periksa ${spot.label}`}
              className={`relative flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border-2 px-2 py-2 text-xs font-extrabold transition active:scale-95 ${
                isFound
                  ? "border-leaf bg-leaf/30 text-ink shadow-[0_3px_0_0_var(--color-ink)]"
                  : isCheckedWrong
                    ? "border-ink/25 bg-white/50 text-deep/40"
                    : "border-ink/80 bg-white text-ink shadow-[0_4px_0_0_var(--color-ink)]"
              }`}
            >
              {isFound ? <Check className="h-6 w-6 text-deep" /> : <Icon className="h-6 w-6" />}
              <span className="line-clamp-1 type-caption">
                {isFound ? "Ketemu!" : isCheckedWrong ? "Kosong" : spot.label}
              </span>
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
