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
});
