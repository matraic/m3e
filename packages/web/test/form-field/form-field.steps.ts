import { mergeTests, type Locator } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";

import type { M3eAutofillElement } from "@m3e/web/autofill";
import type { M3eDateInputElement } from "@m3e/web/date-input";
import type { M3eFormFieldElement } from "@m3e/web/form-field";
import type { M3eSecretElement } from "@m3e/web/secret";
import type { M3eSelectElement } from "@m3e/web/select";

import { expect, test as componentTest } from "../fixtures";
import {
  frenchValidationMessages,
  registerFrenchTranslations,
  validationTranslationsSetup,
} from "../validation-translations";
import { FormFieldHarness } from "./form-field.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ formField: FormFieldHarness }>({
  formField: async ({ page, render }, use) => use(new FormFieldHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);
const themeColor = (field: Locator, token: string) =>
  field.evaluate((element, property) => {
    const probe = document.createElement("span");
    probe.style.color = getComputedStyle(element).getPropertyValue(property);
    if (!probe.style.color) throw new Error(`Missing color token: ${property}`);
    return probe.style.color;
  }, token);

Given("a French form field with a required date input", async ({ page, render }) => {
  await render(
    `<m3e-form-field lang="fr-CA"><label slot="label" for="date">Date</label>
      <m3e-date-input id="date" required></m3e-date-input></m3e-form-field>`,
    undefined,
    validationTranslationsSetup,
  );
  await page.locator("m3e-date-input").evaluate((element: M3eDateInputElement) => element.checkValidity());
});
Then(
  "form field validation feedback is {string} in language {string}",
  async ({ page }, message: string, lang: string) => {
    const error = page.locator("m3e-form-field .error span");
    const description = page.locator(".m3e-describedby-message-container span");
    await expect(error).toHaveText(message);
    await expect(error).toHaveAttribute("lang", lang);
    await expect(description).toHaveText(message);
    await expect(description).toHaveAttribute("lang", lang);
  },
);
When("French form field validation messages are registered", async ({ page }) =>
  registerFrenchTranslations(page, { validation: frenchValidationMessages }),
);
When("the form field control receives a custom validation message", async ({ page }) =>
  page
    .locator("m3e-date-input")
    .evaluate((element: M3eDateInputElement) => element.setCustomValidity("Erreur personnalisée")),
);
Then("form field validation feedback is {string} without an explicit language", async ({ page }, message: string) => {
  const error = page.locator("m3e-form-field .error span");
  const description = page.locator(".m3e-describedby-message-container span");
  await expect(error).toHaveText(message);
  await expect(error).not.toHaveAttribute("lang");
  await expect(description).toHaveText(message);
  await expect(description).not.toHaveAttribute("lang");
});
When("the form field control custom validation message is cleared", async ({ page }) =>
  page.locator("m3e-date-input").evaluate((element: M3eDateInputElement) => element.setCustomValidity("")),
);

Given(
  "an {string} form field with text adornments and a {string}",
  ({ formField }, direction: string, control: string) => {
    let editor = '<input id="field-control">';
    if (control === "textarea") {
      editor = '<textarea id="field-control" rows="3"></textarea>';
    } else if (control === "select") {
      editor = '<m3e-select id="field-control"><m3e-option selected>One</m3e-option></m3e-select>';
    }

    formField.html = `
      <m3e-form-field dir="${direction}" float-label="always">
        <label slot="label" for="field-control">Name</label>
        <span slot="prefix-text">Prefix</span>
        ${editor}
        <span slot="suffix-text">Suffix</span>
      </m3e-form-field>`;
  },
);
When("the form field renders", async ({ formField }) => formField.render());
Then("its text adornments have no spacing by default", async ({ formField }) => {
  await expect.poll(() => formField.textAdornmentSpacing()).toEqual({ prefix: 0, suffix: 0 });
});
When("the application sets the text adornment spacing", async ({ formField }) => {
  await formField.field.evaluate((field) => {
    field.style.setProperty("--m3e-form-field-prefix-text-trailing-space", "8px");
    field.style.setProperty("--m3e-form-field-suffix-text-leading-space", "12px");
  });
});
Then("the configured spacing appears on the control side of each adornment", async ({ formField }) => {
  await expect.poll(() => formField.textAdornmentSpacing()).toEqual({ prefix: 8, suffix: 12 });
});
When("the application removes the text adornments", async ({ formField }) => {
  await formField.field.evaluate((field) => {
    const prefix = field.querySelector('[slot="prefix-text"]');
    const suffix = field.querySelector('[slot="suffix-text"]');
    if (!prefix || !suffix) throw new Error("Text adornments are missing.");

    prefix.textContent = "";
    suffix.remove();
  });
});
Then("its text adornments have no spacing", async ({ formField }) => {
  await expect.poll(() => formField.textAdornmentSpacing()).toEqual({ prefix: 0, suffix: 0 });
});
When("the application restores the text adornments", async ({ formField }) => {
  await formField.field.evaluate((field) => {
    const prefix = field.querySelector('[slot="prefix-text"]');
    if (!prefix) throw new Error("Prefix text slot is missing.");

    prefix.textContent = "Prefix";
    const suffix = document.createElement("span");
    suffix.slot = "suffix-text";
    suffix.textContent = "Suffix";
    field.append(suffix);
  });
});

Then("the select text adornments are visible in reading order", async ({ formField }) => {
  const prefix = formField.field.locator(".prefix-text");
  const arrow = formField.field.locator("m3e-select .arrow-wrapper");
  const suffix = formField.field.locator(".suffix-text");

  await expect(prefix).toBeVisible();
  await expect(suffix).toBeVisible();
  await expect(prefix).toHaveCSS("opacity", "1");
  await expect(suffix).toHaveCSS("opacity", "1");

  const prefixBox = await prefix.boundingBox();
  const arrowBox = await arrow.boundingBox();
  const suffixBox = await suffix.boundingBox();
  const baseBox = await formField.field.locator(".base").first().boundingBox();
  if (!prefixBox || !arrowBox || !suffixBox || !baseBox) throw new Error("Select adornment layout is missing.");

  const rtl = (await formField.field.getAttribute("dir")) === "rtl";
  expect(rtl ? prefixBox.x > arrowBox.x : prefixBox.x < arrowBox.x).toBe(true);
  expect(rtl ? arrowBox.x > suffixBox.x : arrowBox.x < suffixBox.x).toBe(true);
  expect(Math.abs(arrowBox.y + arrowBox.height / 2 - baseBox.y - baseBox.height / 2)).toBeLessThan(1);
});

Given("a form field labelled {string}", ({ formField }, label: string) => {
  formField.html = formField.markup(label);
});
Then("the form field control is accessible as {string}", async ({ formField }, name: string) => {
  await expect(formField.control).toHaveRole("textbox");
  await expect(formField.control).toBeVisible();
  await expect(formField.control).toHaveAccessibleName(name);
});
When("the user clicks the form field", async ({ formField }) =>
  formField.field
    .locator(".base")
    .first()
    .click({ position: { x: 5, y: 5 } }),
);
Then("the form field control is focused", async ({ formField }) => expect(formField.control).toBeFocused());

Given(
  "a form field with a {word} that is {word} on its {word}",
  ({ formField }, control: string, state: string, placement: string) => {
    const restrictions: Record<string, string> = {
      inert: "inert",
      hidden: "hidden",
      invisible: 'style="visibility: hidden"',
    };
    const restriction = restrictions[state];
    if (!restriction || !["input", "select"].includes(control) || !["control", "container"].includes(placement)) {
      throw new Error("Invalid form field control setup.");
    }

    const controlRestriction = placement === "control" ? restriction : "";
    const containerRestriction = placement === "container" ? restriction : "";
    const editor =
      control === "input"
        ? `<input id="field-control" ${controlRestriction}>`
        : `<m3e-select id="field-control" ${controlRestriction}><m3e-option>One</m3e-option></m3e-select>`;
    formField.html = `<m3e-form-field float-label="always">
      <label slot="label" for="field-control">Name</label>
      <div id="control-container" ${containerRestriction}>${editor}</div>
    </m3e-form-field>`;
  },
);
When("the application observes form field control activation", async ({ formField }) => {
  await formField.field.locator("#field-control").evaluate((control: HTMLInputElement | M3eSelectElement) => {
    const state = window as typeof window & { formFieldActivations: number };
    state.formFieldActivations = 0;
    if (control instanceof HTMLInputElement) {
      const focus = control.focus.bind(control);
      control.focus = (options?: FocusOptions) => {
        state.formFieldActivations++;
        focus(options);
      };
    } else {
      const onContainerClick = control.onContainerClick.bind(control);
      control.onContainerClick = () => {
        state.formFieldActivations++;
        onContainerClick();
      };
    }
  });
});
When("the user presses the form field", async ({ formField, page }) => {
  await formField.field
    .locator(".base")
    .first()
    .hover({ position: { x: 5, y: 5 } });
  await page.mouse.down();
});
Then("the form field is not pressed", async ({ formField }) => {
  expect(await formField.state("pressed")).toBe(false);
});
When("the user releases the form field", async ({ page }) => page.mouse.up());
Then("the form field has not activated its control", async ({ page }) => {
  expect(
    await page.evaluate(() => (window as typeof window & { formFieldActivations: number }).formFieldActivations),
  ).toBe(0);
});
When("the application makes the form field control available", async ({ formField }) => {
  await formField.field.evaluate((field) => {
    const container = field.querySelector<HTMLElement>("#control-container");
    const control = field.querySelector<HTMLElement>("#field-control");
    if (!container || !control) throw new Error("Form field control or container is missing.");

    for (const element of [container, control]) {
      element.removeAttribute("inert");
      element.removeAttribute("hidden");
      element.style.removeProperty("visibility");
    }
  });
});
Then("the form field is pressed", async ({ formField }) => {
  expect(await formField.state("pressed")).toBe(true);
});
Then("the form field has activated its control once", async ({ page }) => {
  expect(
    await page.evaluate(() => (window as typeof window & { formFieldActivations: number }).formFieldActivations),
  ).toBe(1);
});

