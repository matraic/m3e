import { createBdd } from "playwright-bdd";

import type { M3eTextFieldElement } from "@m3e/web/text-field";

import { expect } from "../fixtures";
import { test } from "./text-field.steps";

export { test };
const { Given, When, Then } = createBdd(test);

function secretFieldMarkup(attributes = "") {
  return `<form id="text-form"><m3e-text-field label="Account number" name="account" value="0000 1234"
    secret secret-variant="none" secret-placeholder="•••• 1234" clearable ${attributes}></m3e-text-field></form>`;
}

Given("a text field with secret content", ({ textField }) => {
  textField.markup = secretFieldMarkup();
});
Then("the secret text field is concealed", async ({ textField }) => {
  await expect(textField.field).toHaveJSProperty("secretRevealed", false);
  await expect(textField.input).toBeHidden();
  await expect(textField.input).toHaveJSProperty("inert", true);
  await expect(textField.field.getByText("•••• 1234", { exact: true })).toBeVisible();
  await expect(textField.field.getByRole("button", { name: "Show secret", exact: true })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await expect(textField.field.getByRole("button", { name: "Clear", exact: true })).toHaveCount(0);
});
Then("the secret text field value and form data are {string}", async ({ textField }, value: string) => {
  await expect(textField.field).toHaveJSProperty("value", value);
  expect(await textField.form.evaluate((form: HTMLFormElement) => new FormData(form).get("account"))).toBe(value);
});
When("the user reveals the secret text field", async ({ textField, page }) => {
  await textField.field.getByRole("button", { name: "Show secret", exact: true }).focus();
  await page.keyboard.press("Enter");
});
Then("the secret text field is revealed", async ({ textField }) => {
  await expect(textField.field).toHaveJSProperty("secretRevealed", true);
  await expect(textField.input).toBeVisible();
  await expect(textField.input).toHaveJSProperty("inert", false);
  await expect(textField.field.getByRole("button", { name: "Hide secret", exact: true })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
});
When("the user edits the revealed secret text field", async ({ textField }) => {
  await textField.input.fill("0000 5678");
});
When("the user conceals the secret text field", async ({ textField }) => {
  await textField.field.getByRole("button", { name: "Hide secret", exact: true }).click();
});
When("the secret text field form is reset and submitted", async ({ textField }) => {
  await textField.form.evaluate(async (form: HTMLFormElement) => {
    const field = form.querySelector("m3e-text-field");
    if (!field) throw new Error("Secret text field is missing.");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      form.setAttribute("data-submitted", String(new FormData(form).get("account")));
    });
    form.reset();
    await field.updateComplete;
    form.requestSubmit();
  });
});
Then("the secret text field form submitted {string}", async ({ textField }, value: string) => {
  await expect(textField.form).toHaveAttribute("data-submitted", value);
  await expect(textField.field).toHaveJSProperty("value", value);
});

Given("an empty secret text field that loads a required value", ({ textField }) => {
  textField.markup = `<form id="text-form"><m3e-text-field label="Account number" name="account"
    secret secret-placeholder="•••• 1234" clearable></m3e-text-field>
    <button type="reset">Reset</button></form>`;
});
When("the application loads a required secret text field value", async ({ textField }) => {
  await textField.field.evaluate(async (field: M3eTextFieldElement) => {
    if (!field.form) throw new Error("Secret text field form is missing.");
    field.form.addEventListener("reset", () => {
      field.required = false;
      field.secretRevealed = false;
    });
    field.value = "0000 1234";
    field.required = true;
    await field.updateComplete;
  });
});
When("the user clears the secret text field and triggers validation feedback", async ({ textField }) => {
  await textField.field.getByRole("button", { name: "Clear", exact: true }).click();
  await textField.input.focus();
  await textField.input.blur();
  await expect
    .poll(() => textField.field.locator("m3e-form-field").evaluate((field) => field.matches(":state(--invalid)")))
    .toBe(true);
});
When("the user resets the secret text field form", async ({ textField }) => {
  await textField.form.getByRole("button", { name: "Reset", exact: true }).click();
});
Then("the secret text field is valid without validation feedback", async ({ textField }) => {
  await expect.poll(() => textField.field.evaluate((field: M3eTextFieldElement) => field.validity.valid)).toBe(true);
  await expect
    .poll(() => textField.field.locator("m3e-form-field").evaluate((field) => field.matches(":state(--invalid)")))
    .toBe(false);
});

