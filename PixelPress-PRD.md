# Product Requirements Document (PRD)

# PixelPress

**Versi:** 1.0\
**Jenis Produk:** Aplikasi web untuk pengolahan gambar\
**Fokus:** Kompresi, resize, crop, dan konversi format gambar

------------------------------------------------------------------------

## 1. Ringkasan Produk

PixelPress adalah aplikasi web yang membantu pengguna mengolah gambar
dengan cepat, mudah, dan praktis langsung dari browser. Pengguna dapat
memperkecil ukuran file gambar, mengubah dimensi, memotong area gambar,
serta mengonversi gambar ke format lain tanpa harus menggunakan aplikasi
editing yang kompleks.

PixelPress harus memiliki antarmuka yang sederhana, modern, responsif,
dan mudah dipahami oleh pengguna pemula maupun pengguna yang sudah
terbiasa mengolah gambar.

## 2. Tujuan Produk

1.  Memudahkan pengguna mengoptimalkan ukuran file gambar.
2.  Menyediakan alat pengubahan dimensi dan pemotongan gambar.
3.  Memungkinkan konversi antarformat gambar yang umum digunakan.
4.  Menampilkan hasil dan perbandingan sebelum pengguna mengunduhnya.
5.  Menjaga proses pengolahan tetap sederhana dan sebisa mungkin
    dilakukan secara lokal di browser.

## 3. Target Pengguna

-   Pelajar dan mahasiswa yang perlu mengunggah gambar dengan batas
    ukuran tertentu.
-   Pemilik website atau toko online yang perlu mengoptimalkan gambar.
-   Desainer dan content creator yang membutuhkan pengolahan gambar
    sederhana.
-   Pengguna umum yang ingin mengubah ukuran, format, atau dimensi
    gambar tanpa memasang aplikasi.

## 4. Ruang Lingkup

### Termasuk dalam versi awal (MVP)

-   Upload gambar.
-   Kompresi gambar.
-   Resize gambar.
-   Crop gambar.
-   Konversi format gambar.
-   Preview hasil.
-   Perbandingan gambar asli dan hasil.
-   Unduh hasil pengolahan.
-   Pengolahan beberapa gambar sekaligus (batch) jika memungkinkan tanpa
    mengorbankan stabilitas.

### Tidak wajib untuk versi awal

-   Akun pengguna dan login.
-   Penyimpanan gambar permanen di server.
-   Fitur editing lanjutan seperti layer, filter kompleks, retouch, atau
    manipulasi objek.
-   Sinkronisasi cloud.

## 5. Fitur dan Kebutuhan Fungsional

### 5.1 Dashboard / Halaman Utama

-   Menampilkan nama dan identitas PixelPress.
-   Menampilkan deskripsi singkat fungsi aplikasi.
-   Menyediakan area upload yang jelas.
-   Menyediakan tombol untuk memilih gambar dari perangkat.
-   Mendukung drag-and-drop file ke area upload.
-   Menampilkan daftar alat: Compress, Resize, Crop, dan Convert.
-   Menampilkan batasan format dan ukuran file yang didukung.

### 5.2 Upload Gambar

-   Pengguna dapat memilih satu atau beberapa gambar.
-   Pengguna dapat menyeret dan melepaskan gambar ke area upload.
-   Tampilkan nama file, format, ukuran file, dan dimensi gambar.
-   Sediakan tombol untuk menghapus file dari antrean.
-   Validasi tipe file dan ukuran file.
-   Tampilkan pesan kesalahan yang mudah dipahami jika file tidak
    didukung atau gagal dibaca.
-   Jangan mengubah file asli pengguna.

Format input minimum: JPG/JPEG, PNG, dan WebP. Format tambahan seperti
GIF dapat dipertimbangkan dengan batasan yang dijelaskan pada UI.

### 5.3 Image Compressor

Tujuan: mengurangi ukuran file gambar dengan tetap menjaga kualitas
visual.

Pengaturan yang harus tersedia: - Slider atau pilihan tingkat kualitas,
misalnya 10--100%. - Preset kualitas: Low, Balanced, dan High. -
Informasi ukuran file sebelum dan sesudah kompresi. - Informasi
persentase penghematan ukuran. - Preview hasil kompresi. - Tombol untuk
mengunduh hasil. - Opsi mempertahankan atau menghapus metadata jika
teknologi yang digunakan mendukungnya.

Ketentuan: - Jangan menjanjikan ukuran hasil tertentu karena hasil
kompresi bergantung pada gambar dan format. - Untuk JPEG dan WebP,
sediakan pengaturan kualitas. - Untuk PNG, jelaskan bahwa kompresi
mungkin tidak selalu menghasilkan pengurangan ukuran yang besar. - Jika
hasil justru lebih besar, beri informasi kepada pengguna.

