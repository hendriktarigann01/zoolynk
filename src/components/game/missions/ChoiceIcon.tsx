/**
 * Purpose: High-contrast geometric SVG icons for mission choices (no emojis, PRD §13).
 * Caller: Mission view components and tests.
 * Dependencies: react
 * Main Exports: ChoiceIcon, choiceIconKind, ChoiceIconKind
 * Side Effects: none.
 */

"use client";

export type ChoiceIconKind =
  | "plankton"
  | "shell"
  | "shrimp"
  | "shark"
  | "dolphin"
  | "seahorse"
  | "frog"
  | "croc"
  | "bird"
  | "turtle"
  | "starfish"
  | "octopus"
  | "fin"
  | "fish"
  | "coral"
  | "plant"
  | "rock"
  | "trash"
  | "jelly"
  | "crab"
  | "track"
  | "wheel"
  | "cloud"
  | "action"
  | "generic";

export function choiceIconKind(label: string): ChoiceIconKind {
  const key = label.toLowerCase();
  if (key.includes("plankton") || key.includes("alga")) return "plankton";
  if (key.includes("kerang") || key.includes("siput") || key.includes("cangkang")) return "shell";
  if (key.includes("udang")) return "shrimp";
  if (key.includes("plastik") || key.includes("botol") || key.includes("kaleng") || key.includes("jaring")) {
    return "trash";
  }
  if (key.includes("ubur") || key.includes("spons")) return "jelly";
  if (key.includes("kepiting") || key.includes("cumi") || key.includes("kerang kecil")) return "crab";
  if (key.includes("hiu")) return "shark";
  if (key.includes("lumba")) return "dolphin";
  if (key.includes("kuda laut")) return "seahorse";
  if (key.includes("katak") || key.includes("berudu")) return "frog";
  if (key.includes("buaya")) return "croc";
  if (
    key.includes("ayam") ||
    key.includes("burung") ||
    key.includes("sayap") ||
    key.includes("bulu") ||
    key.includes("serangga") ||
    key.includes("lebah") ||
    key.includes("kupu") ||
    key.includes("capung") ||
    key.includes("nyamuk") ||
    key.includes("lalat")
  ) {
    return "bird";
  }
  if (key.includes("tukik") || key.includes("penyu") || key.includes("bertelur")) return "turtle";
  if (key.includes("lima lengan")) return "starfish";
  if (key.includes("gurita") || key.includes("menyamar") || key.includes("lengan") || key.includes("tentakel")) return "octopus";
  if (key.includes("sirip") || key.includes("melayang") || key.includes("berenang") || key.includes("cepat") || key.includes("melesat") || key.includes("layar") || key.includes("insang")) return "fin";
  if (key.includes("ikan") || key.includes("barakuda") || key.includes("ramping") || key.includes("menjuntai") || key.includes("pipih") || key.includes("buntal") || key.includes("sungai") || key.includes("rawa") || key.includes("air") || key.includes("laut")) return "fish";
  if (key.includes("koral") || key.includes("terumbu") || key.includes("karang")) return "coral";
  if (
    key.includes("anemone") ||
    key.includes("lamun") ||
    key.includes("rumput") ||
    key.includes("daun") ||
    key.includes("pohon") ||
    key.includes("buah") ||
    key.includes("sarang") ||
    key.includes("hutan") ||
    key.includes("bunga") ||
    key.includes("madu") ||
    key.includes("nektar") ||
    key.includes("biji") ||
    key.includes("akar") ||
    key.includes("ranting") ||
    key.includes("kepompong") ||
    key.includes("tumbuhan")
  ) {
    return "plant";
  }
  if (
    key.includes("batu") ||
    key.includes("gua") ||
    key.includes("pasir") ||
    key.includes("kayu") ||
    key.includes("merayap") ||
    key.includes("merangkak") ||
    key.includes("menempel") ||
    key.includes("kubus") ||
    key.includes("kotak") ||
    key.includes("duri") ||
    key.includes("sisik") ||
    key.includes("lumpur") ||
    key.includes("gunung") ||
    key.includes("gurun") ||
    key.includes("perisai") ||
    key.includes("kapas") ||
    key.includes("tanah") ||
    key.includes("liang") ||
    key.includes("kerikil") ||
    key.includes("kaca")
  ) {
    return "rock";
  }
  if (key.includes("roda") || key.includes("kapal") || key.includes("bulat") || key.includes("mengembang") || key.includes("piring") || key.includes("gelembung") || key.includes("radar")) return "wheel";
  if (
    key.includes("jejak") ||
    key.includes("kaki") ||
    key.includes("ekor") ||
    key.includes("lilitan") ||
    key.includes("mengayuh") ||
    key.includes("tanduk") ||
    key.includes("cula") ||
    key.includes("belalai") ||
    key.includes("jambul") ||
    key.includes("lidah") ||
    key.includes("gigi") ||
    key.includes("kumis") ||
    key.includes("paruh") ||
    key.includes("moncong") ||
    key.includes("antenna") ||
    key.includes("gading")
  ) {
    return "track";
  }
  if (
    key.includes("awan") ||
    key.includes("terbang") ||
    key.includes("salju") ||
    key.includes("senja") ||
    key.includes("hangat") ||
    key.includes("berpendar") ||
    key.includes("lampu") ||
    key.includes("segitiga") ||
    key.includes("cahaya") ||
    key.includes("listrik") ||
    key.includes("malam") ||
    key.includes("panas") ||
    key.includes("dingin") ||
    key.includes("udara") ||
    key.includes("oksigen") ||
    key.includes("petir") ||
    key.includes("hari") ||
    key.includes("sinar") ||
    key.includes("api")
  ) {
    return "cloud";
  }
  if (
    key.includes("berjalan") ||
    key.includes("melompat") ||
    key.includes("memanjat") ||
    key.includes("tidur") ||
    key.includes("bernyanyi") ||
    key.includes("berlari") ||
    key.includes("menyelam") ||
    key.includes("menyembur") ||
    key.includes("memecah") ||
    key.includes("memotong") ||
    key.includes("mendorong") ||
    key.includes("memompa") ||
    key.includes("meniup") ||
    key.includes("mengejar") ||
    key.includes("menggali") ||
    key.includes("menonjol") ||
    key.includes("lend") ||
    key.includes("mata") ||
    key.includes("mulut") ||
    key.includes("kecil sekali") ||
    key.includes("bintang") ||
    key.includes("pita") ||
    key.includes("totol") ||
    key.includes("menyaring") ||
    key.includes("mengubah") ||
    key.includes("menari") ||
    key.includes("melilit") ||
    key.includes("menyerap") ||
    key.includes("menumbuhkan") ||
    key.includes("menjaga") ||
    key.includes("menggemburkan") ||
    key.includes("minyak") ||
    key.includes("berubah") ||
    key.includes("warna") ||
    key.includes("hitam") ||
    key.includes("merah") ||
    key.includes("putih") ||
    key.includes("hijau") ||
    key.includes("kuning") ||
    key.includes("biru") ||
    key.includes("berongga") ||
    key.includes("tajam") ||
    key.includes("seluruh") ||
    key.includes("labirin") ||
    key.includes("kadal") ||
    key.includes("rusa") ||
    key.includes("tikus") ||
    key.includes("licin") ||
    key.includes("oranye") ||
    key.includes("emas") ||
    key.includes("perak") ||
    key.includes("polos") ||
    key.includes("kelompok") ||
    key.includes("burayak") ||
    key.includes("induk") ||
    key.includes("kaca") ||
    key.includes("selamanya") ||
    key.includes("menyentuh") ||
    key.includes("meninggalkan") ||
    key.includes("membangun") ||
    key.includes("mengubur") ||
    key.includes("teropong") ||
    key.includes("senter") ||
    key.includes("dahan") ||
    key.includes("pipi") ||
    key.includes("tubuh") ||
    key.includes("baling") ||
    key.includes("tukan") ||
    key.includes("elang") ||
    key.includes("mengangkat") ||
    key.includes("menggelinding") ||
    key.includes("menitipkan") ||
    key.includes("transparan") ||
    key.includes("ular") ||
    key.includes("tumpul") ||
    key.includes("lembut") ||
    key.includes("nimfa") ||
    key.includes("pemangsa")
  ) {
    return "action";
  }
  return "generic";
}