Then("the secret text field label is floating", async ({ textField }) => {
  const formField = textField.field.locator("m3e-form-field");
  await expect(formField).toHaveAttribute("float-label", "auto");
  await expect.poll(() => formField.evaluate((field) => field.matches(":state(--float-label)"))).toBe(true);
});
When("the user edits the revealed secret text field to be empty", async ({ textField }) => {
  await textField.input.fill("");
});
Then("the secret text field label is not floating", async ({ textField }) => {
  const formField = textField.field.locator("m3e-form-field");
  await expect(formField).toHaveAttribute("float-label", "auto");
  await expect.poll(() => formField.evaluate((field) => field.matches(":state(--float-label)"))).toBe(false);
});
When("the application supplies a secret text field value while concealed", async ({ textField }) => {
  await textField.field.evaluate(async (field: M3eTextFieldElement) => {
    field.value = "0000 5678";
    await field.updateComplete;
  });
});

Given("an empty secret text field without replacement content", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Account number" secret></m3e-text-field>`;
});
When("the application sets the secret text field replacement to {string}", async ({ textField }, value: string) => {
  await textField.field.evaluate(async (field: M3eTextFieldElement, value) => {
    field.secretPlaceholder = value;
    await field.updateComplete;
  }, value);
});

Given("a secret text field without replacement content", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Account number" value="0000 1234" secret></m3e-text-field>`;
});
Then("the secret text field has a blackout and an inert input", async ({ textField }) => {
  await expect(textField.field).toHaveJSProperty("secretVariant", "blackout");
  await expect(textField.input).toHaveJSProperty("inert", true);
  const overlay = await textField.field.locator("m3e-secret").evaluate((secret) => {
    const content = secret.shadowRoot?.querySelector(".content.blackout:not([hidden])");
    if (!content) throw new Error("Secret blackout is missing.");
    return getComputedStyle(content, "::after").backgroundColor;
  });
  expect(overlay).not.toBe("rgba(0, 0, 0, 0)");
});
When("the application sets an invalid secret variant", async ({ textField }) => {
  await textField.field.evaluate(async (field: M3eTextFieldElement) => {
    field.setAttribute("secret-variant", "invalid");
    await field.updateComplete;
  });
});

Given("a text field with a generated secret mask", ({ textField }) => {
  textField.markup = `<form id="text-form"><m3e-text-field label="Account" name="account" value="123456789"
    secret secret-variant="none" secret-mask="show-last"></m3e-text-field></form>`;
});
Then("the generated text field secret placeholder is {string}", async ({ textField }, value: string) => {
  await expect(textField.field.locator('m3e-secret [slot="placeholder"]')).toHaveText(value);
});
When("the user edits the generated secret text field", async ({ textField }) => {
  await textField.input.fill("987654321");
});
When(
  "the application changes the generated secret text field value to {string}",
  async ({ textField }, value: string) => {
    await textField.field.evaluate((field: M3eTextFieldElement, value) => {
      field.value = value;
    }, value);
  },
);
When("the application resets the generated secret text field form", async ({ textField }) => {
  await textField.form.evaluate((form: HTMLFormElement) => form.reset());
});

When("the application supplies a custom secret text field formatter", async ({ textField }) => {
  await textField.field.evaluate((field: M3eTextFieldElement) => {
    field.secretMaskFormatter = (value) => `Length: ${value.length}`;
  });
});
When("the application supplies an empty secret text field formatter", async ({ textField }) => {
  await textField.field.evaluate((field: M3eTextFieldElement) => {
    field.secretMaskFormatter = () => "";
  });
});
Then("the generated text field secret placeholder is empty and hides the input", async ({ textField }) => {
  await expect(textField.field.locator('m3e-secret [slot="placeholder"]')).toHaveText("");
  await expect(textField.input).toBeHidden();
});

