import { webBuild } from "./showcase.config.js";

const isLocal = webBuild === "dev";
const webPackageUrl = isLocal
  ? new URL("../packages/web", import.meta.url).href
  : `https://cdn.jsdelivr.net/npm/@m3e/web@${webBuild}`;

const webReady = import(`${webPackageUrl}/dist/all.min.js`);

webReady.catch((error) => console.error("Failed to load M3E:", error));

window.m3eShowcase = { webBuild, webPackageUrl, webReady };

window.addEventListener("DOMContentLoaded", () => {
  const version = document.querySelector(".title-version");
  if (version) version.textContent = isLocal ? "Local build" : `v${webBuild}`;
});
