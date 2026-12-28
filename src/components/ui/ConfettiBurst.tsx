/**
 * Purpose: Lightweight CSS-animated confetti burst for new card, badge, and daily goal celebrations.
 * Caller: PlayClient
 * Dependencies: react
 * Main Exports: ConfettiBurst
 * Side Effects: none.
 */

"use client";

const CONFETTI_PIECES = Array.from({ length: 24 }, (_, idx) => {
  const colors = ["#ff6b4a", "#ffd15c", "#32b3c2", "#2d8a4e", "#ffffff"];
  return {
    id: idx,
    left: `${4 + ((idx * 37) % 92)}%`,
    delay: `${(idx % 6) * 0.08}s`,
    duration: `${1.5 + (idx % 4) * 0.25}s`,
    color: colors[idx % colors.length],
    rotate: `${(idx * 47) % 360}deg`,
  };
});

export function ConfettiBurst() {
  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
      {CONFETTI_PIECES.map((piece) => (
        <span
          key={piece.id}
          className="zoolynk-confetti absolute -top-4 h-3 w-2 rounded-sm border border-ink/40"
          style={{
            left: piece.left,
            backgroundColor: piece.color,
            animationDelay: piece.delay,
            animationDuration: piece.duration,
            transform: `rotate(${piece.rotate})`,
          }}
        />
      ))}
    </div>
  );
}
