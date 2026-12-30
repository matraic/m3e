import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";
import type { M3eComboboxElement } from "@m3e/web/combobox";
import type { M3eAutocompleteElement } from "@m3e/web/autocomplete";
import type { Translations } from "@m3e/web/core/i18n";
import type { M3eOptionElement } from "@m3e/web/option";

import { expect, test as componentTest } from "../fixtures";
import { assertReadOnlyForcedError } from "../form-field/form-field.harness";
import {
  frenchValidationMessages,
  registerFrenchTranslations,
  validationTranslationsSetup,
} from "../validation-translations";
import { ComboboxHarness } from "./combobox.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ combobox: ComboboxHarness }>({
  combobox: async ({ page, render }, use) => use(new ComboboxHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);
const options = `<m3e-option value="apple">Apple</m3e-option><m3e-option value="pear">Pear</m3e-option>`;

Given("French comboboxes with required and explicit error states", async ({ render }) => {
  await render(
    `<div lang="fr"><m3e-combobox id="required" required label="Fruit"></m3e-combobox>
      <m3e-combobox id="error" error label="Fruit"></m3e-combobox></div>`,
    undefined,
    validationTranslationsSetup,
  );
});
Then("the required combobox validation message is {string}", async ({ page }, message: string) =>
  expect(page.locator("m3e-combobox#required")).toHaveJSProperty("validationMessage", message),
);
Then(
  "the combobox error fallback is {string} in language {string}",
  async ({ page }, message: string, lang: string) => {
    const error = page.locator("m3e-combobox#error").locator('span[slot="error"], slot[slot="error"] span');
    await expect(error).toHaveText(message);
    await expect(error).toHaveAttribute("lang", lang);
  },
);
When("French combobox validation messages are registered", async ({ page }) =>
  registerFrenchTranslations(page, { validation: frenchValidationMessages }),
);

Given("a clearable combobox using French translations", async ({ render }) => {
  await render(
    `<m3e-combobox lang="fr-CA" label="Fruit" value="apple" clearable>
      <m3e-option>Apple</m3e-option></m3e-combobox>`,
    undefined,
    "globalThis.registerComboboxTranslations = registerTranslations;",
  );
});
When("French combobox and autocomplete messages are registered", async ({ page }) =>
  page.evaluate(() => {
    const register = (
      globalThis as typeof globalThis & {
        registerComboboxTranslations: (locale: string, messages: Translations) => void;
      }
    ).registerComboboxTranslations;
    register("fr", {
      autocomplete: { loading: "Chargement", noData: "Aucun résultat", results: (count) => `${count} résultats` },
      combobox: { clear: "Effacer la saisie" },
    });
  }),
);
Then("the combobox clear label is {string}", async ({ page }, label: string) =>
  expect(page.locator('m3e-combobox m3e-icon-button[slot="suffix"]')).toHaveAttribute("aria-label", label),
);
Then(
  "the nested autocomplete empty message is {string} in language {string}",
  async ({ page }, message: string, lang: string) => {
    const combobox = page.locator("m3e-combobox");
    await expect(combobox.locator("m3e-autocomplete")).toHaveJSProperty("noDataLabel", message);
    await expect(combobox.locator('slot[name="no-data"] span')).toHaveAttribute("lang", lang);
  },
);
When("the combobox input contains an unmatched value", async ({ page }) =>
  page.locator("m3e-combobox input").fill("unmatched"),
);
Then("the combobox suggestion panel shows {string}", async ({ page }, message: string) =>
  expect(page.locator('m3e-option-panel [slot="no-data"]')).toContainText(message),
);
When("the French combobox autocomplete messages are replaced", async ({ page }) =>
  page.evaluate(() => {
    const register = (
      globalThis as typeof globalThis & {
        registerComboboxTranslations: (locale: string, messages: Translations) => void;
      }
    ).registerComboboxTranslations;
    register("fr", {
      autocomplete: { loading: "Patientez", noData: "Aucune correspondance", results: (count) => `${count} résultats` },
    });
  }),
);
When("the combobox results label is overridden", async ({ page }) =>
  page.locator("m3e-combobox").evaluate((element: M3eComboboxElement) => {
    element.resultsLabel = (count) => `Custom ${count}`;
  }),
);
Then(
  "the nested autocomplete results label formats {int} as {string}",
  async ({ page }, count: number, message: string) =>
    expect
      .poll(() =>
        page.locator("m3e-combobox m3e-autocomplete").evaluate((element: M3eAutocompleteElement, value) => {
          const label = element.resultsLabel;
          return typeof label === "function" ? label(value) : label;
        }, count),
      )
      .toBe(message),
);

Given("a combobox inside a {string}", ({ combobox }, container: string) => {
  const field = `<m3e-combobox label="Fruit" style="--md-sys-density-scale: -3; --m3e-option-panel-gap: 7px">${options}</m3e-combobox>`;
  combobox.markup = container === "dialog" ? `<dialog>${field}</dialog>` : `<div popover>${field}</div>`;
});
When("the combobox container opens", async ({ page }) => {
  await page.locator("dialog, [popover]").evaluate((container) => {
    if (container instanceof HTMLDialogElement) container.showModal();
    else if (container instanceof HTMLElement) container.showPopover();
    else throw new Error("Combobox container is not an HTML element.");
  });
});
Then("its suggestion panel remains accessible and usable inside the combobox", async ({ combobox }) => {
  await combobox.input.click();
  await combobox.input.press("ArrowDown");
  const panel = combobox.field.locator("m3e-option-panel");
  await expect(panel).toBeVisible();
  await expect
    .poll(() =>
      combobox.input.evaluate((input) => {
        const field = input.getRootNode() as ShadowRoot;
        const panel = field.querySelector("m3e-option-panel");
        const controls = Reflect.get(input, "ariaControlsElements");
        const active = Reflect.get(input, "ariaActiveDescendantElement");
        return {
          open: panel?.matches(":popover-open"),
          controls: Array.isArray(controls) && controls[0] === panel,
          active: active instanceof Element && panel?.contains(active),
          density: panel && getComputedStyle(panel).getPropertyValue("--md-sys-density-scale").trim(),
          gap: panel && getComputedStyle(panel).getPropertyValue("--m3e-option-panel-gap").trim(),
        };
      }),
    )
    .toEqual({ open: true, controls: true, active: true, density: "-3", gap: "7px" });

  await combobox.field.evaluate((field: M3eComboboxElement) => (field.placeholder = "Choose"));
  await expect(panel).toBeVisible();
  await combobox.field.evaluate((field) => {
    const option = document.createElement("m3e-option");
    option.value = "plum";
    option.textContent = "Plum";
    field.append(option);
  });
  await expect(panel.getByRole("option", { name: "Plum" })).toBeVisible();
  await panel.getByRole("option", { name: "Pear" }).click();
  await expect.poll(() => combobox.value()).toBe("pear");
  await expect(panel).toHaveCount(0);
  await expect(combobox.input).not.toHaveAttribute("aria-controls");
});

