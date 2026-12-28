/**
 * Purpose: "Petak umpet kamuflase" — find the hidden animal (PRD §5).
 * Caller: MissionPanel
 * Dependencies: ../../ui/BigButton, ./ChoiceIcon, react
 * Main Exports: CamouflageMission
 * Side Effects: none.
 */

"use client";

import { BigButton } from "@/components/ui/BigButton";
import type { MissionViewProps } from "../MissionPanel";
import { ChoiceIcon } from "./ChoiceIcon";

export function CamouflageMission({ choices, onAnswer, lastChoice }: MissionViewProps) {
  return (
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
  );
}
