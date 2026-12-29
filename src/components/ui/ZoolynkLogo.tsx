/**
 * Purpose: Unique playful Zoolynk logo — explorer critter mascot whose sun-gold goggles form the 'oo' above LYNK.
 * Caller: HomeClient, LoginClient, RegisterClient.
 * Dependencies: react, --font-display (Fredoka 700)
 * Main Exports: ZoolynkLogo
 * Side Effects: none.
 */

interface ZoolynkLogoProps {
  className?: string;
}

const DISPLAY_STYLE = {
  fontFamily: "var(--font-display), 'Fredoka', system-ui, sans-serif",
  fontWeight: 700,
} as const;

export function ZoolynkLogo({ className = "h-auto w-44" }: ZoolynkLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 432 280"
      role="img"
      aria-label="Zoolynk"
      className={`overflow-visible ${className}`}
    >
      <g transform="translate(8, 26)">
        {/* 1. Unified outer dark-ink sticker silhouette */}
        <g>
          <path
            d="M318 198 C368 198, 396 168, 384 140 C375 120, 352 128, 360 144"
            fill="none"
            stroke="#0d3b4a"
            strokeWidth="32"
            strokeLinecap="round"
          />
          <text
            x="208"
            y="216"
            textAnchor="middle"
            fontSize="82"
            letterSpacing="5"
            style={DISPLAY_STYLE}
            fill="#0d3b4a"
            stroke="#0d3b4a"
            strokeWidth="34"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            LYNK
          </text>
          <text
            x="94"
            y="128"
            textAnchor="middle"
            fontSize="112"
            style={DISPLAY_STYLE}
            fill="#0d3b4a"
            stroke="#0d3b4a"
            strokeWidth="34"
            strokeLinejoin="round"
            strokeLinecap="round"
            transform="rotate(-8 94 128)"
          >
            Z
          </text>
          <g
            transform="translate(228, 92)"
            fill="#0d3b4a"
            stroke="#0d3b4a"
            strokeWidth="30"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            <circle cx="-60" cy="-38" r="24" />
            <circle cx="60" cy="-38" r="24" />
            <path d="M0 -60 C-5 -84, 15 -100, 36 -94 C32 -72, 16 -60, 0 -60 Z" />
            <path d="M0 -60 C-10 -80, -30 -86, -40 -74 C-28 -58, -12 -56, 0 -60 Z" />
            <ellipse cx="0" cy="4" rx="80" ry="62" />
          </g>
        </g>

        {/* 2. Curled coral tail + LYNK pill */}
        <path
          d="M318 198 C368 198, 396 168, 384 140 C375 120, 352 128, 360 144"
          fill="none"
          stroke="#ff6b4a"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <g>
          <text
            x="208"
            y="216"
            textAnchor="middle"
            fontSize="82"
            letterSpacing="5"
            style={DISPLAY_STYLE}
            fill="#ff6b4a"
            stroke="#ff6b4a"
            strokeWidth="20"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            LYNK
          </text>
          <text
            x="208"
            y="216"
            textAnchor="middle"
            fontSize="82"
            letterSpacing="5"
            style={DISPLAY_STYLE}
            fill="#ffffff"
          >
            LYNK
          </text>
        </g>

        {/* 3. White inner sticker rim around Z and critter */}
        <text
          x="94"
          y="128"
          textAnchor="middle"
          fontSize="112"
          style={DISPLAY_STYLE}
          fill="#ffffff"
          stroke="#ffffff"
          strokeWidth="16"
          strokeLinejoin="round"
          strokeLinecap="round"
          transform="rotate(-8 94 128)"
        >
          Z
        </text>
        <g
          transform="translate(228, 92)"
          fill="#ffffff"
          stroke="#ffffff"
          strokeWidth="15"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <circle cx="-60" cy="-38" r="24" />
          <circle cx="60" cy="-38" r="24" />
          <path d="M0 -60 C-5 -84, 15 -100, 36 -94 C32 -72, 16 -60, 0 -60 Z" />
          <path d="M0 -60 C-10 -80, -30 -86, -40 -74 C-28 -58, -12 -56, 0 -60 Z" />
          <ellipse cx="0" cy="4" rx="80" ry="62" />
        </g>

        {/* 4. Ocean Teal Z + highlight */}
        <text
          x="94"
          y="128"
          textAnchor="middle"
          fontSize="112"
          style={DISPLAY_STYLE}
          fill="#21b2ce"
          transform="rotate(-8 94 128)"
        >
          Z
        </text>
        <ellipse
          cx="78"
          cy="63"
          rx="14"
          ry="5.5"
          fill="#ffffff"
          opacity="0.65"
          transform="rotate(-8 78 63)"
        />

        {/* 5. Explorer critter face whose goggles form the 'oo' */}
        <g transform="translate(228, 92)">
          <g
            fill="#0d3b4a"
            stroke="#0d3b4a"
            strokeWidth="8"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            <circle cx="-60" cy="-38" r="24" />
            <circle cx="60" cy="-38" r="24" />
            <ellipse cx="0" cy="4" rx="80" ry="62" />
          </g>

          <circle cx="-60" cy="-38" r="24" fill="#ff6b4a" />
          <circle cx="-58" cy="-36" r="12" fill="#ffd9c9" />
          <circle cx="60" cy="-38" r="24" fill="#ff6b4a" />
          <circle cx="58" cy="-36" r="12" fill="#ffd9c9" />

          <path
            d="M0 -60 C-5 -84, 15 -100, 36 -94 C32 -72, 16 -60, 0 -60 Z"
            fill="#3f9d63"
            stroke="#0d3b4a"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path
            d="M0 -60 C-10 -80, -30 -86, -40 -74 C-28 -58, -12 -56, 0 -60 Z"
            fill="#63c785"
            stroke="#0d3b4a"
            strokeWidth="6"
            strokeLinejoin="round"
          />

          <ellipse cx="0" cy="4" rx="80" ry="62" fill="#ff6b4a" />
          <ellipse cx="0" cy="30" rx="52" ry="32" fill="#fff7ea" />
          <ellipse cx="-46" cy="24" rx="9" ry="5.5" fill="#ff9d87" opacity="0.75" />
          <ellipse cx="46" cy="24" rx="9" ry="5.5" fill="#ff9d87" opacity="0.75" />

          <rect x="-80" y="-18" width="160" height="16" rx="8" fill="#0d3b4a" />

          <rect
            x="-14"
            y="-16"
            width="28"
            height="14"
            rx="6"
            fill="#ffd15c"
            stroke="#0d3b4a"
            strokeWidth="6"
          />
          <circle cx="-34" cy="-9" r="34" fill="#ffd15c" stroke="#0d3b4a" strokeWidth="7" />
          <circle cx="-34" cy="-9" r="22" fill="#ffffff" stroke="#0d3b4a" strokeWidth="5" />
          <circle cx="34" cy="-9" r="34" fill="#ffd15c" stroke="#0d3b4a" strokeWidth="7" />
          <circle cx="34" cy="-9" r="22" fill="#ffffff" stroke="#0d3b4a" strokeWidth="5" />

          <circle cx="-31" cy="-8" r="12" fill="#0d3b4a" />
          <circle cx="-36" cy="-13" r="4.5" fill="#ffffff" />
          <circle cx="-26" cy="-3" r="2.2" fill="#ffffff" />

          <circle cx="31" cy="-8" r="12" fill="#0d3b4a" />
          <circle cx="26" cy="-13" r="4.5" fill="#ffffff" />
          <circle cx="36" cy="-3" r="2.2" fill="#ffffff" />

          <path
            d="M-47 -18 A17 17 0 0 1 -28 -25"
            fill="none"
            stroke="#9be7f5"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M21 -18 A17 17 0 0 1 40 -25"
            fill="none"
            stroke="#9be7f5"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.85"
          />

          <ellipse cx="0" cy="22" rx="8" ry="5.5" fill="#0d3b4a" />
          <path
            d="M-13 32 C-8 40, -2 40, 0 33 C2 40, 8 40, 13 32"
            fill="none"
            stroke="#0d3b4a"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </svg>
  );
}
