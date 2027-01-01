"use strict";

/* Portal Game Semua Umur: modul game "Gabung Buah Nusantara" (gabung-buah).
   Satu berkas mandiri (games/gabung-buah/index.html, tanpa CDN/library luar)
   dibuka di tab baru, pola sama seperti ARCA. Bintang hasil main
   ditulis ke store portal (ayomain.stars) agar satu sistem.
   Dimuat oleh index.html lewat games/catalog.js. */

const gabungbuahGameUrl = new URL("gabung-buah/", document.currentScript.src).href;
registerGame({ id: "gabung-buah", name: "Gabung Buah Nusantara", icon: "🍉", art: "#ffe3c2", baru: true,
  desc: "Jatuhkan buah lokal dan gabungkan yang sama, dari Duku sampai Durian Raja!",
  cats: ["anak","keluarga","cepat"], age: "5+ tahun", mins: "±2 menit" });

BUILDERS["gabung-buah"] = function () {
  stage.innerHTML = `
    <div style="display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center">
      <p style="max-width:34em;margin:0;color:var(--ink-soft);font-weight:700">
        Gabung Buah Nusantara dibuka di tab baru biar layarnya lega. Jatuhkan buah lokal dan gabungkan yang sama, dari Duku sampai Durian Raja!
      </p>
      <a class="btn btn-coral" href="${gabungbuahGameUrl}" target="_blank" rel="noopener"
        aria-label="Buka Gabung Buah Nusantara di tab baru">Mainkan Gabung Buah Nusantara</a>
    </div>`;
};
