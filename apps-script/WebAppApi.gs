/**
 * GET public pricing configuration as JSONP for the static GitHub Pages site.
 * Only public prices and promotion copy are exposed; never return admin settings.
 */
function doGet(e) {
  const callback = e && e.parameter ? String(e.parameter.callback || "") : "";
  const config = ambilPengaturanPublikJalin_();
  const json = JSON.stringify(config).replace(/</g, "\\u003c");
  if (callback && /^[A-Za-z_$][0-9A-Za-z_$\.]{0,80}$/.test(callback)) {
    return ContentService.createTextOutput(callback + "(" + json + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

/**
 * JALIN UNDANGAN — public order form bridge
 * Add this file to the same Apps Script project as OrderService.gs.
 * The website posts a JSON payload to this Web App using a hidden iframe,
 * avoiding browser CORS/preflight issues.
 */
function doPost(e) {
  try {
    const raw = e && e.parameter ? e.parameter.payload : "";
    if (!raw) throw new Error("Data pesanan tidak ditemukan.");
    const data = JSON.parse(raw);
    if (data && data.action) return halamanHasilJalin_(prosesDashboardJalin_(data));

    // Simple honeypot. This is an anti-bot signal, not a substitute for CAPTCHA.
    if (data.website && String(data.website).trim()) {
      throw new Error("Permintaan tidak dapat diproses.");
    }

    const result = simpanPesananJalin(data);
    return halamanHasilJalin_(result);
  } catch (err) {
    return halamanHasilJalin_({
      success: false,
      message: err && err.message ? err.message : "Terjadi kesalahan saat menyimpan pesanan."
    });
  }
}

function halamanHasilJalin_(result) {
  const safe = JSON.stringify(result).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
  const html = '<!doctype html><html><head><meta charset="utf-8"></head><body><script>' +
    'parent.postMessage(' + safe.replace(/</g, "\\u003c") + ' && Object.assign({type:"JALIN_ORDER_RESULT"}, ' + safe + '), "*");' +
    '</script></body></html>';
  return HtmlService.createHtmlOutput(html)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
