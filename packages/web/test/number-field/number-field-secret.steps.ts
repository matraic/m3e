import { createBdd } from "playwright-bdd";

import type { M3eNumberFieldElement } from "@m3e/web/number-field";

import { expect } from "../fixtures";
import { test } from "./number-field.steps";

export { test };
const { Given, When, Then } = createBdd(test);

Given("a secret number field with a saved value", ({ numberField }) => {
  numberField.markup = `<form><m3e-number-field label="Amount" name="amount" value="1234"
    secret secret-placeholder="Saved amount" clearable></m3e-number-field></form>`;
});
Then("the secret number field is concealed and its step buttons are disabled", async ({ numberField }) => {
  await expect(numberField.field).toHaveJSProperty("secretRevealed", false);
  await expect(numberField.input).toHaveJSProperty("inert", true);
  await expect(numberField.field.getByRole("button", { name: "Decrease" })).toBeDisabled();
  await expect(numberField.field.getByRole("button", { name: "Increase" })).toBeDisabled();
  await expect(numberField.field.getByRole("button", { name: "Clear" })).toHaveCount(0);
});
Then("the secret number field submits its saved value", async ({ page }) => {
  expect(await page.evaluate(() => new FormData(document.querySelector("form")!).get("amount"))).toBe("1234");
});
When("the user reveals the secret number field", async ({ numberField }) => {
  await numberField.field.getByRole("button", { name: "Show secret" }).click();
});
Then("the secret number field can be edited and stepped", async ({ numberField }) => {
  await expect(numberField.input).toHaveJSProperty("inert", false);
  await expect(numberField.field.getByRole("button", { name: "Decrease" })).toBeEnabled();
  await expect(numberField.field.getByRole("button", { name: "Increase" })).toBeEnabled();
});
When("the user conceals the secret number field", async ({ numberField }) => {
  await numberField.field.getByRole("button", { name: "Hide secret" }).click();
});

Given("a formatted secret number field", async ({ numberField, page }) => {
  await page.evaluate(() => Object.defineProperty(navigator, "language", { configurable: true, value: "de-DE" }));
  numberField.markup = `<form><m3e-number-field label="Amount" name="amount" value="1234.5"
    grouping="auto" min-fraction-digits="2" step="any" secret secret-variant="none"
    secret-mask="full" secret-mask-preserve-formatting></m3e-number-field></form>`;
});
Then("the secret number placeholder matches the formatted value", async ({ numberField }) => {
  await expect
    .poll(() =>
      numberField.field.evaluate((field: M3eNumberFieldElement) => {
        const input = field.shadowRoot?.querySelector("input");
        const placeholder = field.shadowRoot?.querySelector('m3e-secret [slot="placeholder"]');
        if (!input || !placeholder) throw new Error("Secret number input or placeholder is missing.");
        return { display: input.value, masked: placeholder.textContent };
      }),
    )
    .toEqual(
      expect.objectContaining({
        display: expect.stringMatching(/^[\d.,]+$/),
        masked: expect.stringMatching(/^●[.●]*,●●$/),
      }),
    );
  const [display, masked] = await numberField.field.evaluate((field: M3eNumberFieldElement) => [
    field.shadowRoot!.querySelector("input")!.value,
    field.shadowRoot!.querySelector('m3e-secret [slot="placeholder"]')!.textContent,
  ]);
  expect(masked).toBe(display!.replace(/\p{N}/gu, "●"));
});
When("the application changes the formatted secret number", async ({ numberField }) => {
  await numberField.field.evaluate((field: M3eNumberFieldElement) => {
    field.value = 9876543.21;
  });
});
When("the application resets the secret number form", async ({ page }) => {
  await page.evaluate(() => document.querySelector("form")!.reset());
});

Then("the secret number placeholder is empty", async ({ numberField }) => {
  await expect(numberField.field.locator('m3e-secret [slot="placeholder"]')).toHaveText("");
});

Given("a grouped secret number field without fixed fraction digits", async ({ numberField, page }) => {
  await page.evaluate(() => Object.defineProperty(navigator, "language", { configurable: true, value: "en-US" }));
  numberField.markup = `<form><m3e-number-field label="Account balance" name="amount" value="1234.5"
    grouping="auto" step="any" secret secret-variant="none" secret-mask="full"
    secret-mask-preserve-formatting></m3e-number-field></form>`;
});

When("the user enters a secret number with a trailing decimal separator", async ({ numberField }) => {
  await numberField.input.fill("");
  await numberField.input.pressSequentially("1.");
  await expect(numberField.input).toHaveValue("1.");
});
When("the secret number field loses focus", async ({ numberField }) => {
  await numberField.input.blur();
});
Then("the secret number field displays the committed value {string}", async ({ numberField }, value: string) => {
  await expect(numberField.input).toHaveValue(value);
  await expect(numberField.field).toHaveJSProperty("value", Number(value));
});
Then("the secret number placeholder matches the committed value", async ({ numberField }) => {
  await expect(numberField.field.locator('m3e-secret [slot="placeholder"]')).toHaveText("●");
});

