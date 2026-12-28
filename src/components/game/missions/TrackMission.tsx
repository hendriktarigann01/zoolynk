/**
 * Purpose: "Cocokkan jejak" — match a track silhouette to its owner (PRD §5).
 * Caller: MissionPanel
 * Dependencies: ../../ui/BigButton, ./ChoiceIcon, react
 * Main Exports: TrackMission
 * Side Effects: none.
 */

"use client";

import { BigButton } from "@/components/ui/BigButton";
import type { MissionViewProps } from "../MissionPanel";
import { ChoiceIcon } from "./ChoiceIcon";

function TrackIcon({ label }: { label: string }) {
  if (label.includes("sirip")) {
    return <span className="block h-8 w-14 rounded-full border-4 border-ink/70" />;
  }
  if (label.includes("kaki")) {
    return (
      <span className="flex h-8 items-end gap-2">
        <span className="block h-4 w-2 rounded-full bg-ink/70" />
        <span className="block h-6 w-2 rounded-full bg-ink/70" />
        <span className="block h-5 w-2 rounded-full bg-ink/70" />
      </span>
    );
  }
  return <span className="block h-8 w-14 rounded-full border-2 border-dashed border-ink/70" />;
}

export function TrackMission({ mission, choices, onAnswer, lastChoice }: MissionViewProps) {
  return (
    <div className="rounded-3xl border-2 border-dashed border-ink/40 p-3">
      <div className="mb-3 flex justify-center">
        <TrackIcon label={mission.answer} />
      </div>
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
