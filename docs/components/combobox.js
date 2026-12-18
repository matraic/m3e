window.addEventListener("DOMContentLoaded", () => {
  const customFilter = document.querySelector("#custom-filter");
  customFilter.filter = (option, term) =>
    option.value.toLocaleLowerCase().startsWith(term.toLocaleLowerCase());

  const lazy = document.querySelector("#lazy-fruit");
  const fruit = ["Apple", "Pear", "Orange"];
  let timer;

  lazy.addEventListener("query", (e) => {
    clearTimeout(timer);
    lazy.querySelectorAll("m3e-option").forEach((option) => option.remove());
    lazy.loading = true;
    const term = e.detail.term.trim().toLocaleLowerCase();
    timer = setTimeout(() => {
      fruit.filter((name) => name.toLocaleLowerCase().includes(term)).forEach((name) => {
        const option = document.createElement("m3e-option");
        option.textContent = name;
        lazy.append(option);
      });
      lazy.loading = false;
    }, 600);
  });

  const form = document.querySelector("#combobox-form");
  const result = document.querySelector("#combobox-result");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    result.textContent = `Tags: ${new FormData(form).getAll("tags").join(", ")}`;
  });

  form.addEventListener("reset", () => {
    result.textContent = "";
  });
});
