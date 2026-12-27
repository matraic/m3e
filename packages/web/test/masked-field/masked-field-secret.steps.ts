import { createBdd } from "playwright-bdd";

import type { M3eMaskedFieldElement } from "@m3e/web/masked-field";

import { expect } from "../fixtures";
import { test } from "./masked-field.steps";

export { test };
const { Given, When, Then } = createBdd(test);

Given("a secret masked field with {string} submission", ({ maskedField }, format: string) => {
  maskedField.markup = `<form><m3e-masked-field label="Account" name="account" mask="000-00-0000"
    value="123456789" value-format="${format}" secret secret-variant="none"
    secret-placeholder="•••-••-6789" clearable></m3e-masked-field></form>`;
});
Then("the secret masked field is concealed and submits {string}", async ({ maskedField }, submitted: string) => {
  await expect(maskedField.field).toHaveJSProperty("secretRevealed", false);
  await expect(maskedField.input).toBeHidden();
  await expect(maskedField.input).toHaveJSProperty("inert", true);
  await expect(maskedField.field.getByText("•••-••-6789", { exact: true })).toBeVisible();
  await expect(maskedField.field.getByRole("button", { name: "Clear", exact: true })).toHaveCount(0);
  await expect.poll(async () => (await maskedField.values()).submitted).toBe(submitted);
});
When("the user reveals the secret masked field", async ({ maskedField }) => {
  await maskedField.field.getByRole("button", { name: "Show secret", exact: true }).click();
});
When("the user edits the revealed masked value", async ({ maskedField }) => maskedField.input.fill("987654321"));
Then(
  "the secret masked field displays {string} and submits {string}",
  async ({ maskedField }, display: string, submitted: string) => {
    await expect(maskedField.field).toHaveJSProperty("secretRevealed", true);
    await expect(maskedField.input).toBeVisible();
    await expect(maskedField.input).toHaveJSProperty("inert", false);
    await expect
      .poll(() => maskedField.values())
      .toEqual({
        display,
        value: "987654321",
        submitted,
        valid: true,
      });
  },
);
When("the user conceals the secret masked field", async ({ maskedField }) => {
  await maskedField.field.getByRole("button", { name: "Hide secret", exact: true }).click();
});

When("the application defers secret masked field reveal", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
    field.addEventListener("revealing", (e) => {
      field.setAttribute("data-before", `${e.type}:${e.cancelable}`);
      if (!field.hasAttribute("data-ready")) e.preventDefault();
    });
    field.addEventListener("revealed", (e) => {
      field.setAttribute("data-revealed", e.type);
    });
  });
});
Then("the secret masked field reports a canceled reveal", async ({ maskedField }) => {
  await expect(maskedField.field).toHaveAttribute("data-before", "revealing:true");
  await expect(maskedField.field).not.toHaveAttribute("data-revealed");
});
When("the application loads the secret masked value", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
    field.setAttribute("data-ready", "");
    field.value = "987654321";
    field.secretRevealed = true;
  });
});
Then("the secret masked field reports the completed reveal", async ({ maskedField }) => {
  await expect(maskedField.field).toHaveAttribute("data-revealed", "revealed");
});

When("the secret masked field form is reset and submitted", async ({ maskedField }) => {
  await maskedField.field.evaluate(async (field: M3eMaskedFieldElement) => {
    const form = field.form;
    if (!form) throw new Error("Secret masked field form is missing.");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      field.setAttribute("data-submitted", String(new FormData(form).get("account")));
    });
    form.reset();
    await field.updateComplete;
    form.requestSubmit();
  });
});
Then("the secret masked field form submitted {string}", async ({ maskedField }, value: string) => {
  await expect(maskedField.field).toHaveAttribute("data-submitted", value);
});

