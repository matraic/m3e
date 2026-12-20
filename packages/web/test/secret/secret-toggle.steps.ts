import { createBdd } from "playwright-bdd";

import type { M3eSecretElement } from "@m3e/web/secret";

import { expect } from "../fixtures";
import { test } from "./secret.steps";

export { test };
const { Given, When, Then } = createBdd(test);

Given("secret action controls using a {word} button", ({ secret }, type: string) => {
  if (type !== "toggleable" && type !== "plain") throw new Error("Invalid secret action button.");
  const tag = type === "toggleable" ? "m3e-button" : "button";
  secret.html = `<p id="help">Help text</p>
    <m3e-secret id="first" name="accounts">First private content</m3e-secret>
    <${tag} id="first-trigger" aria-controls="help" ${type === "toggleable" ? "toggle" : ""}>
      Show first content
      <m3e-secret-toggle for="first"></m3e-secret-toggle>
    </${tag}>
    <m3e-secret id="second" name="accounts">Second private content</m3e-secret>
    <m3e-button id="second-trigger" toggle>
      Show second content
      <m3e-secret-toggle for="second"></m3e-secret-toggle>
    </m3e-button>`;
});
Then(/^the first secret action reflects an? (open|closed) secret$/, async ({ page }, state: string) => {
  if (state !== "open" && state !== "closed") throw new Error("Invalid secret action state.");
  const button = page.locator("#first-trigger");
  const id = await button.locator("m3e-secret-toggle").getAttribute("for");
  await expect(page.locator(`#${id}`)).toHaveJSProperty("open", state === "open");
  await expect(button).toHaveAttribute("aria-expanded", String(state === "open"));
  await expect(button).not.toHaveAttribute("aria-pressed");
  if ((await button.getAttribute("toggle")) !== null && state === "open") {
    await expect(button).toHaveAttribute("selected", "");
  } else {
    await expect(button).not.toHaveAttribute("selected");
  }
});
When("the user activates the first secret action with the keyboard", async ({ page }) => {
  await page.locator("#first-trigger").focus();
  await page.keyboard.press("Enter");
});
Then("the first secret action button retains focus", async ({ page }) => {
  await expect(page.locator("#first-trigger")).toBeFocused();
});

When("the user activates the second secret action", async ({ page }) => {
  await page.locator("#second-trigger").click();
});
Then("the second secret action reflects an open secret", async ({ page }) => {
  await expect(page.locator("#second")).toHaveJSProperty("open", true);
  await expect(page.locator("#second-trigger")).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#second-trigger")).toHaveAttribute("selected", "");
  await expect(page.locator("#second-trigger")).not.toHaveAttribute("aria-pressed");
});

When("the application retargets the first secret action", async ({ page }) => {
  await page.locator("#first-trigger m3e-secret-toggle").evaluate((element) => element.setAttribute("for", "second"));
});
Then("the first secret action controls the second secret", async ({ page }) => {
  await expect(page.locator("#first-trigger")).toHaveAttribute("aria-controls", "help second");
});
When("the application conceals the first action's previous target", async ({ page }) => {
  await page.locator("#first").evaluate(async (element: M3eSecretElement) => {
    element.hide();
    await element.updateComplete;
  });
});

When("the application removes the first secret action", async ({ page }) => {
  await expect(page.locator("#first-trigger")).toHaveAttribute("aria-controls", "help first");
  await page.locator("#first-trigger m3e-secret-toggle").evaluate((element) => element.remove());
});
Then("the first secret action button only controls the help text", async ({ page }) => {
  await expect(page.locator("#first-trigger")).toHaveAttribute("aria-controls", "help");
  await expect(page.locator("#first-trigger")).not.toHaveAttribute("aria-expanded");
});

When("the application defers the first secret action's opening", async ({ page }) => {
  await page.locator("#first").evaluate((element: M3eSecretElement) => {
    const state = window as typeof window & {
      secretDataReady: boolean;
      secretDataPending: boolean;
      secretRequests: number;
    };
    state.secretDataReady = false;
    state.secretDataPending = false;
    state.secretRequests = 0;
    element.addEventListener("beforetoggle", (e) => {
      if (e.newState !== "open" || state.secretDataReady) return;
      e.preventDefault();
      if (!state.secretDataPending) {
        state.secretDataPending = true;
        state.secretRequests++;
      }
    });
  });
});
Then("the secret data request count is {int}", async ({ page }, count: number) => {
  expect(await page.evaluate(() => (window as typeof window & { secretRequests: number }).secretRequests)).toBe(count);
});
When("the application completes the secret data request", async ({ page }) => {
  await page.locator("#first").evaluate(async (element: M3eSecretElement) => {
    const state = window as typeof window & { secretDataReady: boolean; secretDataPending: boolean };
    state.secretDataReady = true;
    state.secretDataPending = false;
    element.show();
    await element.updateComplete;
  });
});

When("the application fails the secret data request", async ({ page }) => {
  await page.evaluate(() => {
    (window as typeof window & { secretDataPending: boolean }).secretDataPending = false;
  });
});