Given("a combobox with a selected option in a form", ({ combobox }) => {
  combobox.markup = `<form><m3e-combobox name="fruit" label="Fruit">
    <m3e-option value="apple" selected>Apple</m3e-option><m3e-option value="pear">Pear</m3e-option>
    </m3e-combobox></form>`;
});
When("the combobox renders", async ({ combobox }) => combobox.render());
Then("selection initializes and form reset restores the default", async ({ combobox, page }) => {
  await expect.poll(() => combobox.value()).toBe("apple");
  expect(await page.evaluate(() => new FormData(document.querySelector("form")!).get("fruit"))).toBe("apple");
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => (field.value = "pear"));
  await expect(combobox.input).toHaveValue("Pear");
  await page.evaluate(() => document.querySelector("form")!.reset());
  await expect.poll(() => combobox.value()).toBe("apple");
  await expect(combobox.input).toHaveValue("Apple");
});

Given("a combobox with an initial option value", ({ combobox }) => {
  combobox.markup = `<form><m3e-combobox label="Fruit" name="fruit" value="apple">${options}</m3e-combobox></form>`;
});
Then("selection uses option values and labels", async ({ combobox, page }) => {
  await expect(combobox.input).toHaveValue("Apple");
  await combobox.input.fill("pear");
  await expect(combobox.input).toHaveAttribute("aria-expanded", "true");
  await combobox.input.press("ArrowDown");
  await combobox.input.press("Enter");
  await expect.poll(() => combobox.value()).toBe("pear");
  await expect(combobox.input).toHaveValue("Pear");
  expect(await page.evaluate(() => new FormData(document.querySelector("form")!).get("fruit"))).toBe("pear");
});
Then("free entry updates the form while typing and commits once", async ({ combobox, page }) => {
  await combobox.field.evaluate((field) => {
    const events: string[] = [];
    Object.assign(window, { comboboxEvents: events });
    field.addEventListener("change", () => events.push("change"));
  });
  await combobox.input.fill("Custom fruit");
  expect(await combobox.value()).toBe("Custom fruit");
  expect(await page.evaluate(() => new FormData(document.querySelector("form")!).get("fruit"))).toBe("Custom fruit");
  await combobox.input.blur();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, "comboboxEvents"))).toEqual(["change"]);
  await combobox.input.fill("");
  await combobox.input.blur();
  await expect.poll(() => combobox.value()).toBeNull();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, "comboboxEvents"))).toEqual(["change", "change"]);
});
Then("canceling beforeinput preserves the input and value", async ({ combobox }) => {
  await expect(combobox.input).toHaveValue("Apple");
  await combobox.field.evaluate((field) => field.addEventListener("beforeinput", (e) => e.preventDefault()));
  await combobox.input.pressSequentially("x");
  await expect(combobox.input).toHaveValue("Apple");
  expect(await combobox.value()).toBe("apple");
});

Given("a combobox requiring an option", ({ combobox }) => {
  combobox.markup = `<form><m3e-combobox label="Fruit" name="fruit" require-selection required>${options}</m3e-combobox></form>`;
});
Then("programmatic values preserve required feedback timing", async ({ combobox }) => {
  const error = combobox.field.locator("m3e-form-field .error");
  await expect(error).toBeHidden();

  await combobox.field.evaluate(async (field: M3eComboboxElement) => {
    field.value = "pear";
    await field.updateComplete;
    field.value = null;
    await field.updateComplete;
  });
  await expect(error).toBeHidden();

  const valid = await combobox.input.evaluate((input: HTMLInputElement) => input.checkValidity());
  expect(valid).toBe(false);
  await expect(error).toBeVisible();
});
Then("unmatched text is discarded and selecting an option satisfies required", async ({ combobox, page }) => {
  expect(await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => field.checkValidity())).toBe(
    false,
  );
  await combobox.input.fill("Unknown");
  await combobox.input.blur();
  await expect(combobox.input).toHaveValue("");
  expect(await combobox.value()).toBeNull();
  await combobox.input.fill("pear");
  await expect(combobox.input).toHaveAttribute("aria-expanded", "true");
  await combobox.input.press("ArrowDown");
  await combobox.input.press("Enter");
  await expect.poll(() => combobox.value()).toBe("pear");
  expect(await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => field.checkValidity())).toBe(
    true,
  );
  expect(await page.evaluate(() => new FormData(document.querySelector("form")!).get("fruit"))).toBe("pear");
});

