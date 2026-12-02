/**
 * JALIN DASHBOARD API
 * Admin access: Script Property JALIN_ADMIN_PASSWORD (never hardcode it).
 * Customer access: random bearer token; only its SHA-256 hash is stored.
 */
const JALIN_DASHBOARD = {
  accessSheet: "CUSTOMER_ACCESS",
  statuses: ["submitted", "confirmed", "in_progress", "revision", "completed", "cancelled"],
  payments: ["unpaid", "dp_paid", "paid", "refunded"]
};

function buatAksesCustomerJalin_(orderId, customerId) {
  const ss = SpreadsheetApp.openById(JALIN_ORDER_CONFIG.spreadsheetId);
  const sh = siapkanSheetAksesJalin_(ss);
  const token = Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, "");
  const hash = hashTokenJalin_(token);
  sh.appendRow([orderId, customerId, hash, new Date(), ""]);
  return token;
}

function prosesDashboardJalin_(data) {
  const action = String(data.action || "");
  if (action === "admin_login" || action === "admin_list" || action === "admin_update") {
    wajibAdminJalin_(data.password);
    if (action === "admin_login") return {success:true, message:"Akses admin terverifikasi."};
    if (action === "admin_list") return {success:true, orders:daftarPesananAdminJalin_()};
    if (action === "admin_update") return perbaruiPesananAdminJalin_(data);
  }
  if (action === "customer_get") return ambilPesananCustomerJalin_(data.access_token);
  throw new Error("Aksi dashboard tidak dikenal.");
}

function wajibAdminJalin_(password) {
  const expected = PropertiesService.getScriptProperties().getProperty("JALIN_ADMIN_PASSWORD");
  if (!expected || expected.length < 12) {
    throw new Error("Akses admin belum dikonfigurasi. Admin perlu mengatur Script Property JALIN_ADMIN_PASSWORD (minimal 12 karakter).");
  }
  if (!password || String(password) !== expected) throw new Error("Kata sandi admin salah.");
}

function daftarPesananAdminJalin_() {
  const ss = SpreadsheetApp.openById(JALIN_ORDER_CONFIG.spreadsheetId);
  const orders = bacaTabelJalin_(ss, "ORDERS");
  const customers = bacaTabelJalin_(ss, "CUSTOMERS");
  const couples = bacaTabelJalin_(ss, "COUPLES");
  const customerMap = {};
  const coupleMap = {};
  customers.rows.forEach(r => customerMap[String(r.customer_id || "")] = r);
  couples.rows.forEach(r => coupleMap[String(r.order_id || "")] = r);
  return orders.rows.slice(-300).reverse().map(o => {
    const c = customerMap[String(o.customer_id || "")] || {};
    const p = coupleMap[String(o.order_id || "")] || {};
    return {
      order_id:String(o.order_id || ""),
      customer_name:String(c.full_name || c.customer_name || ""),
      whatsapp:String(c.whatsapp || ""),
      email:String(c.email || ""),
      groom_name:String(p.groom_full_name || ""),
      bride_name:String(p.bride_full_name || ""),
      theme_id:String(o.theme_id || ""),
      status:String(o.status || "submitted"),
      payment_status:String(o.payment_status || o.payment || "unpaid"),
      payment_amount:Number(o.payment_amount || 0),
      admin_note:String(o.admin_note || ""),
      submitted_at:String(o.submitted_at || o.created_at || "")
    };
  });
}

function perbaruiPesananAdminJalin_(data) {
  const orderId = String(data.order_id || "").trim();
  if (!orderId) throw new Error("ID pesanan wajib diisi.");
  const ss = SpreadsheetApp.openById(JALIN_ORDER_CONFIG.spreadsheetId);
  const sh = ss.getSheetByName("ORDERS");
  if (!sh) throw new Error("Sheet ORDERS tidak ditemukan.");
  const header = sh.getRange(1,1,1,sh.getLastColumn()).getValues()[0].map(String);
  const col = {};
  header.forEach((h,i) => col[h] = i + 1);
  ["status","payment_status","payment_amount","admin_note","updated_at"].forEach(k => {
    if (!col[k]) { const n=sh.getLastColumn()+1; sh.getRange(1,n).setValue(k); col[k]=n; }
  });
  const values = sh.getDataRange().getValues();
  let row = -1;
  for (let i=1;i<values.length;i++) if (String(values[i][col.order_id-1]) === orderId) { row=i+1; break; }
  if (row < 0) throw new Error("Pesanan tidak ditemukan.");
  if (data.status !== undefined) {
    const s=String(data.status);
    if (!JALIN_DASHBOARD.statuses.includes(s)) throw new Error("Status pesanan tidak valid.");
    sh.getRange(row,col.status).setValue(s);
  }
  if (data.payment_status !== undefined) {
    const p=String(data.payment_status);
    if (!JALIN_DASHBOARD.payments.includes(p)) throw new Error("Status pembayaran tidak valid.");
    sh.getRange(row,col.payment_status).setValue(p);
  }
  if (data.payment_amount !== undefined) {
    const amount=Number(data.payment_amount);
    if (!Number.isFinite(amount) || amount < 0) throw new Error("Nominal pembayaran tidak valid.");
    sh.getRange(row,col.payment_amount).setValue(amount);
  }
  if (data.admin_note !== undefined) sh.getRange(row,col.admin_note).setValue(String(data.admin_note).slice(0,1000));
  sh.getRange(row,col.updated_at).setValue(new Date());
  SpreadsheetApp.flush();
  return {success:true,message:"Pesanan berhasil diperbarui."};
}

