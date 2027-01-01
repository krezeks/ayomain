"use strict";

/* Portal Game Semua Umur: modul game "Jaga Kebun Kiko" (jaga-kebun).
   Satu berkas mandiri (games/jaga-kebun/index.html, tanpa CDN/library luar)
   dibuka di tab baru, pola sama seperti ARCA. Bintang hasil main
   ditulis ke store portal (ayomain.stars) agar satu sistem.
   Dimuat oleh index.html lewat games/catalog.js. */

const jagakebunGameUrl = new URL("jaga-kebun/", document.currentScript.src).href;
registerGame({ id: "jaga-kebun", name: "Jaga Kebun Kiko", icon: "🛡️", art: "#d9f2d0", baru: true,
  desc: "Pasang Ketapel, Semprot Air, Kentongan, dan Petasan untuk menghalau 8 gelombang monyet pencuri panen.",
  cats: ["keluarga","dewasa"], age: "7+ tahun", mins: "±3 menit" });

BUILDERS["jaga-kebun"] = function () {
  stage.innerHTML = `
    <div style="display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center">
      <p style="max-width:34em;margin:0;color:var(--ink-soft);font-weight:700">
        Jaga Kebun Kiko dibuka di tab baru biar layarnya lega. Pasang Ketapel, Semprot Air, Kentongan, dan Petasan untuk menghalau 8 gelombang monyet pencuri panen.
      </p>
      <a class="btn btn-coral" href="${jagakebunGameUrl}" target="_blank" rel="noopener"
        aria-label="Buka Jaga Kebun Kiko di tab baru">Mainkan Jaga Kebun Kiko</a>
    </div>`;
};