When("the application sets an invalid secret text field mask", async ({ textField }) => {
  await textField.field.evaluate((field: M3eTextFieldElement) => field.setAttribute("secret-mask", "invalid"));
  await expect(textField.field).toHaveJSProperty("secretMask", "full");
});

When("the application configures secret text field mask counts", async ({ textField }) => {
  await textField.field.evaluate((field: M3eTextFieldElement) => {
    field.secretMask = "show-first-last";
    field.secretMaskLeading = 1;
    field.secretMaskTrailing = 2;
  });
});
When("the application selects a fixed-length full secret mask", async ({ textField }) => {
  await textField.field.evaluate((field: M3eTextFieldElement) => {
    field.secretMask = "full";
    field.secretMaskFixedLength = 5;
  });
});

When("the application defers secret text field reveal", async ({ textField }) => {
  await textField.field.evaluate((field: M3eTextFieldElement) => {
    const events: {
      type: string;
      cancelable: boolean;
      native: boolean;
      ready: boolean;
    }[] = [];
    field.setAttribute("data-secret-requests", "0");
    field.setAttribute("data-secret-edits", "0");
    for (const type of ["input", "change"]) {
      field.addEventListener(type, () => {
        field.setAttribute("data-secret-edits", String(Number(field.getAttribute("data-secret-edits")) + 1));
      });
    }
    for (const type of ["revealing", "revealed", "concealed"] as const) {
      field.addEventListener(type, (e) => {
        events.push({
          type,
          cancelable: e.cancelable,
          native: e.constructor === Event && e.target === field && e.bubbles && e.composed,
          ready: type === "revealing" || field.shadowRoot?.querySelector("input")?.inert === (type === "concealed"),
        });
        field.setAttribute("data-secret-events", JSON.stringify(events));
        if (type === "revealing" && !field.hasAttribute("data-secret-ready")) {
          e.preventDefault();
          if (!field.hasAttribute("data-secret-pending")) {
            field.setAttribute("data-secret-pending", "");
            field.setAttribute("data-secret-requests", String(Number(field.getAttribute("data-secret-requests")) + 1));
          }
        }
      });
    }
  });
});
Then("the secret text field has requested data once", async ({ textField }) => {
  await expect(textField.field).toHaveAttribute("data-secret-requests", "1");
});
When("the application supplies secret text field data", async ({ textField }) => {
  await textField.field.evaluate(async (field: M3eTextFieldElement) => {
    field.setAttribute("data-secret-ready", "");
    field.value = "0000 5678";
    field.secretRevealed = true;
    await field.updateComplete;
  });
});
Then("secret text field lifecycle events describe completed changes without edit events", async ({ textField }) => {
  await expect(textField.field).toHaveAttribute("data-secret-edits", "0");
  const serialized = await textField.field.getAttribute("data-secret-events");
  if (!serialized) throw new Error("Secret field events are missing.");
  const events: {
    type: string;
    cancelable: boolean;
    native: boolean;
    ready: boolean;
  }[] = JSON.parse(serialized);
  expect(events.filter((e) => e.type === "revealed" || e.type === "concealed").map((e) => e.type)).toEqual([
    "revealed",
    "concealed",
  ]);
  expect(events.every((e) => e.native && e.ready)).toBe(true);
  expect(events.filter((e) => e.type === "revealing").map((e) => e.cancelable)).toEqual([true, true, true]);
});
When("the application requests secret text field reveal", async ({ textField }) => {
  await textField.field.evaluate(async (field: M3eTextFieldElement) => {
    field.secretRevealed = true;
    await field.updateComplete;
  });
});

