import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";
import type { M3eTextFieldElement } from "@m3e/web/text-field";

import { expect, test as componentTest } from "../fixtures";
import { AutofillHarness } from "../autofill/autofill.harness";
import { assertReadOnlyForcedError } from "../form-field/form-field.harness";
import { ImplicitSubmissionHarness } from "../implicit-submission.harness";
import { TextFieldHarness } from "./text-field.harness";

export const test = mergeTests(componentTest, bddTest).extend<{
  textField: TextFieldHarness;
  autofill: AutofillHarness;
  implicit: ImplicitSubmissionHarness;
}>({
  textField: async ({ page, render }, use) => use(new TextFieldHarness(page, render)),
  autofill: async ({ page, render }, use) => use(new AutofillHarness(page, render)),
  implicit: async ({ page, render }, use) => use(new ImplicitSubmissionHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("French text, masked, number, and textarea fields", ({ textField }) => {
  textField.markup = `<div lang="fr-CA">
    <m3e-text-field label="Text" value="Example" clearable></m3e-text-field>
    <m3e-masked-field label="Mask" value="123" mask="000" clearable></m3e-masked-field>
    <m3e-number-field label="Number" value="3" clearable></m3e-number-field>
    <m3e-textarea label="Area" value="Example" clearable></m3e-textarea>
  </div>`;
});
When("the localized fields render", async ({ textField }) =>
  textField.render("globalThis.registerFieldTranslations = registerTranslations;"),
);
Then("the {string} action {string} uses language {string}", async ({ page }, selector, name, lang) =>
  expect(page.locator(selector).getByRole("button", { name, exact: true })).toHaveAttribute("lang", lang),
);
When("French field translations are registered", async ({ page }) =>
  page.evaluate(() => {
    const register = (
      globalThis as typeof globalThis & {
        registerFieldTranslations: (
          locale: string,
          messages: {
            textField: { clear: string; showPassword: string; hidePassword: string };
            maskedField: { clear: string };
            numberField: { clear: string; decrement: string; increment: string };
            textarea: { clear: string };
          },
        ) => void;
      }
    ).registerFieldTranslations;
    register("fr", {
      textField: { clear: "Effacer texte", showPassword: "Afficher", hidePassword: "Masquer" },
      maskedField: { clear: "Effacer masque" },
      numberField: { clear: "Effacer nombre", decrement: "Diminuer", increment: "Augmenter" },
      textarea: { clear: "Effacer zone" },
    });
  }),
);
When("the text field clear label is overridden", async ({ textField }) =>
  textField.field.evaluate((element) => element.setAttribute("clear-label", "Erase")),
);
Then("the {string} action {string} has no explicit language", async ({ page }, selector: string, name: string) =>
  expect(page.locator(selector).getByRole("button", { name, exact: true })).not.toHaveAttribute("lang"),
);
When("the text field clear label override is removed", async ({ textField }) =>
  textField.field.evaluate((element) => element.removeAttribute("clear-label")),
);

Given("a form with a required text field", ({ textField }) => {
  textField.markup = `<form id="text-form"><m3e-text-field name="email" label="Email" required></m3e-text-field></form>`;
});

Given("a form with an optional text field", ({ textField }) => {
  textField.markup = `<form id="text-form"><m3e-text-field name="email" label="Email"></m3e-text-field></form>`;
});

Given("a form with a disabled required text field", ({ textField }) => {
  textField.markup = `<form id="text-form"><m3e-text-field name="email" label="Email" required disabled></m3e-text-field></form>`;
});

Given("a text field with prefix and suffix content", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Amount">
    <span slot="prefix">$</span>
    <button slot="suffix" type="button">Clear</button>
  </m3e-text-field>`;
});

Given("text fields with form-level and explicit autocomplete settings", ({ textField }) => {
  textField.markup = `<form id="text-form" autocomplete="off">
    <m3e-text-field label="Default"></m3e-text-field>
    <m3e-text-field label="Email" autocomplete="email"></m3e-text-field>
  </form>`;
});

When("the text field renders", async ({ textField }) => textField.render());

When("the application makes the text field required", async ({ textField }) => textField.makeRequired());

Then("form validation fails and the text field receives a cancelable invalid event", async ({ textField }) => {
  const validity = await textField.checkFormValidity();
  expect(validity.valid).toBe(false);
  expect(validity.invalidEventCount).toBe(1);
  expect(validity.invalidEventIsCancelable).toBe(true);
});
Then("a newly connected text field focuses its native control immediately", async ({ page }) => {
  const focused = await page.evaluate(() => {
    const field = document.createElement("m3e-text-field");
    field.focus();
    const detached = document.activeElement !== field;
    document.body.append(field);
    const notFocusedOnConnect = document.activeElement !== field;
    field.focus();
    const focused = document.activeElement === field && field.shadowRoot?.activeElement?.localName === "input";
    const floated = field.shadowRoot?.querySelector("m3e-form-field")?.matches(":state(--float-label)");
    field.remove();
    return detached && notFocusedOnConnect && focused && floated;
  });
  expect(focused).toBe(true);
});
Then("text field custom validity works before connection and can be cleared", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const field = document.createElement("m3e-text-field");
    field.setCustomValidity("Invalid name");
    const before = [field.checkValidity(), field.validity.customError, field.validationMessage];
    document.body.append(field);
    await field.updateComplete;
    await field.shadowRoot?.querySelector("m3e-form-field")?.updateComplete;
    const after = [field.checkValidity(), field.validationMessage];
    field.setCustomValidity("");
    const cleared = [field.checkValidity(), field.validity.customError, field.validationMessage];
    field.remove();
    return { before, after, cleared };
  });
  expect(result).toEqual({
    before: [false, true, "Invalid name"],
    after: [false, "Invalid name"],
    cleared: [true, false, ""],
  });
});
Then("text field validity immediately reflects required, value, pattern, and readonly changes", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const field = document.createElement("m3e-text-field");
    document.body.append(field);
    field.required = true;
    const beforeRender = [field.validity.valueMissing, field.validationMessage !== "", field.checkValidity()];
    await field.updateComplete;
    field.value = "abc";
    field.pattern = "[A-Z]+";
    const pattern = [field.validationMessage !== "", field.validity.patternMismatch, field.checkValidity()];
    field.readonly = true;
    const readonly = [field.checkValidity(), field.validity.valid];
    field.readonly = false;
    field.value = "ABC";
    const populated = [field.checkValidity(), field.validity.valid];
    field.remove();
    return { beforeRender, pattern, readonly, populated };
  });
  expect(result).toEqual({
    beforeRender: [true, true, false],
    pattern: [true, true, false],
    readonly: [true, true],
    populated: [true, true],
  });
});
Then("reporting a new required text field's validity focuses its native control", async ({ page }) => {
  const result = await page.evaluate(() => {
    const field = document.createElement("m3e-text-field");
    field.required = true;
    document.body.append(field);
    const valid = field.reportValidity();
    const focused = document.activeElement === field && field.shadowRoot?.activeElement?.localName === "input";
    field.remove();
    return { valid, focused };
  });
  expect(result).toEqual({ valid: false, focused: true });
});

Given("a form with a required text field and a submit button", ({ textField }) => {
  textField.markup = `<form id="text-form">
    <m3e-text-field name="name" label="Name" required></m3e-text-field>
    <button id="submit" type="submit" name="action" value="save">Submit</button>
  </form>`;
});
When("the application observes text field form submission", async ({ textField }) => textField.observeSubmission());
When("the user submits the text field form", async ({ textField }) => textField.submit());
Then("the text field input is focused and the form is not submitted", async ({ textField }) => {
  await expect(textField.input).toBeFocused();
  await expect(textField.form).not.toHaveAttribute("data-submitted");
});
When("the user enters a valid name", async ({ textField }) => textField.input.fill("Ada"));
Then("the form is submitted with the text field value", async ({ textField }) => {
  await expect(textField.form).toHaveAttribute("data-submitted", "Ada");
});

When("the application reports the form validity", async ({ textField }) => {
  expect(await textField.reportValidity("form")).toBe(false);
});
Then("the text field input is focused", async ({ textField }) => {
  await expect(textField.input).toBeFocused();
});
When("the application reports the text field validity", async ({ textField }) => {
  expect(await textField.reportValidity("field")).toBe(false);
});

When("the application cancels the text field invalid event", async ({ textField }) => textField.cancelInvalid());
Then("the submit button remains focused and the form is not submitted", async ({ textField }) => {
  await expect(textField.form.locator('button[type="submit"]')).toBeFocused();
  await expect(textField.form).not.toHaveAttribute("data-submitted");
});

Then("form validation passes without an invalid event", async ({ textField }) => {
  const validity = await textField.checkFormValidity();
  expect(validity.valid).toBe(true);
  expect(validity.invalidEventCount).toBe(0);
});

Then("the text field forwards its prefix and suffix", async ({ textField }) => {
  await expect.poll(() => textField.forwardedAffixText()).toEqual({ prefix: "$", suffix: "Clear" });
});

Then("the native autocomplete hints are preserved", async ({ textField }) => {
  await expect.poll(() => textField.autocompleteAttributes()).toEqual([null, "email"]);
});

Given("a required text field in a form", ({ textField }) => {
  textField.markup = `<form><m3e-text-field label="Name" name="name" required clearable maxlength="10">
    </m3e-text-field></form>`;
});
When("the browser autofills the text field input without an input event", async ({ autofill }) =>
  autofill.forceAutofill('document.querySelector("m3e-text-field").shadowRoot.querySelector("input")', "Ada", true),
);
Then("the text field value, form data, validity and label reflect the autofilled value", async ({ page }) => {
  const field = page.locator("m3e-text-field");
  await expect.poll(() => field.evaluate((x: M3eTextFieldElement) => x.value)).toBe("Ada");
  await expect
    .poll(() => page.locator("form").evaluate((form: HTMLFormElement) => new FormData(form).get("name")))
    .toBe("Ada");
  await expect.poll(() => field.evaluate((x: M3eTextFieldElement) => x.validity.valid)).toBe(true);
  await expect(field.locator(".counter")).toHaveText("3 / 10");
  await expect(field.locator('m3e-icon-button[aria-label="Clear"]')).toBeVisible();
  await expect
    .poll(() => field.locator("m3e-form-field").evaluate((x) => x.matches(":state(--float-label)")))
    .toBe(true);
});
When("the browser clears the text field input's autofill state and value", async ({ autofill }) =>
  autofill.forceAutofill('document.querySelector("m3e-text-field").shadowRoot.querySelector("input")', "", false),
);
Then("the text field value, form data, validity and label reflect the empty value", async ({ page }) => {
  const field = page.locator("m3e-text-field");
  await expect.poll(() => field.evaluate((x: M3eTextFieldElement) => x.value)).toBe("");
  await expect
    .poll(() => page.locator("form").evaluate((form: HTMLFormElement) => new FormData(form).get("name")))
    .toBe("");
  await expect.poll(() => field.evaluate((x: M3eTextFieldElement) => x.validity.valid)).toBe(false);
  await expect(field.locator(".counter")).toHaveText("0 / 10");
  await expect(field.locator('m3e-icon-button[aria-label="Clear"]')).toHaveCount(0);
  await expect
    .poll(() => field.locator("m3e-form-field").evaluate((x) => x.matches(":state(--float-label)")))
    .toBe(false);
});

Given("a required clearable text field with a value", ({ textField }) => {
  textField.markup = `<form id="text-form"><m3e-text-field name="name" label="Name" value="Ada"
    required clearable clear-label="Clear name"></m3e-text-field></form>`;
});
When("the application observes text field clear events", async ({ textField }) => textField.observeClear());
When("the user activates the text field clear button", async ({ textField }) => textField.clearButton.click());
Then("the text field is empty and focused", async ({ textField }) => {
  await expect(textField.input).toHaveValue("");
  await expect(textField.input).toBeFocused();
});
Then("the clear action reports the updated value and invalid form state", async ({ textField }) => {
  await expect(textField.field).toHaveAttribute("data-events", "input,clear");
  await expect(textField.field).toHaveAttribute("data-form-value", "");
  await expect(textField.field).toHaveAttribute("data-form-valid", "false");
});
Then("the text field clear button is hidden", async ({ textField }) => {
  await expect(textField.clearButton).toHaveCount(0);
});

Given("an empty clearable text field", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Name" clearable clear-label="Clear name"></m3e-text-field>`;
});
When("the user enters text into the text field", async ({ textField }) => textField.input.fill("Ada"));
Then("the text field clear button is visible", async ({ textField }) => {
  await expect(textField.clearButton).toBeVisible();
});
When("the application makes the text field read-only", async ({ textField }) =>
  textField.setEditableState(true, false),
);
Then("clearing the text field programmatically leaves its value unchanged", async ({ textField }) => {
  expect(await textField.clearProgrammatically()).toEqual({ previous: "Ada", current: "Ada", events: 0 });
});
When("the application makes the text field disabled instead", async ({ textField }) =>
  textField.setEditableState(false, true),
);

Given("a text field with a value and no clearable attribute", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Name" value="Ada" clear-label="Clear name"></m3e-text-field>`;
});

Given("a clearable text field with a custom icon and suffix", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Name" value="Ada" clearable clear-label="Clear name">
    <span slot="clear-icon">Custom icon</span>
    <span slot="suffix">Suffix</span>
  </m3e-text-field>`;
});
Then("the custom clear icon and suffix are displayed", async ({ textField }) => {
  await expect(textField.field.locator('span[slot="clear-icon"]')).toBeVisible();
  await expect(textField.field.locator('span[slot="suffix"]')).toBeVisible();
  const icon = await textField.field.evaluate(
    (field) =>
      field.shadowRoot?.querySelector<HTMLSlotElement>('slot[name="clear-icon"]')?.assignedElements()[0]?.textContent,
  );
  expect(icon).toBe("Custom icon");
});

Given("a password field with a visibility action and custom icons", ({ textField }) => {
  textField.markup = `<form id="text-form"><m3e-text-field label="Password" name="password"
    type="password" value="example" password-toggle clearable clear-label="Clear password"
    show-password-label="Reveal password" hide-password-label="Conceal password">
    <span slot="show-password-icon">Show icon</span>
    <span slot="hide-password-icon">Hide icon</span>
    <span slot="suffix">Suffix</span>
  </m3e-text-field></form>`;
});
Then("the password is masked and the show action is available", async ({ textField }) => {
  await expect(textField.input).toHaveAttribute("type", "password");
  await expect(textField.field.getByRole("button", { name: /^(Show|Reveal) password$/ })).toBeVisible();
  if (await textField.field.locator('[slot="show-password-icon"]').count()) {
    await expect(textField.field.locator('[slot="show-password-icon"]')).toBeVisible();
    await expect(textField.field.getByRole("button", { name: "Clear password" })).toBeVisible();
    await expect(textField.field.locator('span[slot="suffix"]')).toBeVisible();
  }
});
When("the user selects part of the password", async ({ textField }) => {
  await textField.input.focus();
  await textField.input.evaluate((input: HTMLInputElement) => input.setSelectionRange(1, 4, "backward"));
  await textField.field.evaluate((field) => {
    field.setAttribute("data-edit-events", "0");
    for (const type of ["input", "change"]) {
      field.addEventListener(type, () => {
        field.setAttribute("data-edit-events", String(Number(field.getAttribute("data-edit-events")) + 1));
      });
    }
  });
});
When("the user activates the password visibility action", async ({ textField }) =>
  textField.field.getByRole("button", { name: /^(Show|Hide|Reveal|Conceal) password$/ }).click(),
);
Then("the password is visible and the hide action is available", async ({ textField }) => {
  await expect(textField.input).toHaveAttribute("type", "text");
  await expect(textField.field.getByRole("button", { name: /^(Hide|Conceal) password$/ })).toBeVisible();
  if (await textField.field.locator('[slot="hide-password-icon"]').count()) {
    await expect(textField.field.locator('[slot="hide-password-icon"]')).toBeVisible();
  }
  await expect.poll(() => textField.field.evaluate((field: M3eTextFieldElement) => field.type)).toBe("password");
});
Then("the password selection and form value are unchanged", async ({ textField }) => {
  await expect(textField.input).toHaveValue("example");
  await expect
    .poll(() =>
      textField.input.evaluate((input: HTMLInputElement) => [
        input.selectionStart,
        input.selectionEnd,
        input.selectionDirection,
      ]),
    )
    .toEqual([1, 4, "backward"]);
  await expect
    .poll(() => textField.form.evaluate((form: HTMLFormElement) => new FormData(form).get("password")))
    .toBe("example");
  await expect(textField.field).toHaveAttribute("data-edit-events", "0");
});

Given("a password field without a visibility action", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Password" type="password" value="example"></m3e-text-field>`;
});
Then("no password visibility action is available", async ({ textField }) =>
  expect(textField.field.getByRole("button", { name: /^(Show|Hide|Reveal|Conceal) password$/ })).toHaveCount(0),
);
When("the application enables the password visibility action", async ({ textField }) =>
  textField.field.evaluate((field: M3eTextFieldElement) => {
    field.passwordToggle = true;
  }),
);
When("the application disables the password visibility action", async ({ textField }) =>
  textField.field.evaluate((field: M3eTextFieldElement) => {
    field.passwordToggle = false;
  }),
);
Then("the password is masked", async ({ textField }) => expect(textField.input).toHaveAttribute("type", "password"));
When("the application disables the text field", async ({ textField }) => textField.setEditableState(false, true));
When("the application re-enables the text field", async ({ textField }) => textField.setEditableState(false, false));
When("the application changes the text field type to text", async ({ textField }) =>
  textField.field.evaluate((field: M3eTextFieldElement) => {
    field.type = "text";
  }),
);

