import type { M3eInputChipElement, M3eInputChipSetElement } from "@m3e/web/chips";
import { createBdd } from "playwright-bdd";

import { expect } from "../fixtures";
import { setSurroundingDirection } from "../directionality";
import {
  frenchValidationMessages,
  registerFrenchTranslations,
  validationTranslationsSetup,
} from "../validation-translations";
import { test } from "./chips.steps";

const { Given, When, Then } = createBdd(test);
const inputMarkup = '<input slot="input" aria-label="New keyword" />';

Given("a required input chip set using French validation", async ({ render }) => {
  await render('<m3e-input-chip-set lang="fr" required></m3e-input-chip-set>', undefined, validationTranslationsSetup);
});
Then("the input chip set validation message is {string}", async ({ page }, message: string) =>
  expect(page.locator("m3e-input-chip-set")).toHaveJSProperty("validationMessage", message),
);
When("French input chip set validation messages are registered", async ({ page }) =>
  registerFrenchTranslations(page, { validation: frenchValidationMessages }),
);

Given("a French input chip set with a removable chip", ({ chips }) => {
  chips.markup = `<m3e-input-chip-set lang="fr-CA" aria-label="Keywords">
    <m3e-input-chip removable>First</m3e-input-chip>${inputMarkup}
  </m3e-input-chip-set>`;
});
When("the localized input chips render", async ({ chips }) =>
  chips.show("globalThis.registerInputChipTranslations = registerTranslations;"),
);
Then("the input chip button {string} uses language {string}", async ({ page }, label: string, lang: string) =>
  expect(page.getByRole("button", { name: label, exact: true })).toHaveAttribute("lang", lang),
);
When("French input chip translations are registered", async ({ page }) =>
  page.evaluate(() => {
    const register = (
      globalThis as typeof globalThis & {
        registerInputChipTranslations: (locale: string, messages: { inputChip: { remove: string } }) => void;
      }
    ).registerInputChipTranslations;
    register("fr", { inputChip: { remove: "Supprimer" } });
  }),
);
Then("{int} input chip buttons named {string} use language {string}", async ({ page }, count, label, lang) => {
  const buttons = page.getByRole("button", { name: label, exact: true });
  await expect(buttons).toHaveCount(count);
  for (const button of await buttons.all()) await expect(button).toHaveAttribute("lang", lang);
});
When("the first chip removal label is overridden", async ({ page }) =>
  page
    .locator("m3e-input-chip")
    .first()
    .evaluate((element) => element.setAttribute("remove-label", "Delete")),
);
Then("the input chip button {string} has no explicit language", async ({ page }, label: string) =>
  expect(page.getByRole("button", { name: label, exact: true })).not.toHaveAttribute("lang"),
);
When("the first chip removal label override is removed", async ({ page }) =>
  page
    .locator("m3e-input-chip")
    .first()
    .evaluate((element) => element.removeAttribute("remove-label")),
);

Given("an input chip set with a custom removal label", ({ chips }) => {
  chips.markup = `<m3e-input-chip-set aria-label="Keywords">
    <m3e-input-chip removable remove-label="Remove keyword">TypeScript</m3e-input-chip>
  </m3e-input-chip-set>`;
});
When("the input chips render", async ({ chips }) => chips.show());
When("the application observes input chip changes", async ({ chips }) => chips.recordInputChanges());
When("the application cancels input chip removal", async ({ chips }) =>
  chips.inputSet.locator("m3e-input-chip").evaluate((chip) =>
    chip.addEventListener("remove", (e) => e.preventDefault()),
  ),
);
When("the user clicks the chip remove button {string}", async ({ page }, name: string) =>
  page.getByRole("button", { name, exact: true }).click(),
);
Then("the input chip set recorded one remove event", async ({ chips }) =>
  expect(chips.inputSet).toHaveAttribute("data-removes", "1"),
);
Then("the input chip set contains {int} chips", async ({ page }, count: number) =>
  expect(page.locator("m3e-input-chip")).toHaveCount(count),
);