Given("a multiple combobox with an initial value", ({ combobox }) => {
  combobox.markup = `<form><m3e-combobox label="Tags" name="tags" multi value="apple">${options}</m3e-combobox></form>`;
});
Then("option selection and free entry create distinct chips and reset correctly", async ({ combobox, page }) => {
  await expect(combobox.field.locator("m3e-input-chip")).toHaveCount(1);
  await expect(combobox.field.locator("m3e-input-chip")).toContainText("Apple");
  await combobox.input.fill("pear");
  await expect(combobox.input).toHaveAttribute("aria-expanded", "true");
  await combobox.input.press("ArrowDown");
  await combobox.input.press("Enter");
  await expect.poll(() => combobox.value()).toEqual(["apple", "pear"]);
  await combobox.input.fill("Custom");
  await combobox.input.blur();
  await expect.poll(() => combobox.value()).toEqual(["apple", "pear", "Custom"]);
  expect(await page.evaluate(() => new FormData(document.querySelector("form")!).getAll("tags"))).toEqual([
    "apple",
    "pear",
    "Custom",
  ]);
  await combobox.input.fill("Custom");
  await combobox.input.blur();
  await expect(combobox.field.locator("m3e-input-chip")).toHaveCount(3);
  await combobox.field.locator("m3e-input-chip").first().getByRole("button").click();
  await expect.poll(() => combobox.value()).toEqual(["pear", "Custom"]);
  await page.evaluate(() => document.querySelector("form")!.reset());
  await expect.poll(() => combobox.value()).toEqual(["apple"]);
  await expect(combobox.field.locator("m3e-input-chip")).toHaveCount(1);
});
Given("a multiple combobox with icon options and an initial value", ({ combobox }) => {
  combobox.markup = `<m3e-combobox label="Fruit" multi value="apple">
    <m3e-option value="apple"><m3e-icon slot="icon" name="home"></m3e-icon>Apple</m3e-option>
    <m3e-option value="pear"><m3e-icon slot="icon" name="work"></m3e-icon>Pear</m3e-option>
  </m3e-combobox>`;
});
Then("initial and selected chips display their option icons", async ({ combobox }) => {
  const chips = combobox.field.locator("m3e-input-chip");
  await expect(chips.nth(0).locator('[slot="icon"][name="home"]')).toBeVisible();
  await expect(chips.nth(0).getByRole("gridcell", { name: "Apple", exact: true })).toBeVisible();
  await combobox.input.fill("pear");
  await combobox.input.press("ArrowDown");
  await combobox.input.press("Enter");
  await expect.poll(() => combobox.value()).toEqual(["apple", "pear"]);
  await expect(chips.nth(1).locator('[slot="icon"][name="work"]')).toBeVisible();
  await expect(combobox.field.locator('m3e-option[value="pear"] > [slot="icon"]').first()).toHaveCount(1);
});
Then("icon changes update the corresponding chip", async ({ combobox }) => {
  await combobox.field
    .locator('m3e-option[value="apple"] > [slot="icon"]')
    .first()
    .evaluate((icon) => {
      icon.setAttribute("name", "place");
    });
  await expect(combobox.field.locator('m3e-input-chip [slot="icon"][name="place"]')).toBeVisible();
  await combobox.field
    .locator('m3e-option[value="apple"] > [slot="icon"]')
    .first()
    .evaluate((icon) => icon.remove());
  await expect(combobox.field.locator("m3e-input-chip").first().locator('[slot="icon"]')).toHaveCount(0);
  await expect(combobox.field.locator('m3e-input-chip [slot="icon"][name="work"]')).toBeVisible();
});
Then("a free-text chip has no option icon", async ({ combobox }) => {
  await combobox.input.fill("Custom");
  await combobox.input.blur();
  const chip = combobox.field.locator("m3e-input-chip").filter({ hasText: "Custom" });
  await expect(chip).toBeVisible();
  await expect(chip.locator('[slot="icon"]')).toHaveCount(0);
});

Given("a multiple combobox requiring options", ({ combobox }) => {
  combobox.markup = `<m3e-combobox label="Tags" multi require-selection required>${options}</m3e-combobox>`;
});
Then("unmatched text creates no chip but a selected option does", async ({ combobox }) => {
  await combobox.input.fill("Unknown");
  await combobox.input.blur();
  await expect(combobox.field.locator("m3e-input-chip")).toHaveCount(0);
  await expect(combobox.input).toHaveValue("");
  await combobox.input.fill("pear");
  await expect(combobox.input).toHaveAttribute("aria-expanded", "true");
  await combobox.input.press("ArrowDown");
  await combobox.input.press("Enter");
  await expect.poll(() => combobox.value()).toEqual(["pear"]);
  expect(await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => field.checkValidity())).toBe(
    true,
  );
});
Then("rapid value changes and mode switches preserve the latest values", async ({ combobox }) => {
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => {
    field.value = ["pear", "apple"];
    field.value = ["apple", "pear", "Custom"];
    field.value = ["pear", "apple"];
  });
  await expect(combobox.field.locator("m3e-input-chip")).toHaveText(["Pear", "Apple"]);
  const values = await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => {
    const copy = field.value as string[];
    copy.push("external");
    return field.value;
  });
  expect(values).toEqual(["pear", "apple"]);
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => {
    field.multi = false;
  });
  await expect(combobox.input).toHaveValue("Pear");
  expect(await combobox.value()).toBe("pear");
});

Given("a combobox awaiting grouped options", ({ combobox }) => {
  combobox.markup = `<m3e-combobox label="Fruit" value="pear"></m3e-combobox>`;
});
Then("lazy grouped options resolve the initial value", async ({ combobox }) => {
  await combobox.field.evaluate((field) => {
    const group = document.createElement("m3e-optgroup");
    group.innerHTML = `<span slot="label">Fruit</span><m3e-option value="pear">Pear</m3e-option>`;
    field.append(group);
  });
  await expect(combobox.input).toHaveValue("Pear");
  await combobox.field.locator("m3e-option").evaluate((option) => (option.textContent = "Updated pear"));
  await expect(combobox.input).toHaveValue("Updated pear");
});
Then("disabled and readonly modes block editing without losing values", async ({ combobox, page }) => {
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => (field.readOnly = true));
  await expect(combobox.field.locator("m3e-input-chip").getByRole("button")).toHaveCount(0);
  await combobox.input.focus();
  await combobox.input.press("ArrowDown");
  await expect(page.locator("m3e-option-panel")).toHaveCount(0);
  expect(await combobox.value()).toEqual(["apple"]);
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => {
    field.readOnly = false;
    field.disabled = true;
  });
  await expect(combobox.input).toBeDisabled();
  expect(await combobox.value()).toEqual(["apple"]);
});
Then("labels and custom validation remain synchronized with the editor", async ({ combobox }) => {
  await expect(combobox.input).toHaveAccessibleName("Fruit");
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => {
    field.value = "pear";
    field.setCustomValidity("Unavailable");
  });
  expect(await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => field.validationMessage)).toBe(
    "Unavailable",
  );
  expect(await combobox.input.evaluate((input: HTMLInputElement) => input.validationMessage)).toBe("Unavailable");
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => field.setCustomValidity(""));
  expect(await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => field.checkValidity())).toBe(
    true,
  );
});

