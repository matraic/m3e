import { webBuild } from "./showcase.config.js";

function packageUrl(build) {
  return build === "dev"
    ? new URL("../packages/web", import.meta.url).href
    : `https://cdn.jsdelivr.net/npm/@m3e/web@${build}`;
}

const showcase = { webBuild, webPackageUrl: packageUrl(webBuild) };
window.m3eShowcase = showcase;

async function loadWeb() {
  const parentShowcase = window.parent !== window && window.parent.m3eShowcase;
  if (parentShowcase) {
    await parentShowcase.webReady;
    showcase.webBuild = parentShowcase.webBuild;
    showcase.webPackageUrl = parentShowcase.webPackageUrl;
  }

  return import(`${showcase.webPackageUrl}/dist/all.min.js`);
}

showcase.webReady = loadWeb();
showcase.webReady.catch((error) => console.error("Failed to load M3E:", error));

window.addEventListener("DOMContentLoaded", async () => {
  await showcase.webReady;
  const version = document.querySelector(".title-version");
  if (version) {
    version.textContent = showcase.webBuild === "dev" ? "Local build" : `v${showcase.webBuild}`;
  }
});
