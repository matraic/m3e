import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";
import type { M3eSelectElement } from "@m3e/web/select";
import type { M3eOptionElement } from "@m3e/web/option";
import type { M3eFormFieldElement } from "@m3e/web/form-field";
import type { Translations } from "@m3e/web/core/i18n";

import { expect, test as componentTest } from "../fixtures";
import { setSurroundingDirection } from "../directionality";
import {
  frenchValidationMessages,
  registerFrenchTranslations,
  validationTranslationsSetup,
} from "../validation-translations";
import { SelectHarness } from "./select.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ selects: SelectHarness }>({
  selects: async ({ page, render }, use) => use(new SelectHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("a required select using French validation", async ({ render }) => {
  await render('<m3e-select lang="fr" required></m3e-select>', undefined, validationTranslationsSetup);
});
Then("the select validation message is {string}", async ({ selects }, message: string) =>
  expect.poll(() => selects.select.evaluate((select: M3eSelectElement) => select.validationMessage)).toBe(message),
);
When("French select validation messages are registered", async ({ page }) =>
  registerFrenchTranslations(page, { validation: frenchValidationMessages }),
);

Given("an empty select using French translations", async ({ render }) => {
  await render(
    '<m3e-form-field lang="fr"><label slot="label" for="fruit">Fruit</label><m3e-select id="fruit"></m3e-select></m3e-form-field>',
    undefined,
    "globalThis.registerSelectTranslations = registerTranslations;",
  );
});
When("the empty select is opened", async ({ page }) => page.locator("m3e-select").click());
Then("the select empty message is {string} in language {string}", async ({ page }, message: string, lang: string) => {
  const content = page.locator('m3e-option-panel [slot="no-data"] span');
  await expect(content).toHaveText(message);
  await expect(content).toHaveAttribute("lang", lang);
});
When("French select empty-state messages are registered", async ({ page }) =>
  page.evaluate(() => {
    const register = (
      globalThis as typeof globalThis & {
        registerSelectTranslations: (locale: string, messages: Translations) => void;
      }
    ).registerSelectTranslations;
    register("fr", { select: { noData: "Aucun choix" } });
  }),
);
When("the empty select is reopened", async ({ page }) => {
  await page.locator("m3e-select").press("Escape");
  await page.locator("m3e-select").click();
});
Then("the select announcement is {string} in language {string}", async ({ page }, message: string, lang: string) => {
  const announcement = page.locator(".m3e-live-announcer");
  await expect(announcement).toHaveText(message);
  await expect(announcement).toHaveAttribute("lang", lang);
});
When("the application announces a message", async ({ page }) =>
  page.evaluate(() => globalThis.M3eLiveAnnouncer.announce("Application message")),
);
Then("the select announcement is {string} without an explicit language", async ({ page }, message: string) => {
  const announcement = page.locator(".m3e-live-announcer");
  await expect(announcement).toHaveText(message);
  await expect(announcement).not.toHaveAttribute("lang");
});

Given("a single-select labelled {string}", ({ selects }, label: string) => {
  selects.label = label;
});
When("the select renders", async ({ selects }) => selects.render());
Then("the select has listbox popup semantics", async ({ selects }) =>
  expect(selects.combobox).toHaveAttribute("aria-haspopup", "listbox"),
);
Then("the select is collapsed", async ({ selects }) =>
  expect(selects.combobox).toHaveAttribute("aria-expanded", "false"),
);
Then("the select listbox is hidden", async ({ selects }) => expect(selects.listbox).toBeHidden());

When("the user opens the select", async ({ selects }) => {
  await selects.combobox.click();
  await expect(selects.listbox).toBeVisible();
  await expect(selects.listbox).toBeInViewport();
});
When("the user selects, dismisses, and reopens before the delayed close", async ({ selects }) =>
  selects.selectDismissAndReopen(),
);
Then("the select is expanded", async ({ selects }) =>
  expect(selects.combobox).toHaveAttribute("aria-expanded", "true"),
);
Then("the select listbox contains {int} options", async ({ page }, count: number) =>
  expect(page.getByRole("option")).toHaveCount(count),
);
When("the select context is {string} and {string}", async ({ selects }, language: string, direction: string) => {
  await setSurroundingDirection(selects.select, direction);
  await selects.select.evaluate((element, value) => element.parentElement?.setAttribute("lang", value), language);
});
When("the select listbox is wider than its anchor", async ({ selects, page }) => {
  await selects.select.evaluate((element) => {
    const field = element.closest<HTMLElement>("m3e-form-field");
    if (!field) throw new Error("Select form field is missing.");
    field.style.width = "120px";
    field.style.marginInlineStart = "300px";
  });
  await page.addStyleTag({ content: "m3e-option-panel { width: 240px; }" });
});
Then(
  "the select listbox context is {string} and {string}",
  async ({ selects }, language: string, direction: string) => {
    await expect(selects.listbox).toHaveAttribute("lang", language);
    await expect(selects.listbox).toHaveCSS("direction", direction);
  },
);
Then("the select listbox aligns with the {string} edge of its anchor", async ({ selects }, edge: string) => {
  if (edge !== "left" && edge !== "right") throw new Error(`Unknown anchor edge: ${edge}`);
  await expect
    .poll(() =>
      selects.select.evaluate((element, edge) => {
        const field = element.closest<M3eFormFieldElement>("m3e-form-field");
        const panel = element.ownerDocument.querySelector("m3e-option-panel");
        if (!field?.menuAnchor || !panel) throw new Error("Select anchor or panel is missing.");
        const anchorBounds = field.menuAnchor.getBoundingClientRect();
        const panelBounds = panel.getBoundingClientRect();
        const panelEdge = edge === "left" ? panelBounds.left : panelBounds.right;
        const anchorEdge = edge === "left" ? anchorBounds.left : anchorBounds.right;
        return Math.abs(panelEdge - anchorEdge);
      }, edge),
    )
    .toBeLessThan(3);
});
When("the select listbox uses left-to-right CSS direction", async ({ page }) => {
  await page.addStyleTag({ content: "m3e-option-panel { direction: ltr; }" });
});
Then("the select listbox retains its left-to-right CSS direction", async ({ page }) =>
  expect(page.locator("m3e-option-panel")).toHaveCSS("direction", "ltr"),
);
When("the select language is {string}", async ({ selects }, language: string) =>
  selects.select.evaluate((element, value) => element.setAttribute("lang", value), language),
);
When("the select language is removed", async ({ selects }) =>
  selects.select.evaluate((element) => element.removeAttribute("lang")),
);
When("the select surrounding language is removed", async ({ selects }) =>
  selects.select.evaluate((element) => element.parentElement?.removeAttribute("lang")),
);
Then("the select listbox has no language attribute", async ({ selects }) =>
  expect(selects.listbox).not.toHaveAttribute("lang", /.*/),
);

Given("a multi-select labelled {string}", ({ selects }, label: string) => {
  selects.label = label;
  selects.multi = true;
});
Given("the select is inside a scrolling container", ({ selects }) => {
  selects.scrolling = true;
});
When("the select container scrolls down {int} pixels", async ({ selects }, pixels: number) => {
  await selects.scroll(pixels);
  await expect.poll(() => selects.page.locator("#scroller").evaluate((scroller) => scroller.scrollTop)).toBe(pixels);
});
Then("the select listbox stays open and moves up {int} pixels", async ({ selects }, pixels: number) => {
  await expect(selects.listbox).toBeVisible();
  await expect(selects.combobox).toHaveAttribute("aria-expanded", "true");
  await expect.poll(() => selects.listboxMovement()).toBe(pixels);
});
When("the user chooses {string} in the select", async ({ selects }, name: string) => selects.option(name).click());
Then("the select value is {string}", async ({ selects }, value: string) =>
  expect.poll(() => selects.value()).toBe(value),
);

When("the application observes select events", async ({ selects }) => selects.recordEvents());
Then("the select events are {string}", async ({ selects }, events: string) =>
  expect(selects.select).toHaveAttribute("data-events", events),
);

When("the application cancels select beforeinput", async ({ selects }) =>
  selects.select.evaluate((select) => select.addEventListener("beforeinput", (event) => event.preventDefault())),
);
Then("the select has no value", async ({ selects }) => expect.poll(() => selects.value()).toBeNull());

When("the user attempts to choose disabled option {string} in the select", async ({ selects }, name: string) => {
  await selects.option(name).dispatchEvent("pointerdown");
  await selects.option(name).dispatchEvent("pointerup");
});

Given("the select starts with value {string}", ({ selects }, value: string) => {
  selects.attributes.set("value", value);
});
When("the selected option language changes to {string}", async ({ selects }, language: string) =>
  selects.select
    .locator('m3e-option[value="apple"]')
    .evaluate((element, value) => element.setAttribute("lang", value), language),
);
Then("the selected option display has language {string}", async ({ selects }, language: string) =>
  expect(selects.select.locator(".value-label")).toHaveAttribute("lang", language),
);
Then("the {string} option has language {string}", async ({ selects }, name: string, language: string) =>
  expect(selects.option(name)).toHaveAttribute("lang", language),
);
When("the selected option language is removed", async ({ selects }) =>
  selects.select.locator('m3e-option[value="apple"]').evaluate((element) => element.removeAttribute("lang")),
);
Then("the selected option display has no language attribute", async ({ selects }) =>
  expect(selects.select.locator(".value-label")).not.toHaveAttribute("lang", /.*/),
);
Given("a {word} labelled {string} with icon options", ({ selects }, mode: string, label: string) => {
  selects.label = label;
  selects.multi = mode === "multi-select";
  selects.optionsHtml = `<m3e-option value="apple"><m3e-icon slot="icon" name="home" data-icon="apple-leading"></m3e-icon>Apples<m3e-icon slot="trailing-icon" name="info" data-icon="apple-trailing"></m3e-icon></m3e-option>
    <m3e-option value="banana"><m3e-icon slot="icon" name="work" data-icon="banana-leading"></m3e-icon>Bananas<m3e-icon slot="trailing-icon" name="info" data-icon="banana-trailing"></m3e-icon></m3e-option>`;
});
Then("the select displays the icons for {string}", async ({ selects }, values: string) => {
  const display = selects.select.locator('slot[name="value"]');
  const selected = values.split(",");
  await expect(display.locator("[data-icon]")).toHaveCount(selected.length * 2);
  for (const value of selected) {
    await expect(display.locator(`[data-icon="${value}-leading"]`)).toBeVisible();
    await expect(display.locator(`[data-icon="${value}-trailing"]`)).toBeVisible();
  }
  await expect(display.locator('.value-icon[aria-hidden="true"][inert]')).toHaveCount(selected.length * 2);
});
Then("the selected icons are vertically aligned with their labels", async ({ selects }) => {
  await expect
    .poll(() =>
      selects.select.locator('slot[name="value"]').evaluate((slot) => {
        const labels = [...slot.childNodes].filter(
          (node) =>
            (node.nodeType === Node.TEXT_NODE || (node instanceof Element && node.matches(".value-label"))) &&
            !!node.textContent?.trim() &&
            node.textContent.trim() !== ",",
        );
        const range = document.createRange();
        const centers = labels.map((label) => {
          range.selectNodeContents(label);
          const rect = range.getBoundingClientRect();
          return rect.top + rect.height / 2;
        });
        return [...slot.querySelectorAll(".value-icon")].every((icon) => {
          const rect = icon.getBoundingClientRect();
          return centers.some((center) => Math.abs(center - (rect.top + rect.height / 2)) <= 1);
        });
      }),
    )
    .toBe(true);
});
When("the application changes the selected option's leading icon", async ({ selects }) => {
  await selects.select.locator('m3e-option[value="banana"] [slot="icon"]').evaluate((icon) => {
    icon.setAttribute("data-icon", "banana-updated");
  });
});
Then("the select displays the updated leading icon", async ({ selects }) => {
  await expect(selects.select.locator('slot[name="value"] [data-icon="banana-updated"]')).toBeVisible();
});
When("the application removes the selected option's trailing icon", async ({ selects }) => {
  await selects.select.locator('m3e-option[value="banana"] [slot="trailing-icon"]').evaluate((icon) => icon.remove());
});
Then("the select no longer displays the trailing icon", async ({ selects }) => {
  await expect(selects.select.locator('slot[name="value"] [data-icon="banana-trailing"]')).toHaveCount(0);
});
Given("the selected option label has surrounding whitespace", ({ selects }) => {
  if (!selects.optionsHtml) throw new Error("Missing icon options");
  selects.optionsHtml = selects.optionsHtml.replace(">Apples<m3e-icon", ">  Gala  Apples \n  <m3e-icon");
});
Then("the selected display trims the label without changing the option", async ({ selects }) => {
  await expect(selects.select.locator('slot[name="value"] .value-label')).toHaveJSProperty(
    "textContent",
    "Gala  Apples",
  );
  await expect
    .poll(() =>
      selects.select.locator('m3e-option[value="apple"]').evaluate((option) => (option as M3eOptionElement).label),
    )
    .toBe("  Gala  Apples \n  ");
});
Given("the select has a custom value display", ({ selects }) => {
  selects.optionsHtml += '<span slot="value">Custom display</span>';
});
Then("the custom value display replaces the option icons", async ({ selects }) => {
  await expect(selects.select.locator('[slot="value"]')).toHaveText("Custom display");
  await expect(selects.select.locator('slot[name="value"] [data-icon]').first()).toBeHidden();
});
Given("the selected option has a long label", ({ selects }) => {
  if (!selects.optionsHtml) throw new Error("Missing icon options");
  selects.optionsHtml = selects.optionsHtml.replace("Apples", "A very long apple variety name that will not fit");
});
When("the select is constrained to a narrow width", async ({ selects }) => {
  await selects.select.evaluate((select) => {
    select.style.maxWidth = "120px";
  });
});
Then("the selected label overflows with an ellipsis", async ({ selects }) => {
  const overflow = selects.select.locator("m3e-text-overflow").first().locator(".base");
  await expect(overflow).toHaveCSS("text-overflow", "ellipsis");
  await expect.poll(() => overflow.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
});
Given("the select hides the selection indicator", ({ selects }) => {
  selects.attributes.set("hide-selection-indicator", "");
});
Then("the selected option shows its leading icon", async ({ selects }) => {
  await expect(selects.option("Apples").locator('[slot="icon"]')).toBeVisible();
  await expect(selects.option("Apples").locator(".check")).toBeHidden();
});
Then("the selected labels are separated by a comma", async ({ selects }) => {
  await expect
    .poll(() =>
      selects.select.locator('slot[name="value"]').evaluate((slot) =>
        [...slot.childNodes]
          .filter(
            (node) => node.nodeType === Node.TEXT_NODE || (node instanceof Element && node.matches(".value-label")),
          )
          .map((node) => node.textContent)
          .join("")
          .replace(/\s+/g, " ")
          .trim(),
      ),
    )
    .toBe("Apples, Bananas");
});
When("the application sets the select value to {string}", async ({ selects }, value: string) =>
  selects.setValue(value),
);
When("the application clears the select twice", async ({ selects }) => selects.clearTwice());
When("the user presses {string} in the select", async ({ page }, key: string) => page.keyboard.press(key));
When("the user focuses the select", async ({ selects }) => selects.combobox.focus());

Given("the select starts disabled", ({ selects }) => {
  selects.attributes.set("disabled", "");
});
When("the application clicks the select", async ({ selects }) => selects.combobox.dispatchEvent("click"));

Given("the select starts readonly", ({ selects }) => {
  selects.attributes.set("readonly", "");
});
Then("the select is exposed as readonly", async ({ selects }) => {
  await expect(selects.select).toHaveAttribute("readonly", "");
  await expect(selects.select).toHaveAttribute("aria-readonly", "true");
});
When("the user clicks and uses selection keys on the readonly select", async ({ selects, page }) => {
  await selects.combobox.click();
  for (const key of ["ArrowDown", "ArrowUp", "Enter", "Space", "b"]) {
    await page.keyboard.press(key);
    await expect(selects.listbox).toBeHidden();
  }
});
Then("the readonly select retains its value and submitted entries", async ({ selects }) => {
  const values = selects.multi ? ["js", "py"] : ["apple"];
  await expect.poll(() => selects.value()).toEqual(selects.multi ? values : values[0]);
  expect(await selects.formValues(selects.multi ? "lang" : "fruit")).toEqual(values);
});
When("the application makes the select readonly", async ({ selects }) =>
  selects.select.evaluate((select) => ((select as M3eSelectElement).readOnly = true)),
);
When("the application makes the select editable", async ({ selects }) => {
  await selects.select.evaluate((select) => ((select as M3eSelectElement).readOnly = false));
  await expect(selects.select).not.toHaveAttribute("readonly");
  await expect(selects.select).not.toHaveAttribute("aria-readonly");
});
Then("the select is barred from validation", async ({ selects }) => {
  await expect.poll(() => selects.select.evaluate((select) => (select as M3eSelectElement).willValidate)).toBe(false);
  expect(await selects.validity()).toBe(true);
});

Given("the select is in a form", ({ selects }) => {
  selects.inForm = true;
});
Then("the select form submits {string} as {string}", async ({ selects }, name: string, value: string) =>
  expect(await selects.formValues(name)).toEqual([value]),
);

Given("the select is required", ({ selects }) => {
  selects.attributes.set("required", "");
});
Then("the select is invalid", async ({ selects }) => expect(await selects.validity()).toBe(false));
Then("the select error is visible", async ({ selects }) =>
  expect(selects.page.locator("m3e-form-field .error")).toBeVisible(),
);
Then("the select is valid", async ({ selects }) => expect(await selects.validity()).toBe(true));

Then("the select is missing a required value", async ({ selects }) =>
  expect.poll(() => selects.select.evaluate((select: M3eSelectElement) => select.validity.valueMissing)).toBe(true),
);
Then("the select error is hidden", async ({ selects }) =>
  expect(selects.page.locator("m3e-form-field .error")).toBeHidden(),
);
When("the application reapplies the select value", async ({ selects }) =>
  selects.select.evaluate((select: M3eSelectElement) => {
    // eslint-disable-next-line no-self-assign
    select.value = select.value;
  }),
);
When("the user leaves the select", async ({ page }) => page.getByRole("button", { name: "After select" }).focus());
Then("the select listbox is visible", async ({ selects }) => expect(selects.listbox).toBeVisible());
Then("the select listbox supports multiple selection", async ({ selects }) =>
  expect(selects.listbox).toHaveAttribute("aria-multiselectable", "true"),
);
Then("the select values are {string}", async ({ selects }, values: string) =>
  expect.poll(() => selects.value()).toEqual(values.split(",")),
);
When("the application sets the select custom validity to {string}", async ({ selects }, message: string) =>
  selects.select.evaluate((select: M3eSelectElement, value) => select.setCustomValidity(value), message),
);
Then("the select form submits {string} as the values {string}", async ({ selects }, name: string, values: string) =>
  expect(await selects.formValues(name)).toEqual(values.split(",")),
);

Given("the select uses only its associated label", ({ selects }) => {
  selects.labelOnly = true;
});
Then("the select has accessible name {string}", async ({ selects }, name: string) =>
  expect.poll(() => selects.nativeAccessibleName()).toBe(name),
);
When("the user clicks the select label", async ({ page }) => page.locator("label[for=fruit]").click());
Then("the select is focused", async ({ selects }) => expect(selects.select).toBeFocused());

Then("the select controls its listbox", async ({ selects }) => {
  await expect(selects.listbox).toHaveAttribute("id", /.+/);
  await expect(selects.select).toHaveAttribute("aria-controls", (await selects.listbox.getAttribute("id"))!);
});
Then("only the popup select options are exposed", async ({ selects, page }) => {
  await expect(selects.select.getByRole("option")).toHaveCount(0);
  await expect(page.getByRole("option")).toHaveCount(3);
  await expect(selects.option("Oranges")).toHaveAttribute("aria-disabled", "true");
});
Then("the select active option is {string}", async ({ selects }, name: string) =>
  expect.poll(() => selects.activeOption()).toBe(name),
);
Then("the select has no popup relationships", async ({ selects }) => {
  await expect(selects.select).not.toHaveAttribute("aria-controls");
  await expect(selects.select).not.toHaveAttribute("aria-activedescendant");
});
Then("select option {string} is exposed as selected", async ({ selects }, name: string) =>
  expect(selects.option(name)).toHaveAttribute("aria-selected", "true"),
);
Then("the control after the select is focused", async ({ page }) =>
  expect(page.getByRole("button", { name: "After select", exact: true })).toBeFocused(),
);
When("the user tabs from the control before the select", async ({ page }) => {
  await page.getByRole("button", { name: "Before select", exact: true }).focus();
  await page.keyboard.press("Tab");
});
Then("the select form submits no {string} values", async ({ selects }, name: string) =>
  expect(await selects.formValues(name)).toEqual([]),
);

When("the application moves the select to a new parent", async ({ selects }) => selects.move());
Then("no select popup remains in the document", async ({ page }) =>
  expect(page.locator("m3e-option-panel")).toHaveCount(0),
);
Then("exactly one select popup exists", async ({ page }) => expect(page.locator("m3e-option-panel")).toHaveCount(1));
When("the application moves the select to a new form", async ({ selects }) => selects.move(true));
Then("the original select form submits no values", async ({ page }) =>
  expect(
    await page
      .locator("form")
      .first()
      .evaluate((form) => [...new FormData(form as HTMLFormElement)]),
  ).toEqual([]),
);
Then("the destination select form submits {string} as {string}", async ({ page }, name: string, value: string) =>
  expect
    .poll(() =>
      page
        .locator("form#select-destination")
        .evaluate((form, name) => new FormData(form as HTMLFormElement).getAll(name), name),
    )
    .toEqual([value]),
);

When(
  "the application sets select option {string} value to {string}",
  async ({ selects }, name: string, value: string) => selects.setOptionValue(name, value),
);
Then("the select popup option {string} has value {string}", async ({ selects }, name: string, value: string) =>
  expect.poll(() => selects.popupOptionValue(name)).toBe(value),
);
When(
  "the application changes select option {string} text to {string}",
  async ({ selects }, name: string, text: string) =>
    selects.sourceOption(name).evaluate((element, value) => {
      if (!(element.firstChild instanceof Text)) throw new Error("Missing select option text");
      element.firstChild.data = value;
    }, text),
);
Then("select option {string} is visible", async ({ selects }, label: string) => {
  await expect(selects.option(label)).toBeVisible();
});

When(
  "the application adds select option {string} with value {string}",
  async ({ selects }, name: string, value: string) => selects.addOption(name, value),
);
Then("the select tracks {int} options", async ({ selects }, count: number) =>
  expect.poll(() => selects.optionCount()).toBe(count),
);
When("the application removes every select option", async ({ selects }) =>
  selects.select.evaluate((select) => select.querySelectorAll("m3e-option").forEach((option) => option.remove())),
);
Then("the select displays the empty-state message {string}", async ({ page }, message: string) =>
  expect(page.locator("m3e-option-panel").getByText(message, { exact: true })).toBeVisible(),
);
Then("the select announces {string}", async ({ page }, message: string) =>
  expect(page.locator(".m3e-live-announcer")).toHaveText(message),
);
Then("the select has no active option", async ({ selects }) =>
  expect(selects.select).not.toHaveAttribute("aria-activedescendant"),
);

Given("the select starts without options", ({ selects }) => {
  selects.empty = true;
});
Given("the select uses the empty-state label {string}", ({ selects }, label: string) => {
  selects.attributes.set("no-data-label", label);
});
When("the application changes the select empty-state label to {string}", async ({ selects }, label: string) =>
  selects.select.evaluate((select, label) => ((select as M3eSelectElement).noDataLabel = label), label),
);
When("the user immediately reopens the select after pressing Escape", async ({ selects }) =>
  selects.select.evaluate((select) => {
    select.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    (select as M3eSelectElement).click();
  }),
);

Given("the select has custom empty-state content {string}", ({ selects }, text: string) => {
  selects.noDataContent = `<span slot="no-data">${text}</span>`;
});

Given("the select hides its empty state", ({ selects }) => {
  selects.attributes.set("hide-no-data", "");
});

When("the application hides the select empty state", async ({ selects }) =>
  selects.select.evaluate((select) => ((select as M3eSelectElement).hideNoData = true)),
);
When("the application shows the select empty state", async ({ selects }) =>
  selects.select.evaluate((select) => ((select as M3eSelectElement).hideNoData = false)),
);

When("the application opens and immediately suppresses the select empty state", async ({ selects }) =>
  selects.select.evaluate(async (element) => {
    const select = element as M3eSelectElement;
    select.click();
    select.hideNoData = true;
    await select.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 30));
  }),
);

