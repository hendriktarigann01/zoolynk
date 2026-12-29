/**
 * Purpose: Clear, scannable how-to-play and parent guide modal ("Panduan / Cara Main").
 * Caller: HomeClient, ParentClient
 * Dependencies: lucide-react, BigButton, react
 * Main Exports: GuideModal
 * Side Effects: locks Escape key to close while open.
 */

"use client";

import { BookOpen, Compass, Gamepad2, ShieldCheck, Volume2, X } from "lucide-react";
import { useEffect } from "react";
import { BigButton } from "./BigButton";

interface GuideModalProps {
  open: boolean;
  onClose: () => void;
}

const GUIDE_ITEMS = [
  {
    Icon: Compass,
    title: "1. Pilih Umur & Dunia 3D",
    text: "Ada 3 bioma Nusantara (Terumbu Karang, Hutan Tropis Indonesia, dan Sungai & Rawa) berisi 60 satwa dengan tingkat tantangan yang menyesuaikan umur 3–12 tahun.",
  },
  {
    Icon: Gamepad2,
    title: "2. Jelajahi Dunia dengan Mudah",
    text: "Gunakan joystick di kiri (atau ketuk lantai 3D / tombol panah keyboard) untuk bergerak, seret layar untuk memutar kamera, serta tombol Naik/Turun saat menyelam atau menerbangkan drone.",
  },
  {
    Icon: Volume2,
    title: "3. Cerita Suara & 3 Tantangan",
    text: "Dekati satwa atau ketuk penanda jingga untuk mendengarkan 3 fakta cerita berbahasa Indonesia, lalu mainkan mini-game dan kuis singkat untuk membuka kartu koleksi.",
  },
  {
    Icon: BookOpen,
    title: "4. Koleksi, Ukuran Nyata & Memori",
    text: "Di menu Koleksi, anak bisa melihat kartu foto satwa asli, membandingkan ukuran tubuhnya dengan tinggi anak, mendengar suara hewan, dan bermain kartu memori.",
  },
  {
    Icon: ShieldCheck,
    title: "5. Kontrol Orang Tua & Keamanan",
    text: "Gratis, bebas iklan, dan aman untuk anak. Orang tua bisa memasang PIN 4 angka, mengatur pengingat jeda bermain (10–60 menit), memantau laporan belajar, serta mencadangkan progres ke akun.",
  },
] as const;

export function GuideModal({ open, onClose }: GuideModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Panduan Bermain Zoolynk"
      className="fixed inset-0 z-50 grid place-items-center bg-ink/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="zoolynk-scroll flex max-h-[86dvh] w-full max-w-md flex-col overflow-hidden rounded-[2rem] border-2 border-ink bg-foam shadow-[0_8px_0_0_var(--color-ink)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b-2 border-ink/15 bg-white px-5 py-4">
          <div>
            <h2 className="text-xl font-black text-ink">Panduan Zoolynk</h2>
            <p className="text-xs font-bold text-deep/70">Cara bermain & panduan orang tua</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-foam text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="zoolynk-scroll flex-1 space-y-3 overflow-y-auto p-5">
          {GUIDE_ITEMS.map(({ Icon, title, text }) => (
            <div
              key={title}
              className="flex items-start gap-3 rounded-2xl border-2 border-ink/20 bg-white p-3.5"
            >
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-ink bg-sun/45 text-ink">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-black text-ink">{title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-deep/80">{text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t-2 border-ink/15 bg-white p-4">
          <BigButton tone="sea" className="min-h-12 w-full text-base" onClick={onClose}>
            Mengerti, ayo main!
          </BigButton>
        </div>
      </div>
    </div>
  );
}
