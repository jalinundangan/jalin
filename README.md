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