When("the select form is reset", async ({ page }) =>
  page.locator("form").evaluate((form) => (form as HTMLFormElement).reset()),
);
When("the application clears the select and restores focus", async ({ selects }) =>
  selects.select.evaluate((select) => (select as M3eSelectElement).clear(true)),
);
When("the application disables the select", async ({ selects }) =>
  selects.select.evaluate((select) => ((select as M3eSelectElement).disabled = true)),
);
When("the application sends {string} to the disabled select", async ({ selects }, key: string) =>
  selects.select.dispatchEvent("keydown", { key }),
);
When("the application enables the select", async ({ selects }) =>
  selects.select.evaluate((select) => {
    select.removeAttribute("disabled");
    (select as M3eSelectElement).disabled = false;
  }),
);
When("the application removes select option {string}", async ({ selects }, name: string) =>
  selects.sourceOption(name).evaluate((option) => option.remove()),
);
Then("the select displays no selected label", async ({ selects }) =>
  expect(selects.select.locator('slot[name="value"]')).toHaveText(""),
);
When("the application disables select option {string}", async ({ selects }, name: string) =>
  selects.sourceOption(name).evaluate((option) => ((option as M3eOptionElement).disabled = true)),
);
Then("select option {string} is exposed as disabled", async ({ selects }, name: string) =>
  expect(selects.option(name)).toHaveAttribute("aria-disabled", "true"),
);
When("the user clicks the control after the select", async ({ page }) =>
  page.getByRole("button", { name: "After select", exact: true }).click(),
);

