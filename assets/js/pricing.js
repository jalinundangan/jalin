/* Jalin Undangan — public price and promotion renderer.
   Values come from SETTINGS through the public Apps Script JSONP endpoint. */
(function () {
  "use strict";
  var ENDPOINT = "https://script.google.com/macros/s/AKfycby8wNIUIpdAhh4JsxuBjV_tPyQYjFcIeC2Kha9HV494Lfk8QA1aiVOnWIK4qV1NBufu/exec";
  var fallback = {price_regular:500000,price_sale:400000,promo_active:true,promo_name:"PROMO SPESIAL JALIN",promo_headline:"Hari istimewamu, harga spesial.",promo_description:"Semua tema undangan digital Jalin sekarang bisa didapatkan dengan harga promo.",discount_percent:20,saving:100000};
  var settled = false;
  var popup = document.querySelector(".promo-overlay");
  if (popup) popup.style.visibility = "hidden";

  function rupiah(value) {
    return "Rp" + Math.round(Number(value) || 0).toLocaleString("id-ID");
  }
  function setText(selector, value, root) {
    (root || document).querySelectorAll(selector).forEach(function(el){ el.textContent = value; });
  }
  function render(config) {
    var regular = Math.max(0, Number(config.price_regular) || fallback.price_regular);
    var sale = Math.max(0, Number(config.price_sale) || regular);
    var active = !!config.promo_active && sale < regular;
    var current = active ? sale : regular;
    var percent = active ? (Number(config.discount_percent) || Math.round((regular-sale)/regular*100)) : 0;
    var saving = active ? (Number(config.saving) || regular-sale) : 0;

    setText(".theme-price-old", rupiah(regular));
    setText(".theme-price-current", rupiah(current));
    setText(".theme-price-discount", active ? "HEMAT " + percent + "%" : "");
    document.querySelectorAll(".theme-price-old,.theme-price-discount").forEach(function(el){el.hidden=!active;});
    setText(".price-old", rupiah(regular));
    setText(".price-current", rupiah(current));
    setText(".price-discount", active ? "DISKON " + percent + "%" : "");
    setText(".price-saving", active ? "Hemat " + rupiah(saving) : "Harga berlaku saat ini");
    setText(".price-note", active ? "Harga promo " + rupiah(current) + " dari harga normal " + rupiah(regular) + " (diskon " + percent + "%)." : "Harga paket undangan digital Jalin: " + rupiah(regular) + ".");
    document.querySelectorAll(".price-old,.price-discount").forEach(function(el){el.hidden=!active;});

    if (popup) {
      if (!active) {
        popup.classList.remove("is-open");
        popup.setAttribute("aria-hidden","true");
        popup.style.display = "none";
      } else {
        popup.style.display = "";
        popup.style.visibility = "visible";
        setText(".promo-kicker", config.promo_name || "PROMO SPESIAL JALIN", popup);
        setText(".promo-dialog h2", config.promo_headline || fallback.promo_headline, popup);
        setText(".promo-copy", config.promo_description || fallback.promo_description, popup);
        setText(".promo-old", rupiah(regular), popup);
        setText(".promo-current", rupiah(sale), popup);
        setText(".promo-save", "DISKON " + percent + "% · HEMAT " + rupiah(saving), popup);
      }
    }
    settled = true;
  }

  window.jalinApplyPricing = render;
  window.jalinPricingReady = false;
  var callback = "__jalinPricingCallback";
  window[callback] = function(data) {
    window.jalinPricingReady = true;
    render(data || fallback);
    try { delete window[callback]; } catch(e) { window[callback] = undefined; }
  };
  var script = document.createElement("script");
  script.src = ENDPOINT + "?callback=" + callback + "&v=1";
  script.onerror = function(){ if(!settled){render(fallback); if(popup) popup.style.visibility="visible";} };
  document.head.appendChild(script);
  window.setTimeout(function(){
    if (!settled) { render(fallback); if(popup) popup.style.visibility="visible"; }
  }, 6000);
})();