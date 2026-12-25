/* =========================================================
   Dr. Ghule Dental Care — GA4 Conversion & GBP UTM Tracking
   Replace G-XXXXXXXXXX with your GA4 Measurement ID anytime
   ========================================================= */
(function () {
  var GA4_MEASUREMENT_ID = "G-XXXXXXXXXX";

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  if (GA4_MEASUREMENT_ID && GA4_MEASUREMENT_ID !== "G-XXXXXXXXXX") {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA4_MEASUREMENT_ID);
    document.head.appendChild(s);
    gtag("js", new Date());
    gtag("config", GA4_MEASUREMENT_ID, { anonymize_ip: true });
  }

  // Persist GBP / Campaign UTM parameters across page navigation
  var utmKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
  try {
    var params = new URLSearchParams(window.location.search);
    utmKeys.forEach(function (k) {
      var v = params.get(k);
      if (v) sessionStorage.setItem("ghule_" + k, v);
    });
  } catch (e) {}

  function getAttribution() {
    var data = { page_path: window.location.pathname || "/" };
    try {
      utmKeys.forEach(function (k) {
        var v = sessionStorage.getItem("ghule_" + k);
        if (v) data[k] = v;
      });
    } catch (e) {}
    return data;
  }

  function trackClinicEvent(eventName, extra) {
    var payload = Object.assign({}, getAttribution(), extra || {});
    try {
      if (GA4_MEASUREMENT_ID && GA4_MEASUREMENT_ID !== "G-XXXXXXXXXX") {
        gtag("event", eventName, payload);
      } else {
        window.dataLayer.push(Object.assign({ event: eventName }, payload));
      }
    } catch (e) {}
  }
  window.trackClinicEvent = trackClinicEvent;

  // Track phone calls, Google Maps/Review links, and booking modal opens
  document.addEventListener("click", function (e) {
    var link = e.target && e.target.closest ? e.target.closest("a, button") : null;
    if (!link) return;

    var href = (link.getAttribute("href") || "").trim();
    if (href.indexOf("tel:") === 0) {
      trackClinicEvent("phone_call_click", { phone_number: href.replace("tel:", "") });
    } else if (href.indexOf("google.com/maps") >= 0) {
      trackClinicEvent("google_maps_click", { link_url: href });
    }

    var onClickAttr = link.getAttribute("onclick") || "";
    if (onClickAttr.indexOf("openBookingModal") >= 0) {
      trackClinicEvent("whatsapp_booking_open", { trigger_text: (link.textContent || "").trim().slice(0, 60) });
    }
  }, true);

  // Track completed appointment form submissions
  document.addEventListener("submit", function (e) {
    if (e.target && e.target.id === "bookingForm") {
      var trEl = document.getElementById("treatmentChoice");
      var docEl = document.getElementById("doctorChoice");
      trackClinicEvent("appointment_submit", {
        treatment_concern: trEl ? trEl.value : "",
        preferred_doctor: docEl ? docEl.value : ""
      });
    }
  }, true);
})();