Given("an empty secret masked field that loads a required value", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Account number" name="account" mask="0000 0000"
    secret secret-placeholder="•••• 1234" clearable></m3e-masked-field>
    <button type="reset">Reset</button></form>`;
});
When("the application loads a required secret masked field value", async ({ maskedField }) => {
  await maskedField.field.evaluate(async (field: M3eMaskedFieldElement) => {
    if (!field.form) throw new Error("Secret masked field form is missing.");
    field.form.addEventListener("reset", () => {
      field.required = false;
      field.secretRevealed = false;
    });
    field.value = "00001234";
    field.required = true;
    await field.updateComplete;
  });
});
When("the user clears the secret masked field and triggers validation feedback", async ({ maskedField }) => {
  await maskedField.field.getByRole("button", { name: "Clear", exact: true }).click();
  await maskedField.input.focus();
  await maskedField.input.blur();
  await expect
    .poll(() => maskedField.field.locator("m3e-form-field").evaluate((field) => field.matches(":state(--invalid)")))
    .toBe(true);
});
When("the user resets the secret masked field form", async ({ page }) => {
  await page.getByRole("button", { name: "Reset", exact: true }).click();
});
Then("the secret masked field is valid without validation feedback", async ({ maskedField }) => {
  await expect
    .poll(() => maskedField.field.evaluate((field: M3eMaskedFieldElement) => field.validity.valid))
    .toBe(true);
  await expect
    .poll(() => maskedField.field.locator("m3e-form-field").evaluate((field) => field.matches(":state(--invalid)")))
    .toBe(false);
});

Given("a secret masked field with a manual error", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Account number" mask="0000"
    secret error error-text="Account unavailable"></m3e-masked-field>
    <button type="reset">Reset</button></form>`;
});
Then("the secret masked field shows its manual error", async ({ maskedField }) => {
  await expect
    .poll(() => maskedField.field.evaluate((field: M3eMaskedFieldElement) => field.validity.valid))
    .toBe(false);
  await expect
    .poll(() => maskedField.field.locator("m3e-form-field").evaluate((field) => field.matches(":state(--invalid)")))
    .toBe(true);
});

Given("a secret masked field with a loading indicator", ({ maskedField }) => {
  maskedField.markup = `<m3e-masked-field label="Account" mask="0000" secret>
    <m3e-loading-indicator slot="secret-loading-indicator"></m3e-loading-indicator>
  </m3e-masked-field>`;
});
When("the application starts loading the secret masked field", async ({ maskedField }) => {
  await maskedField.field.getByRole("button", { name: "Show secret" }).focus();
  await maskedField.field.evaluate(async (field: M3eMaskedFieldElement) => {
    field.addEventListener("revealing", () => field.setAttribute("data-requested", ""));
    field.secretLoading = true;
    await field.updateComplete;
  });
});
Then("the secret masked field loading indicator is visible and the toggle retains focus", async ({ maskedField }) => {
  await expect(maskedField.field.locator("m3e-loading-indicator")).toBeVisible();
  await expect(maskedField.field.getByRole("button", { name: "Show secret" })).toBeFocused();
});
When("the user attempts to reveal the loading secret masked field", async ({ page }) => {
  await page.keyboard.press("Enter");
});
Then("the secret masked field remains concealed without a toggle request", async ({ maskedField }) => {
  await expect(maskedField.field).toHaveJSProperty("secretRevealed", false);
  await expect(maskedField.field).not.toHaveAttribute("data-requested");
});