Given(
  "an {string} form field with a hidden label and a {word} control",
  ({ formField }, variant: string, placement: string) => {
    const control = '<input id="field-control" placeholder="Enter a name">';
    formField.html = `<m3e-form-field variant="${variant}" hide-label>
      <label slot="label" for="field-control">Name</label>
      <span slot="prefix-text">Prefix</span>
      ${placement === "nested" ? `<div>${control}</div>` : control}
    </m3e-form-field>`;
  },
);
Then("the form field label is visually hidden", async ({ formField }) => {
  const label = formField.field.locator(".label");
  await expect(label).toHaveCSS("clip-path", "inset(50%)");
  await expect.poll(() => formField.state("with-label")).toBe(false);
  if ((await formField.field.getAttribute("variant")) === "outlined") {
    await expect(formField.field.locator(".outline-notch")).toHaveCSS("display", "none");
  }
});
Then("the form field placeholder is visible", async ({ formField }) => {
  await expect.poll(() => formField.placeholderOpacity()).toBe("1");
});
Then("the form field prefix text is visible", async ({ formField }) =>
  expect(formField.field.locator(".prefix-text")).toHaveCSS("opacity", "1"),
);
When("the user focuses the form field control", async ({ formField }) => formField.control.focus());
When("the user leaves the form field control", async ({ formField }) => formField.control.blur());
When("the application shows the form field label", async ({ formField }) =>
  formField.field.evaluate(async (field: M3eFormFieldElement) => {
    field.hideLabel = false;
    await field.updateComplete;
  }),
);
Then("the form field label is visually shown", async ({ formField }) => {
  await expect(formField.field.locator(".label")).toHaveCSS("clip-path", "none");
  await expect.poll(() => formField.state("with-label")).toBe(true);
});
Then("the form field placeholder is hidden", async ({ formField }) => {
  await expect.poll(() => formField.placeholderOpacity()).toBe("0");
});
When("the application hides the form field label", async ({ formField }) =>
  formField.field.evaluate(async (field: M3eFormFieldElement) => {
    field.hideLabel = true;
    await field.updateComplete;
  }),
);

Given("outlined and filled form fields", ({ formField }) => {
  formField.html = `<m3e-form-field variant="outlined"><input aria-label="Outlined field"></m3e-form-field>
    <m3e-form-field variant="filled"><input aria-label="Filled field"></m3e-form-field>`;
});
Then("the form fields have their configured variants", async ({ page }) => {
  await expect(page.locator("m3e-form-field").nth(0)).toHaveAttribute("variant", "outlined");
  await expect(page.locator("m3e-form-field").nth(1)).toHaveAttribute("variant", "filled");
});

Given("an {string} form field with a label and hint", ({ formField }, variant: string) => {
  formField.html = formField.markup(
    "Name",
    `variant="${variant}" hide-subscript="never"`,
    "",
    '<span slot="hint">Hint</span>',
  );
});
Then("the field uses the expressive appearance", async ({ formField }) => {
  await expect(formField.field).not.toHaveAttribute("appearance");
  await expect.poll(() => formField.state("expressive")).toBe(true);
  await expect(formField.field.locator(".base")).toHaveCSS("min-height", "56px");
  await expect(formField.field.locator(".subscript")).toHaveCSS("margin-top", "2px");
  const variant = await formField.field.getAttribute("variant");
  const shape = variant === "outlined" ? formField.field.locator(".outline") : formField.field.locator(".base");
  const radius = await shape.evaluate(
    (element, filled) => getComputedStyle(element, filled ? "::before" : null).borderTopLeftRadius,
    variant === "filled",
  );
  expect(radius).toBe("12px");
});
Then("the expressive field shows its focus indicator and an internal label", async ({ formField }) => {
  const layout = await formField.field.evaluate((field) => {
    const base = field.shadowRoot?.querySelector(".base");
    const label = field.shadowRoot?.querySelector(".label");
    if (!base || !label) throw new Error("Field layout is missing.");
    const focus = getComputedStyle(base, "::after");
    return {
      outlineWidth: focus.outlineWidth,
      outlineOffset: focus.outlineOffset,
      outlineStyle: focus.outlineStyle,
      labelTop: label.getBoundingClientRect().top - base.getBoundingClientRect().top,
    };
  });
  expect(layout.outlineWidth).toBe("3px");
  expect(layout.outlineOffset).toBe("-3px");
  expect(layout.outlineStyle).toBe("solid");
  expect(layout.labelTop).toBeGreaterThanOrEqual(0);
});
When("the application selects the baseline appearance", async ({ formField }) =>
  formField.field.evaluate(async (field: M3eFormFieldElement) => {
    field.appearance = "baseline";
    await field.updateComplete;
  }),
);
Then("the field uses the baseline appearance", async ({ formField }) => {
  await expect(formField.field).toHaveAttribute("appearance", "baseline");
  await expect.poll(() => formField.state("baseline")).toBe(true);
  await expect(formField.field.locator(".subscript")).toHaveCSS("margin-top", "4px");
});
When("the application selects the expressive appearance", async ({ formField }) =>
  formField.field.evaluate(async (field: M3eFormFieldElement) => {
    field.appearance = "expressive";
    await field.updateComplete;
  }),
);

Then("expressive supporting text uses the specified typography and inset", async ({ formField }) => {
  const subscript = formField.field.locator(".subscript");
  await expect(subscript).toHaveCSS("font-size", "11px");
  await expect(subscript).toHaveCSS("font-weight", "500");
  await expect(subscript).toHaveCSS("line-height", "16px");
  await expect(subscript).toHaveCSS("letter-spacing", "0.5px");
  await expect(subscript).toHaveCSS("margin-inline-start", "16px");
  await expect(subscript).toHaveCSS("margin-inline-end", "16px");
  await expect
    .poll(() =>
      formField.field.evaluate((field) => {
        const subscript = field.shadowRoot!.querySelector(".subscript")!;
        return Math.round(field.getBoundingClientRect().width - subscript.getBoundingClientRect().width);
      }),
    )
    .toBe(32);
});
When("the application customizes supporting text typography", async ({ formField }) => {
  await formField.field.evaluate((field) => {
    field.style.setProperty("--m3e-form-field-subscript-font-size", "15px");
    field.style.setProperty("--m3e-form-field-subscript-font-weight", "700");
    field.style.setProperty("--m3e-form-field-subscript-line-height", "20px");
    field.style.setProperty("--m3e-form-field-subscript-tracking", "1px");
  });
});
Then("the supporting text uses the configured typography", async ({ formField }) => {
  const subscript = formField.field.locator(".subscript");
  await expect(subscript).toHaveCSS("font-size", "15px");
  await expect(subscript).toHaveCSS("font-weight", "700");
  await expect(subscript).toHaveCSS("line-height", "20px");
  await expect(subscript).toHaveCSS("letter-spacing", "1px");
});
When("the application clears the supporting text typography", async ({ formField }) => {
  await formField.field.evaluate((field) => {
    field.style.removeProperty("--m3e-form-field-subscript-font-size");
    field.style.removeProperty("--m3e-form-field-subscript-font-weight");
    field.style.removeProperty("--m3e-form-field-subscript-line-height");
    field.style.removeProperty("--m3e-form-field-subscript-tracking");
  });
});
Then("baseline supporting text retains its typography and inset", async ({ formField }) => {
  const subscript = formField.field.locator(".subscript");
  await expect(subscript).toHaveCSS("font-size", "12px");
  await expect(subscript).toHaveCSS("font-weight", "400");
  await expect(subscript).toHaveCSS("line-height", "16px");
  await expect(subscript).toHaveCSS("letter-spacing", "0.4px");
  await expect(subscript).toHaveCSS("margin-inline-start", "16px");
  await expect(subscript).toHaveCSS("margin-inline-end", "16px");
});

