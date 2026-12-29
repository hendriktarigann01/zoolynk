/**
 * Purpose: Custom GitHub-Achievements-inspired circular medallion icons for all 13 Zoolynk badges.
 * Caller: KoleksiClient, PlayClient, HomeClient
 * Dependencies: react
 * Main Exports: AchievementBadge
 * Side Effects: none.
 */

"use client";

import { useId } from "react";

interface AchievementBadgeProps {
  badgeId: string;
  earned: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

interface Palette {
  rimA: string;
  rimB: string;
  bgA: string;
  bgB: string;
  accent: string;
}

const PALETTES: Record<string, Palette> = {
  "first-step": { rimA: "#ffe580", rimB: "#d99216", bgA: "#1c8ea3", bgB: "#072a3a", accent: "#ffd15c" },
  "three-worlds": { rimA: "#8af0c4", rimB: "#218762", bgA: "#14485c", bgB: "#072a3a", accent: "#ffd15c" },
  "master-30": { rimA: "#fff0a6", rimB: "#d48806", bgA: "#2a6e7e", bgB: "#072a3a", accent: "#ff6b4a" },
  "reef-5": { rimA: "#a3eff8", rimB: "#1c8ea3", bgA: "#106478", bgB: "#072a3a", accent: "#ff6b4a" },
  "reef-10": { rimA: "#d8ecf4", rimB: "#6b93a8", bgA: "#0f5268", bgB: "#06212e", accent: "#ffd15c" },
  "reef-20": { rimA: "#ffe680", rimB: "#e69b1a", bgA: "#1c8ea3", bgB: "#062c3b", accent: "#6be6b0" },
  "forest-5": { rimA: "#c5efc8", rimB: "#3f9d63", bgA: "#225734", bgB: "#0d2917", accent: "#ffd15c" },
  "forest-10": { rimA: "#dbe8df", rimB: "#658f74", bgA: "#1b4d2e", bgB: "#0b2415", accent: "#ff8c42" },
  "forest-20": { rimA: "#ffe680", rimB: "#c98512", bgA: "#27663e", bgB: "#0e2918", accent: "#7ae6a8" },
  "river-5": { rimA: "#ffc2ad", rimB: "#d95638", bgA: "#25665d", bgB: "#0c2b28", accent: "#ffd15c" },
  "river-10": { rimA: "#e4ebf0", rimB: "#7a94a6", bgA: "#1e5c52", bgB: "#092622", accent: "#a3e67a" },
  "river-20": { rimA: "#ffe680", rimB: "#d95638", bgA: "#195c61", bgB: "#072429", accent: "#ff82a9" },
  "memory-master": { rimA: "#ffe580", rimB: "#7b5ce6", bgA: "#2a2d72", bgB: "#0f1136", accent: "#ffd15c" },
};

function BadgeEmblem({ badgeId, accent }: { badgeId: string; accent: string }) {
  switch (badgeId) {
    case "first-step":
      return (
        <g>
          <path d="M32 14 L34.8 21 L42 23.5 L34.8 26 L32 33 L29.2 26 L22 23.5 L29.2 21 Z" fill={accent} stroke="#072a3a" strokeWidth="1.8" strokeLinejoin="round" />
          <ellipse cx="32" cy="40" rx="6.5" ry="5.5" fill="#fff6d6" stroke="#072a3a" strokeWidth="1.8" />
          <circle cx="24" cy="34" r="2.6" fill="#fff6d6" stroke="#072a3a" strokeWidth="1.6" />
          <circle cx="29" cy="31" r="2.6" fill="#fff6d6" stroke="#072a3a" strokeWidth="1.6" />
          <circle cx="35" cy="31" r="2.6" fill="#fff6d6" stroke="#072a3a" strokeWidth="1.6" />
          <circle cx="40" cy="34" r="2.6" fill="#fff6d6" stroke="#072a3a" strokeWidth="1.6" />
        </g>
      );
    case "three-worlds":
      return (
        <g>
          <circle cx="32" cy="32" r="14" fill="#1c8ea3" stroke="#072a3a" strokeWidth="2" />
          <path d="M18 32 A14 14 0 0 1 46 32 Z" fill="#4ec97c" stroke="#072a3a" strokeWidth="1.6" />
          <path d="M19.5 37 Q26 34 32 37 T44.5 37 L44.5 38 A14 14 0 0 1 19.5 38 Z" fill="#2bc4d8" />
          <path d="M26 22 Q32 17 38 23 Q32 28 26 22 Z" fill="#fff4c4" />
          <circle cx="32" cy="32" r="14" fill="none" stroke="#072a3a" strokeWidth="2" />
          <path d="M47 16 L48.5 19.5 L52 21 L48.5 22.5 L47 26 L45.5 22.5 L42 21 L45.5 19.5 Z" fill={accent} />
        </g>
      );
    case "master-30":
      return (
        <g>
          <path d="M17 35 Q16 44 25 48 M47 35 Q48 44 39 48" fill="none" stroke="#85e89d" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M20 39 L18 23 L26 29 L32 18 L38 29 L46 23 L44 39 Z" fill="#ffd15c" stroke="#072a3a" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="3" fill={accent} stroke="#072a3a" strokeWidth="1.4" />
          <circle cx="18" cy="22" r="2.2" fill="#ffd15c" stroke="#072a3a" strokeWidth="1.4" />
          <circle cx="32" cy="17" r="2.4" fill="#ffd15c" stroke="#072a3a" strokeWidth="1.4" />
          <circle cx="46" cy="22" r="2.2" fill="#ffd15c" stroke="#072a3a" strokeWidth="1.4" />
        </g>
      );
    case "reef-5":
      return (
        <g>
          <path d="M19 44 Q20 34 25 36 Q28 30 32 36 Q37 31 40 37 Q44 35 45 44 Z" fill="#ff7aa2" stroke="#072a3a" strokeWidth="1.6" />
          <ellipse cx="33" cy="29" rx="10" ry="7" fill="#ff6b4a" stroke="#072a3a" strokeWidth="1.8" />
          <path d="M23 29 L17 24 L17 34 Z" fill="#ff6b4a" stroke="#072a3a" strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="29" y="22.5" width="3.4" height="13" rx="1.4" fill="#fffaf0" stroke="#072a3a" strokeWidth="1.3" />
          <circle cx="38" cy="27.5" r="1.6" fill="#072a3a" />
        </g>
      );
    case "reef-10":
      return (
        <g>
          <path d="M28 24 V19 H35" fill="none" stroke="#ffd15c" strokeWidth="2.8" strokeLinecap="round" />
          <rect x="20" y="24" width="26" height="15" rx="7.5" fill={accent} stroke="#072a3a" strokeWidth="2" />
          <path d="M14 27 L20 31.5 L14 36 Z" fill="#ff6b4a" stroke="#072a3a" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="37" cy="31.5" r="4" fill="#92f2ff" stroke="#072a3a" strokeWidth="1.8" />
          <circle cx="27" cy="31.5" r="2.2" fill="#92f2ff" stroke="#072a3a" strokeWidth="1.4" />
          <circle cx="44" cy="18" r="2.2" fill="#b8f5ff" opacity="0.9" />
          <circle cx="48" cy="23" r="1.5" fill="#b8f5ff" opacity="0.85" />
        </g>
      );
    case "reef-20":
      return (
        <g>
          <path d="M20 46 L23 36 M44 46 L41 36" stroke="#ff7aa2" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="32" cy="32" rx="10" ry="12" fill="#3bb570" stroke="#072a3a" strokeWidth="2" />
          <circle cx="32" cy="17" r="4.2" fill="#6be69b" stroke="#072a3a" strokeWidth="1.8" />
          <path d="M22 28 Q14 24 16 33 Z M42 28 Q50 24 48 33 Z" fill="#6be69b" stroke="#072a3a" strokeWidth="1.6" />
          <polygon points="32,24 36.5,28.5 35,36 29,36 27.5,28.5" fill="#8ef0b2" stroke="#072a3a" strokeWidth="1.4" />
        </g>
      );
    case "forest-5":
      return (
        <g>
          <path d="M22 44 Q18 30 28 22" fill="none" stroke="#6be69b" strokeWidth="3" strokeLinecap="round" />
          <circle cx="30" cy="29" r="9.5" fill="#d9f7ff" fillOpacity="0.85" stroke={accent} strokeWidth="3" />
          <line x1="37" y1="36" x2="45" y2="44" stroke="#072a3a" strokeWidth="4.2" strokeLinecap="round" />
          <line x1="37" y1="36" x2="45" y2="44" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="30" cy="30" r="2.6" fill="#072a3a" />
          <circle cx="26.5" cy="26" r="1.4" fill="#072a3a" />
          <circle cx="30" cy="25" r="1.4" fill="#072a3a" />
          <circle cx="33.5" cy="26" r="1.4" fill="#072a3a" />
        </g>
      );
    case "forest-10":
      return (
        <g>
          <circle cx="21" cy="23" r="4" fill="#ff9436" stroke="#072a3a" strokeWidth="1.8" />
          <circle cx="43" cy="23" r="4" fill="#ff9436" stroke="#072a3a" strokeWidth="1.8" />
          <circle cx="32" cy="32" r="12" fill="#ff9436" stroke="#072a3a" strokeWidth="2" />
          <ellipse cx="32" cy="36" rx="7" ry="5" fill="#fff4df" />
          <path d="M23 28 L27 30 M41 28 L37 30 M32 20 V25" stroke="#072a3a" strokeWidth="2" strokeLinecap="round" />
          <circle cx="27.5" cy="31" r="1.7" fill="#072a3a" />
          <circle cx="36.5" cy="31" r="1.7" fill="#072a3a" />
          <polygon points="32,33.5 30,36 34,36" fill="#ff6b4a" stroke="#072a3a" strokeWidth="1.2" />
        </g>
      );
    case "forest-20":
      return (
        <g>
          <path d="M16 32 Q24 22 32 27 Q40 22 48 32 Q39 36 32 33 Q25 36 16 32 Z" fill="#ffd15c" stroke="#072a3a" strokeWidth="1.8" />
          <circle cx="32" cy="25" r="5" fill="#fff6d6" stroke="#072a3a" strokeWidth="1.8" />
          <path d="M32 24 L36 26 L32 27.5 Z" fill="#ff6b4a" stroke="#072a3a" strokeWidth="1.2" />
          <path d="M22 42 Q32 36 42 42 L42 46 Q32 42 22 46 Z" fill="#6be69b" stroke="#072a3a" strokeWidth="1.6" />
        </g>
      );
    case "river-5":
      return (
        <g>
          <path d="M18 35 H46 L41 43 H23 Z" fill="#fff8eb" stroke="#072a3a" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="26" y="27" width="12" height="8" rx="2.5" fill="#ff6b4a" stroke="#072a3a" strokeWidth="1.8" />
          <circle cx="32" cy="31" r="1.8" fill={accent} />
          <path d="M19 45 Q26 42 32 45 T45 45" fill="none" stroke="#8ff0f7" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M27 21 Q32 15 37 21 Q32 25 27 21 Z" fill="#ff8ab3" stroke="#072a3a" strokeWidth="1.4" />
        </g>
      );
    case "river-10":
      return (
        <g>
          <ellipse cx="32" cy="40" rx="14" ry="5" fill="#6bd475" stroke="#072a3a" strokeWidth="1.6" />
          <circle cx="23" cy="26" r="3" fill="#9c7248" stroke="#072a3a" strokeWidth="1.6" />
          <circle cx="41" cy="26" r="3" fill="#9c7248" stroke="#072a3a" strokeWidth="1.6" />
          <circle cx="32" cy="32" r="10.5" fill="#b38354" stroke="#072a3a" strokeWidth="2" />
          <ellipse cx="32" cy="35.5" rx="6" ry="4" fill="#f5deb8" />
          <circle cx="28" cy="30.5" r="1.6" fill="#072a3a" />
          <circle cx="36" cy="30.5" r="1.6" fill="#072a3a" />
          <ellipse cx="32" cy="34" rx="2.2" ry="1.4" fill="#072a3a" />
        </g>
      );
    case "river-20":
      return (
        <g>
          <path d="M18 34 Q28 20 44 26 Q38 35 28 36 Z" fill="#ffd15c" stroke="#072a3a" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M18 34 L13 28 L15 38 Z" fill="#ff8c42" stroke="#072a3a" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="39" cy="26.5" r="1.5" fill="#072a3a" />
          <path d="M24 44 Q32 37 40 44 Q32 47 24 44 Z" fill={accent} stroke="#072a3a" strokeWidth="1.5" />
        </g>
      );
    case "memory-master":
      return (
        <g>
          <rect x="28" y="15" width="8" height="3.5" rx="1.5" fill={accent} stroke="#072a3a" strokeWidth="1.5" />
          <circle cx="32" cy="34" r="12.5" fill="#fffaf0" stroke={accent} strokeWidth="2.8" />
          <circle cx="32" cy="34" r="12.5" fill="none" stroke="#072a3a" strokeWidth="1.6" />
          <path d="M33.5 25 L28 34 H32.5 L30.5 42 L36.5 32.5 H32 Z" fill="#ff6b4a" stroke="#072a3a" strokeWidth="1.3" strokeLinejoin="round" />
        </g>
      );
    default:
      return (
        <circle cx="32" cy="32" r="10" fill={accent} stroke="#072a3a" strokeWidth="2" />
      );
  }
}

const SIZE_CLASSES = {
  sm: "h-9 w-9",
  md: "h-12 w-12",
  lg: "h-14 w-14",
} as const;

export function AchievementBadge({
  badgeId,
  earned,
  size = "md",
  className = "",
}: AchievementBadgeProps) {
  const uid = useId().replace(/:/g, "");
  const palette = PALETTES[badgeId] ?? PALETTES["first-step"];

  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={`${SIZE_CLASSES[size]} shrink-0 drop-shadow-[0_2px_0_rgba(7,42,58,0.4)] transition ${
        earned ? "" : "grayscale opacity-45"
      } ${className}`}
    >
      <defs>
        <linearGradient id={`rim-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette.rimA} />
          <stop offset="100%" stopColor={palette.rimB} />
        </linearGradient>
        <radialGradient id={`core-${uid}`} cx="40%" cy="32%" r="68%">
          <stop offset="0%" stopColor={palette.bgA} />
          <stop offset="100%" stopColor={palette.bgB} />
        </radialGradient>
      </defs>

      <circle cx="32" cy="32" r="29" fill={`url(#rim-${uid})`} stroke="#072a3a" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="23.5" fill={`url(#core-${uid})`} stroke="#072a3a" strokeWidth="1.8" />

      <BadgeEmblem badgeId={badgeId} accent={palette.accent} />

      <path
        d="M14 23 A21 21 0 0 1 50 23"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.28"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