When("the user starts an incomplete secret number", async ({ numberField }) => {
  await numberField.input.fill("-");
});
Then("the incomplete secret number remains masked and invalid", async ({ numberField }) => {
  await expect(numberField.input).toHaveValue("-");
  await expect(numberField.field.locator('m3e-secret [slot="placeholder"]')).toHaveText("●");
  await expect(numberField.field).toHaveJSProperty("value", null);
  expect(await numberField.field.evaluate((field: M3eNumberFieldElement) => field.validity.badInput)).toBe(true);
});

Given("an empty required secret number field", ({ numberField }) => {
  numberField.markup = `<form><m3e-number-field label="Amount" required secret></m3e-number-field></form>`;
});
Then("secret number validation focuses the visibility button", async ({ numberField }) => {
  expect(await numberField.field.evaluate((field: M3eNumberFieldElement) => field.reportValidity())).toBe(false);
  await expect(numberField.field.getByRole("button", { name: "Show secret" })).toBeFocused();
});

Given("a required secret number field with an initial value", ({ numberField }) => {
  numberField.markup = `<form><m3e-number-field label="Amount" name="amount" value="1234"
    secret required clearable></m3e-number-field></form>`;
});
When("the user clears and submits the secret number field", async ({ numberField, page }) => {
  await numberField.field.getByRole("button", { name: "Clear" }).click();
  await page.evaluate(() => document.querySelector("form")!.requestSubmit());
});
Then("the secret number field displays validation feedback", async ({ numberField }) => {
  await expect
    .poll(() => numberField.field.locator("m3e-form-field").evaluate((field) => field.matches(":state(--invalid)")))
    .toBe(true);
});
Then("the secret number validation feedback is cleared", async ({ numberField }) => {
  await expect(numberField.field).toHaveJSProperty("value", 1234);
  await expect
    .poll(() => numberField.field.locator("m3e-form-field").evaluate((field) => field.matches(":state(--invalid)")))
    .toBe(false);
});

Given("a read-only secret number field", ({ numberField }) => {
  numberField.markup = `<m3e-number-field label="Amount" value="1234" secret readonly></m3e-number-field>`;
});
Then("the secret number field remains read-only with disabled step buttons", async ({ numberField }) => {
  await expect(numberField.input).toHaveJSProperty("readOnly", true);
  await expect(numberField.field.getByRole("button", { name: "Decrease" })).toBeDisabled();
  await expect(numberField.field.getByRole("button", { name: "Increase" })).toBeDisabled();
});
When("the application disables the secret number field", async ({ numberField }) => {
  await numberField.field.evaluate((field: M3eNumberFieldElement) => {
    field.disabled = true;
  });
});
Then("the secret number field is concealed without a visibility button", async ({ numberField }) => {
  await expect(numberField.field).toHaveJSProperty("secretRevealed", false);
  await expect(numberField.field.getByRole("button", { name: "Show secret" })).toHaveCount(0);
});

Given("an empty secret number field with deferred loading", ({ numberField }) => {
  numberField.markup = `<m3e-number-field label="Amount" secret></m3e-number-field>`;
});
When("the application defers secret number field reveal", async ({ numberField }) => {
  await numberField.field.evaluate((field: M3eNumberFieldElement) => {
    field.addEventListener(
      "revealing",
      (e) => {
        e.preventDefault();
        field.secretLoading = true;
      },
      { once: true },
    );
  });
});
Then("the secret number field remains concealed while loading", async ({ numberField }) => {
  await expect(numberField.field).toHaveJSProperty("secretRevealed", false);
  await expect(numberField.field).toHaveJSProperty("secretLoading", true);
});
When("the application finishes loading the secret number field", async ({ numberField }) => {
  await numberField.field.evaluate((field: M3eNumberFieldElement) => {
    field.value = 1234;
    field.secretLoading = false;
    field.secretRevealed = true;
  });
});

Given("a secret number field that conceals on blur", ({ numberField }) => {
  numberField.markup = `<form><m3e-number-field label="Amount" name="amount" value="1234"
    secret secret-conceal-on-blur secret-placeholder="Saved amount"></m3e-number-field></form>
    <button id="outside">Outside</button>`;
});
When("focus moves within the secret number field", async ({ numberField }) => {
  await numberField.input.focus();
});
When("focus leaves the secret number field", async ({ page }) => {
  await page.getByRole("button", { name: "Outside" }).focus();
});

