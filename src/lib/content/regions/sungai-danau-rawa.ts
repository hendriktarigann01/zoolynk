/**
 * Purpose: Content seed for region Sungai & Rawa (PRD §8 urutan 3) — 20 hewan lengkap dengan cerita dan multi-misi.
 * Caller: ../loader, ../voice-manifest, ../../../scripts/validate-content
 * Dependencies: ../../game/types
 * Main Exports: REGION_SUNGAI, REGION_SUNGAI_ANIMALS
 * Side Effects: none.
 */

import type { Animal, Region } from "../../game/types";

export const REGION_SUNGAI: Region = {
  "id": "sungai-danau-rawa",
  "name": "Sungai & Rawa",
  "order": 3,
  "status": "published",
  "biome": "sungai dan rawa tropis",
  "palette": "#3a7d5c"
};

export const REGION_SUNGAI_ANIMALS: Animal[] = [
  {
    "id": "buaya-muara",
    "regionId": "sungai-danau-rawa",
    "name": "Buaya Muara",
    "group": "Reptil",
    "status": "published",
    "tagline": "Reptil terbesar di dunia penguasa muara sungai",
    "color": "#5b6e42",
    "silhouette": "reptile",
    "cardImageUrl": "/assets/cards/buaya-muara.webp",
    "modelUrl": "/assets/sungai-danau-rawa/buaya-muara.glb",
    "targetSize": 4.4,
    "colonyCount": 1,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-buaya-muara-1",
        "title": "Mata di Atas Air",
        "text": "Aku Buaya Muara! Mata dan lubang hidungku berada di puncak kepala agar aku bisa mengintip sambil mengapung."
      },
      {
        "id": "s-buaya-muara-2",
        "title": "Ekor Dayung Perkasa",
        "text": "Ekor pipihku yang berotot kuat mendorongku meluncur cepat di sungai, rawa, dan muara."
      },
      {
        "id": "s-buaya-muara-3",
        "title": "Ibu Penjaga Telur",
        "text": "Buaya betina menjaga sarang telurnya dengan setia di tepi rawa sampai bayi buaya menetas."
      }
    ],
    "facts": [
      {
        "id": "f-buaya-muara-1",
        "animalId": "buaya-muara",
        "text": "Buaya muara adalah reptil hidup terbesar di dunia dan perenang tangguh di sungai hingga pesisir.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Saltwater_crocodile",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-buaya-muara-2",
        "animalId": "buaya-muara",
        "text": "Katup di belakang tenggorokan buaya mencegah air masuk saat membuka mulut di bawah permukaan.",
        "sourceUrl": "https://animaldiversity.org/accounts/Crocodylus_porosus/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-buaya-muara-1",
        "animalId": "buaya-muara",
        "type": "cari-kamuflase",
        "skill": "observing",
        "level": 1,
        "prompt": "Ayo temukan Buaya Muara yang sedang bersembunyi!",
        "options": [
          "Ikan & Kepiting Rawa",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Ikan & Kepiting Rawa",
        "hint": "Periksa teratai, akar bakau, atau rumput air selama 3 ronde sampai ketemu.",
        "requires": []
      },
      {
        "id": "m-buaya-muara-2",
        "animalId": "buaya-muara",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Mengapa mata dan hidung buaya terletak di bagian atas kepala?",
        "options": [
          "Mengintip saat mengapung di air",
          "Terbang di atas kanopi",
          "Menggali sarang semut",
          "Menangkap nektar bunga"
        ],
        "answer": "Mengintip saat mengapung di air",
        "hint": "Buaya muara adalah reptil hidup terbesar di dunia dan perenang tangguh di sungai hingga pesisir.",
        "requires": []
      },
      {
        "id": "m-buaya-muara-3",
        "animalId": "buaya-muara",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Bagian tubuh apa yang menjadi pendorong utama buaya saat berenang?",
        "options": [
          "Ekor berotot yang pipih",
          "Sayap berbulu lebar",
          "Belalai panjang",
          "Cangkang kotak keras"
        ],
        "answer": "Ekor berotot yang pipih",
        "hint": "Buaya muara adalah reptil hidup terbesar di dunia dan perenang tangguh di sungai hingga pesisir.",
        "requires": []
      }
    ]
  },
  {
    "id": "ikan-arwana",
    "regionId": "sungai-danau-rawa",
    "name": "Ikan Arwana",
    "group": "Ikan",
    "status": "published",
    "tagline": "Ikan naga bersisik berkilau pelompat sungai Kalimantan",
    "color": "#d9822b",
    "silhouette": "fish",
    "cardImageUrl": "/assets/cards/ikan-arwana.webp",
    "modelUrl": "/assets/sungai-danau-rawa/ikan-arwana.glb",
    "targetSize": 1.65,
    "colonyCount": 1,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-ikan-arwana-1",
        "title": "Sungut di Dagu",
        "text": "Aku Ikan Arwana Asia! Aku punya dua sungut di dagu untuk merasakan getaran serangga di permukaan air."
      },
      {
        "id": "s-ikan-arwana-2",
        "title": "Pelompat Tinggi",
        "text": "Jika melihat belalang hinggap di ranting rendah, aku bisa melompat tinggi keluar dari air untuk menangkapnya!"
      },
      {
        "id": "s-ikan-arwana-3",
        "title": "Ayah Pengeram Mulut",
        "text": "Ayah arwana menyimpan telur dan anak-anaknya yang baru menetas di dalam mulutnya agar aman."
      }
    ],
    "facts": [
      {
        "id": "f-ikan-arwana-1",
        "animalId": "ikan-arwana",
        "text": "Arwana Asia hidup di sungai berarus tenang Kalimantan dan Sumatra serta mampu melompat menangkap serangga.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Asian_arowana",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-ikan-arwana-2",
        "animalId": "ikan-arwana",
        "text": "Arwana jantan mengerami telur di dalam rongga mulut hingga anak ikan siap berenang mandiri.",
        "sourceUrl": "https://animaldiversity.org/accounts/Scleropages_formosus/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-ikan-arwana-1",
        "animalId": "ikan-arwana",
        "type": "ikuti-jejak",
        "skill": "observing",
        "level": 1,
        "prompt": "Bantu Ikan Arwana memilih jalur aman!",
        "options": [
          "Serangga & Ikan Kecil",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Serangga & Ikan Kecil",
        "hint": "Pilih jalur yang tenang dan hindari rintangan sungai selama 3 langkah.",
        "requires": []
      },
      {
        "id": "m-ikan-arwana-2",
        "animalId": "ikan-arwana",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Di mana ayah Arwana melindungi telur dan anaknya yang baru menetas?",
        "options": [
          "Di dalam rongga mulutnya",
          "Di atas sarang pohon tinggi",
          "Di dalam cangkang kerang",
          "Di balik daun teratai"
        ],
        "answer": "Di dalam rongga mulutnya",
        "hint": "Arwana Asia hidup di sungai berarus tenang Kalimantan dan Sumatra serta mampu melompat menangkap serangga.",
        "requires": []
      },
      {
        "id": "m-ikan-arwana-3",
        "animalId": "ikan-arwana",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Bagaimana cara Ikan Arwana menangkap serangga di ranting rendah?",
        "options": [
          "Melompat tinggi dari air",
          "Menembakkan jaring laba-laba",
          "Terbang dengan sayap",
          "Berjalan di atas pasir"
        ],
        "answer": "Melompat tinggi dari air",
        "hint": "Arwana Asia hidup di sungai berarus tenang Kalimantan dan Sumatra serta mampu melompat menangkap serangga.",
        "requires": []
      }
    ]
  },
  {
    "id": "ikan-pemanah",
    "regionId": "sungai-danau-rawa",
    "name": "Ikan Sumpit",
    "group": "Ikan",
    "status": "published",
    "tagline": "Penembak jitu yang menyemprot air untuk menjatuhkan serangga",
    "color": "#c8b872",
    "silhouette": "fish",
    "cardImageUrl": "/assets/cards/ikan-pemanah.webp",
    "modelUrl": "/assets/sungai-danau-rawa/ikan-pemanah.glb",
    "targetSize": 0.95,
    "colonyCount": 2,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-ikan-pemanah-1",
        "title": "Pistol Air Alami",
        "text": "Aku Ikan Sumpit! Aku menekan lidah ke langit-langit mulut untuk menembakkan semprotan air ke udara."
      },
      {
        "id": "s-ikan-pemanah-2",
        "title": "Membidik Serangga",
        "text": "Semprotanku mengenai serangga yang hinggap di daun atas sungai hingga jatuh ke air."
      },
      {
        "id": "s-ikan-pemanah-3",
        "title": "Belang Hitam Perak",
        "text": "Tubuhku keperakan dengan belang hitam tegas yang membantuku menyamar di bawah bayangan daun bakau."
      }
    ],
    "facts": [
      {
        "id": "f-ikan-pemanah-1",
        "animalId": "ikan-pemanah",
        "text": "Ikan sumpit (archerfish) menembakkan tetesan air berkecepatan tinggi untuk menjatuhkan serangga dari daun.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Banded_archerfish",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-ikan-pemanah-2",
        "animalId": "ikan-pemanah",
        "text": "Ikan sumpit mampu menghitung pembiasan cahaya air agar bidikannya tetap tepat sasaran.",
        "sourceUrl": "https://animaldiversity.org/accounts/Toxotes_jaculatrix/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-ikan-pemanah-1",
        "animalId": "ikan-pemanah",
        "type": "tangkap-pakan",
        "skill": "observing",
        "level": 1,
        "prompt": "Semprot dan tangkap serangga yang jatuh ke permukaan air!",
        "options": [
          "Serangga Permukaan",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Serangga Permukaan",
        "hint": "Ketuk 3 gelembung serangga permukaan, hindari sampah.",
        "requires": []
      },
      {
        "id": "m-ikan-pemanah-2",
        "animalId": "ikan-pemanah",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Bagaimana cara Ikan Sumpit menjatuhkan serangga dari daun?",
        "options": [
          "Menembakkan semprotan air",
          "Memanjat batang pohon",
          "Menerkam dengan cakar",
          "Menyalakan cahaya biru"
        ],
        "answer": "Menembakkan semprotan air",
        "hint": "Ikan sumpit (archerfish) menembakkan tetesan air berkecepatan tinggi untuk menjatuhkan serangga dari daun.",
        "requires": []
      },
      {
        "id": "m-ikan-pemanah-3",
        "animalId": "ikan-pemanah",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Di mana Ikan Sumpit sering berburu mangsa?",
        "options": [
          "Di permukaan sungai dekat daun",
          "Di dasar palung laut gelap",
          "Di puncak gunung berbatu",
          "Di tengah padang pasir"
        ],
        "answer": "Di permukaan sungai dekat daun",
        "hint": "Ikan sumpit (archerfish) menembakkan tetesan air berkecepatan tinggi untuk menjatuhkan serangga dari daun.",
        "requires": []
      }
    ]
  },
  {
    "id": "ikan-gurame",
    "regionId": "sungai-danau-rawa",
    "name": "Ikan Gurame",
    "group": "Ikan",
    "status": "published",
    "tagline": "Ikan rawa berbibir tebal yang bisa menghirup udara",
    "color": "#8e7b68",
    "silhouette": "fish",
    "cardImageUrl": "/assets/cards/ikan-gurame.webp",
    "modelUrl": "/assets/sungai-danau-rawa/ikan-gurame.glb",
    "targetSize": 1.35,
    "colonyCount": 2,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-ikan-gurame-1",
        "title": "Sirip Peraba Panjang",
        "text": "Aku Ikan Gurame! Sepasang sirip perutku memanjang seperti benang halus untuk meraba tumbuhan air."
      },
      {
        "id": "s-ikan-gurame-2",
        "title": "Labirin Penghirup Udara",
        "text": "Selain insang, aku punya organ labirin sehingga aku bisa menyembul dan menghirup udara di rawa tenang."
      },
      {
        "id": "s-ikan-gurame-3",
        "title": "Sarang Rumput Air",
        "text": "Induk gurame membangun sarang bulat dari serat tumbuhan air untuk melindungi telur-telurnya."
      }
    ],
    "facts": [
      {
        "id": "f-ikan-gurame-1",
        "animalId": "ikan-gurame",
        "text": "Gurame memiliki organ labirin tambahan yang membantunya mengambil oksigen langsung dari udara.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Giant_gourami",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-ikan-gurame-2",
        "animalId": "ikan-gurame",
        "text": "Gurame adalah ikan air tawar herbivora yang gemar memakan daun tumbuhan air lunak.",
        "sourceUrl": "https://animaldiversity.org/accounts/Osphronemus_goramy/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-ikan-gurame-1",
        "animalId": "ikan-gurame",
        "type": "tangkap-pakan",
        "skill": "observing",
        "level": 1,
        "prompt": "Kumpulkan daun tumbuhan air segar untuk Ikan Gurame!",
        "options": [
          "Tumbuhan Air Lunak",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Tumbuhan Air Lunak",
        "hint": "Ketuk 3 gelembung tumbuhan air lunak, hindari sampah.",
        "requires": []
      },
      {
        "id": "m-ikan-gurame-2",
        "animalId": "ikan-gurame",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Organ apa yang membuat Gurame bisa menghirup udara langsung di permukaan?",
        "options": [
          "Organ labirin tambahan",
          "Sayap tipis bening",
          "Tanduk bercabang",
          "Belalai panjang"
        ],
        "answer": "Organ labirin tambahan",
        "hint": "Gurame memiliki organ labirin tambahan yang membantunya mengambil oksigen langsung dari udara.",
        "requires": []
      },
      {
        "id": "m-ikan-gurame-3",
        "animalId": "ikan-gurame",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Dari bahan apa Gurame membuat sarang untuk telurnya?",
        "options": [
          "Serat tumbuhan air",
          "Batu karang laut",
          "Pasir gurun panas",
          "Ranting pohon pinus"
        ],
        "answer": "Serat tumbuhan air",
        "hint": "Gurame memiliki organ labirin tambahan yang membantunya mengambil oksigen langsung dari udara.",
        "requires": []
      }
    ]
  },
  {
    "id": "lele-raksasa",
    "regionId": "sungai-danau-rawa",
    "name": "Lele Raksasa",
    "group": "Ikan",
    "status": "published",
    "tagline": "Penghuni dasar sungai besar berkumis peraba panjang",
    "color": "#6d747a",
    "silhouette": "fish",
    "cardImageUrl": "/assets/cards/lele-raksasa.webp",
    "modelUrl": "/assets/sungai-danau-rawa/lele-raksasa.glb",
    "targetSize": 3.2,
    "colonyCount": 1,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-lele-raksasa-1",
        "title": "Kumis Peraba Dasar",
        "text": "Aku Lele Raksasa! Tubuhku licin tanpa sisik, dan kumisku meraba makanan di dasar sungai yang keruh."
      },
      {
        "id": "s-lele-raksasa-2",
        "title": "Pemakan Alga dan Tumbuhan",
        "text": "Meski tubuhku besar sekali, aku suka memakan alga dan tumbuhan air yang tumbuh di batu sungai."
      },
      {
        "id": "s-lele-raksasa-3",
        "title": "Perenang Sungai Dalam",
        "text": "Aku berenang tenang menyusuri arus sungai besar Asia Tenggara bersama arus air hangat."
      }
    ],
    "facts": [
      {
        "id": "f-lele-raksasa-1",
        "animalId": "lele-raksasa",
        "text": "Lele raksasa adalah salah satu ikan air tawar terbesar di dunia dengan panjang bisa melampaui dua meter.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Mekong_giant_catfish",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-lele-raksasa-2",
        "animalId": "lele-raksasa",
        "text": "Kumis di sekitar mulut lele berfungsi sebagai indra peraba dan perasa di air yang keruh.",
        "sourceUrl": "https://animaldiversity.org/accounts/Pangasianodon_gigas/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-lele-raksasa-1",
        "animalId": "lele-raksasa",
        "type": "tangkap-pakan",
        "skill": "observing",
        "level": 1,
        "prompt": "Bantu Lele Raksasa mencari alga dan tumbuhan di dasar sungai!",
        "options": [
          "Alga & Tumbuhan Sungai",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Alga & Tumbuhan Sungai",
        "hint": "Ketuk 3 gelembung alga & tumbuhan sungai, hindari sampah.",
        "requires": []
      },
      {
        "id": "m-lele-raksasa-2",
        "animalId": "lele-raksasa",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Apa fungsi kumis di sekitar mulut ikan lele?",
        "options": [
          "Meraba makanan di air keruh",
          "Terbang di atas awan",
          "Menggali sarang burung",
          "Memancarkan sinar laser"
        ],
        "answer": "Meraba makanan di air keruh",
        "hint": "Lele raksasa adalah salah satu ikan air tawar terbesar di dunia dengan panjang bisa melampaui dua meter.",
        "requires": []
      },
      {
        "id": "m-lele-raksasa-3",
        "animalId": "lele-raksasa",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Bagaimana permukaan kulit tubuh ikan lele?",
        "options": [
          "Licin tanpa sisik",
          "Tertutup bulu tebal",
          "Dilapisi cangkang keras",
          "Dipenuhi duri landak"
        ],
        "answer": "Licin tanpa sisik",
        "hint": "Lele raksasa adalah salah satu ikan air tawar terbesar di dunia dengan panjang bisa melampaui dua meter.",
        "requires": []
      }
    ]
  },
  {
    "id": "ikan-gabus",
    "regionId": "sungai-danau-rawa",
    "name": "Ikan Gabus",
    "group": "Ikan",
    "status": "published",
    "tagline": "Penjaga anak yang tangguh dan bisa melata di tanah basah",
    "color": "#5f5946",
    "silhouette": "fish",
    "cardImageUrl": "/assets/cards/ikan-gabus.webp",
    "modelUrl": "/assets/sungai-danau-rawa/ikan-gabus.glb",
    "targetSize": 1.45,
    "colonyCount": 2,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-ikan-gabus-1",
        "title": "Kepala Mirip Ular",
        "text": "Aku Ikan Gabus! Kepalaku pipih bersisik besar sehingga sering dijuluki ikan berkepala ular."
      },
      {
        "id": "s-ikan-gabus-2",
        "title": "Bisa Pindah Kolam",
        "text": "Saat kemarau tiba, aku bisa melata sebentar di lumpur basah sambil menghirup udara untuk mencari rawa baru."
      },
      {
        "id": "s-ikan-gabus-3",
        "title": "Orang Tua Pelindung",
        "text": "Aku menjaga gerombolan burayak bayiku yang berwarna oranye kemerahan agar aman dari pemangsa."
      }
    ],
    "facts": [
      {
        "id": "f-ikan-gabus-1",
        "animalId": "ikan-gabus",
        "text": "Ikan gabus dapat bernapas langsung dari udara dan berpindah antar genangan saat musim kering.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Channa_striata",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-ikan-gabus-2",
        "animalId": "ikan-gabus",
        "text": "Induk gabus menjaga sarang telur serta mengawal anak-anaknya yang baru menetas.",
        "sourceUrl": "https://animaldiversity.org/accounts/Channa_striata/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-ikan-gabus-1",
        "animalId": "ikan-gabus",
        "type": "cari-kamuflase",
        "skill": "observing",
        "level": 1,
        "prompt": "Ayo temukan Ikan Gabus yang sedang bersembunyi!",
        "options": [
          "Ikan Kecil & Katak",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Ikan Kecil & Katak",
        "hint": "Periksa teratai, akar bakau, atau rumput air selama 3 ronde sampai ketemu.",
        "requires": []
      },
      {
        "id": "m-ikan-gabus-2",
        "animalId": "ikan-gabus",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Apa kemampuan unik Ikan Gabus saat air rawa mulai surut?",
        "options": [
          "Menghirup udara dan melata ke air lain",
          "Terbang ke puncak gunung",
          "Berubah menjadi batu karang",
          "Tidur di dasar laut dalam"
        ],
        "answer": "Menghirup udara dan melata ke air lain",
        "hint": "Ikan gabus dapat bernapas langsung dari udara dan berpindah antar genangan saat musim kering.",
        "requires": []
      },
      {
        "id": "m-ikan-gabus-3",
        "animalId": "ikan-gabus",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Bagaimana sikap induk Ikan Gabus terhadap anak-anaknya?",
        "options": [
          "Menjaga dan mengawal burayak",
          "Meninggalkan sarang selamanya",
          "Menitipkan ke burung elang",
          "Mengubur di pasir panas"
        ],
        "answer": "Menjaga dan mengawal burayak",
        "hint": "Ikan gabus dapat bernapas langsung dari udara dan berpindah antar genangan saat musim kering.",
        "requires": []
      }
    ]
  },
  {
    "id": "ikan-pelangi-papua",
    "regionId": "sungai-danau-rawa",
    "name": "Ikan Pelangi Papua",
    "group": "Ikan",
    "status": "published",
    "tagline": "Permata dua warna biru dan oranye dari Danau Ayamaru Papua",
    "color": "#3d8ee0",
    "silhouette": "fish",
    "cardImageUrl": "/assets/cards/ikan-pelangi-papua.webp",
    "modelUrl": "/assets/sungai-danau-rawa/ikan-pelangi-papua.glb",
    "targetSize": 0.8,
    "colonyCount": 3,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-ikan-pelangi-papua-1",
        "title": "Tubuh Dua Warna",
        "text": "Aku Ikan Pelangi Boeseman dari Papua! Bagian depanku biru keperakan dan bagian belakangku oranye cerah."
      },
      {
        "id": "s-ikan-pelangi-papua-2",
        "title": "Berkilau di Danau Jernih",
        "text": "Kami berenang berkelompok di antara tumbuhan air Danau Ayamaru yang jernih dan hangat."
      },
      {
        "id": "s-ikan-pelangi-papua-3",
        "title": "Pemakan Serangga Air",
        "text": "Setiap pagi kami menyambar larva serangga kecil dan alga lembut di dekat permukaan danau."
      }
    ],
    "facts": [
      {
        "id": "f-ikan-pelangi-papua-1",
        "animalId": "ikan-pelangi-papua",
        "text": "Ikan pelangi Boeseman adalah spesies endemik Danau Ayamaru di Papua Barat, Indonesia.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Boeseman%27s_rainbowfish",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-ikan-pelangi-papua-2",
        "animalId": "ikan-pelangi-papua",
        "text": "Ikan pelangi hidup bergerombol dan memakan serangga kecil, krustasea renik, serta alga.",
        "sourceUrl": "https://animaldiversity.org/accounts/Melanotaenia_boesemani/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-ikan-pelangi-papua-1",
        "animalId": "ikan-pelangi-papua",
        "type": "tangkap-pakan",
        "skill": "observing",
        "level": 1,
        "prompt": "Ajak Ikan Pelangi Papua menangkap larva serangga dan alga!",
        "options": [
          "Serangga Air & Alga",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Serangga Air & Alga",
        "hint": "Ketuk 3 gelembung serangga air & alga, hindari sampah.",
        "requires": []
      },
      {
        "id": "m-ikan-pelangi-papua-2",
        "animalId": "ikan-pelangi-papua",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Apa perpaduan warna khas Ikan Pelangi Boeseman dari Papua?",
        "options": [
          "Biru di depan dan oranye di belakang",
          "Hitam polos seluruh badan",
          "Putih salju dengan tanduk",
          "Hijau tua seperti lumut"
        ],
        "answer": "Biru di depan dan oranye di belakang",
        "hint": "Ikan pelangi Boeseman adalah spesies endemik Danau Ayamaru di Papua Barat, Indonesia.",
        "requires": []
      },
      {
        "id": "m-ikan-pelangi-papua-3",
        "animalId": "ikan-pelangi-papua",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Dari danau mana Ikan Pelangi Boeseman berasal?",
        "options": [
          "Danau Ayamaru Papua",
          "Laut dalam berkarang",
          "Gurun pasir panas",
          "Puncak gunung es"
        ],
        "answer": "Danau Ayamaru Papua",
        "hint": "Ikan pelangi Boeseman adalah spesies endemik Danau Ayamaru di Papua Barat, Indonesia.",
        "requires": []
      }
    ]
  },
  {
    "id": "ikan-betok",
    "regionId": "sungai-danau-rawa",
    "name": "Ikan Betok",
    "group": "Ikan",
    "status": "published",
    "tagline": "Ikan tangguh yang bisa berjalan di darat saat hujan",
    "color": "#7e8b47",
    "silhouette": "fish",
    "cardImageUrl": "/assets/cards/ikan-betok.webp",
    "modelUrl": "/assets/sungai-danau-rawa/ikan-betok.glb",
    "targetSize": 0.9,
    "colonyCount": 2,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-ikan-betok-1",
        "title": "Sirip Penapak Tanah",
        "text": "Aku Ikan Betok! Dengan tutup insang berduri dan sirip kuat, aku bisa merangkak di rumput basah saat hujan."
      },
      {
        "id": "s-ikan-betok-2",
        "title": "Bertahan di Rawa Dangkal",
        "text": "Organ labirinku membantuku menghirup oksigen udara ketika air rawa sedang keruh dan hangat."
      },
      {
        "id": "s-ikan-betok-3",
        "title": "Duri Punggung Pelindung",
        "text": "Sirip punggungku punya duri tajam yang mengembang saat burung pemangsa mencoba menyambarku."
      }
    ],
    "facts": [
      {
        "id": "f-ikan-betok-1",
        "animalId": "ikan-betok",
        "text": "Ikan betok (climbing perch) dapat bernapas dari udara dan bergerak di daratan lembap menggunakan tutup insang.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Climbing_perch",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-ikan-betok-2",
        "animalId": "ikan-betok",
        "text": "Ikan betok hidup di rawa, sawah, dan sungai berarus pelan di Asia Tenggara.",
        "sourceUrl": "https://animaldiversity.org/accounts/Anabas_testudineus/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-ikan-betok-1",
        "animalId": "ikan-betok",
        "type": "cari-kamuflase",
        "skill": "observing",
        "level": 1,
        "prompt": "Ayo temukan Ikan Betok yang sedang bersembunyi!",
        "options": [
          "Cacing & Serangga Air",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Cacing & Serangga Air",
        "hint": "Periksa teratai, akar bakau, atau rumput air selama 3 ronde sampai ketemu.",
        "requires": []
      },
      {
        "id": "m-ikan-betok-2",
        "animalId": "ikan-betok",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Alat tubuh apa yang membantu Ikan Betok merangkak di tanah basah?",
        "options": [
          "Tutup insang berduri dan sirip",
          "Sayap berbulu lebar",
          "Belalai panjang",
          "Cangkang kotak keras"
        ],
        "answer": "Tutup insang berduri dan sirip",
        "hint": "Ikan betok (climbing perch) dapat bernapas dari udara dan bergerak di daratan lembap menggunakan tutup insang.",
        "requires": []
      },
      {
        "id": "m-ikan-betok-3",
        "animalId": "ikan-betok",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Di mana habitat kesukaan Ikan Betok?",
        "options": [
          "Rawa dan sungai berarus pelan",
          "Laut biru berombak besar",
          "Puncak pohon cemara",
          "Gua salju dingin"
        ],
        "answer": "Rawa dan sungai berarus pelan",
        "hint": "Ikan betok (climbing perch) dapat bernapas dari udara dan bergerak di daratan lembap menggunakan tutup insang.",
        "requires": []
      }
    ]
  },
  {
    "id": "ikan-cupang",
    "regionId": "sungai-danau-rawa",
    "name": "Ikan Cupang",
    "group": "Ikan",
    "status": "published",
    "tagline": "Ikan mungil bersirip berkibar pembuat sarang gelembung",
    "color": "#e6513a",
    "silhouette": "fish",
    "cardImageUrl": "/assets/cards/ikan-cupang.webp",
    "modelUrl": "/assets/sungai-danau-rawa/ikan-cupang.glb",
    "targetSize": 0.85,
    "colonyCount": 2,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-ikan-cupang-1",
        "title": "Sirip Bak Gaun",
        "text": "Aku Ikan Cupang! Siripku lebar dan berwarna cerah seperti kipas sutra saat aku mengembang."
      },
      {
        "id": "s-ikan-cupang-2",
        "title": "Sarang Gelembung Busa",
        "text": "Ayah cupang meniup ratusan gelembung udara di bawah daun mengapung sebagai sarang aman bagi telur."
      },
      {
        "id": "s-ikan-cupang-3",
        "title": "Pemburu Jentik Nyamuk",
        "text": "Aku sangat suka memangsa jentik nyamuk dan serangga kecil di air rawa yang tenang."
      }
    ],
    "facts": [
      {
        "id": "f-ikan-cupang-1",
        "animalId": "ikan-cupang",
        "text": "Cupang jantan membangun sarang gelembung di permukaan air dan menjaga telur hingga menetas.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Siamese_fighting_fish",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-ikan-cupang-2",
        "animalId": "ikan-cupang",
        "text": "Cupang bernapas tambahan dengan organ labirin dan memakan larva nyamuk serta serangga air.",
        "sourceUrl": "https://animaldiversity.org/accounts/Betta_splendens/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-ikan-cupang-1",
        "animalId": "ikan-cupang",
        "type": "ikuti-jejak",
        "skill": "observing",
        "level": 1,
        "prompt": "Bantu Ikan Cupang memilih jalur aman!",
        "options": [
          "Larva Nyamuk & Kutu Air",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Larva Nyamuk & Kutu Air",
        "hint": "Pilih jalur yang tenang dan hindari rintangan sungai selama 3 langkah.",
        "requires": []
      },
      {
        "id": "m-ikan-cupang-2",
        "animalId": "ikan-cupang",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Terbuat dari apa sarang yang dibuat ayah Ikan Cupang?",
        "options": [
          "Gelembung udara di permukaan air",
          "Batu kerikil sungai",
          "Ranting pohon kering",
          "Lumpur dasar danau"
        ],
        "answer": "Gelembung udara di permukaan air",
        "hint": "Cupang jantan membangun sarang gelembung di permukaan air dan menjaga telur hingga menetas.",
        "requires": []
      },
      {
        "id": "m-ikan-cupang-3",
        "animalId": "ikan-cupang",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Apa makanan favorit Ikan Cupang di rawa tenang?",
        "options": [
          "Larva nyamuk dan serangga air",
          "Rumput laut raksasa",
          "Buah kelapa jatuh",
          "Karang batu keras"
        ],
        "answer": "Larva nyamuk dan serangga air",
        "hint": "Cupang jantan membangun sarang gelembung di permukaan air dan menjaga telur hingga menetas.",
        "requires": []
      }
    ]
  },
  {
    "id": "ikan-koi",
    "regionId": "sungai-danau-rawa",
    "name": "Ikan Koi",
    "group": "Ikan",
    "status": "published",
    "tagline": "Ikan kolam berpola merah putih yang ramah dan panjang umur",
    "color": "#eb5e34",
    "silhouette": "fish",
    "cardImageUrl": "/assets/cards/ikan-koi.webp",
    "modelUrl": "/assets/sungai-danau-rawa/ikan-koi.glb",
    "targetSize": 1.25,
    "colonyCount": 2,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-ikan-koi-1",
        "title": "Pola Lukisan Hidup",
        "text": "Aku Ikan Koi! Sisikku bercorak merah, putih, dan emas yang berbeda-beda pada setiap ekor ikan."
      },
      {
        "id": "s-ikan-koi-2",
        "title": "Kumis Kecil di Bibir",
        "text": "Aku punya dua pasang kumis mungil di sudut mulut untuk menemukan makanan di dasar kolam."
      },
      {
        "id": "s-ikan-koi-3",
        "title": "Berenang Damai",
        "text": "Kami suka berenang beriringan di kolam dan danau yang sejuk sambil memakan tumbuhan dan serangga air."
      }
    ],
    "facts": [
      {
        "id": "f-ikan-koi-1",
        "animalId": "ikan-koi",
        "text": "Ikan koi adalah varietas hias dari ikan mas yang dapat hidup puluhan tahun di air tawar sejuk.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Koi",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-ikan-koi-2",
        "animalId": "ikan-koi",
        "text": "Koi termasuk omnivora yang memakan tumbuhan air, alga, serangga kecil, dan cacing.",
        "sourceUrl": "https://animaldiversity.org/accounts/Cyprinus_carpio/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-ikan-koi-1",
        "animalId": "ikan-koi",
        "type": "ikuti-jejak",
        "skill": "observing",
        "level": 1,
        "prompt": "Bantu Ikan Koi memilih jalur aman!",
        "options": [
          "Alga & Cacing Air",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Alga & Cacing Air",
        "hint": "Pilih jalur yang tenang dan hindari rintangan sungai selama 3 langkah.",
        "requires": []
      },
      {
        "id": "m-ikan-koi-2",
        "animalId": "ikan-koi",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Apa ciri pola warna terkenal pada tubuh Ikan Koi?",
        "options": [
          "Bercorak merah putih dan emas",
          "Hitam polos tanpa warna",
          "Transparan seperti kaca",
          "Loreng hijau lumut"
        ],
        "answer": "Bercorak merah putih dan emas",
        "hint": "Ikan koi adalah varietas hias dari ikan mas yang dapat hidup puluhan tahun di air tawar sejuk.",
        "requires": []
      },
      {
        "id": "m-ikan-koi-3",
        "animalId": "ikan-koi",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Di bagian mulut Ikan Koi terdapat alat peraba kecil berupa apa?",
        "options": [
          "Kumis mungil di sudut bibir",
          "Paruh melengkung tajam",
          "Gading gajah panjang",
          "Belalai penyedot madu"
        ],
        "answer": "Kumis mungil di sudut bibir",
        "hint": "Ikan koi adalah varietas hias dari ikan mas yang dapat hidup puluhan tahun di air tawar sejuk.",
        "requires": []
      }
    ]
  },
  {
    "id": "ikan-piranha",
    "regionId": "sungai-danau-rawa",
    "name": "Ikan Piranha",
    "group": "Ikan",
    "status": "published",
    "tagline": "Ikan berkelompok berpipi merah dengan gigi segitiga rapi",
    "color": "#c93b2b",
    "silhouette": "fish",
    "cardImageUrl": "/assets/cards/ikan-piranha.webp",
    "modelUrl": "/assets/sungai-danau-rawa/ikan-piranha.glb",
    "targetSize": 0.95,
    "colonyCount": 3,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-ikan-piranha-1",
        "title": "Hidup Berkelompok Aman",
        "text": "Aku Ikan Piranha Perut Merah! Kami berenang dalam kawanan besar agar terhindar dari pemangsa sungai."
      },
      {
        "id": "s-ikan-piranha-2",
        "title": "Gigi Segitiga Rapi",
        "text": "Gigiku berbentuk segitiga tajam untuk memotong ikan kecil, serangga, dan buah jatuh di sungai."
      },
      {
        "id": "s-ikan-piranha-3",
        "title": "Pembersih Sungai",
        "text": "Kami membantu menjaga sungai tetap bersih dengan memakan sisa-sisa hewan yang lemah."
      }
    ],
    "facts": [
      {
        "id": "f-ikan-piranha-1",
        "animalId": "ikan-piranha",
        "text": "Piranha perut merah hidup berkelompok terutama untuk melindungi diri dari predator seperti buaya dan burung.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Red-bellied_piranha",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-ikan-piranha-2",
        "animalId": "ikan-piranha",
        "text": "Piranha memiliki deretan gigi segitiga saling mengunci yang tajam untuk merobek makanan.",
        "sourceUrl": "https://animaldiversity.org/accounts/Pygocentrus_nattereri/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-ikan-piranha-1",
        "animalId": "ikan-piranha",
        "type": "tangkap-pakan",
        "skill": "observing",
        "level": 1,
        "prompt": "Kumpulkan ikan kecil dan buah jatuh untuk kawanan Piranha!",
        "options": [
          "Ikan Kecil & Serangga",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Ikan Kecil & Serangga",
        "hint": "Ketuk 3 gelembung ikan kecil & serangga, hindari sampah.",
        "requires": []
      },
      {
        "id": "m-ikan-piranha-2",
        "animalId": "ikan-piranha",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Mengapa Ikan Piranha suka berenang dalam kawanan besar?",
        "options": [
          "Untuk melindungi diri dari pemangsa",
          "Agar bisa terbang ke langit",
          "Untuk membangun sarang tanah",
          "Supaya bisa bernapas di gurun"
        ],
        "answer": "Untuk melindungi diri dari pemangsa",
        "hint": "Piranha perut merah hidup berkelompok terutama untuk melindungi diri dari predator seperti buaya dan burung.",
        "requires": []
      },
      {
        "id": "m-ikan-piranha-3",
        "animalId": "ikan-piranha",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Seperti apa bentuk gigi khas Ikan Piranha?",
        "options": [
          "Segitiga tajam berderet rapi",
          "Tumpul rata seperti batu",
          "Tidak bergigi sama sekali",
          "Melengkung seperti tanduk"
        ],
        "answer": "Segitiga tajam berderet rapi",
        "hint": "Piranha perut merah hidup berkelompok terutama untuk melindungi diri dari predator seperti buaya dan burung.",
        "requires": []
      }
    ]
  },
  {
    "id": "ikan-diskus",
    "regionId": "sungai-danau-rawa",
    "name": "Ikan Diskus",
    "group": "Ikan",
    "status": "published",
    "tagline": "Ikan bundar bak piringan warna-warni yang menyayangi anaknya",
    "color": "#3aa3c7",
    "silhouette": "fish",
    "cardImageUrl": "/assets/cards/ikan-diskus.webp",
    "modelUrl": "/assets/sungai-danau-rawa/ikan-diskus.glb",
    "targetSize": 0.9,
    "colonyCount": 2,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-ikan-diskus-1",
        "title": "Pipih Seperti Piring",
        "text": "Aku Ikan Diskus! Tubuhku bulat pipih dengan garis-garis biru dan merah menyala yang indah."
      },
      {
        "id": "s-ikan-diskus-2",
        "title": "Sembunyi di Akar Kayu",
        "text": "Bentuk tubuhku yang tipis memudahkan aku menyelinap di antara akar pohon dan batang tanaman air."
      },
      {
        "id": "s-ikan-diskus-3",
        "title": "Makanan Lendir Induk",
        "text": "Bayi ikan diskus yang baru menetas memakan lendir bergizi khusus dari kulit tubuh ayah dan ibunya."
      }
    ],
    "facts": [
      {
        "id": "f-ikan-diskus-1",
        "animalId": "ikan-diskus",
        "text": "Induk ikan diskus menghasilkan sekresi lendir bergizi pada kulitnya untuk memberi makan anak-anaknya.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Symphysodon",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-ikan-diskus-2",
        "animalId": "ikan-diskus",
        "text": "Bentuk tubuh bundar pipih membantu diskus bermanuver di antara akar terendam sungai tenang.",
        "sourceUrl": "https://animaldiversity.org/accounts/Symphysodon_aequifasciatus/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-ikan-diskus-1",
        "animalId": "ikan-diskus",
        "type": "cari-kamuflase",
        "skill": "observing",
        "level": 1,
        "prompt": "Ayo temukan Ikan Diskus yang sedang bersembunyi!",
        "options": [
          "Cacing & Udang Renik",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Cacing & Udang Renik",
        "hint": "Periksa teratai, akar bakau, atau rumput air selama 3 ronde sampai ketemu.",
        "requires": []
      },
      {
        "id": "m-ikan-diskus-2",
        "animalId": "ikan-diskus",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Apa makanan pertama bayi Ikan Diskus setelah menetas?",
        "options": [
          "Lendir bergizi di tubuh induknya",
          "Daun kering pohon pinus",
          "Batu kerikil dasar sungai",
          "Nektar bunga matahari"
        ],
        "answer": "Lendir bergizi di tubuh induknya",
        "hint": "Induk ikan diskus menghasilkan sekresi lendir bergizi pada kulitnya untuk memberi makan anak-anaknya.",
        "requires": []
      },
      {
        "id": "m-ikan-diskus-3",
        "animalId": "ikan-diskus",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Seperti apa bentuk tubuh Ikan Diskus?",
        "options": [
          "Bundar pipih seperti piring",
          "Panjang seperti ular",
          "Kotak bersudut kaku",
          "Bulat berduri landak"
        ],
        "answer": "Bundar pipih seperti piring",
        "hint": "Induk ikan diskus menghasilkan sekresi lendir bergizi pada kulitnya untuk memberi makan anak-anaknya.",
        "requires": []
      }
    ]
  },
  {
    "id": "ikan-manfish",
    "regionId": "sungai-danau-rawa",
    "name": "Ikan Manfish",
    "group": "Ikan",
    "status": "published",
    "tagline": "Ikan bersirip tinggi bak bidadari di antara tanaman air",
    "color": "#cfd8dc",
    "silhouette": "fish",
    "cardImageUrl": "/assets/cards/ikan-manfish.webp",
    "modelUrl": "/assets/sungai-danau-rawa/ikan-manfish.glb",
    "targetSize": 0.95,
    "colonyCount": 3,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-ikan-manfish-1",
        "title": "Sirip Segitiga Tinggi",
        "text": "Aku Ikan Manfish atau Angelfish air tawar! Sirip atas dan bawahku menjulang tinggi membentuk segitiga anggun."
      },
      {
        "id": "s-ikan-manfish-2",
        "title": "Garis Penyamaran",
        "text": "Garis gelap tegak di tubuhku tampak seperti bayangan batang tumbuhan air sehingga aku sulit terlihat."
      },
      {
        "id": "s-ikan-manfish-3",
        "title": "Menempelkan Telur di Daun",
        "text": "Kami membersihkan daun lebar di dalam air sebelum menempelkan barisan telur-telur kami."
      }
    ],
    "facts": [
      {
        "id": "f-ikan-manfish-1",
        "animalId": "ikan-manfish",
        "text": "Garis vertikal gelap pada tubuh manfish menyamarkannya di antara batang tanaman air.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Pterophyllum_scalare",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-ikan-manfish-2",
        "animalId": "ikan-manfish",
        "text": "Ikan manfish menjaga telur yang ditempelkan pada daun tanaman air dan mengipasinya dengan sirip.",
        "sourceUrl": "https://animaldiversity.org/accounts/Pterophyllum_scalare/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-ikan-manfish-1",
        "animalId": "ikan-manfish",
        "type": "cari-kamuflase",
        "skill": "observing",
        "level": 1,
        "prompt": "Ayo temukan Ikan Manfish yang sedang bersembunyi!",
        "options": [
          "Udang Kecil & Larva",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Udang Kecil & Larva",
        "hint": "Periksa teratai, akar bakau, atau rumput air selama 3 ronde sampai ketemu.",
        "requires": []
      },
      {
        "id": "m-ikan-manfish-2",
        "animalId": "ikan-manfish",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Apa fungsi garis tegak gelap pada tubuh Ikan Manfish?",
        "options": [
          "Menyamar di antara batang tanaman air",
          "Mengeluarkan sengatan listrik",
          "Membuatnya melompat ke awan",
          "Menggali lubang pasir"
        ],
        "answer": "Menyamar di antara batang tanaman air",
        "hint": "Garis vertikal gelap pada tubuh manfish menyamarkannya di antara batang tanaman air.",
        "requires": []
      },
      {
        "id": "m-ikan-manfish-3",
        "animalId": "ikan-manfish",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Di mana Ikan Manfish menempelkan telur-telurnya?",
        "options": [
          "Di permukaan daun tanaman air",
          "Di atas sarang ranting pohon",
          "Di dalam cangkang kerang laut",
          "Di tengah padang rumput"
        ],
        "answer": "Di permukaan daun tanaman air",
        "hint": "Garis vertikal gelap pada tubuh manfish menyamarkannya di antara batang tanaman air.",
        "requires": []
      }
    ]
  },
  {
    "id": "ikan-belalai-gajah",
    "regionId": "sungai-danau-rawa",
    "name": "Ikan Belalai Gajah",
    "group": "Ikan",
    "status": "published",
    "tagline": "Ikan berdagukan panjang yang memakai radar listrik lemah",
    "color": "#574b60",
    "silhouette": "fish",
    "cardImageUrl": "/assets/cards/ikan-belalai-gajah.webp",
    "modelUrl": "/assets/sungai-danau-rawa/ikan-belalai-gajah.glb",
    "targetSize": 1.1,
    "colonyCount": 2,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-ikan-belalai-gajah-1",
        "title": "Dagu Mirip Belalai",
        "text": "Aku Ikan Belalai Gajah! Bibir bawahku memanjang seperti belalai kecil untuk mengaduk lumpur mencari cacing."
      },
      {
        "id": "s-ikan-belalai-gajah-2",
        "title": "Radar Listrik Lemah",
        "text": "Di air sungai yang keruh dan gelap, aku memancarkan sinyal listrik lemah dari ekor untuk merasakan benda sekitar."
      },
      {
        "id": "s-ikan-belalai-gajah-3",
        "title": "Otak Sangat Cerdas",
        "text": "Otakku relatif besar dibanding tubuhku karena harus memproses sinyal listrik seperti radar alami!"
      }
    ],
    "facts": [
      {
        "id": "f-ikan-belalai-gajah-1",
        "animalId": "ikan-belalai-gajah",
        "text": "Ikan belalai gajah menghasilkan medan listrik lemah untuk bernavigasi dan mencari mangsa di air keruh.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Peters%27s_elephantnose_fish",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-ikan-belalai-gajah-2",
        "animalId": "ikan-belalai-gajah",
        "text": "Tonjolan dagu yang peka membantu ikan ini mendeteksi larva serangga dan cacing di dasar lumpur.",
        "sourceUrl": "https://animaldiversity.org/accounts/Gnathonemus_petersii/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-ikan-belalai-gajah-1",
        "animalId": "ikan-belalai-gajah",
        "type": "tangkap-pakan",
        "skill": "observing",
        "level": 1,
        "prompt": "Cari cacing dan larva serangga di lumpur dasar sungai!",
        "options": [
          "Cacing Lumpur & Larva",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Cacing Lumpur & Larva",
        "hint": "Ketuk 3 gelembung cacing lumpur & larva, hindari sampah.",
        "requires": []
      },
      {
        "id": "m-ikan-belalai-gajah-2",
        "animalId": "ikan-belalai-gajah",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Bagaimana Ikan Belalai Gajah melihat keadaan di air yang keruh?",
        "options": [
          "Memakai radar listrik lemah",
          "Menyalakan lampu senter kepala",
          "Terbang ke atas pohon",
          "Menggunakan teropong kaca"
        ],
        "answer": "Memakai radar listrik lemah",
        "hint": "Ikan belalai gajah menghasilkan medan listrik lemah untuk bernavigasi dan mencari mangsa di air keruh.",
        "requires": []
      },
      {
        "id": "m-ikan-belalai-gajah-3",
        "animalId": "ikan-belalai-gajah",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Untuk apa tonjolan panjang seperti belalai di dagu ikan ini?",
        "options": [
          "Meraba cacing di dasar lumpur",
          "Menangkap buah di puncak pohon",
          "Menyengat beruang madu",
          "Memotong kayu besar"
        ],
        "answer": "Meraba cacing di dasar lumpur",
        "hint": "Ikan belalai gajah menghasilkan medan listrik lemah untuk bernavigasi dan mencari mangsa di air keruh.",
        "requires": []
      }
    ]
  },
  {
    "id": "ikan-aligator",
    "regionId": "sungai-danau-rawa",
    "name": "Ikan Aligator",
    "group": "Ikan",
    "status": "published",
    "tagline": "Ikan purba bermoncong panjang dan bersisik sekeras perisai",
    "color": "#6b7352",
    "silhouette": "fish",
    "cardImageUrl": "/assets/cards/ikan-aligator.webp",
    "modelUrl": "/assets/sungai-danau-rawa/ikan-aligator.glb",
    "targetSize": 2.8,
    "colonyCount": 1,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-ikan-aligator-1",
        "title": "Moncong Panjang Bergigi",
        "text": "Aku Ikan Aligator Gar! Moncongku panjang dan lebar dengan dua baris gigi tajam untuk menyambar ikan."
      },
      {
        "id": "s-ikan-aligator-2",
        "title": "Sisik Berlapis Perisai",
        "text": "Sisikku berbentuk wajik dan sekeras email gigi sehingga melindungiku seperti baju zirah purba."
      },
      {
        "id": "s-ikan-aligator-3",
        "title": "Menghirup Udara Permukaan",
        "text": "Gelembung renangku terhubung ke tenggorokan sehingga aku bisa menghirup udara di rawa hangat."
      }
    ],
    "facts": [
      {
        "id": "f-ikan-aligator-1",
        "animalId": "ikan-aligator",
        "text": "Alligator gar memiliki sisik ganoid berbentuk wajik yang sangat keras dan dapat menghirup udara.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Alligator_gar",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-ikan-aligator-2",
        "animalId": "ikan-aligator",
        "text": "Ikan ini merupakan penyergap tenang di sungai berarus lambat dan rawa air tawar maupun payau.",
        "sourceUrl": "https://animaldiversity.org/accounts/Atractosteus_spatula/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-ikan-aligator-1",
        "animalId": "ikan-aligator",
        "type": "tangkap-pakan",
        "skill": "observing",
        "level": 1,
        "prompt": "Bantu Ikan Aligator menyambar ikan kecil di arus tenang!",
        "options": [
          "Ikan & Kepiting Sungai",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Ikan & Kepiting Sungai",
        "hint": "Ketuk 3 gelembung ikan & kepiting sungai, hindari sampah.",
        "requires": []
      },
      {
        "id": "m-ikan-aligator-2",
        "animalId": "ikan-aligator",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Seperti apa ciri sisik pelindung pada tubuh Ikan Aligator?",
        "options": [
          "Berbentuk wajik sekeras perisai",
          "Lembut seperti kapas tipis",
          "Berbulu panjang seperti singa",
          "Transparan tanpa warna"
        ],
        "answer": "Berbentuk wajik sekeras perisai",
        "hint": "Alligator gar memiliki sisik ganoid berbentuk wajik yang sangat keras dan dapat menghirup udara.",
        "requires": []
      },
      {
        "id": "m-ikan-aligator-3",
        "animalId": "ikan-aligator",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Mengapa Ikan Aligator sering menyembul ke permukaan rawa?",
        "options": [
          "Menghirup oksigen dari udara",
          "Mengumpulkan nektar bunga",
          "Membangun sarang di daun",
          "Mencari buah pisang"
        ],
        "answer": "Menghirup oksigen dari udara",
        "hint": "Alligator gar memiliki sisik ganoid berbentuk wajik yang sangat keras dan dapat menghirup udara.",
        "requires": []
      }
    ]
  },
  {
    "id": "berang-berang",
    "regionId": "sungai-danau-rawa",
    "name": "Berang-Berang",
    "group": "Mamalia",
    "status": "published",
    "tagline": "Perenang ceria pemakan kepiting berjari lincah di tepi sungai",
    "color": "#6b4f3a",
    "silhouette": "mammal",
    "cardImageUrl": "/assets/cards/berang-berang.webp",
    "modelUrl": "/assets/sungai-danau-rawa/berang-berang.glb",
    "targetSize": 1.6,
    "colonyCount": 2,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-berang-berang-1",
        "title": "Jari Lincah Pencari Kepiting",
        "text": "Aku Berang-Berang Cakar Kecil! Jari-jariku lincah meraba batu sungai untuk menangkap kepiting dan kerang."
      },
      {
        "id": "s-berang-berang-2",
        "title": "Bulu Tebal Tahan Air",
        "text": "Buluku rapat dan berminyak alami agar air tidak menembus kulitku saat aku menyelam di sungai sejuk."
      },
      {
        "id": "s-berang-berang-3",
        "title": "Bermain Bersama Keluarga",
        "text": "Kami senang meluncur di tepian lumpur dan saling memanggil dengan suara siulan riang."
      }
    ],
    "facts": [
      {
        "id": "f-berang-berang-1",
        "animalId": "berang-berang",
        "text": "Berang-berang cakar kecil Asia hidup berkelompok dan memakai jari depannya yang peka untuk menangkap kepiting dan kerang.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Asian_small-clawed_otter",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-berang-berang-2",
        "animalId": "berang-berang",
        "text": "Lapisan bulu ganda yang rapat menjaga tubuh berang-berang tetap hangat dan kering saat berenang.",
        "sourceUrl": "https://animaldiversity.org/accounts/Aonyx_cinereus/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-berang-berang-1",
        "animalId": "berang-berang",
        "type": "ikuti-jejak",
        "skill": "observing",
        "level": 1,
        "prompt": "Bantu Berang-Berang memilih jalur aman!",
        "options": [
          "Kepiting & Ikan Sungai",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Kepiting & Ikan Sungai",
        "hint": "Pilih jalur yang tenang dan hindari rintangan sungai selama 3 langkah.",
        "requires": []
      },
      {
        "id": "m-berang-berang-2",
        "animalId": "berang-berang",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Apa makanan kesukaan Berang-Berang Cakar Kecil di balik batu sungai?",
        "options": [
          "Kepiting kerang dan ikan",
          "Daun pinus kering",
          "Nektar bunga tinggi",
          "Biji gandum padang pasir"
        ],
        "answer": "Kepiting kerang dan ikan",
        "hint": "Berang-berang cakar kecil Asia hidup berkelompok dan memakai jari depannya yang peka untuk menangkap kepiting dan kerang.",
        "requires": []
      },
      {
        "id": "m-berang-berang-3",
        "animalId": "berang-berang",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Bagaimana tubuh Berang-Berang tetap hangat saat menyelam?",
        "options": [
          "Dilindungi bulu ganda yang rapat",
          "Memakai cangkang batu keras",
          "Menyalakan api di perut",
          "Minum madu panas"
        ],
        "answer": "Dilindungi bulu ganda yang rapat",
        "hint": "Berang-berang cakar kecil Asia hidup berkelompok dan memakai jari depannya yang peka untuk menangkap kepiting dan kerang.",
        "requires": []
      }
    ]
  },
  {
    "id": "katak-rawa",
    "regionId": "sungai-danau-rawa",
    "name": "Katak Rawa",
    "group": "Amfibi",
    "status": "published",
    "tagline": "Pelompat berselaput kaki yang bernyanyi riang saat hujan",
    "color": "#5b8e3e",
    "silhouette": "amphibian",
    "cardImageUrl": "/assets/cards/katak-rawa.webp",
    "modelUrl": "/assets/sungai-danau-rawa/katak-rawa.glb",
    "targetSize": 0.85,
    "colonyCount": 3,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-katak-rawa-1",
        "title": "Hidup di Dua Alam",
        "text": "Aku Katak Rawa! Saat masih berudu aku bernapas di air, lalu setelah dewasa aku bisa melompat di darat dan berenang."
      },
      {
        "id": "s-katak-rawa-2",
        "title": "Kaki Belakang Berselaput",
        "text": "Kaki belakangku panjang berotot untuk melompat jauh, dan berselaput untuk mendayung cepat di rawa."
      },
      {
        "id": "s-katak-rawa-3",
        "title": "Kulit Lembap Membantu Bernapas",
        "text": "Kulitku harus selalu lembap karena aku juga menyerap oksigen melalui kulitku selain lewat paru-paru."
      }
    ],
    "facts": [
      {
        "id": "f-katak-rawa-1",
        "animalId": "katak-rawa",
        "text": "Katak rawa (Fejervarya cancrivora) adalah amfibi yang mampu bertahan di rawa air tawar hingga payau.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Crab-eating_frog",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-katak-rawa-2",
        "animalId": "katak-rawa",
        "text": "Katak dewasa memangsa serangga, laba-laba, dan krustasea kecil menggunakan lidah lengket.",
        "sourceUrl": "https://animaldiversity.org/accounts/Anura/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-katak-rawa-1",
        "animalId": "katak-rawa",
        "type": "cari-kamuflase",
        "skill": "observing",
        "level": 1,
        "prompt": "Ayo temukan Katak Rawa yang sedang bersembunyi!",
        "options": [
          "Nyamuk & Serangga Rawa",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Nyamuk & Serangga Rawa",
        "hint": "Periksa teratai, akar bakau, atau rumput air selama 3 ronde sampai ketemu.",
        "requires": []
      },
      {
        "id": "m-katak-rawa-2",
        "animalId": "katak-rawa",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Mengapa kulit Katak Rawa harus selalu dijaga tetap lembap?",
        "options": [
          "Membantu menyerap oksigen pernapasan",
          "Agar sisiknya berkilau emas",
          "Untuk menumbuhkan bulu sayap",
          "Supaya bisa terbang tinggi"
        ],
        "answer": "Membantu menyerap oksigen pernapasan",
        "hint": "Katak rawa (Fejervarya cancrivora) adalah amfibi yang mampu bertahan di rawa air tawar hingga payau.",
        "requires": []
      },
      {
        "id": "m-katak-rawa-3",
        "animalId": "katak-rawa",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Apa nama tahap bayi katak yang masih berekor dan hidup di air?",
        "options": [
          "Berudu atau kecebong",
          "Kepompong kupu-kupu",
          "Anak rusa kecil",
          "Telur burung elang"
        ],
        "answer": "Berudu atau kecebong",
        "hint": "Katak rawa (Fejervarya cancrivora) adalah amfibi yang mampu bertahan di rawa air tawar hingga payau.",
        "requires": []
      }
    ]
  },
  {
    "id": "itik-rawa",
    "regionId": "sungai-danau-rawa",
    "name": "Itik Belibis",
    "group": "Burung",
    "status": "published",
    "tagline": "Burung air bersiul merdu yang mengapung di antara teratai",
    "color": "#b07645",
    "silhouette": "bird",
    "cardImageUrl": "/assets/cards/itik-rawa.webp",
    "modelUrl": "/assets/sungai-danau-rawa/itik-rawa.glb",
    "targetSize": 1.15,
    "colonyCount": 2,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-itik-rawa-1",
        "title": "Bulu Tahan Air",
        "text": "Aku Itik Belibis Kembang! Buluku dilapisi minyak khusus sehingga air rawa langsung menggelinding jatuh."
      },
      {
        "id": "s-itik-rawa-2",
        "title": "Paruh Penyaring Lumpur",
        "text": "Paruh pipihku menyaring biji tumbuhan air, siput kecil, dan serangga dari permukaan rawa yang dangkal."
      },
      {
        "id": "s-itik-rawa-3",
        "title": "Siulan Ramai Senja",
        "text": "Saat senja tiba, kelompok kami bersiul merdu sambil terbang rendah melintasi danau dan rawa."
      }
    ],
    "facts": [
      {
        "id": "f-itik-rawa-1",
        "animalId": "itik-rawa",
        "text": "Belibis kembang (wandering whistling duck) hidup di rawa dan danau bervegetasi sambil bersiul khas saat terbang.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Wandering_whistling_duck",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-itik-rawa-2",
        "animalId": "itik-rawa",
        "text": "Belibis memakan biji rumput air, tumbuhan rawa, serta serangga dan siput kecil.",
        "sourceUrl": "https://animaldiversity.org/accounts/Dendrocygna_arcuata/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-itik-rawa-1",
        "animalId": "itik-rawa",
        "type": "ikuti-jejak",
        "skill": "observing",
        "level": 1,
        "prompt": "Bantu Itik Belibis memilih jalur aman!",
        "options": [
          "Biji Air & Siput Kecil",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Biji Air & Siput Kecil",
        "hint": "Pilih jalur yang tenang dan hindari rintangan sungai selama 3 langkah.",
        "requires": []
      },
      {
        "id": "m-itik-rawa-2",
        "animalId": "itik-rawa",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Mengapa bulu Itik Belibis tidak basah kuyup saat mengapung?",
        "options": [
          "Bulu dilapisi minyak tahan air",
          "Memakai perisai batu berat",
          "Terbang terus tanpa menyentuh air",
          "Memiliki sisik seperti ular"
        ],
        "answer": "Bulu dilapisi minyak tahan air",
        "hint": "Belibis kembang (wandering whistling duck) hidup di rawa dan danau bervegetasi sambil bersiul khas saat terbang.",
        "requires": []
      },
      {
        "id": "m-itik-rawa-3",
        "animalId": "itik-rawa",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Apa fungsi paruh pipih pada Itik Belibis?",
        "options": [
          "Menyaring biji dan siput di air",
          "Memecah batu karang laut",
          "Menghisap nektar bunga tinggi",
          "Menggali gua di tebing"
        ],
        "answer": "Menyaring biji dan siput di air",
        "hint": "Belibis kembang (wandering whistling duck) hidup di rawa dan danau bervegetasi sambil bersiul khas saat terbang.",
        "requires": []
      }
    ]
  },
  {
    "id": "axolotl",
    "regionId": "sungai-danau-rawa",
    "name": "Axolotl",
    "group": "Amfibi",
    "status": "published",
    "tagline": "Salamander air berjambul insang merah muda yang tersenyum",
    "color": "#f29bb2",
    "silhouette": "amphibian",
    "cardImageUrl": "/assets/cards/axolotl.webp",
    "modelUrl": "/assets/sungai-danau-rawa/axolotl.glb",
    "targetSize": 1,
    "colonyCount": 2,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-axolotl-1",
        "title": "Jambul Insang Lucu",
        "text": "Aku Axolotl! Tiga pasang rumbai berbulu di sisi kepalaku adalah insang luar untuk bernapas di dalam air."
      },
      {
        "id": "s-axolotl-2",
        "title": "Bisa Menumbuhkan Kaki Lagi",
        "text": "Aku punya kemampuan regenerasi hebat: jika kaki atau ekorku terluka, tubuhku bisa menumbuhkannya kembali!"
      },
      {
        "id": "s-axolotl-3",
        "title": "Penghuni Danau Sejuk",
        "text": "Berbeda dari katak, aku tinggal di dalam air sepanjang hidupku sambil mencari cacing dan udang kecil."
      }
    ],
    "facts": [
      {
        "id": "f-axolotl-1",
        "animalId": "axolotl",
        "text": "Axolotl mempertahankan insang luar berbulu dan hidup sepenuhnya di air hingga dewasa (neoteni).",
        "sourceUrl": "https://en.wikipedia.org/wiki/Axolotl",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-axolotl-2",
        "animalId": "axolotl",
        "text": "Axolotl terkenal mampu meregenerasi anggota tubuh, ekor, bahkan sebagian jaringan organ yang rusak.",
        "sourceUrl": "https://animaldiversity.org/accounts/Ambystoma_mexicanum/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-axolotl-1",
        "animalId": "axolotl",
        "type": "ikuti-jejak",
        "skill": "observing",
        "level": 1,
        "prompt": "Bantu Axolotl memilih jalur aman!",
        "options": [
          "Cacing & Udang Kecil",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Cacing & Udang Kecil",
        "hint": "Pilih jalur yang tenang dan hindari rintangan sungai selama 3 langkah.",
        "requires": []
      },
      {
        "id": "m-axolotl-2",
        "animalId": "axolotl",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Apa fungsi rumbai berbulu di sisi kiri kanan kepala Axolotl?",
        "options": [
          "Insang luar untuk bernapas di air",
          "Sayap untuk terbang ke awan",
          "Tanduk untuk menanduk batu",
          "Antena pencari madu"
        ],
        "answer": "Insang luar untuk bernapas di air",
        "hint": "Axolotl mempertahankan insang luar berbulu dan hidup sepenuhnya di air hingga dewasa (neoteni).",
        "requires": []
      },
      {
        "id": "m-axolotl-3",
        "animalId": "axolotl",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Kemampuan ajaib apa yang dimiliki tubuh Axolotl jika terluka?",
        "options": [
          "Menumbuhkan kembali bagian tubuh",
          "Berubah menjadi burung elang",
          "Menghasilkan listrik tegangan tinggi",
          "Menggali gua batu karang"
        ],
        "answer": "Menumbuhkan kembali bagian tubuh",
        "hint": "Axolotl mempertahankan insang luar berbulu dan hidup sepenuhnya di air hingga dewasa (neoteni).",
        "requires": []
      }
    ]
  },
  {
    "id": "capung-rawa",
    "regionId": "sungai-danau-rawa",
    "name": "Capung Rawa",
    "group": "Serangga",
    "status": "published",
    "tagline": "Penerbang akrobatik bermata majemuk pemakan nyamuk rawa",
    "color": "#e04838",
    "silhouette": "insect",
    "cardImageUrl": "/assets/cards/capung-rawa.webp",
    "modelUrl": "/assets/sungai-danau-rawa/capung-rawa.glb",
    "targetSize": 0.75,
    "colonyCount": 3,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-capung-rawa-1",
        "title": "Empat Sayap Mandiri",
        "text": "Aku Capung Rawa! Empat sayap beningku bisa bergerak sendiri-sendiri sehingga aku bisa terbang melayang dan mundur."
      },
      {
        "id": "s-capung-rawa-2",
        "title": "Mata Raksasa",
        "text": "Sepasang mata majemukku memenuhi hampir seluruh kepala agar aku bisa melihat nyamuk ke segala arah."
      },
      {
        "id": "s-capung-rawa-3",
        "title": "Masa Kecil di Dalam Air",
        "text": "Sebelum terbang di atas rawa, aku menghabiskan masa kecil sebagai nimfa pemburu di dalam air."
      }
    ],
    "facts": [
      {
        "id": "f-capung-rawa-1",
        "animalId": "capung-rawa",
        "text": "Capung memiliki empat sayap yang dapat dikendalikan terpisah untuk melayang, berbelok tajam, dan terbang mundur.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Dragonfly",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-capung-rawa-2",
        "animalId": "capung-rawa",
        "text": "Capung dewasa membantu mengendalikan populasi nyamuk dan lalat kecil di sekitar sungai dan rawa.",
        "sourceUrl": "https://animaldiversity.org/accounts/Anisoptera/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-capung-rawa-1",
        "animalId": "capung-rawa",
        "type": "tangkap-pakan",
        "skill": "observing",
        "level": 1,
        "prompt": "Terbang lincah menangkap nyamuk di atas permukaan rawa!",
        "options": [
          "Nyamuk & Lalat Kecil",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Nyamuk & Lalat Kecil",
        "hint": "Ketuk 3 gelembung nyamuk & lalat kecil, hindari sampah.",
        "requires": []
      },
      {
        "id": "m-capung-rawa-2",
        "animalId": "capung-rawa",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Berapa jumlah sayap bening yang dimiliki Capung Rawa?",
        "options": [
          "Empat sayap bening",
          "Satu sirip ekor",
          "Dua belalai panjang",
          "Enam cangkang keras"
        ],
        "answer": "Empat sayap bening",
        "hint": "Capung memiliki empat sayap yang dapat dikendalikan terpisah untuk melayang, berbelok tajam, dan terbang mundur.",
        "requires": []
      },
      {
        "id": "m-capung-rawa-3",
        "animalId": "capung-rawa",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Di mana capung menghabiskan masa mudanya sebelum bersayap?",
        "options": [
          "Di dalam air sebagai nimfa",
          "Di atas puncak pohon pinus",
          "Di dalam sarang lebah",
          "Di tengah padang pasir"
        ],
        "answer": "Di dalam air sebagai nimfa",
        "hint": "Capung memiliki empat sayap yang dapat dikendalikan terpisah untuk melayang, berbelok tajam, dan terbang mundur.",
        "requires": []
      }
    ]
  }
];
