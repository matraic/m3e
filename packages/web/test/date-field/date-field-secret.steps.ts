import { createBdd } from "playwright-bdd";

import type { M3eDateFieldElement } from "@m3e/web/date-field";
import type { M3eDateInputElement } from "@m3e/web/date-input";

import { expect } from "../fixtures";
import { test } from "./date-field.steps";

export { test };
const { Given, When, Then } = createBdd(test);

Given("a secret datetime field with a saved value", ({ dateField }) => {
  dateField.markup = `<form><m3e-date-field label="Appointment" name="appointment" type="datetime"
    value="2026-01-15T14:30:00" secret secret-placeholder="Hidden" clearable></m3e-date-field></form>`;
});
Then("the secret date field is concealed and its pickers are disabled", async ({ dateField }) => {
  await expect(dateField.field).toHaveJSProperty("secretRevealed", false);
  await expect(dateField.input).toHaveJSProperty("inert", true);
  await expect(dateField.field.getByRole("button", { name: "Open calendar" })).toBeDisabled();
  await expect(dateField.field.getByRole("button", { name: "Open time picker" })).toBeDisabled();
  await expect(dateField.field.getByRole("button", { name: "Clear" })).toHaveCount(0);
});
Then("the secret date field submits its saved value", async ({ dateField }) => {
  const result = await dateField.field.evaluate((field: M3eDateFieldElement) => ({
    value: field.value?.toISOString(),
    submitted: field.form ? new FormData(field.form).get("appointment") : null,
  }));
  expect(result.value).toBeTruthy();
  expect(result.submitted).toBe(result.value);
});
When("the user reveals the secret date field", async ({ dateField }) => {
  await dateField.field.getByRole("button", { name: "Show secret" }).click();
});
Then("the secret date field segments and pickers are available", async ({ dateField }) => {
  await expect(dateField.input).toHaveJSProperty("inert", false);
  await expect(dateField.input.getByRole("spinbutton").first()).toBeVisible();
  await expect(dateField.field.getByRole("button", { name: "Open calendar" })).toBeEnabled();
  await expect(dateField.field.getByRole("button", { name: "Open time picker" })).toBeEnabled();
});
When("the user conceals the secret date field", async ({ dateField }) => {
  await dateField.field.getByRole("button", { name: "Hide secret" }).click();
});

When("the user opens the secret date field {string}", async ({ dateField }, picker: string) => {
  expect(["calendar", "time picker"]).toContain(picker);
  await dateField.field.getByRole("button", { name: `Open ${picker}` }).click();
  await expect(dateField.field.locator(picker === "calendar" ? "m3e-datepicker" : "m3e-timepicker")).toHaveJSProperty(
    "isOpen",
    true,
  );
});
When("the application conceals the secret date field", async ({ dateField }) => {
  await dateField.field.evaluate((field: M3eDateFieldElement) => {
    field.secretRevealed = false;
  });
});
Then("the secret date field {string} is closed", async ({ dateField }, picker: string) => {
  expect(["calendar", "time picker"]).toContain(picker);
  await expect(dateField.field.locator(picker === "calendar" ? "m3e-datepicker" : "m3e-timepicker")).toHaveJSProperty(
    "isOpen",
    false,
  );
});

