/**
 * Purpose: Mission dispatcher — renders step progress and side-docked interactive challenges/quizzes (PRD §5).
 * Caller: PlayClient
 * Dependencies: lucide-react, ./missions/*, ../../../lib/game/mission-select, ../../../lib/game/adaptation, react
 * Main Exports: MissionPanel, MissionViewProps
 * Side Effects: runs an idle-hint interval while mounted and speaks quiz prompts on mount.
 */

"use client";

import { Square, Volume2 } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import { isIdleHintDue } from "@/lib/game/adaptation";
import { buildChoices } from "@/lib/game/mission-select";
import type { Level, Mission } from "@/lib/game/types";
import { ChoiceMission } from "./missions/ChoiceMission";
import { CamouflageMission } from "./missions/CamouflageMission";
import { ForageMission } from "./missions/ForageMission";
import { HideSeekMission } from "./missions/HideSeekMission";
import { TrackMission } from "./missions/TrackMission";
import { TrailGuideMission } from "./missions/TrailGuideMission";
import { ParentMission } from "./missions/ParentMission";
import { SoundMission } from "./missions/SoundMission";

export interface MissionViewProps {
  mission: Mission;
  regionId?: string;
  level: Level;
  choices: string[];
  hintShown: boolean;
  onAnswer: (choice: string) => void;
  onListen?: () => void;
  onWrongAttempt?: () => void;
  lastChoice?: string | null;
}

interface MissionPanelProps {
  mission: Mission;
  regionId?: string;
  level: Level;
  stepIndex?: number;
  totalSteps?: number;
  attempt?: number;
  hintShown: boolean;
  speaking?: boolean;
  onHint: () => void;
  onSpeakPrompt: (force?: boolean) => void;
  onStopPrompt?: () => void;
  onListen?: () => void;
  onWrongAttempt?: () => void;
  onAnswer: (choice: string) => void;
  lastChoice?: string | null;
}

const VIEWS = {
  "beri-makan": ChoiceMission,
  "cocokkan-jejak": TrackMission,
  "antar-ke-induk": ParentMission,
  kamuflase: CamouflageMission,
  "tangkap-pakan": ForageMission,
  "cari-kamuflase": HideSeekMission,
  "ikuti-jejak": TrailGuideMission,
  "tebak-suara": SoundMission,
} as const;

export function MissionPanel({
  mission,
  regionId,
  level,
  stepIndex = 0,
  totalSteps = 1,
  attempt = 0,
  hintShown,
  speaking = false,
  onHint,
  onSpeakPrompt,
  onStopPrompt,
  onListen,
  onWrongAttempt,
  onAnswer,
  lastChoice,
}: MissionPanelProps) {
  const startedAt = useRef<number | null>(null);
  const hintRef = useRef(hintShown);
  const spokenIdRef = useRef<string | null>(null);
  const choices = useMemo(() => buildChoices(mission, level), [mission, level]);

  useEffect(() => {
    hintRef.current = hintShown;
  }, [hintShown]);

  useEffect(() => {
    if (attempt > 0 || spokenIdRef.current === mission.id) return;
    spokenIdRef.current = mission.id;
    onSpeakPrompt(false);
  }, [mission.id, attempt, onSpeakPrompt]);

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
    <div className="pointer-events-auto absolute inset-x-0 bottom-4 z-20 flex justify-center px-3 md:inset-x-auto md:right-6 md:bottom-6 md:px-0">
      <div className="zoolynk-scroll max-h-[76dvh] w-full max-w-sm overflow-y-auto rounded-[2rem] border-2 border-ink bg-foam/95 p-4 shadow-[0_8px_0_0_var(--color-ink)] backdrop-blur-md md:w-[360px]">
        {totalSteps > 1 ? (
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="rounded-full border border-ink bg-sun/40 px-2.5 py-0.5 text-xs font-extrabold text-ink">
              Tantangan {stepIndex + 1} / {totalSteps}
            </span>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalSteps }, (_, idx) => (
                <span
                  key={idx}
                  className={`h-2.5 w-2.5 rounded-full border border-ink ${
                    idx < stepIndex
                      ? "bg-leaf"
                      : idx === stepIndex
                        ? "bg-coral"
                        : "bg-white"
                  }`}
                />
              ))}
            </div>
          </div>
        ) : null}

        <div className="mb-3 flex items-start justify-between gap-2">
          <p className="flex-1 text-left text-lg font-extrabold leading-tight sm:text-xl">
            {mission.prompt}
          </p>
          <button
            type="button"
            onClick={() => {
              if (speaking && onStopPrompt) {
                onStopPrompt();
              } else {
                onSpeakPrompt(true);
              }
            }}
            className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 text-xs font-bold"
          >
            {speaking ? <Square className="h-3.5 w-3.5 fill-current" /> : <Volume2 className="h-4 w-4" />}
            <span>{speaking ? "Berhenti" : "Dengar"}</span>
          </button>
        </div>
        {lastChoice && lastChoice !== mission.answer ? (
          <div className="mb-3 rounded-2xl border-2 border-coral/60 bg-coral/15 px-3 py-2 text-xs font-bold leading-snug text-ink">
            <span className="font-extrabold text-coral">Belum tepat! </span>
            <span>{mission.hint}</span>
          </div>
        ) : hintShown ? (
          <p className="mb-3 rounded-2xl border border-sun bg-sun/30 px-3 py-2 text-center text-xs font-bold text-ink">
            Petunjuk: {mission.hint}
          </p>
        ) : null}
        <View
          mission={mission}
          regionId={regionId}
          level={level}
          choices={choices}
          hintShown={hintShown}
          onAnswer={onAnswer}
          onListen={onListen ?? onSpeakPrompt}
          onWrongAttempt={onWrongAttempt}
          lastChoice={lastChoice}
        />
      </div>
    </div>
  );
}
