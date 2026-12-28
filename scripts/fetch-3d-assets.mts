/**
 * Purpose: Download verified CC0 and CC-BY 3D GLB models for all Zoolynk biomes.
 * Caller: npm run build:3d
 * Dependencies: node:fs, node:path, ../src/lib/content/budget
 * Main Exports: none.
 * Side Effects: downloads GLB files into public/assets/<region>/.
 */

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { inspectGlbBuffer } from "../src/lib/content/budget.ts";

const FORCE = process.argv.includes("--force");

const WF_BASE = "https://huggingface.co/datasets/codepawl/world-fish-glb/resolve/main";
const OB_BASE = "https://huggingface.co/datasets/codepawl/objaverse-clean-glb/resolve/main";
const SM_BASE = "https://huggingface.co/datasets/codepawl/smithsonian-3d-glb/resolve/main";
const P_BASE = "https://huggingface.co/datasets/codepawl/google-poly-glb/resolve/main";
const QUAT_BASE = "https://raw.githubusercontent.com/trebeljahr/quaternius-showcase/main/public/glb/animals_pack";

const ASSETS_BY_REGION: Record<string, [string, string][]> = {
  "terumbu-karang": [
    ["ikan-badut.glb", `${OB_BASE}/objects/clown-fish-fe11968d/clown-fish-fe11968d.glb`],
    ["botana-biru.glb", `${WF_BASE}/lods/paracanthurus_hepatus/paracanthurus_hepatus_lod2.glb`],
    ["ikan-lepu.glb", `${WF_BASE}/lods/pterois_volitans/pterois_volitans_lod2.glb`],
    ["kuda-laut.glb", "https://models.vinish.dev/sealife/seahorse.glb"],
    ["penyu-hijau.glb", `${OB_BASE}/lods/model-64a-eastern-painted-turtle-154214de/model-64a-eastern-painted-turtle-154214de_lod2.glb`],
    ["gurita.glb", `${OB_BASE}/objects/blue-ringed-octopus-inktober-day-1-ac85becd/blue-ringed-octopus-inktober-day-1-ac85becd.glb`],
    ["bintang-laut.glb", `${OB_BASE}/lods/asteroid-starfish-or-seastar-32de6a92/asteroid-starfish-or-seastar-32de6a92_lod3.glb`],
    ["pari-manta.glb", "https://models.vinish.dev/sealife/manta-ray.glb"],
    ["lumba-lumba.glb", "https://models.vinish.dev/sealife/dolphin.glb"],
    ["hiu-karang-sirip-hitam.glb", `${OB_BASE}/lods/model-9a-blacktip-shark-3bdfcf9c/model-9a-blacktip-shark-3bdfcf9c_lod2.glb`],
    ["hiu-paus.glb", `${WF_BASE}/lods/rhincodon_typus/rhincodon_typus_lod2.glb`],
    ["ikan-napoleon.glb", `${WF_BASE}/lods/cheilinus_undulatus/cheilinus_undulatus_lod2.glb`],
    ["ikan-mandarin.glb", `${WF_BASE}/lods/synchiropus_splendidus/synchiropus_splendidus_lod2.glb`],
    ["ikan-buntal-kotak.glb", `${WF_BASE}/lods/ostracion_cubicum/ostracion_cubicum_lod2.glb`],
    ["ikan-buntal-landak.glb", `${WF_BASE}/lods/diodon_holocanthus/diodon_holocanthus_lod2.glb`],
    ["ikan-mola-mola.glb", `${WF_BASE}/lods/mola_mola/mola_mola_lod2.glb`],
    ["ikan-layaran.glb", `${WF_BASE}/lods/istiophorus_platypterus/istiophorus_platypterus_lod2.glb`],
    ["ikan-platak.glb", `${WF_BASE}/lods/platax_teira/platax_teira_lod2.glb`],
    ["ikan-barakuda.glb", `${OB_BASE}/objects/barracuda-fish-d67b17fe/barracuda-fish-d67b17fe.glb`],
    ["ubur-ubur-kristal.glb", `${OB_BASE}/lods/crystal-jellyfish-leptomedusae-38ac0d91/crystal-jellyfish-leptomedusae-38ac0d91_lod2.glb`],
    ["school-butterfly.glb", `${WF_BASE}/lods/chaetodon_auriga/chaetodon_auriga_lod3.glb`],
    ["school-tang.glb", `${WF_BASE}/lods/zebrasoma_flavescens/zebrasoma_flavescens_lod3.glb`],
    ["school-moorish.glb", `${WF_BASE}/lods/zanclus_cornutus/zanclus_cornutus_lod3.glb`],
    ["school-angel.glb", `${WF_BASE}/lods/pomacanthus_imperator/pomacanthus_imperator_lod3.glb`],
    ["school-snapper.glb", `${WF_BASE}/lods/lutjanus_kasmira/lutjanus_kasmira_lod3.glb`],
    ["school-trigger.glb", `${WF_BASE}/lods/balistoides_conspicillum/balistoides_conspicillum_lod3.glb`],
    ["ambient-whale.glb", `${OB_BASE}/lods/humpback-whale-animated-marine-mammals-219ed629/humpback-whale-animated-marine-mammals-219ed629_lod2.glb`],
    ["ambient-jellyfish.glb", `${OB_BASE}/lods/liriope-jellyfish-trachymedusae-6649338c/liriope-jellyfish-trachymedusae-6649338c_lod2.glb`],
    ["prop-coral-1.glb", `${SM_BASE}/lods/acropora-palmata-6fd30c79/acropora-palmata-6fd30c79_lod3.glb`],
    ["prop-coral-2.glb", `${OB_BASE}/lods/coral-piece-bd879158/coral-piece-bd879158_lod2.glb`],
    ["prop-clam.glb", `${SM_BASE}/lods/tridacna-flodacna-squamosa-701a39f3/tridacna-flodacna-squamosa-701a39f3_lod3.glb`],
    ["prop-rock-1.glb", `${OB_BASE}/lods/stone-2e966dce/stone-2e966dce_lod2.glb`],
    ["prop-rock-2.glb", `${SM_BASE}/lods/acropora-cervicornis-31d1de41/acropora-cervicornis-31d1de41_lod3.glb`],
    ["prop-anemone.glb", `${P_BASE}/engine/anemone-1fmgb52xdd-/anemone-1fmgb52xdd-.glb`],
    ["prop-seaweed.glb", `${P_BASE}/engine/seaweed-461xlaa6szw/seaweed-461xlaa6szw.glb`],
    ["submarine.glb", `${P_BASE}/engine/submarine-dfsqmeuuyt3/submarine-dfsqmeuuyt3.glb`],
  ],
  "hutan-tropis-asia": [
    ["gajah-sumatra.glb", `${OB_BASE}/lods/elephant-cycle-50e17ba5/elephant-cycle-50e17ba5_lod2.glb`],
    ["harimau-sumatra.glb", `${OB_BASE}/lods/tiger-walk-v02-733afd85/tiger-walk-v02-733afd85_lod2.glb`],
    ["badak-jawa.glb", `${OB_BASE}/lods/rhino-animation-walk-a915d917/rhino-animation-walk-a915d917_lod2.glb`],
    ["komodo.glb", "https://vinish-models.pages.dev/lizards-and-reptiles/monitor-lizard.glb"],
    ["beruang-madu.glb", `${OB_BASE}/lods/bear-walk-animation-bb4cbf36/bear-walk-animation-bb4cbf36_lod2.glb`],
    ["macan-kumbang.glb", `${OB_BASE}/lods/panther-red-animated-5d7aec71/panther-red-animated-5d7aec71_lod2.glb`],
    ["rusa-timor.glb", `${QUAT_BASE}/Stag.glb`],
    ["babi-hutan.glb", "https://vinish-characters.pages.dev/premium-wild-animals/wild-boar.glb"],
    ["kera-hutan.glb", `${P_BASE}/objects/spider-monkey-4ci4dwwucrd/spider-monkey-4ci4dwwucrd.glb`],
    ["elang-jawa.glb", `${OB_BASE}/lods/white-eagle-animation-fast-fly-30203bf3/white-eagle-animation-fast-fly-30203bf3_lod2.glb`],
    ["burung-nuri.glb", `${OB_BASE}/lods/quetzal-animation-texture-test-b55517c2/quetzal-animation-texture-test-b55517c2_lod2.glb`],
    ["burung-tukan.glb", `${P_BASE}/objects/toco-toucan-ffvqukpnc62/toco-toucan-ffvqukpnc62.glb`],
    ["burung-hantu-hutan.glb", `${OB_BASE}/lods/day-20-snowy-owl-745c1055/day-20-snowy-owl-745c1055_lod2.glb`],
    ["burung-kolibri.glb", `${OB_BASE}/lods/hummingbird-flying-4e6d591f/hummingbird-flying-4e6d591f_lod2.glb`],
    ["merpati-hutan.glb", `${OB_BASE}/lods/dove-bird-rigged-6b91be2a/dove-bird-rigged-6b91be2a_lod2.glb`],
    ["ular-sanca.glb", `${OB_BASE}/lods/snake-75578506/snake-75578506_lod2.glb`],
    ["bunglon-hutan.glb", "https://vinish-models.pages.dev/lizards-and-reptiles/chameleon.glb"],
    ["kupu-sayap-burung.glb", `${OB_BASE}/lods/butterfly-9e17d573/butterfly-9e17d573_lod2.glb`],
    ["belalang-sembah.glb", "https://vinish-models.pages.dev/insects/praying-mantis.glb"],
    ["lebah-hutan.glb", `${OB_BASE}/lods/bee-wee-b191c3e0/bee-wee-b191c3e0_lod2.glb`],
    ["drone.glb", `${OB_BASE}/lods/vertigo-cleanup-drone-d1cc3802/vertigo-cleanup-drone-d1cc3802_lod2.glb`],
    ["prop-tree-1.glb", `${OB_BASE}/lods/realistic-tree-vol-1-b2379f57/realistic-tree-vol-1-b2379f57_lod2.glb`],
    ["prop-tree-2.glb", `${OB_BASE}/lods/realistic-tree-vol-2-736ac8cc/realistic-tree-vol-2-736ac8cc_lod2.glb`],
    ["prop-palm.glb", `${OB_BASE}/lods/palm-tree-45a74e13/palm-tree-45a74e13_lod2.glb`],
    ["prop-bamboo.glb", `${OB_BASE}/lods/bamboo-bush-d0d5eb34/bamboo-bush-d0d5eb34_lod2.glb`],
    ["prop-log.glb", `${OB_BASE}/lods/low-poly-tree-log-and-stump-ae1ef76a/low-poly-tree-log-and-stump-ae1ef76a_lod2.glb`],
    ["prop-mushroom.glb", `${OB_BASE}/lods/glowing-mushroom-3307733b/glowing-mushroom-3307733b_lod3.glb`],
    ["prop-rock.glb", `${OB_BASE}/lods/stone-2e966dce/stone-2e966dce_lod2.glb`],
    ["prop-bush.glb", `${OB_BASE}/objects/hand-painted-bush-3dacde1a/hand-painted-bush-3dacde1a.glb`],
    ["prop-grass.glb", `${P_BASE}/objects/tuft-of-grass-3tyh15fbmsx/tuft-of-grass-3tyh15fbmsx.glb`],
    ["npc-butterfly.glb", `${OB_BASE}/lods/borboleta-azul-butterfly-ab9192b6/borboleta-azul-butterfly-ab9192b6_lod2.glb`],
    ["npc-bird.glb", `${OB_BASE}/lods/birds-3a9bb97b/birds-3a9bb97b_lod2.glb`],
  ],
  "sungai-danau-rawa": [
    ["ikan-arwana.glb", `${WF_BASE}/lods/scleropages_formosus/scleropages_formosus_lod2.glb`],
    ["ikan-pemanah.glb", `${WF_BASE}/lods/toxotes_jaculatrix/toxotes_jaculatrix_lod2.glb`],
    ["ikan-gurame.glb", `${WF_BASE}/lods/osphronemus_goramy/osphronemus_goramy_lod2.glb`],
    ["ikan-cupang.glb", `${WF_BASE}/lods/betta_splendens/betta_splendens_lod2.glb`],
    ["lele-raksasa.glb", `${WF_BASE}/lods/pangasianodon_gigas/pangasianodon_gigas_lod2.glb`],
    ["ikan-gabus.glb", `${WF_BASE}/lods/channa_argus/channa_argus_lod2.glb`],
    ["ikan-pelangi-papua.glb", `${WF_BASE}/lods/melanotaenia_boesemani/melanotaenia_boesemani_lod2.glb`],
    ["ikan-betok.glb", `${WF_BASE}/lods/anabas_testudineus/anabas_testudineus_lod2.glb`],
    ["ikan-piranha.glb", `${WF_BASE}/lods/pygocentrus_nattereri/pygocentrus_nattereri_lod2.glb`],
    ["ikan-diskus.glb", `${WF_BASE}/lods/symphysodon_aequifasciatus/symphysodon_aequifasciatus_lod2.glb`],
    ["ikan-manfish.glb", `${WF_BASE}/lods/pterophyllum_scalare/pterophyllum_scalare_lod2.glb`],
    ["ikan-koi.glb", `${OB_BASE}/lods/koi-fish-f7e2e485/koi-fish-f7e2e485_lod2.glb`],
    ["ikan-belalai-gajah.glb", `${WF_BASE}/lods/gnathonemus_petersii/gnathonemus_petersii_lod2.glb`],
    ["ikan-aligator.glb", `${WF_BASE}/lods/lepisosteus_osseus/lepisosteus_osseus_lod2.glb`],
    ["buaya-muara.glb", "https://vinish-characters.pages.dev/premium-wild-animals/nile-crocodile.glb"],
    ["berang-berang.glb", `${P_BASE}/objects/river-otter-djw3jeuwxq-/river-otter-djw3jeuwxq-.glb`],
    ["katak-rawa.glb", "https://vinish-models.pages.dev/frogs-and-toads/leaping-green-frog.glb"],
    ["itik-rawa.glb", `${OB_BASE}/lods/duck-walk-free-415584bc/duck-walk-free-415584bc_lod2.glb`],
    ["axolotl.glb", `${P_BASE}/objects/salamander-eqjmagmr-pm/salamander-eqjmagmr-pm.glb`],
    ["capung-rawa.glb", "https://vinish-models.pages.dev/insects/dragonfly.glb"],
    ["riverboat.glb", `${OB_BASE}/lods/wooden-boat-55118b23/wooden-boat-55118b23_lod2.glb`],
    ["prop-lotus.glb", `${OB_BASE}/lods/hand-painted-lotus-plant-aeceb2d4/hand-painted-lotus-plant-aeceb2d4_lod2.glb`],
    ["prop-bamboo.glb", `${OB_BASE}/lods/bamboo-bush-d0d5eb34/bamboo-bush-d0d5eb34_lod2.glb`],
    ["prop-tree.glb", `${OB_BASE}/lods/stylized-tree-6ba26dee/stylized-tree-6ba26dee_lod2.glb`],
    ["prop-palm.glb", `${OB_BASE}/lods/palm-tree-45a74e13/palm-tree-45a74e13_lod2.glb`],
    ["prop-log.glb", `${OB_BASE}/lods/low-poly-tree-log-and-stump-ae1ef76a/low-poly-tree-log-and-stump-ae1ef76a_lod2.glb`],
    ["prop-rock.glb", `${OB_BASE}/lods/stone-2e966dce/stone-2e966dce_lod2.glb`],
    ["prop-bush.glb", `${OB_BASE}/objects/hand-painted-bush-3dacde1a/hand-painted-bush-3dacde1a.glb`],
    ["prop-grass.glb", `${P_BASE}/objects/tuft-of-grass-3tyh15fbmsx/tuft-of-grass-3tyh15fbmsx.glb`],
    ["prop-lily.glb", `${P_BASE}/objects/lily-pad-0--gjmekeob/lily-pad-0--gjmekeob.glb`],
    ["npc-danio.glb", `${WF_BASE}/lods/danio_rerio/danio_rerio_lod3.glb`],
    ["npc-tetra.glb", `${WF_BASE}/lods/paracheirodon_innesi/paracheirodon_innesi_lod3.glb`],
    ["npc-carp.glb", `${WF_BASE}/lods/cyprinus_carpio/cyprinus_carpio_lod3.glb`],
  ],
};

