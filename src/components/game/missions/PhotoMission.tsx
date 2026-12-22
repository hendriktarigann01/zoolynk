/**
 * Purpose: "Mode foto" — pick the behaviour to photograph (PRD §5).
 * Caller: MissionPanel
 * Dependencies: ../../ui/BigButton, react
 * Main Exports: PhotoMission
 * Side Effects: none.
 */

"use client";

import { useMemo } from "react";
import { BigButton } from "@/components/ui/BigButton";
import type { MissionViewProps } from "../MissionPanel";

export function PhotoMission({ mission, onAnswer, lastChoice }: MissionViewProps) {
  const choices = useMemo(() => mission.options, [mission.options]);

  return (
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
  );
}
