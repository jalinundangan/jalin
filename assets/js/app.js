(() => {
  const ENDPOINT = "https://script.google.com/macros/s/AKfycby8wNIUIpdAhh4JsxuBjV_tPyQYjFcIeC2Kha9HV494Lfk8QA1aiVOnWIK4qV1NBufu/exec";
  const form = document.getElementById("orderForm");
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  if (!form) return;
  const frame = document.getElementById("jalinSubmitFrame");
  const statusBox = document.getElementById("formStatus");
  const submitButton = form.querySelector('button[type="submit"]');
  let waiting = false;

  function showStatus(message, type) {
    statusBox.textContent = message;
    statusBox.className = "form-status visible " + type;
  }

  function val(name) {
    const field = form.elements[name];
    return field ? String(field.value || "").trim() : "";
  }

  window.addEventListener("message", (event) => {
    if (event.source !== frame.contentWindow || !event.data || event.data.type !== "JALIN_ORDER_RESULT") return;
    waiting = false;
    submitButton.disabled = false;
    submitButton.querySelector("span").textContent = "Kirim permintaan pesanan";
    if (event.data.success) {
      showStatus("Pesanan berhasil diterima. Simpan ID pesanan kamu: " + event.data.order_id + ". Admin Jalin akan menghubungi kamu untuk langkah berikutnya.", "success");
      form.reset();
      window.location.hash = "pesan";
    } else {
      showStatus(event.data.message || "Pesanan belum berhasil dikirim. Silakan coba lagi atau hubungi admin.", "error");
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (waiting) return;
    if (!form.reportValidity()) return;
    if (!form.elements.consent.checked) {
      showStatus("Centang persetujuan penggunaan data sebelum mengirim pesanan.", "error");
      return;
    }
    waiting = true;
    submitButton.disabled = true;
    submitButton.querySelector("span").textContent = "Mengirim pesanan…";
    showStatus("Sedang mengirim pesanan. Mohon jangan tutup halaman ini.", "success");

    const payload = {
      customer: {
        full_name: val("customer_name"),
        whatsapp: val("whatsapp"),
        email: val("email")
      },
      service_type: "custom",
      custom_brief: val("custom_brief"),
      theme_id: "custom",
      package_code: "custom",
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

    window.setTimeout(() => {
      if (!waiting) return;
      waiting = false;
      submitButton.disabled = false;
      submitButton.querySelector("span").textContent = "Kirim permintaan pesanan";
      showStatus("Belum ada konfirmasi dari server. Coba muat ulang halaman; jika pesanan sudah masuk, jangan kirim ulang. Hubungi admin untuk pengecekan.", "error");
    }, 25000);
  });
})();