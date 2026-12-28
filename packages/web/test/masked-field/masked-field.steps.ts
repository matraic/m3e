import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";
import type { M3eFormFieldElement } from "@m3e/web/form-field";
import type { M3eMaskedFieldElement } from "@m3e/web/masked-field";

import { expect, test as componentTest } from "../fixtures";
import { AutofillHarness } from "../autofill/autofill.harness";
import { assertReadOnlyForcedError } from "../form-field/form-field.harness";
import { ImplicitSubmissionHarness } from "../implicit-submission.harness";
import { registerFrenchTranslations, validationTranslationsSetup } from "../validation-translations";
import { MaskedFieldHarness } from "./masked-field.harness";

export const test = mergeTests(componentTest, bddTest).extend<{
  maskedField: MaskedFieldHarness;
  autofill: AutofillHarness;
  implicit: ImplicitSubmissionHarness;
}>({
  maskedField: async ({ page, render }, use) => use(new MaskedFieldHarness(page, render)),
  autofill: async ({ page, render }, use) => use(new AutofillHarness(page, render)),
  implicit: async ({ page, render }, use) => use(new ImplicitSubmissionHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("a French masked field with an incomplete value", async ({ page, render }) => {
  await render(
    '<m3e-masked-field lang="fr" label="Code" mask="0000" value="12"></m3e-masked-field>',
    undefined,
    validationTranslationsSetup,
  );
  await page.locator("m3e-masked-field").evaluate((element: M3eMaskedFieldElement) => element.checkValidity());
});
Then(
  "the masked field validation error is {string} in language {string}",
  async ({ page }, message: string, lang: string) => {
    const error = page.locator("m3e-masked-field m3e-form-field .error span");
    await expect(error).toHaveText(message);
    await expect(error).toHaveAttribute("lang", lang);
  },
);
When("French masked field validation messages are registered", async ({ page }) =>
  registerFrenchTranslations(page, {
    maskedFieldValidation: { incomplete: "Valeur incomplète.", required: "Champ obligatoire." },
  }),
);
When("the masked field receives a custom validation message", async ({ page }) =>
  page
    .locator("m3e-masked-field")
    .evaluate((element: M3eMaskedFieldElement) => element.setCustomValidity("Erreur personnalisée")),
);
Then(
  "the masked field validation error is {string} without an explicit language",
  async ({ page }, message: string) => {
    const error = page.locator("m3e-masked-field m3e-form-field .error span");
    await expect(error).toHaveText(message);
    await expect(error).not.toHaveAttribute("lang");
  },
);

Given("a masked SSN field form", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="SSN" name="ssn" mask="000-00-0000"></m3e-masked-field></form>`;
});

When("the masked field renders", async ({ maskedField }) => maskedField.render());
When("the user enters an SSN", async ({ maskedField }) => maskedField.enter("123456789"));

Then("the input is formatted and the form submits the raw value", async ({ maskedField }) => {
  await expect
    .poll(() => maskedField.values())
    .toEqual({
      display: "123-45-6789",
      value: "123456789",
      submitted: "123456789",
      valid: true,
    });
});

Then("the empty optional field remains valid", async ({ maskedField }) => {
  await expect
    .poll(() => maskedField.values())
    .toEqual({
      display: "",
      value: "",
      submitted: "",
      valid: true,
    });
});

When(
  "the user presses {string} with selection {int} to {int}",
  async ({ maskedField }, key: string, start: number, end: number) => {
    await maskedField.input.focus();
    await maskedField.input.evaluate(
      (input: HTMLInputElement, range) => input.setSelectionRange(range.start, range.end),
      {
        start,
        end,
      },
    );
    await maskedField.input.press(key);
  },
);

Then(
  "the masked SSN is {string} with raw value {string} and caret {int}",
  async ({ maskedField }, display: string, value: string, caret: number) => {
    await expect(maskedField.input).toHaveValue(display);
    await expect
      .poll(() =>
        maskedField.field.evaluate((field: M3eMaskedFieldElement) => ({
          value: field.value,
          submitted: field.form ? new FormData(field.form).get(field.name) : null,
          caret: field.shadowRoot?.querySelector("input")?.selectionStart,
        })),
      )
      .toEqual({ value, submitted: value, caret });
  },
);

When("the application cancels masked field beforeinput", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) =>
    field.addEventListener("beforeinput", (e) => e.preventDefault()),
  );
});

When("the application observes masked field edit events", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
    const events: Array<{ type: string; inputType: string; value: string; submitted: FormDataEntryValue | null }> = [];
    for (const type of ["beforeinput", "input"] as const) {
      field.addEventListener(type, (e) => {
        events.push({
          type,
          inputType: e.inputType,
          value: field.value,
          submitted: field.form ? new FormData(field.form).get(field.name) : null,
        });
        field.setAttribute("data-events", JSON.stringify(events));
      });
    }
  });
});

Then("one input event reports the updated masked field value", async ({ maskedField }) => {
  await expect
    .poll(() => maskedField.field.getAttribute("data-events"))
    .toBe(
      JSON.stringify([
        { type: "beforeinput", inputType: "deleteContentForward", value: "123456789", submitted: "123456789" },
        { type: "input", inputType: "deleteContentForward", value: "12356789", submitted: "12356789" },
      ]),
    );
});

Given("a masked phone field form", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Phone" name="phone" mask="(000) 000-0000"></m3e-masked-field></form>`;
});

When("the user enters a phone number", async ({ maskedField }) => maskedField.enter("1234567890"));

Then(
  "the masked phone is {string} with raw value {string}",
  async ({ maskedField }, display: string, value: string) => {
    await expect(maskedField.input).toHaveValue(display);
    await expect.poll(async () => (await maskedField.values()).value).toBe(value);
  },
);

Given("a masked SSN field with formatted submission", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="SSN" name="ssn" mask="000-00-0000"
    value-format="masked"></m3e-masked-field></form>`;
});

When("the user enters an incomplete SSN", async ({ maskedField }) => maskedField.enter("12345"));

Then("the field submits its formatted value and remains invalid", async ({ maskedField }) => {
  await expect
    .poll(() => maskedField.values())
    .toEqual({
      display: "123-45-",
      value: "12345",
      submitted: "123-45-",
      valid: false,
    });
});

When("the user completes the SSN", async ({ maskedField }) => maskedField.enter("123456789"));

Then("the complete masked value is valid", async ({ maskedField }) => {
  await expect
    .poll(() => maskedField.values())
    .toEqual({
      display: "123-45-6789",
      value: "123456789",
      submitted: "123-45-6789",
      valid: true,
    });
});

Given("a masked digit field", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Code" name="code" mask="000-000"></m3e-masked-field></form>`;
});

When("the user enters digits mixed with letters", async ({ maskedField }) => maskedField.enter("12a3456"));

Then("only the digits are accepted", async ({ maskedField }) => {
  await expect
    .poll(() => maskedField.values())
    .toEqual({
      display: "123-456",
      value: "123456",
      submitted: "123456",
      valid: true,
    });
});

Given("a masked field with letter patterns", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Code" name="code" mask="LLLA"></m3e-masked-field></form>`;
});

