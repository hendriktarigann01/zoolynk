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
import { ChoiceOptionList } from "./ChoiceOptionList";

export function SoundMission({ choices, onAnswer, onListen, lastChoice }: MissionViewProps) {
  return (
    <div className="flex flex-col gap-3">
      <BigButton tone="sea" className="min-h-13 w-full text-lg" onClick={() => onListen?.()}>
        Dengarkan
      </BigButton>
      <ChoiceOptionList choices={choices} onAnswer={onAnswer} lastChoice={lastChoice} />
    </div>
  );
}
