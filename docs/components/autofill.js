window.addEventListener("DOMContentLoaded", () => {
  const monitor = document.querySelector("#autofill-monitor");
  const result = document.querySelector("#autofill-result");

  monitor.addEventListener("autofill", (e) => {
    result.textContent = e.detail.isAutofilled ? "Autofilled" : "Not autofilled";
  });
});
