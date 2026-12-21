document.addEventListener("DOMContentLoaded", async () => {
  await window.m3eShowcase.webReady;

  const account = document.querySelector("#async-account");
  const accountValue = document.querySelector("#async-account-value");
  const accountButton = document.querySelector("#async-account-toggle");
  const accountLabel = document.querySelector("#async-account-toggle-label");
  const accountLoading = accountButton.querySelector("m3e-loading-indicator");
  const accountStatus = document.querySelector("#async-account-status");
  let loaded = false;
  let loading = false;

  account.addEventListener("beforetoggle", (e) => {
    if (e.newState !== "open" || loaded) return;
    e.preventDefault();
    if (!loading) loadAccount();
  });
  account.addEventListener("toggle", (e) => {
    if (e.newState === "closed") {
      loaded = false;
      accountValue.textContent = "";
      accountStatus.textContent = "Account number hidden.";
    } else {
      accountStatus.textContent = "Account number shown.";
    }
  });

  async function loadAccount() {
    loading = true;
    accountButton.disabledInteractive = true;
    accountButton.setAttribute("aria-busy", "true");
    accountLoading.hidden = false;
    accountLabel.textContent = "Loading account number";
    accountStatus.textContent = "Loading account number.";
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      accountValue.textContent = "0000 1234";
      loaded = true;
      account.show();
      await account.updateComplete;
    } catch {
      account.hide();
      accountValue.textContent = "";
      accountLabel.textContent = "Show account number";
      accountStatus.textContent = "Unable to load account number. Try again.";
    } finally {
      loading = false;
      accountLabel.textContent = "Show account number";
      accountLoading.hidden = true;
      accountButton.removeAttribute("aria-busy");
      accountButton.disabledInteractive = false;
    }
  }

  const sensitiveAccount = document.querySelector("#sensitive-account");
  const accountInput = document.querySelector("#sensitive-account-input");
  sensitiveAccount.addEventListener("toggle", () => {
    accountInput.value = sensitiveAccount.open ? "0000 1234" : "";
  });
});