export function ChoiceIcon({ label }: { label: string }) {
  const kind = choiceIconKind(label);

  if (kind === "plankton") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <circle cx="8" cy="9" r="3" fill="currentColor" />
        <circle cx="16" cy="8" r="2.2" fill="currentColor" />
        <circle cx="13" cy="16" r="2.6" fill="currentColor" />
      </svg>
    );
  }

  if (kind === "shell") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <path
          d="M4 15c0-5 3.6-9 8-9s8 4 8 9l-8 4-8-4Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M12 6v13" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }

  if (kind === "shrimp") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <path
          d="M17 8c-4-3-9-1-10 4-1 4 2 7 6 7M17 8l3-2M17 8l2 3M8 14l-2 3"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === "shark" || kind === "fin") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <path
          d="M5 18c2-7 6-11 12-12-2 5-1 8 2 12H5Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === "dolphin" || kind === "fish") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <path
          d="M4 12c3-4 8-5 12-2l4-3v10l-4-3c-4 3-9 2-12-2Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === "seahorse") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <path
          d="M14 5a3 3 0 0 0-5 2l3 2c-3 2-3 6 0 8a2.5 2.5 0 1 0 3.5-2.3"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M14 5l3 1" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === "frog") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <circle cx="8" cy="8" r="2.2" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="16" cy="8" r="2.2" fill="none" stroke="currentColor" strokeWidth="2" />
        <path
          d="M5 14c0 3 3 5 7 5s7-2 7-5c0-2-2-4-7-4s-7 2-7 4Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
      </svg>
    );
  }

  if (kind === "croc") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <path
          d="M3 15h14l4-3-4-2H9l-3 2H3v3Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="15" cy="11.5" r="1" fill="currentColor" />
      </svg>
    );
  }

  if (kind === "bird") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <path
          d="M4 15c3-5 8-7 13-4l3-2-1 4c-2 4-7 6-15 2Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === "turtle") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <ellipse cx="12" cy="12" rx="7" ry="5" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="12" cy="5" r="2" fill="currentColor" />
      </svg>
    );
  }

  if (kind === "starfish") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <polygon
          points="12,3 14.8,9 21,9.6 16.2,14 17.6,20.4 12,17 6.4,20.4 7.8,14 3,9.6 9.2,9"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === "octopus") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <circle cx="12" cy="9" r="4.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <path
          d="M6 19c1-3 3-4 6-4s5 1 6 4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (kind === "coral") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <path
          d="M12 20v-7M12 13l-4-4V5M12 13l4-4V5M8 10l-3-2M16 10l3-2M7 20h10"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (kind === "plant") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <path
          d="M12 20V8M12 14c-3 0-5-2-5-5M12 12c3 0 5-2 5-5M7 20h10"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (kind === "rock") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <polygon
          points="5,18 8,8 16,7 20,18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === "trash") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <path
          d="M7 8h10l-1 12H8L7 8ZM9 8V5h2l1 1.5L13 5h2v3"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === "jelly") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <path
          d="M6 12a6 6 0 0 1 12 0H6Zm2 0v6m4-6v7m4-7v6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === "crab") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <ellipse cx="12" cy="14" rx="5" ry="3.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <path
          d="M8 11 5 7M16 11l3-4M7 15l-3 2M17 15l3 2"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (kind === "wheel") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>
    );
  }

  if (kind === "track") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <ellipse cx="9" cy="15" rx="2.5" ry="3.5" fill="currentColor" />
        <ellipse cx="15" cy="10" rx="2.5" ry="3.5" fill="currentColor" />
      </svg>
    );
  }

  if (kind === "cloud") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <path
          d="M7 17h10a3.5 3.5 0 0 0 .5-6.9A4.5 4.5 0 0 0 8.6 9 3.5 3.5 0 0 0 7 17Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === "action") {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <path
          d="M5 12h12M13 7l5 5-5 5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
      <rect
        x="6"
        y="6"
        width="12"
        height="12"
        rx="4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
      />
    </svg>
  );
}