Given(
  "a {string} combobox with an explicit error and error text {string}",
  ({ combobox }, mode: string, message: string) => {
    combobox.markup = `<m3e-combobox label="Fruit" value="apple" ${mode === "multi" ? "multi" : ""}
    error error-text="${message}">${options}</m3e-combobox>`;
  },
);
Then("the combobox presents the explicit error {string}", async ({ combobox }, message: string) => {
  await expect
    .poll(() => combobox.field.locator("m3e-form-field").evaluate((field) => field.matches(":state(--invalid)")))
    .toBe(true);
  await expect(combobox.field.locator("m3e-form-field").locator(".error")).toBeVisible();
  await expect(combobox.field.locator("m3e-form-field").locator(".error")).toContainText(message);
  await expect
    .poll(() => combobox.field.evaluate((field: M3eComboboxElement) => field.validity.customError))
    .toBe(true);
});
When("the application clears the combobox explicit error", async ({ combobox }) =>
  combobox.field.evaluate((field: M3eComboboxElement) => {
    field.error = false;
  }),
);
Then("the combobox clears the explicit error presentation", async ({ combobox }) => {
  await expect
    .poll(() => combobox.field.locator("m3e-form-field").evaluate((field) => field.matches(":state(--invalid)")))
    .toBe(false);
  await expect.poll(() => combobox.field.evaluate((field: M3eComboboxElement) => field.validity.valid)).toBe(true);
});
When("the application enables the combobox explicit error", async ({ combobox }) =>
  combobox.field.evaluate((field: M3eComboboxElement) => {
    field.error = true;
  }),
);

Given("a read-only {string} combobox with a forced error", ({ combobox }, mode: string) => {
  if (mode !== "single" && mode !== "multi") throw new Error(`Unknown combobox mode: ${mode}`);
  combobox.markup = `<form><m3e-combobox label="Fruit" readonly error error-text="Unavailable"
    ${mode === "multi" ? "multi" : ""}>${options}</m3e-combobox></form>`;
});
Then("the read-only {string} combobox presents and clears its forced error", async ({ combobox }, mode: string) => {
  if (mode !== "single" && mode !== "multi") throw new Error(`Unknown combobox mode: ${mode}`);
  const control = combobox.field.locator(mode === "multi" ? "m3e-input-chip-set" : "input");
  await assertReadOnlyForcedError(combobox.field, control);
});

Then("Enter commits a chip while single entry supports implicit submission", async ({ combobox, page }) => {
  await page.evaluate(() => {
    const form = document.querySelector("form")!;
    const submissions: unknown[] = [];
    Object.assign(window, { comboboxSubmissions: submissions });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submissions.push(new FormData(form).getAll("tags"));
    });
    const button = document.createElement("button");
    button.textContent = "Submit";
    form.append(button);
  });
  await combobox.input.fill("Custom");
  await combobox.input.press("Enter");
  await expect.poll(() => combobox.value()).toEqual(["apple", "Custom"]);
  expect(await page.evaluate(() => Reflect.get(window, "comboboxSubmissions"))).toEqual([]);
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => (field.multi = false));
  await combobox.input.fill("Single");
  await combobox.input.press("Enter");
  await expect.poll(() => page.evaluate(() => Reflect.get(window, "comboboxSubmissions"))).toEqual([["Single"]]);
});

Then("clearing selection publishes one editing event sequence", async ({ combobox, page }) => {
  await combobox.field.evaluate((field) => {
    const events: string[] = [];
    Object.assign(window, { comboboxEvents: events });
    for (const type of ["input", "change"]) field.addEventListener(type, () => events.push(type));
  });
  await combobox.input.fill("");
  await combobox.input.blur();
  await expect.poll(() => combobox.value()).toBeNull();
  expect(await page.evaluate(() => Reflect.get(window, "comboboxEvents"))).toEqual(["input", "change"]);
});
Then("making an open combobox readonly dismisses its menu", async ({ combobox, page }) => {
  await combobox.input.focus();
  await expect(combobox.input).toHaveAttribute("aria-expanded", "true");
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => (field.readOnly = true));
  await expect(page.locator("m3e-option-panel")).toHaveCount(0);
  expect(await combobox.value()).toBe("apple");
});
Then("a slotted label names the editor and chip grid", async ({ combobox }) => {
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => {
    field.label = "";
    const label = document.createElement("span");
    label.slot = "label";
    label.textContent = "Topics";
    field.append(label);
  });
  await expect(combobox.input).toHaveAccessibleName("Topics");
  await expect(combobox.field.locator("m3e-input-chip-set")).toHaveAccessibleName("Topics");
  await combobox.field.locator('> [slot="label"]').evaluate((label) => (label.textContent = "Updated topics"));
  await expect(combobox.input).toHaveAccessibleName("Updated topics");
  await expect(combobox.field.locator("m3e-input-chip-set")).toHaveAccessibleName("Updated topics");
});
Then("readonly chip fields do not report required errors", async ({ combobox }) => {
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => (field.readOnly = true));
  await expect(combobox.field.locator("m3e-input-chip-set")).toHaveAttribute("readonly", "");
  const validity = await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => ({
    host: field.checkValidity(),
    child: field.shadowRoot!.querySelector("m3e-input-chip-set")!.checkValidity(),
  }));
  expect(validity).toEqual({ host: true, child: true });
});

Then("chip field styles work across the combobox shadow boundary", async ({ combobox, page }) => {
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => {
    field.appearance = "baseline";
    field.placeholder = "New tag";
    const reference = document.createElement("m3e-form-field");
    reference.appearance = "baseline";
    reference.id = "reference-field";
    reference.innerHTML = `<label slot="label" for="reference-input">Reference</label>
      <m3e-input-chip-set><m3e-input-chip>Apple</m3e-input-chip>
      <input id="reference-input" slot="input" placeholder="New tag"></m3e-input-chip-set>`;
    document.body.append(reference);
  });
  await expect(combobox.field.locator("m3e-input-chip-set")).toHaveCSS("margin-block-start", "14px");
  await expect(page.locator("#reference-field m3e-input-chip-set")).toHaveCSS("margin-block-start", "14px");
  expect(await combobox.input.evaluate((input) => getComputedStyle(input, "::placeholder").opacity)).toBe("0");
  await combobox.input.focus();
  await expect
    .poll(() => combobox.input.evaluate((input) => getComputedStyle(input, "::placeholder").opacity))
    .toBe("1");
  await combobox.field.evaluate((field) => field.style.setProperty("--md-sys-density-scale", "-3"));
  await page.locator("#reference-field").evaluate((field) => field.style.setProperty("--md-sys-density-scale", "-3"));
  await expect(combobox.field.locator("m3e-input-chip-set")).toHaveCSS("margin-block-start", "11px");
  await expect(page.locator("#reference-field m3e-input-chip-set")).toHaveCSS("margin-block-start", "11px");
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => (field.variant = "filled"));
  await expect(combobox.field.locator("m3e-input-chip-set")).toHaveCSS("margin-block-start", "0px");
});

