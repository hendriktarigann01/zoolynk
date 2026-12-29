/**
 * Purpose: 4-dot masked PIN input so digits never flash visibly on mobile keyboards or screen previews.
 * Caller: ParentClient
 * Dependencies: react
 * Main Exports: PinDotsInput
 * Side Effects: none.
 */

"use client";

import { useRef, useState } from "react";

interface PinDotsInputProps {
  value: string;
  onChange: (digits: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  disabled?: boolean;
}

export function PinDotsInput({
  value,
  onChange,
  placeholder = "PIN 4 angka",
  ariaLabel = "PIN 4 angka",
  disabled = false,
}: PinDotsInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);

  return (
    <div
      className="relative cursor-text"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="grid grid-cols-4 gap-2.5" aria-hidden="true">
        {Array.from({ length: 4 }, (_, idx) => {
          const filled = idx < value.length;
          const activeSlot = focused && idx === Math.min(value.length, 3);
          return (
            <div
              key={idx}
              className={`grid h-14 place-items-center rounded-2xl border-2 bg-white transition ${
                activeSlot
                  ? "border-sea ring-2 ring-sea/30"
                  : "border-ink"
              }`}
            >
              <span
                className={`h-3.5 w-3.5 rounded-full transition ${
                  filled ? "scale-100 bg-ink" : "scale-75 border-2 border-ink/25 bg-transparent"
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* Visually transparent input keeps mobile numeric keypad and Playwright fill working without exposing digits */}
      <input
        ref={inputRef}
        type="password"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={4}
        autoComplete="new-password"
        aria-label={ariaLabel}
        placeholder={placeholder}
        disabled={disabled}
        value={value}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, 4))}
        className="absolute inset-0 h-full w-full cursor-text bg-transparent text-transparent caret-transparent opacity-0"
      />
    </div>
  );
}
