# PixelPress

Aplikasi web untuk mengolah gambar langsung di browser: kompres, resize, crop, dan konversi format. Semua proses memakai Canvas API dan berjalan lokal — gambar tidak dikirim ke server.

## Cara menjalankan

Butuh Node.js 18 atau lebih baru. ES module memerlukan server lokal (tidak bisa dibuka lewat `file://`).

```bash
node serve.mjs
```

Buka http://localhost:5173 di Chrome, Edge, Firefox, atau Safari versi terbaru.

Alternatif tanpa file `serve.mjs`:

```bash
npx serve .
```

Atau gunakan ekstensi Live Server di editor Anda.

## Fitur

- **Upload**: pilih file atau drag-and-drop ke mana saja di halaman, maksimal 25 MB per file dan 20 file per antrean. Format JPG, PNG, WebP. Validasi tipe, ukuran, dan keberhasilan decoding.
- **Compress**: slider kualitas 10–100%, preset Low/Balanced/High, info ukuran sebelum–sesudah dan persentase penghematan. Peringatan jika hasil tidak lebih kecil (umum untuk PNG).
- **Resize**: lebar/tinggi dalam piksel, kunci rasio aspek, preset 256, 512, 1080, dan 1920, metode Smooth/Sharp, batas 8192 px per sisi.
- **Crop**: area crop yang bisa diseret dan diubah ukurannya, rasio Free, 1:1, 4:3, 3:2, 16:9, 9:16, rotate 90°, reset.
- **Convert**: output JPG/PNG/WebP dengan kualitas dan warna latar untuk JPG. File dikodekan ulang, bukan ganti ekstensi.
- **Preview**: perbandingan Before/After dengan slider, dimensi dan ukuran file asli vs hasil.
- **Batch**: proses semua gambar dengan pengaturan yang sama, status per file (Menunggu/Memproses/Selesai/Gagal), unduh per file atau semua hasil.
- **Lainnya**: tema terang/gelap (tersimpan di browser), layout responsif desktop–tablet–mobile, hapus file atau seluruh sesi, object URL dilepas saat gambar dihapus.

## Struktur proyek

```
index.html          Struktur halaman (hero, alat, workspace, antrean)
css/styles.css      Tema terang/gelap dan layout responsif
js/app.js           Controller: antrean, pengaturan, proses, preview, unduh
js/files.js         Validasi dan decoding file
js/operations.js    Kompresi, resize, crop, konversi (Canvas + toBlob)
js/crop.js          Editor crop interaktif (geser, ubah ukuran, rasio, rotasi)
js/utils.js         Helper format, batas ukuran, konversi blob
serve.mjs           Server statis kecil tanpa dependensi
```

## Catatan

- Metadata (EXIF) hilang karena semua hasil dikodekan ulang lewat canvas. File asli tidak pernah diubah.
- Kualitas kompresi hanya berlaku untuk JPG dan WebP. Browser tidak memakai parameter kualitas untuk PNG.
- Crop diterapkan per gambar; pilih gambar lain di antrean untuk crop berikutnya.
- "Unduh semua" mengunduh setiap hasil satu per satu. Arsip ZIP belum dibuat.

## Belum termasuk

Login/akun, backend, penyimpanan permanen, riwayat pekerjaan, arsip ZIP, format AVIF/GIF, dan PWA.
