/**
 * Purpose: Fetch 20 open-license real underwater wildlife photos from Wikimedia Commons and optimize as 4:3 WebP cards.
 * Caller: npm run build:cards
 * Dependencies: node:child_process, node:fs, node:path, node:util
 * Main Exports: none.
 * Side Effects: caches downloads in .cache/cards/ and writes public/assets/cards/<id>.webp.
 */

import { execFile } from "node:child_process";
import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const CACHE_DIR = resolve(".cache/cards");
const OUT_DIR = resolve("public/assets/cards");
const USER_AGENT = "ZoolynkBot/1.0 (https://zoolynk.htsolution.my.id; educational-kids-app)";

const CARD_SOURCES: Record<string, string> = {
  "ikan-badut": "File:Clown fish in the Andaman Coral Reef.jpg",
  "botana-biru": "File:Paletten-Doktorfisch Münster.JPG",
  "ikan-lepu": "File:Pterois volitans Manado-e edit.jpg",
  "kuda-laut": "File:Hal - Hippocampus kuda - 4.jpg",
  "penyu-hijau": "File:Green sea turtle (Chelonia mydas) Moorea.jpg",
  gurita: "File:Octopus2.jpg",
  "bintang-laut": "File:Asterias rubens.jpg",
  "pari-manta": "File:Manta birostris-Thailand4.jpg",
  "lumba-lumba": "File:Tursiops truncatus 01-cropped.jpg",
  "hiu-karang-sirip-hitam": "File:Blacktip reef shark (Carcharhinus melanopterus) Moorea.jpg",
  "hiu-paus": "File:Similan Dive Center - great whale shark.jpg",
  "ikan-napoleon": "File:Cheilinus undulatus Maldives.JPG",
  "ikan-mandarin": "File:Synchiropus splendidus 2 Luc Viatour.jpg",
  "ikan-buntal-kotak": "File:Ostracion cubicum 400115646.jpg",
  "ikan-buntal-landak":
    "File:Pez erizo de espinas largas (Diodon holocanthus), islas Ad Dimaniyat, Omán, 2024-08-14, DD 63.jpg",
  "ikan-mola-mola": "File:Mola mola.jpg",
  "ikan-layaran": "File:Istiophorus platypterus 101956558.jpg",
  "ikan-platak": "File:Platax, Mauritius.jpg",
  "ikan-barakuda": "File:Gran barracuda (Sphyraena barracuda), Yeda, Arabia Saudita, 2025-05-20, DD 118.jpg",
  "ubur-ubur-kristal": "File:Aequorea4.jpg",
  "harimau-sumatra": "File:Sumatran_Tiger_Berlin_Tierpark.jpg",
  "gajah-sumatra": "File:Elephant_Sumatra_ProfilG.jpg",
  "badak-jawa": "File:Rhinoceros_sondaicus_in_London_Zoo.jpg",
  "beruang-madu": "File:Sun-bear.jpg",
  "macan-kumbang": "File:Black_Panther_-_India.jpg",
  "rusa-timor": "File:Javan_Deer_couple_-_Baluran_NP_-_East_Java_(29505339513).jpg",
  "babi-hutan": "File:Wildschwein,_Nähe_Pulverstampftor_(cropped).jpg",
  "kera-hutan": "File:Ubud_Monkey_Family.jpg",
  komodo: "File:202306_Varanus_komodoensis.jpg",
  "elang-jawa": "File:Javan_hawk-eagle_(Nisaetus_bartelsi).jpg",
  "burung-tukan": "File:006_Toco_toucan_in_Encontro_das_Águas_State_Park_Photo_by_Giles_Laurent_(cropped).jpg",
  "burung-nuri": "File:Lorius_garrulus-20070107.jpg",
  "burung-hantu-hutan": "File:American_Barn_Owl_(Tyto_furcata_guatemalae),_Orange_Walk.jpg",
  "burung-kolibri": "File:Rufous-tailed_hummingbird_(Amazilia_tzacatl_fuscicaudata)_male_Las_Tangaras.jpg",
  "merpati-hutan": "File:Common_Emerald_Dove.jpg",
  "ular-sanca": "File:Python_reticulatus_сетчатый_питон-2.jpg",
  "bunglon-hutan": "File:Panther_Chameleon_738367_(cropped).jpg",
  "kupu-sayap-burung": "File:Priamuspronomus.jpg",
  "belalang-sembah": "File:Mantis_(European).jpg",
  "lebah-hutan": "File:Bidens-Apis_dorsata-pollen_baskets.jpg",
  "buaya-muara": "File:SaltwaterCrocodile('Maximo').jpg",
  "ikan-arwana": "File:Arowana.jpg",
  "ikan-pemanah": "File:Toxotes_jaculatrix.jpg",
  "ikan-gurame": "File:Osphronemus_Gourami_(better).png",
  "lele-raksasa": "File:Pangasianodon_gigas_in_Gifu_World_Fresh_Water_Aquarium_-_2.jpg",
  "ikan-gabus": "File:Gabus_070909_0074_rwg.jpg",
  "ikan-pelangi-papua": "File:Melanotaenia_boesemani_Natural_History_Museum_University_of_Pisa.jpg",
  "ikan-betok": "File:Anabas_testudineus.png",
  "ikan-cupang": "File:HM_Orange_M_Sarawut.jpg",
  "ikan-koi": "File:Ojiya_Nishikigoi_no_Sato_ac_(3).jpg",
  "ikan-piranha": "File:Pygocentrus_nattereri_-_Karlsruhe_Zoo_01.jpg",
  "ikan-diskus": "File:Blue_Discus.jpg",
  "ikan-manfish": "File:Pterophyllum_scalare_Natural_History_Museum_University_of_Pisa.jpg",
  "ikan-belalai-gajah": "File:Gnathonemus_petersii.jpg",
  "ikan-aligator": "File:Alligator_Gar_10.JPG",
  "berang-berang": "File:Otter_-_melbourne_zoo.jpg",
  "katak-rawa": "File:Fejer_cancri_050403_002_tdp.jpg",
  "itik-rawa": "File:Wandering_Whistling_Duck_-_melbourne_zoo_cropped.jpg",
  axolotl: "File:Axolotl_ganz.jpg",
  "capung-rawa": "File:Red_grasshawk_(Neurothemis_fluctuans)_male_Phuket_2.jpg",
};

