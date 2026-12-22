/**
 * Purpose: "Beri makan" / generic single-choice mission view (PRD §5).
 * Caller: MissionPanel
 * Dependencies: ../../ui/BigButton, ../../../lib/game/mission-select, react
 * Main Exports: ChoiceMission
 * Side Effects: none.
 */

"use client";

import { useMemo } from "react";
import { BigButton } from "@/components/ui/BigButton";
import { buildChoices } from "@/lib/game/mission-select";
import type { MissionViewProps } from "../MissionPanel";

export function ChoiceMission({
  mission,
  level,
  onAnswer,
  lastChoice,
}: MissionViewProps) {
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