Given("a read-only password field with a visibility action", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Password" type="password" value="example"
    password-toggle readonly></m3e-text-field>`;
});
When("the user activates the password visibility action with the keyboard", async ({ textField }) => {
  const action = textField.field.getByRole("button", { name: "Show password" });
  await action.focus();
  await action.press("Enter");
});
Then("the password visibility action retains focus", async ({ textField }) =>
  expect(textField.field.getByRole("button", { name: "Hide password" })).toBeFocused(),
);

Given("a text field without native input options", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Code"></m3e-text-field>`;
});
Then("the native input options are omitted", async ({ textField }) => {
  for (const name of ["inputmode", "enterkeyhint", "spellcheck"]) {
    await expect(textField.input).not.toHaveAttribute(name);
  }
});

Given("a text field with native input options", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Code" inputmode="numeric" enterkeyhint="done"
    spellcheck="false"></m3e-text-field>`;
});
Then("the native input has the configured options", async ({ textField }) => {
  await expect(textField.input).toHaveAttribute("inputmode", "numeric");
  await expect(textField.input).toHaveAttribute("enterkeyhint", "done");
  await expect(textField.input).toHaveAttribute("spellcheck", "false");
});
When("the application changes the native input options", async ({ textField }) => {
  await textField.field.evaluate((field: HTMLElement) => {
    field.inputMode = "decimal";
    field.enterKeyHint = "next";
    field.spellcheck = true;
  });
});
Then("the native input has the updated options", async ({ textField }) => {
  await expect(textField.input).toHaveAttribute("inputmode", "decimal");
  await expect(textField.input).toHaveAttribute("enterkeyhint", "next");
  await expect(textField.input).toHaveAttribute("spellcheck", "true");
});
When("the application removes the native input options", async ({ textField }) => {
  await textField.field.evaluate((field) => {
    field.removeAttribute("inputmode");
    field.removeAttribute("enterkeyhint");
    field.removeAttribute("spellcheck");
  });
});

Given("a text field with a maximum length and hint", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Name" value="Ada" maxlength="5" hint-text="Your name"
    hide-subscript="never"></m3e-text-field>`;
});
Then("the text field shows its character counter and hint", async ({ textField }) => {
  await expect(textField.field.locator(".counter")).toHaveText("3 / 5");
  await expect(textField.field.locator('div[slot="hint"] > .hint')).toHaveText("Your name");
});
When("the application hides the character counter", async ({ textField }) => textField.setCounterHidden(true));
Then("the text field hides its character counter but retains its hint and maximum length", async ({ textField }) => {
  await expect(textField.field).toHaveAttribute("hide-counter", "");
  await expect(textField.field.locator(".counter")).toHaveCount(0);
  await expect(textField.field.locator('div[slot="hint"] > .hint')).toHaveText("Your name");
  await expect(textField.input).toHaveAttribute("maxlength", "5");
});
When("the application restores the character counter", async ({ textField }) => textField.setCounterHidden(false));