Given("a secret date field with a generated mask", ({ dateField }) => {
  dateField.markup = `<form><m3e-date-field label="Appointment" type="datetime"
    value="2026-01-15T14:30:00" secret secret-variant="none" secret-mask="full"></m3e-date-field></form>`;
});
Then("the secret date placeholder masks the displayed segments", async ({ dateField }) => {
  await expect
    .poll(() =>
      dateField.field.evaluate((field: M3eDateFieldElement) => {
        const input = field.shadowRoot?.querySelector<M3eDateInputElement>("m3e-date-input");
        const placeholder = field.shadowRoot?.querySelector('m3e-secret [slot="placeholder"]');
        if (!input || !placeholder) throw new Error("Secret date input or placeholder is missing.");
        const display = input.displayValue;
        return { display, masked: placeholder.textContent };
      }),
    )
    .toMatchObject({ masked: expect.stringMatching(/^●+$/) });
  const result = await dateField.field.evaluate((field: M3eDateFieldElement) => {
    const input = field.shadowRoot?.querySelector<M3eDateInputElement>("m3e-date-input");
    const placeholder = field.shadowRoot?.querySelector('m3e-secret [slot="placeholder"]');
    if (!input || !placeholder) throw new Error("Secret date input or placeholder is missing.");
    return [Array.from(input.displayValue).length, Array.from(placeholder.textContent ?? "").length];
  });
  expect(result[1]).toBe(result[0]);
});
When("the application changes the secret date value", async ({ dateField }) => {
  await dateField.field.evaluate((field: M3eDateFieldElement) => {
    field.value = new Date(2027, 4, 20, 9, 45);
  });
});
When("the application changes the secret date field's displayed segments", async ({ dateField }) => {
  await dateField.field.evaluate((field: M3eDateFieldElement) => {
    field.timeFormat = "24";
    field.showSeconds = true;
  });
});
When("the application resets the secret date field form", async ({ dateField }) => {
  await dateField.form.evaluate((form: HTMLFormElement) => form.reset());
});

Given("an empty secret date field with a generated mask", ({ dateField }) => {
  dateField.markup = `<m3e-date-field label="Date" secret secret-variant="none"
    secret-mask="full"></m3e-date-field>`;
});

Given("an empty required secret date field", ({ dateField }) => {
  dateField.markup = `<form><m3e-date-field label="Date" required secret></m3e-date-field></form>`;
});
Then("secret date field validation focuses the visibility button", async ({ dateField }) => {
  expect(await dateField.field.evaluate((field: M3eDateFieldElement) => field.reportValidity())).toBe(false);
  await expect(dateField.field.getByRole("button", { name: "Show secret" })).toBeFocused();
});

Given("a read-only secret date field", ({ dateField }) => {
  dateField.markup = `<m3e-date-field label="Appointment" type="datetime" value="2026-01-15T14:30:00"
    secret readonly></m3e-date-field>`;
});
Then("the secret date field remains read-only with disabled pickers", async ({ dateField }) => {
  await expect(dateField.input).toHaveJSProperty("readOnly", true);
  await expect(dateField.field.getByRole("button", { name: "Open calendar" })).toBeDisabled();
  await expect(dateField.field.getByRole("button", { name: "Open time picker" })).toBeDisabled();
});
When("the application disables the secret date field", async ({ dateField }) => {
  await dateField.field.evaluate((field: M3eDateFieldElement) => {
    field.disabled = true;
  });
});
Then("the secret date field is concealed without a visibility button", async ({ dateField }) => {
  await expect(dateField.field).toHaveJSProperty("secretRevealed", false);
  await expect(dateField.field.getByRole("button", { name: "Show secret" })).toHaveCount(0);
});

Given("an empty secret date field with deferred loading", ({ dateField }) => {
  dateField.markup = `<m3e-date-field label="Appointment" type="datetime" secret></m3e-date-field>`;
});
When("the application defers secret date field reveal", async ({ dateField }) => {
  await dateField.field.evaluate((field: M3eDateFieldElement) => {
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
Then("the secret date field remains concealed while loading", async ({ dateField }) => {
  await expect(dateField.field).toHaveJSProperty("secretRevealed", false);
  await expect(dateField.field).toHaveJSProperty("secretLoading", true);
});
When("the application finishes loading the secret date field", async ({ dateField }) => {
  await dateField.field.evaluate((field: M3eDateFieldElement) => {
    field.value = new Date(2026, 0, 15, 14, 30);
    field.secretLoading = false;
    field.secretRevealed = true;
  });
});

Given("a secret date field that conceals on blur", ({ dateField }) => {
  dateField.markup = `<form><m3e-date-field label="Appointment" name="appointment" type="datetime"
    value="2026-01-15T14:30:00" secret secret-conceal-on-blur secret-placeholder="Hidden"></m3e-date-field></form>
    <button id="outside">Outside</button>`;
});
When("focus moves within the secret date field", async ({ dateField }) => {
  await dateField.field.getByRole("button", { name: "Open calendar" }).focus();
});
When("focus leaves the secret date field", async ({ page }) => {
  await page.getByRole("button", { name: "Outside" }).focus();
});
