/**
 * Purpose: Full-width single-column quiz option list so multi-word answers never clip or overflow on small phones (e.g. 375px).
 * Caller: ChoiceMission, CamouflageMission, SoundMission, ParentMission, TrackMission
 * Dependencies: ../../ui/BigButton, ./ChoiceIcon, react
 * Main Exports: ChoiceOptionList
 * Side Effects: none.
 */

"use client";

import { BigButton } from "@/components/ui/BigButton";
import { ChoiceIcon } from "./ChoiceIcon";

interface ChoiceOptionListProps {
  choices: string[];
  lastChoice?: string | null;
  onAnswer: (choice: string) => void;
}

export function ChoiceOptionList({ choices, lastChoice, onAnswer }: ChoiceOptionListProps) {
  return (
    <div className="grid grid-cols-1 gap-2.5">
      {choices.map((choice) => (
        <BigButton
          key={choice}
          tone={lastChoice === choice ? "coral" : "plain"}
          className="flex min-h-13 w-full items-center justify-start gap-3 px-4 py-2.5 text-left text-base leading-snug"
          onClick={() => onAnswer(choice)}
        >
          <ChoiceIcon label={choice} />
          <span className="min-w-0 flex-1 whitespace-normal break-words">{choice}</span>
        </BigButton>
      ))}
    </div>
  );
}