### 5.4 Image Resizer

Tujuan: mengubah lebar dan tinggi gambar.

Pengaturan yang harus tersedia: - Input lebar (width) dalam piksel. -
Input tinggi (height) dalam piksel. - Opsi mengunci rasio aspek
(Maintain aspect ratio). - Preset ukuran umum, misalnya: - 256 × 256 -
512 × 512 - 1080 × 1080 - 1920 × 1080 - Pilihan metode resize jika
tersedia, seperti Smooth atau Sharp. - Preview dimensi hasil. - Tombol
Reset dan Apply. - Tombol unduh hasil.

Ketentuan: - Jika rasio aspek dikunci, perubahan lebar atau tinggi harus
menyesuaikan nilai lainnya secara otomatis. - Validasi agar lebar dan
tinggi berupa angka positif dan tidak melewati batas maksimum yang
ditentukan aplikasi. - Jangan memperbesar gambar secara diam-diam; jika
pengguna memperbesar gambar, proses harus mengikuti nilai yang
dimasukkan.

### 5.5 Image Cropper

Tujuan: memotong bagian tertentu dari gambar.

Pengaturan yang harus tersedia: - Area crop yang dapat digeser dan
diubah ukurannya. - Preview gambar secara langsung. - Rasio crop: Free,
1:1, 4:3, 3:2, 16:9, dan 9:16. - Kontrol untuk mengatur posisi dan
ukuran crop. - Tombol Rotate 90° dan Reset jika didukung. - Tombol Apply
Crop. - Tombol unduh hasil crop.

Ketentuan: - Area crop tidak boleh keluar dari batas gambar. - Perubahan
crop harus terlihat pada preview. - Hasil unduhan harus sesuai dengan
area crop yang dipilih.

### 5.6 Image Converter

Tujuan: mengubah gambar ke format file lain.

Format output minimum: - JPG/JPEG - PNG - WebP

Pengaturan yang harus tersedia: - Pilihan format output. - Pengaturan
kualitas untuk format yang mendukungnya. - Preview hasil konversi. -
Informasi format dan ukuran file hasil. - Tombol Convert. - Tombol
Download.

Ketentuan: - Jelaskan bahwa JPG tidak mendukung transparansi; area
transparan perlu diberi latar belakang sebelum dikonversi ke JPG. - PNG
harus mempertahankan transparansi jika sumber dan proses mendukungnya. -
Beri peringatan jika konversi menyebabkan perubahan karakteristik
gambar. - Jangan hanya mengganti ekstensi nama file; file harus
benar-benar dikodekan ulang ke format tujuan.

### 5.7 Batch Processing

Jika memungkinkan pada versi awal, pengguna dapat: - Memproses beberapa
gambar dalam satu antrean. - Memilih operasi yang sama untuk seluruh
gambar. - Melihat status setiap file: Waiting, Processing, Completed,
atau Failed. - Mengunduh hasil per file. - Mengunduh semua hasil sebagai
ZIP.

Jika ZIP atau batch belum dapat dibuat dengan stabil, fitur ini boleh
ditunda ke versi berikutnya. Jangan membuat tombol batch yang tidak
berfungsi.

### 5.8 Preview dan Perbandingan

-   Tampilkan gambar asli dan gambar hasil.
-   Sediakan tampilan Before / After atau slider perbandingan.
-   Tampilkan dimensi dan ukuran file masing-masing.
-   Tampilkan persentase penghematan ukuran untuk proses kompresi.
-   Pastikan preview tidak membuat layout melebar atau rusak.

### 5.9 Download dan Reset

-   Pengguna dapat mengunduh hasil dengan nama file yang sesuai.
-   Nama file hasil dapat diberi akhiran berdasarkan operasi, misalnya
    `foto-compressed.webp`.
-   Sediakan tombol untuk memproses ulang atau mengatur ulang
    pengaturan.
-   Sediakan tombol untuk menghapus gambar dari sesi.
-   Setelah sesi selesai atau gambar dihapus, lepaskan URL objek dan
    data sementara yang tidak lagi digunakan.

## 6. Alur Penggunaan Utama

1.  Pengguna membuka PixelPress.
2.  Pengguna memilih alat yang ingin digunakan atau mengunggah gambar
    terlebih dahulu.
3.  Pengguna memilih satu atau beberapa gambar.
4.  Aplikasi memvalidasi file dan menampilkan informasi gambar.
5.  Pengguna memilih operasi: Compress, Resize, Crop, atau Convert.
6.  Pengguna mengatur opsi yang tersedia.
7.  Aplikasi memproses gambar dan menampilkan preview hasil.
8.  Pengguna membandingkan hasil dengan gambar asli.
9.  Pengguna mengunduh hasil atau mengubah pengaturan dan memproses
    ulang.
