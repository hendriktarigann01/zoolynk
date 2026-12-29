/**
 * Purpose: "Antar ke induk" — guide a young animal back to its parent (PRD §5).
 * Caller: MissionPanel
 * Dependencies: ../../ui/BigButton, ./ChoiceIcon, react
 * Main Exports: ParentMission
 * Side Effects: none.
 */

"use client";

import type { MissionViewProps } from "../MissionPanel";
import { ChoiceOptionList } from "./ChoiceOptionList";

export function ParentMission({ choices, onAnswer, lastChoice }: MissionViewProps) {
  return <ChoiceOptionList choices={choices} onAnswer={onAnswer} lastChoice={lastChoice} />;
}
