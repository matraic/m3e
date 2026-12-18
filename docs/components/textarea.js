window.addEventListener("DOMContentLoaded", () => {
  const selectionField = document.querySelector("#selection-field");
  document.querySelector("#select-greeting").addEventListener("click", () => {
    selectionField.focus();
    selectionField.setSelectionRange(0, 5);
  });

  const form = document.querySelector("#textarea-form");
  const result = document.querySelector("#textarea-result");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const feedback = new FormData(form).get("feedback");
    result.textContent = `Submitted feedback: ${feedback}`;
  });

  form.addEventListener("reset", () => {
    result.textContent = "";
  });
});