Then("the unfloated label retains its typography", async ({ formField }) => {
  await expect.poll(() => formField.state("float-label")).toBe(false);
  const label = formField.field.locator(".label");
  await expect(label).toHaveCSS("font-size", "16px");
  await expect(label).toHaveCSS("font-weight", "400");
});
Then("the expressive floating label uses the specified typography", async ({ formField }) => {
  const label = formField.field.locator(".label");
  await expect(label).toHaveCSS("font-size", "11px");
  await expect(label).toHaveCSS("font-weight", "500");
  await expect(label).toHaveCSS("line-height", "16px");
  await expect(label).toHaveCSS("letter-spacing", "0.5px");
});
When("the application customizes floating label typography", async ({ formField }) => {
  await formField.field.evaluate((field) => {
    field.style.setProperty("--m3e-form-field-label-font-size", "15px");
    field.style.setProperty("--m3e-form-field-label-font-weight", "700");
    field.style.setProperty("--m3e-form-field-label-line-height", "20px");
    field.style.setProperty("--m3e-form-field-label-tracking", "1px");
  });
});
Then("the floating label uses the configured typography", async ({ formField }) => {
  const label = formField.field.locator(".label");
  await expect(label).toHaveCSS("font-size", "15px");
  await expect(label).toHaveCSS("font-weight", "700");
  await expect(label).toHaveCSS("line-height", "20px");
  await expect(label).toHaveCSS("letter-spacing", "1px");
});
When("the application clears the floating label typography", async ({ formField }) => {
  await formField.field.evaluate((field) => {
    field.style.removeProperty("--m3e-form-field-label-font-size");
    field.style.removeProperty("--m3e-form-field-label-font-weight");
    field.style.removeProperty("--m3e-form-field-label-line-height");
    field.style.removeProperty("--m3e-form-field-label-tracking");
  });
});
Then("the baseline floating label retains its typography", async ({ formField }) => {
  const label = formField.field.locator(".label");
  await expect(label).toHaveCSS("font-size", "12px");
  await expect(label).toHaveCSS("font-weight", "400");
  await expect(label).toHaveCSS("line-height", "16px");
  await expect(label).toHaveCSS("letter-spacing", "0.4px");
});
When("the application always floats the form field label", async ({ formField }) =>
  formField.field.evaluate(async (field: M3eFormFieldElement) => {
    field.floatLabel = "always";
    await field.updateComplete;
  }),
);

When("the application customizes the supporting text color", async ({ formField }) =>
  formField.field.evaluate((field) => field.style.setProperty("--m3e-form-field-subscript-color", "rgb(20, 30, 40)")),
);
Then("the supporting text uses the disabled color", async ({ formField }) => {
  await expect.poll(() => formField.state("disabled")).toBe(true);
  const color = await formField.field.evaluate((field) => getComputedStyle(field).color);
  expect(color).toContain("/ 0.38");
  await expect(formField.field.locator(".subscript")).toHaveCSS("color", color);
});
When("the application customizes the disabled color", async ({ formField }) =>
  formField.field.evaluate((field) => {
    field.style.setProperty("--m3e-form-field-disabled-color", "rgb(255, 0, 0)");
    field.style.setProperty("--m3e-form-field-disabled-opacity", "25%");
  }),
);
Then("the supporting text uses the configured disabled color", async ({ formField }) => {
  const color = await formField.field.evaluate((field) => getComputedStyle(field).color);
  expect(color).toContain("/ 0.25");
  await expect(formField.field.locator(".subscript")).toHaveCSS("color", color);
});
Then("the supporting text uses its configured color", async ({ formField }) => {
  await expect.poll(() => formField.state("disabled")).toBe(false);
  await expect(formField.field.locator(".subscript")).toHaveCSS("color", "rgb(20, 30, 40)");
});

Given("a disabled text field with supporting text and a counter", ({ formField }) => {
  formField.html = `<m3e-text-field label="Name" hint-text="Hint" maxlength="10"
    hide-subscript="never" disabled></m3e-text-field>`;
});
Then("the text field hint and counter use the disabled color", async ({ formField }) => {
  await expect.poll(() => formField.state("disabled")).toBe(true);
  const color = await formField.field.evaluate((field) => getComputedStyle(field).color);
  expect(color).toContain("/ 0.38");
  await expect(formField.field.locator('[slot="hint"] .hint')).toHaveCSS("color", color);
  await expect(formField.field.locator('[slot="hint"] .counter')).toHaveCSS("color", color);
});

When("the application marks the form field invalid", async ({ formField }) =>
  formField.field.evaluate((field) => field.setAttribute("error", "")),
);
Then("the expressive field shows its error colors", async ({ formField }) => {
  await expect.poll(() => formField.state("invalid")).toBe(true);
  const variant = await formField.field.getAttribute("variant");
  if (variant === "outlined") {
    await expect(formField.field.locator(".label")).toHaveCSS("color", "rgb(179, 38, 30)");
    await expect(formField.field.locator(".outline")).toHaveCSS("border-top-color", "rgb(179, 38, 30)");
  } else {
    await expect(formField.field.locator(".label")).toHaveCSS("color", "rgb(140, 29, 24)");
    const color = await formField.field
      .locator(".base")
      .evaluate((element) => getComputedStyle(element, "::before").backgroundColor);
    expect(color).toBe("rgb(249, 222, 220)");
  }
});
When("the application disables the form field control", async ({ formField }) =>
  formField.control.evaluate((control: HTMLInputElement) => {
    control.disabled = true;
  }),
);
Then("the expressive field shows its disabled state", async ({ formField }) => {
  await expect.poll(() => formField.state("disabled")).toBe(true);
  const variant = await formField.field.getAttribute("variant");
  if (variant === "filled") {
    const color = await formField.field
      .locator(".base")
      .evaluate((element) => getComputedStyle(element, "::before").backgroundColor);
    expect(color).toContain("/ 0.1");
  } else {
    await expect(formField.field.locator(".outline")).toHaveCSS("border-top-width", "1px");
  }
});

Given("a themed {string} form field with error icons", ({ formField }, variant: string) => {
  formField.html = `<m3e-theme scheme="light"></m3e-theme>${formField.markup(
    "Name",
    `variant="${variant}" error`,
    "",
    `<svg slot="prefix" aria-hidden="true"></svg>
    <m3e-icon-button slot="suffix" aria-label="Clear"><svg aria-hidden="true"></svg></m3e-icon-button>
    <span slot="error">Invalid</span>`,
  )}`;
});
Then("the filled error label and icons use the error container foreground", async ({ formField }) => {
  await expect.poll(() => formField.state("invalid")).toBe(true);
  const field = formField.field;
  const foreground = await themeColor(field, "--md-sys-color-on-error-container");
  const error = await themeColor(field, "--md-sys-color-error");
  await expect(field.locator(".label")).toHaveCSS("color", foreground);
  await expect(field.locator('svg[slot="prefix"]')).toHaveCSS("color", foreground);
  await expect(field.locator("m3e-icon-button slot.icon:not([name])")).toHaveCSS("color", foreground);
  await expect(field.locator(".subscript")).toHaveCSS("color", error);
  const contrast = await field.evaluate((element) => {
    const root = element.shadowRoot!;
    const foreground = getComputedStyle(root.querySelector(".label")!).color;
    const background = getComputedStyle(root.querySelector(".base")!, "::before").backgroundColor;
    const luminance = (color: string) => {
      const channels = color.match(/\d+/g);
      if (!channels || channels.length < 3) throw new Error(`Unexpected color: ${color}`);
      return channels
        .slice(0, 3)
        .map((channel) => Number(channel) / 255)
        .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4))
        .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
    };
    const a = luminance(foreground);
    const b = luminance(background);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  });
  expect(contrast).toBeGreaterThanOrEqual(4.5);
});
Then("the error action icon keeps its color during interaction", async ({ formField, page }) => {
  const button = formField.field.locator("m3e-icon-button");
  const icon = button.locator("slot.icon:not([name])");
  const foreground = await themeColor(formField.field, "--md-sys-color-on-error-container");
  await button.focus();
  await expect(icon).toHaveCSS("color", foreground);
  await button.hover();
  await expect(icon).toHaveCSS("color", foreground);
  await page.mouse.down();
  await expect(icon).toHaveCSS("color", foreground);
  await page.mouse.up();
});
When("the application customizes the field error and action icon colors", async ({ formField, page }) => {
  await page.mouse.move(0, 0);
  await formField.field.evaluate((field) => {
    field.style.setProperty("--m3e-form-field-invalid-color", "rgb(1, 2, 3)");
    field.style.setProperty("--m3e-icon-button-focus-icon-color", "rgb(4, 5, 6)");
  });
});
Then("the filled error uses the configured colors", async ({ formField }) => {
  await expect(formField.field.locator(".label")).toHaveCSS("color", "rgb(1, 2, 3)");
  await expect(formField.field.locator('svg[slot="prefix"]')).toHaveCSS("color", "rgb(1, 2, 3)");
  await expect(formField.field.locator(".subscript")).toHaveCSS("color", "rgb(1, 2, 3)");
  await expect(formField.field.locator("m3e-icon-button slot.icon:not([name])")).toHaveCSS("color", "rgb(4, 5, 6)");
});
Then("the outlined error label and icons use the error foreground", async ({ formField }) => {
  await expect.poll(() => formField.state("invalid")).toBe(true);
  const error = await themeColor(formField.field, "--md-sys-color-error");
  await expect(formField.field.locator(".label")).toHaveCSS("color", error);
  await expect(formField.field.locator('svg[slot="prefix"]')).toHaveCSS("color", error);
  await expect(formField.field.locator("m3e-icon-button slot.icon:not([name])")).toHaveCSS("color", error);
  await expect(formField.field.locator(".subscript")).toHaveCSS("color", error);
});

