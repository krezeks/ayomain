"use strict";

/* Portal Game Semua Umur: modul game "Tangram Nusantara" (tangram).
   Satu berkas mandiri (games/tangram/index.html, tanpa CDN/library luar)
   dibuka di tab baru, pola sama seperti ARCA. Bintang hasil main
   ditulis ke store portal (ayomain.stars) agar satu sistem.
   Dimuat oleh index.html lewat games/catalog.js. */

const tangramGameUrl = new URL("tangram/", document.currentScript.src).href;
registerGame({ id: "tangram", name: "Tangram Nusantara", icon: "🧩", art: "#e9dcfb", baru: true,
  desc: "Susun 7 keping geometri jadi Kotak Batik, Joglo, Pinisi, Candi, dan Ikan.",
  cats: ["anak","keluarga"], age: "6+ tahun", mins: "±3 menit" });

BUILDERS["tangram"] = function () {
  stage.innerHTML = `
    <div style="display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center">
      <p style="max-width:34em;margin:0;color:var(--ink-soft);font-weight:700">
        Tangram Nusantara dibuka di tab baru biar layarnya lega. Susun 7 keping geometri jadi Kotak Batik, Joglo, Pinisi, Candi, dan Ikan.
      </p>
      <a class="btn btn-coral" href="${tangramGameUrl}" target="_blank" rel="noopener"
        aria-label="Buka Tangram Nusantara di tab baru">Mainkan Tangram Nusantara</a>
    </div>`;
};
