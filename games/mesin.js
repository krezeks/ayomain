"use strict";

/* Portal Game Semua Umur: modul game "Mesin Hebat" (mesin).
   Dimuat oleh index.html lewat games/catalog.js dan mendaftar ke registry shell.
   Orisinil: pengenalan pesawat sederhana dari benda sehari-hari, ditulis sendiri. */

      registerGame({ id: "mesin", name: "Mesin Hebat", icon: "⚙️", art: "#ffe3c2", edu: true,
          desc: "Tuas, katrol, roda, sampai bidang miring: tebak mesin sederhana di balik benda-benda di sekitarmu!",
          cats: ["anak", "keluarga"], age: "5+ tahun", mins: "±3 menit" });

      /* Belajar: Mesin Hebat (pesawat sederhana) */
      BUILDERS.mesin = function () {
        const POOL = [
          { kiko: "Jungkat-jungkit di taman bekerja seperti mesin apa?", visual: bigVisual("🎠", "Naik turun"),
            options: [tOpt("Tuas", true), tOpt("Katrol", false), tOpt("Roda", false)],
            fact: "Betul! Jungkat-jungkit adalah tuas: ditekan satu sisi, sisi lain terangkat.", hint: "Mesin ini punya titik tumpu di tengah." },
          { kiko: "Bendera bisa naik ke puncak tiang karena ada…", visual: bigVisual("🚩", "Upacara pagi"),
            options: [tOpt("Katrol", true), tOpt("Baji", false), tOpt("Sekrup", false)],
            fact: "Betul! Katrol membuat tali mengangkat bendera ke atas.", hint: "Ada roda kecil beralur di puncak tiang." },
          { kiko: "Papan miring untuk menaikkan barang ke mobil adalah…", visual: bigVisual("📦", "Naik pelan-pelan"),
            options: [tOpt("Bidang miring", true), tOpt("Tuas", false), tOpt("Roda", false)],
            fact: "Betul! Bidang miring membuat barang berat terasa lebih ringan didorong.", hint: "Tangga dan jalan berkelok di gunung juga contohnya." },
          { kiko: "Bagian sepeda yang membuat kita bisa melaju tanpa mengangkat sepeda adalah…", visual: bigVisual("🚲", "Keliling kampung"),
            options: [eOpt("🛞", "Roda", true), eOpt("⛓️", "Rantai saja", false), eOpt("🛎️", "Bel", false)],
            fact: "Betul! Roda membuat benda bergerak dengan ringan.", hint: "Bentuknya bundar dan berputar." },
          { kiko: "Benda berulir yang dipakai menyatukan dua kayu adalah…", visual: bigVisual("🪵", "Proyek kayu"),
            options: [eOpt("🔩", "Sekrup", true), eOpt("🧲", "Magnet", false), eOpt("🪢", "Tali", false)],
            fact: "Betul! Sekrup diputar supaya masuk dan mengunci kayu.", hint: "Memasangnya diputar pakai obeng." },
          { kiko: "Kapak untuk membelah kayu bekerja seperti mesin apa?", visual: bigVisual("🪓", "Membelah kayu"),
            options: [tOpt("Baji", true), tOpt("Katrol", false), tOpt("Roda", false)],
            fact: "Betul! Kapak dan pisau berbentuk baji: tipis di ujung, tebal di pangkal.", hint: "Bentuknya seperti irisan segitiga." },
          { kiko: "Gunting memotong kertas dengan cara kerja…", visual: bigVisual("✂️", "Prakarya"),
            options: [tOpt("Tuas", true), tOpt("Bidang miring", false), tOpt("Katrol", false)],
            fact: "Betul! Dua bilah gunting adalah tuas yang bertemu.", hint: "Jungkat-jungkit juga bekerja dengan cara yang sama." },
          { kiko: "Pembuka tutup botol membuat tutup terangkat mudah karena ia adalah…", visual: bigVisual("🍾", "Tutupnya keras"),
            options: [tOpt("Tuas", true), tOpt("Sekrup", false), tOpt("Baji", false)],
            fact: "Betul! Pembuka botol adalah tuas kecil yang kuat.", hint: "Satu ujung menahan, ujung lain mengangkat." },
          { kiko: "Tangga di rumah adalah contoh mesin sederhana bernama…", visual: bigVisual("🪜", "Naik ke lantai dua"),
            options: [tOpt("Bidang miring", true), tOpt("Katrol", false), tOpt("Tuas", false)],
            fact: "Betul! Tangga adalah bidang miring yang dibuat berundak.", hint: "Jalannya miring, bukan lurus ke atas." },
          { kiko: "Timba sumur jaman dulu diangkat dari sumur memakai…", visual: bigVisual("🪣", "Ambil air"),
            options: [tOpt("Katrol", true), tOpt("Roda", false), tOpt("Baji", false)],
            fact: "Betul! Katrol di atas sumur membuat timba berat jadi ringan ditarik.", hint: "Mesin yang sama seperti di tiang bendera." }
        ];
        const questions = shuffle(POOL).slice(0, 8);
        quizFlow({
          id: "mesin", hud: "Soal", questions,
          optsStyle: "grid-template-columns:repeat(3,1fr);max-width:560px",
          emoji: "⚙️", title: "Kamu Paham Mesin Hebat!",
          text: m => "8 soal pesawat sederhana selesai. Salah tebak " + m + " kali, tetap semangat mencoba!",
          mascot: "Mesin sederhana ada di mana-mana, ya!",
          builder: BUILDERS.mesin
        });
      };
