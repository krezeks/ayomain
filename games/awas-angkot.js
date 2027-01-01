"use strict";

/* Portal Game Semua Umur: modul game "Awas Angkot!" (awas-angkot).
   Satu berkas mandiri (games/awas-angkot/index.html, tanpa CDN/library luar)
   dibuka di tab baru, pola sama seperti ARCA. Bintang hasil main
   ditulis ke store portal (ayomain.stars) agar satu sistem.
   Dimuat oleh index.html lewat games/catalog.js. */

const awasangkotGameUrl = new URL("awas-angkot/", document.currentScript.src).href;
registerGame({ id: "awas-angkot", name: "Awas Angkot!", icon: "🚐", art: "#cdeafd", baru: true,
  desc: "Bantu Kiko menyeberangi jalan penuh angkot, bajaj, rel kereta, dan rakit sungai.",
  cats: ["anak","cepat"], age: "5+ tahun", mins: "±2 menit" });

BUILDERS["awas-angkot"] = function () {
  stage.innerHTML = `
    <div style="display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center">
      <p style="max-width:34em;margin:0;color:var(--ink-soft);font-weight:700">
        Awas Angkot! dibuka di tab baru biar layarnya lega. Bantu Kiko menyeberangi jalan penuh angkot, bajaj, rel kereta, dan rakit sungai.
      </p>
      <a class="btn btn-coral" href="${awasangkotGameUrl}" target="_blank" rel="noopener"
        aria-label="Buka Awas Angkot! di tab baru">Mainkan Awas Angkot!</a>
    </div>`;
};