Given("an empty input chip set", ({ chips }) => {
  chips.markup = `<m3e-input-chip-set aria-label="Keywords">${inputMarkup}</m3e-input-chip-set>`;
});
When("the user enters input chip value {string}", async ({ chips }, value: string) => {
  await chips.input.fill(value);
  await chips.input.press("Enter");
});
Then("input chip {string} is visible", async ({ page }, label: string) =>
  expect(page.locator("m3e-input-chip").filter({ hasText: label })).toBeVisible(),
);
Then("the chip input is empty", async ({ chips }) => expect(chips.input).toHaveValue(""));
Then("the input chip changes are {string}", async ({ chips }, changes: string) =>
  expect(chips.inputSet).toHaveAttribute("data-changes", changes),
);
Given("an input chip set with icon suggestions", ({ chips }) => {
  chips.markup = `<m3e-input-chip-set aria-label="Fruit">
    <input id="chip-fruit" slot="input" aria-label="Fruit input">
  </m3e-input-chip-set>
  <m3e-autocomplete for="chip-fruit">
    <m3e-option value="apple">
      <m3e-icon slot="icon" name="home"></m3e-icon>Apple
      <m3e-icon slot="trailing-icon" name="info"></m3e-icon>
    </m3e-option>
  </m3e-autocomplete>`;
});
When("the user selects the Apple suggestion for the chip set", async ({ page }) => {
  const input = page.locator("#chip-fruit");
  await input.focus();
  await input.press("ArrowDown");
  await input.press("Enter");
});
Then("the Apple chip displays the option's leading icon", async ({ chips }) => {
  const chip = chips.inputSet.locator("m3e-input-chip");
  await expect(chip.locator('[slot="icon"][name="home"]')).toBeVisible();
  await expect(chip.getByRole("gridcell", { name: "Apple", exact: true })).toBeVisible();
  await expect.poll(() => chip.evaluate((element: M3eInputChipElement) => element.value)).toBe("apple");
});
Then("the option retains its icon and the chip remains removable", async ({ chips, page }) => {
  await expect(page.locator('m3e-autocomplete > m3e-option > [slot="icon"]')).toHaveCount(1);
  await expect(chips.inputSet.locator('m3e-input-chip [slot="trailing-icon"]')).toHaveCount(0);
  await expect(chips.inputSet.getByRole("button", { name: "Remove" })).toBeVisible();
});
When("the user enters a free-text chip", async ({ page }) => {
  const input = page.locator("#chip-fruit");
  await input.fill("Custom");
  await input.press("Enter");
});
Then("the free-text chip has no option icon", async ({ chips }) => {
  const chip = chips.inputSet.locator("m3e-input-chip").filter({ hasText: "Custom" });
  await expect(chip).toBeVisible();
  await expect(chip.locator('[slot="icon"]')).toHaveCount(0);
});
Given("an input chip set with duplicate suggestion labels", ({ chips }) => {
  chips.markup = `<m3e-input-chip-set aria-label="Fruit">
    <input id="chip-fruit" slot="input" aria-label="Fruit input">
  </m3e-input-chip-set>
  <m3e-autocomplete for="chip-fruit">
    <m3e-option value="red"><m3e-icon slot="icon" name="home"></m3e-icon>Apple</m3e-option>
    <m3e-option value="green"><m3e-icon slot="icon" name="work"></m3e-icon>Apple</m3e-option>
  </m3e-autocomplete>`;
});
When("the user selects the second duplicate suggestion", async ({ page }) => {
  const input = page.locator("#chip-fruit");
  await input.focus();
  await input.press("ArrowDown");
  await input.press("ArrowDown");
  await input.press("Enter");
});
Then("the chip uses the selected suggestion's value and icon", async ({ chips }) => {
  const chip = chips.inputSet.locator("m3e-input-chip");
  await expect.poll(() => chip.evaluate((element: M3eInputChipElement) => element.value)).toBe("green");
  await expect(chip.locator('[slot="icon"][name="work"]')).toBeVisible();
});

Given("an input chip set with a removable TypeScript chip", ({ chips }) => {
  chips.markup = `<m3e-input-chip-set aria-label="Keywords">
    <m3e-input-chip removable>TypeScript</m3e-input-chip>${inputMarkup}
  </m3e-input-chip-set>`;
});

