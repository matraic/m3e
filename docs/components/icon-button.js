window.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".loading-example").forEach((button) => {
    button.addEventListener("click", () => {
      button.loading = true;
      button.setAttribute("aria-label", "Saving");
      setTimeout(() => {
        button.loading = false;
        button.setAttribute("aria-label", "Save");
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
