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

  const secretDate = document.querySelector("#secret-on-demand");
  const secretStatus = document.querySelector("#secret-status");
  let secretLoaded = false;

  secretDate.addEventListener("secret-beforetoggle", (e) => {
    if (e.newState !== "open" || secretLoaded) return;
    e.preventDefault();
    if (secretDate.secretLoading) return;
    secretDate.secretLoading = true;
    secretStatus.textContent = "Loading date.";
    setTimeout(() => {
      secretDate.value = new Date(2026, 0, 15);
      secretLoaded = true;
      secretDate.secretLoading = false;
      secretDate.secretOpen = true;
      secretStatus.textContent = "Date shown.";
    }, 1500);
  });

  secretDate.addEventListener("secret-toggle", (e) => {
    if (e.newState === "closed") {
      secretLoaded = false;
      secretDate.value = null;
      secretStatus.textContent = "Date hidden.";
    }
  });

  const validationForm = document.querySelector("#secret-validation-form");
  const validationDate = document.querySelector("#secret-validation-date");
  const validationResult = document.querySelector("#secret-validation-result");

  validationDate.addEventListener("input", () => {
    validationResult.textContent = "";
  });
  validationDate.addEventListener("invalid", () => {
    validationResult.textContent = "Enter a date in 2026.";
  });
  validationForm.addEventListener("submit", (e) => {
    e.preventDefault();
    validationResult.textContent = `Submitted sample date: ${new FormData(validationForm).get("date")}`;
  });
  validationForm.addEventListener("reset", () => {
    validationResult.textContent = "";
  });

  const onDemandForm = document.querySelector("#secret-on-demand-form");
  const onDemandDate = document.querySelector("#secret-on-demand-date");
  const onDemandStatus = document.querySelector("#secret-on-demand-status");
  const onDemandResult = document.querySelector("#secret-on-demand-result");
  let onDemandLoaded = false;
  let onDemandTimer;

  onDemandDate.addEventListener("secret-beforetoggle", (e) => {
    if (e.newState !== "open" || onDemandLoaded) return;
    e.preventDefault();
    if (onDemandDate.secretLoading) return;
    onDemandDate.secretLoading = true;
    onDemandStatus.textContent = "Loading date.";
    onDemandTimer = setTimeout(() => {
      onDemandDate.value = new Date(2026, 0, 15);
      onDemandDate.secretPlaceholder = "";
      onDemandDate.required = true;
      onDemandLoaded = true;
      onDemandDate.secretLoading = false;
      onDemandDate.secretOpen = true;
      onDemandStatus.textContent = "Date loaded.";
      onDemandResult.textContent = "";
      onDemandTimer = undefined;
    }, 1500);
  });
  onDemandDate.addEventListener("input", () => {
    onDemandResult.textContent = "";
  });
  onDemandDate.addEventListener("invalid", () => {
    onDemandResult.textContent = "Enter a complete date.";
  });
  onDemandForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(onDemandForm);
    onDemandResult.textContent = data.has("date")
      ? "Loaded date included in form data."
      : "Date omitted from form data. The saved value would be kept.";
  });
  onDemandForm.addEventListener("reset", () => {
    clearTimeout(onDemandTimer);
    onDemandTimer = undefined;
    onDemandLoaded = false;
    onDemandDate.secretLoading = false;
    onDemandDate.secretOpen = false;
    onDemandDate.secretPlaceholder = "Saved date";
    onDemandDate.required = false;
    onDemandStatus.textContent = "Date saved.";
    onDemandResult.textContent = "";
  });

  const replacementForm = document.querySelector("#secret-replacement-form");
  const replacementDate = document.querySelector("#secret-replacement-date");
  const replacementStatus = document.querySelector("#secret-replacement-status");
  const replacementResult = document.querySelector("#secret-replacement-result");
  const toggleSavedDate = document.querySelector("#toggle-saved-date");
  let hasSavedDate = true;

  function updateSavedDate() {
    replacementDate.required = !hasSavedDate;
    replacementDate.secretPlaceholder = hasSavedDate ? "Saved date" : "";
    replacementStatus.textContent = hasSavedDate ? "Date saved." : "No date saved.";
    toggleSavedDate.textContent = hasSavedDate ? "Simulate no saved value" : "Simulate a saved value";
    replacementResult.textContent = "";
  }
  toggleSavedDate.addEventListener("click", () => {
    hasSavedDate = !hasSavedDate;
    updateSavedDate();
  });
  replacementDate.addEventListener("input", () => {
    replacementResult.textContent = "";
  });
  replacementDate.addEventListener("invalid", () => {
    replacementResult.textContent = "Enter a complete date.";
  });
  replacementForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(replacementForm);
    replacementResult.textContent = data.has("date")
      ? "Replacement included in form data."
      : "Date omitted from form data. The saved value would be kept.";
  });
  replacementForm.addEventListener("reset", () => {
    hasSavedDate = true;
    replacementDate.secretOpen = false;
    updateSavedDate();
  });
});