function sleep(ms: number): Promise<void> {
  return new Promise((done) => setTimeout(done, ms));
}

function stripHtml(raw: string | undefined): string {
  return (raw ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

async function fetchWithRetry(url: string): Promise<Response> {
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
    if (res.status === 429 || res.status >= 500) {
      await sleep(attempt * 2000);
      continue;
    }
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} for ${url}`);
    }
    return res;
  }
  throw new Error(`Failed after retries: ${url}`);
}

async function main() {
  mkdirSync(CACHE_DIR, { recursive: true });
  mkdirSync(OUT_DIR, { recursive: true });

  const allTitles = Object.values(CARD_SOURCES);
  const pagesByTitle = new Map<
    string,
    { downloadUrl: string; license: string; artist: string }
  >();
  for (let i = 0; i < allTitles.length; i += 40) {
    const chunk = allTitles.slice(i, i + 40).join("|");
    const apiUrl =
      "https://commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=800&format=json&titles=" +
      encodeURIComponent(chunk);

    const metaRes = await fetchWithRetry(apiUrl);
    const metaJson = (await metaRes.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            imageinfo?: {
              url?: string;
              thumburl?: string;
              extmetadata?: {
                LicenseShortName?: { value?: string };
                Artist?: { value?: string };
              };
            }[];
          }
        >;
      };
    };

    for (const page of Object.values(metaJson.query?.pages ?? {})) {
      const info = page.imageinfo?.[0];
      const downloadUrl = info?.thumburl || info?.url;
      if (!page.title || !downloadUrl) continue;
      pagesByTitle.set(page.title.replace(/_/g, " "), {
        downloadUrl,
        license: info?.extmetadata?.LicenseShortName?.value ?? "CC",
        artist: stripHtml(info?.extmetadata?.Artist?.value) || "Wikimedia Commons",
      });
    }
  }

  for (const [id, title] of Object.entries(CARD_SOURCES)) {
    const info = pagesByTitle.get(title.replace(/_/g, " "));
    if (!info) {
      throw new Error(`Missing Wikimedia metadata for ${id} (${title})`);
    }
    const rawPath = join(CACHE_DIR, `${id}.jpg`);
    if (!existsSync(rawPath) || statSync(rawPath).size < 2000) {
      const imgRes = await fetchWithRetry(info.downloadUrl);
      writeFileSync(rawPath, Buffer.from(await imgRes.arrayBuffer()));
      await sleep(1200);
    }

    const outPath = join(OUT_DIR, `${id}.webp`);
    await execFileAsync("ffmpeg", [
      "-y",
      "-v",
      "error",
      "-i",
      rawPath,
      "-vf",
      "scale=640:480:force_original_aspect_ratio=increase,crop=640:480",
      "-c:v",
      "libwebp",
      "-quality",
      "82",
      outPath,
    ]);

    const bytes = statSync(outPath).size;
    console.log(`${id}.webp | ${bytes} bytes | ${info.license} | ${info.artist}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
