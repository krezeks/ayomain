"use strict";

/* Portal Game Semua Umur: modul game "ARCA • Penjaga Rimba" (arca).
   Arena brawler 3D satu berkas (games/arca/index.html, WebGL tanpa
   library) dibuka di tab baru agar layar landscape tetap nyaman,
   pola sama seperti Labirin Bintang versi GDevelop.
   Balance diperbaiki dari audit 26 Des 2026: musuh lebih tebal dan
   agresif, run pemain bagus ±90–150 detik, diam+tahan Serang kalah.
   Dimuat oleh index.html lewat games/catalog.js. */

const arcaGameUrl = new URL("arca/", document.currentScript.src).href;
registerGame({ id: "arca", name: "ARCA • Penjaga Rimba", icon: "⚔️", art: "#cdeeda",
  desc: "Tiga pendekar, satu kutukan! Ganti hero di tengah tempur dan taklukkan Raksasa Kala di gerbang candi.",
  cats: ["keluarga", "dewasa", "cepat"], age: "7+ tahun", mins: "±2 menit" });

BUILDERS["arca"] = function () {
  stage.innerHTML = `
    <div style="display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center">
      <p style="max-width:34em;margin:0;color:var(--ink-soft);font-weight:700">
        ARCA dibuka di tab baru dan dimainkan landscape. Gerak pakai joystick kiri,
        ketuk kartu hero untuk berganti, tahan Serang, dan elak zona merah!
      </p>
      <a class="btn btn-coral" href="${arcaGameUrl}" target="_blank" rel="noopener"
        aria-label="Buka ARCA Penjaga Rimba di tab baru">Mainkan ARCA</a>
    </div>`;
};