Given("a text field with a hidden character counter and no hint", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Name" maxlength="5" hide-counter></m3e-text-field>`;
});
Then("the text field has no hint content", async ({ textField }) => {
  await expect(textField.field.locator('div.subscript[slot="hint"]')).toHaveCount(0);
  await expect(textField.input).toHaveAttribute("maxlength", "5");
});

Then("the text field counter follows native maximum length parsing", async ({ textField }) => {
  const results = await textField.field.evaluate(async (field: M3eTextFieldElement) => {
    const results: [number, string | null][] = [];
    for (const value of [Infinity, NaN, -2, -0.5, 1.5, 1e21, 0, 2147483648, 5]) {
      field.maxLength = value;
      await field.updateComplete;
      results.push([
        field.shadowRoot!.querySelector("input")!.maxLength,
        field.shadowRoot!.querySelector(".counter")?.textContent ?? null,
      ]);
    }
    field.setAttribute("maxlength", "Infinity");
    await field.updateComplete;
    results.push([
      field.shadowRoot!.querySelector("input")!.maxLength,
      field.shadowRoot!.querySelector(".counter")?.textContent ?? null,
    ]);
    return results;
  });
  expect(results).toEqual([
    [-1, null],
    [-1, null],
    [-1, null],
    [0, "3 / 0"],
    [1, "3 / 1"],
    [1, "3 / 1"],
    [0, "3 / 0"],
    [-1, null],
    [5, "3 / 5"],
    [-1, null],
  ]);
  await expect(textField.field.locator('div[slot="hint"] > .hint')).toHaveText("Your name");
  await textField.field.evaluate((field: M3eTextFieldElement) => (field.hintText = ""));
  await expect(textField.field.locator('div.subscript[slot="hint"]')).toHaveCount(0);
});

