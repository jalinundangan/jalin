# Jalin Undangan — Spreadsheet Foundation

Fondasi database Jalin Undangan menggunakan satu Google Spreadsheet pusat dan Google Apps Script.

## Mulai

1. Buat Google Spreadsheet bernama **JALIN_UNDANGAN_DATABASE** pada akun bisnis.
2. Buka **Extensions → Apps Script**.
3. Salin isi file [Code.gs](./Code.gs) ke editor Apps Script.
4. Simpan, pilih fungsi `setupJalinDatabase`, lalu klik Run.
5. Berikan izin yang diminta Google.
6. Kembali ke spreadsheet dan muat ulang.

Script membuat 12 sheet beserta header dan dropdown status. Script tidak menimpa sheet yang sudah berisi header berbeda; nama sheet yang konflik akan dilaporkan untuk diperiksa manual.

## Dokumen

- [Skema database dan aturan keamanan](../database/SCHEMA.md)
- [Apps Script bootstrap](./Code.gs)

## Batasan saat ini

Ini baru tahap bootstrap spreadsheet. Jangan gunakan untuk menerima data customer sungguhan sebelum autentikasi, backend, pembatasan akses per order, upload file, dan mekanisme preview/publikasi selesai dibangun serta diuji.

**Penting:** jangan pernah membagikan spreadsheet pusat sebagai publik atau menaruh rahasia/kredensial di kode frontend.
