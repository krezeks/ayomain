"use strict";

/* Portal Game Semua Umur: modul game "Lagu Nusantara" (lagu).
   Dimuat oleh index.html lewat games/catalog.js dan mendaftar ke registry shell.
   Orisinil: kuis asal-usul lagu daerah tradisional (ranah publik), soal ditulis sendiri. */

      registerGame({ id: "lagu", name: "Lagu Nusantara", icon: "🎵", art: "#d9f7d4", edu: true,
          desc: "Ampar-Ampar Pisang dari mana, ya? Tebak asal lagu-lagu daerah dari seluruh Nusantara!",
          cats: ["anak", "keluarga"], age: "7+ tahun", mins: "±3 menit" });

      /* Belajar: Lagu Nusantara */
      BUILDERS.lagu = function () {
        const SONGS = [
          { song: "Ampar-Ampar Pisang", region: "Kalimantan Selatan" },
          { song: "Bungong Jeumpa", region: "Aceh" },
          { song: "Apuse", region: "Papua" },
          { song: "Manuk Dadali", region: "Jawa Barat" },
          { song: "Gundul-Gundul Pacul", region: "Jawa Tengah" },
          { song: "Kampuang Nan Jauh di Mato", region: "Sumatera Barat" },
          { song: "Yamko Rambe Yamko", region: "Papua" },
          { song: "Rek Ayo Rek", region: "Jawa Timur" },
          { song: "Soleram", region: "Riau" },
          { song: "Anging Mammiri", region: "Sulawesi Selatan" }
        ];
        const regions = Array.from(new Set(SONGS.map(s => s.region)));
        const questions = shuffle(SONGS).slice(0, 8).map((s, i) => {
          if (i % 2 === 0) {
            const others = shuffle(regions.filter(r => r !== s.region)).slice(0, 2);
            return {
              kiko: "Lagu “" + s.song + "” berasal dari daerah mana?",
              visual: bigVisual("🎵", s.song),
              options: [tOpt(s.region, true)].concat(others.map(r => tOpt(r, false))),
              fact: "Betul! " + s.song + " dari " + s.region + ".",
              hint: "Ingat-ingat bunyi bahasa di liriknya, ya."
            };
          }
          const others = shuffle(SONGS.filter(x => x.song !== s.song)).slice(0, 2);
          return {
            kiko: "Lagu apa yang berasal dari " + s.region + "?",
            visual: bigVisual("🗺️", s.region),
            options: [tOpt(s.song, true)].concat(others.map(o => tOpt(o.song, false))),
            fact: "Betul! Dari " + s.region + " ada lagu " + s.song + ".",
            hint: "Pilih lagu yang judulnya paling khas daerah itu."
          };
        });
        quizFlow({
          id: "lagu", hud: "Soal", questions,
          optsStyle: "grid-template-columns:repeat(3,1fr);max-width:560px",
          emoji: "🎵", title: "Kamu Kenal Lagu Nusantara!",
          text: m => "8 soal lagu daerah selesai. Salah tebak " + m + " kali, tetap semangat bernyanyi!",
          mascot: "Indonesia kaya lagu daerah, ya!",
          builder: BUILDERS.lagu
        });
      };