When("the user enters matching letters and digits", async ({ maskedField }) => maskedField.enter("Bxz4"));

Then("the value matches each pattern position", async ({ maskedField }) => {
  await expect
    .poll(() => maskedField.values())
    .toEqual({
      display: "Bxz4",
      value: "Bxz4",
      submitted: "Bxz4",
      valid: true,
    });
});

Given("a masked field with an optional leading position", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Code" name="code" mask="900"></m3e-masked-field></form>`;
});

When("the user enters two digits", async ({ maskedField }) => maskedField.enter("12"));

Then("the optional position is skipped and the required positions are complete", async ({ maskedField }) => {
  await expect
    .poll(() => maskedField.values())
    .toEqual({
      display: "12",
      value: "12",
      submitted: "12",
      valid: true,
    });
});

Given("a masked field with an alphanumeric pattern", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Code" name="code" mask="AAAA"></m3e-masked-field></form>`;
});

When("the user enters a four-character code", async ({ maskedField }) => maskedField.enter("ABcd"));

Then("all four characters are accepted and required", async ({ maskedField }) => {
  await expect
    .poll(() => maskedField.values())
    .toEqual({
      display: "ABcd",
      value: "ABcd",
      submitted: "ABcd",
      valid: true,
    });
  await maskedField.enter("ABc");
  await expect.poll(async () => (await maskedField.values()).valid).toBe(false);
});