Given("a text field with selectable text", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Name" value="Ada Lovelace"></m3e-text-field>`;
});
Then("selection methods and properties control the selected range", async ({ textField }) => {
  expect(await textField.exerciseSelection()).toEqual({
    all: [0, 12],
    properties: [1, 3, "backward"],
    range: [4, 8, "forward"],
  });
});
Then("the text field forwards selection events", async ({ textField }) => {
  await expect(textField.field).toHaveAttribute("data-select-target", "true");
});

Given("a form with a text field constrained to five uppercase letters", ({ textField }) => {
  textField.markup = `<form id="text-form"><m3e-text-field name="code" label="Code" value="ABCDE"
    pattern="[A-Z]{5}"></m3e-text-field></form>`;
});
Then("replacing selected and specified ranges synchronizes the field", async ({ textField }) => {
  expect(await textField.replaceRanges()).toEqual({
    first: { field: "AxyE", form: "AxyE", valid: false },
    second: { field: "ZxyE", form: "ZxyE", valid: false, start: 1, end: 1 },
    editEvents: 0,
  });
  await expect(textField.input).toHaveValue("ZxyE");
});

Then("selection APIs work before rendering and respect pending changes", async ({ textField }) => {
  expect(await textField.selectBeforeRender()).toEqual({
    initial: [0, 5],
    changed: [1, 3],
    value: "W!Z",
    input: "W!Z",
  });
});