Given("an empty required secret masked field", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Account" name="account" mask="0000"
    required secret></m3e-masked-field></form>`;
});
Then("secret masked field focus and validation target the visibility button", async ({ maskedField }) => {
  const toggle = maskedField.field.getByRole("button", { name: "Show secret" });
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => field.focus());
  await expect(toggle).toBeFocused();
  expect(await maskedField.field.evaluate((field: M3eMaskedFieldElement) => field.reportValidity())).toBe(false);
  await expect(toggle).toBeFocused();
  await expect(maskedField.field).toHaveJSProperty("validationMessage", "Please fill out this field.");
});

When("the user enters an incomplete secret masked value", async ({ maskedField }) => maskedField.input.fill("12345"));
Then("the secret masked value is incomplete", async ({ maskedField }) => {
  await expect
    .poll(() => maskedField.values())
    .toEqual({
      display: "123-45-",
      value: "12345",
      submitted: "12345",
      valid: false,
    });
  await expect(maskedField.field).toHaveJSProperty("validationMessage", "The value is incomplete.");
});
Then("validation targets the secret masked field visibility button", async ({ maskedField }) => {
  expect(await maskedField.field.evaluate((field: M3eMaskedFieldElement) => field.reportValidity())).toBe(false);
  await expect(maskedField.field.getByRole("button", { name: "Show secret" })).toBeFocused();
});

Then("changing secret masked field availability preserves input identity and validity", async ({ maskedField }) => {
  const result = await maskedField.field.evaluate(async (field: M3eMaskedFieldElement) => {
    const input = field.shadowRoot?.querySelector("input");
    if (!input) throw new Error("Masked field input is missing.");
    field.setSelectionRange(1, 3);
    field.setCustomValidity("Custom error");
    field.secret = false;
    await field.updateComplete;
    field.secret = true;
    await field.updateComplete;
    return {
      same: field.shadowRoot?.querySelector("input") === input,
      value: field.value,
      display: input.value,
      start: input.selectionStart,
      end: input.selectionEnd,
      message: field.validationMessage,
    };
  });
  expect(result).toEqual({
    same: true,
    value: "123456789",
    display: "123-45-6789",
    start: 1,
    end: 3,
    message: "Custom error",
  });
});

Given("a read-only secret masked field", ({ maskedField }) => {
  maskedField.markup = `<m3e-masked-field label="Account" mask="0000" value="1234"
    secret readonly></m3e-masked-field>`;
});
Then("the revealed masked input remains read-only", async ({ maskedField }) => {
  await expect(maskedField.input).toBeVisible();
  await expect(maskedField.input).toHaveJSProperty("readOnly", true);
});
When("the application disables the secret masked field", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
    field.disabled = true;
  });
});
Then("the secret masked field has no visibility button", async ({ maskedField }) => {
  await expect(maskedField.field).toHaveJSProperty("secretRevealed", false);
  await expect(maskedField.field.getByRole("button", { name: /secret/ })).toHaveCount(0);
});

Given("a secret masked field without replacement content", ({ maskedField }) => {
  maskedField.markup = `<m3e-masked-field label="Account" mask="0000" value="1234" secret></m3e-masked-field>`;
});
When("the application sets an invalid secret masked field variant", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => field.setAttribute("secret-variant", "invalid"));
});
Then("the secret masked field uses blackout and its input is inert", async ({ maskedField }) => {
  await expect(maskedField.field).toHaveJSProperty("secretVariant", "blackout");
  await expect(maskedField.input).toHaveJSProperty("inert", true);
  await expect(maskedField.field.locator("m3e-secret")).toHaveJSProperty("variant", "blackout");
});

Given("a masked field with a generated secret mask", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Account" name="account" mask="000-00-0000" value="123456789"
    secret secret-variant="none" secret-mask="show-last" secret-mask-preserve-formatting></m3e-masked-field></form>`;
});
When("the application resets the generated masked field form", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
    if (!field.form) throw new Error("Secret masked field form is missing.");
    field.form.reset();
  });
});

Given("a secret masked field that conceals on blur", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Account" name="account" mask="000-00-0000"
    value="123456789" value-format="raw" secret secret-conceal-on-blur secret-variant="none"
    secret-placeholder="•••-••-6789"></m3e-masked-field></form><button id="outside">Outside</button>`;
});
When("focus moves within the secret masked field", async ({ maskedField }) => {
  await maskedField.input.focus();
});
Then("the secret masked field remains revealed", async ({ maskedField }) => {
  await expect(maskedField.field).toHaveJSProperty("secretRevealed", true);
  await expect(maskedField.input).toBeVisible();
  await expect(maskedField.input).toHaveJSProperty("inert", false);
});
When("focus leaves the secret masked field", async ({ page }) => {
  await page.getByRole("button", { name: "Outside" }).focus();
});

Given("a generated secret masked field", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Account" name="account" mask="000-00-0000"
    value="123456789" secret secret-variant="none" secret-mask="show-last"
    secret-mask-trailing="4" secret-mask-preserve-formatting></m3e-masked-field></form>`;
});

