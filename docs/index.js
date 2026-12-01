window.addEventListener("DOMContentLoaded", async () => {
  await window.m3eShowcase.webReady;

  M3eDirectionality.observe(() => {
    const frame = document.querySelector("#content-frame");
    frame.contentWindow.postMessage(
      { type: "direction-change", dir: M3eDirectionality.current },
      window.location.origin,
    );
  });

  const frame = document.querySelector("#content-frame");
  const drawer = document.querySelector(".docs-drawer-container");
  const homePath = "getting-started/overview.html";
  const wideScreen = window.matchMedia("(min-width: 960px)");
  let currentPath;
  let docsDrawerOpen;

  frame.addEventListener("load", () => {
    const scheme = document.querySelector("m3e-theme").scheme;
    switch (document.querySelector("m3e-theme").scheme) {
      case "light":
      case "dark":
        frame.contentDocument.documentElement.style.colorScheme = scheme;
        break;
    }

    const currentUrl = frame.contentWindow?.location.href.substring(document.baseURI.length);
    history.replaceState({}, "", "#/" + currentUrl);

    const path = currentUrl.split("#")[0];
    if (path !== currentPath) {
      if (currentPath && currentPath !== homePath && path === homePath && wideScreen.matches) {
        docsDrawerOpen = drawer.start;
      }

      let open = drawer.start;
      if (path === homePath || !wideScreen.matches) {
        open = false;
      } else if (!currentPath || currentPath === homePath) {
        open = docsDrawerOpen ?? true;
      }
      if (drawer.start !== open) {
        drawer.start = open;
        drawer.dispatchEvent(new Event("change", { bubbles: true }));
      }
      currentPath = path;
    }

    const menuItem = document.querySelector(`m3e-nav-menu-item[href='${path}']`);
    if (menuItem) {
      menuItem.selected = true;
    }
    frame.removeAttribute("hidden");
  });

  // Only allow "[segment/]*file.html" paths, no suspicious characters
  const allowedPathRegex = /^([a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.html$/;
  const requestedPath = location.hash ? location.hash.substring(2) : "";
  frame.src = allowedPathRegex.test(requestedPath) ? requestedPath : "getting-started/overview.html";

  const color = document.querySelector("#color");
  if (color) {
    color.value = document.querySelector("m3e-theme").color;
    color.addEventListener("change", () => {
      document.querySelector("m3e-theme").color = color.value;
      frame.contentWindow.postMessage({ type: "color-change", color: color.value }, window.location.origin);
    });
  }

  var colorVariant = document.querySelector("#color-variant");
  if (colorVariant) {
    colorVariant.addEventListener("change", () => {
      const theme = document.querySelector("m3e-theme");
      let value = colorVariant.value;
      if (!value) {
        value = theme.variant;
        colorVariant.querySelector(`[value='${value}']`).selected = true;
      }
      if (theme.variant !== value) {
        theme.variant = value;
        frame.contentWindow.postMessage({ type: "color-variant-change", variant: value }, window.location.origin);
      }
    });
  }

  const colorSchemeButton = document.querySelector("#color-scheme-button");
  if (colorSchemeButton) {
    colorSchemeButton.addEventListener("change", () => {
      const theme = document.querySelector("m3e-theme");

      const frame = document.querySelector("#content-frame");
      switch (colorSchemeButton.value) {
        case "light":
        case "dark":
          document.documentElement.style.colorScheme = frame.contentDocument.documentElement.style.colorScheme =
            colorSchemeButton.value;
          break;
        default:
          document.documentElement.style.colorScheme = frame.contentDocument.documentElement.style.colorScheme = "";
          break;
      }
      theme.scheme = colorSchemeButton.value;
      frame.contentWindow.postMessage({ type: "color-scheme-change", scheme: theme.scheme }, window.location.origin);
    });
  }

  const contrastButton = document.querySelector("#contrast-button");
  if (contrastButton) {
    contrastButton.addEventListener("change", () => {
      const theme = document.querySelector("m3e-theme");
      theme.contrast = contrastButton.value;
      frame.contentWindow.postMessage({ type: "contrast-change", contrast: theme.contrast }, window.location.origin);
    });
  }

  const motionButton = document.querySelector("#motion-button");
  if (motionButton) {
    motionButton.addEventListener("change", () => {
      const theme = document.querySelector("m3e-theme");
      theme.motion = motionButton.value;
      frame.contentWindow.postMessage({ type: "motion-change", motion: theme.motion }, window.location.origin);
    });
  }

  const directionalityButton = document.querySelector("#directionality-button");
  if (directionalityButton) {
    directionalityButton.addEventListener("change", () => {
      document.documentElement.dir = directionalityButton.value;
    });
  }

  const textSizeButton = document.querySelector("#text-size-button");
  if (textSizeButton) {
    textSizeButton.addEventListener("change", () => {
      document.documentElement.style.fontSize = textSizeButton.value;
      frame.contentWindow.postMessage(
        { type: "text-size-change", textSize: textSizeButton.value },
        window.location.origin,
      );
    });
  }
});
