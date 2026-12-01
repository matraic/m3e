window.addEventListener("beforeunload", () =>
  window.parent.document.querySelector(".docs-frame")?.setAttribute("hidden", "true"),
);

document.addEventListener("contextmenu", (event) => {
  if (event.composedPath().some((target) => target instanceof HTMLImageElement)) {
    event.preventDefault();
  }
});

window.addEventListener("DOMContentLoaded", async () => {
  await window.m3eShowcase.webReady;

  if (window.parent && window.parent.document && window.parent.document.documentElement) {
    document.documentElement.dir = window.parent.document.documentElement.dir;
    document.documentElement.style.fontSize = window.parent.document.documentElement.style.fontSize;

    const theme = document.querySelector("m3e-theme");
    const parentTheme = window.parent.document.querySelector("m3e-theme");
    theme.scheme = parentTheme.scheme;
    theme.color = parentTheme.color;
    theme.contrast = parentTheme.contrast;
    theme.motion = parentTheme.motion;
    theme.variant = parentTheme.variant;

    switch (parentTheme.scheme) {
      case "light":
      case "dark":
        document.documentElement.style.colorScheme = parentTheme.scheme;
        break;
      default:
        document.documentElement.style.colorScheme = parentTheme.isDark ? "dark" : "light";
        break;
    }
  }

  const drawerContainer = window.parent.document.querySelector(".docs-drawer-container");
  drawerContainer?.addEventListener("change", () => updateBodyMargin());
  updateBodyMargin();

  let cem = null;
  try {
    const response = await fetch(`${window.m3eShowcase.webPackageUrl}/dist/custom-elements.json`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    cem = await response.json();
    mergeParsedTypes(cem);
  } catch (error) {
    console.error("Failed to load custom elements manifest:", error);
    cem = null;
  }

  if (cem) {
    const results = [];
    const tagNames = new Set();
    for (const module of cem.modules ?? []) {
      for (const declaration of module.declarations ?? []) {
        if (declaration.tagName) tagNames.add(declaration.tagName);
      }
    }

    for (const apiViewer of document.querySelectorAll("api-viewer")) {
      // The viewer throws when its element isn't in the manifest, so don't hand it one it can't render.
      const only = apiViewer.getAttribute("only");
      if (only && !tagNames.has(only)) {
        console.error(`"${only}" was not found in the custom elements manifest.`);
        showApiUnavailable(apiViewer);
        continue;
      }

      try {
        apiViewer.manifest = cem;
        results.push(updateApiViewer(apiViewer).catch((error) => console.error("Failed to update API viewer:", error)));
      } catch (error) {
        console.error("Failed to update API viewer:", error);
      }
    }
    await Promise.all(results);
  } else {
    for (const apiViewer of document.querySelectorAll("api-viewer")) {
      showApiUnavailable(apiViewer);
    }
  }

  addCopyCode();

  document.body.classList.add("loaded");
});

function showApiUnavailable(apiViewer) {
  const message = document.createElement("p");
  message.textContent = "API documentation is currently unavailable.";
  apiViewer.replaceWith(message);
}

function addCopyCode() {
  for (const card of document.querySelectorAll("m3e-card.install,m3e-card.example")) {
    const pre = card.querySelector("pre");
    if (!pre) continue;

    const copyToClipboardText = pre.textContent;
    const copyToClipboardBtn = document.createElement("m3e-icon-button");
    copyToClipboardBtn.toggleAttribute("toggle", true);
    copyToClipboardBtn.ariaLabel = "Copy code";
    copyToClipboardBtn.classList.add("copy-code");

    const copyToClipboardIcon = document.createElement("m3e-icon");
    copyToClipboardIcon.setAttribute("name", "content_copy");
    copyToClipboardBtn.appendChild(copyToClipboardIcon);

    const copiedToClipboardIcon = document.createElement("m3e-icon");
    copiedToClipboardIcon.setAttribute("name", "check");
    copiedToClipboardIcon.slot = "selected";
    copyToClipboardBtn.appendChild(copiedToClipboardIcon);

    pre.appendChild(copyToClipboardBtn);

    copyToClipboardBtn.addEventListener("beforeinput", (e) => {
      if (copyToClipboardBtn.selected) {
        e.preventDefault();
      }
    });

    copyToClipboardBtn.addEventListener("click", () => {
      navigator.clipboard.writeText(copyToClipboardText);
      setTimeout(() => copyToClipboardBtn.removeAttribute("selected"), 1000 * 2);
    });
  }
}

function updateBodyMargin() {
  const drawerContainer = window.parent.document.querySelector(".docs-drawer-container");
  if (drawerContainer?.hasAttribute("start")) {
    document.querySelector("#body").style.setProperty("--_margin-inline-start-multiplier", "0");
  } else {
    document.querySelector("#body").style.setProperty("--_margin-inline-start-multiplier", "1");
  }
}

function mergeParsedTypes(obj) {
  if (obj.type && obj.parsedType && obj.parsedType.text && obj.parsedType.text.includes("|")) {
    const parsedType = obj.parsedType.text.replace(/'/g, '"');
    obj.type.text = `${obj.type.text} (${parsedType})`;
    return;
  }

  for (const key in obj) {
    const val = obj[key];

    if (Array.isArray(val)) {
      for (const item of val) mergeParsedTypes(item);
    } else if (val && typeof val === "object") {
      mergeParsedTypes(val);
    }
  }
}

function updateApiViewer(apiViewer) {
  return new Promise((resolve) => {
    const id = setInterval(() => {
      try {
        if (apiViewer.shadowRoot.querySelector("*")) {
          clearInterval(id);

          const tabs = [];
          const stack = [apiViewer];

          while (stack.length) {
            const node = stack.pop();

            if (node.nodeType === Node.ELEMENT_NODE) {
              if (node.classList?.contains("column-name-css")) {
                node.style.flexBasis = "100%";
                node.nextElementSibling.style.display = "none";
              } else if (node.tagName === "API-VIEWER-TAB" && !node.hidden) {
                tabs.push(node);
              } else if (node.tagName === "API-VIEWER-TABS") {
                const tablist = node.shadowRoot?.querySelector(".tabs");
                if (tablist) {
                  tablist.style.scrollbarWidth = "thin";
                  tablist.style.scrollbarColor =
                    "var(--m3e-scrollbar-thumb-color, #938f94) var(--m3e-scrollbar-track-color, transparent)";
                }
              }
            }

            if (node.shadowRoot) {
              stack.push(node.shadowRoot);
            }

            if (node.childNodes) {
              for (const child of node.childNodes) {
                stack.push(child);
              }
            }
          }

          ensureTabSelected(tabs[tabs.length - 1]);
          resolve();
        }
      } catch (e) {}
    }, 100);
  });
}

function ensureTabSelected(tab) {
  if (tab && tab.getAttribute("aria-selected") !== "true") {
    tab.click();
    queueMicrotask(() =>
      document.querySelector("#body")?.shadowRoot?.querySelector(".scroll-container")?.scrollTo(0, 0),
    );
  }
}

window.addEventListener("message", (e) => {
  const allowedOrigin = window.location.origin;
  if (e.origin !== allowedOrigin) {
    return;
  }
  if (!e.data || typeof e.data !== "object") {
    return;
  }
  switch (e.data?.type) {
    case "color-change":
      document.querySelector("m3e-theme").color = e.data.color;
      break;

    case "color-variant-change":
      document.querySelector("m3e-theme").variant = e.data.variant;
      break;

    case "contrast-change":
      document.querySelector("m3e-theme").contrast = e.data.contrast;
      break;

    case "motion-change":
      document.querySelector("m3e-theme").motion = e.data.motion;
      break;

    case "color-scheme-change":
      switch (e.data.scheme) {
        case "light":
        case "dark":
          document.documentElement.style.colorScheme = e.data.scheme;
          break;
        default:
          const parentTheme = window.parent.document.querySelector("m3e-theme");
          document.documentElement.style.colorScheme = parentTheme.isDark ? "dark" : "light";
          break;
      }
      document.querySelector("m3e-theme").scheme = e.data.scheme;
      break;

    case "direction-change":
      document.documentElement.dir = e.data.dir;
      break;

    case "text-size-change":
      document.documentElement.style.fontSize = e.data.textSize;
      break;
  }
});