Then("selection ranges are unavailable when the type changes to email", async ({ textField }) => {
  expect(await textField.selectionOnEmail()).toEqual({
    start: null,
    end: null,
    direction: null,
    rangeError: "InvalidStateError",
    replacementError: "InvalidStateError",
    setterError: "InvalidStateError",
  });
});

Given("a disabled text field with customized colors", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Name" value="Ada" variant="filled" disabled
    style="--m3e-form-field-disabled-color: red; --m3e-form-field-disabled-opacity: 100%;
      --m3e-form-field-disabled-container-color: blue; --m3e-form-field-disabled-container-opacity: 100%">
  </m3e-text-field>`;
});
Then("the disabled field uses the customized colors", async ({ textField }) => {
  const formField = textField.field.locator("m3e-form-field");
  await expect(formField).toHaveCSS("color", "color(srgb 1 0 0)");
  await expect
    .poll(() => formField.locator(".base").evaluate((base) => getComputedStyle(base, "::before").backgroundColor))
    .toBe("color(srgb 0 0 1)");
});

Given("a clearable text field with customized icon colors", async ({ textField, page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  textField.markup = `<m3e-text-field label="Name" value="Ada" clearable clear-label="Clear name"
    style="--m3e-icon-button-icon-color: rgb(1, 2, 3); --m3e-icon-button-focus-icon-color: rgb(4, 5, 6);
      --m3e-icon-button-hover-icon-color: rgb(7, 8, 9); --m3e-icon-button-pressed-icon-color: rgb(10, 11, 12)">
  </m3e-text-field>`;
});
Then("the clear icon uses its default color", async ({ textField }) => {
  await expect(textField.clearButton.locator("slot.icon:not([name])")).toHaveCSS("color", "rgb(1, 2, 3)");
});
When("the clear button receives focus", async ({ textField }) => textField.clearButton.focus());
Then("the clear icon uses its focus color", async ({ textField }) => {
  await expect(textField.clearButton.locator("slot.icon:not([name])")).toHaveCSS("color", "rgb(4, 5, 6)");
});
When("the user hovers over the clear button", async ({ textField }) => textField.clearButton.hover());
Then("the clear icon uses its hover color", async ({ textField }) => {
  await expect(textField.clearButton.locator("slot.icon:not([name])")).toHaveCSS("color", "rgb(7, 8, 9)");
});
When("the user presses the clear button", async ({ page }) => page.mouse.down());
Then("the clear icon uses its pressed color", async ({ textField, page }) => {
  await expect(textField.clearButton.locator("slot.icon:not([name])")).toHaveCSS("color", "rgb(10, 11, 12)");
  await page.mouse.up();
});

When("the user presses Enter in the text field", async ({ textField }) => textField.pressEnter());
Then("the text field submit button was activated", async ({ textField }) => {
  await expect(textField.form).toHaveAttribute("data-clicked", "submit");
});
Then("the native text field submitter and its value are reported", async ({ textField }) => {
  await expect(textField.form).toHaveAttribute("data-submitter", "button");
  await expect(textField.form).toHaveAttribute("data-action", "save");
});
Then("the submit button click is synthetic and deferred", async ({ textField }) => {
  await expect(textField.form).toHaveAttribute("data-click-trusted", "false");
  await expect(textField.form).toHaveAttribute("data-click-after-keydown", "true");
});

Given("a text field form with an M3E submit button", ({ textField }) => {
  textField.markup = `<form id="text-form">
    <m3e-text-field name="name" label="Name" value="Ada"></m3e-text-field>
    <m3e-button id="submit" type="submit" name="action" value="save">Submit</m3e-button>
  </form>`;
});
Then("the M3E text field submitter and its value are reported", async ({ textField }) => {
  await expect(textField.form).toHaveAttribute("data-submitter", "m3e-button");
  await expect(textField.form).toHaveAttribute("data-action", "save");
});

Given("a required text field form with a submit button that skips validation", ({ textField }) => {
  textField.markup = `<form id="text-form">
    <m3e-text-field name="name" label="Name" required></m3e-text-field>
    <button id="submit" type="submit" name="action" value="save" formnovalidate>Submit</button>
  </form>`;
});

Given("a required text field form that skips validation", ({ textField }) => {
  textField.markup = `<form id="text-form" novalidate>
    <m3e-text-field name="name" label="Name" required></m3e-text-field>
    <button id="submit" type="submit" name="action" value="save">Submit</button>
  </form>`;
});

Given("a text field form with an image submit button", ({ textField }) => {
  textField.markup = `<form id="text-form">
    <m3e-text-field name="name" label="Name" value="Ada"></m3e-text-field>
    <input id="submit" type="image" alt="Submit">
    <button id="second" type="submit">Second</button>
  </form>`;
});
Then("the image text field submitter is reported", async ({ textField }) => {
  await expect(textField.form).toHaveAttribute("data-clicked", "submit");
  await expect(textField.form).toHaveAttribute("data-submitter", "input");
});

Given("a text field form with a disabled default submit button", ({ textField }) => {
  textField.markup = `<form id="text-form">
    <m3e-text-field name="name" label="Name" value="Ada"></m3e-text-field>
    <button id="submit" type="submit" disabled>Disabled</button>
    <button id="second" type="submit">Second</button>
  </form>`;
});
Then("no text field submit button was activated and the form is not submitted", async ({ textField }) => {
  await expect(textField.form).not.toHaveAttribute("data-clicked");
  await expect(textField.form).not.toHaveAttribute("data-submitted");
});

Given("a text field form with a disabled M3E default submit button", ({ textField }) => {
  textField.markup = `<form id="text-form">
    <m3e-text-field name="name" label="Name" value="Ada"></m3e-text-field>
    <m3e-button id="submit" type="submit" disabled>Disabled</m3e-button>
    <button id="second" type="submit">Second</button>
  </form>`;
});

When("the application cancels Enter on the text field form", async ({ textField }) => {
  await textField.form.evaluate((form: HTMLFormElement) =>
    form.addEventListener("keydown", (e) => {
      if (e.key === "Enter") e.preventDefault();
    }),
  );
});

Given("a text field form with a {string} submit button", ({ textField }, button: string) => {
  const submitter =
    button === "native"
      ? '<button id="submit" type="submit">Submit</button>'
      : '<m3e-button id="submit" type="submit">Submit</m3e-button>';
  textField.markup = `<form id="text-form">
    <m3e-text-field name="name" label="Name" value="Ada"></m3e-text-field>${submitter}
  </form>`;
});
When("the application cancels the text field submit button click", async ({ textField }) => {
  await textField.form
    .locator("#submit")
    .evaluate((button) => button.addEventListener("click", (e) => e.preventDefault()));
});
When("the user presses {string} Enter in the text field", async ({ textField }, modifier: string) =>
  textField.pressEnter(modifier),
);

Given("a text field form without a submit button", ({ textField }) => {
  textField.markup = `<form id="text-form"><m3e-text-field name="name" label="Name" value="Ada"></m3e-text-field></form>`;
});
Then("the form is submitted without a submitter", async ({ textField }) => {
  await expect(textField.form).toHaveAttribute("data-submitted", "Ada");
  await expect(textField.form).toHaveAttribute("data-submitter", "none");
});

Given("a text field form without a submit button and another {string} input", ({ textField }, control: string) => {
  const second =
    control === "native" ? '<input aria-label="Other">' : '<m3e-text-field label="Other"></m3e-text-field>';
  textField.markup = `<form id="text-form">
    <m3e-text-field name="name" label="Name" value="Ada"></m3e-text-field>${second}
  </form>`;
});
Then("the text field form is not submitted", async ({ textField }) => {
  await expect(textField.form).not.toHaveAttribute("data-submitted");
});

Given("a text field form with an external submit button", ({ textField }) => {
  textField.markup = `<button id="submit" type="submit" form="text-form" name="action" value="save">Submit</button>
    <form id="text-form"><m3e-text-field name="name" label="Name" value="Ada"></m3e-text-field></form>`;
});

Given("a text field form with an external image submit button", ({ textField }) => {
  textField.markup = `<input id="submit" type="image" form="text-form" alt="Submit">
    <form id="text-form">
      <m3e-text-field name="name" label="Name" value="Ada"></m3e-text-field>
      <button id="second" type="submit">Second</button>
    </form>`;
});

Given("a text field associated with an external form", ({ textField }) => {
  textField.markup = `<m3e-text-field form="text-form" name="name" label="Name" value="Ada"></m3e-text-field>
    <form id="text-form"><button id="submit" type="submit" name="action" value="save">Submit</button></form>`;
});
Then("the text field form was submitted with the edited value", async ({ textField }) => {
  await expect(textField.form).toHaveAttribute("data-submitted", "Grace");
});

Given("a form with a text field containing an initial value", ({ textField }) => {
  textField.markup = `<form id="text-form"><m3e-text-field name="name" label="Name" value="Ada"></m3e-text-field></form>`;
});
When("the user replaces the text field value", async ({ textField }) => textField.input.fill("Grace"));
Then("the field and form contain the edited value", async ({ textField }) => {
  await expect.poll(() => textField.formState()).toEqual({ value: "Grace", submitted: "Grace", valid: true });
});
When("the form is reset", async ({ textField }) => textField.resetForm());
Then("the field and form contain the initial value", async ({ textField }) => {
  await expect(textField.input).toHaveValue("Ada");
  await expect.poll(() => textField.formState()).toEqual({ value: "Ada", submitted: "Ada", valid: true });
});
When("the text field reconnects to its form", async ({ textField }) => {
  await textField.field.evaluate((field) => {
    const parent = field.parentElement;
    if (!parent) throw new Error("Text field parent is missing.");
    field.remove();
    parent.append(field);
  });
});

Given("a required text field in a disabled fieldset", ({ textField }) => {
  textField.markup = `<form id="text-form"><fieldset disabled>
    <m3e-text-field name="name" label="Name" required></m3e-text-field>
  </fieldset></form>`;
});
Then("the disabled field is excluded from submission and validation", async ({ textField }) => {
  await expect(textField.input).toBeDisabled();
  await expect.poll(() => textField.formState()).toEqual({ value: "", submitted: null, valid: true });
});
When("the fieldset is enabled", async ({ textField }) => textField.setFieldsetDisabled(false));
Then("the field participates in submission and validation", async ({ textField }) => {
  await expect(textField.input).toBeEnabled();
  await expect.poll(() => textField.formState()).toEqual({ value: "", submitted: "", valid: false });
});

Given("a form with a read-only required text field", ({ textField }) => {
  textField.markup = `<form id="text-form">
    <m3e-text-field name="name" label="Name" required readonly></m3e-text-field>
  </form>`;
});
Then("the read-only field is submitted and does not invalidate the form", async ({ textField }) => {
  await expect(textField.input).toHaveAttribute("readonly", "");
  await expect.poll(() => textField.formState()).toEqual({ value: "", submitted: "", valid: true });
});

Given("a text field with length and pattern constraints", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Code" minlength="3" maxlength="4" pattern="[A-Z]{4}"></m3e-text-field>`;
});
When("the user enters an incomplete code", async ({ textField }) => textField.input.pressSequentially("ab"));
Then("the text field reports an invalid code", async ({ textField }) => {
  await expect.poll(() => textField.validity()).toMatchObject({ valid: false, tooShort: true, patternMismatch: true });
});
When("the user enters a valid code beyond the maximum length", async ({ textField }) => {
  await textField.input.fill("");
  await textField.input.pressSequentially("ABCDEF");
});
Then("the text field limits and accepts the code", async ({ textField }) => {
  await expect(textField.input).toHaveValue("ABCD");
  await expect.poll(() => textField.validity()).toMatchObject({ valid: true, tooShort: false, patternMismatch: false });
});