Given("an initially revealed secret text field", ({ textField }) => {
  textField.markup = `<script>
    window.secretStartupEvents = 0;
    document.addEventListener("revealing", () => window.secretStartupEvents++);
    document.addEventListener("revealed", () => window.secretStartupEvents++);
    document.addEventListener("concealed", () => window.secretStartupEvents++);
  </script>${secretFieldMarkup("secret-revealed")}`;
});
Then("the secret text field has not dispatched startup events", async ({ page }) => {
  expect(
    await page.evaluate(() => (window as typeof window & { secretStartupEvents: number }).secretStartupEvents),
  ).toBe(0);
});

Given("an empty required secret text field", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Account number" required secret secret-placeholder="•••• 1234"></m3e-text-field>`;
});
Then("secret text field focus and validation target the reveal control", async ({ textField }) => {
  const result = await textField.field.evaluate((field: M3eTextFieldElement) => {
    field.focus();
    const focused = field.shadowRoot?.activeElement?.id;
    const valid = field.reportValidity();
    const result = {
      focused,
      valid,
      validationFocus: field.shadowRoot?.activeElement?.id,
      missing: field.validity.valueMissing,
    };
    field.blur();
    return { ...result, blurred: field.shadowRoot?.activeElement === null };
  });
  expect(result).toEqual({
    focused: "secret-toggle",
    valid: false,
    validationFocus: "secret-toggle",
    missing: true,
    blurred: true,
  });
});

Then("newly connected secret text fields can be focused and validated immediately", async ({ page }) => {
  const results = await page.evaluate(() =>
    [false, true].map((open) => {
      const field = document.createElement("m3e-text-field");
      field.secret = true;
      field.secretRevealed = open;
      field.required = true;
      document.body.append(field);
      field.focus();
      const focused = field.shadowRoot?.activeElement?.id;
      const valid = field.reportValidity();
      const validationFocus = field.shadowRoot?.activeElement?.id;
      field.blur();
      const blurred = field.shadowRoot?.activeElement === null;
      field.remove();
      return { focused, valid, validationFocus, blurred };
    }),
  );
  expect(results).toEqual([
    { focused: "secret-toggle", valid: false, validationFocus: "secret-toggle", blurred: true },
    { focused: "input", valid: false, validationFocus: "input", blurred: true },
  ]);
});

Given("a secret text field with custom visibility icons", ({ textField }) => {
  textField.markup = secretFieldMarkup().replace(
    "</m3e-text-field>",
    `<span slot="show-secret-icon">Show icon</span><span slot="hide-secret-icon">Hide icon</span>
    <span slot="show-password-icon">Password icon</span></m3e-text-field>`,
  );
});
Then("the secret text field shows the {string} icon", async ({ textField }, icon: string) => {
  await expect(textField.field.locator(`[slot="${icon}-secret-icon"]`)).toBeVisible();
  await expect(textField.field.locator(`[slot="${icon === "show" ? "hide" : "show"}-secret-icon"]`)).toBeHidden();
  await expect(textField.field.locator('[slot="show-password-icon"]')).toBeHidden();
});

