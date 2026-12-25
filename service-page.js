/* =========================================================
   Shared Script for Dedicated Treatment & Symptom Pages
   Works directly with /booking-sync.js?v=3 (Supabase sync)
   ========================================================= */
const WHATSAPP_NUMBER = "919067801333";

function openBookingModal(presetTreatment) {
  const modal = document.getElementById("bookingModal");
  if (!modal) return;

  const dateInput = document.getElementById("preferredDate");
  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    const minDate = `${yyyy}-${mm}-${dd}`;
    dateInput.min = minDate;
    if (!dateInput.value) dateInput.value = minDate;
  }

  const trEl = document.getElementById("treatmentChoice");
  const defaultTr = presetTreatment || (document.body.getAttribute("data-default-treatment") || "");
  if (trEl && defaultTr) {
    for (let i = 0; i < trEl.options.length; i++) {
      if (trEl.options[i].value === defaultTr) {
        trEl.selectedIndex = i;
        break;
      }
    }
  }

  modal.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeBookingModal() {
  const modal = document.getElementById("bookingModal");
  if (!modal) return;
  modal.classList.remove("open");
  document.body.style.overflow = "";
}

function submitWhatsAppBooking(event) {
  event.preventDefault();

  const name = document.getElementById("patientName").value.trim();
  const phone = document.getElementById("patientPhone").value.trim();
  const doctorEl = document.getElementById("doctorChoice");
  const treatmentEl = document.getElementById("treatmentChoice");
  const dateVal = document.getElementById("preferredDate").value;
  const slotEl = document.getElementById("preferredSlot");
  const notes = document.getElementById("patientNotes").value.trim();

  const doctor = doctorEl.options[doctorEl.selectedIndex].text;
  const treatment = treatmentEl.options[treatmentEl.selectedIndex].text;
  const slot = slotEl.options[slotEl.selectedIndex].text;

  let formattedDate = dateVal;
  if (dateVal && dateVal.includes("-")) {
    const parts = dateVal.split("-");
    formattedDate = `${parts[2]}-${parts[1]}-${parts[0]}`;
    const chosenDay = new Date(dateVal + "T00:00:00").getDay();
    if (chosenDay === 0) {
      alert("The clinic is closed on Sundays (open Monday – Saturday). Please choose a date from Monday to Saturday.");
      return;
    }
  }

  const message =
    `Hello, I would like to book an appointment at Dr. Ghule Dental Care & Root Canal Centre, Ambajogai.\n\n` +
    `• Patient Name: ${name}\n` +
    `• Mobile Number: ${phone}\n` +
    `• Preferred Doctor: ${doctor}\n` +
    `• Treatment / Concern: ${treatment}\n` +
    `• Preferred Date: ${formattedDate}\n` +
    `• Preferred Time Slot: ${slot}` +
    (notes ? `\n• Notes / Symptoms: ${notes}` : "");

  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(waUrl, "_blank", "noopener,noreferrer");
  closeBookingModal();
}

document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("bookingModal");
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeBookingModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeBookingModal();
  });
  document.addEventListener("toggle", (e) => {
    const t = e.target;
    if (t && t.classList && t.classList.contains("faq-item") && t.open) {
      document.querySelectorAll(".faq-item[open]").forEach((other) => {
        if (other !== t) other.removeAttribute("open");
      });
    }
  }, true);
});