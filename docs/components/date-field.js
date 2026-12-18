window.addEventListener("DOMContentLoaded", async () => {
  await window.m3eShowcase.webReady;

  document.querySelector("#blackout-dates").blackoutDates = (date) => date.getDay() === 0 || date.getDay() === 6;
  document.querySelector("#special-dates").specialDates = (date) =>
    date.getFullYear() === 2026 && date.getMonth() === 0 && date.getDate() === 20;
  document.querySelector("#blackout-times").blackoutTimes = (time) => time.hour === 12;

  const form = document.querySelector("#date-field-form");
  const result = document.querySelector("#date-field-result");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    result.textContent = `Appointment: ${new FormData(form).get("appointment")}`;
  });
  form.addEventListener("reset", () => {
    result.textContent = "";
  });
});
