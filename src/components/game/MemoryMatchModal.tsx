/**
 * Purpose: Age-adaptive timed flip-and-match memory mini-game with Jago Memori speed-badge reward.
 * Caller: KoleksiClient
 * Dependencies: lucide-react, ../ui/BigButton, ../ui/AchievementBadge, ../ui/ConfettiBurst, ../../lib/game/*, react
 * Main Exports: MemoryMatchModal
 * Side Effects: plays UI feedback sounds via useSfx and onSpeakUi; records win/time via onRecordWin.
 */

"use client";

import { Check, HelpCircle, RotateCcw, Sparkles, Timer, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AchievementBadge } from "@/components/ui/AchievementBadge";
import { BigButton } from "@/components/ui/BigButton";
import { ConfettiBurst } from "@/components/ui/ConfettiBurst";
import { memoryTimeTargetForAge } from "@/lib/game/achievements";
import type { Animal } from "@/lib/game/types";
import { useSfx } from "@/lib/game/useSfx";

interface MemoryMatchModalProps {
  animals: Animal[];
  unlockedIds: Set<string>;
  age: number;
  bestTimeSec?: number;
  badgeAlreadyEarned?: boolean;
  onSpeakUi: (text: string) => void;
  onRecordWin?: (elapsedSec: number, fastWin: boolean) => void;
  onClose: () => void;
}

interface MemoryCard {
  uid: string;
  animalId: string;
  name: string;
  imageUrl: string;
}

function pairCountForAge(age: number): number {
  if (age <= 4) return 3;
  if (age <= 6) return 4;
  return 6;
}

function buildDeck(
  animals: Animal[],
  unlockedIds: Set<string>,
  pairCount: number,
  seed: number,
): MemoryCard[] {
  const withPhotos = animals.filter((a) => Boolean(a.cardImageUrl));
  const unlocked = withPhotos.filter((a) => unlockedIds.has(a.id));
  const locked = withPhotos.filter((a) => !unlockedIds.has(a.id));
  const pool = [...unlocked, ...locked].slice(0, pairCount);

  const raw: MemoryCard[] = pool.flatMap((animal) => [
    {
      uid: `${animal.id}-a-${seed}`,
      animalId: animal.id,
      name: animal.name,
      imageUrl: animal.cardImageUrl!,
    },
    {
      uid: `${animal.id}-b-${seed}`,
      animalId: animal.id,
      name: animal.name,
      imageUrl: animal.cardImageUrl!,
    },
  ]);

  let s = (seed + 1) * 2654435761;
  for (let i = raw.length - 1; i > 0; i -= 1) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [raw[i], raw[j]] = [raw[j], raw[i]];
  }
  return raw;
}

