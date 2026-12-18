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
});
