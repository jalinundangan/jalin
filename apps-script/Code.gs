/**
 * Jalin Undangan — Spreadsheet bootstrap (MVP)
 *
 * Jalankan setupJalinDatabase() dari Apps Script yang terikat
 * pada Google Spreadsheet kosong bernama JALIN_UNDANGAN_DATABASE.
 *
 * Script ini hanya membuat sheet, header, filter, dan dropdown.
 * Ini BELUM merupakan backend publik atau sistem autentikasi.
 */

const JALIN_SCHEMA = {
  CUSTOMERS: [
    "customer_id", "full_name", "whatsapp", "email", "created_at", "updated_at"
  ],
  ORDERS: [
    "order_id", "customer_id", "theme_id", "package_code", "slug", "status",
    "preview_url", "preview_token_hash", "public_url", "payment_status",
    "submitted_at", "approved_at", "published_at", "created_at", "updated_at"
  ],
  COUPLES: [
    "order_id", "groom_full_name", "groom_nickname", "groom_father",
    "groom_mother", "bride_full_name", "bride_nickname", "bride_father",
    "bride_mother", "opening_text", "closing_text", "love_story"
  ],
  EVENTS: [
    "event_id", "order_id", "event_type", "event_date", "start_time",
    "end_time", "timezone", "venue_name", "address", "maps_url", "notes"
  ],
  MEDIA: [
    "media_id", "order_id", "media_type", "drive_file_id", "display_url",
    "alt_text", "sort_order", "created_at"
  ],
  THEMES: [
    "theme_id", "theme_name", "slug", "description", "price",
    "preview_image_url", "feature_flags_json", "active", "created_at", "updated_at"
  ],
  GUESTS: [
    "guest_id", "order_id", "group_side", "full_name", "whatsapp",
    "category", "invitation_status", "sent_at", "notes", "created_at", "updated_at"
  ],
  GIFTS: [
    "gift_id", "order_id", "gift_type", "provider_name", "account_name",
    "account_number", "qris_drive_file_id", "recipient_name",
    "delivery_address", "is_active"
  ],
  DONATIONS: [
    "donation_id", "order_id", "donor_name", "amount", "donation_type",
    "guest_origin", "received_at", "notes", "visibility", "created_at", "updated_at"
  ],
  REVISIONS: [
    "revision_id", "order_id", "requested_by", "section", "request_details",
    "status", "created_at", "resolved_at", "resolved_by"
  ],
  ACTIVITIES: [
    "activity_id", "order_id", "actor_type", "actor_id", "action",
    "details", "created_at"
  ],
  SETTINGS: [
    "setting_key", "setting_value", "description", "updated_at"
  ]
};

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("Jalin Undangan")
    .addItem("Siapkan / periksa database", "setupJalinDatabase")
    .addItem("Buka pengaturan harga & promo", "bukaPengaturanHargaJalin")
    .addToUi();
}

function setupJalinDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error("Buka Apps Script dari Google Spreadsheet JALIN_UNDANGAN_DATABASE.");
  }

  const created = [];
  const existing = [];
  const conflicts = [];

  Object.keys(JALIN_SCHEMA).forEach(function (sheetName) {
    const headers = JALIN_SCHEMA[sheetName];
    let sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      writeHeaders_(sheet, headers);
      created.push(sheetName);
      return;
    }

    const lastRow = sheet.getLastRow();
    const lastColumn = sheet.getLastColumn();

    if (lastRow === 0 || lastColumn === 0) {
      writeHeaders_(sheet, headers);
      created.push(sheetName);
      return;
    }

    const currentHeaders = sheet.getRange(1, 1, 1, Math.max(lastColumn, headers.length))
      .getDisplayValues()[0]
      .slice(0, headers.length);

    if (currentHeaders.every(function (value, index) {
      return value === headers[index];
    })) {
      existing.push(sheetName);
    } else {
      conflicts.push(sheetName);
    }
  });

  applyDropdowns_(ss);
  siapkanPengaturanHargaJalin_(ss);
  SpreadsheetApp.flush();

  const message = [
    "Setup database selesai.",
    "Sheet dibuat/disiapkan: " + (created.join(", ") || "-"),
    "Sheet sudah sesuai: " + (existing.join(", ") || "-"),
    "Perlu pemeriksaan manual (tidak ditimpa): " + (conflicts.join(", ") || "-"),
    "",
    "Catatan: script ini belum mengaktifkan API publik, login, atau izin customer."
  ].join("\n");

  SpreadsheetApp.getUi().alert("Jalin Undangan", message, SpreadsheetApp.getUi().ButtonSet.OK);
}

function writeHeaders_(sheet, headers) {
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, headers.length)
    .setFontWeight("bold")
    .setWrap(true);
  sheet.autoResizeColumns(1, headers.length);
  if (!sheet.getFilter()) {
    sheet.getRange(1, 1, Math.max(sheet.getMaxRows(), 2), headers.length).createFilter();
  }
}