export function MemoryMatchModal({
  animals,
  unlockedIds,
  age,
  bestTimeSec,
  badgeAlreadyEarned = false,
  onSpeakUi,
  onRecordWin,
  onClose,
}: MemoryMatchModalProps) {
  const { playBubble, playSuccess, playFanfare, playRetry } = useSfx(true);
  const [roundSeed, setRoundSeed] = useState(1);
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<Set<string>>(() => new Set());
  const [moves, setMoves] = useState(0);
  const [lockedInput, setLockedInput] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [finishedSec, setFinishedSec] = useState<number | null>(null);
  const [earnedBadgeNow, setEarnedBadgeNow] = useState(false);

  const pairCount = pairCountForAge(age);
  const targetSec = memoryTimeTargetForAge(age);
  const deck = useMemo(
    () => buildDeck(animals, unlockedIds, pairCount, roundSeed),
    [animals, unlockedIds, pairCount, roundSeed],
  );
  const isComplete = deck.length > 0 && matched.size === deck.length / 2;

  useEffect(() => {
    if (isComplete) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isComplete, roundSeed]);

  function handleReset() {
    setRoundSeed((s) => s + 1);
    setFlipped([]);
    setMatched(new Set());
    setMoves(0);
    setLockedInput(false);
    setElapsedSec(0);
    setFinishedSec(null);
    setEarnedBadgeNow(false);
  }

  function handleCardTap(card: MemoryCard) {
    if (lockedInput || flipped.includes(card.uid) || matched.has(card.animalId)) return;
    playBubble();
    const nextFlipped = [...flipped, card.uid];
    setFlipped(nextFlipped);

    if (nextFlipped.length < 2) return;
    setMoves((m) => m + 1);

    const first = deck.find((c) => c.uid === nextFlipped[0]);
    if (first && first.animalId === card.animalId) {
      const nextMatched = new Set(matched);
      nextMatched.add(card.animalId);
      setMatched(nextMatched);
      setFlipped([]);

      if (nextMatched.size === pairCount) {
        const finalSec = Math.max(1, elapsedSec);
        const fastWin = finalSec <= targetSec;
        setFinishedSec(finalSec);
        setEarnedBadgeNow(fastWin && !badgeAlreadyEarned);
        playFanfare();
        onSpeakUi("Benar!");
        onRecordWin?.(finalSec, fastWin);
      } else {
        playSuccess();
        onSpeakUi("Benar!");
      }
      return;
    }

    setLockedInput(true);
    playRetry();
    window.setTimeout(() => {
      setFlipped([]);
      setLockedInput(false);
    }, 650);
  }

  const colsClass = pairCount <= 3 ? "grid-cols-3" : "grid-cols-4";
  const shownSec = finishedSec ?? elapsedSec;
  const underTarget = shownSec <= targetSec;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Memori Kartu Satwa"
      className="fixed inset-0 z-50 grid place-items-center bg-ink/75 p-4"
      onClick={onClose}
    >
      {isComplete ? <ConfettiBurst /> : null}
      <div
        className="relative z-10 w-full max-w-md rounded-[2rem] border-2 border-ink bg-foam p-5 shadow-[0_8px_0_0_var(--color-ink)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-black text-ink">Memori Kartu Satwa</h2>
            <p className="text-xs font-bold text-deep/75">
              {pairCount} pasang · Langkah: {moves}
              {bestTimeSec !== undefined ? ` · Rekor: ${bestTimeSec} dtk` : ""}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border-2 border-ink px-2.5 py-1 text-xs font-black tabular-nums ${
                underTarget ? "bg-sun/50 text-ink" : "bg-white text-deep/75"
              }`}
            >
              <Timer className="h-3.5 w-3.5" />
              <span>
                {shownSec}s / {targetSec}s
              </span>
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup memori"
              className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-white text-ink"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className={`grid ${colsClass} gap-2.5`}>
          {deck.map((card) => {
            const isMatched = matched.has(card.animalId);
            const isRevealed = isMatched || flipped.includes(card.uid);
            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleCardTap(card)}
                aria-label={isRevealed ? card.name : "Buka kartu memori"}
                className={`relative aspect-[4/3] overflow-hidden rounded-2xl border-2 transition active:scale-95 ${
                  isMatched
                    ? "border-leaf bg-leaf/25 ring-2 ring-leaf"
                    : isRevealed
                      ? "border-ink bg-white"
                      : "border-ink bg-sea text-foam shadow-[0_4px_0_0_var(--color-ink)]"
                }`}
              >
                {isRevealed ? (
                  <>
                    <img
                      src={card.imageUrl}
                      alt={card.name}
                      className="h-full w-full object-cover"
                    />
                    {isMatched ? (
                      <span className="absolute right-1 bottom-1 grid h-5 w-5 place-items-center rounded-full bg-leaf text-ink">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    ) : null}
                  </>
                ) : (
                  <span className="grid h-full w-full place-items-center">
                    <HelpCircle className="h-7 w-7 opacity-85" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {isComplete ? (
          <div className="mt-4 flex flex-col gap-2.5 rounded-2xl border-2 border-ink bg-sun/35 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-black text-ink">
                <Sparkles className="h-5 w-5 shrink-0 text-coral" />
                <span>
                  Hebat! Selesai {shownSec} detik ({moves} langkah)
                </span>
              </span>
              <BigButton tone="sea" className="min-h-10 shrink-0 px-4 text-sm" onClick={handleReset}>
                Main lagi
              </BigButton>
            </div>
            {earnedBadgeNow || (finishedSec !== null && finishedSec <= targetSec) ? (
              <div className="flex items-center gap-2 rounded-xl border border-ink bg-white px-3 py-1.5 text-xs font-extrabold text-ink">
                <AchievementBadge badgeId="memory-master" earned size="sm" />
                <span>
                  {earnedBadgeNow
                    ? "Lencana Jago Memori terbuka!"
                    : `Target ${targetSec} detik tercapai!`}
                </span>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="mt-4 flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold text-deep/70">
              Selesaikan ≤ {targetSec} detik untuk Lencana Jago Memori
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border-2 border-ink bg-white px-4 text-xs font-extrabold text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Acak Ulang
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