When("the application customizes the expressive state colors", async ({ formField, page }) => {
  await page.mouse.move(0, 0);
  await formField.field.evaluate((field) => {
    field.style.setProperty("--m3e-form-field-focus-state-layer-color", "rgb(30, 60, 90)");
    field.style.setProperty("--m3e-form-field-focus-state-layer-opacity", "40%");
    field.style.setProperty("--m3e-form-field-hover-container-color", "rgb(30, 60, 90)");
    field.style.setProperty("--m3e-form-field-hover-container-opacity", "30%");
  });
});
Then("the expressive field uses the configured focus state layer", async ({ formField }) => {
  await expect
    .poll(() => formField.field.locator(".base").evaluate((base) => getComputedStyle(base, "::after").backgroundColor))
    .toBe("color(srgb 0.117647 0.235294 0.352941 / 0.4)");
});
When("the user hovers the form field", async ({ formField }) => formField.field.locator(".base").hover());
Then("the expressive field uses the configured hover state layer", async ({ formField }) => {
  await expect
    .poll(() => formField.field.locator(".base").evaluate((base) => getComputedStyle(base, "::after").backgroundColor))
    .toBe("color(srgb 0.117647 0.235294 0.352941 / 0.3)");
});
When("the application customizes the invalid state layer color", async ({ formField }) => {
  await formField.field.evaluate((field) =>
    field.style.setProperty("--m3e-form-field-invalid-state-layer-color", "rgb(120, 150, 180)"),
  );
});
Then("the expressive field uses the configured invalid hover state layer", async ({ formField }) => {
  await expect
    .poll(() => formField.field.locator(".base").evaluate((base) => getComputedStyle(base, "::after").backgroundColor))
    .toBe("color(srgb 0.470588 0.588235 0.705882 / 0.3)");
});
Then("the expressive field uses the configured invalid focus state layer", async ({ formField }) => {
  await expect
    .poll(() => formField.field.locator(".base").evaluate((base) => getComputedStyle(base, "::after").backgroundColor))
    .toBe("color(srgb 0.470588 0.588235 0.705882 / 0.4)");
});

When("the application customizes the filled error container color", async ({ formField }) => {
  await formField.field.evaluate((field) =>
    field.style.setProperty("--m3e-form-field-invalid-container-color", "rgb(12, 34, 56)"),
  );
});
Then("the filled field uses the configured error container color", async ({ formField }) => {
  await expect
    .poll(() =>
      formField.field
        .locator(".base")
        .first()
        .evaluate((base) => getComputedStyle(base, "::before").backgroundColor),
    )
    .toBe("rgb(12, 34, 56)");
});

Given("a themed filled text field with an error and clear action", ({ formField }) => {
  formField.html = `<m3e-theme scheme="light"></m3e-theme>
    <m3e-text-field variant="filled" label="Name" value="Ada" error error-text="Invalid" clearable></m3e-text-field>`;
});
Then("the composed field error action uses the error container foreground", async ({ page }) => {
  const foreground = await themeColor(page.locator("m3e-form-field"), "--md-sys-color-on-error-container");
  await expect(page.locator("m3e-text-field m3e-icon-button slot.icon:not([name])")).toHaveCSS("color", foreground);
});
When("the application customizes the composed field error container color", async ({ page }) => {
  await page
    .locator("m3e-text-field")
    .evaluate((field) => field.style.setProperty("--m3e-form-field-invalid-container-color", "rgb(12, 34, 56)"));
});

Given(
  "an {string} form field with the {word} appearance and a larger root font size",
  ({ formField }, variant: string, appearance: string) => {
    formField.rootFontSize = "32px";
    formField.html = `<m3e-form-field variant="${variant}" appearance="${appearance}">
      <label slot="label">Name</label>
      <m3e-select><m3e-option selected>One</m3e-option></m3e-select>
    </m3e-form-field>`;
  },
);
Then("the field grows with the text and the label does not overlap the value", async ({ formField }) => {
  await expect
    .poll(() =>
      formField.field.evaluate((field) => {
        const root = field.shadowRoot;
        const base = root?.querySelector(".base");
        const label = root?.querySelector(".label");
        const select = field.querySelector("m3e-select");
        const value = select?.shadowRoot?.querySelector(".value-label");
        if (!base || !label || !value) throw new Error("Form field layout is missing.");
        const baseRect = base.getBoundingClientRect();
        const labelRect = label.getBoundingClientRect();
        const valueRect = value.getBoundingClientRect();
        return {
          grown: Math.round(baseRect.height) > 56,
          separated: labelRect.bottom <= valueRect.top + 0.5,
        };
      }),
    )
    .toEqual({ grown: true, separated: true });
});

Given("a themed {string} select field with an error", ({ formField }, variant: string) => {
  formField.html = `<m3e-theme scheme="light"></m3e-theme>
    <m3e-form-field variant="${variant}" error>
      <label slot="label">Name</label>
      <m3e-select><m3e-option selected>One</m3e-option></m3e-select>
      <span slot="error">Invalid</span>
    </m3e-form-field>`;
});
Then("the select arrow uses the appropriate error foreground", async ({ formField }) => {
  const variant = await formField.field.getAttribute("variant");
  const foreground = await themeColor(
    formField.field,
    variant === "filled" ? "--md-sys-color-on-error-container" : "--md-sys-color-error",
  );
  await expect(formField.field.locator("m3e-select .arrow-wrapper")).toHaveCSS("color", foreground);
});

Given("a composed {string} with the default appearance", ({ formField }, element: string) => {
  formField.html = `<${element} label="Name"></${element}>`;
});
Then("the composed field forwards the default expressive appearance", async ({ page }) => {
  await expect(page.locator('[label="Name"]').first()).not.toHaveAttribute("appearance");
  await expect(page.locator("m3e-form-field")).toHaveAttribute("appearance", "expressive");
  await expect
    .poll(() => page.locator("m3e-form-field").evaluate((field) => field.matches(":state(--expressive)")))
    .toBe(true);
});
When("the application selects the baseline appearance on the composed field", async ({ page }) =>
  page
    .locator('[label="Name"]')
    .first()
    .evaluate((field) => field.setAttribute("appearance", "baseline")),
);
Then("the composed field uses the baseline appearance", async ({ page }) => {
  await expect(page.locator("m3e-form-field")).toHaveAttribute("appearance", "baseline");
  await expect
    .poll(() => page.locator("m3e-form-field").evaluate((field) => field.matches(":state(--baseline)")))
    .toBe(true);
});
When("the application selects the expressive appearance on the composed field", async ({ page }) =>
  page
    .locator('[label="Name"]')
    .first()
    .evaluate((field) => field.setAttribute("appearance", "expressive")),
);
Then("the composed field uses the expressive appearance", async ({ page }) => {
  await expect(page.locator("m3e-form-field")).toHaveAttribute("appearance", "expressive");
  await expect
    .poll(() => page.locator("m3e-form-field").evaluate((field) => field.matches(":state(--expressive)")))
    .toBe(true);
});
When("the application removes the composed field appearance", async ({ page }) =>
  page
    .locator('[label="Name"]')
    .first()
    .evaluate((field) => field.removeAttribute("appearance")),
);

