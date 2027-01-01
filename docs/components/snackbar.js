document.addEventListener("DOMContentLoaded", async () => {
  await window.m3eShowcase.webReady;

  const example1 = document.querySelector("#example1");
  example1.addEventListener("click", () => {
    M3eSnackbar.open("File deleted");
  });

  const example2 = document.querySelector("#example2");
  example2.addEventListener("click", () => {
    M3eSnackbar.open("File deleted", "Undo", {
      actionCallback: () => {
        // Undo logic here
      },
    });
  });

  const example3 = document.querySelector("#example3");
  example3.addEventListener("click", () => {
    M3eSnackbar.open("File deleted", true);
  });

  document.querySelectorAll("[data-snackbar-example]").forEach((button) => {
    button.addEventListener("click", () => {
      document.getElementById(button.dataset.snackbarExample).open = true;
    });
  });

  document.querySelector("#placement-center").addEventListener("click", () => {
    M3eSnackbar.open("Centered snackbar", true, { duration: 0, placement: "center" });
  });
  document.querySelector("#placement-start").addEventListener("click", () => {
    M3eSnackbar.open("Start-aligned snackbar", true, { duration: 0, placement: "start" });
  });

  document.querySelector("#placement-fill").addEventListener("click", () => {
    M3eSnackbar.open("File deleted", "Undo", { duration: 6000, placement: "fill" });
  });
});