Given("a required email text field", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Email" type="email" required></m3e-text-field>`;
});
When("the user enters an invalid email address", async ({ textField }) => textField.input.fill("not-an-email"));
Then("the text field reports a type mismatch", async ({ textField }) => {
  await expect.poll(() => textField.validity()).toMatchObject({ valid: false, typeMismatch: true });
});
When("the user enters a valid email address", async ({ textField }) => textField.input.fill("ada@example.com"));
Then("the text field is valid", async ({ textField }) => {
  await expect.poll(() => textField.validity()).toMatchObject({ valid: true });
});

When("the application sets a custom validity message", async ({ textField }) =>
  textField.setCustomValidity("Name is unavailable"),
);
Then("reporting validity dispatches an invalid event with the custom message", async ({ textField }) => {
  expect(await textField.reportCustomValidity()).toEqual({
    valid: false,
    invalidEvents: 1,
    cancelable: true,
    customError: true,
    message: "Name is unavailable",
  });
});
When("the application clears the custom validity message", async ({ textField }) => textField.setCustomValidity(""));

Given("a text field with a manual error message", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Name" value="Ada" error-text="Name is unavailable"></m3e-text-field>`;
});
When("the application enables the manual error", async ({ textField }) => textField.setManualError(true));
Then("the field reports the manual error message", async ({ textField }) => {
  await expect
    .poll(() => textField.validity())
    .toMatchObject({ valid: false, customError: true, message: "Name is unavailable" });
});
When("the application clears the manual error", async ({ textField }) => textField.setManualError(false));

