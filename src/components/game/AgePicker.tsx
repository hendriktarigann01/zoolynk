/**
 * Purpose: Large voice-guided age picker for first-time guest play (PRD §4).
 * Caller: HomeClient
 * Dependencies: react, ../../lib/game/useSpeech
 * Main Exports: AgePicker
 * Side Effects: speaks age prompt via Web Speech API.
 */

"use client";

import { ArrowLeft, Volume2 } from "lucide-react";
import { useEffect } from "react";
import { useSpeech } from "@/lib/game/useSpeech";

const AGE_GROUPS = [
  { label: "3–4", caption: "tahun", age: 4, tone: "bg-sand text-ink" },
  { label: "5–6", caption: "tahun", age: 5, tone: "bg-sea text-white" },
  { label: "7+", caption: "tahun", age: 8, tone: "bg-coral text-ink" },
] as const;

interface AgePickerProps {
  onPick: (age: number) => void;
  onBack: () => void;
}

export function AgePicker({ onPick, onBack }: AgePickerProps) {
  const { speak } = useSpeech();

  useEffect(() => {
    speak("Pilih umurmu");
  }, [speak]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <button type="button" onClick={onBack} className="flex items-center gap-1.5 text-lg font-bold">
          <ArrowLeft className="h-5 w-5" />
          <span>Kembali</span>
        </button>
        <button
          type="button"
          onClick={() => speak("Pilih umurmu")}
          className="flex min-h-11 items-center gap-1.5 rounded-full border-2 border-ink bg-white px-4 text-sm font-bold"
        >
          <Volume2 className="h-4 w-4" />
          <span>Dengar</span>
        </button>
      </div>

      <h2 className="text-center text-3xl font-black tracking-tight">Umurmu?</h2>

      <div className="flex flex-col gap-4">
        {AGE_GROUPS.map((group) => (
          <button
            key={group.label}
            type="button"
            onClick={() => {
              onPick(group.age);
            }}
            className={`flex min-h-24 items-center justify-between rounded-[2rem] border-2 border-ink px-7 shadow-[0_6px_0_0_var(--color-ink)] active:translate-y-[3px] active:shadow-none ${group.tone}`}
          >
            <span className="text-4xl font-black tabular-nums">{group.label}</span>
            <span className="text-xl font-bold">{group.caption}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