function isValidExisting(filePath: string): boolean {
  if (!existsSync(filePath) || statSync(filePath).size <= 1000) return false;
  try {
    inspectGlbBuffer(readFileSync(filePath));
    return true;
  } catch {
    return false;
  }
}

async function downloadOne(regionDir: string, filename: string, url: string): Promise<void> {
  const outPath = join(regionDir, filename);
  if (!FORCE && isValidExisting(outPath)) return;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  const buf = new Uint8Array(await res.arrayBuffer());
  const info = inspectGlbBuffer(buf);
  if (info.bytes <= 1000) {
    throw new Error(`Invalid tiny GLB ${filename} (${info.bytes} bytes)`);
  }
  writeFileSync(outPath, buf);
  console.log(`Fetched ${filename}: ${info.bytes} bytes, ${info.triangles} tris`);
}

async function main() {
  const queue: { dir: string; filename: string; url: string }[] = [];
  for (const [regionId, list] of Object.entries(ASSETS_BY_REGION)) {
    const dir = resolve("public/assets", regionId);
    mkdirSync(dir, { recursive: true });
    for (const [filename, url] of list) {
      queue.push({ dir, filename, url });
    }
  }

  const concurrency = 6;
  let index = 0;

  async function worker() {
    while (index < queue.length) {
      const current = index;
      index += 1;
      const item = queue[current];
      await downloadOne(item.dir, item.filename, item.url);
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  console.log(`All ${queue.length} GLB models ready across ${Object.keys(ASSETS_BY_REGION).length} regions.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
