/**
 * Purpose: "Beri makan" / generic single-choice mission view (PRD §5).
 * Caller: MissionPanel
 * Dependencies: ../../ui/BigButton, ./ChoiceIcon, react
 * Main Exports: ChoiceMission
 * Side Effects: none.
 */

"use client";

import type { MissionViewProps } from "../MissionPanel";
import { ChoiceOptionList } from "./ChoiceOptionList";

export function ChoiceMission({ choices, onAnswer, lastChoice }: MissionViewProps) {
  return <ChoiceOptionList choices={choices} onAnswer={onAnswer} lastChoice={lastChoice} />;
}
