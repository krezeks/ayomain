"use strict";

/* Portal Game Semua Umur: modul game "Cermin Ajaib" (cermin).
   Dimuat oleh index.html lewat games/catalog.js dan mendaftar ke registry shell.
   Orisinil: aktivitas simetri — warnai separuh papan, cermin melengkapinya. */

      registerGame({ id: "cermin", name: "Cermin Ajaib", icon: "🪞", art: "#ffe9a8", act: true,
          desc: "Warnai petak di sisi kiri, cermin ajaib menggambar sisi kanannya sendiri. Bikin kupu-kupu dan pola simetris!",
          cats: ["anak"], age: "4+ tahun", mins: "Santai" });

      /* Aktivitas: Cermin Ajaib (simetri) */
      BUILDERS.cermin = function () {
        const PALETTE = [
          { n: "merah", c: "#e23b2e" }, { n: "oranye", c: "#fb8c1a" }, { n: "kuning", c: "#ffc21f" },
          { n: "hijau", c: "#43b04c" }, { n: "biru", c: "#2f7fe0" }, { n: "ungu", c: "#9b59c9" },
          { n: "pink", c: "#f06292" }, { n: "penghapus", c: "" }
        ];
        const ROWS = 6, HALF = 5;
        let color = PALETTE[0].c;
        const paint = {}; // "r,c" (kiri) -> warna
        const PRESETS = {
          kupu: { label: "Kupu-kupu", cells: { "0,1": "#9b59c9", "0,3": "#9b59c9", "1,0": "#f06292", "1,2": "#ffc21f", "1,4": "#f06292", "2,0": "#f06292", "2,2": "#2f7fe0", "2,4": "#f06292", "3,1": "#fb8c1a", "3,3": "#fb8c1a", "4,2": "#263238", "5,2": "#263238" } },
          bunga: { label: "Bunga", cells: { "0,2": "#e23b2e", "1,1": "#f06292", "1,3": "#f06292", "2,0": "#f06292", "2,4": "#f06292", "2,2": "#ffc21f", "3,2": "#43b04c", "4,2": "#43b04c", "5,1": "#43b04c" } },
          hati: { label: "Hati", cells: { "0,0": "#e23b2e", "0,1": "#e23b2e", "0,3": "#e23b2e", "0,4": "#e23b2e", "1,0": "#e23b2e", "1,1": "#e23b2e", "1,2": "#e23b2e", "1,3": "#e23b2e", "1,4": "#e23b2e", "2,1": "#e23b2e", "2,2": "#e23b2e", "2,3": "#e23b2e", "3,2": "#e23b2e" } }
        };
        stage.innerHTML = `
          <div class="kiko-bar"><span class="kiko-face" aria-hidden="true">🦊</span><p class="kiko-text" id="cmKiko" aria-live="polite">Pilih warna, lalu ketuk petak di sisi kiri. Lihat cerminnya bekerja!</p></div>
          <div class="pic-picker" id="cmPresets" role="group" aria-label="Pola contoh"></div>
          <div class="palette" id="cmPal" role="group" aria-label="Pilih warna"></div>
          <div id="cmBoard" style="display:grid;grid-template-columns:repeat(10,1fr);gap:4px;max-width:430px;margin:6px auto"></div>
          <div class="center-msg">
            <button class="btn btn-sun" id="cmClear">Bersihkan</button>
            <button class="btn btn-coral" id="cmDone">Selesai Berkarya</button>
          </div>`;
        const kiko = document.getElementById("cmKiko");
        const board = document.getElementById("cmBoard");
        const palBox = document.getElementById("cmPal");
        const cells = {}; // "r,c" full grid -> button
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < HALF * 2; c++) {
            const b = document.createElement("button");
            b.style.cssText = "aspect-ratio:1;border-radius:7px;border:2px solid var(--line);background:#ffffff;padding:0;min-height:0" +
              (c === HALF - 1 ? ";border-right:4px solid var(--ink)" : "") + (c === HALF ? ";border-left:4px solid var(--ink)" : "");
            if (c < HALF) {
              b.setAttribute("aria-label", "Petak kiri baris " + (r + 1) + " kolom " + (c + 1));
              b.addEventListener("click", () => {
                const key = r + "," + c;
                if (color === "") delete paint[key]; else paint[key] = color;
                sfx.pop(); render();
              });
            } else {
              b.setAttribute("aria-hidden", "true"); b.tabIndex = -1; b.style.pointerEvents = "none";
            }
            cells[r + "," + c] = b;
            board.appendChild(b);
          }
        }
        function render() {
          for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < HALF * 2; c++) {
              const src = c < HALF ? paint[r + "," + c] : paint[r + "," + (HALF * 2 - 1 - c)];
              cells[r + "," + c].style.background = src || "#ffffff";
            }
          }
        }
        PALETTE.forEach((p, i) => {
          const b = document.createElement("button");
          b.className = "swatch" + (i === 0 ? " sel" : "");
          b.style.background = p.c || "repeating-linear-gradient(45deg,#fff 0 6px,#e5e7eb 6px 12px)";
          b.setAttribute("aria-label", "Warna " + p.n);
          b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
          b.addEventListener("click", () => {
            color = p.c; sfx.click();
            palBox.querySelectorAll(".swatch").forEach(x => { x.classList.remove("sel"); x.setAttribute("aria-pressed", "false"); });
            b.classList.add("sel"); b.setAttribute("aria-pressed", "true");
            kiko.textContent = p.c === "" ? "Penghapus siap. Ketuk petak berwarna buat menghapusnya." : "Warnanya " + p.n + ". Ayo warnai sisi kiri!";
          });
          palBox.appendChild(b);
        });
        const presetsBox = document.getElementById("cmPresets");
        Object.keys(PRESETS).forEach(key => {
          const b = document.createElement("button");
          b.className = "chip"; b.textContent = "Contoh: " + PRESETS[key].label;
          b.addEventListener("click", () => {
            Object.keys(paint).forEach(k => delete paint[k]);
            Object.assign(paint, PRESETS[key].cells);
            sfx.good(); render();
            kiko.textContent = "Itu contoh pola " + PRESETS[key].label.toLowerCase() + ". Sisi kanan selalu meniru sisi kiri!";
          });
          presetsBox.appendChild(b);
        });
        document.getElementById("cmClear").addEventListener("click", () => {
          Object.keys(paint).forEach(k => delete paint[k]);
          sfx.click(); render();
          kiko.textContent = "Papan bersih. Mau gambar apa sekarang?";
        });
        document.getElementById("cmDone").addEventListener("click", () => {
          awardStars("cermin", 1);
          mascotSay("Pola simetrismu cantik sekali!");
          winScreen("🪞", "Karya Simetrismu Jadi!",
            "Kamu sudah berkarya dengan cermin ajaib. Sisi kiri dan kanan selalu sama, seperti kupu-kupu!", 1, BUILDERS.cermin);
        });
        render();
      };
