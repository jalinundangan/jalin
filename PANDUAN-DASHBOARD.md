# Panduan Aktivasi Dashboard Jalin

Dashboard sudah ditambahkan ke source code branch `spreadsheet-foundation`. Dashboard belum aktif sampai kode Apps Script dipasang dan Web App diterbitkan ulang.

## 1. Tambahkan file Apps Script

Buka project Apps Script yang saat ini terhubung ke spreadsheet Jalin.

1. Klik tombol **+** di sebelah Files.
2. Pilih **Script**.
3. Beri nama file `DashboardApi`.
4. Buka file `apps-script/DashboardApi.gs` di repository ini, salin seluruh isinya, lalu tempel ke file baru tersebut.
5. Simpan.

## 2. Perbarui dua file yang sudah ada

Di Apps Script, ganti seluruh isi file berikut dengan versi terbaru dari repository branch ini:
- `apps-script/WebAppApi.gs`
- `apps-script/OrderService.gs`

Jangan hapus file setup database atau file lain yang sudah ada. File `DashboardApi.gs` harus berada dalam project yang sama.

## 3. Atur kata sandi admin

1. Di Apps Script, buka **Project Settings** (ikon roda gigi).
2. Cari bagian **Script Properties** lalu klik **Add script property**.
3. Isi:
   - Property: `JALIN_ADMIN_PASSWORD`
   - Value: buat kata sandi admin unik minimal 12 karakter.
4. Simpan.

Jangan menaruh kata sandi ini di file HTML, JavaScript, spreadsheet, atau repository GitHub. Jangan kirim kata sandi melalui chat.

## 4. Terbitkan versi Web App baru

1. Klik **Deploy → Manage deployments**.
2. Edit deployment Web App yang saat ini digunakan.
3. Pada Version, pilih **New version**.
4. Pertahankan konfigurasi akses yang saat ini dipakai formulir pemesanan.
5. Klik **Deploy**.

Pastikan URL Web App tetap sama dengan endpoint yang digunakan website. Jika URL berubah, endpoint di `assets/js/app.js` dan `assets/js/dashboard.js` harus diperbarui.

## 5. Halaman dashboard

- Admin: `https://jalinundangan.github.io/jalin/admin.html`
- Customer: tautan pribadi dibuat otomatis setelah pesanan baru berhasil dikirim. Customer sebaiknya menyimpan tautan tersebut.

Customer yang memesan sebelum fitur ini dipasang belum mempunyai token dashboard. Tautan customer hanya diberikan untuk pesanan baru setelah versi Apps Script baru aktif.

## 6. Data dan batas fitur versi pertama

- Sheet `CUSTOMER_ACCESS` dibuat otomatis saat pesanan baru berhasil dibuat. Isinya hash token, bukan token aslinya.
- Customer hanya dapat membaca ringkasan pesanan yang terhubung dengan token pribadinya.
- Admin dapat memperbarui status pesanan, status pembayaran, nominal pembayaran, dan catatan admin.
- Status pembayaran dicatat manual; belum ada payment gateway, unggah bukti transfer, atau verifikasi otomatis.
- Jangan membagikan spreadsheet pusat kepada customer.

## 7. Pemeriksaan setelah aktivasi

Buat satu pesanan percobaan baru. Pastikan:
1. Pesanan masuk ke spreadsheet.
2. Halaman sukses menampilkan tombol **Lihat Dashboard Pesanan**.
3. Tautan tersebut menampilkan pesanan yang benar.
4. Admin dapat login dan melihat pesanan.
5. Perubahan status dari admin tersimpan di sheet `ORDERS`.

Jika salah satu langkah gagal, jangan bagikan dashboard ke customer dulu. Periksa deployment Apps Script dan log eksekusi.
