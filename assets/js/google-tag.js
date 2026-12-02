(function () {
  "use strict";

  var TAG_ID = "";

  var CONVERSIONS = {
    call: "",
    whatsapp: "",
    form: "ads_conversion_Submit_lead_form_1"
  };

  var KEY = "mg-cookie-consent";
  var GRANTED = { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted", analytics_storage: "granted" };
  var DENIED = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" };

  if (!/^(AW|G|GT)-[A-Z0-9]+$/.test(TAG_ID) || TAG_ID.indexOf("XXXX") !== -1) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {  }

  gtag("consent", "default", Object.assign({ wait_for_update: 500 }, DENIED));
  if (saved === "granted") gtag("consent", "update", GRANTED);

  gtag("js", new Date());
  gtag("config", TAG_ID);
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(TAG_ID);
  document.head.appendChild(s);

  function convert(kind) {
    var c = CONVERSIONS[kind];
    if (!c) return;
    if (c.indexOf("/") !== -1) gtag("event", "conversion", { send_to: c });
    else gtag("event", c, {});
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href");
    if (href.indexOf("tel:") === 0) convert("call");
    else if (href.indexOf("wa.me/") !== -1) convert("whatsapp");
  });
  document.addEventListener("mg:lead", function () { convert("form"); });

  try {
    if (/\/thanks(\.html)?$/.test(location.pathname) && sessionStorage.getItem("mg-lead-convert") === "1") {
      sessionStorage.removeItem("mg-lead-convert");
      convert("form");
    }
  } catch (e) {  }

  var banner = null;
  function choose(value) {
    try { localStorage.setItem(KEY, value); } catch (e) {  }
    gtag("consent", "update", value === "granted" ? GRANTED : DENIED);
    if (banner) banner.hidden = true;
  }
  function showBanner() {
    if (!banner) {
      banner = document.createElement("div");
      banner.className = "cookie-banner";
      banner.setAttribute("role", "region");
      banner.setAttribute("aria-label", "Cookie choices");
      banner.innerHTML =
        '<p>We use cookies from Google to see which of our adverts bring enquiries. ' +
        'Is that OK? <a href="privacy.html#cookies">More info</a></p>' +
        '<div class="cookie-actions">' +
        '<button type="button" class="btn btn--ghost" data-cookie="denied">No thanks</button>' +
        '<button type="button" class="btn btn--primary" data-cookie="granted">Accept</button>' +
        '</div>';
      banner.addEventListener("click", function (e) {
        var b = e.target.closest("[data-cookie]");
        if (b) choose(b.getAttribute("data-cookie"));
      });
      document.body.appendChild(banner);
    }
    banner.hidden = false;
  }
  function ready() {

    Array.prototype.forEach.call(document.querySelectorAll("[data-cookie-settings]"), function (el) {
      el.hidden = false;
      el.addEventListener("click", function (e) { e.preventDefault(); showBanner(); });
    });
    if (saved !== "granted" && saved !== "denied") showBanner();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
