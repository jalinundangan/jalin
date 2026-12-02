# Jalin Undangan — Apps Script Backend

Apps Script bertugas menerima permintaan dari website GitHub Pages dan menyimpan pesanan ke spreadsheet pusat.

## File backend

- `Code.gs`: setup struktur database.
- `OrderService.gs`: validasi dan penyimpanan pesanan.
- `WebAppApi.gs`: endpoint POST untuk formulir GitHub Pages.

## Memasang pembaruan

1. Buka proyek Apps Script yang terhubung ke spreadsheet JALIN_UNDANGAN_DATABASE.
2. Buka file `OrderService.gs`, ganti seluruh isinya dengan file di repository ini.
3. Buat file script baru bernama `WebAppApi.gs`, lalu salin seluruh isinya dari repository.
4. Simpan semua file. Jangan jalankan fungsi tes pesanan.
5. Pilih **Deploy → Manage deployments → Edit** pada deployment Web App yang sudah ada.
6. Pada Version pilih **New version**, lalu klik **Deploy**. Pertahankan URL Web App yang sama.
7. Pastikan deployment berjalan sebagai akun pemilik spreadsheet dan akses **Anyone** agar pelanggan dapat mengirim pesanan.

## Alur pesanan custom

Website mengirim data customer, mempelai, acara, dan deskripsi desain custom. Backend:
- memvalidasi data wajib;
- menyimpan customer ke `CUSTOMERS`;
- membuat order berstatus `submitted` di `ORDERS`;
- menyimpan data mempelai ke `COUPLES`;
- menyimpan acara ke `EVENTS`;
- menyimpan permintaan desain ke `REVISIONS` (section `custom_design`, status `open`);
- mencatat aktivitas di `ACTIVITIES`.

Desain custom tidak langsung diterbitkan. Admin tetap harus memeriksa dan menyetujui pesanan.

## Pengujian

Gunakan data percobaan. Setelah submit, periksa apakah ID order baru muncul di `ORDERS` dan deskripsi desain muncul di `REVISIONS`. Jangan mengirim formulir berulang kali jika halaman belum menampilkan konfirmasi; periksa spreadsheet terlebih dahulu.

Catatan: honeypot di formulir hanya mengurangi spam sederhana, bukan pengganti CAPTCHA atau sistem keamanan produksi.


## Harga dan promo yang bisa diedit admin

1. Perbarui `Code.gs`, `OrderService.gs`, dan `WebAppApi.gs` dari repository.
2. Simpan, lalu jalankan `setupJalinDatabase()` satu kali dari editor Apps Script. Berikan izin jika diminta. Fungsi ini menambahkan key harga/promo ke sheet `SETTINGS` tanpa menimpa nilai yang sudah ada.
3. Deploy → Manage deployments → Edit Web App → Version: New version → Deploy. Pertahankan URL Web App yang sama.
4. Buka sheet `SETTINGS`. Ubah nilai di kolom `setting_value` pada baris key yang sesuai:
   - `price_regular` dan `price_sale`: angka Rupiah tanpa titik.
   - `promo_active`: TRUE/FALSE.
   - `promo_name`, `promo_headline`, `promo_description`: teks yang tampil.
   - `promo_start`, `promo_end`: YYYY-MM-DD atau kosong.
5. Refresh website. Harga katalog, halaman harga, dan popup membaca konfigurasi publik dari Web App.

Jangan mengubah kolom `setting_key`. Jangan membagikan sheet SETTINGS. Snapshot harga transaksi disimpan di detail aktivitas order agar harga lama tetap tercatat meskipun tarif katalog berubah.