Given("a masked field with digit and letter alternatives", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Code" name="code" mask="0000||LL-LL"></m3e-masked-field></form>`;
});

Then("the matching letter alternative is used", async ({ maskedField }) => {
  await expect
    .poll(() => maskedField.values())
    .toEqual({
      display: "AB-cd",
      value: "ABcd",
      submitted: "ABcd",
      valid: true,
    });
  await maskedField.enter("1234");
  await expect(maskedField.input).toHaveValue("1234");
});

Given("a masked field with {string} alternatives", ({ maskedField }, mask: string) => {
  maskedField.markup = `<form><m3e-masked-field label="Code" name="code" mask="${mask}"></m3e-masked-field></form>`;
});

When("the user enters {string} in the masked field", async ({ maskedField }, value: string) =>
  maskedField.enter(value),
);

Then(
  "the masked field displays {string} with raw value {string} and is {word}",
  async ({ maskedField }, display: string, value: string, validity: string) => {
    expect(["valid", "invalid"]).toContain(validity);
    await expect
      .poll(() => maskedField.values())
      .toEqual({
        display,
        value,
        submitted: value,
        valid: validity === "valid",
      });
  },
);

When("the application changes the mask to {string}", async ({ maskedField }, mask: string) => {
  await maskedField.field.evaluate(async (field: M3eMaskedFieldElement, value) => {
    field.mask = value;
    await field.updateComplete;
  }, mask);
});

When("the user types {string} in the masked field", async ({ maskedField }, value: string) => {
  await maskedField.input.pressSequentially(value);
});

When("the user presses {string} in the masked field", async ({ maskedField }, key: string) => {
  await maskedField.input.press(key);
});

Given("a masked field with a dynamic card-number mask", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Card number" name="card"
    mask="0000 0000 0000 0000"></m3e-masked-field></form>`;
});

When("the application configures the dynamic card-number mask", async ({ maskedField }) => {
  await maskedField.field.evaluate(async (field: M3eMaskedFieldElement) => {
    field.resolveMask = (value) => (/^3[47]/.test(value) ? "0000 000000 00000" : "0000 0000 0000 0000");
    await field.updateComplete;
  });
});

Then("the masked field caret is at {int}", async ({ maskedField }, position: number) => {
  await expect.poll(() => maskedField.input.evaluate((input: HTMLInputElement) => input.selectionStart)).toBe(position);
});

When("the application sets the raw value to {string}", async ({ maskedField }, value: string) => {
  await maskedField.field.evaluate(async (field: M3eMaskedFieldElement, value) => {
    field.value = value;
    await field.updateComplete;
  }, value);
});

When("the application removes the dynamic mask resolver", async ({ maskedField }) => {
  await maskedField.field.evaluate(async (field: M3eMaskedFieldElement) => {
    field.resolveMask = undefined;
    await field.updateComplete;
  });
});

Given("a masked field with a resolver that selects a short mask for an x prefix", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Code" name="code" mask="00-00"></m3e-masked-field></form>`;
});

When("the application configures the prefix mask resolver", async ({ maskedField }) => {
  await maskedField.field.evaluate(async (field: M3eMaskedFieldElement) => {
    field.resolveMask = (value) => (value.startsWith("x") ? "0-0" : "00-00");
    await field.updateComplete;
  });
});

When("the user blurs the masked field", async ({ maskedField }) => maskedField.input.blur());

Given("a masked field with a dynamically expanding mask", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Code" name="code" mask="0000"></m3e-masked-field></form>`;
});

When("the application configures the expanding mask resolver", async ({ maskedField }) => {
  await maskedField.field.evaluate(async (field: M3eMaskedFieldElement) => {
    field.resolveMask = (value) => (value.startsWith("12") ? "0000-0000" : "0000");
    await field.updateComplete;
  });
});