When("the application supplies a custom secret masked field formatter", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
    field.secretMaskFormatter = (value) => `Length: ${value.length}`;
  });
});
Then("the generated masked field secret placeholder is {string}", async ({ maskedField }, value: string) => {
  await expect(maskedField.field.locator('m3e-secret [slot="placeholder"]')).toHaveText(value);
});
When("the application sets the secret masked field replacement to {string}", async ({ maskedField }, value: string) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement, replacement: string) => {
    field.secretPlaceholder = replacement;
  }, value);
});
When("the application supplies an empty secret masked field formatter", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
    field.secretMaskFormatter = () => "";
  });
});
Then("the generated masked field secret placeholder is empty", async ({ maskedField }) => {
  await expect(maskedField.field.locator('m3e-secret [slot="placeholder"]')).toHaveText("");
});

When("the application configures secret masked field mask counts", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
    field.secretMask = "show-first-last";
    field.secretMaskLeading = 1;
    field.secretMaskTrailing = 4;
  });
});
When("the application selects a fixed-length full secret masked field", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
    field.secretMask = "full";
    field.secretMaskFixedLength = 5;
  });
});
When("the application sets an invalid secret masked field mask", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
    field.setAttribute("secret-mask", "invalid");
  });
  await expect(maskedField.field).toHaveJSProperty("secretMask", "full");
});

Given("a secret masked field with alternative masks", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Code" name="code" mask="0000||LL-LL"
    secret secret-variant="none" secret-mask="full"></m3e-masked-field></form>`;
});
When("the user enters {string}", async ({ maskedField }, value: string) => {
  await maskedField.input.fill(value);
});
Then("the alternative masked field secret placeholder is {string}", async ({ maskedField }, value: string) => {
  await expect(maskedField.field.locator('m3e-secret [slot="placeholder"]')).toHaveText(value);
});
Then("the alternative masked field displays {string}", async ({ maskedField }, value: string) => {
  await expect(maskedField.input).toHaveValue(value);
});

When("the application starts loading the lifecycle secret masked field", async ({ maskedField }) => {
  await maskedField.field.evaluate(async (field: M3eMaskedFieldElement) => {
    field.addEventListener("revealing", (e) => {
      field.setAttribute("data-requested", "");
      e.preventDefault();
    });
    field.secretLoading = true;
    await field.updateComplete;
  });
});
When("the user attempts to reveal the lifecycle loading secret masked field", async ({ maskedField }) => {
  await maskedField.field.getByRole("button", { name: "Show secret" }).click({ force: true });
});
When("the application finishes loading and disables the secret masked field", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
    field.secretLoading = false;
    field.disabled = true;
  });
});
Then("the secret masked field is concealed without a visibility button", async ({ maskedField }) => {
  await expect(maskedField.field).toHaveJSProperty("secretRevealed", false);
  await expect(maskedField.field.getByRole("button", { name: /secret/ })).toHaveCount(0);
});

Given("a secret masked field with custom labels", ({ maskedField }) => {
  maskedField.markup = `<m3e-masked-field label="Account" mask="0000" value="1234"
    secret show-secret-label="Open account" hide-secret-label="Close account"></m3e-masked-field>`;
});
When("the user reveals the custom labeled secret masked field", async ({ maskedField }) => {
  await maskedField.field.getByRole("button", { name: "Open account", exact: true }).click();
});
Then("the secret masked field offers the custom reveal label", async ({ maskedField }) => {
  await expect(maskedField.field.getByRole("button", { name: "Open account" })).toBeVisible();
});
Then("the secret masked field offers the custom conceal label", async ({ maskedField }) => {
  await expect(maskedField.field.getByRole("button", { name: "Close account" })).toBeVisible();
});
