/**
 * Purpose: Age-adaptive flip-and-match memory mini-game using collected 2D wildlife cards (zero extra voice lines).
 * Caller: KoleksiClient
 * Dependencies: lucide-react, ../ui/BigButton, ../../lib/game/types, ../../lib/game/useSfx, react
 * Main Exports: MemoryMatchModal
 * Side Effects: plays UI feedback sounds via useSfx and onSpeakUi.
 */

"use client";

import { Check, HelpCircle, RotateCcw, Sparkles, X } from "lucide-react";
import { useMemo, useState } from "react";
import { BigButton } from "@/components/ui/BigButton";
import type { Animal } from "@/lib/game/types";
import { useSfx } from "@/lib/game/useSfx";

interface MemoryMatchModalProps {
  animals: Animal[];
  unlockedIds: Set<string>;
  age: number;
  onSpeakUi: (text: string) => void;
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
  onSpeakUi,
  onClose,
}: MemoryMatchModalProps) {
  const { playBubble, playSuccess, playRetry } = useSfx(true);
  const [roundSeed, setRoundSeed] = useState(1);
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<Set<string>>(() => new Set());
  const [moves, setMoves] = useState(0);
  const [lockedInput, setLockedInput] = useState(false);

  const pairCount = pairCountForAge(age);
  const deck = useMemo(
    () => buildDeck(animals, unlockedIds, pairCount, roundSeed),
    [animals, unlockedIds, pairCount, roundSeed],
  );
  const isComplete = deck.length > 0 && matched.size === deck.length / 2;

  function handleReset() {
    setRoundSeed((s) => s + 1);
    setFlipped([]);
    setMatched(new Set());
    setMoves(0);
    setLockedInput(false);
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
      playSuccess();
      if (nextMatched.size === pairCount) {
        onSpeakUi("Hebat, kartu baru terbuka!");
      } else {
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

  const colsClass = pairCount <= 4 ? "grid-cols-4" : "grid-cols-4";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Memori Kartu Satwa"
      className="fixed inset-0 z-50 grid place-items-center bg-ink/75 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[2rem] border-2 border-ink bg-foam p-5 shadow-[0_8px_0_0_var(--color-ink)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-black text-ink">Memori Kartu Satwa</h2>
            <p className="text-xs font-bold text-deep/75">
              Cocokkan {pairCount} pasang kartu · Langkah: {moves}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup memori"
            className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-white text-ink"
          >
            <X className="h-5 w-5" />
          </button>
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
          <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border-2 border-ink bg-sun/35 px-4 py-3">
            <span className="inline-flex items-center gap-1.5 text-sm font-black text-ink">
              <Sparkles className="h-5 w-5 text-coral" />
              Hebat! Selesai dalam {moves} langkah!
            </span>
            <BigButton tone="sea" className="min-h-10 px-4 text-sm" onClick={handleReset}>
              Main lagi
            </BigButton>
          </div>
        ) : (
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="flex min-h-10 items-center gap-1.5 rounded-full border-2 border-ink bg-white px-4 text-xs font-extrabold text-ink"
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
