/**
 * Purpose: Avoid rendering persisted state before Zustand localStorage hydration completes.
 * Caller: client pages using useGameStore.
 * Dependencies: react, ./store
 * Main Exports: useHydrated
 * Side Effects: none.
 */

"use client";

import { useSyncExternalStore } from "react";
import { useGameStore } from "./store";

const subscribe = (onChange: () => void) => {
  const persistApi = useGameStore.persist;
  if (!persistApi?.onFinishHydration) return () => {};
  const unsubHydrate = persistApi.onHydrate(onChange);
  const unsubFinish = persistApi.onFinishHydration(onChange);
  return () => {
    unsubHydrate();
    unsubFinish();
  };
};

export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => (useGameStore.persist ? useGameStore.persist.hasHydrated() : true),
    () => false,
  );
}