Given("a form with a formatted masked field and an initial card number", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Card number" name="card" mask="0000 0000 0000 0000"
    value="371234567890123" value-format="masked"></m3e-masked-field></form>`;
});

Then(
  "the masked field displays and submits {string} with raw value {string}",
  async ({ maskedField }, display: string, value: string) => {
    await expect.poll(() => maskedField.values()).toEqual({ display, value, submitted: display, valid: true });
  },
);

When("the masked field form is reset", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
    if (!field.form) throw new Error("Masked field form is missing.");
    field.form.reset();
  });
});

Given("a formatted masked field with a prefix mask resolver", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Code" name="code" mask="00-00"
    value-format="masked"></m3e-masked-field></form>`;
});

Then(
  "the masked field displays and submits {string} with raw value {string} and is invalid",
  async ({ maskedField }, display: string, value: string) => {
    await expect.poll(() => maskedField.values()).toEqual({ display, value, submitted: display, valid: false });
  },
);

Then("a resolver that returns a non-string value fails", async ({ maskedField }) => {
  await expect(
    maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
      try {
        Reflect.set(field, "resolveMask", () => null);
      } finally {
        field.resolveMask = undefined;
      }
    }),
  ).rejects.toThrow("resolveMask must return a mask string.");
});

Given("a form with a formatted masked field and an initial alternative value", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Code" name="code" mask="00-00||00/000"
    value="12345" value-format="masked"></m3e-masked-field></form>`;
});

Given("a masked field with a letter literal", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Code" name="code" mask="LL\\aLL"></m3e-masked-field></form>`;
});

Given("a masked field with escaped literals", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Code" name="code" mask="\\A00\\|\\|00"></m3e-masked-field></form>`;
});

When("the user moves the masked caret to {int}", async ({ maskedField }, position: number) => {
  await maskedField.input.focus();
  await maskedField.input.evaluate(
    (input: HTMLInputElement, offset) => input.setSelectionRange(offset, offset),
    position,
  );
});

When("the user copies a masked selection without writing to the system clipboard", async ({ maskedField }) => {
  await maskedField.input.evaluate((input: HTMLInputElement) => {
    input.addEventListener(
      "copy",
      (e) => {
        e.preventDefault();
        const field = (input.getRootNode() as ShadowRoot).host;
        field.setAttribute("data-copied", input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0));
      },
      { once: true },
    );
    input.focus();
    input.setSelectionRange(3, 7);
  });
  await maskedField.input.press("ControlOrMeta+C");
});
Then("the copied selection includes its visible separators", async ({ maskedField }) => {
  await expect(maskedField.field).toHaveAttribute("data-copied", "-45-");
  await expect(maskedField.input).toHaveValue("123-45-6789");
  await expect.poll(async () => (await maskedField.values()).value).toBe("123456789");
});
When("the browser simulates pasting into the masked selection", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
    const input = field.shadowRoot?.querySelector("input");
    if (!input) throw new Error("Masked field input is missing.");

    field.addEventListener(
      "input",
      (e) => {
        field.setAttribute(
          "data-paste-input",
          JSON.stringify({ inputType: e.inputType, data: e.dataTransfer?.getData("text/plain") }),
        );
      },
      { once: true },
    );

    const dataTransfer = new DataTransfer();
    dataTransfer.setData("text/plain", "98");
    input.setSelectionRange(4, 6);
    const paste = new ClipboardEvent("paste", {
      bubbles: true,
      cancelable: true,
      composed: true,
      clipboardData: dataTransfer,
    });
    const before = new InputEvent("beforeinput", {
      bubbles: true,
      cancelable: true,
      composed: true,
      inputType: "insertFromPaste",
      dataTransfer,
    });
    if (!input.dispatchEvent(paste) || !input.dispatchEvent(before)) return;
    input.setRangeText("98", 4, 6, "end");
    input.dispatchEvent(
      new InputEvent("input", { bubbles: true, composed: true, inputType: "insertFromPaste", dataTransfer }),
    );
  });
});
Then("the pasted value updates the mask and forwards the paste input details", async ({ maskedField }) => {
  await expect(maskedField.input).toHaveValue("123-98-6789");
  await expect.poll(async () => (await maskedField.values()).value).toBe("123986789");
  await expect(maskedField.field).toHaveAttribute(
    "data-paste-input",
    JSON.stringify({ inputType: "insertFromPaste", data: "98" }),
  );
});

