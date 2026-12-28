import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";
import type { M3eOptionElement } from "@m3e/web/option";
import type { M3eDropdownElement } from "@m3e/web/dropdown";
import type { Translations } from "@m3e/web/core/i18n";
import { expect, test as componentTest } from "../fixtures";
import { assertReadOnlyForcedError } from "../form-field/form-field.harness";
import {
  frenchValidationMessages,
  registerFrenchTranslations,
  validationTranslationsSetup,
} from "../validation-translations";
import { DropdownHarness } from "./dropdown.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ dropdown: DropdownHarness }>({
  dropdown: async ({ page, render }, use) => use(new DropdownHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("French dropdowns with required and explicit error states", async ({ render }) => {
  await render(
    `<div lang="fr"><m3e-dropdown id="required" required label="Fruit"></m3e-dropdown>
      <m3e-dropdown id="error" error label="Fruit"></m3e-dropdown></div>`,
    undefined,
    validationTranslationsSetup,
  );
});
Then("the required dropdown validation message is {string}", async ({ page }, message: string) =>
  expect(page.locator("m3e-dropdown#required")).toHaveJSProperty("validationMessage", message),
);
Then(
  "the dropdown error fallback is {string} in language {string}",
  async ({ page }, message: string, lang: string) => {
    const error = page.locator("m3e-dropdown#error").locator('span[slot="error"], slot[slot="error"] span');
    await expect(error).toHaveText(message);
    await expect(error).toHaveAttribute("lang", lang);
  },
);
When("French dropdown validation messages are registered", async ({ page }) =>
  registerFrenchTranslations(page, { validation: frenchValidationMessages }),
);

Given("a clearable dropdown using French translations", async ({ render }) => {
  await render(
    `<m3e-dropdown lang="fr-CA" label="Fruit" value="apple" clearable>
      <m3e-option value="apple">Apple</m3e-option></m3e-dropdown>`,
    undefined,
    "globalThis.registerDropdownTranslations = registerTranslations;",
  );
});
When("French dropdown and select messages are registered", async ({ page }) =>
  page.evaluate(() => {
    const register = (
      globalThis as typeof globalThis & {
        registerDropdownTranslations: (locale: string, messages: Translations) => void;
      }
    ).registerDropdownTranslations;
    register("fr", { dropdown: { clear: "Effacer la sélection" }, select: { noData: "Aucun choix" } });
  }),
);
Then("the dropdown clear label is {string}", async ({ page }, label: string) =>
  expect(page.locator('m3e-dropdown m3e-icon-button[slot="suffix"]')).toHaveAttribute("aria-label", label),
);
Then(
  "the nested select empty message is {string} in language {string}",
  async ({ page }, message: string, lang: string) => {
    const dropdown = page.locator("m3e-dropdown");
    await expect(dropdown.locator("m3e-select")).toHaveJSProperty("noDataLabel", message);
    await expect(dropdown.locator('slot[name="no-data"] span')).toHaveAttribute("lang", lang);
  },
);

Given("a dropdown inside a {string}", ({ dropdown }, container: string) => {
  dropdown.container = container;
  dropdown.attributes = `style="--md-sys-density-scale: -3; --m3e-option-panel-gap: 7px"`;
});
When("the dropdown container opens", async ({ page }) => {
  await page.locator("dialog, [popover]").evaluate((container) => {
    if (container instanceof HTMLDialogElement) container.showModal();
    else if (container instanceof HTMLElement) container.showPopover();
    else throw new Error("Dropdown container is not an HTML element.");
  });
});
Then("its listbox remains accessible and usable inside the dropdown", async ({ dropdown }) => {
  const select = dropdown.field.locator("m3e-select");
  await select.click();
  const panel = dropdown.field.locator("m3e-option-panel");
  await expect(panel).toBeVisible();
  await expect
    .poll(() =>
      select.evaluate((element) => {
        const root = element.getRootNode() as ShadowRoot;
        const panel = root.querySelector("m3e-option-panel");
        const controls = Reflect.get(element, "ariaControlsElements");
        const active = Reflect.get(element, "ariaActiveDescendantElement");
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

  await dropdown.field.evaluate((field: M3eDropdownElement) => (field.hintText = "Choose"));
  await expect(panel).toBeVisible();
  await dropdown.field.evaluate((field) => {
    const option = document.createElement("m3e-option");
    option.value = "plum";
    option.textContent = "Plum";
    field.append(option);
  });
  await expect(panel.getByRole("option", { name: "Plum" })).toBeVisible();
  await panel.getByRole("option", { name: "Banana" }).click();
  await expect.poll(() => dropdown.field.evaluate((field: M3eDropdownElement) => field.value)).toBe("banana");
  await expect(panel).toHaveCount(0);
  await expect(select).not.toHaveAttribute("aria-controls");
});

Given("a dropdown in a form", () => {});
When("the dropdown renders", async ({ dropdown }) => dropdown.render());
When("the user opens the dropdown", async ({ page }) => {
  await page.getByRole("combobox", { name: "Fruit" }).click();
  await expect(page.getByRole("listbox")).toBeVisible();
});
When("the user chooses {string} in the dropdown", async ({ page, dropdown }, label: string) => {
  await page.getByRole("option", { name: label, exact: true }).click();
  if (!(await dropdown.field.evaluate((field: M3eDropdownElement) => field.multi))) {
    await expect(page.getByRole("listbox")).toBeHidden();
  }
});
Then("the dropdown value is {string}", async ({ dropdown }, value: string) =>
  expect.poll(() => dropdown.field.evaluate((field: M3eDropdownElement) => field.value)).toEqual(value),
);
Then("the dropdown form contains {string}", async ({ page }, values: string) =>
  expect
    .poll(() => page.locator("form").evaluate((form) => new FormData(form as HTMLFormElement).getAll("fruit")))
    .toEqual(values ? values.split(",") : []),
);
Then("the dropdown emitted {string}", async ({ dropdown }, events: string) =>
  expect(dropdown.field).toHaveAttribute("data-events", events),
);

Given("a dropdown in a form with icon options", ({ dropdown }) => {
  dropdown.options = `<m3e-option value="apple"><m3e-icon slot="icon" name="home"></m3e-icon>Apple</m3e-option>
    <m3e-option value="banana"><m3e-icon slot="icon" name="work"></m3e-icon>Banana<m3e-icon slot="trailing-icon" name="info"></m3e-icon></m3e-option>`;
});
Then("the dropdown displays the selected option icons", async ({ dropdown }) => {
  const display = dropdown.field.locator('m3e-select slot[name="value"]');
  await expect(display.locator('m3e-icon[name="work"]')).toBeVisible();
  await expect(display.locator('m3e-icon[name="info"]')).toBeVisible();
});

Given("a multiple dropdown in a form", ({ dropdown }) => {
  dropdown.attributes = "multi";
});
Then("the dropdown values are {string}", async ({ dropdown }, values: string) =>
  expect.poll(() => dropdown.field.evaluate((field: M3eDropdownElement) => field.value)).toEqual(values.split(",")),
);
Then("the dropdown displays {string}", async ({ dropdown }, value: string) =>
  expect
    .poll(() =>
      dropdown.field
        .locator("m3e-select")
        .evaluate((select) => select.shadowRoot?.querySelector(".base")?.textContent?.trim()),
    )
    .toBe(value),
);

Given("a dropdown with an initially selected option in a form", ({ dropdown }) => {
  dropdown.options = `<m3e-option value="apple" selected>Apple</m3e-option>
    <m3e-option value="banana">Banana</m3e-option>`;
});
When("the application clears the recorded dropdown events", async ({ dropdown }) =>
  dropdown.field.evaluate((field) => field.setAttribute("data-events", "")),
);
When("the dropdown form is reset", async ({ page, dropdown }) => {
  await page.getByRole("button", { name: "Reset" }).click();
  await dropdown.field.evaluate(async (field: M3eDropdownElement) => {
    await field.updateComplete;
    await Promise.all([...field.querySelectorAll("m3e-option")].map((option) => option.updateComplete));
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  });
});

Given("a required dropdown in a form", ({ dropdown }) => {
  dropdown.attributes = "required";
});
Then("the dropdown is invalid", async ({ dropdown }) =>
  expect.poll(() => dropdown.field.evaluate((field: M3eDropdownElement) => field.checkValidity())).toBe(false),
);
Then("the dropdown error is visible", async ({ dropdown }) =>
  expect(dropdown.field.locator("m3e-form-field .error")).toBeVisible(),
);
Then("the dropdown is valid", async ({ dropdown }) =>
  expect.poll(() => dropdown.field.evaluate((field: M3eDropdownElement) => field.checkValidity())).toBe(true),
);

Then("the dropdown error is hidden", async ({ dropdown }) =>
  expect(dropdown.field.locator("m3e-form-field .error")).toBeHidden(),
);
When("the application checks the dropdown form validity", async ({ dropdown }) =>
  dropdown.field.evaluate((field: M3eDropdownElement) => {
    if (!field.form) throw new Error("The dropdown must be in a form.");
    field.form.checkValidity();
  }),
);
When("the application sets the dropdown value to {string}", async ({ dropdown }, value: string) =>
  dropdown.field.evaluate((field: M3eDropdownElement, value) => {
    field.value = value;
  }, value),
);

When("the application validates a newly connected dropdown immediately", async ({ dropdown }) => {
  const valid = await dropdown.field.evaluate((field: M3eDropdownElement) => {
    const replacement = document.createElement("m3e-dropdown");
    replacement.required = true;
    field.replaceWith(replacement);
    return replacement.checkValidity();
  });
  expect(valid).toBe(false);
});

Given("a required {string} dropdown in a form", ({ dropdown }, mode: string) => {
  dropdown.attributes = 'required error-text="Choose a fruit"';
  if (mode === "multiple") {
    dropdown.attributes += " multi";
  } else if (mode === "empty value") {
    dropdown.attributes += ' value=""';
    dropdown.options = `<m3e-option value="">None</m3e-option>${dropdown.options}`;
  } else if (mode === "empty selected") {
    dropdown.options = `<m3e-option value="" selected>None</m3e-option>${dropdown.options}`;
  } else if (mode === "empty option") {
    dropdown.options = `<m3e-option value="">None</m3e-option>${dropdown.options}`;
  } else if (mode !== "single") {
    throw new Error(`Unknown dropdown mode: ${mode}`);
  }
});
Then("the dropdown is missing a required value", async ({ dropdown }) =>
  expect.poll(() => dropdown.field.evaluate((field: M3eDropdownElement) => field.validity.valueMissing)).toBe(true),
);
When("the user focuses the dropdown", async ({ dropdown }) => dropdown.field.locator("m3e-select").focus());
When("the user leaves the dropdown", async ({ page }) => page.getByRole("button", { name: "Reset" }).focus());

Then("the dropdown is pristine and untouched", async ({ dropdown }) =>
  expect
    .poll(() =>
      dropdown.field.evaluate((field: M3eDropdownElement) => ({
        pristine: field.pristine,
        untouched: field.untouched,
      })),
    )
    .toEqual({ pristine: true, untouched: true }),
);

Given("a required dropdown with an initially selected option", ({ dropdown }) => {
  dropdown.attributes = "required";
  dropdown.options = `<m3e-option value="">None</m3e-option>
    <m3e-option value="apple" selected>Apple</m3e-option>
    <m3e-option value="banana">Banana</m3e-option>`;
});

When("the application resets the dropdown form and sets its value to {string}", async ({ dropdown }, value: string) =>
  dropdown.field.evaluate(async (field: M3eDropdownElement, value) => {
    if (!field.form) throw new Error("The dropdown must be in a form.");
    field.form.reset();
    field.value = value;
    await field.updateComplete;
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  }, value),
);

When("the application resets the dropdown form and reapplies an empty value", async ({ dropdown }) =>
  dropdown.field.evaluate(async (field: M3eDropdownElement) => {
    if (!field.form) throw new Error("The dropdown must be in a form.");
    field.form.reset();
    field.value = null;
    await field.updateComplete;
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  }),
);

When("the application adds {string} to the dropdown", async ({ dropdown }, label: string) =>
  dropdown.field.evaluate(async (field: M3eDropdownElement, label) => {
    const option = document.createElement("m3e-option");
    option.value = label.toLowerCase();
    option.textContent = label;
    field.append(option);
    await option.updateComplete;
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  }, label),
);

Given("an empty dropdown with custom empty-state content", ({ dropdown }) => {
  dropdown.attributes = `no-data-label="No cities"`;
  dropdown.options = "";
  dropdown.noData = `<span slot="no-data">Choose a country first</span>`;
});
Then("the dropdown panel displays {string}", async ({ page }, text: string) =>
  expect(page.locator("m3e-option-panel").getByText(text, { exact: true })).toBeVisible(),
);
Then("the dropdown announces {string}", async ({ page }, text: string) =>
  expect(page.locator(".m3e-live-announcer")).toHaveText(text),
);

Given("a clearable dropdown with an initially selected option in a form", ({ dropdown }) => {
  dropdown.attributes = "clearable";
  dropdown.options = `<m3e-option value="apple" selected>Apple</m3e-option>`;
});
When("the user clears the dropdown", async ({ page }) => page.getByRole("button", { name: "Clear" }).click());
Then("the dropdown has no value", async ({ dropdown }) =>
  expect.poll(() => dropdown.field.evaluate((field: M3eDropdownElement) => field.value)).toBeNull(),
);

Given("a clearable required dropdown with an initially selected option", ({ dropdown }) => {
  dropdown.attributes = "clearable required";
  dropdown.options = `<m3e-option value="apple" selected>Apple</m3e-option>`;
});

Given("an empty dropdown with value {string}", ({ dropdown }, value: string) => {
  dropdown.attributes = `value="${value}"`;
  dropdown.options = "";
});
When("the application cancels dropdown beforeinput", async ({ dropdown }) =>
  dropdown.field.evaluate((field) => field.addEventListener("beforeinput", (e) => e.preventDefault())),
);

When("the application selects {string} in the dropdown", async ({ dropdown }, label: string) => {
  await dropdown.field
    .locator("m3e-option")
    .filter({ hasText: label })
    .evaluate((option: M3eOptionElement) => {
      option.selected = true;
    });
});
When("the application deselects {string} in the dropdown", async ({ dropdown }, label: string) => {
  await dropdown.field
    .locator("m3e-option")
    .filter({ hasText: label })
    .evaluate((option: M3eOptionElement) => {
      option.selected = false;
    });
});
Then("the dropdown emitted no selection events", async ({ dropdown }) =>
  expect(dropdown.field).not.toHaveAttribute("data-events"),
);
When("the application sets the dropdown values to {string}", async ({ dropdown }, values: string) =>
  dropdown.field.evaluate((field: M3eDropdownElement, values) => {
    field.value = values.split(",");
  }, values),
);

Given("a dropdown with prefix and suffix content", ({ dropdown }) => {
  dropdown.adornments = `<span slot="prefix">P</span><span slot="suffix">S</span>`;
});
Then("the dropdown forwards its prefix and suffix", async ({ dropdown }) => {
  const formField = dropdown.field.locator("m3e-form-field");
  const adornments = await formField.evaluate((field) => {
    const root = field.shadowRoot;
    if (!root) throw new Error("Form field shadow root is missing.");
    const prefix = root.querySelector<HTMLSlotElement>('slot[name="prefix"]');
    const suffix = root.querySelector<HTMLSlotElement>('slot[name="suffix"]');
    if (!prefix || !suffix) throw new Error("Form field adornments are missing.");
    return {
      prefix: prefix.assignedElements({ flatten: true }).map((x) => x.textContent),
      suffix: suffix.assignedElements({ flatten: true }).map((x) => x.textContent),
    };
  });
  expect(adornments.prefix).toEqual(["P"]);
  expect(adornments.suffix).toEqual(["S"]);
});

Given("a clearable {string} dropdown with text adornments", ({ dropdown }, direction: string) => {
  dropdown.attributes = `dir="${direction}" value="apple" clearable prefix-text="Per" suffix-text="/ day"`;
});
Then("the dropdown text adornments appear around the select", async ({ dropdown, page }) => {
  const prefix = dropdown.field.locator("m3e-form-field .prefix-text");
  const arrow = dropdown.field.locator("m3e-select .arrow-wrapper");
  const suffix = dropdown.field.locator("m3e-form-field .suffix-text");
  const clear = page.getByRole("button", { name: "Clear" });

  await expect(dropdown.field.locator('m3e-form-field > [slot="prefix-text"]')).toHaveText("Per");
  await expect(dropdown.field.locator('m3e-form-field > [slot="suffix-text"]')).toHaveText("/ day");
  await expect(prefix).toBeVisible();
  await expect(suffix).toBeVisible();
  await expect(prefix).toHaveCSS("opacity", "1");
  await expect(suffix).toHaveCSS("opacity", "1");
  await expect(clear).toBeVisible();

  const prefixBox = await prefix.boundingBox();
  const arrowBox = await arrow.boundingBox();
  const suffixBox = await suffix.boundingBox();
  const clearBox = await clear.boundingBox();
  if (!prefixBox || !arrowBox || !suffixBox || !clearBox) throw new Error("Dropdown adornment layout is missing.");

  const rtl = (await dropdown.field.getAttribute("dir")) === "rtl";
  const positions = [prefixBox.x, arrowBox.x, suffixBox.x, clearBox.x];
  for (let i = 1; i < positions.length; i++) {
    expect(rtl ? positions[i - 1] > positions[i] : positions[i - 1] < positions[i]).toBe(true);
  }
});
When("the application changes the dropdown text adornments", async ({ dropdown }) => {
  await dropdown.field.evaluate((field: M3eDropdownElement) => {
    field.prefixText = "About";
    field.suffixText = "servings";
  });
});
Then("the dropdown displays the updated text adornments", async ({ dropdown }) => {
  await expect(dropdown.field.locator('m3e-form-field > [slot="prefix-text"]')).toHaveText("About");
  await expect(dropdown.field.locator('m3e-form-field > [slot="suffix-text"]')).toHaveText("servings");
});
When("the application removes the dropdown text adornments", async ({ dropdown }) => {
  await dropdown.field.evaluate((field: M3eDropdownElement) => {
    field.removeAttribute("prefix-text");
    field.removeAttribute("suffix-text");
  });
});
Then("the dropdown has no text adornments", async ({ dropdown }) => {
  await expect(dropdown.field.locator('m3e-form-field > [slot="prefix-text"]')).toHaveCount(0);
  await expect(dropdown.field.locator('m3e-form-field > [slot="suffix-text"]')).toHaveCount(0);
});

Given("a clearable dropdown with value {string} and state {string}", ({ dropdown }, value: string, state: string) => {
  dropdown.attributes = `clearable value="${value}" ${state}`;
});
Then("the dropdown has no clear button", async ({ page }) =>
  expect(page.getByRole("button", { name: "Clear" })).toHaveCount(0),
);
When("the application clears the dropdown", async ({ dropdown }) =>
  dropdown.field.evaluate((field: M3eDropdownElement) => field.clear()),
);

Given("a dropdown with value {string} in a form", ({ dropdown }, value: string) => {
  dropdown.attributes = `value="${value}"`;
});
When("the application removes the {string} option from the dropdown", async ({ dropdown }, label: string) =>
  dropdown.field
    .locator("m3e-option")
    .filter({ hasText: label })
    .evaluate((option) => option.remove()),
);
When("the application disables the {string} option in the dropdown", async ({ dropdown }, label: string) =>
  dropdown.field
    .locator("m3e-option")
    .filter({ hasText: label })
    .evaluate((option: M3eOptionElement) => {
      option.disabled = true;
    }),
);

When("the application changes the dropdown to single selection", async ({ dropdown }) =>
  dropdown.field.evaluate((field: M3eDropdownElement) => {
    field.multi = false;
  }),
);

Given("a required dropdown with an empty option", ({ dropdown }) => {
  dropdown.attributes = "required";
  dropdown.options = `<m3e-option value="">None</m3e-option>
    <m3e-option value="apple">Apple</m3e-option>`;
});

When("the application sets the dropdown custom validity to {string}", async ({ dropdown }, message: string) =>
  dropdown.field.evaluate((field: M3eDropdownElement, message) => field.setCustomValidity(message), message),
);
Then("the dropdown validation message is {string}", async ({ dropdown }, message: string) =>
  expect.poll(() => dropdown.field.evaluate((field: M3eDropdownElement) => field.validationMessage)).toBe(message),
);

Given("a dropdown with manual error text {string}", ({ dropdown }, message: string) => {
  dropdown.attributes = `error error-text="${message}"`;
});
Then("the dropdown presents its manual error", async ({ dropdown }) => {
  await expect
    .poll(() => dropdown.field.locator("m3e-form-field").evaluate((field) => field.matches(":state(--invalid)")))
    .toBe(true);
  await expect(dropdown.field.locator("m3e-form-field .error")).toBeVisible();
});
When("the application changes the dropdown error text to {string}", async ({ dropdown }, message: string) =>
  dropdown.field.evaluate((field: M3eDropdownElement, message) => {
    field.errorText = message;
  }, message),
);
When("the application clears the dropdown manual error", async ({ dropdown }) =>
  dropdown.field.evaluate((field: M3eDropdownElement) => {
    field.error = false;
  }),
);
Then("the dropdown clears its manual error presentation", async ({ dropdown }) =>
  expect
    .poll(() => dropdown.field.locator("m3e-form-field").evaluate((field) => field.matches(":state(--invalid)")))
    .toBe(false),
);
When("the application enables the dropdown manual error", async ({ dropdown }) =>
  dropdown.field.evaluate((field: M3eDropdownElement) => {
    field.error = true;
  }),
);
Then("the dropdown displays error text {string}", async ({ dropdown }, message: string) =>
  expect(dropdown.field.locator("m3e-form-field .error")).toContainText(message),
);

Given("a read-only dropdown with a forced error", ({ dropdown }) => {
  dropdown.attributes = 'readonly error error-text="Unavailable"';
});
Then("the read-only dropdown presents and clears its forced error", async ({ dropdown }) =>
  assertReadOnlyForcedError(dropdown.field, dropdown.field.locator("m3e-select")),
);

When("the application resets the dropdown form and applies a manual error", async ({ dropdown }) =>
  dropdown.field.evaluate(async (field: M3eDropdownElement) => {
    if (!field.form) throw new Error("The dropdown must be in a form.");
    field.form.reset();
    field.errorText = "Fruit is unavailable";
    field.error = true;
    await field.updateComplete;
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  }),
);

Given("a dropdown with manual error text {string} and slotted error content", ({ dropdown }, message: string) => {
  dropdown.attributes = `error error-text="${message}"`;
  dropdown.adornments = `<span slot="error">Unexpected error</span>`;
});
Then("the dropdown displays the error {string}", async ({ dropdown }, message: string) => {
  const error = dropdown.field.locator("m3e-form-field").locator('span[slot="error"]');
  await expect(error).toHaveText(message);
  await expect(error).toBeVisible();
});

Given("a dropdown with a slotted label {string}", ({ dropdown }, label: string) => {
  dropdown.adornments = `<span slot="label">${label}</span>`;
});
Then("the dropdown combobox is named {string}", async ({ page }, label: string) =>
  expect(page.getByRole("combobox", { name: label, exact: true })).toBeVisible(),
);

Given("an empty dropdown in a form", ({ dropdown }) => {
  dropdown.options = "";
});
When("the application changes the dropdown empty-state label to {string}", async ({ dropdown }, label: string) =>
  dropdown.field.evaluate((field: M3eDropdownElement, label) => {
    field.noDataLabel = label;
  }, label),
);
When("the application hides the dropdown empty state", async ({ dropdown }) =>
  dropdown.field.evaluate((field: M3eDropdownElement) => {
    field.hideNoData = true;
  }),
);
Then("the dropdown listbox is hidden", async ({ page }) => expect(page.getByRole("listbox")).toBeHidden());