Given("a paginator with the baseline page size appearance", ({ formField }) => {
  formField.html = '<m3e-paginator length="100" page-size-appearance="baseline"></m3e-paginator>';
});
When("the application selects the expressive page size appearance", async ({ page }) =>
  page.locator("m3e-paginator").evaluate((element) => element.setAttribute("page-size-appearance", "expressive")),
);

Then("the form field label is not floating", async ({ formField }) =>
  expect.poll(() => formField.state("float-label")).toBe(false),
);
Then("the form field label is floating", async ({ formField }) =>
  expect.poll(() => formField.state("float-label")).toBe(true),
);
When("the user enters {string} in the form field control", async ({ formField }, value: string) =>
  formField.control.fill(value),
);

When("the application makes the form field label always float", async ({ formField }) =>
  formField.field.evaluate(async (field: M3eFormFieldElement) => {
    field.floatLabel = "always";
    await field.updateComplete;
  }),
);
When("the application sets the form field control value to {string}", async ({ formField }, value: string) =>
  formField.control.evaluate((input: HTMLInputElement, value) => {
    input.value = value;
  }, value),
);
When("the application makes the form field label automatic", async ({ formField }) =>
  formField.field.evaluate(async (field: M3eFormFieldElement) => {
    field.floatLabel = "auto";
    await field.updateComplete;
  }),
);

Given("a form field with a secret-wrapped empty input and placeholder", ({ formField }) => {
  formField.html = `<m3e-form-field>
    <label slot="label" for="field-control">Name</label>
    <m3e-secret variant="none"><span slot="placeholder">Hidden</span><input id="field-control"></m3e-secret>
  </m3e-form-field>`;
});
When("the application reveals the form field secret", async ({ formField }) =>
  formField.field.locator("m3e-secret").evaluate(async (secret: M3eSecretElement) => {
    secret.reveal();
    await secret.updateComplete;
  }),
);
When("the application conceals the form field secret", async ({ formField }) =>
  formField.field.locator("m3e-secret").evaluate(async (secret: M3eSecretElement) => {
    secret.conceal();
    await secret.updateComplete;
  }),
);
When("the application empties the form field secret placeholder", async ({ formField }) =>
  formField.field.locator('m3e-secret [slot="placeholder"]').evaluate((placeholder) => {
    placeholder.textContent = "";
  }),
);
When(
  "the application changes the form field secret placeholder text to {string}",
  async ({ formField }, text: string) =>
    formField.field.locator('m3e-secret [slot="placeholder"]').evaluate((placeholder, text) => {
      if (placeholder.firstChild instanceof Text) placeholder.firstChild.data = text;
      else placeholder.append(document.createTextNode(text));
    }, text),
);
When("the application removes the form field secret placeholder", async ({ formField }) =>
  formField.field.locator('m3e-secret [slot="placeholder"]').evaluate((placeholder) => placeholder.remove()),
);
When("the application adds the form field secret placeholder", async ({ formField }) =>
  formField.field.locator("m3e-secret").evaluate((secret) => {
    const placeholder = document.createElement("span");
    placeholder.slot = "placeholder";
    placeholder.textContent = "Hidden";
    secret.append(placeholder);
  }),
);
When("the application reassigns the form field secret placeholder", async ({ formField }) =>
  formField.field.locator('m3e-secret [slot="placeholder"]').evaluate((placeholder: HTMLElement) => {
    placeholder.slot = "";
  }),
);

When("the application wraps the form field control in a secret with a placeholder", async ({ formField }) =>
  formField.field.evaluate((field) => {
    const control = field.querySelector("input");
    if (!control) throw new Error("Form field control is missing.");
    const secret = document.createElement("m3e-secret");
    const placeholder = document.createElement("span");
    placeholder.slot = "placeholder";
    placeholder.textContent = "Hidden";
    secret.append(placeholder, control);
    field.append(secret);
  }),
);
When("the application unwraps the form field control from the secret", async ({ formField }) =>
  formField.field.evaluate((field) => {
    const secret = field.querySelector("m3e-secret");
    const control = secret?.querySelector("input");
    if (!secret || !control) throw new Error("Secret-wrapped control is missing.");
    field.append(control);
    secret.remove();
  }),
);

Given("a form field with a labelled {string} for autofill", ({ formField }, control: string) => {
  const markup =
    control === "textarea"
      ? '<textarea id="field-control" autocomplete="street-address"></textarea>'
      : '<input id="field-control" autocomplete="name">';
  formField.html = `<m3e-form-field><label slot="label" for="field-control">Name</label>${markup}</m3e-form-field>`;
});
When("the application observes form field autofill events", async ({ formField }) =>
  formField.field.evaluate((field) => {
    field.setAttribute("data-autofill-events", "0");
    field.addEventListener("autofill", () => {
      field.setAttribute("data-autofill-events", String(Number(field.getAttribute("data-autofill-events")) + 1));
    });
  }),
);
When("the browser autofills the form field control without an input event", async ({ formField }) =>
  formField.autofill.forceAutofill('document.querySelector("#field-control")', "Ada", true),
);
Then("the form field does not expose its internal autofill event", async ({ formField }) =>
  expect(formField.field).toHaveAttribute("data-autofill-events", "0"),
);
When("the browser clears the form field control's autofill state and value", async ({ formField }) =>
  formField.autofill.forceAutofill('document.querySelector("#field-control")', "", false),
);

Given("an external autofill monitor for the form field control", ({ formField }) => {
  formField.html += '<m3e-autofill id="external-monitor" for="field-control"></m3e-autofill>';
});
When("the application observes the external autofill monitor", async ({ formField, page }) => {
  const monitor = page.locator("#external-monitor");
  await expect
    .poll(() =>
      formField.field.locator("m3e-autofill").evaluate((internal: M3eAutofillElement) => internal.control?.id),
    )
    .toBe("field-control");
  await expect
    .poll(() => monitor.evaluate((external: M3eAutofillElement) => external.control?.id))
    .toBe("field-control");
  await monitor.evaluate((external) => {
    external.addEventListener("autofill", (e) => {
      if (!(e instanceof CustomEvent)) throw new Error("Expected an autofill event.");
      const events = JSON.parse(external.getAttribute("data-events") ?? "[]") as boolean[];
      events.push(e.detail.isAutofilled);
      external.setAttribute("data-events", JSON.stringify(events));
    });
  });
});
Then("the external autofill monitor reports {string}", async ({ page }, events: string) =>
  expect(page.locator("#external-monitor")).toHaveAttribute("data-events", `[${events}]`),
);

Given(
  "a form field with a labelled {string} placeholder in {string}",
  ({ formField }, control: string, placement: string) => {
    const markup =
      control === "textarea"
        ? '<textarea id="field-control" placeholder="Enter a name"></textarea>'
        : '<input id="field-control" placeholder="Enter a name">';
    formField.html = `<m3e-form-field>
      <label slot="label" for="field-control">Name</label>
      ${placement === "nested" ? `<div>${markup}</div>` : markup}
    </m3e-form-field>`;
  },
);
Given("a form field labelled {string} with an always-floating label", ({ formField }, label: string) => {
  formField.html = formField.markup(label, 'float-label="always"');
});
Then("the form field label uses the floating font size", async ({ formField, page }) => {
  formField.floatingFontSize = await formField.field
    .locator(".label")
    .evaluate((element) => getComputedStyle(element).fontSize);
  expect(Number.parseFloat(formField.floatingFontSize)).toBeLessThan(
    await page.locator("body").evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize)),
  );
});
Then("the form field label retains its floating font size", async ({ formField }) =>
  expect(formField.field.locator(".label")).toHaveCSS("font-size", formField.floatingFontSize),
);
Then("the outline notch matches the label {string}", async ({ formField }, label: string) => {
  await expect(formField.field.locator(".pseudo-label")).toHaveText(label);
  formField.notchWidth = await formField.field
    .locator(".outline-notch")
    .evaluate((element) => element.getBoundingClientRect().width);
  expect(formField.notchWidth).toBeGreaterThan(0);
});
When("the application changes the form field label to {string}", async ({ formField }, label: string) =>
  formField.field.locator('[slot="label"]').evaluate((element, value) => {
    if (!element.firstChild) throw new Error("Missing form field label text node");
    element.firstChild.nodeValue = value;
  }, label),
);
Then("the outline notch matches the label {string} and is wider", async ({ formField }, label: string) => {
  await expect(formField.field.locator(".pseudo-label")).toHaveText(label);
  await expect
    .poll(() => formField.field.locator(".outline-notch").evaluate((element) => element.getBoundingClientRect().width))
    .toBeGreaterThan(formField.notchWidth);
});
When("the application removes the form field label", async ({ formField }) =>
  formField.field.locator('[slot="label"]').evaluate((label) => label.remove()),
);
Then("the outline notch label is empty", async ({ formField }) =>
  expect(formField.field.locator(".pseudo-label-text")).toHaveText(""),
);
Then("the outline notch is hidden", async ({ formField }) =>
  expect(formField.field.locator(".outline-notch")).toBeHidden(),
);
When("the application changes the form field variant to {string}", async ({ formField }, variant: string) =>
  formField.field.evaluate((element, value) => element.setAttribute("variant", value), variant),
);