Given("a secret text field with a loading indicator", ({ textField }) => {
  textField.markup = secretFieldMarkup().replace(
    "</m3e-text-field>",
    `<span slot="show-secret-icon">Show icon</span>
    <m3e-loading-indicator slot="secret-loading-indicator" aria-hidden="true"></m3e-loading-indicator>
    </m3e-text-field>`,
  );
});
Then("the secret text field shows its custom visibility icon", async ({ textField }) => {
  await expect(textField.field.locator('[slot="show-secret-icon"]')).toBeVisible();
  await expect(textField.field.locator('[slot="secret-loading-indicator"]')).toBeHidden();
});
When("the application starts loading secret text field content", async ({ textField }) => {
  await textField.field.getByRole("button", { name: "Show secret" }).focus();
  await textField.field.evaluate(async (field: M3eTextFieldElement) => {
    const button = field.shadowRoot?.querySelector("#secret-toggle");
    if (!button) throw new Error("Secret toggle is missing.");
    button.setAttribute("data-loading-test", "");
    field.setAttribute("data-loading-requests", "0");
    field.addEventListener("revealing", () => {
      field.setAttribute("data-loading-requests", String(Number(field.getAttribute("data-loading-requests")) + 1));
    });
    field.secretLoading = true;
    await field.updateComplete;
  });
});
Then("the secret text field shows its loading indicator and retains button focus", async ({ textField }) => {
  const button = textField.field.getByRole("button", { name: "Show secret" });
  await expect(textField.field).toHaveAttribute("secret-loading", "");
  await expect(button).toHaveAttribute("aria-busy", "true");
  await expect(button).toHaveAttribute("aria-disabled", "true");
  await expect(button).toHaveAttribute("data-loading-test", "");
  await expect(button).toBeFocused();
  await expect(textField.field.locator('[slot="secret-loading-indicator"]')).toBeVisible();
  await expect(textField.field.locator('[slot="show-secret-icon"]')).toBeHidden();
  await expect(textField.field.getByText("•••• 1234", { exact: true })).toBeVisible();
});
Then("the secret loading indicator uses its own color", async ({ textField, page }) => {
  const indicator = textField.field.locator('m3e-loading-indicator[slot="secret-loading-indicator"]');
  await page.evaluate(() => {
    const reference = document.createElement("m3e-loading-indicator");
    reference.id = "reference-loading-indicator";
    document.body.append(reference);
  });
  const reference = page.locator("#reference-loading-indicator .active-indicator");
  await expect(reference).toBeVisible();
  const activeIndicator = indicator.locator(".active-indicator");
  await expect(activeIndicator).toHaveCSS(
    "background-color",
    await reference.evaluate((el) => getComputedStyle(el).backgroundColor),
  );

  await textField.field.evaluate((field) => {
    field.style.setProperty("--m3e-loading-indicator-active-indicator-color", "rgb(12, 34, 56)");
  });
  await expect(activeIndicator).toHaveCSS("background-color", "rgb(12, 34, 56)");
});
Then("the secret loading indicator can be removed and restored", async ({ textField, page }) => {
  await textField.field.evaluate((field) => {
    const indicator = field.querySelector('[slot="secret-loading-indicator"]');
    if (!indicator) throw new Error("Secret loading indicator is missing.");
    document.body.append(indicator);
  });
  await expect(textField.field.locator('[slot="show-secret-icon"]')).toBeVisible();
  await textField.field.evaluate((field) => {
    const indicator = document.querySelector('body > [slot="secret-loading-indicator"]');
    if (!indicator) throw new Error("Secret loading indicator is missing.");
    field.append(indicator);
  });
  await expect(textField.field.locator('[slot="secret-loading-indicator"]')).toBeVisible();
  await expect(page.getByRole("button", { name: "Show secret" })).toBeFocused();
});
When("the user attempts to reveal the loading secret text field", async ({ textField, page }) => {
  const button = textField.field.getByRole("button", { name: "Show secret" });
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  const box = await button.boundingBox();
  if (!box) throw new Error("Secret toggle is not visible.");
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
});
Then("the secret text field remains concealed without a toggle request", async ({ textField }) => {
  await expect(textField.field).toHaveJSProperty("secretRevealed", false);
  await expect(textField.field).toHaveAttribute("data-loading-requests", "0");
  await expect(textField.field.getByRole("button", { name: "Show secret" })).toBeFocused();
});
When("the application finishes loading secret text field content", async ({ textField }) => {
  await textField.field.evaluate(async (field: M3eTextFieldElement) => {
    field.value = "0000 5678";
    field.secretLoading = false;
    field.secretRevealed = true;
    await field.updateComplete;
  });
});
Then("the secret text field loading state is cleared", async ({ textField }) => {
  const button = textField.field.locator("#secret-toggle");
  await expect(textField.field).not.toHaveAttribute("secret-loading");
  await expect(button).not.toHaveAttribute("aria-busy");
  await expect(button).not.toHaveAttribute("aria-disabled");
  await expect(button).toHaveAttribute("data-loading-test", "");
  await expect(button).toBeFocused();
  await expect(textField.field.locator('[slot="secret-loading-indicator"]')).toBeHidden();
});
Then("the secret text field keeps its visibility icon while loading", async ({ textField }) => {
  const button = textField.field.getByRole("button", { name: "Show secret" });
  await expect(button).toHaveAttribute("aria-busy", "true");
  await expect(button).toHaveAttribute("aria-disabled", "true");
  await expect(button.locator("svg.action-icon")).toBeVisible();
  await expect(textField.field.locator("m3e-loading-indicator")).toHaveCount(0);
});
When("the application stops loading secret text field content", async ({ textField }) => {
  await textField.field.evaluate(async (field: M3eTextFieldElement) => {
    field.secretLoading = false;
    await field.updateComplete;
  });
});

