/**
 * Purpose: Content seed for region Hutan Tropis Indonesia (PRD §8 urutan 2) — 20 hewan lengkap dengan cerita dan multi-misi.
 * Caller: ../loader, ../voice-manifest, ../../../scripts/validate-content
 * Dependencies: ../../game/types
 * Main Exports: REGION_HUTAN, REGION_HUTAN_ANIMALS
 * Side Effects: none.
 */

import type { Animal, Region } from "../../game/types";

export const REGION_HUTAN: Region = {
  "id": "hutan-tropis-asia",
  "name": "Hutan Tropis",
  "order": 2,
  "status": "published",
  "biome": "hutan hujan tropis",
  "palette": "#2d8a4e"
};

export const REGION_HUTAN_ANIMALS: Animal[] = [
  {
    "id": "harimau-sumatra",
    "regionId": "hutan-tropis-asia",
    "name": "Harimau Sumatra",
    "group": "Mamalia",
    "status": "published",
    "tagline": "Kucing besar berbelang penjaga rimba Sumatra",
    "color": "#e07a24",
    "silhouette": "mammal",
    "cardImageUrl": "/assets/cards/harimau-sumatra.webp",
    "modelUrl": "/assets/hutan-tropis-asia/harimau-sumatra.glb",
    "targetSize": 3.8,
    "colonyCount": 1,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-harimau-sumatra-1",
        "title": "Loreng Sumatra",
        "text": "Aku Harimau Sumatra dengan belang hitam rapat yang menyamarku di balik semak hutan."
      },
      {
        "id": "s-harimau-sumatra-2",
        "title": "Jago Berenang",
        "text": "Berbeda dari banyak kucing lain, aku suka berenang menyeberangi sungai hutan yang sejuk."
      },
      {
        "id": "s-harimau-sumatra-3",
        "title": "Pemburu Senja",
        "text": "Aku berburu rusa dan babi hutan sendirian saat senja hingga malam tiba."
      }
    ],
    "facts": [
      {
        "id": "f-harimau-sumatra-1",
        "animalId": "harimau-sumatra",
        "text": "Harimau Sumatra adalah subspesies harimau terkecil yang hidup alami di Pulau Sumatra.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Sumatran_tiger",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-harimau-sumatra-2",
        "animalId": "harimau-sumatra",
        "text": "Selaput di sela jari kaki membantu harimau Sumatra berenang cepat di sungai.",
        "sourceUrl": "https://animaldiversity.org/accounts/Panthera_tigris/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-harimau-sumatra-1",
        "animalId": "harimau-sumatra",
        "type": "cari-kamuflase",
        "skill": "observing",
        "level": 1,
        "prompt": "Ayo temukan Harimau Sumatra yang sedang bersembunyi!",
        "options": [
          "Rusa & Babi Hutan",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Rusa & Babi Hutan",
        "hint": "Periksa semak, dedaunan, atau pohon selama 3 ronde sampai ketemu.",
        "requires": []
      },
      {
        "id": "m-harimau-sumatra-2",
        "animalId": "harimau-sumatra",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Apa fungsi belang rapat pada tubuh Harimau Sumatra?",
        "options": [
          "Menyamar di semak hutan",
          "Terbang tinggi di awan",
          "Menghasilkan cahaya malam",
          "Menyimpan madu bunga"
        ],
        "answer": "Menyamar di semak hutan",
        "hint": "Harimau Sumatra adalah subspesies harimau terkecil yang hidup alami di Pulau Sumatra.",
        "requires": []
      },
      {
        "id": "m-harimau-sumatra-3",
        "animalId": "harimau-sumatra",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Kapan Harimau Sumatra paling aktif berburu mangsa?",
        "options": [
          "Senja dan malam hari",
          "Tengah hari terik",
          "Di dasar laut dalam",
          "Saat musim salju"
        ],
        "answer": "Senja dan malam hari",
        "hint": "Harimau Sumatra adalah subspesies harimau terkecil yang hidup alami di Pulau Sumatra.",
        "requires": []
      }
    ]
  },
  {
    "id": "gajah-sumatra",
    "regionId": "hutan-tropis-asia",
    "name": "Gajah Sumatra",
    "group": "Mamalia",
    "status": "published",
    "tagline": "Raksasa lembut berbelalai panjang pencinta daun",
    "color": "#7a8086",
    "silhouette": "mammal",
    "cardImageUrl": "/assets/cards/gajah-sumatra.webp",
    "modelUrl": "/assets/hutan-tropis-asia/gajah-sumatra.glb",
    "targetSize": 5.4,
    "colonyCount": 1,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-gajah-sumatra-1",
        "title": "Belalai Serbaguna",
        "text": "Aku Gajah Sumatra yang memakai belalaiku untuk memetik daun, minum air, dan menyapa teman."
      },
      {
        "id": "s-gajah-sumatra-2",
        "title": "Berjalan Berkelompok",
        "text": "Kami berjalan bersama keluarga menyusuri jalur hutan untuk mencari buah, rumput, dan kulit kayu."
      },
      {
        "id": "s-gajah-sumatra-3",
        "title": "Penebar Benih Hutan",
        "text": "Biji buah yang kami makan ikut tersebar di tanah dan menumbuhkan pohon baru bagi hutan."
      }
    ],
    "facts": [
      {
        "id": "f-gajah-sumatra-1",
        "animalId": "gajah-sumatra",
        "text": "Gajah Sumatra adalah mamalia darat terbesar di Indonesia dan hidup berkelompok.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Sumatran_elephant",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-gajah-sumatra-2",
        "animalId": "gajah-sumatra",
        "text": "Gajah memakan ratusan kilogram daun, rumput, ranting, dan buah setiap hari.",
        "sourceUrl": "https://animaldiversity.org/accounts/Elephas_maximus/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-gajah-sumatra-1",
        "animalId": "gajah-sumatra",
        "type": "ikuti-jejak",
        "skill": "observing",
        "level": 1,
        "prompt": "Bantu Gajah Sumatra memilih jalur aman!",
        "options": [
          "Daun & Buah Hutan",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Daun & Buah Hutan",
        "hint": "Pilih jalur yang tenang dan hindari rintangan hutan selama 3 langkah.",
        "requires": []
      },
      {
        "id": "m-gajah-sumatra-2",
        "animalId": "gajah-sumatra",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Bagian tubuh apa yang dipakai gajah untuk memetik daun dan minum?",
        "options": [
          "Belalai panjang",
          "Sirip punggung",
          "Sayap lebar",
          "Cangkang keras"
        ],
        "answer": "Belalai panjang",
        "hint": "Gajah Sumatra adalah mamalia darat terbesar di Indonesia dan hidup berkelompok.",
        "requires": []
      },
      {
        "id": "m-gajah-sumatra-3",
        "animalId": "gajah-sumatra",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Bagaimana Gajah Sumatra membantu hutan tetap rimbun?",
        "options": [
          "Menyebarkan biji pohon baru",
          "Menebang semua pohon",
          "Membakar daun kering",
          "Menggali gua batu"
        ],
        "answer": "Menyebarkan biji pohon baru",
        "hint": "Gajah Sumatra adalah mamalia darat terbesar di Indonesia dan hidup berkelompok.",
        "requires": []
      }
    ]
  },
  {
    "id": "badak-jawa",
    "regionId": "hutan-tropis-asia",
    "name": "Badak Jawa",
    "group": "Mamalia",
    "status": "published",
    "tagline": "Satwa langka bercula satu di Ujung Kulon",
    "color": "#6b6e70",
    "silhouette": "mammal",
    "cardImageUrl": "/assets/cards/badak-jawa.webp",
    "modelUrl": "/assets/hutan-tropis-asia/badak-jawa.glb",
    "targetSize": 3.8,
    "colonyCount": 1,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-badak-jawa-1",
        "title": "Kulit Berlapis Perisai",
        "text": "Aku Badak Jawa dengan kulit tebal berlipat yang tampak seperti baju zirah alami."
      },
      {
        "id": "s-badak-jawa-2",
        "title": "Suka Berendam Lumpur",
        "text": "Aku senang berendam di kubangan lumpur untuk mendinginkan tubuh dan mengusir serangga."
      },
      {
        "id": "s-badak-jawa-3",
        "title": "Penjaga Ujung Kulon",
        "text": "Kini aku hanya hidup di Taman Nasional Ujung Kulon sambil memakan tunas daun muda."
      }
    ],
    "facts": [
      {
        "id": "f-badak-jawa-1",
        "animalId": "badak-jawa",
        "text": "Badak Jawa hanya memiliki satu cula dan merupakan salah satu mamalia paling langka di dunia.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Javan_rhinoceros",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-badak-jawa-2",
        "animalId": "badak-jawa",
        "text": "Badak Jawa menggunakan bibir atasnya yang lentur untuk menarik ranting dan daun muda.",
        "sourceUrl": "https://animaldiversity.org/accounts/Rhinoceros_sondaicus/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-badak-jawa-1",
        "animalId": "badak-jawa",
        "type": "ikuti-jejak",
        "skill": "observing",
        "level": 1,
        "prompt": "Bantu Badak Jawa memilih jalur aman!",
        "options": [
          "Tunas Daun Muda",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Tunas Daun Muda",
        "hint": "Pilih jalur yang tenang dan hindari rintangan hutan selama 3 langkah.",
        "requires": []
      },
      {
        "id": "m-badak-jawa-2",
        "animalId": "badak-jawa",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Berapa jumlah cula yang dimiliki Badak Jawa?",
        "options": [
          "Satu cula",
          "Tiga tanduk",
          "Dua sayap",
          "Lima sirip"
        ],
        "answer": "Satu cula",
        "hint": "Badak Jawa hanya memiliki satu cula dan merupakan salah satu mamalia paling langka di dunia.",
        "requires": []
      },
      {
        "id": "m-badak-jawa-3",
        "animalId": "badak-jawa",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Mengapa Badak Jawa suka berendam di kubangan lumpur?",
        "options": [
          "Mendinginkan badan dari panas",
          "Menangkap ikan besar",
          "Menghasilkan listrik",
          "Tidur di atas awan"
        ],
        "answer": "Mendinginkan badan dari panas",
        "hint": "Badak Jawa hanya memiliki satu cula dan merupakan salah satu mamalia paling langka di dunia.",
        "requires": []
      }
    ]
  },
  {
    "id": "beruang-madu",
    "regionId": "hutan-tropis-asia",
    "name": "Beruang Madu",
    "group": "Mamalia",
    "status": "published",
    "tagline": "Beruang terkecil berkalung kuning pencari madu",
    "color": "#3d332c",
    "silhouette": "mammal",
    "cardImageUrl": "/assets/cards/beruang-madu.webp",
    "modelUrl": "/assets/hutan-tropis-asia/beruang-madu.glb",
    "targetSize": 3.1,
    "colonyCount": 1,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-beruang-madu-1",
        "title": "Kalung Bulan Sabit",
        "text": "Aku Beruang Madu! Di dadaku ada tanda kuning cerah berbentuk bulan sabit."
      },
      {
        "id": "s-beruang-madu-2",
        "title": "Lidah Sangat Panjang",
        "text": "Cakarku kuat untuk memanjat pohon, dan lidahku panjang untuk menjilat madu dari sarang lebah."
      },
      {
        "id": "s-beruang-madu-3",
        "title": "Pemakan Segala",
        "text": "Selain madu, aku juga suka buah manis, rayap, dan serangga di batang kayu lapuk."
      }
    ],
    "facts": [
      {
        "id": "f-beruang-madu-1",
        "animalId": "beruang-madu",
        "text": "Beruang madu adalah spesies beruang terkecil di dunia dan pandai memanjat pohon.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Sun_bear",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-beruang-madu-2",
        "animalId": "beruang-madu",
        "text": "Lidah beruang madu dapat menjulur lebih dari 20 sentimeter untuk mengambil madu dan serangga.",
        "sourceUrl": "https://animaldiversity.org/accounts/Helarctos_malayanus/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-beruang-madu-1",
        "animalId": "beruang-madu",
        "type": "ikuti-jejak",
        "skill": "observing",
        "level": 1,
        "prompt": "Bantu Beruang Madu memilih jalur aman!",
        "options": [
          "Madu & Serangga",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Madu & Serangga",
        "hint": "Pilih jalur yang tenang dan hindari rintangan hutan selama 3 langkah.",
        "requires": []
      },
      {
        "id": "m-beruang-madu-2",
        "animalId": "beruang-madu",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Tanda apa yang tampak di dada Beruang Madu?",
        "options": [
          "Bulan sabit kuning",
          "Belang biru laut",
          "Sisik emas berkilau",
          "Cangkang kotak"
        ],
        "answer": "Bulan sabit kuning",
        "hint": "Beruang madu adalah spesies beruang terkecil di dunia dan pandai memanjat pohon.",
        "requires": []
      },
      {
        "id": "m-beruang-madu-3",
        "animalId": "beruang-madu",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Alat tubuh apa yang membantu Beruang Madu menjilat madu di lubang pohon?",
        "options": [
          "Lidah yang panjang",
          "Paruh yang bengkok",
          "Sirip yang lebar",
          "Ekor yang berduri"
        ],
        "answer": "Lidah yang panjang",
        "hint": "Beruang madu adalah spesies beruang terkecil di dunia dan pandai memanjat pohon.",
        "requires": []
      }
    ]
  },
  {
    "id": "macan-kumbang",
    "regionId": "hutan-tropis-asia",
    "name": "Macan Kumbang",
    "group": "Mamalia",
    "status": "published",
    "tagline": "Pemanjat lincah berbulu hitam di dahan pohon",
    "color": "#22252a",
    "silhouette": "mammal",
    "cardImageUrl": "/assets/cards/macan-kumbang.webp",
    "modelUrl": "/assets/hutan-tropis-asia/macan-kumbang.glb",
    "targetSize": 4.8,
    "colonyCount": 1,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-macan-kumbang-1",
        "title": "Jubah Malam",
        "text": "Aku Macan Kumbang! Buluku hitam pekat, tapi di bawah sinar matahari bintik tutulku masih terlihat samar."
      },
      {
        "id": "s-macan-kumbang-2",
        "title": "Tidur di Atas Dahan",
        "text": "Aku sangat lincah memanjat dan sering beristirahat santai di atas dahan pohon tinggi."
      },
      {
        "id": "s-macan-kumbang-3",
        "title": "Langkah Senyap",
        "text": "Dengan bantalan kaki yang empuk, aku melangkah tanpa suara di lantai hutan saat malam."
      }
    ],
    "facts": [
      {
        "id": "f-macan-kumbang-1",
        "animalId": "macan-kumbang",
        "text": "Macan kumbang adalah varian warna hitam melanistik dari macan tutul.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Black_panther",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-macan-kumbang-2",
        "animalId": "macan-kumbang",
        "text": "Macan tutul Jawa dapat memanjat pohon sambil membawa mangsa agar aman dari pemangsa lain.",
        "sourceUrl": "https://animaldiversity.org/accounts/Panthera_pardus/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-macan-kumbang-1",
        "animalId": "macan-kumbang",
        "type": "cari-kamuflase",
        "skill": "observing",
        "level": 1,
        "prompt": "Ayo temukan Macan Kumbang yang sedang bersembunyi!",
        "options": [
          "Tikus & Kancil Hutan",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Tikus & Kancil Hutan",
        "hint": "Periksa semak, dedaunan, atau pohon selama 3 ronde sampai ketemu.",
        "requires": []
      },
      {
        "id": "m-macan-kumbang-2",
        "animalId": "macan-kumbang",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Di mana Macan Kumbang sering beristirahat agar aman?",
        "options": [
          "Di atas dahan pohon",
          "Di dasar sungai dalam",
          "Di dalam sarang lebah",
          "Di antara terumbu karang"
        ],
        "answer": "Di atas dahan pohon",
        "hint": "Macan kumbang adalah varian warna hitam melanistik dari macan tutul.",
        "requires": []
      },
      {
        "id": "m-macan-kumbang-3",
        "animalId": "macan-kumbang",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Apa warna bulu khas Macan Kumbang?",
        "options": [
          "Hitam gelap bertutul samar",
          "Putih salju polos",
          "Oranye neon terang",
          "Hijau daun lumut"
        ],
        "answer": "Hitam gelap bertutul samar",
        "hint": "Macan kumbang adalah varian warna hitam melanistik dari macan tutul.",
        "requires": []
      }
    ]
  },
  {
    "id": "rusa-timor",
    "regionId": "hutan-tropis-asia",
    "name": "Rusa Timor",
    "group": "Mamalia",
    "status": "published",
    "tagline": "Pelari anggun bertanduk cabang di padang rumput hutan",
    "color": "#9e7348",
    "silhouette": "mammal",
    "cardImageUrl": "/assets/cards/rusa-timor.webp",
    "modelUrl": "/assets/hutan-tropis-asia/rusa-timor.glb",
    "targetSize": 2.3,
    "colonyCount": 2,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-rusa-timor-1",
        "title": "Tanduk Bercabang",
        "text": "Aku Rusa Timor! Pejantan sepertiku memiliki tanduk bercabang indah yang tumbuh setiap tahun."
      },
      {
        "id": "s-rusa-timor-2",
        "title": "Makan Rumput Pagi",
        "text": "Pagi dan sore hari aku merumput di tepi hutan bersama kawanan yang selalu waspada."
      },
      {
        "id": "s-rusa-timor-3",
        "title": "Pelari Cepat",
        "text": "Begitu mendengar suara bahaya, kami segera melompat dan berlari kencang masuk ke semak."
      }
    ],
    "facts": [
      {
        "id": "f-rusa-timor-1",
        "animalId": "rusa-timor",
        "text": "Rusa Timor adalah rusa asli Indonesia yang hidup berkelompok di sabana dan tepi hutan.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Javan_rusa",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-rusa-timor-2",
        "animalId": "rusa-timor",
        "text": "Makanan utama rusa Timor adalah rumput segar, dedaunan, dan semak muda.",
        "sourceUrl": "https://animaldiversity.org/accounts/Rusa_timorensis/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-rusa-timor-1",
        "animalId": "rusa-timor",
        "type": "ikuti-jejak",
        "skill": "observing",
        "level": 1,
        "prompt": "Bantu Rusa Timor memilih jalur aman!",
        "options": [
          "Rumput & Daun Segar",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Rumput & Daun Segar",
        "hint": "Pilih jalur yang tenang dan hindari rintangan hutan selama 3 langkah.",
        "requires": []
      },
      {
        "id": "m-rusa-timor-2",
        "animalId": "rusa-timor",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Apa hiasan khas di kepala Rusa Timor jantan?",
        "options": [
          "Tanduk bercabang",
          "Sayap berbulu",
          "Belalai panjang",
          "Cangkang keras"
        ],
        "answer": "Tanduk bercabang",
        "hint": "Rusa Timor adalah rusa asli Indonesia yang hidup berkelompok di sabana dan tepi hutan.",
        "requires": []
      },
      {
        "id": "m-rusa-timor-3",
        "animalId": "rusa-timor",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Bagaimana cara Rusa Timor menghindari pemangsa?",
        "options": [
          "Berlari cepat bersama kelompok",
          "Menyelam ke laut dalam",
          "Mengeluarkan tinta hitam",
          "Terbang ke puncak awan"
        ],
        "answer": "Berlari cepat bersama kelompok",
        "hint": "Rusa Timor adalah rusa asli Indonesia yang hidup berkelompok di sabana dan tepi hutan.",
        "requires": []
      }
    ]
  },
  {
    "id": "babi-hutan",
    "regionId": "hutan-tropis-asia",
    "name": "Babi Hutan",
    "group": "Mamalia",
    "status": "published",
    "tagline": "Penggali tanah tangguh pencari umbi dan akar",
    "color": "#6b5040",
    "silhouette": "mammal",
    "cardImageUrl": "/assets/cards/babi-hutan.webp",
    "modelUrl": "/assets/hutan-tropis-asia/babi-hutan.glb",
    "targetSize": 1.65,
    "colonyCount": 2,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-babi-hutan-1",
        "title": "Moncong Pencium Hebat",
        "text": "Aku Babi Hutan! Hidungku yang kuat bisa mencium bau umbi dan akar lezat di dalam tanah."
      },
      {
        "id": "s-babi-hutan-2",
        "title": "Pembajak Tanah Alami",
        "text": "Saat aku mengaduk tanah mencari cacing dan buah jatuh, tanah hutan jadi gembur dan subur."
      },
      {
        "id": "s-babi-hutan-3",
        "title": "Taring Melengkung",
        "text": "Aku punya taring kecil melengkung untuk melindungi diri dan keluargaku di lantai hutan."
      }
    ],
    "facts": [
      {
        "id": "f-babi-hutan-1",
        "animalId": "babi-hutan",
        "text": "Babi hutan memiliki penciuman sangat tajam untuk mencari akar, umbi, buah, dan cacing di tanah.",
        "sourceUrl": "https://animaldiversity.org/accounts/Sus_scrofa/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-babi-hutan-2",
        "animalId": "babi-hutan",
        "text": "Aktivitas babi hutan menggemburkan tanah membantu tunas tumbuhan hutan tumbuh.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Wild_boar",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-babi-hutan-1",
        "animalId": "babi-hutan",
        "type": "ikuti-jejak",
        "skill": "observing",
        "level": 1,
        "prompt": "Bantu Babi Hutan memilih jalur aman!",
        "options": [
          "Akar & Buah Hutan",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Akar & Buah Hutan",
        "hint": "Pilih jalur yang tenang dan hindari rintangan hutan selama 3 langkah.",
        "requires": []
      },
      {
        "id": "m-babi-hutan-2",
        "animalId": "babi-hutan",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Bagian tubuh apa yang dipakai Babi Hutan mengendus makanan di tanah?",
        "options": [
          "Moncong hidung yang kuat",
          "Sayap tipis di punggung",
          "Sirip ekor bercabang",
          "Tanduk di dahi"
        ],
        "answer": "Moncong hidung yang kuat",
        "hint": "Babi hutan memiliki penciuman sangat tajam untuk mencari akar, umbi, buah, dan cacing di tanah.",
        "requires": []
      },
      {
        "id": "m-babi-hutan-3",
        "animalId": "babi-hutan",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Apa manfaat kebiasaan Babi Hutan mengaduk tanah?",
        "options": [
          "Menggemburkan tanah hutan",
          "Mengeringkan air sungai",
          "Memadamkan matahari",
          "Menghancurkan batu karang"
        ],
        "answer": "Menggemburkan tanah hutan",
        "hint": "Babi hutan memiliki penciuman sangat tajam untuk mencari akar, umbi, buah, dan cacing di tanah.",
        "requires": []
      }
    ]
  },
  {
    "id": "kera-hutan",
    "regionId": "hutan-tropis-asia",
    "name": "Monyet Ekor Panjang",
    "group": "Mamalia",
    "status": "published",
    "tagline": "Penjelajah lincah penyeimbang dahan di kanopi hutan",
    "color": "#8f7a62",
    "silhouette": "mammal",
    "cardImageUrl": "/assets/cards/kera-hutan.webp",
    "modelUrl": "/assets/hutan-tropis-asia/kera-hutan.glb",
    "targetSize": 1.35,
    "colonyCount": 2,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-kera-hutan-1",
        "title": "Ekor Penjaga Keseimbangan",
        "text": "Aku Monyet Ekor Panjang! Ekorku lebih panjang dari tubuhku untuk menjaga keseimbangan saat melompat."
      },
      {
        "id": "s-kera-hutan-2",
        "title": "Kantong Pipi Penuh Buah",
        "text": "Aku punya kantong pipi khusus untuk menyimpan buah-buahan sebelum mengunyahnya di atas dahan aman."
      },
      {
        "id": "s-kera-hutan-3",
        "title": "Hidup Rukun Berkelompok",
        "text": "Kami saling membersihkan bulu dan berbagi suara peringatan saat ada elang melintas di atas."
      }
    ],
    "facts": [
      {
        "id": "f-kera-hutan-1",
        "animalId": "kera-hutan",
        "text": "Monyet ekor panjang memakan buah, daun muda, biji, serta serangga kecil dan kepiting di tepi sungai.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Crab-eating_macaque",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-kera-hutan-2",
        "animalId": "kera-hutan",
        "text": "Kantong pipi memungkinkan monyet menyimpan makanan sementara saat berpindah dahan.",
        "sourceUrl": "https://animaldiversity.org/accounts/Macaca_fascicularis/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-kera-hutan-1",
        "animalId": "kera-hutan",
        "type": "ikuti-jejak",
        "skill": "observing",
        "level": 1,
        "prompt": "Bantu Monyet Ekor Panjang memilih jalur aman!",
        "options": [
          "Buah & Biji Hutan",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Buah & Biji Hutan",
        "hint": "Pilih jalur yang tenang dan hindari rintangan hutan selama 3 langkah.",
        "requires": []
      },
      {
        "id": "m-kera-hutan-2",
        "animalId": "kera-hutan",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Untuk apa ekor panjang milik Monyet Ekor Panjang?",
        "options": [
          "Menjaga keseimbangan saat melompat",
          "Menyengat mangsa di air",
          "Menggali terowongan batu",
          "Memancarkan cahaya biru"
        ],
        "answer": "Menjaga keseimbangan saat melompat",
        "hint": "Monyet ekor panjang memakan buah, daun muda, biji, serta serangga kecil dan kepiting di tepi sungai.",
        "requires": []
      },
      {
        "id": "m-kera-hutan-3",
        "animalId": "kera-hutan",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Di mana monyet ini menyimpan buah sementara sebelum makan?",
        "options": [
          "Di dalam kantong pipi",
          "Di bawah cangkang keras",
          "Di dalam paruh panjang",
          "Di sela sirip dada"
        ],
        "answer": "Di dalam kantong pipi",
        "hint": "Monyet ekor panjang memakan buah, daun muda, biji, serta serangga kecil dan kepiting di tepi sungai.",
        "requires": []
      }
    ]
  },
  {
    "id": "komodo",
    "regionId": "hutan-tropis-asia",
    "name": "Komodo",
    "group": "Reptil",
    "status": "published",
    "tagline": "Kadal raksasa purba kebanggaan nusantara",
    "color": "#7c705c",
    "silhouette": "reptile",
    "cardImageUrl": "/assets/cards/komodo.webp",
    "modelUrl": "/assets/hutan-tropis-asia/komodo.glb",
    "targetSize": 2.8,
    "colonyCount": 1,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-komodo-1",
        "title": "Kadal Terbesar Dunia",
        "text": "Aku Komodo, kadal terbesar di Bumi yang berjalan gagah di pulau-pulau kering Indonesia timur."
      },
      {
        "id": "s-komodo-2",
        "title": "Lidah Pencium Jejak",
        "text": "Aku menjulurkan lidah kuning bercabangku untuk mencium bau mangsa dari jarak berkilo-kilometer."
      },
      {
        "id": "s-komodo-3",
        "title": "Kulit Bersisik Keras",
        "text": "Di bawah sisikku ada tulang kecil seperti baju zirah yang melindungiku saat berjemur."
      }
    ],
    "facts": [
      {
        "id": "f-komodo-1",
        "animalId": "komodo",
        "text": "Komodo adalah kadal hidup terbesar di dunia dengan panjang bisa mencapai sekitar tiga meter.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Komodo_dragon",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-komodo-2",
        "animalId": "komodo",
        "text": "Komodo mengandalkan lidah bercabang dan indra penciuman tajam untuk melacak mangsa.",
        "sourceUrl": "https://animaldiversity.org/accounts/Varanus_komodoensis/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-komodo-1",
        "animalId": "komodo",
        "type": "cari-kamuflase",
        "skill": "observing",
        "level": 1,
        "prompt": "Ayo temukan Komodo yang sedang bersembunyi!",
        "options": [
          "Daging & Rusa",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Daging & Rusa",
        "hint": "Periksa semak, dedaunan, atau pohon selama 3 ronde sampai ketemu.",
        "requires": []
      },
      {
        "id": "m-komodo-2",
        "animalId": "komodo",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Bagaimana cara Komodo mencium bau mangsa dari jauh?",
        "options": [
          "Menjulurkan lidah bercabang",
          "Mengibaskan sayap lebar",
          "Menggelindingkan tubuh",
          "Menyalakan lampu kepala"
        ],
        "answer": "Menjulurkan lidah bercabang",
        "hint": "Komodo adalah kadal hidup terbesar di dunia dengan panjang bisa mencapai sekitar tiga meter.",
        "requires": []
      },
      {
        "id": "m-komodo-3",
        "animalId": "komodo",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Termasuk kelompok hewan apakah Komodo?",
        "options": [
          "Reptil kadal terbesar",
          "Ikan karang kecil",
          "Burung pemakan nektar",
          "Serangga bersayap"
        ],
        "answer": "Reptil kadal terbesar",
        "hint": "Komodo adalah kadal hidup terbesar di dunia dengan panjang bisa mencapai sekitar tiga meter.",
        "requires": []
      }
    ]
  },
  {
    "id": "elang-jawa",
    "regionId": "hutan-tropis-asia",
    "name": "Elang Jawa",
    "group": "Burung",
    "status": "published",
    "tagline": "Pemangsa gagah berjambul di langit pegunungan Jawa",
    "color": "#8f5b34",
    "silhouette": "bird",
    "cardImageUrl": "/assets/cards/elang-jawa.webp",
    "modelUrl": "/assets/hutan-tropis-asia/elang-jawa.glb",
    "targetSize": 1.9,
    "colonyCount": 1,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-elang-jawa-1",
        "title": "Jambul Mahkota",
        "text": "Aku Elang Jawa! Di kepalaku tumbuh jambul bulu tegak yang membuatku tampak gagah."
      },
      {
        "id": "s-elang-jawa-2",
        "title": "Mata Tajam di Awan",
        "text": "Dari atas puncak pohon dan langit hutan, mataku bisa melihat gerak tikus atau kadal jauh di bawah."
      },
      {
        "id": "s-elang-jawa-3",
        "title": "Inspirasi Garuda",
        "text": "Banyak orang menyamakan penampilanku yang gagah dengan burung Garuda lambang Indonesia."
      }
    ],
    "facts": [
      {
        "id": "f-elang-jawa-1",
        "animalId": "elang-jawa",
        "text": "Elang Jawa adalah burung pemangsa endemik Pulau Jawa yang memiliki jambul khas di kepala.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Javan_hawk-eagle",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-elang-jawa-2",
        "animalId": "elang-jawa",
        "text": "Elang Jawa berburu mamalia kecil, kadal, dan burung lain dari puncak kanopi hutan.",
        "sourceUrl": "https://animaldiversity.org/accounts/Nisaetus_bartelsi/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-elang-jawa-1",
        "animalId": "elang-jawa",
        "type": "tangkap-pakan",
        "skill": "observing",
        "level": 1,
        "prompt": "Terbang bersama Elang Jawa menangkap mangsa di kanopi!",
        "options": [
          "Tikus & Kadal Hutan",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Tikus & Kadal Hutan",
        "hint": "Ketuk 3 gelembung tikus & kadal hutan, hindari sampah.",
        "requires": []
      },
      {
        "id": "m-elang-jawa-2",
        "animalId": "elang-jawa",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Ciri khas apa yang terlihat di kepala Elang Jawa?",
        "options": [
          "Jambul bulu tegak",
          "Cula tunggal",
          "Tanduk bercabang",
          "Antenna panjang"
        ],
        "answer": "Jambul bulu tegak",
        "hint": "Elang Jawa adalah burung pemangsa endemik Pulau Jawa yang memiliki jambul khas di kepala.",
        "requires": []
      },
      {
        "id": "m-elang-jawa-3",
        "animalId": "elang-jawa",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Dari mana Elang Jawa mengintai mangsanya?",
        "options": [
          "Dari puncak pohon dan udara",
          "Dari dasar kolam lumpur",
          "Dari terumbu karang laut",
          "Dari dalam liang tanah"
        ],
        "answer": "Dari puncak pohon dan udara",
        "hint": "Elang Jawa adalah burung pemangsa endemik Pulau Jawa yang memiliki jambul khas di kepala.",
        "requires": []
      }
    ]
  },
  {
    "id": "burung-tukan",
    "regionId": "hutan-tropis-asia",
    "name": "Burung Tukan",
    "group": "Burung",
    "status": "published",
    "tagline": "Pemilik paruh besar berwarna cerah di kanopi tropis",
    "color": "#f29d24",
    "silhouette": "bird",
    "cardImageUrl": "/assets/cards/burung-tukan.webp",
    "modelUrl": "/assets/hutan-tropis-asia/burung-tukan.glb",
    "targetSize": 1.05,
    "colonyCount": 2,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-burung-tukan-1",
        "title": "Paruh Besar Tapi Ringan",
        "text": "Aku Burung Tukan! Paruh besarku terlihat berat, padahal bagian dalamnya berongga seperti spons yang ringan."
      },
      {
        "id": "s-burung-tukan-2",
        "title": "Jangkau Buah Ujung Ranting",
        "text": "Dengan paruh panjangku, aku mudah memetik buah manis di ujung ranting tanpa membuat dahan patah."
      },
      {
        "id": "s-burung-tukan-3",
        "title": "Tidur di Lubang Pohon",
        "text": "Saat malam tiba, aku menyelipkan paruh di bawah sayap dan tidur hangat di lubang batang pohon."
      }
    ],
    "facts": [
      {
        "id": "f-burung-tukan-1",
        "animalId": "burung-tukan",
        "text": "Paruh tukan terbuat dari keratin berongga sehingga sangat ringan meski berukuran besar.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Toco_toucan",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-burung-tukan-2",
        "animalId": "burung-tukan",
        "text": "Tukan memakan buah-buahan tropis serta sesekali serangga dan kadal kecil.",
        "sourceUrl": "https://animaldiversity.org/accounts/Ramphastos_toco/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-burung-tukan-1",
        "animalId": "burung-tukan",
        "type": "tangkap-pakan",
        "skill": "observing",
        "level": 1,
        "prompt": "Petik buah beri dan buah hutan segar untuk Burung Tukan!",
        "options": [
          "Buah Hutan Segar",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Buah Hutan Segar",
        "hint": "Ketuk 3 gelembung buah hutan segar, hindari sampah.",
        "requires": []
      },
      {
        "id": "m-burung-tukan-2",
        "animalId": "burung-tukan",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Mengapa paruh Burung Tukan yang besar tetap terasa ringan?",
        "options": [
          "Bagian dalamnya berongga ringan",
          "Terbuat dari batu besi",
          "Diisi air sungai penuh",
          "Dipompa oleh insang"
        ],
        "answer": "Bagian dalamnya berongga ringan",
        "hint": "Paruh tukan terbuat dari keratin berongga sehingga sangat ringan meski berukuran besar.",
        "requires": []
      },
      {
        "id": "m-burung-tukan-3",
        "animalId": "burung-tukan",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Apa makanan utama Burung Tukan di kanopi hutan?",
        "options": [
          "Buah-buahan tropis",
          "Plankton laut dalam",
          "Rumput padang pasir",
          "Batu karang keras"
        ],
        "answer": "Buah-buahan tropis",
        "hint": "Paruh tukan terbuat dari keratin berongga sehingga sangat ringan meski berukuran besar.",
        "requires": []
      }
    ]
  },
  {
    "id": "burung-nuri",
    "regionId": "hutan-tropis-asia",
    "name": "Burung Nuri",
    "group": "Burung",
    "status": "published",
    "tagline": "Peniru suara cerdas berbulu merah cerah",
    "color": "#d93b2b",
    "silhouette": "bird",
    "cardImageUrl": "/assets/cards/burung-nuri.webp",
    "modelUrl": "/assets/hutan-tropis-asia/burung-nuri.glb",
    "targetSize": 0.95,
    "colonyCount": 2,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-burung-nuri-1",
        "title": "Bulu Merah Meriah",
        "text": "Aku Burung Nuri Ternate dengan bulu merah cerah dan sayap hijau yang berkilau di sinar matahari."
      },
      {
        "id": "s-burung-nuri-2",
        "title": "Lidah Berujung Sikat",
        "text": "Ujung lidahku berbentuk seperti sikat halus untuk menyerap nektar bunga dan sari buah manis."
      },
      {
        "id": "s-burung-nuri-3",
        "title": "Suara Ramai Pagi Hari",
        "text": "Setiap pagi kami berkicau riang bersama kawanan di puncak pohon tinggi hutan Maluku."
      }
    ],
    "facts": [
      {
        "id": "f-burung-nuri-1",
        "animalId": "burung-nuri",
        "text": "Nuri kasturi adalah burung endemik kepulauan Maluku yang berbulu merah terang.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Chattering_lory",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-burung-nuri-2",
        "animalId": "burung-nuri",
        "text": "Nuri memiliki lidah berujung sikat untuk mengambil nektar, serbuk sari, dan buah lunak.",
        "sourceUrl": "https://animaldiversity.org/accounts/Lorius_garrulus/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-burung-nuri-1",
        "animalId": "burung-nuri",
        "type": "tangkap-pakan",
        "skill": "observing",
        "level": 1,
        "prompt": "Kumpulkan nektar bunga dan buah manis untuk Burung Nuri!",
        "options": [
          "Nektar & Buah Manis",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Nektar & Buah Manis",
        "hint": "Ketuk 3 gelembung nektar & buah manis, hindari sampah.",
        "requires": []
      },
      {
        "id": "m-burung-nuri-2",
        "animalId": "burung-nuri",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Apa keistimewaan lidah Burung Nuri?",
        "options": [
          "Berujung sikat penyerap nektar",
          "Bercabang seperti ular",
          "Keras seperti cangkang",
          "Menyengat seperti lebah"
        ],
        "answer": "Berujung sikat penyerap nektar",
        "hint": "Nuri kasturi adalah burung endemik kepulauan Maluku yang berbulu merah terang.",
        "requires": []
      },
      {
        "id": "m-burung-nuri-3",
        "animalId": "burung-nuri",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Apa warna dominan bulu Burung Nuri Ternate?",
        "options": [
          "Merah cerah dan hijau",
          "Hitam polos seluruhnya",
          "Abu-abu seperti batu",
          "Putih transparan"
        ],
        "answer": "Merah cerah dan hijau",
        "hint": "Nuri kasturi adalah burung endemik kepulauan Maluku yang berbulu merah terang.",
        "requires": []
      }
    ]
  },
  {
    "id": "burung-hantu-hutan",
    "regionId": "hutan-tropis-asia",
    "name": "Burung Hantu Hutan",
    "group": "Burung",
    "status": "published",
    "tagline": "Penerbang senyap bermata besar penjaga malam",
    "color": "#c9b38c",
    "silhouette": "bird",
    "cardImageUrl": "/assets/cards/burung-hantu-hutan.webp",
    "modelUrl": "/assets/hutan-tropis-asia/burung-hantu-hutan.glb",
    "targetSize": 1.15,
    "colonyCount": 2,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-burung-hantu-hutan-1",
        "title": "Terbang Tanpa Suara",
        "text": "Aku Burung Hantu! Tepi bulu sayapku sangat lembut sehingga terbangku tidak berisik di malam hari."
      },
      {
        "id": "s-burung-hantu-hutan-2",
        "title": "Kepala Bisa Menoleh Jauh",
        "text": "Mataku besar menghadap ke depan, dan leherku lentur menoleh hampir memutar ke belakang."
      },
      {
        "id": "s-burung-hantu-hutan-3",
        "title": "Pendengar Ulung",
        "text": "Wajahku berbentuk piringan yang menangkap bunyi langkah tikus kecil di balik dedaunan."
      }
    ],
    "facts": [
      {
        "id": "f-burung-hantu-hutan-1",
        "animalId": "burung-hantu-hutan",
        "text": "Bulu sayap burung hantu memiliki tepi bergerigi halus yang meredam suara kepakan udara.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Barn_owl",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-burung-hantu-hutan-2",
        "animalId": "burung-hantu-hutan",
        "text": "Burung hantu aktif berburu tikus dan serangga besar pada malam hari dengan pendengaran sangat tajam.",
        "sourceUrl": "https://animaldiversity.org/accounts/Tyto_alba/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-burung-hantu-hutan-1",
        "animalId": "burung-hantu-hutan",
        "type": "cari-kamuflase",
        "skill": "observing",
        "level": 1,
        "prompt": "Ayo temukan Burung Hantu Hutan yang sedang bersembunyi!",
        "options": [
          "Tikus & Serangga Malam",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Tikus & Serangga Malam",
        "hint": "Periksa semak, dedaunan, atau pohon selama 3 ronde sampai ketemu.",
        "requires": []
      },
      {
        "id": "m-burung-hantu-hutan-2",
        "animalId": "burung-hantu-hutan",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Mengapa kepakan sayap Burung Hantu nyaris tidak terdengar?",
        "options": [
          "Bulu sayap lembut peredam suara",
          "Memiliki baling-baling udara",
          "Berenang di bawah air",
          "Berjalan di atas lumpur"
        ],
        "answer": "Bulu sayap lembut peredam suara",
        "hint": "Bulu sayap burung hantu memiliki tepi bergerigi halus yang meredam suara kepakan udara.",
        "requires": []
      },
      {
        "id": "m-burung-hantu-hutan-3",
        "animalId": "burung-hantu-hutan",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Kapan Burung Hantu Hutan paling aktif mencari makan?",
        "options": [
          "Pada malam hari",
          "Saat tengah hari panas",
          "Di dasar laut biru",
          "Di tengah badai salju"
        ],
        "answer": "Pada malam hari",
        "hint": "Bulu sayap burung hantu memiliki tepi bergerigi halus yang meredam suara kepakan udara.",
        "requires": []
      }
    ]
  },
  {
    "id": "burung-kolibri",
    "regionId": "hutan-tropis-asia",
    "name": "Burung Kolibri",
    "group": "Burung",
    "status": "published",
    "tagline": "Penerbang mungil yang bisa melayang di depan bunga",
    "color": "#22a67a",
    "silhouette": "bird",
    "cardImageUrl": "/assets/cards/burung-kolibri.webp",
    "modelUrl": "/assets/hutan-tropis-asia/burung-kolibri.glb",
    "targetSize": 0.65,
    "colonyCount": 3,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-burung-kolibri-1",
        "title": "Kepakan Super Cepat",
        "text": "Aku Burung Kolibri! Sayapku mengepak puluhan kali setiap detik hingga terdengar bunyi dengung halus."
      },
      {
        "id": "s-burung-kolibri-2",
        "title": "Bisa Terbang Mundur",
        "text": "Aku bisa melayang diam di depan kelopak bunga, bahkan terbang mundur setelah mengisap nektar."
      },
      {
        "id": "s-burung-kolibri-3",
        "title": "Sahabat Bunga Hutan",
        "text": "Saat aku minum nektar manis, serbuk sari menempel di paruhku dan membantu bunga berbuah."
      }
    ],
    "facts": [
      {
        "id": "f-burung-kolibri-1",
        "animalId": "burung-kolibri",
        "text": "Kolibri adalah satu-satunya kelompok burung yang mampu terbang melayang diam dan mundur secara berkelanjutan.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Hummingbird",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-burung-kolibri-2",
        "animalId": "burung-kolibri",
        "text": "Kolibri meminum nektar bunga kaya gula dan memakan serangga mungil untuk energi terbang.",
        "sourceUrl": "https://animaldiversity.org/accounts/Trochilidae/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-burung-kolibri-1",
        "animalId": "burung-kolibri",
        "type": "tangkap-pakan",
        "skill": "observing",
        "level": 1,
        "prompt": "Kumpulkan nektar bunga hutan yang manis untuk Kolibri!",
        "options": [
          "Nektar Bunga",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Nektar Bunga",
        "hint": "Ketuk 3 gelembung nektar bunga, hindari sampah.",
        "requires": []
      },
      {
        "id": "m-burung-kolibri-2",
        "animalId": "burung-kolibri",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Kemampuan terbang unik apa yang dimiliki Burung Kolibri?",
        "options": [
          "Melayang diam dan terbang mundur",
          "Menyelam ke dasar palung laut",
          "Menggali lubang dengan tanduk",
          "Berlari lebih cepat dari rusa"
        ],
        "answer": "Melayang diam dan terbang mundur",
        "hint": "Kolibri adalah satu-satunya kelompok burung yang mampu terbang melayang diam dan mundur secara berkelanjutan.",
        "requires": []
      },
      {
        "id": "m-burung-kolibri-3",
        "animalId": "burung-kolibri",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Apa makanan pemberi energi bagi kepakan sayap Kolibri?",
        "options": [
          "Nektar bunga dan serangga kecil",
          "Daging rusa dan babi",
          "Rumput laut dan karang",
          "Kulit kayu tebal"
        ],
        "answer": "Nektar bunga dan serangga kecil",
        "hint": "Kolibri adalah satu-satunya kelompok burung yang mampu terbang melayang diam dan mundur secara berkelanjutan.",
        "requires": []
      }
    ]
  },
  {
    "id": "merpati-hutan",
    "regionId": "hutan-tropis-asia",
    "name": "Merpati Zamrud",
    "group": "Burung",
    "status": "published",
    "tagline": "Merpati bersayap hijau zamrud pencari biji di lantai hutan",
    "color": "#3f8f54",
    "silhouette": "bird",
    "cardImageUrl": "/assets/cards/merpati-hutan.webp",
    "modelUrl": "/assets/hutan-tropis-asia/merpati-hutan.glb",
    "targetSize": 0.85,
    "colonyCount": 2,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-merpati-hutan-1",
        "title": "Sayap Hijau Zamrud",
        "text": "Aku Merpati Zamrud! Bulu sayapku berkilau hijau permata di antara cahaya matahari hutan."
      },
      {
        "id": "s-merpati-hutan-2",
        "title": "Pemakan Biji dan Buah Jatuh",
        "text": "Aku berjalan pelan di lantai hutan yang teduh sambil mematuk biji-bijian dan buah beri yang jatuh."
      },
      {
        "id": "s-merpati-hutan-3",
        "title": "Terbang Rendah Gesit",
        "text": "Jika ada yang mendekat, aku cepat terbang rendah menyelinap di antara batang pohon."
      }
    ],
    "facts": [
      {
        "id": "f-merpati-hutan-1",
        "animalId": "merpati-hutan",
        "text": "Merpati zamrud dikenal dari bulu sayapnya yang hijau berkilau dan sering mencari makan di lantai hutan.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Common_emerald_dove",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-merpati-hutan-2",
        "animalId": "merpati-hutan",
        "text": "Makanan merpati zamrud berupa biji-bijian dan buah jatuh dari pohon hutan tropis.",
        "sourceUrl": "https://animaldiversity.org/accounts/Chalcophaps_indica/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-merpati-hutan-1",
        "animalId": "merpati-hutan",
        "type": "ikuti-jejak",
        "skill": "observing",
        "level": 1,
        "prompt": "Bantu Merpati Zamrud memilih jalur aman!",
        "options": [
          "Biji & Buah Jatuh",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Biji & Buah Jatuh",
        "hint": "Pilih jalur yang tenang dan hindari rintangan hutan selama 3 langkah.",
        "requires": []
      },
      {
        "id": "m-merpati-hutan-2",
        "animalId": "merpati-hutan",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Mengapa burung ini dinamai Merpati Zamrud?",
        "options": [
          "Sayapnya berwarna hijau berkilau",
          "Paruhnya sebesar tukan",
          "Hidupnya di dasar sungai",
          "Ekornya panjang seperti ular"
        ],
        "answer": "Sayapnya berwarna hijau berkilau",
        "hint": "Merpati zamrud dikenal dari bulu sayapnya yang hijau berkilau dan sering mencari makan di lantai hutan.",
        "requires": []
      },
      {
        "id": "m-merpati-hutan-3",
        "animalId": "merpati-hutan",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Di mana Merpati Zamrud sering mencari biji-bijian?",
        "options": [
          "Di lantai hutan yang teduh",
          "Di atas terumbu karang",
          "Di puncak gunung es",
          "Di tengah laut lepas"
        ],
        "answer": "Di lantai hutan yang teduh",
        "hint": "Merpati zamrud dikenal dari bulu sayapnya yang hijau berkilau dan sering mencari makan di lantai hutan.",
        "requires": []
      }
    ]
  },
  {
    "id": "ular-sanca",
    "regionId": "hutan-tropis-asia",
    "name": "Ular Sanca Batik",
    "group": "Reptil",
    "status": "published",
    "tagline": "Ular terpanjang dengan pola batik indah penyamar di dedaunan",
    "color": "#8b6d3f",
    "silhouette": "reptile",
    "cardImageUrl": "/assets/cards/ular-sanca.webp",
    "modelUrl": "/assets/hutan-tropis-asia/ular-sanca.glb",
    "targetSize": 2.6,
    "colonyCount": 1,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-ular-sanca-1",
        "title": "Pola Batik Alami",
        "text": "Aku Ular Sanca Batik! Sisikku bermotif berlian cokelat keemasan seperti kain batik di lantai hutan."
      },
      {
        "id": "s-ular-sanca-2",
        "title": "Tidak Berbisa",
        "text": "Aku tidak punya bisa beracun. Aku berburu dengan melilit mangsa secara kuat menggunakan otot tubuhku."
      },
      {
        "id": "s-ular-sanca-3",
        "title": "Pandai Memanjat dan Berenang",
        "text": "Meski tubuhku panjang, aku lincah memanjat dahan pohon dan berenang tenang di sungai hutan."
      }
    ],
    "facts": [
      {
        "id": "f-ular-sanca-1",
        "animalId": "ular-sanca",
        "text": "Sanca batik adalah ular terpanjang di dunia dan tidak berbisa karena melumpuhkan mangsa lewat lilitan.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Reticulated_python",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-ular-sanca-2",
        "animalId": "ular-sanca",
        "text": "Sensor panas di sepanjang bibir sanca membantunya mendeteksi mangsa berdarah hangat di malam hari.",
        "sourceUrl": "https://animaldiversity.org/accounts/Malayopython_reticulatus/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-ular-sanca-1",
        "animalId": "ular-sanca",
        "type": "cari-kamuflase",
        "skill": "observing",
        "level": 1,
        "prompt": "Ayo temukan Ular Sanca Batik yang sedang bersembunyi!",
        "options": [
          "Tikus & Burung Kecil",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Tikus & Burung Kecil",
        "hint": "Periksa semak, dedaunan, atau pohon selama 3 ronde sampai ketemu.",
        "requires": []
      },
      {
        "id": "m-ular-sanca-2",
        "animalId": "ular-sanca",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Bagaimana cara Ular Sanca Batik menangkap mangsa?",
        "options": [
          "Melilit kuat tanpa bisa",
          "Menyemprotkan air dari mulut",
          "Menyengat dengan ekor",
          "Menerkam dari awan"
        ],
        "answer": "Melilit kuat tanpa bisa",
        "hint": "Sanca batik adalah ular terpanjang di dunia dan tidak berbisa karena melumpuhkan mangsa lewat lilitan.",
        "requires": []
      },
      {
        "id": "m-ular-sanca-3",
        "animalId": "ular-sanca",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Apa fungsi pola sisik seperti batik pada tubuh Ular Sanca?",
        "options": [
          "Menyamar di daun dan kayu",
          "Membuatnya bisa terbang",
          "Menghasilkan madu manis",
          "Menarik petir langit"
        ],
        "answer": "Menyamar di daun dan kayu",
        "hint": "Sanca batik adalah ular terpanjang di dunia dan tidak berbisa karena melumpuhkan mangsa lewat lilitan.",
        "requires": []
      }
    ]
  },
  {
    "id": "bunglon-hutan",
    "regionId": "hutan-tropis-asia",
    "name": "Bunglon Hutan",
    "group": "Reptil",
    "status": "published",
    "tagline": "Ahli kamuflase pemilik mata berputar dan lidah kilat",
    "color": "#43a047",
    "silhouette": "reptile",
    "cardImageUrl": "/assets/cards/bunglon-hutan.webp",
    "modelUrl": "/assets/hutan-tropis-asia/bunglon-hutan.glb",
    "targetSize": 0.85,
    "colonyCount": 2,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-bunglon-hutan-1",
        "title": "Jago Ubah Warna",
        "text": "Aku Bunglon! Kulitku bisa berubah warna agar serasi dengan daun hijau atau ranting cokelat."
      },
      {
        "id": "s-bunglon-hutan-2",
        "title": "Dua Mata Mandiri",
        "text": "Kedua mataku bisa menoleh ke arah berbeda secara bersamaan untuk mengawasi serangga dan pemangsa."
      },
      {
        "id": "s-bunglon-hutan-3",
        "title": "Lidah Secepat Kilat",
        "text": "Begitu serangga mendekat, lidah lengketku melesat super cepat untuk menangkapnya."
      }
    ],
    "facts": [
      {
        "id": "f-bunglon-hutan-1",
        "animalId": "bunglon-hutan",
        "text": "Bunglon mengubah warna kulit melalui sel pigmen khusus untuk komunikasi, suhu, dan kamuflase.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Chameleon",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-bunglon-hutan-2",
        "animalId": "bunglon-hutan",
        "text": "Lidah bunglon yang lengket bisa meluncur jauh melebihi panjang tubuhnya dalam sekejap.",
        "sourceUrl": "https://animaldiversity.org/accounts/Chamaeleonidae/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-bunglon-hutan-1",
        "animalId": "bunglon-hutan",
        "type": "cari-kamuflase",
        "skill": "observing",
        "level": 1,
        "prompt": "Ayo temukan Bunglon Hutan yang sedang bersembunyi!",
        "options": [
          "Belalang & Serangga",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Belalang & Serangga",
        "hint": "Periksa semak, dedaunan, atau pohon selama 3 ronde sampai ketemu.",
        "requires": []
      },
      {
        "id": "m-bunglon-hutan-2",
        "animalId": "bunglon-hutan",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Apa keahlian paling terkenal dari Bunglon?",
        "options": [
          "Mengubah warna kulit",
          "Berenang di laut dalam",
          "Mengangkat pohon besar",
          "Menggali gua batu"
        ],
        "answer": "Mengubah warna kulit",
        "hint": "Bunglon mengubah warna kulit melalui sel pigmen khusus untuk komunikasi, suhu, dan kamuflase.",
        "requires": []
      },
      {
        "id": "m-bunglon-hutan-3",
        "animalId": "bunglon-hutan",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Bagaimana Bunglon menangkap serangga dari jarak jauh?",
        "options": [
          "Menembakkan lidah panjang lengket",
          "Melempar duri tajam",
          "Menjaring dengan sirip",
          "Mengejar dengan sayap"
        ],
        "answer": "Menembakkan lidah panjang lengket",
        "hint": "Bunglon mengubah warna kulit melalui sel pigmen khusus untuk komunikasi, suhu, dan kamuflase.",
        "requires": []
      }
    ]
  },
  {
    "id": "kupu-sayap-burung",
    "regionId": "hutan-tropis-asia",
    "name": "Kupu Sayap Burung",
    "group": "Serangga",
    "status": "published",
    "tagline": "Kupu-kupu raksasa berkilau hijau emas khas hutan nusantara",
    "color": "#3bc46c",
    "silhouette": "insect",
    "cardImageUrl": "/assets/cards/kupu-sayap-burung.webp",
    "modelUrl": "/assets/hutan-tropis-asia/kupu-sayap-burung.glb",
    "targetSize": 0.75,
    "colonyCount": 3,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-kupu-sayap-burung-1",
        "title": "Permata Terbang",
        "text": "Aku Kupu Sayap Burung! Sayapku lebar dan berkilau hijau zamrud seperti burung kecil di udara."
      },
      {
        "id": "s-kupu-sayap-burung-2",
        "title": "Belalai Sedotan Bunga",
        "text": "Aku menggulung belalai tipis di mulutku, lalu meluruskannya seperti sedotan untuk minum nektar bunga."
      },
      {
        "id": "s-kupu-sayap-burung-3",
        "title": "Bermula dari Ulat",
        "text": "Sebelum bersayap indah, aku tumbuh dari ulat pemakan daun lalu berubah bentuk di dalam kepompong."
      }
    ],
    "facts": [
      {
        "id": "f-kupu-sayap-burung-1",
        "animalId": "kupu-sayap-burung",
        "text": "Kupu-kupu sayap burung (Ornithoptera) merupakan kupu-kupu besar dilindungi dari kawasan timur Indonesia.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Ornithoptera_priamus",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-kupu-sayap-burung-2",
        "animalId": "kupu-sayap-burung",
        "text": "Kupu-kupu dewasa mengisap nektar bunga dan membantu penyerbukan tanaman hutan.",
        "sourceUrl": "https://animaldiversity.org/accounts/Papilionidae/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-kupu-sayap-burung-1",
        "animalId": "kupu-sayap-burung",
        "type": "tangkap-pakan",
        "skill": "observing",
        "level": 1,
        "prompt": "Terbang ke bunga-bunga cerah untuk mengisap nektar!",
        "options": [
          "Nektar Bunga",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Nektar Bunga",
        "hint": "Ketuk 3 gelembung nektar bunga, hindari sampah.",
        "requires": []
      },
      {
        "id": "m-kupu-sayap-burung-2",
        "animalId": "kupu-sayap-burung",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Apa nama tahap sebelum kupu-kupu keluar bersayap indah?",
        "options": [
          "Kepompong",
          "Sirip ikan",
          "Telur penyu",
          "Cangkang kerang"
        ],
        "answer": "Kepompong",
        "hint": "Kupu-kupu sayap burung (Ornithoptera) merupakan kupu-kupu besar dilindungi dari kawasan timur Indonesia.",
        "requires": []
      },
      {
        "id": "m-kupu-sayap-burung-3",
        "animalId": "kupu-sayap-burung",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Bagaimana cara kupu-kupu membantu bunga di hutan?",
        "options": [
          "Membantu penyerbukan bunga",
          "Memakan akar pohon",
          "Menutupi sinar matahari",
          "Menggali lumpur sungai"
        ],
        "answer": "Membantu penyerbukan bunga",
        "hint": "Kupu-kupu sayap burung (Ornithoptera) merupakan kupu-kupu besar dilindungi dari kawasan timur Indonesia.",
        "requires": []
      }
    ]
  },
  {
    "id": "belalang-sembah",
    "regionId": "hutan-tropis-asia",
    "name": "Belalang Sembah",
    "group": "Serangga",
    "status": "published",
    "tagline": "Pemburu sabar berkaki depan melipat di antara dedaunan",
    "color": "#6ec046",
    "silhouette": "insect",
    "cardImageUrl": "/assets/cards/belalang-sembah.webp",
    "modelUrl": "/assets/hutan-tropis-asia/belalang-sembah.glb",
    "targetSize": 0.75,
    "colonyCount": 2,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-belalang-sembah-1",
        "title": "Mirip Daun Segar",
        "text": "Aku Belalang Sembah! Tubuhku hijau seperti daun dan ranting sehingga sulit dilihat musuh."
      },
      {
        "id": "s-belalang-sembah-2",
        "title": "Tangan Penjepit Cepat",
        "text": "Kaki depanku selalu terlipat rapi, siap menjepit lalat atau serangga lain dalam sekejap mata."
      },
      {
        "id": "s-belalang-sembah-3",
        "title": "Kepala Segitiga Lincah",
        "text": "Aku satu-satunya serangga yang bisa menolehkan kepala segitiga ke kanan dan kiri dengan mudah."
      }
    ],
    "facts": [
      {
        "id": "f-belalang-sembah-1",
        "animalId": "belalang-sembah",
        "text": "Belalang sembah memiliki kaki depan berduri yang terlipat untuk menangkap serangga dengan cepat.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Mantis",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-belalang-sembah-2",
        "animalId": "belalang-sembah",
        "text": "Kamouflase menyerupai daun atau ranting membantu belalang sembah mengintai mangsa tanpa terlihat.",
        "sourceUrl": "https://animaldiversity.org/accounts/Mantidae/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-belalang-sembah-1",
        "animalId": "belalang-sembah",
        "type": "cari-kamuflase",
        "skill": "observing",
        "level": 1,
        "prompt": "Ayo temukan Belalang Sembah yang sedang bersembunyi!",
        "options": [
          "Lalat & Serangga Kecil",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Lalat & Serangga Kecil",
        "hint": "Periksa semak, dedaunan, atau pohon selama 3 ronde sampai ketemu.",
        "requires": []
      },
      {
        "id": "m-belalang-sembah-2",
        "animalId": "belalang-sembah",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Mengapa serangga ini disebut Belalang Sembah?",
        "options": [
          "Kaki depannya selalu terlipat",
          "Bisa bernyanyi di air",
          "Membawa madu di punggung",
          "Memiliki cangkang kerang"
        ],
        "answer": "Kaki depannya selalu terlipat",
        "hint": "Belalang sembah memiliki kaki depan berduri yang terlipat untuk menangkap serangga dengan cepat.",
        "requires": []
      },
      {
        "id": "m-belalang-sembah-3",
        "animalId": "belalang-sembah",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Apa yang ditiru tubuh Belalang Sembah agar tersembunyi?",
        "options": [
          "Bentuk daun dan ranting",
          "Warna batu karang laut",
          "Sisik ikan berkilau",
          "Bulu harimau belang"
        ],
        "answer": "Bentuk daun dan ranting",
        "hint": "Belalang sembah memiliki kaki depan berduri yang terlipat untuk menangkap serangga dengan cepat.",
        "requires": []
      }
    ]
  },
  {
    "id": "lebah-hutan",
    "regionId": "hutan-tropis-asia",
    "name": "Lebah Hutan",
    "group": "Serangga",
    "status": "published",
    "tagline": "Pembuat madu raksasa penjaga bunga-bunga pohon tinggi",
    "color": "#e6a817",
    "silhouette": "insect",
    "cardImageUrl": "/assets/cards/lebah-hutan.webp",
    "modelUrl": "/assets/hutan-tropis-asia/lebah-hutan.glb",
    "targetSize": 0.55,
    "colonyCount": 3,
    "assets": [
      "model",
      "animation"
    ],
    "placeholder": false,
    "story": [
      {
        "id": "s-lebah-hutan-1",
        "title": "Sarang di Pohon Tinggi",
        "text": "Aku Lebah Hutan raksasa! Kami membuat sarang sisir madu besar yang menggantung di dahan pohon tinggi."
      },
      {
        "id": "s-lebah-hutan-2",
        "title": "Tarian Penunjuk Bunga",
        "text": "Setelah menemukan bunga kaya nektar, aku menari di sarang untuk memberi tahu teman ke mana harus terbang."
      },
      {
        "id": "s-lebah-hutan-3",
        "title": "Penyerbuk Utama Rimba",
        "text": "Tanpa bantuan kami memindahkan serbuk sari, banyak pohon buah di hutan tidak bisa berbuah."
      }
    ],
    "facts": [
      {
        "id": "f-lebah-hutan-1",
        "animalId": "lebah-hutan",
        "text": "Lebah madu hutan (Apis dorsata) membangun sarang tunggal besar di cabang pohon tinggi.",
        "sourceUrl": "https://en.wikipedia.org/wiki/Apis_dorsata",
        "checkedAt": "2026-12-26",
        "status": "verified"
      },
      {
        "id": "f-lebah-hutan-2",
        "animalId": "lebah-hutan",
        "text": "Lebah mengumpulkan nektar dan serbuk sari bunga sekaligus menjadi penyerbuk penting bagi ekosistem hutan.",
        "sourceUrl": "https://animaldiversity.org/accounts/Apis/",
        "checkedAt": "2026-12-26",
        "status": "verified"
      }
    ],
    "missions": [
      {
        "id": "m-lebah-hutan-1",
        "animalId": "lebah-hutan",
        "type": "tangkap-pakan",
        "skill": "observing",
        "level": 1,
        "prompt": "Kumpulkan nektar dan serbuk sari bunga untuk Lebah Hutan!",
        "options": [
          "Nektar & Serbuk Sari",
          "Plastik",
          "Botol kaca",
          "Batu"
        ],
        "answer": "Nektar & Serbuk Sari",
        "hint": "Ketuk 3 gelembung nektar & serbuk sari, hindari sampah.",
        "requires": []
      },
      {
        "id": "m-lebah-hutan-2",
        "animalId": "lebah-hutan",
        "type": "beri-makan",
        "skill": "recognizing",
        "level": 1,
        "prompt": "Bagaimana Lebah Hutan memberi tahu lokasi bunga kepada temannya?",
        "options": [
          "Menari di sarang",
          "Menyalakan lampu biru",
          "Berteriak dari dalam air",
          "Mengetuk batu karang"
        ],
        "answer": "Menari di sarang",
        "hint": "Lebah madu hutan (Apis dorsata) membangun sarang tunggal besar di cabang pohon tinggi.",
        "requires": []
      },
      {
        "id": "m-lebah-hutan-3",
        "animalId": "lebah-hutan",
        "type": "kamuflase",
        "skill": "search",
        "level": 2,
        "prompt": "Di mana Lebah Hutan biasanya menggantung sarangnya?",
        "options": [
          "Di dahan pohon tinggi",
          "Di dasar sungai berlumpur",
          "Di dalam cangkang kerang",
          "Di antara karang laut"
        ],
        "answer": "Di dahan pohon tinggi",
        "hint": "Lebah madu hutan (Apis dorsata) membangun sarang tunggal besar di cabang pohon tinggi.",
        "requires": []
      }
    ]
  }
];