Given("a disabled form field control", ({ formField }) => {
  formField.html = formField.markup("Disabled field", "", "disabled");
});
Then("the form field control is disabled", async ({ formField }) => expect(formField.control).toBeDisabled());
Then("the form field control is not focused", async ({ formField }) => expect(formField.control).not.toBeFocused());

Given("a read-only form field control with value {string}", ({ formField }, value: string) => {
  formField.html = formField.markup("Readonly field", "", `readonly value="${value}"`);
});
Then("the form field control is enabled and read-only", async ({ formField }) => {
  await expect(formField.control).toBeEnabled();
  await expect(formField.control).toHaveAttribute("readonly", "");
});
When("the user types {string} in the form field control", async ({ page }, text: string) => page.keyboard.type(text));
Then("the form field control value is {string}", async ({ formField }, value: string) =>
  expect(formField.control).toHaveValue(value),
);
Then("the form field is marked disabled", async ({ formField }) =>
  expect.poll(() => formField.state("disabled")).toBe(true),
);
When("the application enables the form field control", async ({ formField }) =>
  formField.control.evaluate((element: HTMLInputElement) => {
    element.disabled = false;
  }),
);
Then("the form field is not marked disabled", async ({ formField }) =>
  expect.poll(() => formField.state("disabled")).toBe(false),
);
When("the application makes the form field control read-only", async ({ formField }) =>
  formField.control.evaluate((element: HTMLInputElement) => {
    element.readOnly = true;
  }),
);
Then("the form field is marked read-only", async ({ formField }) =>
  expect.poll(() => formField.state("readonly")).toBe(true),
);
When("the application makes the form field control editable", async ({ formField }) =>
  formField.control.evaluate((element: HTMLInputElement) => {
    element.readOnly = false;
  }),
);
Then("the form field is not marked read-only", async ({ formField }) =>
  expect.poll(() => formField.state("readonly")).toBe(false),
);

Given("a form field with an interactive suffix", ({ formField }) => {
  formField.html = formField.markup(
    "Name",
    "",
    "",
    '<button slot="suffix" type="button" onclick="this.dataset.clicks = String(Number(this.dataset.clicks || 0) + 1)">Clear</button>',
  );
});
When("the user activates the form field suffix", async ({ formField }) =>
  formField.field.getByRole("button", { name: "Clear" }).click(),
);
Then("the form field suffix is focused", async ({ formField }) =>
  expect(formField.field.getByRole("button", { name: "Clear" })).toBeFocused(),
);
Then("the form field suffix action is invoked once", async ({ formField }) =>
  expect(formField.field.getByRole("button", { name: "Clear" })).toHaveAttribute("data-clicks", "1"),
);

Given(
  "an {string} form field with a {word} textarea and adornments in {word} at density {int}",
  ({ formField }, variant: string, placement: string, direction: string, density: number) => {
    const lineHeight = placement === "nested" ? "normal" : "24px";
    const control = `<textarea id="field-control" rows="1" style="line-height:${lineHeight}"></textarea>`;
    formField.html = `<m3e-form-field variant="${variant}" float-label="always" dir="${direction}"
        style="--m3e-form-field-line-height:24px;--md-sys-density-scale:${density};transform:scale(1.25);transform-origin:top left">
      <label slot="label" for="field-control">Notes</label>
      <button slot="prefix" type="button" style="width:40px;height:40px">P</button>
      <span slot="prefix-text">Prefix</span>
      ${placement === "nested" ? `<div>${control}</div>` : control}
      <span slot="suffix-text">Suffix</span>
      <button slot="suffix" type="button" style="width:40px;height:40px">S</button>
    </m3e-form-field>`;
  },
);
Then("the form field adornments align with the first textarea line", async ({ formField }) => {
  await expect
    .poll(() =>
      formField.field.evaluate((field) => {
        const control = field.querySelector("textarea")!;
        const style = getComputedStyle(control);
        const base = field.shadowRoot!.querySelector<HTMLElement>(".base")!;
        const scale = base.getBoundingClientRect().height / parseFloat(getComputedStyle(base).height);
        let lineHeight = parseFloat(style.lineHeight);
        if (Number.isNaN(lineHeight)) {
          const probe = document.createElement("textarea");
          probe.rows = 1;
          probe.style.cssText = `position:fixed;visibility:hidden;padding:0;border:0;margin:0;font:${style.font};line-height:normal`;
          document.body.appendChild(probe);
          lineHeight = probe.getBoundingClientRect().height;
          probe.remove();
        }
        const lineCenter =
          control.getBoundingClientRect().top +
          (parseFloat(style.borderTopWidth) + parseFloat(style.paddingTop) + lineHeight / 2) * scale;
        const root = field.shadowRoot!;
        return Math.max(
          ...[".prefix", ".prefix-text", ".suffix-text", ".suffix"].map((selector) => {
            const rect = root.querySelector(selector)!.getBoundingClientRect();
            return Math.abs(rect.top + rect.height / 2 - lineCenter);
          }),
        );
      }),
    )
    .toBeLessThan(1);
});
When("the form field direction changes to {string}", async ({ formField }, direction: string) =>
  formField.field.evaluate((field, value) => field.setAttribute("dir", value), direction),
);
Then("the native textarea has {int} pixels of vertical spacing", async ({ formField }, spacing: number) => {
  await expect
    .poll(() =>
      formField.field.evaluate((field) => {
        const control = field.querySelector("textarea")!;
        const style = getComputedStyle(control);
        const base = field.shadowRoot!.querySelector<HTMLElement>(".base")!;
        const baseRect = base.getBoundingClientRect();
        const scale = baseRect.height / parseFloat(getComputedStyle(base).height);
        const rect = control.getBoundingClientRect();
        return {
          top: (rect.top - baseRect.top) / scale + parseFloat(style.borderTopWidth) + parseFloat(style.paddingTop),
          bottom:
            (baseRect.bottom - rect.bottom) / scale +
            parseFloat(style.borderBottomWidth) +
            parseFloat(style.paddingBottom),
        };
      }),
    )
    .toEqual({ top: spacing, bottom: spacing });
});
When("the form field textarea grows", async ({ formField }) => {
  await formField.field.locator("textarea").evaluate((control: HTMLTextAreaElement) => {
    control.rows = 5;
    control.style.height = "160px";
  });
});
When("the form field textarea is replaced with an input", async ({ formField }) => {
  await formField.field.locator("textarea").evaluate((control) => {
    const input = document.createElement("input");
    input.id = control.id;
    if (control.parentElement?.localName === "m3e-form-field") control.replaceWith(input);
    else control.parentElement?.replaceWith(input);
  });
});
Then("the form field adornments are centered on the input", async ({ formField }) => {
  await expect.poll(() => formField.state("with-textarea")).toBe(false);
  const alignment = await formField.field.evaluate((field) => {
    const root = field.shadowRoot!;
    const center = (selector: string) => {
      const rect = root.querySelector(selector)!.getBoundingClientRect();
      return rect.top + rect.height / 2;
    };
    return {
      prefix: Math.abs(center(".prefix") - center(".base")),
      suffix: Math.abs(center(".suffix") - center(".base")),
      prefixText: Math.abs(center(".prefix-text") - center(".input")),
      suffixText: Math.abs(center(".suffix-text") - center(".input")),
    };
  });
  expect(Math.max(...Object.values(alignment))).toBeLessThan(1);
});

Then("the form field suffix has a trailing inset of {int} pixels", async ({ formField }, inset: number) => {
  await expect
    .poll(() =>
      formField.field.evaluate((field) =>
        parseFloat(getComputedStyle(field.shadowRoot!.querySelector(".suffix")!).marginInlineEnd),
      ),
    )
    .toBe(inset);
});

Given("a form field with a hint", ({ formField }) => {
  formField.html = formField.markup(
    "Username",
    'hide-subscript="never"',
    "",
    '<span slot="hint">Use at least 4 characters</span>',
  );
});
Then("the form field hint is visible", async ({ formField }) => expect(formField.field.locator(".hint")).toBeVisible());
Then("the form field control is described by {string}", async ({ formField }, text: string) =>
  expect(formField.control).toHaveAccessibleDescription(new RegExp(text)),
);

