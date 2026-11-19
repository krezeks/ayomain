gdjs.LabirinCode = {};
gdjs.LabirinCode.localVariables = [];
gdjs.LabirinCode.idToCallbackMap = new Map();


gdjs.LabirinCode.userFunc0x831350 = function GDJSInlineCode(runtimeScene) {
"use strict";
if (!globalThis.LabirinBintang) {
  const LabirinBintang = (() => {
    const SIZE = 15;
    const TILE = 32;
    const CANVAS = SIZE * TILE;
    const DIRECTIONS = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  
    function getViewportRect(visualViewport, documentElement, innerWidth, innerHeight) {
      const clientWidth = documentElement.clientWidth || innerWidth;
      const clientHeight = documentElement.clientHeight || innerHeight;
      const width = visualViewport?.width ? Math.min(visualViewport.width, clientWidth) : clientWidth;
      const height = visualViewport?.height ? Math.min(visualViewport.height, clientHeight) : clientHeight;
      return {
        left: Number.isFinite(visualViewport?.offsetLeft) ? visualViewport.offsetLeft : 0,
        top: Number.isFinite(visualViewport?.offsetTop) ? visualViewport.offsetTop : 0,
        width,
        height
      };
    }
  
    function hideGDevelopRendererSurface(body, gameBoard) {
      const rendererCanvas = Array.from(body.children).find((child) => child.tagName === "CANVAS" && child !== gameBoard);
      if (!rendererCanvas) return () => {};
      const rendererLayer = rendererCanvas.nextElementSibling;
      const elements = [rendererCanvas];
      if (rendererLayer?.tagName === "DIV" && rendererLayer.style?.pointerEvents === "none") elements.push(rendererLayer);
      const previousStates = elements.map((element) => ({
        element,
        hidden: element.hidden,
        ariaHidden: element.getAttribute("aria-hidden")
      }));
      elements.forEach((element) => {
        element.hidden = true;
        element.setAttribute("aria-hidden", "true");
      });
      return () => {
        previousStates.forEach(({ element, hidden, ariaHidden }) => {
          element.hidden = hidden;
          if (ariaHidden === null) element.removeAttribute("aria-hidden");
          else element.setAttribute("aria-hidden", ariaHidden);
        });
      };
    }
  
    function shuffled(items, random) {
      const copy = items.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.min(i, Math.floor(random() * (i + 1)));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }
  
    function createMaze(size = SIZE, random = Math.random) {
      if (!Number.isInteger(size) || size < 5 || size % 2 === 0) {
        throw new RangeError("Ukuran labirin harus bilangan ganjil minimal 5.");
      }
      const maze = Array.from({ length: size }, () => Array(size).fill(true));
      const stack = [[1, 1]];
      maze[1][1] = false;
      while (stack.length) {
        const [x, y] = stack[stack.length - 1];
        const neighbors = shuffled(DIRECTIONS, random)
          .map(([dx, dy]) => [x + dx * 2, y + dy * 2, dx, dy])
          .filter(([nx, ny]) => nx > 0 && ny > 0 && nx < size - 1 && ny < size - 1 && maze[ny][nx]);
        if (!neighbors.length) {
          stack.pop();
          continue;
        }
        const [nx, ny, dx, dy] = neighbors[0];
        maze[y + dy][x + dx] = false;
        maze[ny][nx] = false;
        stack.push([nx, ny]);
      }
      return maze;
    }
  
    function createGame(random = Math.random, size = SIZE) {
      const maze = createMaze(size, random);
      const goal = { x: size - 2, y: size - 2 };
      const spots = [];
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          if (!maze[y][x] && !(x === 1 && y === 1) && !(x === goal.x && y === goal.y)) {
            spots.push({ x, y });
          }
        }
      }
      const treasures = shuffled(spots, random).slice(0, 3).map((point) => ({ ...point, collected: false }));
      return { size, maze, player: { x: 1, y: 1 }, goal, treasures, steps: 0, finished: false };
    }
  
    function collectedCount(game) {
      return game.treasures.filter((treasure) => treasure.collected).length;
    }
  
    function move(game, dx, dy) {
      if (game.finished || Math.abs(dx) + Math.abs(dy) !== 1) {
        return { moved: false, collected: false, won: game.finished };
      }
      const x = game.player.x + dx;
      const y = game.player.y + dy;
      if (x < 0 || y < 0 || x >= game.size || y >= game.size || game.maze[y][x]) {
        return { moved: false, collected: false, won: false };
      }
      game.player = { x, y };
      game.steps += 1;
      const treasure = game.treasures.find((item) => !item.collected && item.x === x && item.y === y);
      if (treasure) treasure.collected = true;
      const won = x === game.goal.x && y === game.goal.y && collectedCount(game) === 3;
      if (won) game.finished = true;
      return { moved: true, collected: Boolean(treasure), won };
    }
  
    function scoreForSteps(steps) {
      return steps <= 45 ? 3 : steps <= 65 ? 2 : 1;
    }
  
    function drawStar(ctx, cx, cy, radius) {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const angle = -Math.PI / 2 + i * Math.PI / 5;
        const pointRadius = i % 2 === 0 ? radius : radius * 0.45;
        const x = cx + Math.cos(angle) * pointRadius;
        const y = cy + Math.sin(angle) * pointRadius;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = "#ffc928";
      ctx.fill();
      ctx.strokeStyle = "#a96412";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  
    function drawFox(ctx, cx, cy) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = "#e98236";
      ctx.beginPath();
      ctx.moveTo(-5, 6);
      ctx.quadraticCurveTo(-14, 3, -12, -4);
      ctx.quadraticCurveTo(-5, -2, -3, 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-7, -4);
      ctx.lineTo(-9, -13);
      ctx.lineTo(-1, -8);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(2, -8);
      ctx.lineTo(9, -13);
      ctx.lineTo(7, -3);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff0d9";
      ctx.beginPath();
      ctx.ellipse(3, 3, 4.5, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#243544";
      ctx.beginPath();
      ctx.arc(2, -1, 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(7, 3, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  
    function drawHome(ctx, cx, cy, unlocked) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = unlocked ? "#fff0bc" : "#d9d7c8";
      ctx.fillRect(-10, -3, 20, 14);
      ctx.fillStyle = unlocked ? "#ec7653" : "#77746d";
      ctx.beginPath();
      ctx.moveTo(-13, -2);
      ctx.lineTo(0, -14);
      ctx.lineTo(13, -2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = unlocked ? "#74482d" : "#55534e";
      ctx.fillRect(-3, 3, 6, 8);
      ctx.restore();
    }
  
    function mount() {
      const style = document.createElement("style");
      style.textContent = `
        html, body { margin: 0; min-width: 320px; min-height: 100%; font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
        #lb-root, #lb-root * { box-sizing: border-box; }
        #lb-root { position: fixed; inset: 0; z-index: 2147483000; display: grid; place-items: center; overflow: auto; overscroll-behavior: contain; padding: max(12px, env(safe-area-inset-top)) 14px max(14px, env(safe-area-inset-bottom)); background: #fff9e9; color: #243544; }
        .lb-card { width: min(100%, 520px); margin: auto; display: flex; flex-direction: column; align-items: center; gap: 12px; }
        .lb-heading { width: 100%; text-align: center; }
        .lb-heading h1 { margin: 0 0 4px; color: #285c42; font-size: clamp(1.45rem, 5vw, 2rem); line-height: 1.15; }
        .lb-heading p { max-width: 38em; margin: 0 auto; color: #405a49; font-size: .98rem; line-height: 1.4; }
        .lb-hud { width: min(100%, 480px); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; font-size: 1rem; }
        .lb-stat { padding: 7px 11px; border: 2px solid #397b58; border-radius: 10px; background: #fffdf4; }
        .lb-board { display: block; width: min(100%, 480px); height: auto; aspect-ratio: 1; border: 3px solid #285c42; border-radius: 14px; background: #fff9e9; box-shadow: 0 3px 0 #c8b99b; touch-action: none; }
        .lb-hint { min-height: 2.8em; width: min(100%, 480px); margin: 0; text-align: center; color: #344c3b; font-weight: 650; line-height: 1.4; }
        .lb-controls { display: grid; grid-template-columns: repeat(3, 58px); grid-template-rows: repeat(2, 52px); gap: 6px; justify-items: center; align-items: center; }
        .lb-button { min-width: 52px; min-height: 48px; border: 2px solid #285c42; border-radius: 10px; background: #397b58; color: #fff; font: inherit; font-size: 1.05rem; font-weight: 750; cursor: pointer; touch-action: manipulation; }
        .lb-button:hover { background: #285c42; }
        .lb-button:active { transform: translateY(1px); background: #204832; }
        .lb-button:focus-visible { outline: 3px solid #a96412; outline-offset: 3px; }
        .lb-reset { min-width: 150px; padding: 10px 16px; border-color: #9f452f; background: #b84f35; }
        .lb-reset:hover { background: #963d28; }
        .lb-help { width: min(100%, 480px); margin: 0; color: #405a49; text-align: center; font-size: .88rem; }
        @media (max-height: 720px) and (min-width: 520px) { #lb-root { place-items: start center; } .lb-card { gap: 8px; } .lb-board { width: min(100%, 400px); } }
        @media (prefers-reduced-motion: reduce) { .lb-button:active { transform: none; } }
      `;
      document.head.appendChild(style);
      const root = document.getElementById("lb-root") || document.createElement("main");
      root.id = "lb-root";
      root.setAttribute("aria-label", "Permainan Labirin Bintang Kiko");
      root.innerHTML = `
        <section class="lb-card">
          <header class="lb-heading">
            <h1 id="lb-title">Labirin Bintang Kiko</h1>
            <p>Bantu Kiko mengumpulkan tiga bintang, lalu temukan jalan pulang.</p>
          </header>
          <div class="lb-hud" aria-label="Status permainan">
            <span class="lb-stat">Bintang: <b id="lb-stars">0/3</b></span>
            <span class="lb-stat">Langkah: <b id="lb-steps">0</b></span>
          </div>
          <canvas class="lb-board" id="lb-board" width="${CANVAS}" height="${CANVAS}" tabindex="0" role="img" aria-label="Labirin baru. Kumpulkan tiga bintang dan masuk ke rumah."></canvas>
          <p class="lb-hint" id="lb-hint" aria-live="polite">Gunakan tombol arah, panah atau WASD, atau usap labirin.</p>
          <div class="lb-controls" role="group" aria-label="Tombol arah">
            <span></span><button class="lb-button" type="button" data-move="up" aria-label="Atas">▲</button><span></span>
            <button class="lb-button" type="button" data-move="left" aria-label="Kiri">◀</button>
            <button class="lb-button" type="button" data-move="down" aria-label="Bawah">▼</button>
            <button class="lb-button" type="button" data-move="right" aria-label="Kanan">▶</button>
          </div>
          <button class="lb-button lb-reset" id="lb-reset" type="button">Labirin Baru</button>
          <p class="lb-help">Kiko mulai di pojok kiri atas. Rumah ada di pojok kanan bawah.</p>
        </section>`;
      document.body.appendChild(root);
      const visualViewport = window.visualViewport;
      const syncRootToViewport = () => {
        const bounds = getViewportRect(visualViewport, document.documentElement, window.innerWidth, window.innerHeight);
        root.style.left = `${bounds.left}px`;
        root.style.top = `${bounds.top}px`;
        root.style.right = "auto";
        root.style.bottom = "auto";
        root.style.width = `${bounds.width}px`;
        root.style.height = `${bounds.height}px`;
      };
      syncRootToViewport();
      window.addEventListener("resize", syncRootToViewport, { passive: true });
      if (visualViewport) {
        visualViewport.addEventListener("resize", syncRootToViewport, { passive: true });
        visualViewport.addEventListener("scroll", syncRootToViewport, { passive: true });
      }
      document.title = "Labirin Bintang Kiko | Ayomain";
      const canvas = root.querySelector("#lb-board");
      const restoreRendererSurface = hideGDevelopRendererSurface(document.body, canvas);
      const ctx = canvas.getContext("2d");
      const starsEl = root.querySelector("#lb-stars");
      const stepsEl = root.querySelector("#lb-steps");
      const hintEl = root.querySelector("#lb-hint");
      const titleEl = root.querySelector("#lb-title");
      let game = createGame();
      let swipeStart = null;
  
      function draw() {
        ctx.fillStyle = "#fff9e9";
        ctx.fillRect(0, 0, CANVAS, CANVAS);
        for (let y = 0; y < SIZE; y++) {
          for (let x = 0; x < SIZE; x++) {
            const px = x * TILE;
            const py = y * TILE;
            if (game.maze[y][x]) {
              ctx.fillStyle = (x + y) % 2 ? "#397b58" : "#347451";
              ctx.fillRect(px, py, TILE, TILE);
              ctx.fillStyle = "rgba(255,255,255,.1)";
              ctx.fillRect(px + 4, py + 4, TILE - 8, 2);
            } else {
              ctx.fillStyle = (x + y) % 2 ? "#f7f3df" : "#fff9e9";
              ctx.fillRect(px, py, TILE, TILE);
              ctx.strokeStyle = "rgba(121,154,99,.14)";
              ctx.strokeRect(px + .5, py + .5, TILE - 1, TILE - 1);
            }
          }
        }
        drawHome(ctx, game.goal.x * TILE + TILE / 2, game.goal.y * TILE + TILE / 2, collectedCount(game) === 3);
        game.treasures.forEach((treasure) => {
          if (!treasure.collected) drawStar(ctx, treasure.x * TILE + TILE / 2, treasure.y * TILE + TILE / 2, 10);
        });
        drawFox(ctx, game.player.x * TILE + TILE / 2, game.player.y * TILE + TILE / 2);
        starsEl.textContent = `${collectedCount(game)}/3`;
        stepsEl.textContent = String(game.steps);
      }
  
      function setHint(text) {
        hintEl.textContent = text;
      }
  
      function playMove(dx, dy) {
        if (game.finished) return;
        const result = move(game, dx, dy);
        if (!result.moved) {
          setHint("Jalan buntu di sana. Coba arah lain, ya!");
          return;
        }
        const count = collectedCount(game);
        if (result.collected) {
          setHint(`Kiko menemukan bintang! Sudah ${count} dari 3. Terus cari, ya!`);
        } else if (game.player.x === game.goal.x && game.player.y === game.goal.y && count < 3) {
          setHint(`Rumahnya sudah terlihat! Cari ${3 - count} bintang lagi dulu.`);
        } else if (result.won) {
          const medals = scoreForSteps(game.steps);
          titleEl.textContent = "Kiko Pulang!";
          setHint(`Kiko mengumpulkan 3 bintang dan sampai rumah dalam ${game.steps} langkah. Nilai: ${medals} bintang.`);
        } else {
          setHint("Bagus, terus ikuti jalan setapak!");
        }
        draw();
      }
  
      function resetGame() {
        game = createGame();
        titleEl.textContent = "Labirin Bintang Kiko";
        canvas.setAttribute("aria-label", "Labirin baru. Kumpulkan tiga bintang dan masuk ke rumah.");
        setHint("Gunakan tombol arah, panah atau WASD, atau usap labirin.");
        draw();
        canvas.focus({ preventScroll: true });
      }
  
      function onKeyDown(event) {
        if (event.target && event.target.closest && event.target.closest("input, textarea, select, [contenteditable='true']")) return;
        const directions = {
          arrowup: [0, -1], w: [0, -1],
          arrowdown: [0, 1], s: [0, 1],
          arrowleft: [-1, 0], a: [-1, 0],
          arrowright: [1, 0], d: [1, 0]
        };
        const direction = directions[event.key.toLowerCase()];
        if (!direction) return;
        event.preventDefault();
        playMove(direction[0], direction[1]);
      }
  
      function onPointerDown(event) {
        swipeStart = { x: event.clientX, y: event.clientY };
      }
  
      function onPointerUp(event) {
        if (!swipeStart) return;
        const dx = event.clientX - swipeStart.x;
        const dy = event.clientY - swipeStart.y;
        swipeStart = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
        if (Math.abs(dx) > Math.abs(dy)) playMove(dx > 0 ? 1 : -1, 0);
        else playMove(0, dy > 0 ? 1 : -1);
      }
  
      const buttonDirections = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
      root.querySelectorAll("[data-move]").forEach((button) => {
        button.addEventListener("click", () => {
          const direction = buttonDirections[button.dataset.move];
          playMove(direction[0], direction[1]);
          canvas.focus({ preventScroll: true });
        });
      });
      root.querySelector("#lb-reset").addEventListener("click", resetGame);
      canvas.addEventListener("pointerdown", onPointerDown);
      canvas.addEventListener("pointerup", onPointerUp);
      document.addEventListener("keydown", onKeyDown);
      draw();
      canvas.focus({ preventScroll: true });
      return () => {
        document.removeEventListener("keydown", onKeyDown);
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("pointerup", onPointerUp);
        window.removeEventListener("resize", syncRootToViewport);
        if (visualViewport) {
          visualViewport.removeEventListener("resize", syncRootToViewport);
          visualViewport.removeEventListener("scroll", syncRootToViewport);
        }
        root.remove();
        restoreRendererSurface();
        style.remove();
      };
    }
  
    return { SIZE, createMaze, createGame, collectedCount, move, scoreForSteps, getViewportRect, hideGDevelopRendererSurface, mount };
  })();
  
  globalThis.LabirinBintang = LabirinBintang;
}
if (!runtimeScene.__labirinBintangMounted) {
  runtimeScene.__labirinBintangMounted = true;
  globalThis.LabirinBintang.mount();
}
};
gdjs.LabirinCode.eventsList0 = function(runtimeScene) {

{


gdjs.LabirinCode.userFunc0x831350(runtimeScene);

}


};

gdjs.LabirinCode.func = function(runtimeScene) {
runtimeScene.getOnceTriggers().startNewFrame();


gdjs.LabirinCode.eventsList0(runtimeScene);


return;

}

gdjs['LabirinCode'] = gdjs.LabirinCode;
