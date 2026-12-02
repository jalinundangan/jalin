/**
 * JALIN UNDANGAN — Web App API
 * JSONP public pricing + POST bridge for order and dashboard requests.
 * Responses are sent to the top-level website with a per-request nonce.
 */
function doGet(e) {
  const callback = e && e.parameter ? String(e.parameter.callback || "") : "";
  const config = ambilPengaturanPublikJalin_();
  const json = JSON.stringify(config).replace(/</g, "\\u003c");
  if (callback && /^[A-Za-z_$][0-9A-Za-z_$\\.]{0,80}$/.test(callback)) {
    return ContentService.createTextOutput(callback + "(" + json + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  let requestId = "";
  try {
    const raw = e && e.parameter ? e.parameter.payload : "";
    if (!raw) throw new Error("Data pesanan tidak ditemukan.");
    const data = JSON.parse(raw);
    requestId = String(data.request_id || "");
    let result;
    if (data && data.action) {
      result = prosesDashboardJalin_(data);
    } else {
      if (data.website && String(data.website).trim()) {
        throw new Error("Permintaan tidak dapat diproses.");
      }
      result = simpanPesananJalin(data);
    }
    return halamanHasilJalin_(result, requestId);
  } catch (err) {
    return halamanHasilJalin_({
      success: false,
      message: err && err.message ? err.message : "Terjadi kesalahan saat menyimpan pesanan."
    }, requestId);
  }
}

/**
 * Apps Script HtmlService adds a Google-hosted iframe layer. Send directly
 * to the top-level page and authenticate the reply with request_id instead
 * of relying on event.source matching the outer iframe.
 */
function halamanHasilJalin_(result, requestId) {
  const response = Object.assign({}, result || {}, { request_id: String(requestId || "") });
  const safe = JSON.stringify(response)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
  const html = '<!doctype html><html><head><meta charset="utf-8"></head><body><script>' +
    'window.top.postMessage(Object.assign({type:"JALIN_ORDER_RESULT"}, ' + safe + '), "*");' +
    '</script></body></html>';
  return HtmlService.createHtmlOutput(html)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
