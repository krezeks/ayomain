"use strict";

/* Portal Game Semua Umur: modul game "Congklak Nusantara" (congklak).
   Satu berkas mandiri (games/congklak/index.html, tanpa CDN/library luar)
   dibuka di tab baru, pola sama seperti ARCA. Bintang hasil main
   ditulis ke store portal (ayomain.stars) agar satu sistem.
   Dimuat oleh index.html lewat games/catalog.js. */

const congklakGameUrl = new URL("congklak/", document.currentScript.src).href;
registerGame({ id: "congklak", name: "Congklak Nusantara", icon: "🐚", art: "#f7e3c3", baru: true,
  desc: "Permainan papan tradisional: sebar biji, masuk lumbung main lagi, tembak lawan. Lawan Kiko atau berdua satu layar!",
  cats: ["anak","keluarga"], age: "6+ tahun", mins: "±3 menit" });

BUILDERS["congklak"] = function () {
  stage.innerHTML = `
    <div style="display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center">
      <p style="max-width:34em;margin:0;color:var(--ink-soft);font-weight:700">
        Congklak Nusantara dibuka di tab baru biar layarnya lega. Permainan papan tradisional: sebar biji, masuk lumbung main lagi, tembak lawan. Lawan Kiko atau berdua satu layar!
      </p>
      <a class="btn btn-coral" href="${congklakGameUrl}" target="_blank" rel="noopener"
        aria-label="Buka Congklak Nusantara di tab baru">Mainkan Congklak Nusantara</a>
    </div>`;
};
