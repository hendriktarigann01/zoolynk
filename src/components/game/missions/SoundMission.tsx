/**
 * Purpose: "Tebak suara" — pick which animal owns the sound (PRD §5).
 * Caller: MissionPanel
 * Dependencies: ../../ui/BigButton, ./ChoiceIcon, react
 * Main Exports: SoundMission
 * Side Effects: none.
 */

"use client";

import { BigButton } from "@/components/ui/BigButton";
import type { MissionViewProps } from "../MissionPanel";
import { ChoiceIcon } from "./ChoiceIcon";

export function SoundMission({ choices, onAnswer, onListen, lastChoice }: MissionViewProps) {
  return (
    <div className="flex flex-col gap-3">
      <BigButton tone="sea" className="min-h-14 w-full text-lg" onClick={() => onListen?.()}>
        Dengarkan
      </BigButton>
      <div className="grid grid-cols-2 gap-3">
        {choices.map((choice) => (
          <BigButton
            key={choice}
            tone={lastChoice === choice ? "coral" : "plain"}
            className="flex items-center justify-center gap-2 px-3 text-lg"
            onClick={() => onAnswer(choice)}
          >
            <ChoiceIcon label={choice} />
            <span>{choice}</span>
          </BigButton>
        ))}
      </div>
    </div>
  );
}
