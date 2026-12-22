/**
 * Purpose: Chunky child-sized button (PRD §13: big, spaced touch targets).
 * Caller: pages and panels.
 * Dependencies: react
 * Main Exports: BigButton
 * Side Effects: none.
 */

import type { ButtonHTMLAttributes, ReactNode } from "react";

type Tone = "ink" | "sea" | "coral" | "plain";

const TONES: Record<Tone, string> = {
  ink: "bg-ink text-foam border-ink",
  sea: "bg-sea text-white border-ink",
  coral: "bg-coral text-ink border-ink",
  plain: "bg-white text-ink border-ink",
};

interface BigButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: Tone;
  children: ReactNode;
}

export function BigButton({ tone = "ink", children, className = "", ...rest }: BigButtonProps) {
  return (
    <button
      type="button"
      className={`min-h-16 rounded-3xl border-2 px-6 text-xl font-semibold shadow-[0_4px_0_0_var(--color-ink)] active:translate-y-[3px] active:shadow-none disabled:opacity-40 ${TONES[tone]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
