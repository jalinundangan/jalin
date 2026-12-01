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
