"use strict";

/* Portal Game Semua Umur: modul game "Panen Durian" (durian).
   Game catcher endless: geser keranjang, tangkap durian matang,
   hindari yang busuk & ranting. Mekanik & gambar diadaptasi dari
   prototipe bundle jebot (crew sendiri) ke pola modul portal:
   registerGame/BUILDERS, sfx shell, awardStars, mascotSay, confetti.
   Dimuat oleh index.html lewat games/catalog.js. */

      registerGame({ id: "durian", name: "Panen Durian", icon: "🌳", art: "#d9f2c4",
          desc: "Geser keranjangnya, tangkap durian matang yang jatuh dari pohon. Jangan sampai kena yang busuk, ya!",
          cats: ["anak", "keluarga", "cepat"], age: "5+ tahun", mins: "±2 menit" });

      /* Game: Panen Durian */
      BUILDERS.durian = function () {
        const W = 420, H = 600, groundY = H - 76;
        const BASKET_W = 122, BASKET_H = 62;
        const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let best = store.get("durianBest", 0);
        let state = "start"; // start | playing | paused | over
        let items = [], particles = [], floats = [], splats = [];
        let basket = { x: W / 2, tx: W / 2, vx: 0, squash: 0, tilt: 0 };
        let score = 0, combo = 0, longestCombo = 0, caught = 0, hearts = 3;
        let elapsed = 0, spawnTimer = 0, feverUntil = -1, hurtFlash = 0, shake = 0, invulnUntil = -1;
        let keys = {}, dragging = false, raf = null, last = performance.now(), overTimer = null;
        const clouds = [], canopyFruit = [], grassTufts = [], bgTrees = [];
        for (let i = 0; i < 5; i++) clouds.push({ x: Math.random() * W, y: 40 + Math.random() * 150, s: 0.6 + Math.random() * 0.9, v: 4 + Math.random() * 7 });
        [[52, 128], [118, 96], [176, 140], [238, 104], [300, 142], [362, 110], [88, 66], [210, 58], [330, 62]].forEach(p => {
          canopyFruit.push({ x: p[0], y: p[1], r: 14 + Math.random() * 6, ph: Math.random() * 6.28 });
        });
        for (let i = 0; i < 46; i++) grassTufts.push({ x: Math.random() * W, y: Math.random(), s: 0.6 + Math.random() });
        for (let i = 0; i < 7; i++) bgTrees.push({ x: 14 + i * (W / 6.2) + (Math.random() * 18 - 9), s: 0.75 + Math.random() * 0.55 });

        stage.innerHTML = `
          <div class="hud">
            <span class="stat">Skor: <b id="dScore">0</b></span>
            <span class="stat" id="dHearts" aria-label="Nyawa">❤️❤️❤️</span>
            <span class="stat">Combo: <b id="dCombo">×0</b></span>
            <span class="stat">Terbaik: <b id="dBest">${best}</b></span>
            <span class="stat">Waktu: <b id="dTime">0:00</b></span>
            <button class="btn btn-ghost" id="dPause" aria-label="Jeda">❚❚</button>
          </div>
          <div class="snake-wrap" style="position:relative">
            <canvas id="durianCanvas" width="${W}" height="${H}" style="max-width:100%;height:auto;border-radius:18px;touch-action:none;cursor:pointer" aria-label="Area main Panen Durian"></canvas>
            <div id="dFever" style="position:absolute;top:14px;left:50%;transform:translateX(-50%);width:min(72%,320px);pointer-events:none;opacity:0;transition:opacity .2s">
              <div style="text-align:center;font-size:17px;font-weight:900;letter-spacing:.06em;color:#fff;text-shadow:0 2px 0 #b3540a,0 0 14px rgba(255,170,0,.8)">PANEN RAYA! POIN ×2</div>
              <div style="height:10px;border:2px solid #7c3a06;border-radius:999px;background:rgba(255,255,255,.55);overflow:hidden"><div id="dFeverFill" style="height:100%;width:100%;background:linear-gradient(90deg,#ffd23e,#ff7b1c,#ff3b57);border-radius:999px"></div></div>
            </div>
            <div id="dOverlay" class="center-msg" style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(255,251,238,.92);border-radius:18px;padding:18px"></div>
          </div>`;
        const cv = document.getElementById("durianCanvas");
        const ctx = cv.getContext("2d");
        const overlay = document.getElementById("dOverlay");
        const feverEl = document.getElementById("dFever");
        const feverFill = document.getElementById("dFeverFill");

        function fmtTime(s) { return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0"); }
        function feverOn() { return elapsed < feverUntil; }
        function hud() {
          document.getElementById("dScore").textContent = score;
          document.getElementById("dHearts").textContent = "❤️".repeat(Math.max(0, hearts)) + "🤍".repeat(Math.max(0, 3 - hearts));
          document.getElementById("dCombo").textContent = "×" + combo + (feverOn() ? " · POIN ×2" : "");
          document.getElementById("dBest").textContent = Math.max(best, score);
          document.getElementById("dTime").textContent = fmtTime(elapsed);
          feverEl.style.opacity = feverOn() && state === "playing" ? "1" : "0";
          if (feverOn()) feverFill.style.width = Math.max(0, (feverUntil - elapsed) / 8 * 100) + "%";
        }

        /* Kesulitan (dari bundle): run ditargetkan ±90–150 detik — kecepatan
           + frekuensi naik terus, porsi bahaya membesar, sesekali dua buah
           jatuh bareng setelah 55 detik. */
        function difficulty() {
          const t = elapsed;
          return {
            interval: Math.max(0.40, 0.95 - t * 0.0046),
            speed: Math.min(545, 205 + t * 2.9),
            hazard: Math.min(0.34, 0.17 + t * 0.0016),
            doubleChance: t > 55 ? Math.min(0.30, (t - 55) * 0.005) : 0
          };
        }
        function spawn() {
          const d = difficulty(), roll = Math.random();
          let type;
          if (roll < 0.022 && elapsed > 8) type = "rainbow";
          else if (roll < 0.022 + d.hazard) type = Math.random() < 0.62 ? "rotten" : "branch";
          else type = "ripe";
          items.push({
            type, x: 36 + Math.random() * (W - 72), y: 118,
            r: type === "branch" ? 30 : 27 + Math.random() * 5,
            vy: d.speed * (H / 740) * (0.92 + Math.random() * 0.16) * (type === "rainbow" ? 1.55 : 1),
            rot: (Math.random() - 0.5) * 0.5, vr: (Math.random() - 0.5) * 1.6,
            wob: Math.random() * 6.28
          });
        }
        function burst(x, y, colors, n, leafShape) {
          if (reduced) n = Math.ceil(n / 3);
          for (let i = 0; i < n; i++) {
            const a = Math.random() * 6.28, sp = 60 + Math.random() * 210;
            particles.push({
              x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 130,
              life: 0, max: 0.55 + Math.random() * 0.6,
              size: 4 + Math.random() * 7, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 14,
              color: colors[(Math.random() * colors.length) | 0], leaf: !!leafShape
            });
          }
        }
        function floatText(x, y, text, color, size) {
          floats.push({ x, y, text, color, size: size || 26, life: 0 });
        }
        function onCatch(it) {
          const topY = groundY - BASKET_H + 6;
          if (it.type === "ripe" || it.type === "rainbow") {
            combo++; caught++;
            longestCombo = Math.max(longestCombo, combo);
            const pts = (it.type === "rainbow" ? 100 : 10) * (feverOn() ? 2 : 1);
            score += pts;
            basket.squash = 1;
            burst(it.x, topY, it.type === "rainbow"
              ? ["#ff3b57", "#ffd23e", "#3ecf5a", "#38b6ff", "#a855f7"]
              : ["#ffd23e", "#f5b921", "#fff3b0", "#7ed957"], it.type === "rainbow" ? 34 : 16, false);
            floatText(it.x, topY - 34, "+" + pts, it.type === "rainbow" ? "#a855f7" : "#e8890c", it.type === "rainbow" ? 36 : 26);
            if (it.type === "rainbow") sfx.good(); else sfx.pop();
            if (combo % 10 === 0) {
              feverUntil = elapsed + 8;
              floatText(W / 2, H * 0.34, "PANEN RAYA!", "#f26d1d", 44);
              burst(W / 2, 150, ["#3ecf5a", "#7ed957", "#ffd23e", "#ff9d2e", "#2e7d1e"], 60, true);
              mascotSay("Panen Raya! Poin dobel 8 detik!");
              sfx.win();
            }
            hud();
          } else {
            if (elapsed < invulnUntil) return;
            invulnUntil = elapsed + 0.7;
            hearts--; combo = 0; feverUntil = -1;
            basket.squash = -1; hurtFlash = 1; shake = reduced ? 0 : 9;
            burst(it.x, topY, ["#2b2b30", "#5a4632", "#9be15d"], 18, false);
            floatText(it.x, topY - 34, it.type === "branch" ? "ADUH! RANTING!" : "ADUH! BUSUK!", "#d92b3a", 24);
            mascotSay(it.type === "rotten" ? "Aduh, yang busuk ikut masuk!" : "Kena ranting! Hati-hati ya.");
            sfx.bad();
            hud();
            if (hearts <= 0) endGame();
          }
        }
        function onGround(it) {
          if (it.type === "ripe") {
            if (combo >= 3) floatText(it.x, groundY - 26, "YAH, COMBO PUTUS!", "#d92b3a", 21);
            combo = 0;
            splats.push({ x: it.x, life: 0, color: "#e8a812" });
            burst(it.x, groundY + 4, ["#f5b921", "#c97e0a"], 10, false);
            sfx.flip();
            hud();
          } else if (it.type === "rainbow") {
            floatText(it.x, groundY - 26, "PELANGINYA LEWAT…", "#a855f7", 21);
            splats.push({ x: it.x, life: 0, color: "#a855f7" });
            sfx.flip();
          } else {
            splats.push({ x: it.x, life: 0, color: it.type === "branch" ? "#5a4632" : "#333338" });
            burst(it.x, groundY + 4, ["#8a6b42", "#6b4d1c"], 7, false);
          }
        }

        /* ---------- alur game ---------- */
        function reset() {
          items = []; particles = []; floats = []; splats = [];
          score = 0; combo = 0; longestCombo = 0; caught = 0; hearts = 3;
          elapsed = 0; spawnTimer = 0.45; feverUntil = -1; hurtFlash = 0; shake = 0; invulnUntil = -1;
          basket.x = basket.tx = W / 2; basket.squash = 0; basket.tilt = 0;
          hud();
        }
        function showStart() {
          state = "start";
          overlay.style.display = "flex";
          overlay.innerHTML = `
            <div class="emoji">🌳</div>
            <h3>Panen Durian</h3>
            <p>Geser keranjangnya, tangkap yang matang.<br>Jangan sampai kena yang busuk, ya!<br>
            Durian matang <b>+10</b> · Durian pelangi, ngebut! <b>+100</b> · Busuk &amp; ranting <b>−1 ❤️</b><br>
            Combo 10 beruntun = <b>PANEN RAYA, poin dobel!</b></p>
            ${best > 0 ? `<p>Skor terbaikmu: <b>${best}</b></p>` : ""}
            <button class="btn btn-coral" id="dStart">Mulai!</button>
            <p style="margin-top:10px">Geser jari / mouse, atau tombol ← →</p>`;
          document.getElementById("dStart").addEventListener("click", () => { sfx.click(); start(); });
        }
        function start() {
          if (overTimer) { clearTimeout(overTimer); overTimer = null; }
          reset();
          state = "playing";
          overlay.style.display = "none";
          hud();
        }
        function endGame() {
          state = "over";
          const isRecord = score > best;
          if (isRecord) { best = score; store.set("durianBest", best); }
          const stars = score >= 600 ? 3 : score >= 300 ? 2 : score >= 100 ? 1 : 0;
          awardStars("durian", Math.max(stars, 1));
          mascotSay(isRecord ? "Rekor baru! Keranjangmu penuh durian!" : "Panen selesai! Coba lagi biar makin penuh keranjangnya.");
          burst(basket.x, groundY - 60, ["#3ecf5a", "#ffd23e", "#ff9d2e"], 30, true);
          if (stars >= 2) confettiBurst();
          sfx.win();
          hud();
          const tip = caught === 0
            ? "Tips: geser keranjangnya ke bawah durian emas."
            : (longestCombo < 10 ? "Tips: combo 10 beruntun = PANEN RAYA, poin dobel!" : "Panen rayanya dapat! Sekali lagi, yuk?");
          overTimer = setTimeout(() => {
            if (state !== "over") return;
            overlay.style.display = "flex";
            overlay.innerHTML = `
              <div class="emoji">🧺</div>
              <h3>Selesai!</h3>
              ${isRecord && score > 0 ? "<p><b>REKOR BARU!</b></p>" : ""}
              <p>Skor akhir: <b>${score}</b><br>
              Durian ketangkap: <b>${caught}</b><br>
              Combo terpanjang: <b>×${longestCombo}</b><br>
              Skor terbaik: <b>${best}</b><br>
              Waktu main: <b>${fmtTime(elapsed)}</b></p>
              <button class="btn btn-coral" id="dAgain">Main Lagi</button>
              <button class="btn btn-ghost" id="dQuit">Pilih Game Lain</button>
              <p style="margin-top:10px">${tip}</p>`;
            document.getElementById("dAgain").addEventListener("click", () => { sfx.click(); start(); });
            document.getElementById("dQuit").addEventListener("click", () => { sfx.click(); closeGame(); });
          }, 650);
        }
        function showPause() {
          if (state !== "playing") return;
          state = "paused";
          overlay.style.display = "flex";
          overlay.innerHTML = `
            <div class="emoji">🌳</div>
            <h3>Jeda Dulu</h3>
            <p>Duriannya nungguin kamu, santai aja.</p>
            <button class="btn btn-coral" id="dResume">Lanjut</button>
            <button class="btn btn-ghost" id="dRestart">Ulang dari Awal</button>`;
          document.getElementById("dResume").addEventListener("click", () => { sfx.click(); resume(); });
          document.getElementById("dRestart").addEventListener("click", () => { sfx.click(); start(); });
          hud();
        }
        function resume() {
          if (state !== "paused") return;
          state = "playing";
          overlay.style.display = "none";
          hud();
        }

        /* ---------- gambar ---------- */
        function rr(x, y, w, h, r) {
          ctx.beginPath();
          ctx.moveTo(x + r, y);
          ctx.arcTo(x + w, y, x + w, y + h, r);
          ctx.arcTo(x + w, y + h, x, y + h, r);
          ctx.arcTo(x, y + h, x, y, r);
          ctx.arcTo(x, y, x + w, y, r);
          ctx.closePath();
        }
        function drawDurianBody(x, y, r, type, rot, now) {
          ctx.save();
          ctx.translate(x, y); ctx.rotate(rot || 0);
          const spikes = 14;
          ctx.fillStyle = type === "rotten" ? "#17171b" : type === "rainbow" ? "#5b2a86" : "#b97a0a";
          for (let i = 0; i < spikes; i++) {
            const a = i / spikes * 6.283;
            const bx = Math.cos(a), by = Math.sin(a) * 1.12;
            const px = -by, py = bx;
            ctx.beginPath();
            ctx.moveTo(bx * r * 0.78 + px * r * 0.17, by * r * 0.78 + py * r * 0.17);
            ctx.lineTo(bx * r * 1.22, by * r * 1.22);
            ctx.lineTo(bx * r * 0.78 - px * r * 0.17, by * r * 0.78 - py * r * 0.17);
            ctx.closePath(); ctx.fill();
          }
          let body;
          if (type === "rotten") {
            body = ctx.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.2, 0, 0, r * 1.15);
            body.addColorStop(0, "#4a4a52"); body.addColorStop(1, "#1d1d22");
          } else if (type === "rainbow") {
            const hue = ((now || 0) / 6) % 360;
            body = ctx.createLinearGradient(-r, -r, r, r);
            body.addColorStop(0, "hsl(" + hue + ",95%,62%)");
            body.addColorStop(0.35, "hsl(" + ((hue + 80) % 360) + ",95%,58%)");
            body.addColorStop(0.65, "hsl(" + ((hue + 170) % 360) + ",90%,55%)");
            body.addColorStop(1, "hsl(" + ((hue + 260) % 360) + ",90%,64%)");
          } else {
            body = ctx.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.15, 0, 0, r * 1.2);
            body.addColorStop(0, "#ffe066"); body.addColorStop(0.55, "#f5b921"); body.addColorStop(1, "#d98a06");
          }
          ctx.fillStyle = body;
          ctx.beginPath(); ctx.ellipse(0, 0, r * 0.88, r * 1.0, 0, 0, 6.29); ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = type === "rotten" ? "#000" : type === "rainbow" ? "#5b2a86" : "#8a5a08";
          ctx.stroke();
          ctx.strokeStyle = type === "rotten" ? "rgba(155,225,93,.35)" : "rgba(138,90,8,.45)";
          ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.ellipse(0, 0, r * 0.42, r * 0.94, 0, 0, 6.29); ctx.stroke();
          ctx.strokeStyle = "#5a3d1a"; ctx.lineWidth = Math.max(3, r * 0.16); ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(0, -r * 0.95); ctx.quadraticCurveTo(r * 0.14, -r * 1.22, r * 0.3, -r * 1.3); ctx.stroke();
          ctx.fillStyle = type === "rotten" ? "#5c7a3a" : "#43a832";
          ctx.save(); ctx.translate(r * 0.34, -r * 1.28); ctx.rotate(0.7);
          ctx.beginPath(); ctx.ellipse(r * 0.3, 0, r * 0.34, r * 0.14, 0, 0, 6.29); ctx.fill(); ctx.restore();
          ctx.lineCap = "round";
          if (type === "rotten") {
            ctx.strokeStyle = "#9be15d"; ctx.lineWidth = 3.4;
            [[-0.34, -0.12], [0.34, -0.12]].forEach(e => {
              const ex = e[0] * r, ey = e[1] * r, s = r * 0.17;
              ctx.beginPath();
              ctx.moveTo(ex - s, ey - s); ctx.lineTo(ex + s, ey + s);
              ctx.moveTo(ex + s, ey - s); ctx.lineTo(ex - s, ey + s);
              ctx.stroke();
            });
            ctx.beginPath(); ctx.arc(0, r * 0.52, r * 0.3, 3.5, 5.9); ctx.stroke();
            ctx.fillStyle = "rgba(155,225,93,.8)";
            ctx.beginPath(); ctx.arc(-r * 0.75, -r * 0.75, 3, 0, 6.29); ctx.fill();
            ctx.beginPath(); ctx.arc(r * 0.8, -r * 0.55, 2.4, 0, 6.29); ctx.fill();
          } else {
            ctx.fillStyle = "#3d2a08";
            ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.08, r * 0.1, r * 0.15, 0, 0, 6.29); ctx.fill();
            ctx.beginPath(); ctx.ellipse(r * 0.3, -r * 0.08, r * 0.1, r * 0.15, 0, 0, 6.29); ctx.fill();
            ctx.fillStyle = "#fff";
            ctx.beginPath(); ctx.arc(-r * 0.26, -r * 0.14, r * 0.045, 0, 6.29); ctx.fill();
            ctx.beginPath(); ctx.arc(r * 0.34, -r * 0.14, r * 0.045, 0, 6.29); ctx.fill();
            ctx.strokeStyle = "#3d2a08"; ctx.lineWidth = 3.2;
            ctx.beginPath(); ctx.arc(0, r * 0.14, r * 0.3, 0.25, 2.89); ctx.stroke();
            ctx.fillStyle = "rgba(255,110,90,.55)";
            ctx.beginPath(); ctx.ellipse(-r * 0.55, r * 0.18, r * 0.15, r * 0.09, 0, 0, 6.29); ctx.fill();
            ctx.beginPath(); ctx.ellipse(r * 0.55, r * 0.18, r * 0.15, r * 0.09, 0, 0, 6.29); ctx.fill();
            if (type === "rainbow") {
              ctx.fillStyle = "#fff";
              [[-0.62, -0.55], [0.66, -0.3], [0.1, -0.78]].forEach(s => {
                const sx = s[0] * r, sy = s[1] * r, sr = r * 0.2;
                ctx.beginPath();
                ctx.moveTo(sx, sy - sr); ctx.quadraticCurveTo(sx, sy, sx + sr, sy);
                ctx.quadraticCurveTo(sx, sy, sx, sy + sr); ctx.quadraticCurveTo(sx, sy, sx - sr, sy);
                ctx.quadraticCurveTo(sx, sy, sx, sy - sr);
                ctx.fill();
              });
            }
          }
          ctx.restore();
        }
        function drawBranch(x, y, r, rot) {
          ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
          ctx.lineCap = "round";
          ctx.strokeStyle = "#5a3d1a"; ctx.lineWidth = 13;
          ctx.beginPath(); ctx.moveTo(-r * 1.25, r * 0.5); ctx.quadraticCurveTo(0, -r * 0.1, r * 1.3, -r * 0.55); ctx.stroke();
          ctx.strokeStyle = "#7a5527"; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(-r * 1.2, r * 0.44); ctx.quadraticCurveTo(0, -r * 0.16, r * 1.24, -r * 0.6); ctx.stroke();
          ctx.strokeStyle = "#5a3d1a"; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(-r * 0.25, r * 0.05); ctx.lineTo(-r * 0.75, -r * 0.62); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(r * 0.45, -r * 0.3); ctx.lineTo(r * 0.55, r * 0.42); ctx.stroke();
          ctx.fillStyle = "#8a6420";
          ctx.beginPath(); ctx.ellipse(r * 1.32, -r * 0.56, 7, 5, -0.6, 0, 6.29); ctx.fill();
          ctx.fillStyle = "#b98a2e";
          [[-0.78, -0.7, 0.8], [0.58, 0.5, -0.7], [-1.15, 0.28, 0.4]].forEach(l => {
            ctx.save(); ctx.translate(l[0] * r, l[1] * r); ctx.rotate(l[2]);
            ctx.beginPath(); ctx.ellipse(10, 0, 15, 6, 0, 0, 6.29); ctx.fill(); ctx.restore();
          });
          ctx.restore();
        }
        function drawCanopy(now) {
          const sway = reduced ? 0 : Math.sin(now / 1600) * 3;
          const blobs = [
            [W / 2, 66, 128], [72, 96, 84], [W - 72, 92, 86], [140, 52, 82], [W - 140, 48, 84], [W / 2 - 96, 118, 62], [W / 2 + 98, 116, 64]
          ];
          blobs.forEach((b, i) => {
            ctx.fillStyle = i % 2 ? "#2e7d1e" : "#359423";
            ctx.beginPath(); ctx.arc(b[0] + sway, b[1], b[2], 0, 6.29); ctx.fill();
          });
          blobs.forEach((b, i) => {
            ctx.fillStyle = i % 2 ? "#43a832" : "#4fb53a";
            ctx.beginPath(); ctx.arc(b[0] + sway - b[2] * 0.22, b[1] - b[2] * 0.28, b[2] * 0.62, 0, 6.29); ctx.fill();
          });
          canopyFruit.forEach(f => {
            const bob = reduced ? 0 : Math.sin(now / 900 + f.ph) * 2.5;
            ctx.strokeStyle = "#5a3d1a"; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(f.x + sway, f.y - f.r - 14 + bob); ctx.lineTo(f.x + sway, f.y - f.r + 2 + bob); ctx.stroke();
            drawDurianBody(f.x + sway, f.y + bob, f.r, "ripe", 0, now);
          });
        }
        function drawBackground(now) {
          const sky = ctx.createLinearGradient(0, 0, 0, H);
          if (feverOn() && state === "playing") { sky.addColorStop(0, "#ffe29a"); sky.addColorStop(0.55, "#ffd9a0"); sky.addColorStop(1, "#cdeeb0"); }
          else { sky.addColorStop(0, "#7fd4ff"); sky.addColorStop(0.55, "#bdeaff"); sky.addColorStop(1, "#e6f7c8"); }
          ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
          const sunX = W - 62, sunY = 92;
          ctx.save();
          ctx.globalAlpha = 0.35; ctx.fillStyle = "#fff3b0";
          ctx.beginPath(); ctx.arc(sunX, sunY, 52, 0, 6.29); ctx.fill();
          ctx.globalAlpha = 1; ctx.fillStyle = "#ffd23e";
          ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, 6.29); ctx.fill();
          ctx.strokeStyle = "#f0a818"; ctx.lineWidth = 4; ctx.stroke();
          ctx.restore();
          ctx.fillStyle = "rgba(255,255,255,.92)";
          clouds.forEach(c => {
            ctx.save(); ctx.translate(c.x, c.y); ctx.scale(c.s, c.s * 0.72);
            ctx.beginPath();
            ctx.arc(0, 0, 26, 0, 6.29); ctx.arc(26, 4, 20, 0, 6.29); ctx.arc(-27, 5, 19, 0, 6.29); ctx.arc(4, -12, 21, 0, 6.29);
            ctx.fill(); ctx.restore();
          });
          ctx.fillStyle = "#9ed67e";
          ctx.beginPath(); ctx.ellipse(-40, groundY + 26, 230, 120, 0, 3.14, 6.29); ctx.fill();
          ctx.beginPath(); ctx.ellipse(W + 50, groundY + 30, 250, 135, 0, 3.14, 6.29); ctx.fill();
          bgTrees.forEach(t => {
            const baseY = groundY + 8;
            ctx.fillStyle = "#6b4d1c";
            ctx.fillRect(t.x - 4 * t.s, baseY - 52 * t.s, 8 * t.s, 52 * t.s);
            ctx.fillStyle = "#4da63a";
            ctx.beginPath(); ctx.arc(t.x, baseY - 78 * t.s, 34 * t.s, 0, 6.29); ctx.fill();
            ctx.fillStyle = "#5fbb47";
            ctx.beginPath(); ctx.arc(t.x - 20 * t.s, baseY - 58 * t.s, 24 * t.s, 0, 6.29); ctx.fill();
            ctx.beginPath(); ctx.arc(t.x + 21 * t.s, baseY - 60 * t.s, 25 * t.s, 0, 6.29); ctx.fill();
          });
          const trunkGrad = ctx.createLinearGradient(W / 2 - 34, 0, W / 2 + 34, 0);
          trunkGrad.addColorStop(0, "#5a3d1a"); trunkGrad.addColorStop(0.5, "#8a5f2c"); trunkGrad.addColorStop(1, "#4e3413");
          ctx.fillStyle = trunkGrad;
          ctx.beginPath();
          ctx.moveTo(W / 2 - 38, groundY + 14);
          ctx.quadraticCurveTo(W / 2 - 24, H * 0.42, W / 2 - 17, 96);
          ctx.lineTo(W / 2 + 17, 96);
          ctx.quadraticCurveTo(W / 2 + 24, H * 0.42, W / 2 + 38, groundY + 14);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = "rgba(46,29,8,.5)"; ctx.lineWidth = 3;
          [-16, 0, 16].forEach(off => {
            ctx.beginPath();
            ctx.moveTo(W / 2 + off * 1.6, groundY + 8);
            ctx.quadraticCurveTo(W / 2 + off, H * 0.45, W / 2 + off * 0.7, 130);
            ctx.stroke();
          });
          ctx.strokeStyle = "#5a3d1a"; ctx.lineCap = "round"; ctx.lineWidth = 13;
          [[-64, 10], [64, 10], [-40, 16], [42, 16]].forEach(r => {
            ctx.beginPath();
            ctx.moveTo(W / 2 + r[0] * 0.35, groundY - 6);
            ctx.quadraticCurveTo(W / 2 + r[0] * 0.8, groundY + 6, W / 2 + r[0], groundY + r[1]);
            ctx.stroke();
          });
          ctx.strokeStyle = "#6b4a20";
          [[-150, 128, 15, 150], [150, 122, 15, 150], [-95, 84, 11, 150], [100, 80, 11, 150],
           [-168, H * 0.30, 13, H * 0.40], [170, H * 0.36, 13, H * 0.46]].forEach(b => {
            ctx.lineWidth = b[2];
            ctx.beginPath();
            ctx.moveTo(W / 2, b[3]);
            ctx.quadraticCurveTo(W / 2 + b[0] * 0.55, b[1] + 26, W / 2 + b[0], b[1]);
            ctx.stroke();
          });
          [[42, H * 0.29, 52], [W - 40, H * 0.35, 54]].forEach((b, i) => {
            ctx.fillStyle = i ? "#359423" : "#2e7d1e";
            ctx.beginPath(); ctx.arc(b[0], b[1], b[2], 0, 6.29); ctx.fill();
            ctx.fillStyle = "#4fb53a";
            ctx.beginPath(); ctx.arc(b[0] - 12, b[1] - 16, b[2] * 0.6, 0, 6.29); ctx.fill();
          });
          const g = ctx.createLinearGradient(0, groundY, 0, H);
          g.addColorStop(0, "#6fbf3f"); g.addColorStop(0.35, "#57a832"); g.addColorStop(1, "#3d7d22");
          ctx.fillStyle = g; ctx.fillRect(0, groundY, W, H - groundY);
          ctx.fillStyle = "#8a6420";
          ctx.beginPath(); ctx.ellipse(W / 2, groundY + 52, W * 0.62, 34, 0, 0, 6.29); ctx.fill();
          ctx.fillStyle = "#a67c33";
          ctx.beginPath(); ctx.ellipse(W / 2, groundY + 48, W * 0.55, 27, 0, 0, 6.29); ctx.fill();
          ctx.strokeStyle = "#4da63a"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
          grassTufts.forEach(t => {
            const y = groundY + 6 + t.y * (H - groundY - 14);
            ctx.beginPath();
            ctx.moveTo(t.x, y); ctx.lineTo(t.x - 4 * t.s, y - 9 * t.s);
            ctx.moveTo(t.x, y); ctx.lineTo(t.x + 1, y - 12 * t.s);
            ctx.moveTo(t.x, y); ctx.lineTo(t.x + 5 * t.s, y - 8 * t.s);
            ctx.stroke();
          });
          drawCanopy(now);
        }
        function drawBasket(now) {
          const topY = groundY - BASKET_H;
          const sq = basket.squash;
          ctx.fillStyle = "rgba(30,60,15,.35)";
          ctx.beginPath(); ctx.ellipse(basket.x, groundY + 16, BASKET_W * 0.52, 11, 0, 0, 6.29); ctx.fill();
          ctx.save();
          ctx.translate(basket.x, groundY + 8);
          ctx.rotate(basket.tilt);
          ctx.scale(1 + sq * 0.16, 1 - sq * 0.20);
          const w = BASKET_W, h = BASKET_H + 8;
          if (caught > 0) {
            drawDurianBody(-w * 0.24, -h + 4, 17, "ripe", -0.25, now);
            if (caught > 4) drawDurianBody(w * 0.22, -h + 2, 18, "ripe", 0.3, now);
            if (caught > 9) drawDurianBody(0, -h - 4, 19, "ripe", 0.05, now);
          }
          const bodyGrad = ctx.createLinearGradient(0, -h, 0, 0);
          bodyGrad.addColorStop(0, "#d9a84e"); bodyGrad.addColorStop(1, "#a8742a");
          ctx.fillStyle = bodyGrad;
          ctx.beginPath();
          ctx.moveTo(-w / 2, -h);
          ctx.lineTo(w / 2, -h);
          ctx.lineTo(w * 0.38, 0);
          ctx.quadraticCurveTo(0, 8, -w * 0.38, 0);
          ctx.closePath(); ctx.fill();
          ctx.save(); ctx.clip();
          ctx.strokeStyle = "rgba(91,58,22,.55)"; ctx.lineWidth = 3;
          for (let i = 1; i <= 4; i++) {
            const yy = -h + i * (h / 5);
            ctx.beginPath(); ctx.moveTo(-w / 2, yy); ctx.quadraticCurveTo(0, yy + 7, w / 2, yy); ctx.stroke();
          }
          ctx.strokeStyle = "rgba(255,230,160,.5)"; ctx.lineWidth = 5;
          for (let j = -4; j <= 4; j++) {
            ctx.beginPath();
            ctx.moveTo(j * w / 9.5, -h);
            ctx.lineTo(j * w / 12, 2);
            ctx.stroke();
          }
          ctx.restore();
          ctx.strokeStyle = "#5b3a16"; ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(-w / 2, -h); ctx.lineTo(w / 2, -h); ctx.lineTo(w * 0.38, 0);
          ctx.quadraticCurveTo(0, 8, -w * 0.38, 0); ctx.closePath(); ctx.stroke();
          ctx.fillStyle = "#8a5a1e";
          rr(-w / 2 - 5, -h - 9, w + 10, 17, 8); ctx.fill();
          ctx.strokeStyle = "#5b3a16"; ctx.lineWidth = 3; ctx.stroke();
          ctx.fillStyle = "#6b4514";
          ctx.beginPath(); ctx.ellipse(0, -h - 1, w / 2 - 6, 6, 0, 0, 6.29); ctx.fill();
          ctx.strokeStyle = "#5b3a16"; ctx.lineWidth = 5; ctx.lineCap = "round";
          ctx.beginPath(); ctx.arc(-w / 2 - 4, -h + 12, 11, 1.2, 4.4); ctx.stroke();
          ctx.beginPath(); ctx.arc(w / 2 + 4, -h + 12, 11, -1.25, 1.95); ctx.stroke();
          ctx.restore();
          if (feverOn() && state === "playing" && !reduced) {
            ctx.save();
            ctx.globalAlpha = 0.5 + Math.sin(now / 120) * 0.25;
            ctx.strokeStyle = "#ffd23e"; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.ellipse(basket.x, topY + 26, BASKET_W * 0.62, 44, 0, 0, 6.29); ctx.stroke();
            ctx.restore();
          }
        }

        /* ---------- update & render ---------- */
        function update(dt, now) {
          clouds.forEach(c => {
            c.x += c.v * dt;
            if (c.x > W + 70) c.x = -70;
          });
          let keyDir = 0;
          if (keys["arrowleft"] || keys["a"]) keyDir -= 1;
          if (keys["arrowright"] || keys["d"]) keyDir += 1;
          if (state === "playing" && keyDir !== 0) basket.tx = basket.x + keyDir * 900 * dt;
          if (state === "start" || state === "over") basket.tx = W / 2 + Math.sin(now / 1400) * 70;
          basket.tx = Math.max(BASKET_W / 2 - 6, Math.min(W - BASKET_W / 2 + 6, basket.tx));
          const prevX = basket.x;
          basket.x += (basket.tx - basket.x) * Math.min(1, dt * 16);
          basket.vx = dt > 0 ? (basket.x - prevX) / dt : 0;
          basket.tilt += ((Math.max(-0.16, Math.min(0.16, basket.vx * 0.00035))) - basket.tilt) * Math.min(1, dt * 12);
          basket.squash *= Math.pow(0.0018, dt);
          if (Math.abs(basket.squash) < 0.01) basket.squash = 0;

          if (state === "playing") {
            elapsed += dt;
            spawnTimer -= dt;
            if (spawnTimer <= 0) {
              spawn();
              const d = difficulty();
              if (Math.random() < d.doubleChance) spawn();
              spawnTimer = d.interval * (0.82 + Math.random() * 0.36);
            }
            if (feverOn() && !reduced && Math.random() < dt * 26) {
              particles.push({
                x: Math.random() * W, y: -14, vx: (Math.random() - 0.5) * 60, vy: 90 + Math.random() * 110,
                life: 0, max: 2.6, size: 6 + Math.random() * 7, rot: Math.random() * 6.28,
                vr: (Math.random() - 0.5) * 9,
                color: ["#3ecf5a", "#7ed957", "#ffd23e", "#ff9d2e"][(Math.random() * 4) | 0], leaf: true, confetti: true
              });
            }
            hud();
          }

          const topY = groundY - BASKET_H + 4;
          for (let i = items.length - 1; i >= 0; i--) {
            const it = items[i];
            if (state === "playing") {
              it.y += it.vy * dt;
              it.rot += it.vr * dt;
              it.wob += dt * 3;
              it.x += Math.sin(it.wob) * 9 * dt;
              if (it.y + it.r * 0.55 >= topY && it.y < topY + 34 &&
                  Math.abs(it.x - basket.x) < BASKET_W / 2 + it.r * 0.30) {
                items.splice(i, 1);
                onCatch(it);
                continue;
              }
              if (it.y + it.r * 0.8 >= groundY + 10) {
                items.splice(i, 1);
                onGround(it);
                continue;
              }
            }
          }
          for (let p = particles.length - 1; p >= 0; p--) {
            const pt = particles[p];
            pt.life += dt;
            if (pt.life >= pt.max) { particles.splice(p, 1); continue; }
            if (!pt.confetti) pt.vy += 620 * dt;
            pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.rot += pt.vr * dt;
          }
          for (let f = floats.length - 1; f >= 0; f--) {
            floats[f].life += dt;
            floats[f].y -= 62 * dt;
            if (floats[f].life > 0.95) floats.splice(f, 1);
          }
          for (let s = splats.length - 1; s >= 0; s--) {
            splats[s].life += dt;
            if (splats[s].life > 2.4) splats.splice(s, 1);
          }
          hurtFlash = Math.max(0, hurtFlash - dt * 2.4);
          shake = Math.max(0, shake - dt * 34);
        }
        function draw(now) {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
          drawBackground(now);
          splats.forEach(s => {
            ctx.save();
            ctx.globalAlpha = Math.max(0, 0.75 - s.life * 0.3);
            ctx.fillStyle = s.color;
            ctx.beginPath(); ctx.ellipse(s.x, groundY + 14, 30, 8, 0, 0, 6.29); ctx.fill();
            ctx.beginPath(); ctx.ellipse(s.x - 24, groundY + 17, 9, 4, 0, 0, 6.29); ctx.fill();
            ctx.beginPath(); ctx.ellipse(s.x + 26, groundY + 16, 7, 3.5, 0, 0, 6.29); ctx.fill();
            ctx.restore();
          });
          items.forEach(it => {
            const k = Math.max(0, Math.min(1, (it.y - 110) / (groundY - 110)));
            ctx.save();
            ctx.globalAlpha = 0.10 + k * 0.24;
            ctx.fillStyle = "#1d3d10";
            ctx.beginPath(); ctx.ellipse(it.x, groundY + 14, it.r * (0.55 + k * 0.55), 7 + k * 4, 0, 0, 6.29); ctx.fill();
            ctx.restore();
          });
          drawBasket(now);
          items.forEach(it => {
            const stretch = 1 + Math.min(0.14, it.vy / 4200);
            ctx.save();
            ctx.translate(it.x, it.y); ctx.scale(1 / Math.sqrt(stretch), stretch); ctx.translate(-it.x, -it.y);
            if (it.type === "branch") drawBranch(it.x, it.y, it.r, it.rot);
            else drawDurianBody(it.x, it.y, it.r, it.type, it.rot, now);
            ctx.restore();
            if (it.type === "rainbow" && !reduced && Math.random() < 0.5) {
              particles.push({
                x: it.x + (Math.random() - 0.5) * 34, y: it.y - 18, vx: 0, vy: -26,
                life: 0, max: 0.5, size: 3 + Math.random() * 4, rot: 0, vr: 0,
                color: ["#ffd23e", "#ff3b57", "#38b6ff", "#a855f7"][(Math.random() * 4) | 0], leaf: false
              });
            }
          });
          particles.forEach(pt => {
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - pt.life / pt.max);
            ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot);
            ctx.fillStyle = pt.color;
            if (pt.leaf) {
              ctx.beginPath(); ctx.ellipse(0, 0, pt.size, pt.size * 0.45, 0, 0, 6.29); ctx.fill();
              ctx.strokeStyle = "rgba(30,80,20,.5)"; ctx.lineWidth = 1.4;
              ctx.beginPath(); ctx.moveTo(-pt.size, 0); ctx.lineTo(pt.size, 0); ctx.stroke();
            } else {
              ctx.beginPath(); ctx.arc(0, 0, pt.size * 0.55, 0, 6.29); ctx.fill();
            }
            ctx.restore();
          });
          floats.forEach(f => {
            ctx.save();
            const pop = f.life < 0.14 ? 0.6 + (f.life / 0.14) * 0.55 : 1.15 - Math.min(0.15, (f.life - 0.14) * 0.4);
            ctx.globalAlpha = f.life > 0.65 ? Math.max(0, 1 - (f.life - 0.65) / 0.3) : 1;
            ctx.translate(f.x, f.y); ctx.scale(pop, pop);
            ctx.font = "900 " + f.size + "px ui-rounded, 'Arial Rounded MT Bold', system-ui, sans-serif";
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,251,232,.95)"; ctx.lineJoin = "round";
            ctx.strokeText(f.text, 0, 0);
            ctx.fillStyle = f.color;
            ctx.fillText(f.text, 0, 0);
            ctx.restore();
          });
          if (hurtFlash > 0) {
            ctx.save();
            ctx.globalAlpha = hurtFlash * 0.34;
            ctx.fillStyle = "#d92b3a";
            ctx.fillRect(-14, -14, W + 28, H + 28);
            ctx.restore();
          }
        }
        function loop(now) {
          const dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          if (state !== "paused") update(dt, now);
          draw(now);
          raf = requestAnimationFrame(loop);
        }

        /* ---------- input ---------- */
        function pointerX(e) {
          const r = cv.getBoundingClientRect();
          return (e.clientX - r.left) / r.width * W;
        }
        cv.addEventListener("pointerdown", e => {
          dragging = true;
          if (state === "playing") basket.tx = pointerX(e);
        });
        cv.addEventListener("pointermove", e => {
          if (state !== "playing") return;
          if (e.pointerType === "mouse" || dragging) basket.tx = pointerX(e);
        });
        const onPointerUp = () => { dragging = false; };
        window.addEventListener("pointerup", onPointerUp);
        window.addEventListener("pointercancel", onPointerUp);
        const onKeyDown = e => {
          const k = e.key.toLowerCase();
          if (k === "arrowleft" || k === "arrowright" || k === "a" || k === "d") {
            keys[k] = true;
            if (state === "playing") e.preventDefault();
          }
          if ((e.key === " " || e.key === "Enter") && state !== "playing") {
            e.preventDefault();
            if (state === "paused") resume(); else start();
          }
          if (k === "p" || e.key === "Escape") {
            if (state === "playing") showPause(); else if (state === "paused") resume();
          }
        };
        const onKeyUp = e => { keys[e.key.toLowerCase()] = false; };
        const onVis = () => { if (document.hidden) showPause(); };
        document.addEventListener("keydown", onKeyDown);
        document.addEventListener("keyup", onKeyUp);
        document.addEventListener("visibilitychange", onVis);
        document.getElementById("dPause").addEventListener("click", () => { sfx.click(); showPause(); });
        cleanup = () => {
          cancelAnimationFrame(raf);
          if (overTimer) clearTimeout(overTimer);
          window.removeEventListener("pointerup", onPointerUp);
          window.removeEventListener("pointercancel", onPointerUp);
          document.removeEventListener("keydown", onKeyDown);
          document.removeEventListener("keyup", onKeyUp);
          document.removeEventListener("visibilitychange", onVis);
        };
        reset();
        showStart();
        last = performance.now();
        raf = requestAnimationFrame(loop);
      };