Given("the select is in a modal dialog", ({ selects }) => {
  selects.modal = true;
});
Then("the select listbox is inside the modal dialog", async ({ page }) =>
  expect(page.locator("dialog").getByRole("listbox")).toBeVisible(),
);
When(
  "the user presses select option {string} and releases on {string}",
  async ({ selects, page }, pressed: string, released: string) => {
    await selects.option(pressed).hover();
    await page.mouse.down();
    await selects.option(released).hover();
    await page.mouse.up();
  },
);

Given("the select has grouped fruit options", ({ selects }) => {
  selects.optionsHtml = `<m3e-optgroup><span slot="label">Orchard</span>
    <m3e-option value="apple">Apples</m3e-option><m3e-option value="orange" disabled>Oranges</m3e-option>
  </m3e-optgroup>
  <m3e-optgroup><span slot="label">Other fruit</span>
    <m3e-option value="banana">Bananas</m3e-option><m3e-option value="pear">Pears</m3e-option>
  </m3e-optgroup>`;
});
Then("select group {string} contains options {string}", async ({ selects }, group: string, names: string) =>
  expect(selects.listbox.getByRole("group", { name: group, exact: true }).getByRole("option")).toHaveText(
    names.split(","),
  ),
);

Given("the select includes a None option with an empty value", ({ selects }) => {
  selects.emptyChoice = true;
});
Then("the select label does not float", async ({ selects }) =>
  expect.poll(() => selects.select.evaluate((select) => (select as M3eSelectElement).shouldLabelFloat)).toBe(false),
);
When("the application moves the select within its form", async ({ selects }) => selects.moveWithinForm());

