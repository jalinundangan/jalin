/**
 * JALIN UNDANGAN — ORDER SERVICE (website order)
 *
 * Menyimpan pesanan ke CUSTOMERS, ORDERS, COUPLES, EVENTS, ACTIVITIES.
 * Dipanggil oleh WebAppApi.gs untuk menyimpan pesanan dari website GitHub Pages.
 * Endpoint publik tetap memerlukan pemantauan dan perlindungan spam lanjutan.
 */

const JALIN_ORDER_CONFIG = {
  spreadsheetId: "1VXIFlWkoxiK2lNtxnmMJ2lUnd3G_3dH8huN2YQtbWVE",
  timezone: "Asia/Jakarta"
};

function simpanPesananJalin(data) {
  validasiPesananJalin_(data);

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);

  try {
    const ss = SpreadsheetApp.openById(JALIN_ORDER_CONFIG.spreadsheetId);
    const now = new Date();
    const timestamp = Utilities.formatDate(
      now, JALIN_ORDER_CONFIG.timezone, "yyyy-MM-dd'T'HH:mm:ssXXX"
    );

    const customerId = "CUS-" + Utilities.getUuid().slice(0, 8).toUpperCase();
    const orderId = "JAL-" + Utilities.formatDate(now, JALIN_ORDER_CONFIG.timezone, "yyyyMMdd")
      + "-" + Utilities.getUuid().slice(0, 6).toUpperCase();

    const customerSheet = wajibSheetJalin_(ss, "CUSTOMERS");
    const orderSheet = wajibSheetJalin_(ss, "ORDERS");
    const coupleSheet = wajibSheetJalin_(ss, "COUPLES");
    const eventSheet = wajibSheetJalin_(ss, "EVENTS");
    const activitySheet = wajibSheetJalin_(ss, "ACTIVITIES");
    const revisionSheet = wajibSheetJalin_(ss, "REVISIONS");

    customerSheet.appendRow([
      customerId,
      teksJalin_(data.customer.full_name),
      teksJalin_(data.customer.whatsapp),
      teksJalin_(data.customer.email),
      timestamp,
      timestamp
    ]);

    orderSheet.appendRow([
      orderId,
      customerId,
      teksJalin_(data.theme_id),
      teksJalin_(data.package_code || "basic"),
      slugJalin_(data.couple.groom_nickname + "-" + data.couple.bride_nickname),
      "submitted",
      "",
      "",
      "",
      "unpaid",
      timestamp,
      "",
      "",
      timestamp,
      timestamp
    ]);

    coupleSheet.appendRow([
      orderId,
      teksJalin_(data.couple.groom_full_name),
      teksJalin_(data.couple.groom_nickname),
      teksJalin_(data.couple.groom_father),
      teksJalin_(data.couple.groom_mother),
      teksJalin_(data.couple.bride_full_name),
      teksJalin_(data.couple.bride_nickname),
      teksJalin_(data.couple.bride_father),
      teksJalin_(data.couple.bride_mother),
      teksJalin_(data.couple.opening_text),
      teksJalin_(data.couple.closing_text),
      teksJalin_(data.couple.love_story)
    ]);

    (data.events || []).forEach(function(event) {
      eventSheet.appendRow([
        "EVT-" + Utilities.getUuid().slice(0, 8).toUpperCase(),
        orderId,
        teksJalin_(event.event_type),
        teksJalin_(event.event_date),
        teksJalin_(event.start_time),
        teksJalin_(event.end_time),
        teksJalin_(event.timezone || JALIN_ORDER_CONFIG.timezone),
        teksJalin_(event.venue_name),
        teksJalin_(event.address),
        teksJalin_(event.maps_url),
        teksJalin_(event.notes)
      ]);
    });

    const pricing = ambilPengaturanPublikJalin_();
    const orderPriceSnapshot = {
      price_regular: pricing.price_regular,
      price_final: pricing.promo_active ? pricing.price_sale : pricing.price_regular,
      promo_active: pricing.promo_active,
      promo_name: pricing.promo_active ? pricing.promo_name : "",
      discount_percent: pricing.promo_active ? pricing.discount_percent : 0,
      currency: "IDR",
      captured_at: timestamp
    };
    activitySheet.appendRow([
      "ACT-" + Utilities.getUuid().slice(0, 8).toUpperCase(),
      orderId,
      "system",
      "order-service",
      "order_submitted",
      JSON.stringify({ message: "Pesanan dibuat melalui formulir website Jalin Undangan.", pricing: orderPriceSnapshot }),
      timestamp
    ]);

    if (teksJalin_(data.custom_brief)) {
      revisionSheet.appendRow([
        "REV-" + Utilities.getUuid().slice(0, 8).toUpperCase(),
        orderId,
        "customer",
        "custom_design",
        teksJalin_(data.custom_brief).slice(0, 1500),
        "open",
        timestamp,
        "",
        ""
      ]);
    }

    SpreadsheetApp.flush();

    const customerAccessToken = buatAksesCustomerJalin_(orderId, customerId);

    return {
      success: true,
      order_id: orderId,
      customer_access_token: customerAccessToken,
      customer_id: customerId,
      status: "submitted",
      message: "Pesanan berhasil dicatat. Menunggu pemeriksaan admin."
    };
  } finally {
    lock.releaseLock();
  }
}

function validasiPesananJalin_(data) {
  if (!data || !data.customer || !data.couple) {
    throw new Error("Data customer dan couple wajib diisi.");
  }

  const wajib = [
    ["Nama customer", data.customer.full_name],
    ["WhatsApp customer", data.customer.whatsapp],
    ["Nama lengkap mempelai pria", data.couple.groom_full_name],
    ["Nama lengkap mempelai wanita", data.couple.bride_full_name],
    ["Nama panggilan mempelai pria", data.couple.groom_nickname],
    ["Nama panggilan mempelai wanita", data.couple.bride_nickname]
  ];

  wajib.forEach(function(item) {
    if (!item[1] || String(item[1]).trim() === "") {
      throw new Error(item[0] + " wajib diisi.");
    }
  });

  if (!/^\+?[0-9][0-9\s-]{7,18}$/.test(String(data.customer.whatsapp))) {
    throw new Error("Format nomor WhatsApp tidak valid.");
  }

  if (data.events && !Array.isArray(data.events)) {
    throw new Error("Data events harus berupa array.");
  }
  if (!Array.isArray(data.events) || data.events.length < 1) {
    throw new Error("Minimal satu acara wajib diisi.");
  }
  if (data.service_type === "custom" && !String(data.custom_brief || "").trim()) {
    throw new Error("Deskripsi desain custom wajib diisi.");
  }
}

function wajibSheetJalin_(ss, name) {
  const sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error("Sheet " + name + " tidak ditemukan. Jalankan setup database.");
  return sheet;
}

function teksJalin_(value) {
  if (value === undefined || value === null) return "";
  const valueString = String(value).trim();
  // Mencegah input pengguna dieksekusi sebagai formula spreadsheet.
  return /^[=+@]/.test(valueString) ? "'" + valueString : valueString;
}

function slugJalin_(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 70);
}