Given("an input chip set limited to one visible chip", ({ chips }) => {
  chips.markup = `<m3e-input-chip-set aria-label="Keywords" max-chips="1">
    <m3e-input-chip>One</m3e-input-chip><m3e-input-chip>Two</m3e-input-chip>${inputMarkup}
  </m3e-input-chip-set><button>Outside</button>`;
});
Then("input chip {string} is hidden", async ({ page }, label: string) =>
  expect(page.locator("m3e-input-chip").filter({ hasText: label })).toBeHidden(),
);
Then("the input chip overflow count is visible", async ({ page }) =>
  expect(page.getByText("+1", { exact: true })).toBeVisible(),
);
When("the user focuses the chip input", async ({ chips }) => chips.input.focus());
Then("the Keywords input chip set is a grid", async ({ page }) =>
  expect(page.getByRole("grid", { name: "Keywords" })).toBeVisible(),
);
Then("the TypeScript input chip has a labeled grid cell", async ({ page }) =>
  expect(page.getByRole("gridcell", { name: "TypeScript", exact: true })).toBeVisible(),
);
Then("the default Remove button is accessible", async ({ page }) =>
  expect(page.getByRole("button", { name: "Remove", exact: true })).toBeVisible(),
);
When("the user focuses the TypeScript chip cell", async ({ page }) =>
  page.getByRole("gridcell", { name: "TypeScript", exact: true }).focus(),
);
When("the user presses {string} in the input chip set", async ({ page }, key: string) => page.keyboard.press(key));
Then("the chip input has focus", async ({ chips }) => expect(chips.input).toBeFocused());

Given("an input chip set with a non-removable TypeScript chip", ({ chips }) => {
  chips.markup = `<m3e-input-chip-set aria-label="Keywords"><m3e-input-chip>TypeScript</m3e-input-chip>${inputMarkup}</m3e-input-chip-set>`;
});

Given("an input chip set with two removable chips", ({ chips }) => {
  chips.markup = `<m3e-input-chip-set aria-label="Keywords">
    <m3e-input-chip removable>TypeScript</m3e-input-chip><m3e-input-chip removable>JavaScript</m3e-input-chip>${inputMarkup}
  </m3e-input-chip-set>`;
});
When("the user fills the chip input with {string}", async ({ chips }, value: string) => chips.input.fill(value));
When("the user clicks the first chip remove button", async ({ page }) =>
  page.getByRole("button", { name: "Remove", exact: true }).first().click(),
);
Then("the JavaScript chip remove button has focus", async ({ page }) =>
  expect(
    page.locator("m3e-input-chip").filter({ hasText: "JavaScript" }).getByRole("button", { name: "Remove" }),
  ).toBeFocused(),
);
When("the application sets input set attribute {string} to {string}", async ({ chips }, name: string, value: string) =>
  chips.setAttribute(chips.inputSet, name, value),
);
Then("the chip input is disabled", async ({ chips }) => expect(chips.input).toBeDisabled());
Then("the chip remove button is disabled", async ({ page }) =>
  expect(page.getByRole("button", { name: "Remove", exact: true })).toHaveAttribute("aria-disabled", "true"),
);
When("the application clicks the chip remove button", async ({ page }) =>
  page.getByRole("button", { name: "Remove", exact: true }).evaluate((element: HTMLElement) => element.click()),
);
When("the application changes the chip removal label to {string}", async ({ chips, page }, label: string) =>
  chips.setAttribute(page.locator("m3e-input-chip"), "remove-label", label),
);
Then("the Remove TypeScript button is accessible", async ({ page }) =>
  expect(page.getByRole("button", { name: "Remove TypeScript" })).toBeVisible(),
);
Then("the TypeScript chip remove button has focus", async ({ page }) =>
  expect(page.getByRole("button", { name: "Remove", exact: true })).toBeFocused(),
);
When("the input chip set's surrounding direction is {string}", async ({ chips }, direction: string) =>
  setSurroundingDirection(chips.inputSet, direction),
);
When("the application sets input chip attribute {string}", async ({ chips, page }, name: string) =>
  chips.setAttribute(page.locator("m3e-input-chip"), name),
);
Then("the TypeScript chip cell has focus", async ({ page }) =>
  expect(page.getByRole("gridcell", { name: "TypeScript", exact: true })).toBeFocused(),
);
When("the user focuses the outside button", async ({ page }) => page.getByRole("button", { name: "Outside" }).focus());
When("the application removes input set attribute {string}", async ({ chips }, name: string) =>
  chips.removeAttribute(chips.inputSet, name),
);
When("the application replaces the chip input", async ({ chips }) =>
  chips.input.evaluate((input) => {
    const replacement = document.createElement("input");
    replacement.slot = "input";
    replacement.setAttribute("aria-label", "New keyword");
    input.replaceWith(replacement);
  }),
);
When("the application moves the input chip set to a new parent", async ({ chips }) =>
  chips.moveToNewParent(chips.inputSet),
);
Then("the input chip set is in the new parent", async ({ page }) =>
  expect(page.locator("#chip-parent-2 > m3e-input-chip-set")).toBeVisible(),
);

