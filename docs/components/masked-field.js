window.addEventListener("DOMContentLoaded", () => {
  const field = document.querySelector("#card-number");
  field.resolveMask = (value) =>
    /^3[47]/.test(value.replace(/\D/g, "")) ? "0000 000000 00000" : "0000 0000 0000 0000";

  const selectionField = document.querySelector("#selection-field");
  document.querySelector("#select-prefix").addEventListener("click", () => {
    selectionField.focus();
    selectionField.setSelectionRange(0, 3);
  });

  const form = document.querySelector("#masked-field-form");
  const result = document.querySelector("#masked-field-result");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const values = new FormData(form);
    result.textContent = `Raw: ${JSON.stringify(values.get("raw"))} | Masked: ${JSON.stringify(values.get("masked"))}`;
  });

  form.addEventListener("reset", () => {
    result.textContent = "";
  });

  const requiredSecretForm = document.querySelector("#required-secret-form");
  const requiredSecretField = document.querySelector("#required-secret-field");
  const requiredSecretResult = document.querySelector("#required-secret-result");

  requiredSecretField.addEventListener("input", () => {
    requiredSecretResult.textContent = "";
  });

  requiredSecretField.addEventListener("invalid", () => {
    requiredSecretResult.textContent = "Enter a complete account number.";
  });

  requiredSecretForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const value = new FormData(requiredSecretForm).get("account");
    requiredSecretResult.textContent = `Submitted sample account: ${value}`;
  });

  requiredSecretForm.addEventListener("reset", () => {
    requiredSecretResult.textContent = "";
  });

  const savedSecretForm = document.querySelector("#saved-secret-form");
  const savedSecretField = document.querySelector("#saved-secret-field");
  const savedSecretStatus = document.querySelector("#saved-secret-status");
  const savedSecretResult = document.querySelector("#saved-secret-result");
  const toggleSaved = document.querySelector("#toggle-saved-secret");
  let hasSavedAccount = true;

  savedSecretField.addEventListener("input", () => {
    savedSecretResult.textContent = "";
  });

  savedSecretField.addEventListener("invalid", () => {
    savedSecretResult.textContent = "Enter a complete account number.";
  });

  function updateSavedState() {
    savedSecretField.required = !hasSavedAccount;
    savedSecretField.secretPlaceholder = hasSavedAccount ? "●●●● 1234" : "";
    savedSecretStatus.textContent = hasSavedAccount ? "Account number saved." : "No account number saved.";
    toggleSaved.textContent = hasSavedAccount ? "Simulate no saved value" : "Simulate a saved value";
    savedSecretResult.textContent = "";
  }

  toggleSaved.addEventListener("click", () => {
    hasSavedAccount = !hasSavedAccount;
    updateSavedState();
  });

  savedSecretForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(savedSecretForm);
    if (!data.get("account")) data.delete("account");
    savedSecretResult.textContent = data.has("account")
      ? "Replacement included in form data."
      : "Account omitted from form data. The saved value would be kept.";
  });

  savedSecretForm.addEventListener("reset", () => {
    hasSavedAccount = true;
    savedSecretField.secretOpen = false;
    updateSavedState();
  });

  const onDemandForm = document.querySelector("#on-demand-secret-form");
  const onDemandField = document.querySelector("#on-demand-secret-field");
  const onDemandStatus = document.querySelector("#on-demand-secret-status");
  const onDemandResult = document.querySelector("#on-demand-secret-result");
  let onDemandLoaded = false;
  let onDemandTimer;

  onDemandField.addEventListener("secret-beforetoggle", (e) => {
    if (e.newState !== "open" || onDemandLoaded) return;
    e.preventDefault();
    if (onDemandField.secretLoading) return;

    onDemandField.secretLoading = true;
    onDemandStatus.textContent = "Loading account number.";
    onDemandTimer = setTimeout(() => {
      onDemandField.value = "00001234";
      onDemandField.secretPlaceholder = "";
      onDemandField.required = true;
      onDemandLoaded = true;
      onDemandField.secretLoading = false;
      onDemandField.secretOpen = true;
      onDemandStatus.textContent = "Account number loaded.";
      onDemandResult.textContent = "";
      onDemandTimer = undefined;
    }, 1500);
  });

  onDemandField.addEventListener("input", () => {
    onDemandResult.textContent = "";
  });

  onDemandField.addEventListener("invalid", () => {
    onDemandResult.textContent = "Enter a complete account number.";
  });

  onDemandForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(onDemandForm);
    if (!onDemandLoaded) data.delete("account");
    onDemandResult.textContent = data.has("account")
      ? "Loaded account included in form data."
      : "Account omitted from form data. The saved value would be kept.";
  });

  onDemandForm.addEventListener("reset", () => {
    clearTimeout(onDemandTimer);
    onDemandTimer = undefined;
    onDemandLoaded = false;
    onDemandField.secretLoading = false;
    onDemandField.secretOpen = false;
    onDemandField.secretPlaceholder = "●●●● 1234";
    onDemandField.required = false;
    onDemandStatus.textContent = "Account number saved.";
    onDemandResult.textContent = "";
  });

  const account = document.querySelector("#on-demand-account");
  const status = document.querySelector("#on-demand-status");
  let loaded = false;

  account.addEventListener("secret-beforetoggle", (e) => {
    if (e.newState !== "open" || loaded) return;
    e.preventDefault();
    if (!account.secretLoading) loadAccount();
  });

  account.addEventListener("secret-toggle", (e) => {
    if (e.newState === "closed") {
      loaded = false;
      account.value = "";
      status.textContent = "Account number hidden.";
    } else {
      status.textContent = "Account number shown.";
    }
  });

  async function loadAccount() {
    account.secretLoading = true;
    status.textContent = "Loading account number.";
    try {
      const value = await new Promise((resolve) => setTimeout(() => resolve("00001234"), 1500));
      account.value = value;
      loaded = true;
      account.secretOpen = true;
    } catch (e) {
      console.error("Failed to load account number:", e);
      status.textContent = "Unable to load account number. Try again.";
    } finally {
      account.secretLoading = false;
    }
  }
});
