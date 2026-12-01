# Yhola & Ardan — Template Jalin

Template demo interaktif yang disalin ke repository bisnis Jalin. Repository sumber pribadi tidak diubah.

- Preview: https://jalinundangan.github.io/jalin/templates/yhola-ardan/
- Kartu katalog: https://jalinundangan.github.io/jalin/katalog.html

## File utama
- `index.html`: halaman undangan.
- `style.css`: desain dan responsivitas.
- `script.js`: animasi dan interaksi.
- `config.js`: data yang dapat diganti untuk tiap pesanan.
- `assets/`, `gallery/`, `audio/`: gambar, foto, dan efek suara.

## Mengubah data undangan
Edit `config.js`:
- `brideName`, `groomName`, dan nama orang tua.
- `eventDate`, `eventDateShort`, `akadTime`, dan `receptionTime`.
- `venueName`, `venueAddress`, dan `mapsUrl`.
- `bankAccount1` sampai `bankAccount3` dan `giftAddress`.
- `rsvpEndpoint`: tetap kosong sampai endpoint backend Jalin siap.
- `musicUrl`: opsional; jika kosong, tombol musik disembunyikan.

Data dari konfigurasi sudah dipakai oleh judul pasangan, tanggal, dan konten popup. Foto galeri serta beberapa narasi masih perlu dipindahkan ke konfigurasi dinamis sebelum template dipakai untuk banyak pesanan.

## Status integrasi
- Preview sudah ditautkan dari halaman katalog.
- Form RSVP dan ucapan belum terhubung ke database Jalin; endpoint sengaja dibiarkan kosong.
- Ini belum menjadi generator undangan otomatis multi-pesanan. Sistem pemesanan, penyimpanan data, pembuatan URL unik, dan publikasi per pesanan masih tahap berikutnya.
- File cadangan dan beberapa aset besar yang tidak dipakai halaman demo tidak disertakan.