10. Pengguna dapat menghapus gambar dan memulai pekerjaan baru.

## 7. Kebutuhan Desain UI/UX

### Arah visual

-   Modern, minimalis, bersih, dan berorientasi pada produktivitas.
-   Gunakan hierarki visual yang jelas.
-   Hindari terlalu banyak dekorasi yang mengganggu proses pengolahan.
-   Gunakan tipografi yang mudah dibaca dan kontras warna yang baik.
-   Gunakan ikon yang konsisten untuk setiap alat.

### Struktur halaman yang disarankan

1.  **Navbar:** logo PixelPress, menu Tools, About, dan tema jika dark
    mode tersedia.
2.  **Hero:** judul utama, deskripsi singkat, dan tombol atau area
    upload.
3.  **Tools Section:** kartu Compress, Resize, Crop, dan Convert.
4.  **Workspace:** area preview gambar di satu sisi dan panel pengaturan
    di sisi lain.
5.  **Result Section:** informasi hasil, perbandingan, dan tombol
    download.
6.  **Footer:** nama produk, informasi singkat, dan tautan bantuan atau
    privasi.

### Responsivitas

-   Desktop: workspace dapat menggunakan dua kolom, preview dan panel
    pengaturan.
-   Tablet: susunan menyesuaikan lebar layar.
-   Mobile: seluruh panel disusun vertikal; tombol utama mudah
    dijangkau.
-   Area upload dan kontrol harus tetap nyaman digunakan pada layar
    sentuh.

### Aksesibilitas

-   Semua tombol memiliki label yang jelas.
-   Input memiliki label, bukan hanya placeholder.
-   Fokus keyboard terlihat.
-   Warna teks dan latar memiliki kontras yang memadai.
-   Jangan menyampaikan status hanya dengan warna; sertakan teks atau
    ikon.

## 8. Kebutuhan Teknis

Rekomendasi implementasi: - Frontend: HTML, CSS, dan JavaScript, atau
React jika proyek menggunakan React. - Pengolahan gambar: gunakan Canvas
API atau library pengolahan gambar browser yang sesuai. - Cropper:
gunakan library cropper yang terpelihara jika implementasi manual
terlalu kompleks. - ZIP batch: gunakan library ZIP sisi klien jika fitur
batch diterapkan. - Tidak wajib menggunakan backend untuk MVP.

### Privasi dan keamanan

-   Prioritaskan pemrosesan gambar langsung di browser agar gambar tidak
    perlu diunggah ke server.
-   Jika backend digunakan, jelaskan kapan gambar dikirim, tujuan
    pemrosesan, dan kapan file dihapus.
-   Validasi MIME type, ekstensi, ukuran, dan keberhasilan decoding
    file.
-   Jangan mengeksekusi atau memperlakukan file gambar sebagai kode.
-   Jangan menyimpan gambar pengguna tanpa persetujuan.
-   Bersihkan data sementara setelah file dihapus atau sesi selesai.

### Performa dan stabilitas

-   Tampilkan indikator proses untuk gambar berukuran besar.
-   Hindari memblokir seluruh UI selama pemrosesan.
-   Tangani file rusak, format tidak didukung, dan kegagalan encoding.
-   Batasi jumlah dan ukuran file batch sesuai kemampuan perangkat.
-   Cegah klik berulang yang memulai proses duplikat.
-   Pastikan hasil unduhan memiliki ekstensi dan MIME type yang benar.

## 9. Validasi dan Penanganan Error

Aplikasi harus menangani kondisi berikut: - Tidak ada file yang
dipilih. - Format file tidak didukung. - File terlalu besar. - File
rusak atau tidak dapat dibaca. - Nilai width atau height kosong, nol,
negatif, atau bukan angka. - Pengaturan kualitas di luar rentang yang
diizinkan. - Proses kompresi, crop, resize, atau konversi gagal. -
Browser tidak mendukung encoding format tertentu. - Pengguna menghapus
file ketika proses sedang berjalan.

Setiap error harus menampilkan pesan yang spesifik dan langkah yang
dapat dilakukan pengguna. Jangan menampilkan error teknis mentah kepada
pengguna umum.

## 10. Kebutuhan Non-Fungsional

-   **Usability:** pengguna baru dapat memahami alur dasar tanpa
    tutorial panjang.
-   **Performance:** operasi umum berjalan responsif pada gambar
    berukuran wajar.
-   **Compatibility:** mendukung versi terbaru Chrome, Edge, Firefox,
    dan Safari sejauh API yang digunakan tersedia.