Given("a form field with a hint and a consumer description", ({ formField }) => {
  formField.html = `<span id="external-description">External guidance</span>${formField.markup(
    "Username",
    'hide-subscript="never"',
    'aria-describedby="external-description"',
    '<span slot="hint">Use at least 4 characters</span>',
  )}`;
});
When("the application changes the form field hint to {string}", async ({ formField }, hint: string) =>
  formField.field.locator('[slot="hint"]').evaluate((element, text) => {
    element.textContent = text;
  }, hint),
);
Then("the form field control is not described by {string}", async ({ formField }, text: string) =>
  expect(formField.control).not.toHaveAccessibleDescription(new RegExp(text)),
);
When("the application moves the form field to another parent", async ({ formField }) =>
  formField.field.evaluate((element) => {
    const destination = document.querySelector("#field-destination");
    if (!destination) throw new Error("Missing form field destination");
    destination.append(element);
  }),
);
When("the application replaces the form field control with a separately described control", async ({ formField }) =>
  formField.control.evaluate((element) => {
    const destination = document.querySelector("#removed-controls");
    if (!destination) throw new Error("Missing removed control destination");
    const replacement = document.createElement("input");
    replacement.id = "field-control";
    replacement.setAttribute("aria-describedby", "external-description");
    element.replaceWith(replacement);
    element.id = "old-control";
    destination.append(element);
  }),
);
Then("the new form field control is described by {string}", async ({ formField }, text: string) =>
  expect(formField.control).toHaveAccessibleDescription(new RegExp(text)),
);
Then("the removed form field control is described only by {string}", async ({ page }, text: string) => {
  const control = page.locator("#old-control");
  await expect(control).toHaveAccessibleDescription(text);
  await expect(control).toHaveAttribute("aria-describedby", "external-description");
});

Given("a form field with an always-hidden hint", ({ formField }) => {
  formField.html = formField.markup(
    "Hidden hint field",
    'hide-subscript="always"',
    "",
    '<span slot="hint">Hint text</span>',
  );
});
Then("the form field subscript is not displayed", async ({ formField }) =>
  expect.poll(() => formField.subscriptStyle()).toEqual({ display: "none", opacity: "1" }),
);

Given("a required form field with automatic subscript", ({ formField }) => {
  formField.html = formField.requiredMarkup('hide-subscript="auto"');
});
Then("the form field subscript is transparent", async ({ formField }) =>
  expect.poll(() => formField.subscriptStyle()).toMatchObject({ display: "flex", opacity: "0" }),
);
Then("the form field subscript is opaque", async ({ formField }) =>
  expect.poll(() => formField.subscriptStyle()).toMatchObject({ opacity: "1" }),
);
Then("the form field control is invalid", async ({ formField }) =>
  expect(formField.control).toHaveAttribute("aria-invalid", "true"),
);
Then("the form field error is visible", async ({ formField }) =>
  expect(formField.field.locator(".error")).toBeVisible(),
);

Given("a required form field with hint and error", ({ formField }) => {
  formField.html = formField.requiredMarkup('hide-subscript="never"');
});
Then("the form field hint is hidden", async ({ formField }) => expect(formField.field.locator(".hint")).toBeHidden());
Then("the form field control is valid", async ({ formField }) =>
  expect(formField.control).not.toHaveAttribute("aria-invalid", "true"),
);
Then("the form field error is hidden", async ({ formField }) => expect(formField.field.locator(".error")).toBeHidden());

Given("a required form field without an error message", ({ formField }) => {
  formField.html = formField.markup("Required field", 'hide-subscript="never"', "required");
});
Then("the native validation message is visible and describes the control", async ({ formField }) => {
  formField.nativeValidationMessage = await formField.control.evaluate(
    (element: HTMLInputElement) => element.validationMessage,
  );
  expect(formField.nativeValidationMessage).not.toBe("");
  await expect(formField.field.locator(".error")).toBeVisible();
  await expect(formField.field.locator(".error")).toHaveText(formField.nativeValidationMessage);
  await expect(formField.control).toHaveAccessibleDescription(formField.nativeValidationMessage);
});
Then("the native validation message no longer describes the control", async ({ formField }) =>
  expect(formField.control).not.toHaveAccessibleDescription(formField.nativeValidationMessage),
);

Given("a form field with a manually forced error", ({ formField }) => {
  formField.html = formField.markup(
    "Reference",
    'error hide-subscript="never"',
    "",
    '<span slot="error">Reference is invalid</span>',
  );
});
Then("the form field control fails native validity", async ({ formField }) =>
  expect(await formField.control.evaluate((element: HTMLInputElement) => element.checkValidity())).toBe(false),
);
When("the application clears the form field error", async ({ formField }) =>
  formField.field.evaluate((element) => element.removeAttribute("error")),
);
Then("the form field control passes native validity", async ({ formField }) =>
  expect(await formField.control.evaluate((element: HTMLInputElement) => element.checkValidity())).toBe(true),
);

Given("a form field with an error message", ({ formField }) => {
  formField.html = formField.markup(
    "Reference",
    'hide-subscript="never"',
    "",
    '<span slot="error">Reference is invalid</span>',
  );
});
When("the application forces a form field error", async ({ formField }) =>
  formField.field.evaluate((element) => element.setAttribute("error", "")),
);
Then("the form field native validation message is {string}", async ({ formField }, message: string) =>
  expect.poll(() => formField.control.evaluate((element: HTMLInputElement) => element.validationMessage)).toBe(message),
);

Given("a read-only {word} form field with an error message", ({ formField }, control: string) => {
  if (control !== "input" && control !== "textarea") throw new Error(`Unknown form field control: ${control}`);
  const element =
    control === "input" ? '<input id="field-control" readonly>' : '<textarea id="field-control" readonly></textarea>';
  formField.html = `<m3e-form-field>
    <label slot="label" for="field-control">Reference</label>
    ${element}
    <span slot="error">Reference is invalid</span>
  </m3e-form-field>`;
});

When("the application sets the control's custom validity to {string}", async ({ formField }, message: string) =>
  formField.control.evaluate((element: HTMLInputElement, text) => element.setCustomValidity(text), message),
);
When("the application changes the form field hint text node to {string}", async ({ formField }, hint: string) =>
  formField.field.locator('[slot="hint"]').evaluate((element, text) => {
    if (!element.firstChild) throw new Error("Missing hint text node");
    element.firstChild.nodeValue = text;
  }, hint),
);

Given("a form field without a hint", ({ formField }) => {
  formField.html = formField.markup("Name", 'hide-subscript="never"');
});
When("the application adds a(n) {string} slot with text {string}", async ({ formField }, slot: string, text: string) =>
  formField.field.evaluate(
    (element, options) => {
      if (options.slot !== "hint" && options.slot !== "error")
        throw new Error(`Unknown subscript slot: ${options.slot}`);
      const content = document.createElement("span");
      content.slot = options.slot;
      content.textContent = options.text;
      element.append(content);
    },
    { slot, text },
  ),
);
Then("the form field hint displays {string}", async ({ formField }, text: string) => {
  await expect(formField.field.locator(".hint")).toBeVisible();
  await expect(formField.field.locator('[slot="hint"]')).toBeVisible();
  await expect(formField.field.locator('[slot="hint"]')).toHaveText(text);
});
When(
  "the application replaces the {string} slot with text {string}",
  async ({ formField }, slot: string, text: string) =>
    formField.field.locator(`[slot="${slot}"]`).evaluate(
      (element, options) => {
        const content = document.createElement("span");
        content.slot = options.slot;
        content.textContent = options.text;
        element.replaceWith(content);
      },
      { slot, text },
    ),
);
When("the application removes the {string} slot", async ({ formField }, slot: string) =>
  formField.field.locator(`[slot="${slot}"]`).evaluate((element) => element.remove()),
);
Then("the form field error displays {string}", async ({ formField }, text: string) => {
  await expect(formField.field.locator(".error")).toBeVisible();
  await expect(formField.field.locator('[slot="error"]')).toBeVisible();
  await expect(formField.field.locator('[slot="error"]')).toHaveText(text);
});
When("the application changes the form field error text node to {string}", async ({ formField }, error: string) =>
  formField.field.locator('[slot="error"]').evaluate((element, text) => {
    if (!element.firstChild) throw new Error("Missing error text node");
    element.firstChild.nodeValue = text;
  }, error),
);
Given("an invalid and a valid form field with the same error text", ({ formField }) => {
  formField.html = `${formField.markup("First", 'error hide-subscript="never"', "", '<span slot="error">Shared error</span>')}
    <m3e-form-field id="valid-field"><input aria-label="Second"><span slot="error">Shared error</span></m3e-form-field>`;
});
When("the application removes the valid form field", async ({ page }) =>
  page.locator("#valid-field").evaluate((element) => element.remove()),
);

