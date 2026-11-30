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