function ambilPesananCustomerJalin_(token) {
  if (!token || String(token).length < 40) throw new Error("Tautan akses tidak valid atau tidak lengkap.");
  const ss = SpreadsheetApp.openById(JALIN_ORDER_CONFIG.spreadsheetId);
  const access = bacaTabelJalin_(ss, JALIN_DASHBOARD.accessSheet);
  const hash = hashTokenJalin_(String(token));
  const record = access.rows.find(r => String(r.token_hash || "") === hash && !r.revoked_at);
  if (!record) throw new Error("Tautan akses tidak ditemukan atau sudah dinonaktifkan.");
  const order = cariBarisJalin_(ss, "ORDERS", "order_id", record.order_id);
  const customer = cariBarisJalin_(ss, "CUSTOMERS", "customer_id", record.customer_id);
  const couple = cariBarisJalin_(ss, "COUPLES", "order_id", record.order_id);
  const events = bacaTabelJalin_(ss, "EVENTS").rows.filter(r => String(r.order_id || "") === String(record.order_id));
  if (!order) throw new Error("Data pesanan tidak ditemukan.");
  return {success:true,order:{
    order_id:String(order.order_id || ""),
    status:String(order.status || "submitted"),
    payment_status:String(order.payment_status || order.payment || "unpaid"),
    payment_amount:Number(order.payment_amount || 0),
    theme_id:String(order.theme_id || ""),
    submitted_at:String(order.submitted_at || order.created_at || ""),
    admin_note:String(order.customer_note || ""),
    customer_name:String(customer.full_name || ""),
    groom_name:String(couple.groom_full_name || ""),
    bride_name:String(couple.bride_full_name || ""),
    events:events.map(e=>({type:String(e.event_type||""),date:String(e.event_date||""),start:String(e.start_time||""),venue:String(e.venue_name||""),address:String(e.address||"")}))
  }};
}

function bacaTabelJalin_(ss, name) {
  const sh=ss.getSheetByName(name);
  if (!sh || sh.getLastRow()<1 || sh.getLastColumn()<1) return {rows:[]};
  const values=sh.getDataRange().getValues();
  const headers=values[0].map(String);
  return {rows:values.slice(1).filter(r=>r.some(v=>v!=="")).map(r=>{
    const o={}; headers.forEach((h,i)=>o[h]=r[i] instanceof Date ? r[i].toISOString() : r[i]); return o;
  })};
}

function cariBarisJalin_(ss, sheetName, key, value) {
  const sh=ss.getSheetByName(sheetName);
  if (!sh || sh.getLastRow()<2) return {};
  const values=sh.getDataRange().getValues(), headers=values[0].map(String), index=headers.indexOf(key);
  if(index<0) return {};
  for(let i=1;i<values.length;i++) if(String(values[i][index])===String(value)) {
    const o={}; headers.forEach((h,j)=>o[h]=values[i][j] instanceof Date ? values[i][j].toISOString() : values[i][j]); return o;
  }
  return {};
}

function siapkanSheetAksesJalin_(ss) {
  let sh=ss.getSheetByName(JALIN_DASHBOARD.accessSheet);
  if(!sh) sh=ss.insertSheet(JALIN_DASHBOARD.accessSheet);
  if(sh.getLastRow()===0) sh.appendRow(["order_id","customer_id","token_hash","created_at","revoked_at"]);
  return sh;
}

function hashTokenJalin_(token) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token, Utilities.Charset.UTF_8)
    .map(b => ("0"+((b+256)%256).toString(16)).slice(-2)).join("");
}
