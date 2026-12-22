/**
 * Purpose: Avatar glyph map for child profiles (PRD §4: avatar only, no photo).
 * Caller: home, parent page.
 * Dependencies: ./profiles
 * Main Exports: avatarGlyph
 * Side Effects: none.
 */

export const AVATAR_GLYPHS: Record<string, string> = {
  bintang: "★",
  bulan: "●",
  ombak: "◆",
  daun: "▲",
  awan: "⬢",
  karang: "■",
};

export function avatarGlyph(name: string): string {
  return AVATAR_GLYPHS[name] ?? "★";
}
