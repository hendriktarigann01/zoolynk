/**
 * Purpose: "Antar ke induk" — guide a young animal back to its parent (PRD §5).
 * Caller: MissionPanel
 * Dependencies: ../../ui/BigButton, react
 * Main Exports: ParentMission
 * Side Effects: none.
 */

"use client";

import { useMemo } from "react";
import { BigButton } from "@/components/ui/BigButton";
import type { MissionViewProps } from "../MissionPanel";

export function ParentMission({ mission, onAnswer, lastChoice }: MissionViewProps) {
  const choices = useMemo(() => mission.options, [mission.options]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-center gap-2">
        {choices.map((choice) => (
          <span
            key={choice}
            className="grid h-14 w-14 place-items-center rounded-full border-2 border-ink/40 text-base font-bold"
          >
            {choice.split(" ")[1]?.slice(0, 4) ?? choice.slice(0, 4)}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3">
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
