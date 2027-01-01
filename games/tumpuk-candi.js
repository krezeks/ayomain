"use strict";

/* Portal Game Semua Umur: modul game "Tumpuk Candi & Kue" (tumpuk-candi).
   Satu berkas mandiri (games/tumpuk-candi/index.html, tanpa CDN/library luar)
   dibuka di tab baru, pola sama seperti ARCA. Bintang hasil main
   ditulis ke store portal (ayomain.stars) agar satu sistem.
   Dimuat oleh index.html lewat games/catalog.js. */

const tumpukcandiGameUrl = new URL("tumpuk-candi/", document.currentScript.src).href;
registerGame({ id: "tumpuk-candi", name: "Tumpuk Candi & Kue", icon: "🗼", art: "#ffe9bd", baru: true,
  desc: "Ketuk di momen pas untuk menumpuk blok Candi atau Kue Lapis setinggi langit!",
  cats: ["anak","cepat"], age: "4+ tahun", mins: "±2 menit" });

BUILDERS["tumpuk-candi"] = function () {
  stage.innerHTML = `
    <div style="display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center">
      <p style="max-width:34em;margin:0;color:var(--ink-soft);font-weight:700">
        Tumpuk Candi & Kue dibuka di tab baru biar layarnya lega. Ketuk di momen pas untuk menumpuk blok Candi atau Kue Lapis setinggi langit!
      </p>
      <a class="btn btn-coral" href="${tumpukcandiGameUrl}" target="_blank" rel="noopener"
        aria-label="Buka Tumpuk Candi & Kue di tab baru">Mainkan Tumpuk Candi & Kue</a>
    </div>`;
};
