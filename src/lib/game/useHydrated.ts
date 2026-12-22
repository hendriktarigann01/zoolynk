/**
 * Purpose: Avoid rendering persisted state before localStorage hydration.
 * Caller: client pages using useGameStore.
 * Dependencies: react
 * Main Exports: useHydrated
 * Side Effects: none.
 */

"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