Given("a secret text field with a {string} circular progress spinner", ({ textField }, variant: string) => {
  textField.markup = secretFieldMarkup('style="--m3e-form-field-icon-size: 20px"').replace(
    "</m3e-text-field>",
    `<m3e-circular-progress-indicator slot="secret-loading-indicator" variant="${variant}" indeterminate
      aria-hidden="true"></m3e-circular-progress-indicator></m3e-text-field>`,
  );
});
Then("the secret text field shows its circular progress spinner inside the disabled button", async ({ textField }) => {
  const button = textField.field.getByRole("button", { name: "Show secret" });
  const spinner = textField.field.locator("m3e-circular-progress-indicator");
  await expect(button).toHaveAttribute("aria-disabled", "true");
  await expect(button).toBeFocused();
  await expect(spinner).toBeVisible();
  await expect(spinner).toHaveCSS("width", "20px");
  await expect(spinner).toHaveCSS("height", "20px");
  await expect
    .poll(async () => Number(await spinner.locator("path.active-track").first().getAttribute("stroke-width")))
    .toBeCloseTo(2, 1);
  if ((await spinner.getAttribute("variant")) === "wavy") {
    await expect(spinner.locator(".amplitude-and-wavelength")).toHaveCSS("height", "6.25px");
  }
  const spinnerBox = await spinner.boundingBox();
  const buttonBox = await button.boundingBox();
  if (!spinnerBox || !buttonBox) throw new Error("Secret spinner or toggle is missing.");
  expect(spinnerBox.x).toBeGreaterThanOrEqual(buttonBox.x);
  expect(spinnerBox.y).toBeGreaterThanOrEqual(buttonBox.y);
  expect(spinnerBox.x + spinnerBox.width).toBeLessThanOrEqual(buttonBox.x + buttonBox.width);
  expect(spinnerBox.y + spinnerBox.height).toBeLessThanOrEqual(buttonBox.y + buttonBox.height);
});

Given("a read-only secret text field", ({ textField }) => {
  textField.markup = secretFieldMarkup("readonly");
});
Then("the revealed secret text field remains read-only", async ({ textField }) => {
  await expect(textField.input).toHaveJSProperty("readOnly", true);
  await expect(textField.field.getByRole("button", { name: "Hide secret", exact: true })).toBeFocused();
});

Then("switching to a password bypasses secret mode and reuses the visibility icons", async ({ textField }) => {
  const path = await textField.field.locator("#secret-toggle svg path").getAttribute("d");
  if (!path) throw new Error("Secret visibility icon is missing.");
  await textField.field.evaluate(async (field: M3eTextFieldElement) => {
    field.type = "password";
    field.passwordToggle = true;
    field.secretRevealed = true;
    field.secretLoading = true;
    await field.updateComplete;
  });
  await expect(textField.input).toBeVisible();
  await expect(textField.input).toHaveAttribute("type", "password");
  await expect(textField.input).toHaveJSProperty("inert", false);
  await expect(textField.field.locator("#secret-toggle")).toHaveCount(0);
  await expect(textField.field.getByRole("button", { name: "Show password" }).locator("svg path")).toHaveAttribute(
    "d",
    path,
  );
  await expect(textField.field.getByRole("button", { name: "Show password" })).not.toHaveAttribute(
    "aria-disabled",
    "true",
  );
});