Given("a {string} combobox with text and content adornments", ({ combobox }, mode: string) => {
  const multi = mode === "chips" ? "multi" : "";
  combobox.markup = `
    <m3e-combobox label="Serving" float-label="always" prefix-text="Per" suffix-text="/ day" ${multi}>
      <span slot="prefix">P</span>
      <span slot="suffix">S</span>
    </m3e-combobox>`;
});
Then("text and content adornments are displayed in their respective slots", async ({ combobox }) => {
  const formField = combobox.field.locator("m3e-form-field");
  const fontSize = await combobox.input.evaluate((input) => getComputedStyle(input).fontSize);

  for (const [slot, text] of [
    ["prefix-text", "Per"],
    ["suffix-text", "/ day"],
  ]) {
    const adornment = formField.locator(`span[slot="${slot}"]`);
    await expect(adornment).toHaveText(text);
    await expect(adornment).toBeVisible();
    await expect(adornment).toHaveCSS("font-size", fontSize);
    await expect(formField.locator(`.${slot}`)).toHaveCSS("opacity", "1");
  }

  await expect(combobox.field.locator('> [slot="prefix"]')).toBeVisible();
  await expect(combobox.field.locator('> [slot="suffix"]')).toBeVisible();
});

Given("a combobox with many chips and text adornments", ({ combobox }) => {
  const values = ["design", "motion", "accessibility", "typography", "color", "layout", "icons", "interaction"];
  const options = values.map((value) => `<m3e-option value="${value}">${value}</m3e-option>`).join("");

  combobox.markup = `
    <m3e-combobox label="Tags" multi clearable prefix-text="Tags:" suffix-text="selected"
      value="${values.join(",")}">
      ${options}
    </m3e-combobox>
    <button type="button">Outside</button>`;
});
Then("chips wrap without overlapping the adornments and remain editable with overflow", async ({ combobox, page }) => {
  const chips = combobox.field.locator("m3e-input-chip");
  await expect(chips).toHaveCount(8);
  await combobox.input.focus();

  const prefix = await combobox.field.locator(".prefix-text").boundingBox();
  const suffix = await combobox.field.locator(".suffix-text").boundingBox();
  if (!prefix || !suffix) throw new Error("Text adornments must be visible.");

  const rows = new Set<number>();
  for (const chip of await chips.all()) {
    const box = await chip.boundingBox();
    if (!box) throw new Error("Each chip must be visible.");

    // Allow one pixel for fractional layout rounding at the adornment boundaries.
    expect(box.x).toBeGreaterThanOrEqual(prefix.x + prefix.width - 1);
    expect(box.x + box.width).toBeLessThanOrEqual(suffix.x + 1);
    rows.add(box.y);
  }
  expect(rows.size).toBeGreaterThan(1);

  await combobox.input.fill("Extra");
  await combobox.input.press("Enter");
  await expect(chips).toHaveCount(9);

  await chips.first().getByRole("button").click();
  await expect(chips).toHaveCount(8);

  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => (field.maxChips = 3));
  await page.getByRole("button", { name: "Outside" }).focus();
  await expect(combobox.field.locator("m3e-input-chip:visible")).toHaveCount(3);
  await expect(combobox.field.locator(".overflow")).toHaveText("+5");

  await combobox.input.focus();
  await expect(combobox.field.locator("m3e-input-chip:visible")).toHaveCount(8);
});

Given(
  "a wrapped {string} combobox with adornments in {word} at density {int}",
  ({ combobox }, variant: string, direction: string, density: number) => {
    combobox.markup = `<m3e-combobox label="Tags" variant="${variant}" dir="${direction}" multi clearable
        prefix-text="Tags:" suffix-text="selected" value="design,motion,accessibility,typography"
        style="--m3e-form-field-width:360px;--md-sys-density-scale:${density};transform:scale(1.25);transform-origin:top left">
      <m3e-icon-button slot="prefix" aria-label="Prefix action">P</m3e-icon-button>
      <m3e-icon-button slot="suffix" aria-label="Suffix action">S</m3e-icon-button>
      <m3e-option value="design">Design</m3e-option>
      <m3e-option value="motion">Motion</m3e-option>
      <m3e-option value="accessibility">Accessibility</m3e-option>
      <m3e-option value="typography">Typography</m3e-option>
    </m3e-combobox><button type="button">Outside</button>`;
  },
);
Then("the combobox chips occupy multiple rows", async ({ combobox }) => {
  const chips = combobox.field.locator("m3e-input-chip:visible");
  await expect(chips).toHaveCount(4);
  await expect
    .poll(async () => {
      const first = await chips.first().boundingBox();
      const last = await chips.last().boundingBox();
      return first && last ? last.y > first.y : false;
    })
    .toBe(true);
});
Then("the combobox adornments align with the first chip row", async ({ combobox }) => {
  const chips = combobox.field.locator("m3e-input-chip:visible");
  await expect(chips.first()).toBeVisible();
  await expect(combobox.field.getByRole("button", { name: "Clear" })).toBeVisible();

  await expect
    .poll(async () => {
      const chip = await chips.first().boundingBox();
      const adornments = await Promise.all(
        [".prefix", ".prefix-text", ".suffix-text", ".suffix"].map((selector) =>
          combobox.field.locator(`m3e-form-field ${selector}`).boundingBox(),
        ),
      );
      if (!chip || adornments.some((box) => !box)) return false;

      const center = chip.y + chip.height / 2;
      return adornments.every((box) => box && Math.abs(box.y + box.height / 2 - center) < 1.5);
    })
    .toBe(true);
});
When("the application changes the combobox density and chip height", async ({ combobox }) => {
  await combobox.field.evaluate((field) => {
    field.style.setProperty("--md-sys-density-scale", "-1");
    field.style.setProperty("--m3e-chip-container-height", "40px");
    field.style.setProperty("--m3e-form-field-width", "320px");
  });
});
When("the application limits the combobox to one visible chip", async ({ combobox, page }) => {
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => (field.maxChips = 1));
  await page.getByRole("button", { name: "Outside" }).focus();
  await expect(combobox.field.locator("m3e-input-chip:visible")).toHaveCount(1);
});
When("the application hides the combobox chips", async ({ combobox }) => {
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => (field.maxChips = 0));
  await expect(combobox.field.locator("m3e-input-chip:visible")).toHaveCount(0);
});
Then("the combobox adornments align with the chip overflow", async ({ combobox }) => {
  const overflow = combobox.field.locator("m3e-input-chip-set .overflow");
  await expect(overflow).toHaveText("+4");

  await expect
    .poll(async () => {
      const row = await overflow.boundingBox();
      const adornments = await Promise.all(
        [".prefix", ".prefix-text", ".suffix-text", ".suffix"].map((selector) =>
          combobox.field.locator(`m3e-form-field ${selector}`).boundingBox(),
        ),
      );
      if (!row || adornments.some((box) => !box)) return false;

      const center = row.y + row.height / 2;
      return adornments.every((box) => box && Math.abs(box.y + box.height / 2 - center) < 1.5);
    })
    .toBe(true);
});
When("the user clears the combobox", async ({ combobox }) =>
  combobox.field.getByRole("button", { name: "Clear" }).click(),
);
Then("the combobox adornments align with the empty editor", async ({ combobox }) => {
  await expect(combobox.field.locator("m3e-input-chip")).toHaveCount(0);
  await expect
    .poll(async () => {
      const input = await combobox.input.boundingBox();
      const adornments = await Promise.all(
        [".prefix", ".prefix-text", ".suffix-text", ".suffix"].map((selector) =>
          combobox.field.locator(`m3e-form-field ${selector}`).boundingBox(),
        ),
      );
      if (!input || adornments.some((box) => !box)) return false;

      const center = input.y + input.height / 2;
      return adornments.every((box) => box && Math.abs(box.y + box.height / 2 - center) < 1.5);
    })
    .toBe(true);
});
When("the application changes the combobox to single mode", async ({ combobox }) =>
  combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => (field.multi = false)),
);
Then("the combobox restores its single-mode adornment layout", async ({ combobox }) => {
  await expect(combobox.field.locator("m3e-input-chip-set")).toHaveCount(0);
  for (const selector of [".prefix", ".prefix-text", ".suffix-text", ".suffix"]) {
    await expect(combobox.field.locator(`m3e-form-field ${selector}`)).toHaveCSS("transform", "none");
  }
});

