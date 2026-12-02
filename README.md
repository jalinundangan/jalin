# Jalin Undangan

Website pemesanan undangan digital Jalin Undangan.

## Arsitektur

- **GitHub Pages:** website pelanggan dan tampilan publik.
- **Google Apps Script:** memproses pesanan dari website.
- **Google Sheets:** database pusat Jalin Undangan.

Repository ini tidak berisi kredensial admin atau akses langsung ke spreadsheet.

## Menjalankan website

Aktifkan GitHub Pages melalui **Settings → Pages**:
1. Pada **Build and deployment**, pilih **Deploy from a branch**.
2. Branch: `spreadsheet-foundation`.
3. Folder: `/ (root)`.
4. Simpan. Setelah GitHub menerbitkan situs, alamatnya adalah `https://jalinundangan.github.io/jalin/`.

## Menghubungkan Apps Script

Website mengirim formulir melalui POST ke URL Web App yang dikonfigurasi di `assets/js/app.js`. Tambahkan `apps-script/WebAppApi.gs` ke proyek Apps Script yang sama dengan `OrderService.gs`, lalu perbarui `OrderService.gs` dengan versi repository ini. Setelah itu buat deployment Web App versi baru (Execute as: Me; access: Anyone) agar endpoint POST aktif.

Deskripsi desain custom disimpan di sheet `REVISIONS` dengan section `custom_design`, status `open`. Pesanan tetap berstatus `submitted` dan tidak otomatis dipublikasikan.

## Layanan saat ini

Formulir website saat ini menerima permintaan **Desain Custom**. Tidak ada tema Yhola & Ardan. Katalog tema siap pakai dapat ditambahkan setelah desain milik Jalin siap dipajang.

## Catatan

- Jangan publikasikan spreadsheet pusat.
- Jangan memasukkan kata sandi atau token admin ke frontend.
- Uji pengiriman dengan data percobaan sebelum membagikan website ke pelanggan.


## Pengaturan harga dan promo tanpa coding

Harga publik website dibaca dari sheet `SETTINGS` pada spreadsheet pusat. Setelah memperbarui file Apps Script dari folder `apps-script/` dan menerbitkan deployment Web App versi baru, jalankan `setupJalinDatabase()` sekali. Fungsi ini menambahkan nilai awal hanya untuk key yang belum ada; nilai yang sudah diedit admin tidak ditimpa.

Di Google Sheets, buka sheet `SETTINGS` dan edit kolom `setting_value`:
- `price_regular`: harga normal (angka Rupiah, tanpa titik).
- `price_sale`: harga promo (angka Rupiah, tanpa titik).
- `promo_active`: `TRUE` atau `FALSE`.
- `promo_name`: nama promo.
- `promo_headline`: judul popup.
- `promo_description`: deskripsi popup.
- `promo_start` / `promo_end`: tanggal `YYYY-MM-DD`; kosong berarti tanpa batas tanggal.

Website akan menampilkan perubahan harga pada popup, halaman harga, dan kartu katalog. Harga transaksi disalin sebagai snapshot ke detail aktivitas order saat pesanan diterima, sehingga perubahan harga berikutnya tidak mengubah harga pesanan lama. Sheet SETTINGS jangan dibagikan ke publik; endpoint website hanya mengirimkan data harga dan teks promo yang memang bersifat publik.


## Dashboard Admin dan Customer

Source code dashboard tersedia di `admin.html`, `akun.html`, `assets/js/dashboard.js`, `assets/css/dashboard.css`, dan `apps-script/DashboardApi.gs`. Dashboard belum aktif sampai file Apps Script dipasang, Script Property `JALIN_ADMIN_PASSWORD` diatur, dan Web App diterbitkan ulang. Ikuti [Panduan Aktivasi Dashboard](PANDUAN-DASHBOARD.md). Customer menerima tautan pribadi setelah pesanan baru berhasil disimpan; pesanan lama tidak otomatis memiliki tautan tersebut.