Then(
  "changing secret availability preserves input identity, value, selection and custom validity",
  async ({ textField }) => {
    const result = await textField.field.evaluate(async (field: M3eTextFieldElement) => {
      const input = field.shadowRoot?.querySelector("input");
      if (!input) throw new Error("Secret input is missing.");
      field.setCustomValidity("Custom validation");
      field.setSelectionRange(1, 3);
      field.secretRevealed = true;
      await field.updateComplete;
      field.disabled = true;
      await field.updateComplete;
      const disabledClosed = !field.secretRevealed && !field.shadowRoot?.querySelector("#secret-toggle");
      field.disabled = false;
      await field.updateComplete;
      const enabledClosed = !field.secretRevealed;
      field.secret = false;
      await field.updateComplete;
      await field.shadowRoot?.querySelector("m3e-secret")?.updateComplete;
      return {
        same: input === field.shadowRoot?.querySelector("input"),
        value: field.value,
        selection: [field.selectionStart, field.selectionEnd],
        custom: field.validationMessage,
        disabledClosed,
        enabledClosed,
        inert: input.inert,
      };
    });
    expect(result).toEqual({
      same: true,
      value: "0000 1234",
      selection: [1, 3],
      custom: "Custom validation",
      disabledClosed: true,
      enabledClosed: true,
      inert: false,
    });
  },
);

Given("a secret text field with width {string}", ({ textField }, width: string) => {
  textField.markup = secretFieldMarkup(`style="width: ${width}"`).replace(" clearable", "");
});
Then("revealing and concealing the secret text field preserves its dimensions", async ({ textField }) => {
  const dimensions = await textField.field.evaluate(async (field: M3eTextFieldElement) => {
    const measure = () => {
      const rect = field.getBoundingClientRect();
      const input = field.shadowRoot?.querySelector("input");
      if (!input) throw new Error("Secret input is missing.");
      const control = field.shadowRoot?.querySelector("m3e-secret");
      if (!control) throw new Error("Secret control is missing.");
      return {
        width: rect.width,
        height: rect.height,
        inputWidth: input.getBoundingClientRect().width,
        controlWidth: control.getBoundingClientRect().width,
      };
    };
    const closed = measure();
    field.secretRevealed = true;
    await field.updateComplete;
    await field.shadowRoot?.querySelector("m3e-secret")?.updateComplete;
    const open = measure();
    field.secretRevealed = false;
    await field.updateComplete;
    await field.shadowRoot?.querySelector("m3e-secret")?.updateComplete;
    return { closed, open, closedAgain: measure() };
  });
  expect(dimensions.open.width).toBe(dimensions.closed.width);
  expect(dimensions.open.height).toBe(dimensions.closed.height);
  expect(dimensions.closedAgain).toEqual(dimensions.closed);
  expect(dimensions.open.inputWidth).toBeGreaterThan(0);
  expect(Math.abs(dimensions.open.inputWidth - dimensions.open.controlWidth)).toBeLessThan(1);
});

Given("a text field with secret content that conceals on blur", ({ textField }) => {
  textField.markup = `${secretFieldMarkup("secret-conceal-on-blur")}<button id="outside">Outside</button>`;
});
When("focus moves within the secret text field", async ({ textField }) => {
  await textField.input.focus();
});
When("focus leaves the secret text field", async ({ page }) => {
  await page.getByRole("button", { name: "Outside" }).focus();
});

Given("a text field with secret content and an outside focus target", ({ textField }) => {
  textField.markup = `${secretFieldMarkup()}<button id="outside">Outside</button>`;
});

When("the application finishes loading after focus leaves the secret text field", async ({ textField }) => {
  await textField.field.evaluate(async (field: M3eTextFieldElement) => {
    field.value = "0000 5678";
    field.secretLoading = false;
    field.secretRevealed = true;
    await field.updateComplete;
    await field.shadowRoot?.querySelector("m3e-secret")?.updateComplete;
    await field.updateComplete;
  });
});
Then("the late secret text field response remains concealed", async ({ textField }) => {
  await expect(textField.field).toHaveJSProperty("secretRevealed", false);
  await expect(textField.input).toBeHidden();
});
