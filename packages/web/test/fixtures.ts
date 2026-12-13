import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test as base } from "@playwright/test";

import { bundle, coverageAttachment, type CoverageOptions } from "./coverage-data";

export { expect } from "@playwright/test";

const coverageBundleUrl = "https://m3e.test/dist/all.js";
const developmentBundle = new URL("../dist/all.dev.js", import.meta.url);

export function litWarningCode(message: string): string | undefined {
  return message.match(/ See https:\/\/lit\.dev\/msg\/([a-z0-9-]*) for more information\.$/)?.[1];
}

export type ComponentTestOptions = { litDevelopment: boolean };

/** Fixtures shared by component tests. */
export const test = base.extend<
  CoverageOptions & ComponentTestOptions & {
    /** Fails tests on browser errors and, in development mode, unexpected Lit warnings. */
    _browserDiagnostics: void;
    /** Renders `html`, loads the bundle, and runs optional setup code in the bundle scope. */
    render: (html: string, direction?: "ltr" | "rtl", setupScript?: string) => Promise<void>;
  }
>({
  collectCoverage: [false, { option: true }],
  litDevelopment: [false, { option: true }],
  _browserDiagnostics: [
    async ({ page, litDevelopment }, use) => {
      const diagnostics: string[] = [];
      page.on("pageerror", (e) => diagnostics.push(e.message));
      page.on("console", (e) => {
        const message = e.text();
        const code = litWarningCode(message);
        if (litDevelopment && e.type() === "warning" && code !== undefined && code !== "dev-mode") {
          diagnostics.push(message);
        }
      });

      await use();
      expect(diagnostics, "Unexpected browser errors or Lit warnings").toEqual([]);
    },
    { auto: true },
  ],
  render: async ({ page, collectCoverage, litDevelopment }, use, testInfo) => {
    const testBundle = litDevelopment ? developmentBundle : bundle;
    if (!existsSync(testBundle)) {
      const command = litDevelopment ? "npm run test:dev -w @m3e/web" : "npm run build -w @m3e/web";
      throw new Error(`The bundle is missing. Run \`${command}\` before testing.`);
    }
    const path = fileURLToPath(testBundle);
    let rendered = false;
    let setupScript: string | undefined;
    if (collectCoverage) {
      await page.route(coverageBundleUrl, (route) =>
        setupScript
          ? route.fulfill({
              body: `${readFileSync(path, "utf8")}\n${setupScript}`,
              contentType: "text/javascript",
              headers: { "access-control-allow-origin": "*" },
            })
          : route.fulfill({ path, contentType: "text/javascript", headers: { "access-control-allow-origin": "*" } }),
      );
      await page.coverage.startJSCoverage({ resetOnNavigation: false });
    }

    try {
      await use(async (html, direction, script) => {
        setupScript = script;
        if (litDevelopment && rendered) await page.reload();
        rendered = true;
        const directionAttribute = direction ? ` dir="${direction}"` : "";
        await page.setContent(
          `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body${directionAttribute}>${html}</body></html>`,
        );
        await page.addScriptTag(
          collectCoverage
            ? { url: coverageBundleUrl, type: "module" }
            : script
              ? { content: `${readFileSync(path, "utf8")}\n${script}`, type: "module" }
              : { path, type: "module" },
        );
        await page.waitForFunction(() => customElements.get("m3e-theme") !== undefined);
        await page.evaluate(() =>
          Promise.all(
            [...document.querySelectorAll("*")]
              .filter((x) => x.localName.startsWith("m3e-"))
              .map((x) => (x as Element & { updateComplete?: Promise<unknown> }).updateComplete),
          ),
        );
      });
    } finally {
      if (collectCoverage) {
        for (const entry of await page.coverage.stopJSCoverage()) {
          if (entry.url === coverageBundleUrl) {
            await testInfo.attach(coverageAttachment, {
              body: JSON.stringify(entry.functions),
              contentType: "application/json",
            });
          }
        }
      }
    }
  },
});
