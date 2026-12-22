/**
 * Purpose: Mission dispatcher — picks the right interaction per mission type (PRD §5).
 * Caller: PlayClient
 * Dependencies: ./missions/*, react
 * Main Exports: MissionPanel
 * Side Effects: runs an idle-hint interval while mounted.
 */

"use client";

import { useEffect, useRef } from "react";
import { isIdleHintDue } from "@/lib/game/adaptation";
import type { Level, Mission } from "@/lib/game/types";
import { ChoiceMission } from "./missions/ChoiceMission";
import { CamouflageMission } from "./missions/CamouflageMission";
import { TrackMission } from "./missions/TrackMission";
import { ParentMission } from "./missions/ParentMission";
import { PhotoMission } from "./missions/PhotoMission";
import { SoundMission } from "./missions/SoundMission";

export interface MissionViewProps {
  mission: Mission;
  level: Level;
  hintShown: boolean;
  onAnswer: (choice: string) => void;
  lastChoice?: string | null;
}

interface MissionPanelProps extends MissionViewProps {
  onHint: () => void;
}

const VIEWS = {
  "beri-makan": ChoiceMission,
  "cocokkan-jejak": TrackMission,
  "antar-ke-induk": ParentMission,
  kamuflase: CamouflageMission,
  "mode-foto": PhotoMission,
  "tebak-suara": SoundMission,
} as const;

export function MissionPanel({
  mission,
  level,
  hintShown,
  onHint,
  onAnswer,
  lastChoice,
}: MissionPanelProps) {
  const startedAt = useRef<number | null>(null);
  const hintRef = useRef(hintShown);

  useEffect(() => {
    hintRef.current = hintShown;
  }, [hintShown]);

  useEffect(() => {
    startedAt.current = Date.now();
    const timer = window.setInterval(() => {
      if (hintRef.current || startedAt.current === null) return;
      if (isIdleHintDue(Date.now() - startedAt.current)) onHint();
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mission.id, onHint]);

  const View = VIEWS[mission.type];

  return (
    <div className="pointer-events-auto absolute inset-x-0 bottom-6 z-20 flex justify-center px-5">
      <div className="w-full max-w-sm rounded-[2rem] border-2 border-ink bg-foam p-4 shadow-[0_6px_0_0_var(--color-ink)]">
        <p className="mb-3 text-center text-2xl font-bold leading-tight">{mission.prompt}</p>
        {hintShown ? (
          <p className="mb-3 text-center text-base text-deep/80">{mission.hint}</p>
        ) : null}
        <View
          mission={mission}
          level={level}
          hintShown={hintShown}
          onAnswer={onAnswer}
          lastChoice={lastChoice}
        />
      </div>
    </div>
  );
}