Given("an input chip with a destination input set", ({ chips }) => {
  chips.markup = `<m3e-input-chip-set aria-label="Keywords">
    <m3e-input-chip removable>TypeScript</m3e-input-chip>${inputMarkup}
  </m3e-input-chip-set><m3e-input-chip-set id="destination-input-set" aria-label="Destination"></m3e-input-chip-set>`;
});
When("the application observes both input sets", async ({ chips, page }) => {
  await chips.recordInputChanges();
  await chips.recordInputChanges(page.locator("#destination-input-set"));
});
When("the application moves TypeScript into the destination input set", async ({ chips, page }) =>
  chips.moveToSet(page.locator("m3e-input-chip").filter({ hasText: "TypeScript" }), "destination-input-set"),
);
Then("the destination input set contains TypeScript", async ({ page }) =>
  expect(page.locator("#destination-input-set > m3e-input-chip")).toHaveText("TypeScript"),
);
Then("both input sets contain no chips", async ({ page }) => expect(page.locator("m3e-input-chip")).toHaveCount(0));
Then("only the destination input set reports removal", async ({ chips, page }) => {
  await expect(chips.inputSet).toHaveAttribute("data-changes", "");
  await expect(page.locator("#destination-input-set")).toHaveAttribute("data-changes", "remove:TypeScript");
  await expect(page.locator("#destination-input-set")).toHaveAttribute("data-removes", "1");
});

Given("an input chip set with initial keywords in a form", ({ chips }) => {
  chips.markup = `<form id="chip-form"><m3e-input-chip-set name="keywords" required aria-label="Keywords">
    <m3e-input-chip removable remove-label="Remove TypeScript">TypeScript</m3e-input-chip>
    <m3e-input-chip removable remove-label="Remove JavaScript">JavaScript</m3e-input-chip>${inputMarkup}
  </m3e-input-chip-set></form>`;
});
When("the application prevents input chip form submission", async ({ chips }) => chips.observeSubmit());
When("the application observes the original TypeScript chip", async ({ chips }) =>
  chips.inputSet
    .locator("m3e-input-chip")
    .filter({ hasText: "TypeScript" })
    .evaluate((chip) => {
      const set = chip.closest("m3e-input-chip-set");
      if (!set) throw new Error("Input chip set is missing.");
      let removes = 0;
      chip.addEventListener("remove", () => set.setAttribute("data-original-removes", `${++removes}`));
    }),
);
Then("the input chip form values are {string}", async ({ chips }, values: string) =>
  expect.poll(() => chips.formValues()).toEqual(values.split(",").map((value) => ["keywords", value])),
);
When("the application reconnects the input chip set", async ({ chips }) => chips.reconnect(chips.inputSet));
When("the application marks the input chip set dirty and touched", async ({ chips }) =>
  chips.inputSet.evaluate((set: M3eInputChipSetElement) => {
    set.markAsDirty();
    set.markAsTouched();
  }),
);
When("the input chip form is reset", async ({ chips }) => chips.resetForm());
Then("the input chip set is valid, pristine, and untouched", async ({ chips }) =>
  expect
    .poll(() =>
      chips.inputSet.evaluate((set: M3eInputChipSetElement) => [set.checkValidity(), set.pristine, set.untouched]),
    )
    .toEqual([true, true, true]),
);
Then("the original TypeScript chip has been removed twice", async ({ chips }) =>
  expect(chips.inputSet).toHaveAttribute("data-original-removes", "2"),
);

Given("an empty input chip set in a form", ({ chips }) => {
  chips.markup = `<form id="chip-form"><m3e-input-chip-set name="keywords" required aria-label="Keywords">
    ${inputMarkup}</m3e-input-chip-set></form>`;
});
Then("the input chip form has no values", async ({ chips }) => expect.poll(() => chips.formValues()).toEqual([]));
Then("the input chip set is invalid, pristine, and untouched", async ({ chips }) =>
  expect
    .poll(() =>
      chips.inputSet.evaluate((set: M3eInputChipSetElement) => [set.checkValidity(), set.pristine, set.untouched]),
    )
    .toEqual([false, true, true]),
);

Given("an input chip set with initial keywords in a form and a destination set", ({ chips }) => {
  chips.markup = `<form id="chip-form"><m3e-input-chip-set name="keywords" aria-label="Keywords">
    <m3e-input-chip removable>TypeScript</m3e-input-chip><m3e-input-chip>JavaScript</m3e-input-chip>${inputMarkup}
  </m3e-input-chip-set></form><m3e-input-chip-set id="destination-input-set" aria-label="Destination"></m3e-input-chip-set>`;
});