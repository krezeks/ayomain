"use strict";

/* Portal Game Semua Umur: modul game "Jelajah Antariksa" (antariksa).
   Dimuat oleh index.html lewat games/catalog.js dan mendaftar ke registry shell.
   Orisinil: soal tata surya dasar ditulis sendiri untuk ayomain. */

      registerGame({ id: "antariksa", name: "Jelajah Antariksa", icon: "🚀", art: "#cfd8ff", edu: true,
          desc: "Terbang keliling tata surya bareng Kiko: kenali Bumi, Mars, Saturnus, dan kawan-kawannya satu per satu!",
          cats: ["anak", "keluarga"], age: "5+ tahun", mins: "±3 menit" });

      /* Belajar: Jelajah Antariksa */
      BUILDERS.antariksa = function () {
        const POOL = [
          { kiko: "Planet tempat kita tinggal namanya apa?", visual: bigVisual("🌍", "Rumah kita"),
            options: [eOpt("🌍", "Bumi", true), eOpt("🔴", "Mars", false), eOpt("🟠", "Venus", false)],
            fact: "Betul! Kita tinggal di planet Bumi.", hint: "Planet ini berwarna biru karena sebagian besar isinya air." },
          { kiko: "Planet apa yang paling besar di tata surya?", visual: bigVisual("🪐", "Tata Surya"),
            options: [eOpt("🟠", "Jupiter", true), eOpt("🔴", "Mars", false), eOpt("🌍", "Bumi", false)],
            fact: "Betul! Jupiter itu raksasanya tata surya.", hint: "Planet ini jauh lebih besar dari Bumi." },
          { kiko: "Planet apa yang warnanya merah?", visual: bigVisual("🔴", "Planet Merah"),
            options: [eOpt("🔴", "Mars", true), eOpt("🔵", "Neptunus", false), eOpt("🟡", "Venus", false)],
            fact: "Betul! Mars dijuluki Planet Merah.", hint: "Warna merahnya seperti karat besi." },
          { kiko: "Planet apa yang punya cincin paling indah?", visual: bigVisual("🪐", "Bercincin"),
            options: [eOpt("🪐", "Saturnus", true), eOpt("🌍", "Bumi", false), eOpt("🔴", "Mars", false)],
            fact: "Betul! Cincin Saturnus terbuat dari es dan batu.", hint: "Cincinnya lebar dan gampang dikenali." },
          { kiko: "Bintang yang paling dekat dengan Bumi adalah…", visual: bigVisual("☀️", "Bersinar siang hari"),
            options: [eOpt("☀️", "Matahari", true), eOpt("🌙", "Bulan", false), eOpt("⭐", "Bintang Kecil", false)],
            fact: "Betul! Matahari adalah bintang terdekat kita.", hint: "Dia yang membuat siang jadi terang dan hangat." },
          { kiko: "Planet yang paling dekat dengan Matahari namanya…", visual: bigVisual("☀️", "Dekat sekali"),
            options: [tOpt("Merkurius", true), tOpt("Venus", false), tOpt("Bumi", false)],
            fact: "Betul! Merkurius paling dekat dengan Matahari.", hint: "Namanya diawali huruf M, tetangganya Venus." },
          { kiko: "Apa nama satelit alami Bumi?", visual: bigVisual("🌙", "Teman malam"),
            options: [eOpt("🌙", "Bulan", true), eOpt("☀️", "Matahari", false), eOpt("🔭", "Teleskop", false)],
            fact: "Betul! Bulan mengelilingi Bumi setiap malam.", hint: "Dia bersinar di langit malam." },
          { kiko: "Planet yang dijuluki Bintang Kejora adalah…", visual: bigVisual("✨", "Paling terang di fajar"),
            options: [tOpt("Venus", true), tOpt("Mars", false), tOpt("Jupiter", false)],
            fact: "Betul! Venus tampak terang di pagi dan sore hari.", hint: "Namanya sama dengan dewi kecantikan Romawi." },
          { kiko: "Alat apa yang dipakai melihat bintang yang jauh?", visual: bigVisual("🔭", "Mengintip langit"),
            options: [eOpt("🔭", "Teleskop", true), eOpt("🔬", "Mikroskop", false), eOpt("📷", "Kamera", false)],
            fact: "Betul! Teleskop membuat bintang jauh tampak dekat.", hint: "Alat ini dipakai para pengamat langit." },
          { kiko: "Bumi mengelilingi Matahari selama satu…", visual: bigVisual("🌍", "Berputar terus"),
            options: [tOpt("Tahun", true), tOpt("Hari", false), tOpt("Jam", false)],
            fact: "Betul! Satu putaran penuh Bumi adalah satu tahun.", hint: "Ulang tahunmu datang sekali dalam waktu ini." }
        ];
        const questions = shuffle(POOL).slice(0, 8);
        quizFlow({
          id: "antariksa", hud: "Soal", questions,
          optsStyle: "grid-template-columns:repeat(3,1fr);max-width:560px",
          emoji: "🚀", title: "Kamu Sudah Jelajah Antariksa!",
          text: m => "8 soal tata surya selesai. Salah tebak " + m + " kali, tetap semangat terbang!",
          mascot: "Kiko bangga, kamu kenal isi langit!",
          builder: BUILDERS.antariksa
        });
      };