Given("a combobox with custom feedback", ({ combobox }) => {
  combobox.markup = `<m3e-combobox label="Fruit" no-data-label="No fruit" loading-label="Finding fruit">
    <m3e-option>Apple</m3e-option>
    <span slot="no-data">Try another fruit</span>
    <span slot="loading">Searching for fruit</span>
  </m3e-combobox>`;
});
Then("custom empty and loading content follows updates and falls back to labels", async ({ combobox, page }) => {
  const panel = page.locator("m3e-option-panel");

  await combobox.input.fill("zzz");
  await expect(panel.getByText("Try another fruit", { exact: true })).toBeVisible();

  await combobox.field.locator('> [slot="no-data"]').evaluate((node) => (node.textContent = "No matching fruit"));
  await expect(panel.getByText("No matching fruit", { exact: true })).toBeVisible();

  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => (field.loading = true));
  await expect(panel.getByText("Searching for fruit", { exact: true })).toBeVisible();

  await combobox.field.locator('> [slot="loading"]').evaluate((node) => (node.textContent = "Please wait"));
  await expect(panel.getByText("Please wait", { exact: true })).toBeVisible();

  await combobox.field.locator('> [slot="loading"]').evaluate((node) => node.remove());
  await expect(panel.getByText("Finding fruit", { exact: true })).toBeVisible();

  await combobox.field.locator('> [slot="no-data"]').evaluate((node) => node.remove());
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => (field.loading = false));
  await expect(panel.getByText("No fruit", { exact: true })).toBeVisible();
});

Given("a clearable {string} combobox in a form", ({ combobox }, mode: string) => {
  const attributes = mode === "chips" ? "multi" : "";
  combobox.markup = `<form><m3e-combobox label="Fruit" name="fruit" value="apple" required clearable clear-label="Clear fruit"
    ${attributes}>${options}</m3e-combobox></form>`;
});
Then("the clear button clears values and preserves the reset default", async ({ combobox, page }) => {
  await combobox.field.evaluate((field) => {
    const events: unknown[] = [];
    Object.assign(window, { comboboxEvents: events });
    for (const type of ["input", "change", "clear"]) {
      field.addEventListener(type, () =>
        events.push([type, new FormData(document.querySelector("form")!).getAll("fruit")]),
      );
    }
  });
  await combobox.field.getByRole("button", { name: "Clear fruit", exact: true }).click();
  expect(await combobox.value()).toBeNull();
  expect(
    await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => field.validity.valueMissing),
  ).toBe(true);
  await expect(combobox.field.getByRole("button", { name: "Clear fruit", exact: true })).toHaveCount(0);
  await expect(combobox.field.locator("m3e-input-chip")).toHaveCount(0);
  await expect(page.locator("m3e-option-panel")).toHaveCount(0);
  const input = combobox.field.locator("input");
  await expect(input).toHaveValue("");
  await expect(input).toBeFocused();
  expect(await page.evaluate(() => Reflect.get(window, "comboboxEvents"))).toEqual([
    ["input", []],
    ["change", []],
    ["clear", []],
  ]);
  await page.evaluate(() => document.querySelector("form")!.reset());
  await expect
    .poll(() => combobox.value())
    .toEqual(
      await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) =>
        field.multi ? ["apple"] : "apple",
      ),
    );
});
Then(
  "clearing pending text in {string} mode emits input and clear without committing",
  async ({ combobox, page }, mode: string) => {
    await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"], mode) => {
      field.clearable = true;
      field.multi = mode === "chips";
    }, mode);
    await combobox.input.fill("Unknown");
    await combobox.field.evaluate((field) => {
      const events: string[] = [];
      Object.assign(window, { clearEvents: events });
      for (const type of ["input", "change", "clear"]) field.addEventListener(type, () => events.push(type));
    });
    await combobox.field.getByRole("button", { name: "Clear", exact: true }).click();
    await expect(combobox.input).toHaveValue("");
    expect(await combobox.value()).toBeNull();
    expect(await page.evaluate(() => Reflect.get(window, "clearEvents"))).toEqual(["input", "clear"]);
  },
);
Then("clear supports custom icons and respects disabled readonly and empty fields", async ({ combobox, page }) => {
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => {
    field.clearable = true;
    const icon = document.createElement("span");
    icon.slot = "clear-icon";
    icon.textContent = "X";
    field.append(icon);
    const events: string[] = [];
    Object.assign(window, { clearEvents: events });
    field.addEventListener("clear", () => events.push("clear"));
  });
  await expect(combobox.field.locator('[slot="clear-icon"]')).toBeVisible();
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => {
    field.disabled = true;
    field.clear();
  });
  expect(await combobox.value()).toEqual(["apple"]);
  await expect(combobox.field.getByRole("button", { name: "Clear", exact: true })).toHaveCount(0);
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => {
    field.disabled = false;
    field.readOnly = true;
    field.clear();
  });
  expect(await combobox.value()).toEqual(["apple"]);
  await expect(combobox.field.getByRole("button", { name: "Clear", exact: true })).toHaveCount(0);
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => {
    field.readOnly = false;
    field.clearable = false;
    field.setCustomValidity("External error");
    field.clear();
    field.clear();
  });
  expect(await combobox.value()).toBeNull();
  expect(await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => field.validationMessage)).toBe(
    "External error",
  );
  expect(await page.evaluate(() => Reflect.get(window, "clearEvents"))).toEqual(["clear"]);
});
Then("max chips collapses unfocused chips and expands them on focus", async ({ combobox, page }) => {
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => {
    field.maxChips = 1;
    field.value = ["apple", "pear", "Custom"];
  });
  const chips = combobox.field.locator("m3e-input-chip");
  await expect(chips).toHaveCount(3);
  await expect(chips.nth(0)).toBeVisible();
  await expect(chips.nth(1)).toBeHidden();
  await expect(chips.nth(2)).toBeHidden();
  await expect(combobox.field.locator("m3e-input-chip-set .overflow")).toHaveText("+2");
  expect(await page.evaluate(() => new FormData(document.querySelector("form")!).getAll("tags"))).toEqual([
    "apple",
    "pear",
    "Custom",
  ]);
  await combobox.input.focus();
  await expect(chips.nth(1)).toBeVisible();
  await expect(chips.nth(2)).toBeVisible();
  await expect(combobox.field.locator(".overflow")).toHaveCount(0);
  await combobox.input.blur();
  await expect(chips.nth(1)).toBeHidden();
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => (field.maxChips = 2));
  await expect(chips.nth(1)).toBeVisible();
  await expect(chips.nth(2)).toBeHidden();
  await expect(combobox.field.locator(".overflow")).toHaveText("+1");
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => (field.maxChips = 0));
  await expect(chips.nth(0)).toBeHidden();
  await expect(combobox.field.locator(".overflow")).toHaveText("+3");
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => (field.maxChips = null));
  await expect(chips.nth(1)).toBeVisible();
  await expect(chips.nth(2)).toBeVisible();
});

