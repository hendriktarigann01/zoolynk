/**
 * Purpose: Guide asks the child to rest after the configured play limit (PRD §7).
 * Caller: PlayClient
 * Dependencies: ./BigButton, react
 * Main Exports: BreakSheet
 * Side Effects: none.
 */

"use client";

import { BigButton } from "@/components/ui/BigButton";

interface BreakSheetProps {
  minutes: number;
  onRest: () => void;
  onContinue: () => void;
}

export function BreakSheet({ minutes, onRest, onContinue }: BreakSheetProps) {
  return (
    <div className="absolute inset-0 z-40 grid place-items-center bg-ink/85 p-6">
      <div className="w-full max-w-sm rounded-[2rem] border-2 border-ink bg-foam p-6 text-center">
        <p className="type-heading">Istirahat dulu yuk</p>
        <p className="mt-2 type-body text-deep/80">Sudah {minutes} menit bermain.</p>
        <div className="mt-6 flex flex-col gap-3">
          <BigButton tone="sea" className="w-full" onClick={onRest}>
            Istirahat &amp; pulang
          </BigButton>
          <BigButton tone="plain" className="w-full" onClick={onContinue}>
            Sebentar lagi (+5 menit)
          </BigButton>
        </div>
      </div>
    </div>
  );
}
