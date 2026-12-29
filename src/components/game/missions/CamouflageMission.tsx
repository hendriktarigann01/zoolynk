/**
 * Purpose: "Petak umpet kamuflase" — find the hidden animal (PRD §5).
 * Caller: MissionPanel
 * Dependencies: ../../ui/BigButton, ./ChoiceIcon, react
 * Main Exports: CamouflageMission
 * Side Effects: none.
 */

"use client";

import type { MissionViewProps } from "../MissionPanel";
import { ChoiceOptionList } from "./ChoiceOptionList";

export function CamouflageMission({ choices, onAnswer, lastChoice }: MissionViewProps) {
  return <ChoiceOptionList choices={choices} onAnswer={onAnswer} lastChoice={lastChoice} />;
}
