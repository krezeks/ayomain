# Labirin Bintang Kiko dengan GDevelop

Versi GDevelop ini mempertahankan acuan mekanik dari `games/labirin.js`: labirin acak, tiga bintang, rumah sebagai pintu keluar, hitungan langkah, dan nilai akhir berdasarkan langkah.

## Berkas utama

- `game.json` adalah proyek native yang dapat dibuka di GDevelop.
- `src/labirin.js` berisi logika dan tampilan game dalam JavaScript yang dipakai oleh event GDevelop.
- `project-template.json` menyimpan pengaturan proyek dan scene.
- `dist/` berisi ekspor HTML5 yang dipakai oleh GitHub Pages.
- `web-shell.html` adalah halaman pembuka yang menjaga zoom ponsel tetap aktif dan tidak meminta favicon yang tidak tersedia.

Untuk mengubah game, edit `src/labirin.js`, lalu jalankan `npm run build`. Buka ulang `game.json` di GDevelop untuk melihat event JavaScript yang diperbarui. Jika event diedit langsung di editor, perubahan berikutnya pada `src/labirin.js` dan perintah build akan mengganti event tersebut.

## Tes dan ekspor

```bash
npm test
npm run build
```

Di GDevelop, buka `game.json`, lalu pilih **File > Export > Publish on Stores > Web** dan ekspor ke folder `dist/`. Sesudah ekspor, jalankan:

```bash
npm run prepare:export
```

Langkah terakhir memasang `web-shell.html` sebagai `dist/index.html`; file runtime GDevelop lainnya tetap berasal dari ekspor.

Untuk uji lokal, jalankan server statis dari folder ini:

```bash
python3 -m http.server 8000 -d dist
```

Lalu buka `http://localhost:8000`.

## Kontrol

Gunakan tombol arah di layar, tombol panah atau WASD, atau usap papan labirin. Kumpulkan tiga bintang sebelum masuk ke rumah. Tombol **Labirin Baru** mengatur ulang permainan.


## Arah desain

Dibaca sebagai game labirin 2D untuk anak usia 6+ dan keluarga, memakai bahasa visual Ayomain yang sudah ada: jalur krem, dinding hijau, bintang keemasan, dan Kiko. Dials: ENERGY 2 / RHYTHM 1 / MOTION 1.

- Palet hijau dan krem mempertahankan identitas game Labirin asli; emas menandai bintang yang perlu dikumpulkan.
- Satu kolom menaruh papan, status, tombol arah, lalu tombol labirin baru dalam urutan bermain yang jelas dan mudah dijangkau di ponsel.
- Font sistem dipakai agar teks tetap terbaca tanpa font eksternal atau permintaan jaringan tambahan.
- Kiko, rumah, dan bintang digambar sebagai bentuk Canvas sederhana karena semuanya adalah objek permainan yang sudah ada di Labirin asli.
- Ikon kompas di katalog menandai permainan mencari jalan; gerak dekoratif dibatasi agar tetap sesuai fokus bermain.
