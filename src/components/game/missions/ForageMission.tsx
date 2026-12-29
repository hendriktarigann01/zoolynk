/**
 * Purpose: Interactive ocean foraging & ecosystem mini-game — collect 3 target foods while avoiding ocean hazards.
 * Caller: MissionPanel
 * Dependencies: lucide-react, ./ChoiceIcon, ../MissionPanel, react
 * Main Exports: ForageMission
 * Side Effects: none.
 */

"use client";

import { Check, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import type { MissionViewProps } from "../MissionPanel";
import { ChoiceIcon } from "./ChoiceIcon";

interface PondBubble {
  id: number;
  label: string;
  isTarget: boolean;
  offsetClass: string;
}

const TARGET_COUNT = 3;

const SLOT_OFFSETS = [
  "-translate-y-1",
  "translate-y-1.5",
  "-translate-y-0.5",
  "translate-y-1",
  "-translate-y-1.5",
  "translate-y-0.5",
];

function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function buildPondBubbles(missionId: string, answer: string, options: string[]): PondBubble[] {
  const distractors = options.filter((o) => o !== answer);
  const items: { label: string; isTarget: boolean }[] = [];
  for (let i = 0; i < TARGET_COUNT; i += 1) {
    items.push({ label: answer, isTarget: true });
  }
  for (let i = 0; i < TARGET_COUNT; i += 1) {
    const label = distractors[i % Math.max(1, distractors.length)] ?? "Batu";
    items.push({ label, isTarget: false });
  }

  let seed = hashSeed(missionId);
  for (let i = items.length - 1; i > 0; i -= 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }

  return items.map((item, idx) => ({
    id: idx,
    label: item.label,
    isTarget: item.isTarget,
    offsetClass: SLOT_OFFSETS[idx % SLOT_OFFSETS.length],
  }));
}

export function ForageMission({ mission, onAnswer, onWrongAttempt }: MissionViewProps) {
  const bubbles = useMemo(
    () => buildPondBubbles(mission.id, mission.answer, mission.options),
    [mission.id, mission.answer, mission.options],
  );
  const [collectedIds, setCollectedIds] = useState<number[]>([]);
  const [warningText, setWarningText] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  function handleTap(bubble: PondBubble) {
    if (done || collectedIds.includes(bubble.id)) return;
    if (!bubble.isTarget) {
      onWrongAttempt?.();
      setWarningText(`Hindari ${bubble.label} — ketuk ${mission.answer}!`);
      return;
    }

    const next = [...collectedIds, bubble.id];
    setCollectedIds(next);
    setWarningText(null);
    if (next.length >= TARGET_COUNT) {
      setDone(true);
      window.setTimeout(() => {
        onAnswer(mission.answer);
      }, 220);
    }
  }

  return (
    <div className="rounded-2xl border-2 border-ink bg-gradient-to-b from-sea/20 to-deep/15 p-3">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className="flex items-center gap-1 text-xs font-extrabold text-deep">
          <Sparkles className="h-3.5 w-3.5 text-coral" />
          <span>Ketuk 3× {mission.answer}</span>
        </span>
        <span className="rounded-full border border-ink bg-white px-2.5 py-0.5 text-xs font-extrabold text-ink">
          {collectedIds.length} / {TARGET_COUNT}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 py-1">
        {bubbles.map((bubble) => {
          const picked = collectedIds.includes(bubble.id);
          return (
            <button
              key={bubble.id}
              type="button"
              disabled={picked || done}
              onClick={() => handleTap(bubble)}
              className={`flex min-h-12 items-center justify-start gap-2 rounded-2xl border-2 border-ink px-2.5 py-2 text-left text-xs font-extrabold leading-tight transition sm:text-sm ${
                bubble.offsetClass
              } ${
                picked
                  ? "scale-95 border-leaf bg-leaf/25 text-ink opacity-70"
                  : "bg-white text-ink shadow-[0_3px_0_0_var(--color-ink)] active:translate-y-0.5"
              }`}
            >
              {picked ? (
                <Check className="h-5 w-5 shrink-0 text-leaf" />
              ) : (
                <ChoiceIcon label={bubble.label} />
              )}
              <span className="min-w-0 flex-1 whitespace-normal break-words">{bubble.label}</span>
            </button>
          );
        })}
      </div>

      {warningText ? (
        <p className="mt-2 text-center text-xs font-bold text-coral">{warningText}</p>
      ) : null}
    </div>
  );
}
