/**
 * Purpose: Colorful illustrated SVG character avatars for child profiles (PRD §4, zero emojis).
 * Caller: HomeClient, ParentClient
 * Dependencies: react
 * Main Exports: KidAvatar
 * Side Effects: none.
 */

"use client";

interface KidAvatarProps {
  name: string;
  size?: "sm" | "md" | "lg";
}

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-14 w-14",
};

export function KidAvatar({ name, size = "md" }: KidAvatarProps) {
  const cls = `${SIZE_CLASSES[size]} shrink-0 rounded-full border-2 border-ink`;

  if (name === "bulan") {
    return (
      <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
        <circle cx="24" cy="24" r="24" fill="#1c8ea3" />
        <circle cx="24" cy="25" r="13" fill="#ffd9b3" stroke="#0e2530" strokeWidth="2" />
        <rect x="13" y="18" width="22" height="10" rx="5" fill="#7be3f2" stroke="#0e2530" strokeWidth="2" />
        <circle cx="19.5" cy="23" r="1.8" fill="#0e2530" />
        <circle cx="28.5" cy="23" r="1.8" fill="#0e2530" />
        <path d="M20 31c2.5 2 5.5 2 8 0" fill="none" stroke="#0e2530" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === "ombak") {
    return (
      <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
        <circle cx="24" cy="24" r="24" fill="#4fb3d9" />
        <path
          d="M12 28c0-9 7-15 15-14 5 1 9 5 9 10-3 1-5 2-6 4H12Z"
          fill="#f4fbf8"
          stroke="#0e2530"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="27" cy="21" r="2" fill="#0e2530" />
        <path d="M22 25c2 1.5 5 1.5 7 0" fill="none" stroke="#0e2530" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === "daun") {
    return (
      <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
        <circle cx="24" cy="24" r="24" fill="#7ee0a0" />
        <ellipse cx="24" cy="27" rx="13" ry="10" fill="#3f9d63" stroke="#0e2530" strokeWidth="2" />
        <circle cx="24" cy="17" r="7" fill="#63c785" stroke="#0e2530" strokeWidth="2" />
        <circle cx="21.5" cy="16" r="1.5" fill="#0e2530" />
        <circle cx="26.5" cy="16" r="1.5" fill="#0e2530" />
        <path d="M21.5 19.5c1.5 1.2 3.5 1.2 5 0" fill="none" stroke="#0e2530" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === "awan") {
    return (
      <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
        <circle cx="24" cy="24" r="24" fill="#9bd5f0" />
        <path
          d="M11 28c0-7 6-12 14-12 7 0 12 4 12 11 0 4-3 7-8 7H17c-4 0-6-2-6-6Z"
          fill="#2d769c"
          stroke="#0e2530"
          strokeWidth="2"
        />
        <path d="M24 16v-5M24 11l-3-2M24 11l3-2" stroke="#f4fbf8" strokeWidth="2" strokeLinecap="round" />
        <circle cx="29" cy="23" r="1.8" fill="#f4fbf8" />
        <path d="M18 29c4 2 9 2 13 0" fill="none" stroke="#f4fbf8" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === "karang") {
    return (
      <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
        <circle cx="24" cy="24" r="24" fill="#f5b8db" />
        <circle cx="24" cy="21" r="10" fill="#c86ba8" stroke="#0e2530" strokeWidth="2" />
        <path
          d="M14 31c2-3 4-3 5 0s3 3 5 0 4-3 5 0 3 3 5 0"
          fill="none"
          stroke="#c86ba8"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="20.5" cy="20" r="1.8" fill="#0e2530" />
        <circle cx="27.5" cy="20" r="1.8" fill="#0e2530" />
        <path d="M21 24.5c2 1.5 4 1.5 6 0" fill="none" stroke="#0e2530" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill="#ffd15c" />
      <polygon
        points="24,8 28.5,18 39,19 31,26.5 33,37 24,31.5 15,37 17,26.5 9,19 19.5,18"
        fill="#ff6b4a"
        stroke="#0e2530"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="21.5" cy="22" r="1.5" fill="#0e2530" />
      <circle cx="26.5" cy="22" r="1.5" fill="#0e2530" />
      <path d="M21.5 25.5c1.5 1.2 3.5 1.2 5 0" fill="none" stroke="#0e2530" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
