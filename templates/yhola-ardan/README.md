# Tema Jalin — Template undangan interaktif

Salinan kerja dari template interaktif yang disepakati sebagai tema dasar Jalin. Repository pribadi sumber tetap tidak diubah.

## Sudah dipindahkan
- HTML, CSS, JavaScript inti.
- 53 ilustrasi antarmuka dan aset visual.
- Preview dapat dibuka dari katalog: `/templates/yhola-ardan/`.
- Data nama pasangan, keluarga, tanggal, waktu, lokasi, rekening, alamat hadiah, tautan Maps, musik, dan endpoint RSVP disediakan melalui `config.js`.
- Foto pernikahan, rekaman suara, musik asli, kontak pribadi, rekening, dan alamat pribadi dari repository sumber tidak disertakan.
- Semua slot foto galeri menggunakan `gallery/placeholder.svg`.

## Batasan sebelum dijual ke pelanggan
1. Sejumlah ilustrasi PNG masih memiliki lettering visual Yhola & Ardan. Aset ini harus dibuat ulang menjadi versi netral agar identitas pasangan bisa diganti secara utuh.
2. Generator pesanan belum menulis konfigurasi per order ke `config.js`.
3. RSVP dan ucapan belum dihubungkan ke Apps Script/database Jalin. Endpoint sengaja kosong agar tidak mengirim data ke layanan sumber.
4. Foto dan musik harus diisi dari aset yang disediakan pelanggan atau aset berlisensi.

## File utama
- `index.html` — halaman undangan.
- `style.css` — tampilan dan animasi.
- `script.js` — interaksi.
- `config.js` — konfigurasi per pesanan.
- `assets/` — ilustrasi.
- `gallery/placeholder.svg` — gambar sementara.