When("the browser simulates cutting a masked selection", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
    const input = field.shadowRoot?.querySelector("input");
    if (!input) throw new Error("Masked field input is missing.");

    field.addEventListener("input", (e) => field.setAttribute("data-cut-input", e.inputType), { once: true });
    const dataTransfer = new DataTransfer();
    input.setSelectionRange(0, 4);
    const cut = new ClipboardEvent("cut", {
      bubbles: true,
      cancelable: true,
      composed: true,
      clipboardData: dataTransfer,
    });
    const before = new InputEvent("beforeinput", {
      bubbles: true,
      cancelable: true,
      composed: true,
      inputType: "deleteByCut",
    });
    if (!input.dispatchEvent(cut) || !input.dispatchEvent(before)) return;
    input.setRangeText("", 0, 4, "end");
    input.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true, inputType: "deleteByCut" }));
  });
});
Then("the cut updates the masked value and reports a cut input event", async ({ maskedField }) => {
  await expect(maskedField.input).toHaveValue("456-78-9");
  await expect.poll(async () => (await maskedField.values()).value).toBe("456789");
  await expect(maskedField.field).toHaveAttribute("data-cut-input", "deleteByCut");
});

When("the application replaces a selection using the field API", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
    field.selectionStart = 0;
    field.selectionEnd = 3;
    field.setRangeText("987");
  });
});

Then("the replacement updates the raw value, display, and selection", async ({ maskedField }) => {
  await expect(maskedField.input).toHaveValue("987-45-6789");
  await expect
    .poll(() =>
      maskedField.field.evaluate((field: M3eMaskedFieldElement) => ({
        value: field.value,
        start: field.selectionStart,
        end: field.selectionEnd,
        direction: field.selectionDirection,
      })),
    )
    .toEqual({ value: "987456789", start: 0, end: 4, direction: "forward" });
});

Given("a masked field with native input hints", ({ maskedField }) => {
  maskedField.markup = `<m3e-masked-field inputmode="numeric" enterkeyhint="done" spellcheck="false"></m3e-masked-field>`;
});

Then("the native input hints follow the host attributes and properties", async ({ maskedField }) => {
  await expect(maskedField.input).toHaveAttribute("inputmode", "numeric");
  await expect(maskedField.input).toHaveAttribute("enterkeyhint", "done");
  await expect(maskedField.input).toHaveAttribute("spellcheck", "false");

  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
    field.inputMode = "tel";
    field.enterKeyHint = "next";
    field.spellcheck = true;
  });
  await expect(maskedField.input).toHaveAttribute("inputmode", "tel");
  await expect(maskedField.input).toHaveAttribute("enterkeyhint", "next");
  await expect(maskedField.input).toHaveAttribute("spellcheck", "true");
});

