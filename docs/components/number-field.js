window.addEventListener("DOMContentLoaded", async () => {
  await window.m3eShowcase.webReady;

  const form = document.querySelector("#number-field-form");
  const result = document.querySelector("#number-field-result");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    result.textContent = `Quantity: ${new FormData(form).get("quantity")}`;
  });

  form.addEventListener("reset", () => {
    result.textContent = "";
  });

  const secretAmount = document.querySelector("#secret-on-demand");
  const secretStatus = document.querySelector("#secret-status");
  let secretLoaded = false;

  secretAmount.addEventListener("secret-beforetoggle", (e) => {
    if (e.newState !== "open" || secretLoaded) return;
    e.preventDefault();
    if (secretAmount.secretLoading) return;
    secretAmount.secretLoading = true;
    secretStatus.textContent = "Loading amount.";
    setTimeout(() => {
      secretAmount.value = 1234.5;
      secretLoaded = true;
      secretAmount.secretLoading = false;
      secretAmount.secretOpen = true;
      secretStatus.textContent = "Amount shown.";
    }, 1500);
  });
  secretAmount.addEventListener("secret-toggle", (e) => {
    if (e.newState === "closed") {
      secretLoaded = false;
      secretAmount.value = null;
      secretStatus.textContent = "Amount hidden.";
    }
  });

  const validationForm = document.querySelector("#secret-validation-form");
  const validationAmount = document.querySelector("#secret-validation-amount");
  const validationResult = document.querySelector("#secret-validation-result");

  validationAmount.addEventListener("input", () => {
    validationResult.textContent = "";
  });
  validationAmount.addEventListener("invalid", () => {
    validationResult.textContent = "Enter an amount between 0 and 10000.";
  });
  validationForm.addEventListener("submit", (e) => {
    e.preventDefault();
    validationResult.textContent = `Submitted sample amount: ${new FormData(validationForm).get("amount")}`;
  });
  validationForm.addEventListener("reset", () => {
    validationResult.textContent = "";
  });

  const onDemandForm = document.querySelector("#secret-on-demand-form");
  const onDemandAmount = document.querySelector("#secret-on-demand-amount");
  const onDemandStatus = document.querySelector("#secret-on-demand-status");
  const onDemandResult = document.querySelector("#secret-on-demand-result");
  let onDemandLoaded = false;
  let onDemandTimer;

  onDemandAmount.addEventListener("secret-beforetoggle", (e) => {
    if (e.newState !== "open" || onDemandLoaded) return;
    e.preventDefault();
    if (onDemandAmount.secretLoading) return;
    onDemandAmount.secretLoading = true;
    onDemandStatus.textContent = "Loading amount.";
    onDemandTimer = setTimeout(() => {
      onDemandAmount.value = 1234.5;
      onDemandAmount.secretPlaceholder = "";
      onDemandAmount.required = true;
      onDemandLoaded = true;
      onDemandAmount.secretLoading = false;
      onDemandAmount.secretOpen = true;
      onDemandStatus.textContent = "Amount loaded.";
      onDemandResult.textContent = "";
      onDemandTimer = undefined;
    }, 1500);
  });
  onDemandAmount.addEventListener("input", () => {
    onDemandResult.textContent = "";
  });
  onDemandAmount.addEventListener("invalid", () => {
    onDemandResult.textContent = "Enter a complete amount.";
  });
  onDemandForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(onDemandForm);
    if (!onDemandLoaded) data.delete("amount");
    onDemandResult.textContent = data.has("amount")
      ? "Loaded amount included in form data."
      : "Amount omitted from form data. The saved value would be kept.";
  });
  onDemandForm.addEventListener("reset", () => {
    clearTimeout(onDemandTimer);
    onDemandTimer = undefined;
    onDemandLoaded = false;
    onDemandAmount.secretLoading = false;
    onDemandAmount.secretOpen = false;
    onDemandAmount.secretPlaceholder = "Saved amount";
    onDemandAmount.required = false;
    onDemandStatus.textContent = "Amount saved.";
    onDemandResult.textContent = "";
  });

  const replacementForm = document.querySelector("#secret-replacement-form");
  const replacementAmount = document.querySelector("#secret-replacement-amount");
  const replacementStatus = document.querySelector("#secret-replacement-status");
  const replacementResult = document.querySelector("#secret-replacement-result");
  const toggleSavedAmount = document.querySelector("#toggle-saved-amount");
  let hasSavedAmount = true;

  function updateSavedAmount() {
    replacementAmount.required = !hasSavedAmount;
    replacementAmount.secretPlaceholder = hasSavedAmount ? "Saved amount" : "";
    replacementStatus.textContent = hasSavedAmount ? "Amount saved." : "No amount saved.";
    toggleSavedAmount.textContent = hasSavedAmount ? "Simulate no saved value" : "Simulate a saved value";
    replacementResult.textContent = "";
  }
  toggleSavedAmount.addEventListener("click", () => {
    hasSavedAmount = !hasSavedAmount;
    updateSavedAmount();
  });
  replacementAmount.addEventListener("input", () => {
    replacementResult.textContent = "";
  });
  replacementAmount.addEventListener("invalid", () => {
    replacementResult.textContent = "Enter a complete amount.";
  });
  replacementForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(replacementForm);
    if (data.get("amount") === "") data.delete("amount");
    replacementResult.textContent = data.has("amount")
      ? "Replacement included in form data."
      : "Amount omitted from form data. The saved value would be kept.";
  });
  replacementForm.addEventListener("reset", () => {
    hasSavedAmount = true;
    replacementAmount.secretOpen = false;
    updateSavedAmount();
  });
});
