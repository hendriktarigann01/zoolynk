/**
 * Purpose: Animated biome transition overlay when entering /play (PRD §5).
 * Caller: PlayClient
 * Dependencies: lucide-react, react, ../../lib/game/worlds/types
 * Main Exports: WorldTransition
 * Side Effects: none.
 */

"use client";

import { Droplets, Trees, Waves } from "lucide-react";
import type { WorldConfig } from "@/lib/game/worlds/types";

interface WorldTransitionProps {
  visible: boolean;
  world: WorldConfig;
}

const BUBBLES = [
  { left: "14%", delay: "0ms", size: "h-4 w-4" },
  { left: "28%", delay: "120ms", size: "h-6 w-6" },
  { left: "44%", delay: "60ms", size: "h-3.5 w-3.5" },
  { left: "62%", delay: "180ms", size: "h-5 w-5" },
  { left: "78%", delay: "90ms", size: "h-4 w-4" },
  { left: "88%", delay: "210ms", size: "h-3 w-3" },
];

export function WorldTransition({ visible, world }: WorldTransitionProps) {
  const Icon =
    world.iconKind === "trees" ? Trees : world.iconKind === "droplets" ? Droplets : Waves;

  return (
    <div
      aria-hidden={!visible}
      style={{
        background: `linear-gradient(to bottom, ${world.skyColors[2]}, ${world.skyColors[1]}, ${world.skyColors[0]})`,
      }}
      className={`pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center text-foam transition-opacity duration-500 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      {BUBBLES.map((b, idx) => (
        <span
          key={idx}
          className={`absolute bottom-12 rounded-full border-2 border-foam/70 bg-foam/25 ${b.size}`}
          style={{
            left: b.left,
            animation: visible ? `diveBubble 950ms ease-out ${b.delay} forwards` : "none",
          }}
        />
      ))}
      <div className="flex flex-col items-center gap-3">
        <div className="grid h-16 w-16 place-items-center rounded-full border-2 border-foam/40 bg-foam/15">
          <Icon className="h-8 w-8 text-foam" />
        </div>
        <p className="text-xl font-black tracking-tight">{world.transitionText}</p>
      </div>
    </div>
  );
}