Given("a required clearable masked SSN field with a value", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="SSN" name="ssn" mask="000-00-0000"
    value="123456789" required clearable></m3e-masked-field></form>`;
});

When("the application observes masked field clear events", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
    const events: Array<{ type: string; value: string; submitted: FormDataEntryValue | null; valid: boolean }> = [];
    for (const type of ["input", "clear"]) {
      field.addEventListener(type, () => {
        if (!field.form) throw new Error("Masked field form is missing.");
        events.push({
          type,
          value: field.value,
          submitted: new FormData(field.form).get(field.name),
          valid: field.validity.valid,
        });
        field.setAttribute("data-clear-events", JSON.stringify(events));
      });
    }
  });
});
When("the user activates the masked field clear button", async ({ maskedField }) => {
  await maskedField.field.getByRole("button", { name: "Clear" }).click();
});
Then(
  "the masked field is empty, focused, and {word} with input followed by clear",
  async ({ maskedField }, validity: string) => {
    expect(["valid", "invalid"]).toContain(validity);
    await expect(maskedField.input).toHaveValue("");
    await expect(maskedField.input).toBeFocused();
    await expect(maskedField.field.getByRole("button", { name: "Clear" })).toHaveCount(0);
    await expect
      .poll(async () => JSON.parse((await maskedField.field.getAttribute("data-clear-events")) ?? "[]"))
      .toEqual([
        { type: "input", value: "", submitted: "", valid: validity === "valid" },
        { type: "clear", value: "", submitted: "", valid: validity === "valid" },
      ]);
  },
);
When("the application makes the masked field read-only", async ({ maskedField }) => {
  await maskedField.field.evaluate(async (field: M3eMaskedFieldElement) => {
    field.readonly = true;
    await field.updateComplete;
  });
});
Then("the masked field cannot be cleared and remains in form data", async ({ maskedField }) => {
  await expect(maskedField.field.getByRole("button", { name: "Clear" })).toHaveCount(0);
  expect(
    await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
      field.clear();
      if (!field.form) throw new Error("Masked field form is missing.");
      return { value: field.value, submitted: new FormData(field.form).get(field.name), valid: field.validity.valid };
    }),
  ).toEqual({ value: "123456789", submitted: "123456789", valid: true });
});
When("the application disables the masked field instead", async ({ maskedField }) => {
  await maskedField.field.evaluate(async (field: M3eMaskedFieldElement) => {
    field.readonly = false;
    field.disabled = true;
    await field.updateComplete;
  });
});
Then("the masked field cannot be cleared and is excluded from form data", async ({ maskedField }) => {
  await expect(maskedField.field.getByRole("button", { name: "Clear" })).toHaveCount(0);
  expect(
    await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
      field.clear();
      if (!field.form) throw new Error("Masked field form is missing.");
      return { value: field.value, submitted: new FormData(field.form).get(field.name), valid: field.validity.valid };
    }),
  ).toEqual({ value: "123456789", submitted: null, valid: true });
});
When("the application re-enables the masked field", async ({ maskedField }) => {
  await maskedField.field.evaluate(async (field: M3eMaskedFieldElement) => {
    field.disabled = false;
    await field.updateComplete;
  });
});
Then("the masked value is submitted and the clear button is available", async ({ maskedField }) => {
  await expect(maskedField.field.getByRole("button", { name: "Clear" })).toBeVisible();
  await expect
    .poll(() => maskedField.values())
    .toEqual({
      display: "123-45-6789",
      value: "123456789",
      submitted: "123456789",
      valid: true,
    });
});

When("the application clears the masked field", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => field.clear());
});

Given("a required masked SSN field form", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="SSN" name="ssn" mask="000-00-0000"
    required></m3e-masked-field></form>`;
});

Then("the empty required masked field reports a cancelable invalid event", async ({ maskedField }) => {
  expect(
    await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
      let cancelable: boolean | undefined;
      field.addEventListener("invalid", (e) => {
        cancelable = e.cancelable;
        e.preventDefault();
      });
      return {
        willValidate: field.willValidate,
        valid: field.checkValidity(),
        missing: field.validity.valueMissing,
        message: field.validationMessage.length > 0,
        cancelable,
      };
    }),
  ).toEqual({ willValidate: true, valid: false, missing: true, message: true, cancelable: true });
});
Then("the incomplete masked field reports its validation message", async ({ maskedField }) => {
  expect(
    await maskedField.field.evaluate((field: M3eMaskedFieldElement) => ({
      valid: field.checkValidity(),
      customError: field.validity.customError,
      message: field.validationMessage,
    })),
  ).toEqual({ valid: false, customError: true, message: "The value is incomplete." });
});
Then("a custom masked field validation message can be reported and cleared", async ({ maskedField }) => {
  expect(
    await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
      let invalidEvents = 0;
      field.addEventListener("invalid", (e) => {
        invalidEvents++;
        e.preventDefault();
      });
      field.setCustomValidity("Invalid SSN");
      const reported = [field.reportValidity(), field.validity.customError, field.validationMessage, invalidEvents];
      field.setCustomValidity("");
      return { reported, cleared: [field.checkValidity(), field.validity.customError, field.validationMessage] };
    }),
  ).toEqual({ reported: [false, true, "Invalid SSN", 1], cleared: [true, false, ""] });
});

