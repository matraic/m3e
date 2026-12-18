window.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#dropdown-form");
  const result = document.querySelector("#dropdown-result");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    result.textContent = `Toppings: ${new FormData(form).getAll("topping").join(", ")}`;
  });

  form.addEventListener("reset", () => {
    result.textContent = "";
  });
});