Given("a required form field with identical hint and error text", ({ formField }) => {
  formField.html = formField.markup(
    "Required field",
    'hide-subscript="never"',
    "required",
    '<span slot="hint">Shared guidance</span><span slot="error">Shared guidance</span>',
  );
});

Given("a required form field in a form", ({ formField }) => {
  formField.html = `<form id="form">${formField.requiredMarkup('hide-subscript="never"')}</form>`;
});
When("the application resets the form", async ({ page }) =>
  page.locator("#form").evaluate((form: HTMLFormElement) => form.reset()),
);

Given("the form field is inside a form", ({ formField }) => {
  formField.html = `<form id="form">${formField.html}</form>`;
});

Given("a form field with a manually forced error and a read-only control", ({ formField }) => {
  formField.html = formField.markup("Reference", "error", "readonly", '<span slot="error">Reference is invalid</span>');
});

Given("a required form field", ({ formField }) => {
  formField.html = formField.markup("Name", "", "required");
});
Then("the form field is marked required", async ({ formField }) =>
  expect.poll(() => formField.state("required")).toBe(true),
);
Then("the required marker is visible and hidden from assistive technology", async ({ formField }) => {
  await expect(formField.field.locator(".required-marker")).toBeVisible();
  await expect(formField.field.locator(".required-marker")).toHaveAttribute("aria-hidden", "true");
});

Given("a required form field with the required marker hidden", ({ formField }) => {
  formField.html = formField.markup("Name", "hide-required-marker", "required");
});
Then("the form field has no required marker", async ({ formField }) =>
  expect(formField.field.locator(".required-marker")).toHaveCount(0),
);
Then("the form field control is required", async ({ formField }) =>
  expect(formField.control).toHaveAttribute("required", ""),
);

Given("an optional form field", ({ formField }) => {
  formField.html = formField.markup("Name");
});
Then("the form field is not marked required", async ({ formField }) =>
  expect.poll(() => formField.state("required")).toBe(false),
);
When("the application makes the form field control required", async ({ formField }) =>
  formField.control.evaluate((element: HTMLInputElement) => {
    element.required = true;
  }),
);
When("the application makes the form field control optional", async ({ formField }) =>
  formField.control.evaluate((element: HTMLInputElement) => {
    element.required = false;
  }),
);

When("a form field reconnects before its first render", async ({ formField, page }) => {
  await formField.render();
  const result = await page.evaluate(async () => {
    const errors: string[] = [];
    const onError = (e: ErrorEvent) => errors.push(e.message);
    window.addEventListener("error", onError);
    try {
      const field: M3eFormFieldElement = document.createElement("m3e-form-field");
      field.innerHTML = '<label slot="label" for="field-control">Name</label><input id="field-control">';
      document.body.append(field);
      const rendered = Boolean(field.shadowRoot?.querySelector(".base"));
      field.remove();
      document.body.append(field);
      await field.updateComplete;
      return { rendered, errors };
    } finally {
      window.removeEventListener("error", onError);
    }
  });
  expect(result.rendered).toBe(false);
  expect(result.errors).toEqual([]);
});
Then("the form field control is monitored for autofill", async ({ formField }) =>
  expect(formField.control).toHaveClass(/m3e-autofill-monitored/),
);
When("the application changes the form field label and hint while disconnected", async ({ formField }) =>
  formField.field.evaluate((element) => {
    const parent = element.parentNode;
    const label = element.querySelector('[slot="label"]');
    const hint = element.querySelector('[slot="hint"]');
    if (!parent || !label || !hint) throw new Error("Missing form field parent, label, or hint");
    element.remove();
    label.textContent = "Account";
    hint.textContent = "Updated help";
    parent.appendChild(element);
  }),
);
When("the application changes the form field error while disconnected", async ({ formField }) =>
  formField.field.evaluate((element) => {
    const parent = element.parentNode;
    const error = element.querySelector('[slot="error"]');
    if (!parent || !error) throw new Error("Missing form field parent or error");
    element.remove();
    error.textContent = "Updated error";
    parent.appendChild(element);
  }),
);
When("the application replaces the form field control", async ({ formField }) =>
  formField.control.evaluate((element) => {
    const destination = document.querySelector("#removed-controls");
    if (!destination) throw new Error("Missing removed control destination");
    const replacement = document.createElement("input");
    replacement.id = "field-control";
    element.replaceWith(replacement);
    element.id = "old-control";
    destination.append(element);
  }),
);
Then("the removed form field control is not described by {string}", async ({ page }, text: string) =>
  expect(page.locator("#old-control")).not.toHaveAccessibleDescription(new RegExp(text)),
);
Then("the new form field control is focused", async ({ formField }) => expect(formField.control).toBeFocused());
Then("the removed form field control is no longer monitored for autofill", async ({ page }) =>
  expect(page.locator("#old-control")).not.toHaveClass(/m3e-autofill-monitored/),
);
When("the application moves the form field into a shadow root", async ({ formField, page }) => {
  await page.evaluate(() => {
    const host = document.createElement("div");
    host.id = "field-shadow-host";
    host.attachShadow({ mode: "open" });
    document.body.append(host);
  });
  await formField.field.evaluate((element) => {
    const root = document.querySelector("#field-shadow-host")?.shadowRoot;
    if (!root) throw new Error("Missing form field shadow root");
    root.append(element);
  });
});
Then("the original document has no form field description", async ({ page }) =>
  expect(page.locator("body > .m3e-describedby-message-container")).toHaveCount(0),
);
Then("the original shadow root has no form field description", async ({ page }) =>
  expect
    .poll(() =>
      page
        .locator("#field-shadow-host")
        .evaluate((host) => host.shadowRoot?.querySelectorAll(".m3e-describedby-message-container").length),
    )
    .toBe(0),
);

Given("a required form field in two forms", ({ formField }) => {
  formField.html = `<form id="first-form">${formField.requiredMarkup('hide-subscript="never"')}</form>
    <form id="second-form"></form>`;
});
When("the application moves the form field to the second form", async ({ formField }) =>
  formField.field.evaluate((element) => {
    const form = document.querySelector("#second-form");
    if (!form) throw new Error("Missing second form");
    form.append(element);
  }),
);
When("the application resets the first form", async ({ page }) =>
  page.locator("#first-form").evaluate(async (form: HTMLFormElement) => {
    form.reset();
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  }),
);
When("the application resets the second form", async ({ page }) =>
  page.locator("#second-form").evaluate((form: HTMLFormElement) => form.reset()),
);

Given("an inline {string} with an adjacent button", async ({ render }, element: string) => {
  await render(`<div style="width: 600px"><${element} id="ready-field" label="Example"></${element}>
    <m3e-button id="ready-button">Action</m3e-button></div>`);
});
Then("the ready-made field has an inline-block host", async ({ page }) => {
  await expect(page.locator("#ready-field")).toHaveCSS("display", "inline-block");
});
Then("the ready-made field is vertically aligned with the button", async ({ page }) => {
  await expect
    .poll(async () => {
      const field = await page.locator("#ready-field").boundingBox();
      const button = await page.locator("#ready-button").boundingBox();
      if (!field || !button) throw new Error("Ready-made field or button is not visible.");
      return Math.abs(field.y + field.height / 2 - (button.y + button.height / 2));
    })
    .toBeLessThan(2);
});
Then("the ready-made field and its form field are {int} pixels wide", async ({ page }, width: number) => {
  const field = page.locator("#ready-field");
  await expect(field).toHaveCSS("width", `${width}px`);
  await expect(field.locator("m3e-form-field")).toHaveCSS("width", `${width}px`);
});
When("the ready-made field width is limited to {int} pixels", async ({ page }, width: number) => {
  await page.locator("#ready-field").evaluate((field: HTMLElement, value) => {
    field.style.maxWidth = `${value}px`;
  }, width);
});
When("the ready-made field is displayed as a grid", async ({ page }) => {
  await page.locator("#ready-field").evaluate((field: HTMLElement) => {
    field.style.display = "grid";
  });
});
When("the ready-made field is placed in a {int} pixel wide flex container", async ({ page }, width: number) => {
  await page.locator("#ready-field").evaluate((field: HTMLElement, value) => {
    const container = field.parentElement;
    if (!container) throw new Error("Ready-made field has no container.");
    container.style.display = "flex";
    container.style.width = `${value}px`;
    field.style.display = "";
    field.style.maxWidth = "";
  }, width);
  await page.locator("#ready-button").evaluate((button: HTMLElement) => {
    button.style.display = "none";
  });
});