When("the user leaves the masked field", async ({ maskedField }) => {
  await maskedField.input.blur();
});
Then("the masked field shows the incomplete value error", async ({ maskedField }) => {
  await expect(maskedField.input).toHaveAttribute("aria-invalid", "true");
  await expect(maskedField.field.locator("m3e-form-field").getByText("The value is incomplete.")).toBeVisible();
});
When("the application sets and clears a custom masked field error", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => field.setCustomValidity("Invalid SSN"));
  await expect
    .poll(() => maskedField.field.evaluate((field: M3eMaskedFieldElement) => field.validationMessage))
    .toBe("Invalid SSN");
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => field.setCustomValidity(""));
});
When("the application toggles a manual masked field error", async ({ maskedField }) => {
  await maskedField.field.evaluate(async (field: M3eMaskedFieldElement) => {
    const formField = field.shadowRoot?.querySelector<M3eFormFieldElement>("m3e-form-field");
    if (!formField) throw new Error("Masked form field is missing.");
    field.errorText = "Invalid SSN";
    field.error = true;
    await field.updateComplete;
    await formField.updateComplete;
    field.error = false;
    field.errorText = "";
    await field.updateComplete;
    await formField.updateComplete;
  });
});
Then("the masked field no longer shows an error", async ({ maskedField }) => {
  await expect(maskedField.input).not.toHaveAttribute("aria-invalid", "true");
  await expect(maskedField.field.locator("m3e-form-field").getByText("The value is incomplete.")).toBeHidden();
});

Given("a read-only masked field with a forced error", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Code" mask="0000" readonly error error-text="Unavailable"></m3e-masked-field></form>`;
});
Then("the read-only masked field presents and clears its forced error", async ({ maskedField }) =>
  assertReadOnlyForcedError(maskedField.field, maskedField.input),
);

Then("changing a manual masked field error preserves custom validity", async ({ maskedField }) => {
  await maskedField.field.evaluate(async (field: M3eMaskedFieldElement) => {
    field.setCustomValidity("Server error");
    field.errorText = "Manual error";
    field.error = true;
    await field.updateComplete;
    await field.shadowRoot?.querySelector("m3e-form-field")?.updateComplete;
  });
  await expect
    .poll(() => maskedField.input.evaluate((input: HTMLInputElement) => input.validationMessage))
    .toBe("Server error");
  await maskedField.field.evaluate(async (field: M3eMaskedFieldElement) => {
    field.errorText = "Updated error";
    await field.updateComplete;
    await field.shadowRoot?.querySelector("m3e-form-field")?.updateComplete;
  });
  await expect
    .poll(() => maskedField.input.evaluate((input: HTMLInputElement) => input.validationMessage))
    .toBe("Server error");
  await maskedField.field.evaluate(async (field: M3eMaskedFieldElement) => {
    field.error = false;
    await field.updateComplete;
    await field.shadowRoot?.querySelector("m3e-form-field")?.updateComplete;
  });
  await expect
    .poll(() => maskedField.input.evaluate((input: HTMLInputElement) => input.validationMessage))
    .toBe("Server error");
});

Then("a new masked field retains and clears custom validity before and after connection", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const field = document.createElement("m3e-masked-field");
    field.setCustomValidity("Invalid code");
    const before = [field.checkValidity(), field.validity.customError, field.validationMessage];
    document.body.append(field);
    await field.updateComplete;
    const connected = [field.checkValidity(), field.validationMessage];
    field.setCustomValidity("");
    const cleared = [field.checkValidity(), field.validity.customError, field.validationMessage];
    field.remove();
    return { before, connected, cleared };
  });
  expect(result).toEqual({
    before: [false, true, "Invalid code"],
    connected: [false, "Invalid code"],
    cleared: [true, false, ""],
  });
});

When("the browser autofills the masked input without an input event", async ({ autofill }) => {
  await autofill.forceAutofill(
    'document.querySelector("m3e-masked-field").shadowRoot.querySelector("input")',
    "123-45-6789",
    true,
  );
});
When("the browser clears the masked input's autofill state and value", async ({ autofill }) => {
  await autofill.forceAutofill(
    'document.querySelector("m3e-masked-field").shadowRoot.querySelector("input")',
    "",
    false,
  );
});

