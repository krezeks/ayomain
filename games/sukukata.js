"use strict";

/* Portal Game Semua Umur: modul game "Suku Kata Jadi Benda" (sukukata).
   Dimuat oleh index.html lewat games/catalog.js dan mendaftar ke registry shell.
   Orisinil: daftar kata dua suku kata umum, soal disusun sendiri. */

      registerGame({ id: "sukukata", name: "Suku Kata Jadi Benda", icon: "🧩", art: "#ffe0ec", edu: true,
          desc: "Gabungkan suku kata jadi benda: BU tambah KU jadi BUKU! Latihan membaca yang seru untuk pembaca pemula.",
          cats: ["anak"], age: "5+ tahun", mins: "±3 menit" });

      /* Belajar: Suku Kata Jadi Benda */
      BUILDERS.sukukata = function () {
        const WORDS = [
          { syl: "BU – KU", word: "Buku", e: "📖" },
          { syl: "BO – LA", word: "Bola", e: "⚽" },
          { syl: "BA – JU", word: "Baju", e: "👕" },
          { syl: "TO – PI", word: "Topi", e: "🧢" },
          { syl: "SU – SU", word: "Susu", e: "🥛" },
          { syl: "RO – TI", word: "Roti", e: "🍞" },
          { syl: "TE – LUR", word: "Telur", e: "🥚" },
          { syl: "A – YAM", word: "Ayam", e: "🐔" },
          { syl: "I – KAN", word: "Ikan", e: "🐟" },
          { syl: "PA – YUNG", word: "Payung", e: "☂️" }
        ];
        const questions = shuffle(WORDS).slice(0, 8).map((w, i) => {
          const others = shuffle(WORDS.filter(x => x !== w)).slice(0, 2);
          if (i % 2 === 0) {
            return {
              kiko: "Kalau suku kata " + w.syl + " digabung, jadi benda apa?",
              visual: bigVisual("🔤", w.syl),
              options: [eOpt(w.e, w.word, true)].concat(others.map(o => eOpt(o.e, o.word, false))),
              fact: "Betul! " + w.syl.replace(/ – /g, "") + " dibaca " + w.word + ".",
              hint: "Baca pelan-pelan suku katanya satu per satu."
            };
          }
          return {
            kiko: w.word + " itu terdiri dari suku kata apa?",
            visual: bigVisual(w.e, w.word),
            options: [tOpt(w.syl, true)].concat(others.map(o => tOpt(o.syl, false))),
            fact: "Betul! " + w.word + " = " + w.syl + ".",
            hint: "Ucapkan namanya pelan-pelan, dengar potongan suaranya."
          };
        });
        quizFlow({
          id: "sukukata", hud: "Soal", questions,
          optsStyle: "grid-template-columns:repeat(3,1fr);max-width:560px",
          emoji: "🧩", title: "Suku Katamu Jadi Benda!",
          text: m => "8 soal suku kata selesai. Salah tebak " + m + " kali, tetap semangat membaca!",
          mascot: "Membaca itu merangkai suara jadi kata!",
          builder: BUILDERS.sukukata
        });
      };
