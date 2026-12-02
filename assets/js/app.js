(() => {
  const ENDPOINT = "https://script.google.com/macros/s/AKfycbxkv9MRuaK4nKhGDHQ2_Pr_dlpqTQWGJstpoQxUECu0-kpmeMpJB55jhwmeFfwHxA/exec";
  const form = document.getElementById("orderForm");
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  if (!form) return;

  const frame = document.getElementById("jalinSubmitFrame");
  const statusBox = document.getElementById("formStatus");
  const submitButton = form.querySelector('button[type="submit"]');
  let waiting = false;
  let activeRequestId = "";
  let timeoutHandle = 0;

  function createRequestId() {
    return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() :
      ("jalin-" + Date.now() + "-" + Math.random().toString(16).slice(2));
  }
  const themeSelect = form.elements.theme_id;
  const briefField = document.getElementById("briefField");
  const briefInput = form.elements.custom_brief;
  const eventDate = form.elements.event_date;
  const startTime = form.elements.start_time;
  const endTime = form.elements.end_time;
  const requestedTheme = new URLSearchParams(window.location.search).get("theme");
  const themeAliases = { "yh ola-ardan": "taman", "yh ola_ardan": "taman", "yh ola": "taman", "yhola-ardan": "taman" };
  const normalizedRequestedTheme = requestedTheme ? (themeAliases[requestedTheme.toLowerCase()] || requestedTheme.toLowerCase()) : "";
  if (themeSelect && normalizedRequestedTheme && [...themeSelect.options].some(o => o.value === normalizedRequestedTheme)) {
    themeSelect.value = normalizedRequestedTheme;
  }

  function jakartaToday() {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(new Date());
    const part = Object.fromEntries(parts.map(p => [p.type, p.value]));
    return part.year + "-" + part.month + "-" + part.day;
  }
  if (eventDate) eventDate.min = jakartaToday();

  function syncThemeChoice() {
    const isCustom = !themeSelect || themeSelect.value === "custom";
    if (briefField) briefField.hidden = !isCustom;
    if (briefInput) briefInput.required = isCustom;
  }
  if (themeSelect) themeSelect.addEventListener("change", syncThemeChoice);
  syncThemeChoice();

  function validateEventTime() {
    if (!startTime || !endTime) return true;
    startTime.setCustomValidity("");
    endTime.setCustomValidity("");
    const start = startTime.value;
    const end = endTime.value;
    if (!!start !== !!end) {
      const message = "Isi waktu mulai dan waktu selesai, atau kosongkan keduanya.";
      if (!start) startTime.setCustomValidity(message);
      if (!end) endTime.setCustomValidity(message);
      return false;
    }
    if (start && end && end <= start) {
      endTime.setCustomValidity("Waktu selesai harus setelah waktu mulai.");
      return false;
    }
    return true;
  }
  [eventDate, startTime, endTime].filter(Boolean).forEach(field => {
    field.addEventListener("change", validateEventTime);
    field.addEventListener("input", validateEventTime);
  });

  function showStatus(message, type) {
    statusBox.textContent = message;
    statusBox.className = "form-status visible " + type;
  }

  function val(name) {
    const field = form.elements[name];
    return field ? String(field.value || "").trim() : "";
  }

  window.addEventListener("message", (event) => {
    if (!event.data || event.data.type !== "JALIN_ORDER_RESULT" ||
        !activeRequestId || event.data.request_id !== activeRequestId) return;
    if (timeoutHandle) window.clearTimeout(timeoutHandle);
    timeoutHandle = 0;
    activeRequestId = "";
    waiting = false;
    submitButton.disabled = false;
    submitButton.querySelector("span").textContent = "Kirim permintaan pesanan";
    if (event.data.success) {
      const orderId = String(event.data.order_id || "");
      const customerName = val("customer_name");
      const whatsappMessage = "Halo Admin Jalin, saya sudah mengisi formulir pemesanan undangan.\nNama: " + customerName + "\nID Pesanan: " + orderId + "\nMohon info langkah selanjutnya.";
      showStatus("Pesanan berhasil diterima. ID pesanan kamu: " + orderId + ". Klik tombol WhatsApp di bawah agar admin dapat mencocokkan pesanan. Tunggu konfirmasi biaya dan instruksi pembayaran resmi; jangan transfer sebelum mendapatkannya.", "success");
      const whatsappLink = document.createElement("a");
      whatsappLink.href = "https://wa.me/62881081180300?text=" + encodeURIComponent(whatsappMessage);
      whatsappLink.target = "_blank";
      whatsappLink.rel = "noopener noreferrer";
      whatsappLink.textContent = "Lanjutkan ke WhatsApp Admin";
      whatsappLink.style.display = "inline-block";
      whatsappLink.style.marginTop = "12px";
      whatsappLink.style.padding = "12px 18px";
      whatsappLink.style.borderRadius = "999px";
      whatsappLink.style.background = "#1f8f55";
      whatsappLink.style.color = "#ffffff";
      whatsappLink.style.fontWeight = "700";
      whatsappLink.style.textDecoration = "none";
      statusBox.appendChild(document.createElement("br"));
      statusBox.appendChild(whatsappLink);
      const accessToken = String(event.data.customer_access_token || "");
      if (accessToken) {
        const accountLink = document.createElement("a");
        accountLink.href = "akun.html?access=" + encodeURIComponent(accessToken);
        accountLink.textContent = "Lihat Dashboard Pesanan";
        accountLink.style.display = "inline-block";
        accountLink.style.marginTop = "10px";
        accountLink.style.marginLeft = "10px";
        accountLink.style.padding = "12px 18px";
        accountLink.style.borderRadius = "999px";
        accountLink.style.background = "#594431";
        accountLink.style.color = "#ffffff";
        accountLink.style.fontWeight = "700";
        accountLink.style.textDecoration = "none";
        statusBox.appendChild(document.createElement("br"));
        statusBox.appendChild(accountLink);
      }
      form.reset();
      if (eventDate) eventDate.min = jakartaToday();
      syncThemeChoice();
      window.location.hash = "pesan";
    } else {
      showStatus(event.data.message || "Pesanan belum berhasil dikirim. Silakan coba lagi atau hubungi admin.", "error");
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (waiting) return;
    if (!validateEventTime()) {
      endTime && endTime.reportValidity();
      startTime && startTime.reportValidity();
      return;
    }
    if (!form.reportValidity()) return;
    if (!form.elements.consent.checked) {
      showStatus("Centang persetujuan penggunaan data sebelum mengirim pesanan.", "error");
      return;
    }

    waiting = true;
    submitButton.disabled = true;
    submitButton.querySelector("span").textContent = "Mengirim pesanan…";
    showStatus("Sedang mengirim pesanan. Mohon jangan tutup halaman ini.", "success");

    const selectedTheme = val("theme_id");
    const selectedService = selectedTheme === "custom" ? "custom" : "template";
    activeRequestId = createRequestId();
    const payload = {
      request_id: activeRequestId,
      customer: {
        full_name: val("customer_name"),
        whatsapp: val("whatsapp"),
        email: val("email")
      },
      service_type: selectedService,
      custom_brief: val("custom_brief"),
      theme_id: selectedTheme,
      package_code: selectedTheme,
      couple: {
        groom_full_name: val("groom_full_name"),
        groom_nickname: val("groom_nickname"),
        groom_father: val("groom_father"),
        groom_mother: val("groom_mother"),
        bride_full_name: val("bride_full_name"),
        bride_nickname: val("bride_nickname"),
        bride_father: val("bride_father"),
        bride_mother: val("bride_mother"),
        opening_text: "",
        closing_text: "",
        love_story: ""
      },
      events: [{
        event_type: val("event_type"),
        event_date: val("event_date"),
        start_time: val("start_time"),
        end_time: val("end_time"),
        timezone: "Asia/Jakarta",
        venue_name: val("venue_name"),
        address: val("address"),
        maps_url: "",
        notes: ""
      }],
      website: val("website")
    };

    const transport = document.createElement("form");
    transport.method = "POST";
    transport.action = ENDPOINT;
    transport.target = "jalinSubmitFrame";
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = "payload";
    input.value = JSON.stringify(payload);
    transport.appendChild(input);
    document.body.appendChild(transport);
    transport.submit();
    transport.remove();

    timeoutHandle = window.setTimeout(() => {
      if (!waiting || !activeRequestId) return;
      // Keep the request ID active and the submit button locked: Apps Script may
      // finish writing after the browser's wait threshold. This prevents a
      // second click from creating a duplicate order and still accepts a late reply.
      showStatus("Server belum memberi konfirmasi setelah 90 detik. Pesanan mungkin sudah tersimpan. Jangan kirim ulang dulu; hubungi admin untuk mengecek status. Jika server membalas terlambat, hasilnya akan tetap muncul di sini.", "error");
    }, 90000);
  });
})();