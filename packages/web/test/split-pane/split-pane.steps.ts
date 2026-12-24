import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";
import type { M3eSplitPaneElement } from "@m3e/web/split-pane";

import { expect, test as componentTest } from "../fixtures";
import { setSurroundingDirection } from "../directionality";
import { SplitPaneHarness } from "./split-pane.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ splitPane: SplitPaneHarness }>({
  splitPane: async ({ page, render }, use) => use(new SplitPaneHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("a split pane using language {string} with value {int}", ({ splitPane }, language: string, value: number) =>
  splitPane.prepare(`lang="${language}" value="${value}"`),
);
When("the localized split pane renders", async ({ splitPane }) =>
  splitPane.render("globalThis.registerSplitPaneTranslations = registerTranslations;"),
);
Then(
  "the separator value text is {string} in language {string}",
  async ({ splitPane }, text: string, language: string) => {
    await expect(splitPane.handle).toHaveAttribute("aria-valuetext", text);
    await expect(splitPane.handle).toHaveAttribute("lang", language);
  },
);
When("French split-pane translations are registered", async ({ page }) =>
  page.evaluate(() => {
    const register = (
      globalThis as typeof globalThis & {
        registerSplitPaneTranslations: (
          locale: string,
          messages: {
            splitPane: {
              resize: string;
              equal: string;
              leftCollapsed: string;
              rightCollapsed: string;
              topCollapsed: string;
              bottomCollapsed: string;
              horizontal: (left: number, right: number, locale: string) => string;
              vertical: (top: number, bottom: number, locale: string) => string;
            };
          },
        ) => void;
      }
    ).registerSplitPaneTranslations;
    register("fr", {
      splitPane: {
        resize: "Redimensionner",
        equal: "Volets de taille égale",
        leftCollapsed: "Volet gauche fermé",
        rightCollapsed: "Volet droit fermé",
        topCollapsed: "Volet supérieur fermé",
        bottomCollapsed: "Volet inférieur fermé",
        horizontal: (left, right, locale) => `Gauche ${left}%, droite ${right}% (${locale})`,
        vertical: (top, bottom, locale) => `Haut ${top}%, bas ${bottom}% (${locale})`,
      },
    });
  }),
);
When("the application changes the split pane value to {int}", async ({ splitPane }, value: number) =>
  splitPane.setValue(value),
);
When("the surrounding split pane direction changes to {string}", async ({ splitPane }, direction: string) =>
  setSurroundingDirection(splitPane.pane, direction),
);
When("the application changes the orientation to {string}", async ({ splitPane }, orientation: string) =>
  splitPane.setAttribute("orientation", orientation),
);

When("the application supplies a French value formatter", async ({ splitPane }) =>
  splitPane.pane.evaluate((element: M3eSplitPaneElement) => (element.valueFormatter = () => "Valeur")),
);
Then("the split pane label is {string} in language {string}", async ({ splitPane }, message: string, lang: string) => {
  const label = splitPane.pane.locator("#drag-handle-label");
  await expect(label).toHaveText(message);
  await expect(label).toHaveAttribute("lang", lang);
});
Then("the separator value text is {string} without an explicit language", async ({ splitPane }, text: string) => {
  await expect(splitPane.handle).toHaveAttribute("aria-valuetext", text);
  await expect(splitPane.handle).not.toHaveAttribute("lang");
});
Then("another French split pane uses translated value text", async ({ page }) => {
  await page.evaluate(() => {
    const pane = document.createElement("m3e-split-pane");
    pane.lang = "fr";
    pane.innerHTML = '<div slot="start">Start</div><div slot="end">End</div>';
    document.body.append(pane);
  });
  const handle = page.locator("m3e-split-pane").nth(1).getByRole("separator");
  await expect(handle).toHaveAttribute("aria-valuetext", "Volets de taille égale");
  await expect(handle).toHaveAttribute("lang", "fr");
});
When("the split pane label is overridden", async ({ splitPane }) => splitPane.setAttribute("label", "Ajuster"));
Then("the split pane label is {string} without an explicit language", async ({ splitPane }, message: string) => {
  const label = splitPane.pane.locator("#drag-handle-label");
  await expect(label).toHaveText(message);
  await expect(label).not.toHaveAttribute("lang");
});

Given("a split pane", ({ splitPane }) => splitPane.prepare());
When("the split pane renders", async ({ splitPane }) => splitPane.render());
Then("the separator is visible with default label and values", async ({ splitPane }) => {
  await expect(splitPane.handle).toBeVisible();
  await expect(splitPane.handle).toHaveAttribute("aria-label", "Resize panes");
  await expect(splitPane.handle).toHaveAttribute("aria-valuenow", "50");
  await expect(splitPane.handle).toHaveAttribute("aria-valuemin", "0");
  await expect(splitPane.handle).toHaveAttribute("aria-valuemax", "100");
  await expect(splitPane.handle).toHaveAttribute("aria-orientation", "vertical");
  await expect(splitPane.handle).toHaveAttribute("aria-valuetext", "Panes equally sized");
});

Given("a split pane with a custom label", ({ splitPane }) => splitPane.prepare('label="Sidebar width"'));
Then("the separator is named {string}", async ({ splitPane }, label: string) =>
  expect(splitPane.handle).toHaveAttribute("aria-label", label),
);

Given("a split pane with value {int}", ({ splitPane }, value: number) => splitPane.prepare(`value="${value}"`));
Then("the separator reports value {int} and its pane proportions", async ({ splitPane }, value: number) => {
  await expect(splitPane.handle).toHaveAttribute("aria-valuenow", `${value}`);
  await expect(splitPane.handle).toHaveAttribute("aria-valuetext", `Left pane ${value}%, right pane ${100 - value}%`);
});

Then("the separator describes the left pane as collapsed", async ({ splitPane }) =>
  expect(splitPane.handle).toHaveAttribute("aria-valuetext", "Left pane collapsed"),
);
Then("the separator describes the right pane as collapsed", async ({ splitPane }) =>
  expect(splitPane.handle).toHaveAttribute("aria-valuetext", "Right pane collapsed"),
);

Given("a vertical split pane with value {int}", ({ splitPane }, value: number) =>
  splitPane.prepare(`orientation="vertical" value="${value}"`),
);
Then("the separator reports vertical pane proportions", async ({ splitPane }) => {
  await expect(splitPane.handle).toHaveAttribute("aria-orientation", "horizontal");
  await expect(splitPane.handle).toHaveAttribute("aria-valuetext", "Top pane 25%, bottom pane 75%");
});

Given("a split pane with invalid orientation", ({ splitPane }) => splitPane.prepare('orientation="diagonal"'));
Then("the split pane orientation is {string}", async ({ splitPane }, orientation: string) =>
  expect(splitPane.pane).toHaveAttribute("orientation", orientation),
);

When("the application sets a custom value formatter and value 40", async ({ splitPane }) =>
  splitPane.pane.evaluate((element) => {
    const pane = element as HTMLElement & {
      value: number;
      valueFormatter: (value: number) => string;
    };
    pane.valueFormatter = (value) => `${value} percent`;
    pane.value = 40;
  }),
);
Then("the separator value text is {string}", async ({ splitPane }, valueText: string) =>
  expect(splitPane.handle).toHaveAttribute("aria-valuetext", valueText),
);

When("the application sets a value formatter that returns no text", async ({ splitPane }) =>
  splitPane.pane.evaluate((element) => {
    (element as HTMLElement & { valueFormatter: () => undefined }).valueFormatter = () => undefined;
  }),
);
Then("the separator has no value text", async ({ splitPane }) =>
  expect(splitPane.handle).not.toHaveAttribute("aria-valuetext", /.*/),
);

Given("a split pane in RTL with value {int}", ({ splitPane }, value: number) =>
  splitPane.prepare(`value="${value}"`, { direction: "rtl" }),
);

When("the split pane renders and records resize events", async ({ splitPane }) => {
  await splitPane.render();
  await splitPane.recordResizeEvents();
});
When("the user presses ArrowRight and ArrowLeft twice on the split pane", async ({ splitPane }) =>
  splitPane.press("ArrowRight", "ArrowLeft", "ArrowLeft"),
);
Then("the split pane value is {int}", async ({ splitPane }, value: number) =>
  expect.poll(() => splitPane.value()).toBe(value),
);
Then("resize events include beforeinput, input, and change", async ({ splitPane }) => {
  const events = await splitPane.resizeEvents();
  expect(events).toContain("beforeinput");
  expect(events).toContain("input");
  expect(events).toContain("change");
});

Given(
  "a split pane with value {int}, minimum {int}, and maximum {int}",
  ({ splitPane }, value: number, min: number, max: number) =>
    splitPane.prepare(`value="${value}" min="${min}" max="${max}"`),
);
When("the user presses End and Home on the split pane", async ({ splitPane }) => splitPane.press("End", "Home"));

Given(
  "a split pane with value {int}, minimum {int}, maximum {int}, and detents {string}",
  ({ splitPane }, value: number, min: number, max: number, detents: string) =>
    splitPane.prepare(`value="${value}" min="${min}" max="${max}" detents="${detents}"`),
);
When("the user presses PageDown and PageUp twice on the split pane", async ({ splitPane }) =>
  splitPane.press("PageDown", "PageUp", "PageUp"),
);
When("the user presses ArrowLeft twice on the split pane", async ({ splitPane }) =>
  splitPane.press("ArrowLeft", "ArrowLeft"),
);
When("the split pane renders and cancels beforeinput", async ({ splitPane }) => {
  await splitPane.render();
  await splitPane.cancelBeforeInput();
});

Given("a split pane with value {int} and detents {string}", ({ splitPane }, value: number, detents: string) =>
  splitPane.prepare(`value="${value}" detents="${detents}"`),
);

Given(
  "a split pane with value {int}, detents {string}, and wrapping",
  ({ splitPane }, value: number, detents: string) =>
    splitPane.prepare(`value="${value}" detents="${detents}" wrap-detents`),
);
When("the user presses Enter three times on the split pane", async ({ splitPane }) =>
  splitPane.press("Enter", "Enter", "Enter"),
);

When("the user presses Enter on the split pane", async ({ splitPane }) => splitPane.press("Enter"));
When("the user presses Space on the split pane", async ({ splitPane }) => splitPane.press("Space"));
When("the user presses {string} on the split pane", async ({ splitPane }, key: string) => splitPane.press(key));
When("the user presses ArrowDown and ArrowUp on the split pane", async ({ splitPane }) =>
  splitPane.press("ArrowDown", "ArrowUp"),
);
Given("a split pane with value {int} and step {int}", ({ splitPane }, value: number, step: number) =>
  splitPane.prepare(`value="${value}" step="${step}"`),
);
When("the user presses ArrowRight and ArrowLeft on the split pane", async ({ splitPane }) =>
  splitPane.press("ArrowRight", "ArrowLeft"),
);

When("the application collapses and expands the split pane", async ({ splitPane }) => splitPane.collapseAndExpand());
When("the application snaps the split pane to {int}", async ({ splitPane }, value: number) =>
  splitPane.snapToValue(value),
);
Given(
  "a vertical split pane with value {int} and pixel detents {string}",
  ({ splitPane }, value: number, detents: string) =>
    splitPane.prepare(`orientation="vertical" value="${value}" detents="${detents}"`),
);

When(
  "the user drags the split pane handle {int} pixels {string}",
  async ({ splitPane }, distance: number, direction: string) => {
    if (direction === "right") await splitPane.dragBy(distance);
    else if (direction === "left") await splitPane.dragBy(-distance);
    else if (direction === "down") await splitPane.dragBy(0, distance);
    else throw new Error(`Unknown split-pane drag direction: ${direction}`);
  },
);
Then("the split pane value is greater than {int}", async ({ splitPane }, value: number) =>
  expect.poll(() => splitPane.value()).toBeGreaterThan(value),
);
Then("one change event was raised", async ({ splitPane }) => expect(await splitPane.changeCount()).toBe(1));

Given("a split pane with maximum {int} and value {int}", ({ splitPane }, max: number, value: number) =>
  splitPane.prepare(`value="${value}" max="${max}"`),
);
Given("a disabled split pane", ({ splitPane }) => splitPane.prepare("disabled"));
Then("the separator is disabled and not tabbable", async ({ splitPane }) => {
  await expect(splitPane.handle).toHaveAttribute("aria-disabled", "true");
  await expect(splitPane.handle).not.toHaveAttribute("tabindex", /.*/);
});

Given("a disabled split pane with value {int}", ({ splitPane }, value: number) =>
  splitPane.prepare(`disabled value="${value}"`),
);
When("the application disables resizing", async ({ splitPane }) => splitPane.setDisabled(true));
Given("a split pane without an end pane", ({ splitPane }) => splitPane.prepare("", { end: false }));
Then("the separator is hidden", async ({ splitPane }) => expect(splitPane.handle).toBeHidden());
When("the application hides the end pane", async ({ splitPane }) => splitPane.hidePane("end"));
When("the application restores the end pane", async ({ splitPane }) => splitPane.restorePane("end"));
When("the application hides the start pane", async ({ splitPane }) => splitPane.hidePane("start"));
When("the application restores the start pane", async ({ splitPane }) => splitPane.restorePane("start"));
Then("the separator is visible", async ({ splitPane }) => expect(splitPane.handle).toBeVisible());
When("the application adds an end pane", async ({ splitPane }) => splitPane.addEndPane());

When("the application hides the {string} pane while disconnected", async ({ splitPane }, pane: string) =>
  splitPane.pane.evaluate((element, slot) => {
    const parent = element.parentNode;
    const content = element.querySelector(`[slot="${slot}"]`);
    if (!parent || !content) throw new Error("Missing split pane parent or content");
    element.remove();
    content.setAttribute("hidden", "");
    parent.appendChild(element);
  }, pane),
);
When("the application restores the {string} pane", async ({ page }, pane: string) =>
  page.locator(`m3e-split-pane > [slot="${pane}"]`).evaluate((element) => element.removeAttribute("hidden")),
);
When("the application hides the {string} pane again", async ({ page }, pane: string) =>
  page.locator(`m3e-split-pane > [slot="${pane}"]`).evaluate((element) => element.setAttribute("hidden", "")),
);

Given("a narrow split-pane viewport and an auto-orientation split pane", async ({ page, splitPane }) => {
  await page.setViewportSize({ width: 400, height: 800 });
  splitPane.prepare('orientation="auto"');
});
Then("the separator has horizontal orientation", async ({ splitPane }) =>
  expect(splitPane.handle).toHaveAttribute("aria-orientation", "horizontal"),
);
When("the split-pane viewport widens", async ({ splitPane }) => splitPane.setViewport(1400));
Then("the separator has vertical orientation", async ({ splitPane }) =>
  expect(splitPane.handle).toHaveAttribute("aria-orientation", "vertical"),
);
When("the split-pane viewport narrows", async ({ splitPane }) => splitPane.setViewport(400));

Given("a split pane in a form with initial value {int}", ({ splitPane }, value: number) =>
  splitPane.prepareForm(value),
);
When("the application resets the split-pane form", async ({ splitPane }) => splitPane.resetForm());
When("the application reconnects the split pane", async ({ splitPane }) =>
  splitPane.pane.evaluate((element) => {
    const parent = element.parentElement;
    if (!parent) throw new Error("Split pane parent is missing.");
    element.remove();
    parent.append(element);
  }),
);
Then("the split pane form value is {string}", async ({ splitPane }, value: string) =>
  expect(await splitPane.formValue("split")).toBe(value),
);
Given("a split pane in a disabled fieldset", ({ splitPane }) => splitPane.prepareForm(35, true));
Then("the split pane is omitted from form data", async ({ splitPane }) =>
  expect(await splitPane.formValue("split")).toBeNull(),
);

When("the split pane renders with motion enabled", async ({ splitPane }) => splitPane.renderWithMotion());
Then("the split pane snap animation runs", async ({ splitPane }) =>
  expect.poll(() => splitPane.snapAnimationRunning()).toBe(true),
);
Then("the split pane value is eventually {int}", async ({ splitPane }, value: number) =>
  expect.poll(() => splitPane.value()).toBe(value),
);
