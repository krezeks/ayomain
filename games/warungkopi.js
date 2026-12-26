"use strict";

/* Portal Game Semua Umur: modul game "Warung Kopi Kilat" (warungkopi).
   Game time-management endless: layani pesanan pelanggan sebelum
   kesabarannya habis. Mekanik & gambar diadaptasi dari prototipe
   Codex/GPT (sudah diaudit bersih) ke pola modul portal:
   registerGame/BUILDERS, sfx shell, awardStars, mascotSay, confetti.
   Perbaikan dari audit: lantai kesabaran ±0,8 dtk, dt di-clamp,
   intro menjelaskan nyawa, pesanan ganda pakai nama menu + feedback
   ketuk pertama, keyboard 1–4, auto-pause, reduced-motion.
   Dimuat oleh index.html lewat games/catalog.js. */

      registerGame({ id: "warungkopi", name: "Warung Kopi Kilat", icon: "☕", art: "#ffe3b3",
          desc: "Pelanggan datang silih berganti! Ketuk menu yang mereka pesan sebelum kesabarannya habis, ya.",
          cats: ["anak", "keluarga", "cepat"], age: "5+ tahun", mins: "±2 menit" });

      /* Game: Warung Kopi Kilat */
      BUILDERS.warungkopi = function () {
        const W = 420, H = 600;
        const NAMES = ["Kopi Tubruk", "Es Teh", "Mie Rebus", "Gorengan"];
        const INK = "#492626", MILK = "#fff4d6", GOLD = "#ffca42", RED = "#e74b37", GREEN = "#168669";
        const BTN = [0, 1, 2, 3].map(i => ({ x: 10 + (i % 2) * 204, y: 372 + ((i / 2) | 0) * 112, w: 196, h: 104 }));
        const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let best = store.get("warungKopiBest", 0);
        let state = "start"; // start | playing | paused | over
        let score = 0, lives = 3, served = 0, combo = 0, longest = 0;
        let elapsed = 0, rushUntil = -1, order = [], done = [], left = 0, limit = 1;
        let delay = 0, person = 0, fx = 0, fxText = "", fxGood = true, hurtFlash = 0, shake = 0;
        let floats = [], heartsFx = [], flashBtn = -1, flashT = 0;
        let raf = null, last = performance.now(), overTimer = null, nowMs = 0;

        stage.innerHTML = `
          <div class="hud">
            <span class="stat">Skor: <b id="wScore">0</b></span>
            <span class="stat" id="wHearts" aria-label="Nyawa">❤️❤️❤️</span>
            <span class="stat">Combo: <b id="wCombo">×0</b></span>
            <span class="stat">Terbaik: <b id="wBest">${best}</b></span>
            <span class="stat">Waktu: <b id="wTime">0:00</b></span>
            <button class="btn btn-ghost" id="wPause" aria-label="Jeda">❚❚</button>
          </div>
          <div class="snake-wrap" style="position:relative">
            <canvas id="warungCanvas" width="${W}" height="${H}" style="max-width:100%;height:auto;border-radius:18px;touch-action:none;cursor:pointer" aria-label="Area main Warung Kopi Kilat"></canvas>
            <div id="wRush" style="position:absolute;top:14px;left:50%;transform:translateX(-50%);width:min(72%,320px);pointer-events:none;opacity:0;transition:opacity .2s">
              <div style="text-align:center;font-size:17px;font-weight:900;letter-spacing:.06em;color:#fff;text-shadow:0 2px 0 #8a2a12,0 0 14px rgba(255,120,40,.85)">JAM SIBUK! POIN ×2</div>
              <div style="height:10px;border:2px solid #7c2a06;border-radius:999px;background:rgba(255,255,255,.55);overflow:hidden"><div id="wRushFill" style="height:100%;width:100%;background:linear-gradient(90deg,#ffd23e,#ff7b1c,#ff3b57);border-radius:999px"></div></div>
            </div>
            <div id="wOverlay" class="center-msg" style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(255,251,238,.92);border-radius:18px;padding:18px"></div>
          </div>`;
        const cv = document.getElementById("warungCanvas");
        const ctx = cv.getContext("2d");
        const overlay = document.getElementById("wOverlay");
        const rushEl = document.getElementById("wRush");
        const rushFill = document.getElementById("wRushFill");

        function fmtTime(s) { return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0"); }
        function rushOn() { return elapsed < rushUntil; }
        function hud() {
          document.getElementById("wScore").textContent = score;
          document.getElementById("wHearts").textContent = "❤️".repeat(Math.max(0, lives)) + "🤍".repeat(Math.max(0, 3 - lives));
          document.getElementById("wCombo").textContent = "×" + combo + (rushOn() ? " · POIN ×2" : "");
          document.getElementById("wBest").textContent = Math.max(best, score);
          document.getElementById("wTime").textContent = fmtTime(elapsed);
          rushEl.style.opacity = rushOn() && state === "playing" ? "1" : "0";
          if (rushOn()) rushFill.style.width = Math.max(0, (rushUntil - elapsed) / 8 * 100) + "%";
        }
        function setAria() {
          cv.setAttribute("aria-label", state === "playing" && delay <= 0 && order.length
            ? "Pesanan: " + order.map(i => NAMES[i]).join(" dan ")
            : "Area main Warung Kopi Kilat");
        }

        /* ---------- mekanik ---------- */
        function arrive() {
          person = (person + 1 + Math.floor(Math.random() * 4)) % 5;
          const i = Math.floor(Math.random() * 4);
          order = [i]; done = [];
          if (elapsed > 15 && Math.random() < Math.min(0.72, (elapsed - 10) / 145)) {
            order.push((i + 1 + Math.floor(Math.random() * 3)) % 4);
          }
          /* Lantai kesabaran ±0,8 dtk (audit: sumber asymptote 0,29 dtk,
             mustahil di akhir run). Awal ±4,2 dtk, melandai terus. */
          limit = 0.8 + 3.4 * Math.exp(-elapsed / 34) +
            (order.length === 2 ? 0.3 + 0.5 * Math.exp(-elapsed / 44) : 0);
          /* Setelah 95 dtk kesabaran menyusut perlahan lagi supaya run
             pemain terampil tetap berakhir di kisaran 90–150 dtk. */
          if (elapsed > 95) limit *= Math.max(0.6, 1 - (elapsed - 95) / 260);
          left = limit;
          setAria();
        }
        function finish(reason) {
          fx = 0.75; fxGood = !reason;
          if (reason) {
            fxText = reason;
            combo = 0; lives--; rushUntil = -1;
            hurtFlash = 1; shake = reduced ? 0 : 8;
            mascotSay(reason === "Salah menu!" ? "Aduh, salah menu! Lihat pesanannya lagi ya." : "Yah, pelanggannya keburu pergi…");
            sfx.bad();
            delay = 0.82;
          } else {
            served++; combo++;
            longest = Math.max(longest, combo);
            if (combo % 5 === 0) {
              rushUntil = elapsed + 8;
              mascotSay("Jam Sibuk! Poin dobel 8 detik!");
              sfx.win();
            } else sfx.good();
            const pts = (50 + Math.ceil(100 * Math.max(0, left) / limit)) * (rushOn() ? 2 : 1);
            score += pts;
            fxText = "+" + pts;
            if (!reduced) for (let j = 0; j < 6; j++) {
              heartsFx.push({ x: W / 2 + (Math.random() - 0.5) * 190, y: 300 - Math.random() * 30, life: 0, s: 15 + Math.random() * 12 });
            }
            delay = 0.19 + 0.55 * Math.exp(-elapsed / 60);
          }
          order = []; done = [];
          setAria();
          hud();
        }
        function tapMenu(i) {
          if (state !== "playing" || delay > 0 || !order.length) return;
          const k = order.indexOf(i);
          flashBtn = i; flashT = 0.28;
          if (k < 0) { finish("Salah menu!"); return; }
          order.splice(k, 1);
          done.push(i);
          if (!order.length) finish("");
          else {
            /* Feedback ketuk pertama pesanan ganda (audit: sumber cuma beep). */
            floats.push({ x: BTN[i].x + BTN[i].w / 2, y: BTN[i].y + 6, text: "✓ " + NAMES[i], color: GREEN, life: 0 });
            sfx.pop();
            setAria();
          }
        }

        /* ---------- alur game ---------- */
        function reset() {
          score = 0; lives = 3; served = 0; combo = 0; longest = 0;
          elapsed = 0; rushUntil = -1; order = []; done = []; delay = 0;
          fx = 0; hurtFlash = 0; shake = 0; floats = []; heartsFx = []; flashBtn = -1;
          hud();
        }
        function showStart() {
          state = "start";
          overlay.style.display = "flex";
          overlay.innerHTML = `
            <div class="emoji">☕</div>
            <h3>Warung Kopi Kilat</h3>
            <p>Ketuk menu sesuai pesanan pelanggan, sebelum bar kesabarannya habis!<br>
            Benar makin cepat = poin makin besar · Combo 5 beruntun = <b>JAM SIBUK, poin dobel!</b><br>
            Hati-hati: <b>salah menu atau kelamaan = hilang 1 ❤️</b>. Nyawamu ada 3.</p>
            ${best > 0 ? `<p>Skor terbaikmu: <b>${best}</b></p>` : ""}
            <button class="btn btn-coral" id="wStart">Mulai!</button>
            <p style="margin-top:10px">Ketuk tombol menu, atau tombol 1–4 di keyboard</p>`;
          document.getElementById("wStart").addEventListener("click", () => { sfx.click(); start(); });
        }
        function start() {
          if (overTimer) { clearTimeout(overTimer); overTimer = null; }
          reset();
          state = "playing";
          overlay.style.display = "none";
          arrive();
          hud();
        }
        function endGame() {
          state = "over";
          const isRecord = score > best;
          if (isRecord) { best = score; store.set("warungKopiBest", best); }
          const stars = score >= 20000 ? 3 : score >= 12000 ? 2 : score >= 5000 ? 1 : 0;
          awardStars("warungkopi", Math.max(stars, 1));
          mascotSay(isRecord ? "Rekor baru! Warungmu paling laris!" : "Warung tutup! Besok buka lagi, ya.");
          if (stars >= 2) confettiBurst();
          sfx.win();
          hud();
          const tip = served === 0
            ? "Tips: ketuk tombol menu yang sama dengan pesanan di gelembung."
            : (longest < 5 ? "Tips: 5 pesanan benar beruntun = JAM SIBUK, poin dobel!" : "Jam sibuknya dapat! Sekali lagi, yuk?");
          overTimer = setTimeout(() => {
            if (state !== "over") return;
            overlay.style.display = "flex";
            overlay.innerHTML = `
              <div class="emoji">☕</div>
              <h3>Warung Tutup!</h3>
              ${isRecord && score > 0 ? "<p><b>REKOR BARU!</b></p>" : ""}
              <p>Skor akhir: <b>${score}</b><br>
              Pelanggan terlayani: <b>${served}</b><br>
              Combo terpanjang: <b>×${longest}</b><br>
              Skor terbaik: <b>${best}</b><br>
              Waktu main: <b>${fmtTime(elapsed)}</b></p>
              <button class="btn btn-coral" id="wAgain">Main Lagi</button>
              <button class="btn btn-ghost" id="wQuit">Pilih Game Lain</button>
              <p style="margin-top:10px">${tip}</p>`;
            document.getElementById("wAgain").addEventListener("click", () => { sfx.click(); start(); });
            document.getElementById("wQuit").addEventListener("click", () => { sfx.click(); closeGame(); });
          }, 650);
        }
        function showPause() {
          if (state !== "playing") return;
          state = "paused";
          overlay.style.display = "flex";
          overlay.innerHTML = `
            <div class="emoji">☕</div>
            <h3>Jeda Dulu</h3>
            <p>Pelanggannya nungguin kamu, santai aja.</p>
            <button class="btn btn-coral" id="wResume">Lanjut</button>
            <button class="btn btn-ghost" id="wRestart">Ulang dari Awal</button>`;
          document.getElementById("wResume").addEventListener("click", () => { sfx.click(); resume(); });
          document.getElementById("wRestart").addEventListener("click", () => { sfx.click(); start(); });
          hud();
        }
        function resume() {
          if (state !== "paused") return;
          state = "playing";
          overlay.style.display = "none";
          hud();
        }

        /* ---------- gambar (diadaptasi dari prototipe) ---------- */
        function rr(x, y, w, h, r) {
          ctx.beginPath();
          ctx.moveTo(x + r, y);
          ctx.arcTo(x + w, y, x + w, y + h, r);
          ctx.arcTo(x + w, y + h, x, y + h, r);
          ctx.arcTo(x, y + h, x, y, r);
          ctx.arcTo(x, y, x + w, y, r);
          ctx.closePath();
        }
        function box(x, y, w, h, r, f, b, lw) {
          rr(x, y, w, h, Math.min(r, w / 2, h / 2));
          if (f) { ctx.fillStyle = f; ctx.fill(); }
          if (b) { ctx.strokeStyle = b; ctx.lineWidth = lw || 3; ctx.stroke(); }
        }
        function oval(x, y, w, h, f, b, lw) {
          ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, 6.29);
          if (f) { ctx.fillStyle = f; ctx.fill(); }
          if (b) { ctx.strokeStyle = b; ctx.lineWidth = lw || 3; ctx.stroke(); }
        }
        function path(p, f, b, lw) {
          ctx.beginPath(); ctx.moveTo(p[0], p[1]);
          for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
          if (f) ctx.closePath();
          if (f) { ctx.fillStyle = f; ctx.fill(); }
          if (b) { ctx.strokeStyle = b; ctx.lineWidth = lw || 3; ctx.stroke(); }
        }
        function arc(x, y, r, a, z, b, lw) {
          ctx.beginPath(); ctx.arc(x, y, r, a, z);
          ctx.strokeStyle = b; ctx.lineWidth = lw || 3; ctx.stroke();
        }
        function label(t, x, y, n, f, align) {
          ctx.font = "900 " + n + "px ui-rounded, 'Arial Rounded MT Bold', system-ui, sans-serif";
          ctx.textAlign = align || "center"; ctx.textBaseline = "middle";
          ctx.fillStyle = f || INK; ctx.fillText(t, x, y);
        }
        function at(x, y, s, fn, r) {
          ctx.save(); ctx.translate(x, y); ctx.rotate(r || 0); ctx.scale(s, s); fn(); ctx.restore();
        }
        function steam(x, y) {
          const t = reduced ? 0 : nowMs / 250;
          for (let j = -1; j < 2; j++) {
            const p = [];
            for (let k = 0; k < 22; k++) p.push(x + j * 11 + 3 * Math.sin(t + k * 0.23 + j), y - k);
            path(p, null, "rgba(255,255,255,.73)", 3);
          }
        }
        function food(i, x, y, s) {
          at(x, y, s || 1, () => {
            oval(0, 29, 50, 8, "rgba(116,54,26,.19)");
            if (i === 0) {
              oval(0, 24, 46, 10, MILK, INK); oval(31, 2, 15, 14, MILK, INK); oval(32, 2, 8, 7, "#d59a56", INK, 2);
              box(-32, -15, 64, 40, 12, MILK, INK); oval(0, -15, 32, 10, MILK, INK); oval(0, -13, 27, 6, "#622e19");
              oval(-10, -14, 8, 1.6, "#c48041");
              path([-30, 0, 30, 0], null, RED, 5); steam(0, -25);
            } else if (i === 1) {
              path([6, 5, 15, -38, 32, -45], null, RED, 6);
              path([-27, -25, 27, -25, 20, 30, -20, 30], "#ffeab4", INK);
              path([-24, -15, 24, -15, 18, 27, -18, 27], "#df6716");
              for (let j = 0; j < 3; j++) at(j * 13 - 13, j % 2 ? 8 : -9, 1, () => box(-7, -7, 14, 14, 3, "#ffce74", "#fff5d7", 2), 0.45);
              oval(22, -19, 14, 14, "#ffef76", GREEN, 4);
              path([22, -31, 22, -7, 22, -19, 10, -19, 34, -19], null, MILK, 2);
            } else if (i === 2) {
              box(-43, -9, 86, 39, 18, RED, INK); oval(0, -9, 44, 17, MILK, INK); oval(0, -8, 39, 13, "#ef8722");
              path([7, -9, 41, -43, 16, -8, 50, -33], null, INK, 4);
              for (let j = -3; j <= 2; j++) arc(j * 9, -5, 7, 3.2, 6.2, GOLD, 5);
              oval(-14, -14, 17, 10, "white"); oval(-14, -16, 8, 6, GOLD); oval(18, -12, 6, 4, GREEN);
              steam(-8, -26);
            } else {
              oval(0, 17, 49, 14, MILK, INK); oval(0, 15, 40, 8, "#a9bd60");
              [[16, 4, 0.35], [-16, 4, -0.4], [0, -14, 0.13]].forEach(p => at(p[0], p[1], 1, () => {
                box(-24, -13, 48, 26, 8, "#ef9425", INK); box(-21, -11, 42, 16, 7, GOLD);
                for (let k = -1; k < 2; k++) path([k * 11 - 4, -5, k * 11 + 2, 0], null, "#bd591d", 3);
              }, p[2]));
              path([8, 17, 27, 14, 38, 2], null, GREEN, 5);
            }
          });
        }
        function face(x, y, s, m) {
          at(x, y, s, () => {
            const skin = ["#ffbf85", "#df9056", "#ffcf96", "#b76b45", "#ffb77c"][person];
            const hair = person === 2 ? "#86402b" : "#382328";
            box(-90, 55, 180, 132, 55, [GREEN, "#e56338", "#386ba2", "#985691", "#ce8521"][person], INK, 5);
            path([-36, 60, 0, 108, 36, 60], MILK, INK, 4);
            [-1, 1].forEach(i => oval(i * 76, 11, 16, 19, skin, INK, 4));
            box(-77, -77, 154, 157, 64, skin, INK, 5);
            box(-79, -87, 158, 70, 26, hair, INK, 4);
            if (person === 1 || person === 4) {
              box(-79, -94, 158, 68, 28, person === 1 ? GOLD : GREEN, INK, 4);
              box(-93, -42, 169, 19, 10, MILK, INK, 4);
            } else for (let i = -2; i <= 2; i++) oval(i * 28, -22 + 8 * Math.cos(i * 2), 21, 15, hair);
            [-1, 1].forEach(i => {
              oval(i * 50, 34, 14, 7, "rgba(231,100,73,.53)");
              if (m === 2) arc(i * 31, 18, 10, 3.4, 6, INK, 5);
              else { oval(i * 31, 14, 7, 10, INK); oval(i * 31 - 2, 10, 2, 3, "white"); }
              if (m < 0) path([i * 20, 4, i * 43, m === -2 ? -7 : 9], null, INK, 5);
              if (person === 3 || person === 0) oval(i * 32, 15, 24, 21, null, INK, 4);
            });
            if (person === 3 || person === 0) path([-8, 14, 8, 14], null, INK, 4);
            if (m === 2) { oval(0, 43, 16, 12, INK); oval(0, 48, 10, 5, "#ff8170"); }
            else if (m < 0) arc(0, 56, 14, 3.8, 5.62, INK, 5);
            else arc(0, 31, 15, 0.4, 2.74, INK, 5);
            [-1, 1].forEach(i => oval(i * 78, 121, 23, 18, skin, INK, 4));
          });
        }
        function scene() {
          const sky = ctx.createLinearGradient(0, 0, 0, 372);
          sky.addColorStop(0, "#74cdcf"); sky.addColorStop(0.85, "#ffe2a0");
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 372);
          oval(352, 120, 46, 46, "#fff6bd");
          [58, 356].forEach(x => { oval(x, 92, 52, 11, MILK); oval(x - 10, 82, 21, 17, MILK); });
          for (let i = 0; i < 6; i++) oval(i * 92, 330, 96, 86 + 28 * Math.sin(i * 4), "#85b599");
          [46, 368].forEach(x => {
            box(x - 36, 288, 88, 70, 0, "#f4bf79");
            path([x - 50, 290, x + 6, 248, x + 66, 290], "#b25236", "#823f2c", 5);
            box(x - 8, 306, 24, 38, 3, "#78412e");
          });
          for (let i = 0; i < 15; i++) oval(i * 31, 356, 36, 30 + 20 * Math.sin(i * 2), "#347961");
          [0, W - 20].forEach(x => box(x, 0, 20, 372, 0, "#aa5932", INK));
          for (let i = 0; i < 11; i++) box(i * 40, -18, 40, 76, 18, i % 2 ? MILK : RED, INK, 2);
          /* meja kayu */
          for (let i = 0; i < 2; i++) {
            const y = 318 + i * 27;
            box(-5, y, W + 10, 27, 0, i % 2 ? "#bc6538" : "#d68045", INK, 3);
            for (let j = 0; j < 9; j++) box((j * 97 + i * 45) % (W + 10), y + 6 + j * 2, 24 + j * 6, 3, 2, "rgba(136,60,35,.27)");
          }
          box(0, 318, W, 6, 0, "#ffbd71");
        }
        function draw() {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
          scene();
          const p = Math.max(0, left / limit);
          const mood = state !== "playing" ? 2 : delay > 0 ? (fxGood ? 2 : -2) : p < 0.22 ? -2 : p < 0.5 ? -1 : 0;
          const bob = reduced ? 0 : Math.sin(nowMs / 250) * 2;
          face(W / 2, 238 + bob, 0.82, mood);

          if (state === "playing" && delay <= 0 && order.length) {
            /* gelembung pesanan: ikon + nama menu (audit: ganda jangan ikon saja) */
            const shown = done.concat(order);
            path([196, 128, 210, 150, 224, 128], MILK, INK);
            box(52, 52, 316, 82, 24, MILK, INK, 4);
            if (shown.length === 1) {
              food(shown[0], 118, 96, 0.78);
              label(NAMES[shown[0]], 248, 93, 22);
            } else {
              shown.forEach((it, idx) => {
                const cx = idx === 0 ? 128 : 292;
                food(it, cx - 38, 96, 0.66);
                label(NAMES[it], cx + 34, 93, 16);
                if (done.includes(it)) {
                  ctx.save(); ctx.globalAlpha = 0.45;
                  box(cx - 74, 58, 148, 70, 16, "#bfe8d2");
                  ctx.restore();
                  label("✓", cx + 58, 68, 24, GREEN);
                }
              });
              label("+", W / 2, 93, 26);
            }
            /* bar kesabaran */
            box(92, 142, 236, 19, 10, INK);
            if (p > 0) box(96, 146, 228 * p, 11, 6, p > 0.5 ? "#58db86" : p > 0.22 ? GOLD : RED);
          }

          /* banner combo / jam sibuk */
          const busy = rushOn() && state === "playing";
          box(60, 330, 300, 34, 16, busy ? RED : INK, INK);
          label(state === "playing"
            ? (busy ? "JAM SIBUK  ×2   " + Math.max(0, rushUntil - elapsed).toFixed(1) + " dtk"
                    : "COMBO  " + combo + "    •    " + (5 - combo % 5) + " lagi ke ×2")
            : "WARUNG KOPI KILAT", W / 2, 348, 17, MILK);

          /* tombol menu */
          for (let i = 0; i < 4; i++) {
            const b = BTN[i];
            box(b.x, b.y + 6, b.w, b.h - 6, 18, "#85381f", INK, 4);
            const flash = flashBtn === i && flashT > 0;
            box(b.x, b.y, b.w, b.h - 8, 18, flash ? "#ffe9a8" : MILK, flash ? GOLD : INK, flash ? 5 : 3);
            food(i, b.x + b.w / 2, b.y + 38, 0.82);
            label(NAMES[i], b.x + b.w / 2, b.y + 82, 19);
            label(String(i + 1), b.x + 18, b.y + 18, 15, "#b07a3a");
            if (done.includes(i)) label("✓", b.x + b.w - 20, b.y + 20, 24, GREEN);
          }

          heartsFx.forEach(hf => {
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - hf.life / 0.9);
            label("♥", hf.x, hf.y - hf.life * 90, hf.s, "#ff535e");
            ctx.restore();
          });
          floats.forEach(f => {
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - f.life / 0.95);
            ctx.font = "900 22px ui-rounded, 'Arial Rounded MT Bold', system-ui, sans-serif";
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,251,232,.95)"; ctx.lineJoin = "round";
            ctx.strokeText(f.text, f.x, f.y - f.life * 46);
            ctx.fillStyle = f.color;
            ctx.fillText(f.text, f.x, f.y - f.life * 46);
            ctx.restore();
          });
          if (fx > 0 && state === "playing") {
            ctx.save();
            ctx.globalAlpha = Math.min(1, fx * 3);
            ctx.font = "900 34px ui-rounded, 'Arial Rounded MT Bold', system-ui, sans-serif";
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineJoin = "round";
            const fy = fxGood ? 300 - (0.75 - fx) * 60 : 170;
            ctx.strokeText(fxText, W / 2, fy);
            ctx.fillStyle = fxGood ? GOLD : "#ff8a7a";
            ctx.fillText(fxText, W / 2, fy);
            ctx.restore();
          }
          if (hurtFlash > 0) {
            ctx.save();
            ctx.globalAlpha = hurtFlash * 0.3;
            ctx.fillStyle = "#d92b3a";
            ctx.fillRect(-14, -14, W + 28, H + 28);
            ctx.restore();
          }
        }

        /* ---------- update & loop ---------- */
        function update(dt) {
          fx = Math.max(0, fx - dt);
          flashT = Math.max(0, flashT - dt);
          if (flashT <= 0) flashBtn = -1;
          hurtFlash = Math.max(0, hurtFlash - dt * 2.4);
          shake = Math.max(0, shake - dt * 30);
          for (let i = floats.length - 1; i >= 0; i--) {
            floats[i].life += dt;
            if (floats[i].life > 0.95) floats.splice(i, 1);
          }
          for (let i = heartsFx.length - 1; i >= 0; i--) {
            heartsFx[i].life += dt;
            if (heartsFx[i].life > 0.9) heartsFx.splice(i, 1);
          }
          if (state !== "playing") return;
          elapsed += dt;
          if (delay > 0) {
            delay -= dt;
            if (delay <= 0) {
              if (lives <= 0) { endGame(); return; }
              arrive();
            }
          } else if (order.length) {
            left -= dt;
            if (left <= 0) finish("Waktu habis!");
          }
          hud();
        }
        function loop(now) {
          /* dt di-clamp (audit: lag spike jangan menghabiskan kesabaran) */
          const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
          last = now;
          nowMs = now;
          if (state !== "paused") update(dt);
          draw();
          raf = requestAnimationFrame(loop);
        }

        /* ---------- input ---------- */
        const onPointerDown = e => {
          if (state !== "playing") return;
          const r = cv.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width * W;
          const y = (e.clientY - r.top) / r.height * H;
          for (let i = 0; i < 4; i++) {
            const b = BTN[i];
            if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { tapMenu(i); break; }
          }
        };
        cv.addEventListener("pointerdown", onPointerDown);
        const onKeyDown = e => {
          const k = e.key.toLowerCase();
          if (k >= "1" && k <= "4") {
            if (state === "playing") { e.preventDefault(); tapMenu(Number(k) - 1); }
            return;
          }
          if ((e.key === " " || e.key === "Enter") && state !== "playing") {
            e.preventDefault();
            if (state === "paused") resume(); else start();
          }
          if (k === "p" || e.key === "Escape") {
            if (state === "playing") showPause(); else if (state === "paused") resume();
          }
        };
        const onVis = () => { if (document.hidden) showPause(); };
        document.addEventListener("keydown", onKeyDown);
        document.addEventListener("visibilitychange", onVis);
        document.getElementById("wPause").addEventListener("click", () => { sfx.click(); showPause(); });
        cleanup = () => {
          cancelAnimationFrame(raf);
          if (overTimer) clearTimeout(overTimer);
          cv.removeEventListener("pointerdown", onPointerDown);
          document.removeEventListener("keydown", onKeyDown);
          document.removeEventListener("visibilitychange", onVis);
        };
        reset();
        showStart();
        last = performance.now();
        raf = requestAnimationFrame(loop);
      };