function applyDropdowns_(ss) {
  setListValidation_(ss, "ORDERS", "status", [
    "draft", "submitted", "preview_ready", "review", "revision_requested",
    "awaiting_payment", "approved", "published", "completed", "cancelled"
  ]);
  setListValidation_(ss, "ORDERS", "payment_status", [
    "unpaid", "pending_verification", "paid", "refunded"
  ]);
  setListValidation_(ss, "EVENTS", "event_type", ["akad", "reception", "other"]);
  setListValidation_(ss, "GUESTS", "group_side", ["groom", "bride", "shared"]);
  setListValidation_(ss, "GUESTS", "invitation_status", [
    "not_sent", "prepared", "sent", "responded"
  ]);
  setListValidation_(ss, "GIFTS", "gift_type", ["bank", "qris", "physical_gift"]);
  setListValidation_(ss, "DONATIONS", "visibility", ["private"]);
  setListValidation_(ss, "REVISIONS", "status", [
    "open", "in_progress", "resolved", "rejected"
  ]);
}

function setListValidation_(ss, sheetName, headerName, values) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return;

  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  const column = headers.indexOf(headerName) + 1;
  if (column < 1) return;

  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(values, true)
    .setAllowInvalid(false)
    .build();

  sheet.getRange(2, column, Math.max(sheet.getMaxRows() - 1, 1), 1)
    .setDataValidation(rule);
}


/**
 * Pengaturan publik disimpan di SETTINGS agar admin bisa mengubahnya tanpa coding.
 * Nilai awal hanya ditambahkan jika key belum ada; perubahan admin tidak ditimpa.
 */
function siapkanPengaturanHargaJalin_(ss) {
  const sheet = ss.getSheetByName("SETTINGS");
  if (!sheet) throw new Error("Sheet SETTINGS tidak ditemukan.");
  const defaults = [
    ["price_regular", "500000", "Harga normal paket dalam Rupiah"],
    ["price_sale", "400000", "Harga promo paket dalam Rupiah"],
    ["promo_active", "TRUE", "TRUE untuk aktif, FALSE untuk nonaktif"],
    ["promo_name", "PROMO SPESIAL JALIN", "Nama promo yang tampil di website"],
    ["promo_headline", "Hari istimewamu, harga spesial.", "Judul popup promo"],
    ["promo_description", "Semua tema undangan digital Jalin sekarang bisa didapatkan dengan harga promo.", "Deskripsi singkat promo"],
    ["promo_start", "", "Tanggal mulai promo (YYYY-MM-DD), kosong berarti tanpa batas awal"],
    ["promo_end", "", "Tanggal akhir promo (YYYY-MM-DD), kosong berarti tanpa batas akhir"],
    ["promo_all_themes", "TRUE", "TRUE untuk semua tema, FALSE untuk tema tertentu (pengembangan lanjutan)"]
  ];
  const last = sheet.getLastRow();
  const existing = last > 1
    ? sheet.getRange(2, 1, last - 1, 1).getDisplayValues().flat()
    : [];
  const known = {};
  existing.forEach(function(key, i) { if (key) known[String(key).trim()] = i + 2; });
  defaults.forEach(function(row) {
    if (!known[row[0]]) sheet.appendRow([row[0], row[1], row[2], new Date()]);
  });
  sheet.setFrozenRows(1);
  sheet.autoResizeColumns(1, 4);
}

function bukaPengaturanHargaJalin() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("SETTINGS");
  if (!sheet) throw new Error("Jalankan setupJalinDatabase() terlebih dahulu.");
  ss.setActiveSheet(sheet);
}

function ambilPengaturanPublikJalin_() {
  const ss = SpreadsheetApp.openById("1VXIFlWkoxiK2lNtxnmMJ2lUnd3G_3dH8huN2YQtbWVE");
  const sheet = ss.getSheetByName("SETTINGS");
  const values = {};
  if (sheet && sheet.getLastRow() > 1) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getDisplayValues()
      .forEach(function(row) { if (row[0]) values[String(row[0]).trim()] = String(row[1]).trim(); });
  }
  const regular = Math.max(0, Number(values.price_regular) || 500000);
  const sale = Math.max(0, Number(values.price_sale) || 400000);
  const activeValue = String(values.promo_active || "TRUE").toUpperCase();
  const active = activeValue === "TRUE" || activeValue === "1" || activeValue === "YES";
  const today = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd");
  const starts = values.promo_start || "";
  const ends = values.promo_end || "";
  const inDateRange = (!starts || today >= starts) && (!ends || today <= ends);
  return {
    price_regular: regular,
    price_sale: sale,
    promo_active: active && inDateRange && sale < regular,
    promo_name: values.promo_name || "PROMO SPESIAL JALIN",
    promo_headline: values.promo_headline || "Hari istimewamu, harga spesial.",
    promo_description: values.promo_description || "Semua tema undangan digital Jalin sekarang bisa didapatkan dengan harga promo.",
    discount_percent: regular > 0 && sale < regular ? Math.round((regular - sale) / regular * 100) : 0,
    saving: Math.max(0, regular - sale)
  };
}
