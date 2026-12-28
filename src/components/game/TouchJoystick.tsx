/**
 * Purpose: Circular sticker-style virtual thumb joystick for mobile & pointer steering.
 * Caller: PlayClient
 * Dependencies: react
 * Main Exports: TouchJoystick
 * Side Effects: captures pointer events during drag.
 */

"use client";

import { useRef, useState } from "react";

interface TouchJoystickProps {
  onMove: (x: number, z: number) => void;
}

const MAX_OFFSET = 32;

export function TouchJoystick({ onMove }: TouchJoystickProps) {
  const padRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  function updateFromPointer(clientX: number, clientY: number) {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const scale = dist > MAX_OFFSET ? MAX_OFFSET / dist : 1;
    const kx = dx * scale;
    const ky = dy * scale;
    setKnob({ x: kx, y: ky });
    onMove(kx / MAX_OFFSET, ky / MAX_OFFSET);
  }

  function release() {
    pointerIdRef.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  }

  return (
    <div
      ref={padRef}
      role="application"
      aria-label="Kendali arah"
      onPointerDown={(event) => {
        pointerIdRef.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        updateFromPointer(event.clientX, event.clientY);
      }}
      onPointerMove={(event) => {
        if (pointerIdRef.current !== event.pointerId) return;
        updateFromPointer(event.clientX, event.clientY);
      }}
      onPointerUp={(event) => {
        if (pointerIdRef.current === event.pointerId) release();
      }}
      onPointerCancel={release}
      className="pointer-events-auto relative grid h-28 w-28 shrink-0 touch-none place-items-center rounded-full border-2 border-foam/45 bg-deep/65 shadow-[0_6px_18px_rgba(6,40,56,0.45)] backdrop-blur-md select-none"
    >
      <div
        className="h-12 w-12 rounded-full border-2 border-ink bg-coral shadow-[0_3px_0_0_var(--color-ink)]"
        style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
      />
    </div>
  );
}