Given("a generated secret number field", async ({ numberField, page }) => {
  await page.evaluate(() => Object.defineProperty(navigator, "language", { configurable: true, value: "en-US" }));
  numberField.markup = `<form><m3e-number-field label="Amount" name="amount" value="1234.56"
    grouping="always" group-separator="." decimal-separator="," step="any"
    secret secret-variant="none" secret-mask="full" secret-mask-preserve-formatting></m3e-number-field></form>`;
});
When("the application supplies a custom secret number field formatter", async ({ numberField }) => {
  await numberField.field.evaluate((field: M3eNumberFieldElement) => {
    field.secretMaskFormatter = (value) => `Length: ${value.length}`;
  });
});
Then("the generated secret number placeholder is {string}", async ({ numberField }, value: string) => {
  await expect(numberField.field.locator('m3e-secret [slot="placeholder"]')).toHaveText(value);
});
When("the application sets the secret number field replacement to {string}", async ({ numberField }, value: string) => {
  await numberField.field.evaluate((field: M3eNumberFieldElement, replacement: string) => {
    field.secretPlaceholder = replacement;
  }, value);
});
When("the application supplies an empty secret number field formatter", async ({ numberField }) => {
  await numberField.field.evaluate((field: M3eNumberFieldElement) => {
    field.secretMaskFormatter = () => "";
  });
});
Then("the generated secret number placeholder is empty", async ({ numberField }) => {
  await expect(numberField.field.locator('m3e-secret [slot="placeholder"]')).toHaveText("");
});
When("the application configures secret number field mask counts", async ({ numberField }) => {
  await numberField.field.evaluate((field: M3eNumberFieldElement) => {
    field.secretMask = "show-first-last";
    field.secretMaskLeading = 1;
    field.secretMaskTrailing = 2;
  });
});
When("the application selects a fixed-length full secret number mask", async ({ numberField }) => {
  await numberField.field.evaluate((field: M3eNumberFieldElement) => {
    field.secretMask = "full";
    field.secretMaskFixedLength = 5;
  });
});
When("the application sets an invalid secret number mask", async ({ numberField }) => {
  await numberField.field.evaluate((field: M3eNumberFieldElement) => {
    field.setAttribute("secret-mask", "invalid");
    field.secretMaskFixedLength = 0;
  });
  await expect(numberField.field).toHaveJSProperty("secretMask", "full");
});

Given("a precision secret number field", async ({ numberField, page }) => {
  await page.evaluate(() => Object.defineProperty(navigator, "language", { configurable: true, value: "en-US" }));
  numberField.markup = `<form><m3e-number-field label="Amount" name="amount" value="1234.56"
    grouping="always" group-separator="," decimal-separator="." precision="2" step="any"
    secret secret-variant="none" secret-mask="full" secret-mask-preserve-formatting></m3e-number-field></form>`;
});
When("the application changes the secret number field value to {string}", async ({ numberField }, value: string) => {
  await numberField.field.evaluate((field: M3eNumberFieldElement, next: string) => {
    field.value = Number(next);
  }, value);
});
Then("the secret number field value is {string}", async ({ numberField }, value: string) => {
  await expect(numberField.field).toHaveJSProperty("value", Number(value));
});

Given("a bounded precision secret number field", ({ numberField }) => {
  numberField.markup = `<m3e-number-field label="Amount" value="1.25" min="1" max="2"
    precision="2" step="0.5" secret></m3e-number-field>`;
});
Then("the secret number step buttons respect its bounds", async ({ numberField }) => {
  await expect(numberField.field.getByRole("button", { name: "Decrease" })).toBeEnabled();
  await expect(numberField.field.getByRole("button", { name: "Increase" })).toBeEnabled();
});
When("the user increments and decrements the secret number", async ({ numberField }) => {
  await numberField.field.getByRole("button", { name: "Increase" }).click();
  await numberField.field.getByRole("button", { name: "Decrease" }).click();
});
Then("the secret number remains within bounds and precision", async ({ numberField }) => {
  const result = await numberField.field.evaluate((field: M3eNumberFieldElement) => ({
    value: field.value,
    valid: field.validity.valid,
  }));
  expect(result.value).toBeGreaterThanOrEqual(1);
  expect(result.value).toBeLessThanOrEqual(2);
  expect(result.valid).toBe(true);
});

When("the application finishes loading and disables the secret number field", async ({ numberField }) => {
  await numberField.field.evaluate((field: M3eNumberFieldElement) => {
    field.secretLoading = false;
    field.disabled = true;
  });
});

Given("a secret number field with custom labels", ({ numberField }) => {
  numberField.markup = `<m3e-number-field label="Amount" value="1234" secret
    show-secret-label="Open amount" hide-secret-label="Close amount"></m3e-number-field>`;
});
When("the user reveals the custom labeled secret number field", async ({ numberField }) => {
  await numberField.field.getByRole("button", { name: "Open amount", exact: true }).click();
});
When("the user conceals the custom labeled secret number field", async ({ numberField }) => {
  await numberField.field.getByRole("button", { name: "Close amount", exact: true }).click();
});
Then("the secret number field offers the custom reveal label", async ({ numberField }) => {
  await expect(numberField.field.getByRole("button", { name: "Open amount" })).toBeVisible();
});
Then("the secret number field offers the custom conceal label", async ({ numberField }) => {
  await expect(numberField.field.getByRole("button", { name: "Close amount" })).toBeVisible();
});
When("the application changes the secret number field while concealed", async ({ numberField }) => {
  await numberField.field.evaluate((field: M3eNumberFieldElement) => {
    field.value = 9876.54;
  });
});
Then("the concealed number placeholder follows the new value", async ({ numberField }) => {
  await expect(numberField.field).toHaveJSProperty("secretRevealed", false);
  await expect(numberField.field).toHaveJSProperty("value", 9876.54);
});
