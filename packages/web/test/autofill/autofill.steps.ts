import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";
import type { M3eAutofillElement } from "@m3e/web/autofill";

import { expect, test as componentTest } from "../fixtures";
import { AutofillHarness } from "./autofill.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ autofill: AutofillHarness }>({
  autofill: async ({ page, render }, use) => use(new AutofillHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("an input with an autofill monitor", ({ autofill }) => {
  autofill.markup = `<input id="input" autocomplete="name"><m3e-autofill id="monitor" for="input"></m3e-autofill>`;
});
When("the autofill fixture renders", async ({ autofill }) => autofill.render());
When("the application observes autofill events", async ({ autofill }) => autofill.observe());
When("the browser autofills the monitored input", async ({ autofill }) =>
  autofill.forceAutofill('document.querySelector("#input")', "Ada", true),
);
Then("the monitor reports that the input is autofilled", async ({ page }) => {
  await expect(page.locator("#monitor")).toHaveAttribute("data-events", "[true]");
  await expect
    .poll(() => page.locator("#monitor").evaluate((monitor: M3eAutofillElement) => monitor.isAutofilled))
    .toBe(true);
});
When("the browser clears the monitored input's autofill state", async ({ autofill }) =>
  autofill.forceAutofill('document.querySelector("#input")', "", false),
);
Then("the monitor reports that the input is no longer autofilled", async ({ page }) => {
  await expect(page.locator("#monitor")).toHaveAttribute("data-events", "[true,false]");
  await expect
    .poll(() => page.locator("#monitor").evaluate((monitor: M3eAutofillElement) => monitor.isAutofilled))
    .toBe(false);
});

Given("an input with two autofill monitors", ({ autofill }) => {
  autofill.markup = `<input id="input"><m3e-autofill id="first" for="input"></m3e-autofill>
    <m3e-autofill id="monitor" for="input"></m3e-autofill>`;
});
When("the first autofill monitor is removed", async ({ page }) => page.locator("#first").evaluate((x) => x.remove()));
Then("the remaining monitor reports that the input is autofilled", async ({ page }) => {
  await expect(page.locator("#monitor")).toHaveAttribute("data-events", "[true]");
});
When("the remaining autofill monitor is removed", async ({ page }) =>
  page.locator("#monitor").evaluate((x) => x.remove()),
);
Then("the input is no longer monitored", async ({ page }) =>
  expect(page.locator("#input")).not.toHaveClass(/m3e-autofill-monitored/),
);

Given("a textarea with an autofill monitor", ({ autofill }) => {
  autofill.markup = `<textarea id="input" autocomplete="street-address"></textarea>
    <m3e-autofill id="monitor" for="input"></m3e-autofill>`;
});

Given("an input with an autofill monitor and another input", ({ autofill }) => {
  autofill.markup = `<input id="input"><input id="other"><m3e-autofill id="monitor" for="input"></m3e-autofill>`;
});
When("the monitor is reassigned to the other input", async ({ page }) => {
  await page.locator("#monitor").evaluate((monitor) => monitor.setAttribute("for", "other"));
  await expect(page.locator("#other")).toHaveClass(/m3e-autofill-monitored/);
});
When("the browser autofills the other input", async ({ autofill }) =>
  autofill.forceAutofill('document.querySelector("#other")', "Ada", true),
);
Then("the original input is no longer monitored", async ({ page }) =>
  expect(page.locator("#input")).not.toHaveClass(/m3e-autofill-monitored/),
);
When("the monitor attaches directly to the other input", async ({ page }) => {
  const attached = await page.locator("#monitor").evaluate((monitor: M3eAutofillElement) => {
    const other = document.querySelector<HTMLElement>("#other");
    if (!other) throw new Error("Other input is missing.");
    monitor.attach(other);
    return monitor.control === other;
  });
  expect(attached).toBe(true);
  await expect(page.locator("#other")).toHaveClass(/m3e-autofill-monitored/);
});
Then("the monitor resets its autofill state without an event", async ({ page }) => {
  expect(await page.locator("#monitor").evaluate((monitor: M3eAutofillElement) => monitor.isAutofilled)).toBe(false);
  await expect(page.locator("#monitor")).toHaveAttribute("data-events", "[true]");
});
Then("the monitor reports autofill for both inputs", async ({ page }) => {
  await expect(page.locator("#monitor")).toHaveAttribute("data-events", "[true,true]");
  expect(await page.locator("#monitor").evaluate((monitor: M3eAutofillElement) => monitor.isAutofilled)).toBe(true);
});

Then("attaching a {string} to the monitor is rejected", async ({ page }, target: string) => {
  const result = await page.locator("#monitor").evaluate((monitor: M3eAutofillElement, tag) => {
    const invalid = document.createElement(tag);
    document.body.append(invalid);
    try {
      monitor.attach(invalid);
      throw new Error("An unsupported target was accepted.");
    } catch (error) {
      if (!(error instanceof TypeError)) throw error;
      return {
        message: error.message,
        control: monitor.control?.id,
        monitored: invalid.classList.contains("m3e-autofill-monitored"),
      };
    } finally {
      invalid.remove();
    }
  }, target);
  expect(result).toEqual({
    message: "The autofill target must be an input or textarea.",
    control: "input",
    monitored: false,
  });
  await expect(page.locator("#input")).toHaveClass(/m3e-autofill-monitored/);
});

Then("attaching a detached input to the monitor is rejected", async ({ page }) => {
  await expect(
    page.locator("#monitor").evaluate((monitor: M3eAutofillElement) => {
      monitor.attach(document.createElement("input"));
    }),
  ).rejects.toThrow("The autofill target must belong to a document or shadow root.");
  expect(await page.locator("#monitor").evaluate((monitor: M3eAutofillElement) => monitor.control?.id)).toBe("input");
  await expect(page.locator("#input")).toHaveClass(/m3e-autofill-monitored/);
});

When("the autofill monitor is disconnected and reconnected", async ({ page }) => {
  await page.locator("#monitor").evaluate((monitor) => {
    monitor.remove();
    document.body.append(monitor);
  });
  await expect(page.locator("#input")).toHaveClass(/m3e-autofill-monitored/);
});

Given("a form field with a monitored input", ({ autofill }) => {
  autofill.markup = `<m3e-form-field><label slot="label" for="input">Name</label>
    <input id="input" autocomplete="name"></m3e-form-field>`;
});
When("the browser autofills the form field input without an input event", async ({ autofill }) =>
  autofill.forceAutofill('document.querySelector("#input")', "Ada", true),
);
Then("the form field label floats", async ({ page }) =>
  expect
    .poll(() => page.locator("m3e-form-field").evaluate((field) => field.matches(":state(--float-label)")))
    .toBe(true),
);
