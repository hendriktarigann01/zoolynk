/**
 * Purpose: "Antar ke induk" — guide a young animal back to its parent (PRD §5).
 * Caller: MissionPanel
 * Dependencies: ../../ui/BigButton, ./ChoiceIcon, react
 * Main Exports: ParentMission
 * Side Effects: none.
 */

"use client";

import { BigButton } from "@/components/ui/BigButton";
import type { MissionViewProps } from "../MissionPanel";
import { ChoiceIcon } from "./ChoiceIcon";

export function ParentMission({ choices, onAnswer, lastChoice }: MissionViewProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3">
        {choices.map((choice) => (
          <BigButton
            key={choice}
            tone={lastChoice === choice ? "coral" : "plain"}
            className="flex items-center justify-center gap-2 px-4 text-lg"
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
