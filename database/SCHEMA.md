# Jalin Undangan — Database Spreadsheet

**Status:** rancangan awal / MVP  
**Repository:** `jalinundangan/jalin`  
**Branch:** `spreadsheet-foundation`

## Prinsip

- Satu Google Spreadsheet pusat bernama `JALIN_UNDANGAN_DATABASE`.
- Setiap pesanan memiliki `order_id` unik, misalnya `JALIN-2026-0001`.
- Semua tabel transaksi menyimpan `order_id` untuk menghubungkan data.
- Baris pertama setiap sheet adalah header; jangan mengubah nama header tanpa memperbarui Apps Script.
- Tanggal disimpan sebagai tanggal/waktu spreadsheet; nominal disimpan sebagai angka.
- Jangan pernah menerbitkan spreadsheet pusat ke publik atau menaruh kredensial/token di frontend.

## Daftar sheet dan kolom

### CUSTOMERS
`customer_id, full_name, whatsapp, email, created_at, updated_at`

### ORDERS
`order_id, customer_id, theme_id, package_code, slug, status, preview_url, preview_token_hash, public_url, payment_status, submitted_at, approved_at, published_at, created_at, updated_at`

Status pesanan yang disarankan: `draft, submitted, preview_ready, review, revision_requested, awaiting_payment, approved, published, completed, cancelled`.

### COUPLES
`order_id, groom_full_name, groom_nickname, groom_father, groom_mother, bride_full_name, bride_nickname, bride_father, bride_mother, opening_text, closing_text, love_story`

### EVENTS
`event_id, order_id, event_type, event_date, start_time, end_time, timezone, venue_name, address, maps_url, notes`

Contoh `event_type`: `akad, reception, other`.

### MEDIA
`media_id, order_id, media_type, drive_file_id, display_url, alt_text, sort_order, created_at`

Simpan file foto di Google Drive dengan akses terbatas. Jangan mengandalkan URL file privat sebagai URL publik tanpa proses publikasi yang disengaja.

### THEMES
`theme_id, theme_name, slug, description, price, preview_image_url, feature_flags_json, active, created_at, updated_at`

### GUESTS
`guest_id, order_id, group_side, full_name, whatsapp, category, invitation_status, sent_at, notes, created_at, updated_at`

Contoh `group_side`: `groom, bride, shared`. Contoh `invitation_status`: `not_sent, prepared, sent, responded`.

### GIFTS
`gift_id, order_id, gift_type, provider_name, account_name, account_number, qris_drive_file_id, recipient_name, delivery_address, is_active`

Tipe hadiah dapat berupa `bank, qris, physical_gift`.

### DONATIONS
`donation_id, order_id, donor_name, amount, donation_type, guest_origin, received_at, notes, visibility, created_at, updated_at`

`visibility` default `private`. Data nominal dan identitas penyumbang tidak ditampilkan kepada publik secara default.

### REVISIONS
`revision_id, order_id, requested_by, section, request_details, status, created_at, resolved_at, resolved_by`

### ACTIVITIES
`activity_id, order_id, actor_type, actor_id, action, details, created_at`

### SETTINGS
`setting_key, setting_value, description, updated_at`

## Relasi

- `CUSTOMERS.customer_id` → `ORDERS.customer_id`
- `THEMES.theme_id` → `ORDERS.theme_id`
- `ORDERS.order_id` → `COUPLES.order_id`
- `ORDERS.order_id` → `EVENTS.order_id`
- `ORDERS.order_id` → `MEDIA.order_id`
- `ORDERS.order_id` → `GUESTS.order_id`
- `ORDERS.order_id` → `GIFTS.order_id`
- `ORDERS.order_id` → `DONATIONS.order_id`
- `ORDERS.order_id` → `REVISIONS.order_id`
- `ORDERS.order_id` → `ACTIVITIES.order_id`

## Keamanan dan akses

1. Spreadsheet pusat hanya boleh dimiliki/diedit akun admin bisnis.
2. Customer tidak diberi akses langsung ke spreadsheet pusat.
3. Website harus memanggil backend (Apps Script Web App atau backend lain); backend memvalidasi sesi/token dan memfilter semua data berdasarkan `order_id`.
4. Token preview harus acak, sulit ditebak, memiliki masa berlaku, dan disimpan sebagai hash jika digunakan sebagai bearer token.
5. Jangan menaruh API key rahasia, token admin, atau kredensial Google di HTML/JavaScript publik.
6. Endpoint publik hanya mengembalikan data undangan yang memang disetujui untuk dipublikasikan.
7. Data `GUESTS`, `GIFTS`, dan `DONATIONS` memerlukan otorisasi khusus. Jangan membuat endpoint publik untuk buku sumbangan.
8. Catat perubahan penting di `ACTIVITIES`.

## Urutan implementasi

1. Buat spreadsheet kosong bernama `JALIN_UNDANGAN_DATABASE`.
2. Buka Extensions → Apps Script.
3. Salin isi `apps-script/Code.gs` ke editor.
4. Simpan dan jalankan `setupJalinDatabase`; berikan izin Google yang diminta.
5. Muat ulang spreadsheet. Menu **Jalin Undangan** akan muncul.
6. Uji pada salinan spreadsheet terlebih dahulu sebelum memasukkan data customer sungguhan.

## Batasan MVP

Apps Script pada tahap pertama hanya menyiapkan struktur sheet dan validasi dropdown. Endpoint pemesanan, autentikasi customer/admin, upload foto, preview privat, dan publikasi harus dibuat serta diuji sebagai tahap terpisah sebelum menerima data pribadi customer.
