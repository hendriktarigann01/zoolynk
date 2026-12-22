/**
 * Purpose: "Tebak suara" — pick which animal owns the sound (PRD §5).
 * Caller: MissionPanel
 * Dependencies: ../../ui/BigButton, react
 * Main Exports: SoundMission
 * Side Effects: none.
 *
 * Audio nyata belum ada (aset di-skip), jadi suara dimodelkan sebagai
 * tombol dengarkan yang memutar narasi TTS; misi ini juga hanya ditawarkan
 * untuk hewan yang punya aset audio (lihat requires).
 */

"use client";

import { useMemo } from "react";
import { BigButton } from "@/components/ui/BigButton";
import type { MissionViewProps } from "../MissionPanel";

export function SoundMission({ mission, onAnswer, lastChoice }: MissionViewProps) {
  const choices = useMemo(() => mission.options, [mission.options]);

  return (
    <div className="flex flex-col gap-3">
      <BigButton tone="sea" className="min-h-14 w-full text-lg" onClick={() => undefined}>
        Dengarkan
      </BigButton>
      <div className="grid grid-cols-2 gap-3">
        {choices.map((choice) => (
          <BigButton
            key={choice}
            tone={lastChoice === choice ? "coral" : "plain"}
            onClick={() => onAnswer(choice)}
          >
            {choice}
          </BigButton>
        ))}
      </div>
    </div>
  );
}
