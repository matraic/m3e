import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";
import type { M3eOptionPanelElement } from "@m3e/web/option";

import { expect, test as componentTest } from "../fixtures";
import { OptionHarness } from "./option.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ options: OptionHarness }>({
  options: async ({ page, render }, use) => use(new OptionHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("an option {string}", ({ options }, name: string) => {
  options.html = `<m3e-option>${name}</m3e-option>`;
});
When("the options render", async ({ options }) => options.render());
Then("option {string} is exposed as an option", async ({ page }, name: string) =>
  expect(page.getByRole("option", { name })).toBeVisible(),
);
Then(
  "option {string} has value {string} and label {string}",
  async ({ options }, name: string, value: string, label: string) =>
    expect(await options.resolve(name)).toEqual({ value, label }),
);
Given("an option {string} with value {string}", ({ options }, name: string, value: string) => {
  options.html = `<m3e-option value="${value}">${name}</m3e-option>`;
});
Given("an option {string} with leading and trailing icons", ({ options }, name: string) => {
  options.html = `<m3e-option><span slot="icon">Leading</span>${name}<span slot="trailing-icon">Trailing</span></m3e-option>`;
});
Then("option {string} presents its icons around the label", async ({ options }, name: string) => {
  const option = options.option(name);
  const leading = option.locator('[slot="icon"]');
  const trailing = option.locator('[slot="trailing-icon"]');
  await expect(leading).toBeVisible();
  await expect(trailing).toBeVisible();
  const positions = await option.evaluate((element) => {
    const root = element.shadowRoot!;
    const before = element.querySelector('[slot="icon"]')!.getBoundingClientRect();
    const label = root.querySelector(".label")!.getBoundingClientRect();
    const after = element.querySelector('[slot="trailing-icon"]')!.getBoundingClientRect();
    return [before.right <= label.left, label.right <= after.left];
  });
  expect(positions).toEqual([true, true]);
});
Then("option {string} is empty", async ({ options }, name: string) =>
  expect.poll(() => options.isEmpty(name)).toEqual({ property: true, state: true }),
);
Then("option {string} is not empty", async ({ options }, name: string) =>
  expect.poll(() => options.isEmpty(name)).toEqual({ property: false, state: false }),
);
When("the application changes the option text node to {string}", async ({ page }, text: string) =>
  page.locator("m3e-option").evaluate((element, value) => {
    if (!(element.firstChild instanceof Text)) throw new Error("Missing option text");
    element.firstChild.data = value;
  }, text),
);

Given("a selected option {string}", ({ options }, name: string) => {
  options.html = `<m3e-option selected>${name}</m3e-option>`;
});
Then("option {string} shows its selection indicator instead of its leading icon", async ({ options }, name: string) => {
  const option = options.option(name);
  await expect(option.locator('[slot="icon"]')).toBeHidden();
  await expect(option.locator(".check")).toBeVisible();
  await expect(option.locator('[slot="trailing-icon"]')).toBeVisible();
});
Then("option {string} is exposed as selected", async ({ options }, name: string) =>
  expect(options.option(name)).toHaveAttribute("aria-selected", "true"),
);
When("the application deselects option {string}", async ({ options }, name: string) =>
  options.setSelected(name, false),
);
Then("option {string} is exposed as not selected", async ({ options }, name: string) =>
  expect(options.option(name)).toHaveAttribute("aria-selected", "false"),
);

Given("a disabled option {string}", ({ options }, name: string) => {
  options.html = `<m3e-option disabled>${name}</m3e-option>`;
});
Then("option {string} is exposed as disabled", async ({ options }, name: string) =>
  expect(options.option(name)).toHaveAttribute("aria-disabled", "true"),
);
When("the application enables option {string}", async ({ options }, name: string) => options.setDisabled(name, false));
Then("option {string} is not exposed as disabled", async ({ options }, name: string) =>
  expect(options.option(name)).not.toHaveAttribute("aria-disabled", "true"),
);

Given("an option {string} inside a host", ({ options }, name: string) => {
  options.html = `<div id="host"><m3e-option>${name}</m3e-option></div>`;
});
When("the host starts counting state-change events", async ({ options }) => options.countStateChanges());
When("the application selects option {string}", async ({ options }, name: string) => options.setSelected(name, true));
Then("the host has received {int} state-change event(s)", async ({ options }, count: number) =>
  expect.poll(() => options.stateChanges()).toBe(count),
);
When("the application disables option {string}", async ({ options }, name: string) => options.setDisabled(name, true));

Given(
  "a single-select listbox with selected option {string} and option {string}",
  ({ options }, selected: string, other: string) => {
    options.html = `<div role="listbox"><m3e-option selected>${selected}</m3e-option><m3e-option>${other}</m3e-option></div>`;
  },
);
Given(
  "a multi-select listbox with selected option {string} and option {string}",
  ({ options }, selected: string, other: string) => {
    options.html = `<div role="listbox" aria-multiselectable="true"><m3e-option selected>${selected}</m3e-option><m3e-option>${other}</m3e-option></div>`;
  },
);

Given("an option {string} with search term {string}", ({ options }, name: string, term: string) => {
  options.html = `<m3e-option term="${term}">${name}</m3e-option>`;
});
Then("option {string} highlights its search term", async ({ options }, name: string) =>
  expect.poll(() => options.isDisabledPart(name, "m3e-text-highlight")).toBe(false),
);
Given(
  "an option {string} with search term {string} and highlighting disabled",
  ({ options }, name: string, term: string) => {
    options.html = `<m3e-option term="${term}" disable-highlight>${name}</m3e-option>`;
  },
);
Then("option {string} does not highlight its search term", async ({ options }, name: string) =>
  expect.poll(() => options.isDisabledPart(name, "m3e-text-highlight")).toBe(true),
);
Given("a selected option {string} with search term {string}", ({ options }, name: string, term: string) => {
  options.html = `<m3e-option term="${term}" selected>${name}</m3e-option>`;
});
Then("option {string} disables its state layer", async ({ options }, name: string) =>
  expect.poll(() => options.isDisabledPart(name, "m3e-state-layer")).toBe(true),
);

Given("an option group labelled {string} containing option {string}", ({ options }, label: string, name: string) => {
  options.html = `<m3e-optgroup><span slot="label">${label}</span><m3e-option>${name}</m3e-option></m3e-optgroup>`;
});
Then("option group {string} is exposed as a group", async ({ page }, name: string) =>
  expect(page.getByRole("group", { name })).toBeVisible(),
);
Given("an option group labelled {string} with label ID {string}", ({ options }, label: string, id: string) => {
  options.html = `<m3e-optgroup><span slot="label" id="${id}">${label}</span><m3e-option>Apple</m3e-option></m3e-optgroup>`;
});
Then("the option group is labelled by {string}", async ({ options }, id: string) =>
  expect(options.group).toHaveAttribute("aria-labelledby", id),
);
Then("only one element has ID {string}", async ({ page }, id: string) =>
  expect(page.locator(`[id="${id}"]`)).toHaveCount(1),
);
Then("the option group is labelled by a generated label", async ({ options }) =>
  expect(options.group).toHaveAttribute("aria-labelledby", /m3e-optgroup-label-/),
);
When("the application removes the option group label", async ({ page }) =>
  page.locator("[slot=label]").evaluate((element) => element.remove()),
);
Then("the option group has no labelled-by reference", async ({ options }) =>
  expect.poll(() => options.group.evaluate((element) => element.getAttribute("aria-labelledby") ?? "")).toBe(""),
);

Given("an option panel containing option {string}", ({ options }, name: string) => {
  options.html = `<m3e-option-panel><m3e-option>${name}</m3e-option></m3e-option-panel>`;
});
Then("the option panel is exposed as a listbox", async ({ options }) =>
  expect(options.panel).toHaveAttribute("role", "listbox"),
);
Given(
  "an option panel containing options {string}, {string}, and {string}",
  ({ options }, first: string, second: string, third: string) => {
    options.html = `<m3e-option-panel><m3e-option>${first}</m3e-option><m3e-option>${second}</m3e-option><m3e-option>${third}</m3e-option></m3e-option-panel>`;
  },
);
Then("option {string} is marked as {string}", async ({ options }, name: string, marks: string) =>
  expect.poll(() => options.marks(name)).toBe(marks),
);
Given(
  "an option panel containing hidden option {string}, option {string}, and hidden option {string}",
  ({ options }, first: string, second: string, third: string) => {
    options.html = `<m3e-option-panel><m3e-option hidden>${first}</m3e-option><m3e-option>${second}</m3e-option><m3e-option hidden>${third}</m3e-option></m3e-option-panel>`;
  },
);
When("the application appends option {string} to the option panel", async ({ options }, name: string) =>
  options.appendOption(name),
);
Given("an option panel containing option {string} inside a host", ({ options }, name: string) => {
  options.html = `<div id="host"><m3e-option-panel><m3e-option>${name}</m3e-option></m3e-option-panel></div>`;
});

Given("an animated option panel near the bottom of the viewport", async ({ options, page }) => {
  await page.setViewportSize({ width: 1200, height: 739 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  options.html = `<style>html, body { height: 100%; margin: 0; }</style>
    <m3e-theme></m3e-theme>
    <button id="trigger" style="position: absolute; top: 413px; left: 100px; height: 40px">Open</button>
    <m3e-option-panel>${Array.from({ length: 8 }, (_, i) => `<m3e-option>Option ${i}</m3e-option>`).join("")}</m3e-option-panel>`;
});
When("the application opens the option panel at the peak of its bounce", async ({ options }) =>
  options.panel.evaluate(async (element: M3eOptionPanelElement) => {
    await element.show(document.querySelector<HTMLElement>("#trigger")!);
    const animation = element
      .getAnimations()
      .find((item) => item instanceof CSSAnimation && item.animationName === "bounce-open");
    if (!animation) throw new Error("Option panel bounce animation did not start.");
    animation.pause();
    animation.currentTime = 140;
  }),
);
Then("the option panel bounce extends beyond the viewport without expanding the document", async ({ options }) => {
  const result = await options.panel.evaluate((element) => ({
    bottom: element.getBoundingClientRect().bottom,
    viewport: window.innerHeight,
    document: document.documentElement.scrollHeight,
  }));
  expect(result.bottom).toBeGreaterThan(result.viewport);
  expect(result.document).toBe(result.viewport);
});

Given("a tall option panel in a short viewport", async ({ options, page }) => {
  await page.setViewportSize({ width: 800, height: 180 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  options.html = `<button id="trigger" style="position: absolute; top: 70px; left: 100px; height: 40px">Open</button>
    <m3e-option-panel anchor-offset="24">${Array.from({ length: 8 }, (_, i) => `<m3e-option>Option ${i}</m3e-option>`).join("")}</m3e-option-panel>`;
});
When("the application opens the option panel", async ({ options }) =>
  options.panel.evaluate((element: M3eOptionPanelElement) =>
    element.show(document.querySelector<HTMLElement>("#trigger")!),
  ),
);
Then("the option panel fits in the viewport and scrolls internally", async ({ options }) => {
  await expect
    .poll(() =>
      options.panel.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        return bounds.top >= 0 && bounds.bottom <= innerHeight && element.scrollHeight > element.clientHeight;
      }),
    )
    .toBe(true);
  await options.option("Option 7").scrollIntoViewIfNeeded();
  await expect(options.option("Option 7")).toBeInViewport();
});
When("the option panel viewport shrinks to {int} pixels high", async ({ page }, height: number) =>
  page.setViewportSize({ width: 800, height }),
);

Given("an option panel on a scrollable page", ({ options }) => {
  options.html = `<style>body { height: 2000px; }</style>
    <button id="trigger" style="position: absolute; top: 900px; left: 100px; height: 40px">Open</button>
    <m3e-option-panel scroll-strategy="reposition"><m3e-option>Apple</m3e-option></m3e-option-panel>`;
});
When("the user scrolls the page to the option panel trigger", async ({ page }) => {
  await page.evaluate(() => window.scrollTo(0, 600));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(600);
});
Then("the option panel aligns with its trigger", async ({ options, page }) => {
  await expect
    .poll(async () => {
      const panel = await options.panel.boundingBox();
      const trigger = await page.locator("#trigger").boundingBox();
      return panel && trigger ? Math.abs(panel.y - trigger.y - trigger.height) : null;
    })
    .toBeLessThan(1);
});
When("the user scrolls the option panel trigger farther", async ({ page }) => {
  await page.evaluate(() => window.scrollTo(0, 650));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(650);
});