Given("a combobox with input settings", ({ combobox }) => {
  combobox.markup = `<form><m3e-combobox label="Code" name="code" inputmode="text" enterkeyhint="done"
    spellcheck="false" autocapitalize="characters" minlength="3" maxlength="4">${options}</m3e-combobox></form>`;
});
Then("input hints are forwarded with native enumerated semantics", async ({ combobox }) => {
  await expect(combobox.input).toHaveAttribute("inputmode", "text");
  await expect(combobox.input).toHaveAttribute("enterkeyhint", "done");
  await expect(combobox.input).toHaveAttribute("spellcheck", "false");
  await expect(combobox.input).toHaveAttribute("autocapitalize", "characters");
  await expect(combobox.input).toHaveAttribute("minlength", "3");
  await expect(combobox.input).toHaveAttribute("maxlength", "4");
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => {
    field.inputMode = "search";
    field.enterKeyHint = "next";
    field.spellcheck = true;
    field.autocapitalize = "words";
    field.multi = true;
  });
  await expect(combobox.input).toHaveAttribute("inputmode", "search");
  await expect(combobox.input).toHaveAttribute("enterkeyhint", "next");
  await expect(combobox.input).toHaveAttribute("spellcheck", "true");
  await expect(combobox.input).toHaveAttribute("autocapitalize", "words");
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => {
    field.removeAttribute("inputmode");
    field.removeAttribute("enterkeyhint");
    field.removeAttribute("spellcheck");
    field.removeAttribute("autocapitalize");
    field.maxLength = -1;
    field.minLength = -1;
  });
  for (const name of ["inputmode", "enterkeyhint", "spellcheck", "autocapitalize", "maxlength", "minlength"]) {
    await expect(combobox.input).not.toHaveAttribute(name);
  }
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => {
    field.multi = false;
    field.minLength = 3;
    field.maxLength = 4;
    field.value = "apple";
  });
  expect(await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => field.checkValidity())).toBe(
    true,
  );
  await expect(combobox.input).toHaveAttribute("maxlength", "4");
  await expect(combobox.input).toHaveValue("Apple");
});
Then(
  "native length constraints validate typed entry without restricting selected options",
  async ({ combobox, page }) => {
    await combobox.input.fill("ab");
    expect(
      await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => field.validity.tooShort),
    ).toBe(true);
    await combobox.input.blur();
    expect(
      await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => field.validity.tooShort),
    ).toBe(true);
    expect(await page.evaluate(() => document.querySelector("form")!.checkValidity())).toBe(false);
    await combobox.input.fill("");
    await combobox.input.pressSequentially("abcdef");
    await expect(combobox.input).toHaveValue("abcd");
    expect(await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => field.checkValidity())).toBe(
      true,
    );
    await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => (field.value = "apple"));
    await expect(combobox.input).toHaveValue("Apple");
    expect(await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => field.checkValidity())).toBe(
      true,
    );
  },
);
Then("short chip entries report validation instead of creating chips", async ({ combobox, page }) => {
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => {
    field.minLength = 3;
    field.maxLength = 6;
    const invalidEvents: string[] = [];
    Object.assign(window, { invalidEvents });
    field.addEventListener("invalid", () => invalidEvents.push("invalid"));
  });
  await combobox.input.fill("ab");
  await combobox.input.press("Enter");
  await expect(combobox.field.locator("m3e-input-chip")).toHaveCount(1);
  await expect(combobox.input).toHaveValue("ab");
  expect(await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => field.validity.tooShort)).toBe(
    true,
  );
  expect(await page.evaluate(() => Reflect.get(window, "invalidEvents"))).toContain("invalid");
  await combobox.input.fill("Valid");
  await combobox.input.press("Enter");
  await expect.poll(() => combobox.value()).toEqual(["apple", "Valid"]);
  expect(await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => field.checkValidity())).toBe(
    true,
  );
});

