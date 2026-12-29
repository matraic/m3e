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

Given("an action {string} with a focus hint", ({ list }, kind: string) => {
  if (kind !== "button" && kind !== "link") throw new Error(`Unknown action kind: ${kind}`);
  list.html = `<style>
    m3e-list-action::part(button):focus-visible { --hint-opacity: 1; }
    .hint { opacity: var(--hint-opacity, 0); }
  </style>
  <button id="before">Before</button>
  <m3e-action-list>
    <m3e-list-action id="action" ${kind === "link" ? 'href="#details"' : ""}>
      Action<span class="hint" slot="trailing" aria-hidden="true">Edit</span>
    </m3e-list-action>
  </m3e-action-list>
  <button id="after">After</button>`;
});
When("the user clicks the action", async ({ page }) => page.locator("#action").click());
Then("the action focus hint is hidden", async ({ page }) =>
  expect(page.locator("#action .hint")).toHaveCSS("opacity", "0"),
);
When("the user tabs to the action", async ({ page }) => {
  await page.locator("#before").click();
  await page.keyboard.press("Tab");
});
Then("the action focus hint is visible", async ({ page }) =>
  expect(page.locator("#action .hint")).toHaveCSS("opacity", "1"),
);
When("the user moves focus away from the action", async ({ page }) => page.locator("#after").click());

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
