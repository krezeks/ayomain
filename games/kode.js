"use strict";

/* Portal Game Semua Umur: modul game "Kode Kiko" (kode).
   Dimuat oleh index.html lewat games/catalog.js dan mendaftar ke registry shell.
   Orisinil: pengenalan coding — susun kartu perintah (Maju, Belok Kiri,
   Belok Kanan), jalankan, dan perbaiki kalau Kiko menabrak (debug). */

      registerGame({ id: "kode", name: "Kode Kiko", icon: "🦊", art: "#c9f2e4",
          desc: "Susun kartu perintah supaya Kiko sampai ke bintang: Maju, Belok Kiri, Belok Kanan. Kalau nabrak, perbaiki kodemu!",
          cats: ["anak", "keluarga"], age: "6+ tahun", mins: "±4 menit" });

      /* Game: Kode Kiko */
      BUILDERS.kode = function () {
        // arah: 0=Timur, 1=Selatan, 2=Barat, 3=Utara
        const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
        const ARROW = ["▶", "▼", "◀", "▲"];
        const LEVELS = [
          { start: [0, 4], dir: 0, goal: [3, 4], obs: [], par: 3, tip: "Kiko menghadap ke kanan. Bintang ada 3 petak di depannya." },
          { start: [0, 4], dir: 0, goal: [3, 2], obs: [], par: 6, tip: "Setelah maju, Kiko perlu belok kiri supaya naik ke bintang." },
          { start: [0, 2], dir: 0, goal: [4, 2], obs: [[2, 2]], par: 10, tip: "Ada pohon di tengah jalan! Kiko harus memutar lewat atas." },
          { start: [0, 0], dir: 1, goal: [4, 4], obs: [[2, 2], [3, 1]], par: 9, tip: "Kiko menghadap ke bawah. Turun dulu sampai ujung, baru belok." },
          { start: [4, 0], dir: 2, goal: [0, 4], obs: [[2, 0], [1, 2]], par: 13, tip: "Level terakhir! Jalan lurusnya tertutup pohon, cari jalan memutar." }
        ];
        let level = 0, seq = [], fails = 0, running = false, runTimer = null, nextTimer = null;
        let pos = LEVELS[0].start.slice(), dir = LEVELS[0].dir;
        stage.innerHTML = `
          <div class="hud">
            <span class="stat">Level: <b id="kLevel">1 / 5</b></span>
            <span class="stat">Perintah: <b id="kCount">0</b></span>
          </div>
          <div class="kiko-bar"><span class="kiko-face" aria-hidden="true">🦊</span><p class="kiko-text" id="kKiko" aria-live="polite"></p></div>
          <div id="kBoard" style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px;max-width:380px;margin:4px auto"></div>
          <p class="row-label" style="text-align:center">Susunan perintahmu (ketuk kartu untuk menambah):</p>
          <div id="kSeq" style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;min-height:44px;align-items:center"></div>
          <div class="big-opts" style="grid-template-columns:repeat(3,1fr);max-width:480px" id="kCards">
            <button class="big-opt" data-cmd="F"><span class="opt-emoji" aria-hidden="true">⬆️</span><span class="opt-text">Maju</span></button>
            <button class="big-opt" data-cmd="L"><span class="opt-emoji" aria-hidden="true">↩️</span><span class="opt-text">Belok Kiri</span></button>
            <button class="big-opt" data-cmd="R"><span class="opt-emoji" aria-hidden="true">↪️</span><span class="opt-text">Belok Kanan</span></button>
          </div>
          <div class="center-msg">
            <button class="btn btn-sun" id="kRun">▶ Jalankan</button>
            <button class="btn btn-ghost" id="kUndo">⌫ Hapus Satu</button>
            <button class="btn btn-ghost" id="kReset">🔄 Ulang Level</button>
          </div>`;
        const kiko = document.getElementById("kKiko");
        const board = document.getElementById("kBoard");
        const seqBox = document.getElementById("kSeq");
        const cells = [];
        for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
          const c = document.createElement("div");
          c.style.cssText = "aspect-ratio:1;border-radius:10px;border:2px solid var(--line);background:#ffffff;display:grid;place-items:center;font-size:clamp(20px,6vw,30px);position:relative";
          board.appendChild(c); cells.push(c);
        }
        cleanup = () => { clearInterval(runTimer); clearTimeout(nextTimer); };
        function isObs(x, y) { return LEVELS[level].obs.some(o => o[0] === x && o[1] === y); }
        function render() {
          const L = LEVELS[level];
          for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
            const cell = cells[y * 5 + x];
            let html = "";
            if (isObs(x, y)) html = "🌲";
            else if (L.goal[0] === x && L.goal[1] === y) html = "⭐";
            if (pos[0] === x && pos[1] === y) html = "🦊" +
              '<span style="position:absolute;right:2px;bottom:0;font-size:.62em" aria-hidden="true">' + ARROW[dir] + "</span>";
            cell.innerHTML = html;
            cell.style.background = pos[0] === x && pos[1] === y ? "#ffe9a8" : "#ffffff";
          }
          document.getElementById("kLevel").textContent = (level + 1) + " / " + LEVELS.length;
          document.getElementById("kCount").textContent = seq.length;
          seqBox.innerHTML = seq.length ? seq.map(c =>
            '<span style="display:inline-grid;place-items:center;width:40px;height:40px;border-radius:11px;background:#0b3d3a;color:#fff;font-size:1.05rem" aria-label="' +
            (c === "F" ? "Maju" : c === "L" ? "Belok kiri" : "Belok kanan") + '">' +
            (c === "F" ? "⬆" : c === "L" ? "↩" : "↪") + "</span>").join("") :
            '<span style="font-weight:700;color:var(--ink-soft)">Belum ada perintah. Ketuk kartu di bawah!</span>';
        }
        function loadLevel(n) {
          level = n; seq = [];
          pos = LEVELS[n].start.slice(); dir = LEVELS[n].dir;
          kiko.textContent = LEVELS[n].tip;
          render();
        }
        function stopRun() { running = false; clearInterval(runTimer); runTimer = null; }
        function crash(msg) {
          stopRun(); fails++; sfx.bad();
          pos = LEVELS[level].start.slice(); dir = LEVELS[level].dir;
          kiko.textContent = msg + " Itu namanya bug — perbaiki susunan perintahmu, lalu jalankan lagi!";
          render();
        }
        function run() {
          if (running || !seq.length) { if (!seq.length) { gentleShake(seqBox); kiko.textContent = "Susun perintahnya dulu, baru jalankan."; } return; }
          running = true; sfx.click();
          pos = LEVELS[level].start.slice(); dir = LEVELS[level].dir;
          render();
          let i = 0;
          runTimer = setInterval(() => {
            if (i >= seq.length) {
              stopRun();
              kiko.textContent = "Perintahnya habis, tapi Kiko belum sampai ke bintang. Tambah atau ubah perintahnya, yuk!";
              return;
            }
            const cmd = seq[i++];
            if (cmd === "L") { dir = (dir + 3) % 4; sfx.flip(); }
            else if (cmd === "R") { dir = (dir + 1) % 4; sfx.flip(); }
            else {
              const nx = pos[0] + DX[dir], ny = pos[1] + DY[dir];
              if (nx < 0 || nx > 4 || ny < 0 || ny > 4) { render(); crash("Kiko keluar papan!"); return; }
              if (isObs(nx, ny)) { render(); crash("Kiko menabrak pohon!"); return; }
              pos = [nx, ny]; sfx.pop();
            }
            render();
            const g = LEVELS[level].goal;
            if (pos[0] === g[0] && pos[1] === g[1]) {
              stopRun(); sfx.good();
              if (level === LEVELS.length - 1) {
                const stars = fails === 0 ? 3 : fails <= 2 ? 2 : 1;
                awardStars("kode", stars);
                mascotSay("Kamu sudah jadi programmer cilik!");
                setTimeout(() => winScreen("🦊", "Semua Level Selesai!",
                  "Kiko sampai ke semua bintang berkat kodemu. Nabrak " + fails + " kali itu wajar — programmer hebat selalu berani mencoba lagi!", stars, BUILDERS.kode), 700);
              } else {
                kiko.textContent = praiseWord() + " Kiko sampai ke bintang! Lanjut level berikutnya…";
                nextTimer = setTimeout(() => loadLevel(level + 1), 1300);
              }
            }
          }, 480);
        }
        document.querySelectorAll("#kCards [data-cmd]").forEach(b =>
          b.addEventListener("click", () => { if (running) return; seq.push(b.dataset.cmd); sfx.click(); render(); }));
        document.getElementById("kRun").addEventListener("click", run);
        document.getElementById("kUndo").addEventListener("click", () => { if (running) return; seq.pop(); sfx.flip(); render(); });
        document.getElementById("kReset").addEventListener("click", () => { stopRun(); loadLevel(level); sfx.click(); });
        loadLevel(0);
      };