Then("masked field focus, selection, and click APIs operate on the input", async ({ maskedField }) => {
  const result = await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
    let clicks = 0;
    field.parentElement?.addEventListener("select", (e) => {
      field.setAttribute("data-select-target", String(e.target === field && e.bubbles && e.composed));
    });
    field.shadowRoot?.querySelector("input")?.addEventListener("click", () => clicks++);
    field.focus();
    const focused = field.shadowRoot?.activeElement?.localName === "input";
    field.select();
    const all = [field.selectionStart, field.selectionEnd];
    field.selectionStart = 1;
    field.selectionEnd = 4;
    field.selectionDirection = "backward";
    const selection = [field.selectionStart, field.selectionEnd, field.selectionDirection];
    field.setSelectionRange(4, 6, "forward");
    const range = [field.selectionStart, field.selectionEnd, field.selectionDirection];
    field.setRangeText("98", 0, 2, "end");
    const replacement = [field.value, field.selectionStart, field.selectionEnd];
    field.click();
    field.blur();
    return { focused, all, selection, range, replacement, clicks, blurred: field.shadowRoot?.activeElement === null };
  });
  expect(result).toEqual({
    focused: true,
    all: [0, 11],
    selection: [1, 4, "backward"],
    range: [4, 6, "forward"],
    replacement: ["983456789", 2, 2],
    clicks: 1,
    blurred: true,
  });
  await expect(maskedField.input).toHaveValue("983-45-6789");
  await expect(maskedField.field).toHaveAttribute("data-select-target", "true");
});

When("the application observes masked field editing events", async ({ maskedField }) => {
  await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
    const events: Array<{
      type: string;
      data: string | null;
      inputType: string | null;
      submitted: FormDataEntryValue | null;
    }> = [];
    for (const type of ["beforeinput", "input", "change"]) {
      field.addEventListener(type, (e) => {
        if (!field.form) throw new Error("Masked field form is missing.");
        events.push({
          type,
          data: e instanceof InputEvent ? e.data : null,
          inputType: e instanceof InputEvent ? e.inputType : null,
          submitted: new FormData(field.form).get(field.name),
        });
        field.setAttribute("data-edit-events", JSON.stringify(events));
      });
    }
  });
});
When("the user types and commits a masked character", async ({ maskedField }) => {
  await maskedField.input.pressSequentially("1");
  await maskedField.input.blur();
});
Then("the masked field reports beforeinput, input, and change with form values", async ({ maskedField }) => {
  await expect
    .poll(async () => JSON.parse((await maskedField.field.getAttribute("data-edit-events")) ?? "[]"))
    .toEqual([
      { type: "beforeinput", data: "1", inputType: "insertText", submitted: "" },
      { type: "input", data: "1", inputType: "insertText", submitted: "1" },
      { type: "change", data: null, inputType: null, submitted: "1" },
    ]);
});

Then("a noncancelable masked field beforeinput is forwarded without cancellation", async ({ maskedField }) => {
  const result = await maskedField.field.evaluate((field: M3eMaskedFieldElement) => {
    let forwarded: { cancelable: boolean; defaultPrevented: boolean } | undefined;
    field.addEventListener("beforeinput", (e) => {
      e.preventDefault();
      forwarded = { cancelable: e.cancelable, defaultPrevented: e.defaultPrevented };
    });
    const native = new InputEvent("beforeinput", { bubbles: true, composed: true, cancelable: false });
    field.shadowRoot!.querySelector("input")!.dispatchEvent(native);
    return { forwarded, nativePrevented: native.defaultPrevented };
  });
  expect(result).toEqual({ forwarded: { cancelable: false, defaultPrevented: false }, nativePrevented: false });
});

Given("a field without a mask", ({ maskedField }) => {
  maskedField.markup = `<form><m3e-masked-field label="Code" name="code"></m3e-masked-field></form>`;
});

Given("a required masked field with a native implicit submitter", ({ implicit }) => {
  implicit.configure("masked-field", "native");
});
When("the masked field implicit submission form renders", async ({ implicit }) => implicit.render());
Then("Enter reports the invalid masked field and submits when valid", async ({ implicit }) =>
  implicit.expectInvalidThenValid(),
);
