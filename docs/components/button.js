window.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".loading-example").forEach((button) => {
    button.addEventListener("click", () => {
      button.loading = true;
      setTimeout(() => {
        button.loading = false;
      }, 2000);
    });

    const toggle = document.querySelector("#loading-toggle");
    const status = document.querySelector("#loading-toggle-status");

    toggle.addEventListener("beforeinput", (e) => {
      e.preventDefault();
      const selected = !toggle.selected;
      toggle.loading = true;
      status.textContent = "Updating notifications.";
      setTimeout(() => {
        toggle.selected = selected;
        toggle.loading = false;
        status.textContent = selected ? "Notifications are on." : "Notifications are off.";
      }, 2000);
    });
  });
});
