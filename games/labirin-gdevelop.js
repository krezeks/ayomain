"use strict";
const gdevelopGameUrl = new URL("../gdevelop/labirin-bintang/dist/", document.currentScript.src).href;
registerGame({ id: "labirin-gdevelop", name: "Labirin Bintang Kiko: GDevelop", icon: "🧭", art: "#d9f4cf",
  desc: "Versi GDevelop dari Labirin Bintang Kiko, dengan tiga bintang dan labirin baru setiap kali bermain.",
  cats: ["anak", "keluarga", "cepat"], age: "6+ tahun", mins: "2–4 menit" });
BUILDERS["labirin-gdevelop"] = function () {
  stage.innerHTML = `
    <div style="display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center">
      <p style="max-width:34em;margin:0;color:var(--ink-soft);font-weight:700">
        Versi GDevelop dibuka di tab baru agar area bermain tetap nyaman di ponsel maupun komputer.
      </p>
      <a class="btn btn-coral" href="${gdevelopGameUrl}" target="_blank" rel="noopener"
        aria-label="Buka Labirin Bintang Kiko versi GDevelop di tab baru">Mainkan versi GDevelop</a>
    </div>`;
};