-   **Responsive:** dapat digunakan pada desktop, tablet, dan ponsel.
-   **Reliability:** kegagalan satu file tidak boleh merusak seluruh
    aplikasi.
-   **Privacy:** pemrosesan lokal menjadi pilihan utama.
-   **Maintainability:** kode dibagi menjadi modul/komponen berdasarkan
    fitur.

## 11. Kriteria Penerimaan (Acceptance Criteria)

Proyek dianggap memenuhi MVP apabila:

-   [ ] Pengguna dapat membuka aplikasi tanpa error.
-   [ ] Pengguna dapat memilih gambar melalui file picker.
-   [ ] Drag-and-drop berfungsi jika ditampilkan.
-   [ ] Format file yang tidak didukung ditolak dengan pesan yang jelas.
-   [ ] Kompresi menghasilkan file baru yang dapat dibuka.
-   [ ] Pengaturan kualitas kompresi bekerja sesuai format.
-   [ ] Resize menghasilkan dimensi sesuai nilai yang dimasukkan.
-   [ ] Penguncian rasio aspek bekerja dengan benar.
-   [ ] Crop menghasilkan gambar sesuai area pilihan.
-   [ ] Konversi benar-benar mengubah encoding file.
-   [ ] Preview menampilkan hasil pengolahan yang benar.
-   [ ] Informasi ukuran dan dimensi sebelum/sesudah ditampilkan.
-   [ ] File hasil dapat diunduh dan dibuka kembali.
-   [ ] Pengguna dapat menghapus file dan memulai proses baru.
-   [ ] Layout berfungsi pada desktop dan mobile.
-   [ ] Tidak ada tombol, menu, atau kontrol utama yang sekadar menjadi
    dekorasi.

## 12. Prioritas Pengembangan

### P0 --- Wajib untuk MVP

1.  Upload gambar dan validasi.
2.  Kompresi gambar.
3.  Resize gambar.
4.  Crop gambar.
5.  Konversi JPG, PNG, dan WebP.
6.  Preview hasil.
7.  Download hasil.
8.  Responsive UI dan penanganan error.

### P1 --- Setelah MVP stabil

1.  Batch processing.
2.  Download semua hasil sebagai ZIP.
3.  Preset ukuran dan kualitas.
4.  Perbandingan Before / After.
5.  Dark mode.
6.  Riwayat pekerjaan selama sesi browser aktif.

### P2 --- Pengembangan lanjutan

1.  Dukungan format tambahan seperti AVIF atau GIF dengan batasan teknis
    yang jelas.
2.  Pengaturan metadata yang lebih lengkap.
3.  Shortcut keyboard.
4.  Preset khusus kebutuhan media sosial atau website.
5.  PWA agar aplikasi dapat dipasang dan digunakan lebih praktis.

## 13. Hal yang Tidak Boleh Dilakukan Agent

-   Jangan membuat tombol yang tidak memiliki fungsi.
-   Jangan menggunakan data gambar contoh sebagai pengganti proses
    upload pengguna.
-   Jangan hanya mengganti ekstensi file untuk mengklaim konversi
    format.
-   Jangan mengubah file asli; selalu hasilkan file baru.
-   Jangan mengklaim gambar diproses secara lokal jika sebenarnya
    dikirim ke server.
-   Jangan menambahkan login, database, atau backend tanpa kebutuhan
    yang jelas.
-   Jangan menghapus fitur inti demi efek visual.
-   Jangan membuat UI yang hanya bagus di desktop tetapi rusak di
    mobile.

## 14. Instruksi Implementasi untuk Coding Agent

1.  Periksa struktur proyek dan teknologi yang sudah digunakan sebelum
    mengubah file.
2.  Pertahankan konfigurasi dan dependensi yang sudah berfungsi.
3.  Buat struktur kode modular untuk upload, kompresi, resize, crop,
    konversi, preview, dan download.
4.  Implementasikan fitur P0 terlebih dahulu dan pastikan setiap fitur
    benar-benar bekerja.
5.  Gunakan pemrosesan sisi klien jika memungkinkan.
6.  Tambahkan loading state, empty state, success state, dan error
    state.
7.  Uji setiap operasi dengan beberapa gambar JPG, PNG, dan WebP.
8.  Uji hasil unduhan, termasuk dimensi, format, dan kemampuan file
    untuk dibuka.
9.  Uji layout pada ukuran desktop dan mobile.
10. Setelah implementasi, berikan ringkasan file yang dibuat/diubah,
    fitur yang selesai, cara menjalankan proyek, dan fitur yang belum
    selesai.

**Hasil akhir yang diharapkan:** PixelPress menjadi aplikasi web
pengolah gambar yang fungsional, ringan, responsif, mudah digunakan, dan
mengutamakan privasi pengguna.
