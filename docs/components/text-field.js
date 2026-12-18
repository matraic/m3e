window.addEventListener("DOMContentLoaded", () => {
  const selectionField = document.querySelector("#selection-field");
  document.querySelector("#select-first-name").addEventListener("click", () => {
    selectionField.focus();
    selectionField.setSelectionRange(0, 3);
  });

  const form = document.querySelector("#text-field-form");
  const result = document.querySelector("#text-field-result");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = new FormData(form).get("name");
    result.textContent = `Submitted name: ${name}`;
  });

  form.addEventListener("reset", () => {
    result.textContent = "";
  });
});