Given("the select has initially selected toppings without explicit values", ({ selects }) => {
  selects.optionsHtml = `<m3e-option selected>Extra cheese</m3e-option>
    <m3e-option ${selects.multi ? "selected" : ""}>Mushroom</m3e-option>
    <m3e-option>Onion</m3e-option>
    <m3e-option>Pepperoni</m3e-option>
    <m3e-option>Sausage</m3e-option>
    <m3e-option>Tomato</m3e-option>`;
});
Then("the select displays the selected label {string}", async ({ selects }, label: string) =>
  expect(selects.select.locator('slot[name="value"]')).toHaveText(label),
);
Then("the select form-field label floats", async ({ page }) =>
  expect
    .poll(() => page.locator("m3e-form-field").evaluate((field) => field.matches(":state(--float-label)")))
    .toBe(true),
);

Given("a select with forwarded fruit options", async ({ render }) => {
  await render(
    '<test-forwarded-select><m3e-option value="apple">Apples</m3e-option></test-forwarded-select>',
    undefined,
    `
      customElements.define("test-forwarded-select", class extends HTMLElement {
        connectedCallback() {
          this.attachShadow({ mode: "open" }).innerHTML =
            '<m3e-select aria-label="Fruit"><slot></slot></m3e-select>';
        }
      });
    `,
  );
});
When(
  "the application adds a forwarded select option {string} with value {string}",
  async ({ page }, label: string, value: string) => {
    await page.locator("test-forwarded-select").evaluate(
      (host, { label, value }) => {
        const option = document.createElement("m3e-option");
        option.setAttribute("value", value);
        option.textContent = label;
        host.append(option);
      },
      { label, value },
    );
  },
);
When(
  "the application renames the forwarded select option {string} to {string}",
  async ({ page }, label: string, replacement: string) => {
    await page
      .locator("test-forwarded-select > m3e-option")
      .filter({ hasText: label })
      .evaluate((option, text) => (option.textContent = text), replacement);
  },
);
When("the application removes the forwarded select option {string}", async ({ page }, label: string) => {
  await page
    .locator("test-forwarded-select > m3e-option")
    .filter({ hasText: label })
    .evaluate((option) => option.remove());
});
