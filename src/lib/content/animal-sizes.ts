/**
 * Purpose: Real-world animal size reference data (meters) and kid-friendly size comparison helpers.
 * Caller: KoleksiClient, tests.
 * Dependencies: ../game/types
 * Main Exports: ANIMAL_REAL_METERS, SIZE_REFERENCES, getAnimalRealMeters, formatSizeLabel, describeSizeComparison
 * Side Effects: none.
 */

import type { Animal } from "../game/types";

export const ANIMAL_REAL_METERS: Record<string, number> = {
  // Terumbu Karang (20)
  "ikan-badut": 0.11,
  "botana-biru": 0.3,
  "bintang-laut": 0.25,
  "ikan-lepu": 0.35,
  "kuda-laut": 0.18,
  "penyu-hijau": 1.2,
  gurita: 0.45,
  "pari-manta": 4.5,
  "lumba-lumba": 2.6,
  "hiu-karang-sirip-hitam": 1.6,
  "hiu-paus": 12.0,
  "ikan-napoleon": 1.8,
  "ikan-mandarin": 0.08,
  "ikan-buntal-kotak": 0.4,
  "ikan-buntal-landak": 0.5,
  "ikan-mola-mola": 2.8,
  "ikan-layaran": 3.0,
  "ikan-platak": 0.45,
  "ikan-barakuda": 1.7,
  "ubur-ubur-kristal": 0.25,

  // Hutan Tropis Indonesia (20)
  "harimau-sumatra": 2.3,
  "gajah-sumatra": 3.2,
  "badak-jawa": 3.1,
  "beruang-madu": 1.4,
  "macan-kumbang": 2.0,
  "rusa-timor": 1.7,
  "babi-hutan": 1.4,
  "kera-hutan": 0.9,
  komodo: 2.8,
  "elang-jawa": 0.7,
  "burung-tukan": 0.55,
  "burung-nuri": 0.35,
  "burung-hantu-hutan": 0.45,
  "burung-kolibri": 0.12,
  "merpati-hutan": 0.32,
  "ular-sanca": 5.5,
  "bunglon-hutan": 0.4,
  "kupu-sayap-burung": 0.18,
  "belalang-sembah": 0.1,
  "lebah-hutan": 0.03,

  // Sungai & Rawa (20)
  "ikan-arwana": 0.9,
  "itik-rawa": 0.45,
  "katak-rawa": 0.12,
  "capung-rawa": 0.11,
  "ikan-cupang": 0.07,
  "ikan-koi": 0.65,
  "buaya-muara": 5.0,
  "berang-berang": 0.95,
  "lele-raksasa": 2.0,
  "ikan-gabus": 0.8,
  "ikan-gurame": 0.6,
  "ikan-pemanah": 0.25,
  "ikan-pelangi-papua": 0.12,
  "ikan-betok": 0.2,
  "ikan-piranha": 0.3,
  "ikan-diskus": 0.2,
  "ikan-manfish": 0.15,
  "ikan-belalai-gajah": 0.25,
  "ikan-aligator": 2.2,
  axolotl: 0.25,
};

export interface SizeReference {
  id: "child" | "boat" | "car";
  label: string;
  axisLabel: string;
  meters: number;
}

export const SIZE_REFERENCES: SizeReference[] = [
  { id: "child", label: "Anak 6 Thn", axisLabel: "Tinggi anak 6 thn", meters: 1.15 },
  { id: "boat", label: "Perahu", axisLabel: "Panjang perahu", meters: 3.5 },
  { id: "car", label: "Mobil", axisLabel: "Panjang mobil", meters: 4.5 },
];

export function getAnimalAxisLabel(animal: Pick<Animal, "id">): string {
  if (animal.id === "gajah-sumatra") return "Tinggi bahu";
  if (animal.id === "pari-manta" || animal.id === "elang-jawa" || animal.id === "kupu-sayap-burung") {
    return "Rentang sayap";
  }
  return "Panjang tubuh";
}

export function getAnimalRealMeters(animal: Pick<Animal, "id" | "targetSize">): number {
  return ANIMAL_REAL_METERS[animal.id] ?? Math.max(0.1, (animal.targetSize ?? 1.5) * 0.6);
}

export function formatSizeLabel(meters: number): string {
  if (meters < 1) {
    return `${Math.round(meters * 100)} cm`;
  }
  return `${meters.toFixed(1).replace(".", ",")} m`;
}

export function describeSizeComparison(
  animalMeters: number,
  refMeters: number,
  refLabel: string,
): string {
  const ratio = animalMeters / Math.max(refMeters, 0.01);
  if (ratio >= 1.8) {
    return `Sekitar ${ratio.toFixed(1).replace(".", ",")}× lebih besar dari ${refLabel}!`;
  }
  if (ratio >= 1.1) {
    return `Sedikit lebih besar dari ${refLabel}.`;
  }
  if (ratio >= 0.85) {
    return `Ukurannya hampir sama dengan ${refLabel}!`;
  }
  if (ratio >= 0.35) {
    return `Lebih kecil dari ${refLabel} (sekitar separuhnya).`;
  }
  const inv = Math.max(2, Math.round(refMeters / Math.max(animalMeters, 0.01)));
  return `Jauh lebih mungil — sekitar ${inv}× lebih kecil dari ${refLabel}.`;
}
