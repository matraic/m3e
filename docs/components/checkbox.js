window.addEventListener("DOMContentLoaded", async () => {
  await window.m3eShowcase.webReady;

  const form = document.querySelector("form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    form.checkValidity();
  });
});