Given("a read-only text field with a forced error", ({ textField }) => {
  textField.markup = `<form><m3e-text-field label="Name" readonly error error-text="Unavailable"></m3e-text-field></form>`;
});
Then("the read-only text field presents and clears its forced error", async ({ textField }) =>
  assertReadOnlyForcedError(textField.field, textField.input),
);

Given("a text field with an unsupported type", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Name" type="date"></m3e-text-field>`;
});
Then("the text field uses the text input type", async ({ textField }) => {
  await expect(textField.input).toHaveAttribute("type", "text");
});
When("the application sets another unsupported type", async ({ textField }) => textField.setUnsupportedType());

Given("a text field in a 400 pixel wide container", ({ textField }) => {
  textField.markup = `<div style="width: 400px"><m3e-text-field label="Name"></m3e-text-field></div>`;
});
Then("the text field and form field are {int} pixels wide", async ({ textField }, width: number) => {
  await expect(textField.field).toHaveCSS("width", `${width}px`);
  await expect(textField.field.locator("m3e-form-field")).toHaveCSS("width", `${width}px`);
});
When("the application sets the form field width to {string}", async ({ textField }, width: string) => {
  await textField.field.evaluate((field: HTMLElement, value) => {
    field.style.setProperty("--m3e-form-field-width", value);
  }, width);
});
When("the application sets the text field display to {string}", async ({ textField }, display: string) => {
  await textField.field.evaluate((field: HTMLElement, value) => {
    field.style.display = value;
  }, display);
});
When("the application sets the text field width to {string}", async ({ textField }, width: string) => {
  await textField.field.evaluate((field: HTMLElement, value) => {
    field.style.width = value;
  }, width);
});
When("the application limits the text field width to {string}", async ({ textField }, width: string) => {
  await textField.field.evaluate((field: HTMLElement, value) => {
    field.style.maxWidth = value;
  }, width);
});

Given("a {string} text field with a label and placeholder", ({ textField }, variant: string) => {
  textField.markup = `<m3e-text-field variant="${variant}" label="Name" placeholder="Enter a name"></m3e-text-field>`;
});
Then("the text field placeholder is hidden", async ({ textField }) => {
  await expect.poll(() => textField.placeholderOpacity()).toBe("0");
});
When("the user focuses the text field input", async ({ textField }) => textField.input.focus());
Then("the text field placeholder is visible", async ({ textField }) => {
  await expect.poll(() => textField.placeholderOpacity()).toBe("1");
});
When("the user leaves the text field input", async ({ textField }) => textField.input.blur());

Given("a text field with an always-floating label and placeholder", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Name" placeholder="Enter a name" float-label="always"></m3e-text-field>`;
});
When("the application changes the text field to an automatic label", async ({ textField }) =>
  textField.setFloatLabel("auto"),
);

Given("a text field with a placeholder and no label", ({ textField }) => {
  textField.markup = `<m3e-text-field placeholder="Enter a name"></m3e-text-field>`;
});
When("the application adds a text field label", async ({ textField }) => textField.setLabel("Name"));
When("the application removes the text field label", async ({ textField }) => textField.setLabel(""));

Given("a text field with a hidden label and placeholder", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Name" placeholder="Enter a name" hide-label></m3e-text-field>`;
});
Then("the text field hidden label is accessible", async ({ textField }) => {
  await expect(textField.input).toHaveAccessibleName("Name");
  await expect(textField.field.locator("m3e-form-field")).toHaveAttribute("hide-label", "");
  await expect(textField.field.locator("m3e-form-field .label")).toHaveCSS("clip-path", "inset(50%)");
});
When("the application shows the text field label", async ({ textField }) =>
  textField.field.evaluate(async (field: M3eTextFieldElement) => {
    field.hideLabel = false;
    await field.updateComplete;
  }),
);
Then("the text field label is visible", async ({ textField }) => {
  await expect(textField.input).toHaveAccessibleName("Name");
  await expect(textField.field.locator("m3e-form-field")).not.toHaveAttribute("hide-label");
  await expect(textField.field.locator("m3e-form-field .label")).toHaveCSS("clip-path", "none");
});

