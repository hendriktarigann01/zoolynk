/**
 * Purpose: One question, level-sized big choices, hint on idle (PRD §5, §6).
 * Caller: PlayClient
 * Dependencies: ./BigButton, ../../lib/game/mission-select, ../../lib/game/adaptation
 * Main Exports: MissionPanel
 * Side Effects: runs an interval while mounted.
 */

"use client";

import { useEffect, useMemo, useRef } from "react";
import { BigButton } from "@/components/ui/BigButton";
import { buildChoices } from "@/lib/game/mission-select";
import { isIdleHintDue } from "@/lib/game/adaptation";
import type { Level, Mission } from "@/lib/game/types";

interface MissionPanelProps {
  mission: Mission;
  level: Level;
  hintShown: boolean;
  onHint: () => void;
  onAnswer: (choice: string) => void;
  lastChoice?: string | null;
}

export function MissionPanel({
  mission,
  level,
  hintShown,
  onHint,
  onAnswer,
  lastChoice,
}: MissionPanelProps) {
  const choices = useMemo(() => buildChoices(mission, level), [mission, level]);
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

  return (
    <div className="pointer-events-auto absolute inset-x-0 bottom-6 z-20 flex justify-center px-5">
      <div className="w-full max-w-sm rounded-[2rem] border-2 border-ink bg-foam p-4 shadow-[0_6px_0_0_var(--color-ink)]">
        <p className="mb-3 text-center text-2xl font-bold leading-tight">{mission.prompt}</p>
        {hintShown ? (
          <p className="mb-3 text-center text-base text-deep/80">{mission.hint}</p>
        ) : null}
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
      </div>
    </div>
  );
}
