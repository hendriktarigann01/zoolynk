/**
 * Purpose: Content seed for region Terumbu Karang (PRD §8 urutan 1) — 5 hewan.
 * Caller: ../loader
 * Dependencies: ../../game/types
 * Main Exports: REGION_TERUMBU_ANIMALS
 * Side Effects: none.
 *
 * Fakta hanya yang bertanda verified yang tayang (PRD §8). Suara hewan
 * belum ada (aset di-skip), karena itu misi tebak-suara belum pernah ditawarkan.
 */

import type { Animal, Region } from "../../game/types";

export const REGION_TERUMBU: Region = {
  id: "terumbu-karang",
  name: "Terumbu Karang",
  order: 1,
  status: "published",
  biome: "laut dangkal",
  palette: "#2aa6b8",
};

const ADW = "https://animaldiversity.org/accounts";

export const REGION_TERUMBU_ANIMALS: Animal[] = [
  {
    id: "ikan-badut",
    regionId: "terumbu-karang",
    name: "Ikan Badut",
    group: "Ikan",
    status: "published",
    tagline: "Rumahnya di antara anemone",
    color: "#f28c28",
    assets: [],
    placeholder: true,
    facts: [
      {
        id: "f-ikan-badut-1",
        animalId: "ikan-badut",
        text: "Ikan badut makan plankton kecil dan alga di sekitar anemone.",
        sourceUrl: `${ADW}/Amphiprion_ocellaris/`,
        checkedAt: "2026-12-22",
        status: "verified",
      },
      {
        id: "f-ikan-badut-2",
        animalId: "ikan-badut",
        text: "Anemone melindunginya karena sengat anemone tidak melukainya.",
        sourceUrl: `${ADW}/Amphiprion_ocellaris/`,
        checkedAt: "2026-12-22",
        status: "verified",
      },
    ],
    missions: [
      {
        id: "m-ikan-badut-makan",
        animalId: "ikan-badut",
        type: "beri-makan",
        skill: "recognizing",
        level: 1,
        prompt: "Apa makanan ikan badut?",
        options: ["Plankton", "Daun", "Batu"],
        answer: "Plankton",
        hint: "Ikan badut menangkap plankton di dekat anemone.",
        requires: [],
      },
      {
        id: "m-ikan-badut-cari",
        animalId: "ikan-badut",
        type: "kamuflase",
        skill: "search",
        level: 2,
        prompt: "Di mana ikan badut bersembunyi?",
        options: ["Anemone", "Batu", "Kayu"],
        answer: "Anemone",
        hint: "Tentakel anemone menyembunyikannya.",
        requires: [],
      },
    ],
  },
  {
    id: "penyu-hijau",
    regionId: "terumbu-karang",
    name: "Penyu Hijau",
    group: "Reptil",
    status: "published",
    tagline: "Berjalan jauh untuk bertelur",
    color: "#3f9d63",
    assets: [],
    placeholder: true,
    facts: [
      {
        id: "f-penyu-hijau-1",
        animalId: "penyu-hijau",
        text: "Penyu hijau makan alga, lamun, dan hewan laut kecil.",
        sourceUrl: `${ADW}/Chelonia_mydas/`,
        checkedAt: "2026-12-22",
        status: "verified",
      },
    ],
    missions: [
      {
        id: "m-penyu-antar",
        animalId: "penyu-hijau",
        type: "antar-ke-induk",
        skill: "matching",
        level: 1,
        prompt: "Tukik mana yang induknya penyu hijau?",
        options: ["Tukik penyu", "Anak katak", "Anak buaya"],
        answer: "Tukik penyu",
        hint: "Tukik menetas di pasir pantai.",
        requires: [],
      },
      {
        id: "m-penyu-jejak",
        animalId: "penyu-hijau",
        type: "cocokkan-jejak",
        skill: "matching",
        level: 2,
        prompt: "Jejak mana milik penyu?",
        options: ["Jejak sirip", "Jejak kaki", "Jejak ekor"],
        answer: "Jejak sirip",
        hint: "Penyu menyeret siripnya di pasir.",
        requires: [],
      },
    ],
  },
  {
    id: "gurita",
    regionId: "terumbu-karang",
    name: "Gurita",
    group: "Invertebrata lain",
    status: "published",
    tagline: "Delapan lengan, banyak akal",
    color: "#c86ba8",
    assets: [],
    placeholder: true,
    facts: [
      {
        id: "f-gurita-1",
        animalId: "gurita",
        text: "Gurita berburu siput dan kerang dengan lengannya.",
        sourceUrl: `${ADW}/Octopus_vulgaris/`,
        checkedAt: "2026-12-22",
        status: "verified",
      },
    ],
    missions: [
      {
        id: "m-gurita-makan",
        animalId: "gurita",
        type: "beri-makan",
        skill: "recognizing",
        level: 1,
        prompt: "Apa makanan gurita?",
        options: ["Kerang", "Rumput", "Buah"],
        answer: "Kerang",
        hint: "Gurita membuka cangkang kerang dengan lengannya.",
        requires: [],
      },
    ],
  },
  {
    id: "bintang-laut",
    regionId: "terumbu-karang",
    name: "Bintang Laut",
    group: "Invertebrata lain",
    status: "published",
    tagline: "Lima lengan yang kuat",
    color: "#e0563f",
    assets: [],
    placeholder: true,
    facts: [
      {
        id: "f-bintang-laut-1",
        animalId: "bintang-laut",
        text: "Bintang laut memangsa kerang dan siput dengan lengannya.",
        sourceUrl: `${ADW}/Asterias_rubens/`,
        checkedAt: "2026-12-22",
        status: "verified",
      },
    ],
    missions: [
      {
        id: "m-bintang-makan",
        animalId: "bintang-laut",
        type: "beri-makan",
        skill: "recognizing",
        level: 2,
        prompt: "Apa makanan bintang laut?",
        options: ["Kerang", "Alga", "Plankton"],
        answer: "Kerang",
        hint: "Lengannya menarik cangkang kerang sampai terbuka.",
        requires: [],
      },
    ],
  },
  {
    id: "hiu-karang-sirip-hitam",
    regionId: "terumbu-karang",
    name: "Hiu Karang Sirip Hitam",
    group: "Ikan",
    status: "published",
    tagline: "Berenang di air dangkal",
    color: "#7f95a6",
    assets: [],
    placeholder: true,
    facts: [
      {
        id: "f-hiu-1",
        animalId: "hiu-karang-sirip-hitam",
        text: "Ujung sirip punggungnya berwarna hitam dan hidup di air dangkal.",
        sourceUrl: `${ADW}/Carcharhinus_melanopterus/`,
        checkedAt: "2026-12-22",
        status: "unverified",
      },
    ],
    missions: [
      {
        id: "m-hiu-metu",
        animalId: "hiu-karang-sirip-hitam",
        type: "beri-makan",
        skill: "recognizing",
        level: 3,
        prompt: "Apa makanan hiu karang sirip hitam?",
        options: ["Ikan kecil", "Alga", "Kerang"],
        answer: "Ikan kecil",
        hint: "Hiu berburu ikan di sekitar terumbu.",
        requires: [],
      },
    ],
  },
];
