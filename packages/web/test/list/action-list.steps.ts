import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";

import { expect, test as componentTest } from "../fixtures";
import { ListHarness } from "./list.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ list: ListHarness }>({
  list: async ({ page, render }, use) => use(new ListHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("an action list with buttons, links, and a disabled action", ({ list }) => {
  list.html = `<m3e-action-list aria-label="Commands">
    <m3e-list-action id="action">Run command</m3e-list-action>
    <m3e-list-action href="#details">View details</m3e-list-action>
    <m3e-list-action disabled>Unavailable</m3e-list-action>
  </m3e-action-list>`;
});
When("the action list renders", async ({ list }) => list.render());
Then("the action list exposes the button and link semantics", async ({ page }) => {
  const actions = page.getByRole("list", { name: "Commands" });
  await expect(actions.getByRole("button", { name: "Run command" })).toBeVisible();
  await expect(actions.getByRole("link", { name: "View details" })).toHaveAttribute("href", "#details");
});
Then("the disabled action cannot be activated", async ({ page }) =>
  expect(page.getByRole("button", { name: "Unavailable" })).toBeDisabled(),
);

When("the application cancels action link clicks at the {string}", async ({ page }, listener: string) => {
  if (listener !== "action" && listener !== "list") throw new Error(`Unknown link listener: ${listener}`);
  await page.locator('m3e-list-action[href="#details"]').evaluate((action, listener) => {
    const target = listener === "action" ? action : action.closest("m3e-action-list");
    if (!target) throw new Error("Action list is missing");
    target.addEventListener("click", (e) => {
      e.preventDefault();
      action.setAttribute("data-click-canceled", "");
    });
  }, listener);
});
When("the user activates the action link using {string}", async ({ page }, activation: string) => {
  const action = page.locator('m3e-list-action[href="#details"]');
  if (activation === "pointer") {
    await action.click();
  } else if (activation === "programmatic") {
    await action.evaluate((element: HTMLElement) => element.click());
  } else {
    await action.evaluate((element: HTMLElement) => element.focus());
    await page.keyboard.press(activation);
  }
});
Then("the action link click was canceled", async ({ page }) =>
  expect(page.locator('m3e-list-action[href="#details"]')).toHaveAttribute("data-click-canceled", ""),
);
Then("the action list page fragment remains {string}", async ({ page }, hash: string) => {
  await page.waitForTimeout(100);
  expect(await page.evaluate(() => location.hash)).toBe(hash);
});
Then("the action list page fragment becomes {string}", async ({ page }, hash: string) =>
  expect.poll(() => page.evaluate(() => location.hash)).toBe(hash),
);
