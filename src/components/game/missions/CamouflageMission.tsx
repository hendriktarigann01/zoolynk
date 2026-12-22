/**
 * Purpose: "Petak umpet kamuflase" — find the hidden animal (PRD §5).
 * Caller: MissionPanel
 * Dependencies: ../../ui/BigButton, react
 * Main Exports: CamouflageMission
 * Side Effects: none.
 */

"use client";

import { useMemo } from "react";
import { BigButton } from "@/components/ui/BigButton";
import { buildChoices } from "@/lib/game/mission-select";
import type { MissionViewProps } from "../MissionPanel";

export function CamouflageMission({ mission, level, onAnswer, lastChoice }: MissionViewProps) {
  const choices = useMemo(() => buildChoices(mission, level), [mission, level]);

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