Given("a {string} combobox with grouped selected values", ({ combobox }, mode: string) => {
  const multi = mode === "chips";
  combobox.markup = `<form><m3e-combobox name="fruit" label="Fruit" required
    ${multi ? "multi" : ""} value="${multi ? "apple,pear" : "apple"}">
    <m3e-optgroup><span slot="label">Favorites</span><m3e-option value="apple">Apple</m3e-option></m3e-optgroup>
    <m3e-option value="pear">Pear</m3e-option></m3e-combobox></form>`;
});
Then("{string} reconciles established values without user events", async ({ combobox, page }, action: string) => {
  const multi = await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => field.multi);
  if (multi) await expect(combobox.field.locator("m3e-input-chip")).toHaveText(["Apple", "Pear"]);
  else await expect(combobox.input).toHaveValue("Apple");
  await combobox.field.evaluate((field, action) => {
    const events: string[] = [];
    Object.assign(window, { lifecycleEvents: events });
    for (const type of ["input", "change"]) field.addEventListener(type, () => events.push(type));
    const option = field.querySelector("m3e-option")!;
    if (action === "remove") option.closest("m3e-optgroup")!.remove();
    else option.disabled = true;
  }, action);
  await expect.poll(() => combobox.value()).toEqual(multi ? ["pear"] : null);
  expect(await page.evaluate(() => new FormData(document.querySelector("form")!).getAll("fruit"))).toEqual(
    multi ? ["pear"] : [],
  );
  expect(
    await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => field.validity.valueMissing),
  ).toBe(!multi);
  if (multi) await expect(combobox.field.locator("m3e-input-chip")).toHaveText(["Pear"]);
  else await expect(combobox.input).toHaveValue("");
  if (action === "disable") await expect(combobox.field.locator("m3e-option").first()).not.toHaveAttribute("selected");
  expect(await page.evaluate(() => Reflect.get(window, "lifecycleEvents"))).toEqual([]);
});

Given("a {string} combobox awaiting its selected option", ({ combobox }, mode: string) => {
  combobox.markup = `<form><m3e-combobox label="Fruit" name="fruit" require-selection
    ${mode === "chips" ? "multi" : ""} value="pear"></m3e-combobox></form>`;
});
Then("pending values survive disabled options and follow resolved option removal", async ({ combobox, page }) => {
  const multi = await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => field.multi);
  if (multi) await expect(combobox.field.locator("m3e-input-chip")).toHaveText(["pear"]);
  else await expect(combobox.input).toHaveValue("pear");
  await combobox.field.evaluate(async (field) => {
    const option = document.createElement("m3e-option");
    option.value = "pear";
    option.disabled = true;
    option.textContent = "Pear";
    field.append(option);
    await option.updateComplete;
  });
  if (multi) await expect(combobox.field.locator("m3e-input-chip")).toHaveText(["Pear"]);
  else await expect(combobox.input).toHaveValue("Pear");
  expect(await combobox.value()).toEqual(multi ? ["pear"] : "pear");
  expect(await page.evaluate(() => new FormData(document.querySelector("form")!).getAll("fruit"))).toEqual(["pear"]);
  await combobox.field.locator("m3e-option").evaluate((option: HTMLElementTagNameMap["m3e-option"]) => {
    option.disabled = false;
    option.textContent = "Resolved pear";
  });
  if (multi) await expect(combobox.field.locator("m3e-input-chip")).toHaveText(["Resolved pear"]);
  else await expect(combobox.input).toHaveValue("Resolved pear");
  await combobox.field.locator("m3e-option").evaluate((option) => option.remove());
  await expect.poll(() => combobox.value()).toBeNull();
  expect(await page.evaluate(() => new FormData(document.querySelector("form")!).getAll("fruit"))).toEqual([]);
});
Then("replacing a group and disabling one duplicate preserves available selections", async ({ combobox }) => {
  await expect(combobox.field.locator("m3e-input-chip")).toHaveText(["Apple", "Pear"]);
  await combobox.field.evaluate((field) => {
    const group = field.querySelector("m3e-optgroup")!;
    group.replaceWith(group.cloneNode(true));
    const option = field.querySelector<M3eOptionElement>("m3e-optgroup m3e-option")!;
    option.textContent = "Replacement apple";
    const duplicate = document.createElement("m3e-option");
    duplicate.value = "apple";
    duplicate.textContent = "Another apple";
    field.append(duplicate);
    option.disabled = true;
  });
  await expect(combobox.field.locator("m3e-input-chip")).toHaveText(["Replacement apple", "Pear"]);
  expect(await combobox.value()).toEqual(["apple", "pear"]);
  await combobox.field
    .locator("m3e-option")
    .last()
    .evaluate((option) => option.remove());
  await expect.poll(() => combobox.value()).toEqual(["pear"]);
  await expect(combobox.field.locator("m3e-input-chip")).toHaveText(["Pear"]);
});
Then("disabling an option preserves {string} editor text", async ({ combobox }, mode: string) => {
  await expect(combobox.input).toHaveValue("Apple");
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"], mode) => {
    field.requireSelection = mode === "required";
  }, mode);
  await combobox.input.fill("Draft");
  await combobox.field
    .locator("m3e-option")
    .first()
    .evaluate((option: HTMLElementTagNameMap["m3e-option"]) => (option.disabled = true));
  await expect.poll(() => combobox.value()).toEqual(mode === "required" ? null : "Draft");
  await expect(combobox.input).toHaveValue("Draft");
  await combobox.input.blur();
  await expect(combobox.input).toHaveValue(mode === "required" ? "" : "Draft");
});
Then("disabling a selected option retains pending values and free entry chips", async ({ combobox, page }) => {
  await combobox.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => (field.value = ["apple", "Pending"]));
  await expect(combobox.field.locator("m3e-input-chip")).toHaveText(["Apple", "Pending"]);
  await combobox.input.fill("Custom");
  await combobox.input.blur();
  await expect.poll(() => combobox.value()).toEqual(["apple", "Pending", "Custom"]);
  await combobox.field
    .locator("m3e-option")
    .first()
    .evaluate((option: HTMLElementTagNameMap["m3e-option"]) => (option.disabled = true));
  await expect.poll(() => combobox.value()).toEqual(["Pending", "Custom"]);
  await expect(combobox.field.locator("m3e-input-chip")).toHaveText(["Pending", "Custom"]);
  expect(await page.evaluate(() => new FormData(document.querySelector("form")!).getAll("tags"))).toEqual([
    "Pending",
    "Custom",
  ]);
});