Given("a text field with a label and hint", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Name" hint-text="Your full name" hide-subscript="never"></m3e-text-field>`;
});
Then("the input has the accessible label and hint", async ({ textField }) => {
  await expect(textField.input).toHaveAccessibleName("Name");
  await expect(textField.input).toHaveAccessibleDescription("Your full name");
});
When("the application changes the label and hint", async ({ textField }) => textField.setLabelAndHint());
Then("the input has the updated accessible label and hint", async ({ textField }) => {
  await expect(textField.input).toHaveAccessibleName("Display name");
  await expect(textField.input).toHaveAccessibleDescription("Shown publicly");
});

Given("a text field with a filled appearance and text affixes", ({ textField }) => {
  textField.markup = `<m3e-text-field label="Amount" variant="filled" float-label="always" hide-required-marker
    prefix-text="$" suffix-text="USD"></m3e-text-field>`;
});
Then("the form field presents the configured appearance and text", async ({ textField }) => {
  const formField = textField.field.locator("m3e-form-field");
  await expect(formField).toHaveAttribute("variant", "filled");
  await expect(formField).toHaveAttribute("float-label", "always");
  await expect(formField).toHaveAttribute("hide-required-marker", "");
  await expect(textField.field.locator('span[slot="prefix-text"]')).toHaveText("$");
  await expect(textField.field.locator('span[slot="suffix-text"]')).toHaveText("USD");
});
When("the application changes the appearance and text affixes", async ({ textField }) =>
  textField.setAppearanceAndAffixes(),
);
Then("the form field presents the updated appearance and text", async ({ textField }) => {
  const formField = textField.field.locator("m3e-form-field");
  await expect(formField).toHaveAttribute("variant", "outlined");
  await expect(formField).toHaveAttribute("float-label", "auto");
  await expect(formField).not.toHaveAttribute("hide-required-marker");
  await expect(textField.field.locator('span[slot="prefix-text"]')).toHaveText("From");
  await expect(textField.field.locator('span[slot="suffix-text"]')).toHaveText("To");
});

When("the user enters more characters than the maximum", async ({ textField }) => {
  await textField.input.fill("");
  await textField.input.pressSequentially("123456");
});
Then("the input and character counter reflect the maximum length", async ({ textField }) => {
  await expect(textField.input).toHaveValue("12345");
  await expect(textField.field.locator(".counter")).toHaveText("5 / 5");
});

Given("a form with an empty text field", ({ textField }) => {
  textField.markup = `<form id="text-form"><m3e-text-field name="name" label="Name"></m3e-text-field></form>`;
});
When("the application observes text editing events", async ({ textField }) => textField.observeEditing(false));
When("the user types and commits a character", async ({ textField }) => {
  await textField.input.pressSequentially("A");
  await textField.input.blur();
});
Then("the field reports editing events with the updated form value", async ({ textField }) => {
  await expect
    .poll(async () => JSON.parse((await textField.field.getAttribute("data-edit-events")) ?? "[]"))
    .toEqual([
      {
        type: "beforeinput",
        data: "A",
        inputType: "insertText",
        target: true,
        bubbles: true,
        composed: true,
        formValue: "",
      },
      {
        type: "input",
        data: "A",
        inputType: "insertText",
        target: true,
        bubbles: true,
        composed: true,
        formValue: "A",
      },
      { type: "change", data: null, inputType: null, target: true, bubbles: true, composed: true, formValue: "A" },
    ]);
});

When("the application cancels beforeinput", async ({ textField }) => textField.observeEditing(true));
When("the user types a character", async ({ textField }) => textField.input.pressSequentially("A"));
Then("the field remains empty without an input event", async ({ textField }) => {
  await expect(textField.input).toHaveValue("");
  await expect
    .poll(async () => JSON.parse((await textField.field.getAttribute("data-edit-events")) ?? "[]"))
    .toEqual([
      {
        type: "beforeinput",
        data: "A",
        inputType: "insertText",
        target: true,
        bubbles: true,
        composed: true,
        formValue: "",
      },
    ]);
});

Then("a noncancelable text field beforeinput is forwarded without cancellation", async ({ textField }) => {
  const result = await textField.field.evaluate((field: M3eTextFieldElement) => {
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

When("the application clears the text field", async ({ textField }) => textField.clear());
Then("the clear action reports the updated value and valid form state", async ({ textField }) => {
  await expect(textField.field).toHaveAttribute("data-events", "input,clear");
  await expect(textField.field).toHaveAttribute("data-form-value", "");
  await expect(textField.field).toHaveAttribute("data-form-valid", "true");
});

Then("focus, blur and click operate on the input", async ({ textField }) => {
  await textField.focus();
  await expect(textField.input).toBeFocused();
  await textField.blur();
  await expect(textField.input).not.toBeFocused();
  expect(await textField.click()).toBe(1);
});

Given("a required text field with a {string} implicit submitter", ({ implicit }, submitter: string) => {
  implicit.configure("text-field", submitter);
});
When("the text field implicit submission form renders", async ({ implicit }) => implicit.render());
Then("Enter reports the invalid text field and submits when valid", async ({ implicit }) =>
  implicit.expectInvalidThenValid(),
);
Then("Enter submits the invalid text field without validation", async ({ implicit }) =>
  implicit.expectValidationBypassed(),
);
Then("another invalid control prevents text field submission", async ({ implicit }) =>
  implicit.expectOtherInvalidControl(),
);
Then(
  "canceled and modified Enter and disabled or canceled buttons do not submit the text field form",
  async ({ implicit }) => implicit.expectCanceledSubmission(),
);
Then("custom validity prevents text field submission until cleared", async ({ implicit }) =>
  implicit.expectCustomInvalidity(),
);

Given("a required text field with an external {string} implicit submitter", ({ implicit }, submitter: string) => {
  implicit.configure("text-field", submitter, true);
});
Then("Enter submits the text field form using the external submitter", async ({ implicit }) =>
  implicit.expectExternalSubmitter(),
);
