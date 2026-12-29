/**
 * Purpose: Shared Web Audio API AudioContext with browser autoplay gesture unlock.
 * Caller: useSpeech, useSfx
 * Dependencies: none.
 * Main Exports: getSharedAudioContext, ensureAudioUnlocked, subscribeAudioUnlock
 * Side Effects: attaches passive pointer/keyboard unlock listeners once on window.
 */

let sharedCtx: AudioContext | null = null;
let listenersAttached = false;
const unlockCallbacks = new Set<() => void>();

function notifyUnlock() {
  for (const cb of unlockCallbacks) {
    cb();
  }
}

function handleGesture() {
  const ctx = getSharedAudioContext();
  if (!ctx) return;
  if (ctx.state === "running") {
    notifyUnlock();
    return;
  }
  void ctx
    .resume()
    .then(() => {
      if (ctx.state === "running") notifyUnlock();
    })
    .catch(() => undefined);
}

export function getSharedAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (!listenersAttached) {
    listenersAttached = true;
    window.addEventListener("pointerdown", handleGesture, { passive: true });
    window.addEventListener("touchstart", handleGesture, { passive: true });
    window.addEventListener("keydown", handleGesture, { passive: true });
  }
  return sharedCtx;
}

export async function ensureAudioUnlocked(): Promise<AudioContext | null> {
  const ctx = getSharedAudioContext();
  if (!ctx) return null;
  if (ctx.state === "suspended") {
    try {
      await ctx.resume();
    } catch {
      return ctx;
    }
  }
  return ctx;
}

export function subscribeAudioUnlock(cb: () => void): () => void {
  unlockCallbacks.add(cb);
  getSharedAudioContext();
  return () => {
    unlockCallbacks.delete(cb);
  };
}
