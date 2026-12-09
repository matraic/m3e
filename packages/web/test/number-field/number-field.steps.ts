import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";

import { expect, test as componentTest } from "../fixtures";
import { AutofillHarness } from "../autofill/autofill.harness";
import { ImplicitSubmissionHarness } from "../implicit-submission.harness";
import { NumberFieldHarness } from "./number-field.harness";

export const test = mergeTests(componentTest, bddTest).extend<{
  numberField: NumberFieldHarness;
  autofill: AutofillHarness;
  implicit: ImplicitSubmissionHarness;
}>({
  numberField: async ({ page, render }, use) => use(new NumberFieldHarness(page, render)),
  autofill: async ({ page, render }, use) => use(new AutofillHarness(page, render)),
  implicit: async ({ page, render }, use) => use(new ImplicitSubmissionHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("a number field with an initial value in a form", ({ numberField }) => {
  numberField.markup = `<form><m3e-number-field name="quantity" label="Quantity" value="2.5"></m3e-number-field></form>`;
});
When("the number field renders", async ({ numberField }) => numberField.render());
Then("numeric value changes and form reset synchronize immediately", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const form = document.querySelector("form")!;
    const field = document.querySelector("m3e-number-field")!;
    const initial = [field.value, new FormData(form).get("quantity")];
    field.value = 0;
    const zero = [field.value, new FormData(form).get("quantity")];
    field.value = null;
    const empty = [field.value, new FormData(form).get("quantity")];
    form.reset();
    const reset = [field.value, new FormData(form).get("quantity")];
    await field.updateComplete;
    return { initial, zero, empty, reset, input: field.shadowRoot!.querySelector("input")!.value };
  });
  expect(result).toEqual({
    initial: [2.5, "2.5"],
    zero: [0, "0"],
    empty: [null, ""],
    reset: [2.5, "2.5"],
    input: "2.5",
  });
});

Given("a number field with numeric constraints", ({ numberField }) => {
  numberField.markup = `<form><m3e-number-field name="quantity" label="Quantity" value="0.5" max="3"></m3e-number-field></form>`;
});
Then("the number field reports native range and step validity", async ({ page }) => {
  const result = await page.evaluate(() => {
    const field = document.querySelector("m3e-number-field")!;
    field.value = 1.5;
    const onStep = field.validity.valid;
    field.value = 1;
    const stepMismatch = field.validity.stepMismatch;
    field.min = 0;
    const withMin = field.validity.valid;
    field.value = -1;
    const underflow = field.validity.rangeUnderflow;
    field.value = 4;
    const overflow = field.validity.rangeOverflow;
    field.step = "any";
    field.value = 1.25;
    const decimal = field.validity.valid;
    field.required = true;
    field.value = null;
    const missing = field.validity.valueMissing;
    return { onStep, stepMismatch, withMin, underflow, overflow, decimal, missing };
  });
  expect(result).toEqual({
    onStep: true,
    stepMismatch: true,
    withMin: true,
    underflow: true,
    overflow: true,
    decimal: true,
    missing: true,
  });
});

Given("a clearable number field in a form", ({ numberField }) => {
  numberField.markup = `<form><m3e-number-field name="amount" label="Amount" step="any" clearable></m3e-number-field></form>`;
});
Then("numeric attributes use standard conversion and retain the step base", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const form = document.createElement("form");
    const field = document.createElement("m3e-number-field");
    field.name = "amount";
    field.setAttribute("value", "+0.5");
    field.setAttribute("min", "0x0");
    field.setAttribute("max", "0x10");
    field.setAttribute("step", "0x2");
    form.append(field);
    document.body.append(form);
    const initial = [field.value, field.min, field.max, field.step, new FormData(form).get("amount")];
    field.removeAttribute("min");
    field.step = 1;
    field.value = 1.5;
    const beforeRender = form.checkValidity();
    await field.updateComplete;
    const afterRender = form.checkValidity();
    field.stepUp();
    const stepped = field.value;
    field.setAttribute("value", "");
    const empty = field.value;
    field.removeAttribute("value");
    const removed = field.value;
    field.setAttribute("step", "any");
    const any = field.step;
    field.removeAttribute("step");
    const defaultStep = field.step;
    form.remove();
    return { initial, beforeRender, afterRender, stepped, empty, removed, any, defaultStep };
  });
  expect(result).toEqual({
    initial: [0.5, 0, 16, 2, "0.5"],
    beforeRender: true,
    afterRender: true,
    stepped: 2.5,
    empty: 0,
    removed: null,
    any: "any",
    defaultStep: 1,
  });
});
Then("invalid numeric constraints do not restrict the field", async ({ page, numberField }) => {
  const errors: string[] = [];
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  const result = await page.evaluate(async () => {
    const field = document.querySelector("m3e-number-field")!;
    const form = field.form!;
    field.value = 5;
    field.min = Infinity;
    field.max = -Infinity;
    field.setAttribute("step", "-1");
    const invalidBounds = form.checkValidity();
    field.stepUp();
    const negativeAttribute = field.value;
    field.setAttribute("step", "invalid");
    field.stepUp();
    const invalidAttribute = field.value;
    field.step = 0;
    field.stepUp();
    const invalidProperty = field.value;
    field.step = "any";
    await field.updateComplete;
    return { invalidBounds, negativeAttribute, invalidAttribute, invalidProperty };
  });
  expect(result).toEqual({ invalidBounds: true, negativeAttribute: 6, invalidAttribute: 7, invalidProperty: 8 });
  const increment = numberField.field.getByRole("button", { name: "Increase" });
  const decrement = numberField.field.getByRole("button", { name: "Decrease" });
  await expect(increment).toBeEnabled();
  await expect(decrement).toBeEnabled();
  await increment.click();
  await expect(numberField.input).toHaveValue("9");
  await decrement.click();
  await expect(numberField.input).toHaveValue("8");
  const remaining = await page.evaluate(() => {
    const field = document.querySelector("m3e-number-field")!;
    field.value = Infinity;
    const invalidValue = field.value;
    field.setAttribute("value", "invalid");
    const invalidAttributeValue = field.value;
    field.removeAttribute("step");
    return { invalidValue, invalidAttributeValue, removed: field.step };
  });
  expect(remaining).toEqual({ invalidValue: null, invalidAttributeValue: null, removed: 1 });
  expect(errors).toEqual([]);
});
Then("a new number field synchronizes validity and values before rendering", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const field = document.createElement("m3e-number-field");
    field.required = true;
    const missing = field.validity.valueMissing;
    field.setCustomValidity("Invalid amount");
    const custom = [field.validity.customError, field.validationMessage];
    field.setCustomValidity("");
    field.value = 4;
    const valid = [field.value, field.validity.valid];
    document.body.append(field);
    await field.updateComplete;
    const input = field.shadowRoot!.querySelector("input")!.value;
    field.remove();
    return { missing, custom, valid, input };
  });
  expect(result).toEqual({ missing: true, custom: [true, "Invalid amount"], valid: [4, true], input: "4" });
});

Then("stepping updates the numeric value and form without editing events", async ({ page }) => {
  const result = await page.evaluate(() => {
    const field = document.querySelector("m3e-number-field")!;
    const form = document.querySelector("form")!;
    let events = 0;
    field.addEventListener("input", () => events++);
    field.addEventListener("change", () => events++);
    field.stepUp(2);
    const up = [field.value, new FormData(form).get("quantity")];
    field.stepDown();
    const down = [field.value, new FormData(form).get("quantity")];
    field.step = "any";
    let error = "";
    try {
      field.stepUp();
    } catch (e) {
      error = (e as DOMException).name;
    }
    return { up, down, events, error };
  });
  expect(result).toEqual({ up: [2.5, "2.5"], down: [1.5, "1.5"], events: 0, error: "InvalidStateError" });
});

Then("the step buttons update the form and respect constraints and canceled edits", async ({ page, numberField }) => {
  const decrement = numberField.field.getByRole("button", { name: "Decrease" });
  const increment = numberField.field.getByRole("button", { name: "Increase" });
  await page.evaluate(() => {
    const field = document.querySelector("m3e-number-field")!;
    field.max = 2.5;
    const events: string[] = [];
    for (const type of ["beforeinput", "input", "change"]) {
      field.addEventListener(type, () => {
        events.push(type);
        field.dataset.events = events.join(",");
      });
    }
    field.form!.addEventListener("submit", (e) => {
      e.preventDefault();
      field.dataset.submitted = "yes";
    });
  });
  await increment.click();
  await expect(numberField.input).toHaveValue("1.5");
  await expect(numberField.field).toHaveAttribute("data-events", "beforeinput,input,change");
  expect(await page.evaluate(() => new FormData(document.querySelector("form")!).get("quantity"))).toBe("1.5");
  await increment.click();
  await expect(numberField.input).toHaveValue("2.5");
  await expect(increment).toBeDisabled();
  await decrement.click();
  await expect(numberField.input).toHaveValue("1.5");
  await page.evaluate(() => {
    document.querySelector("m3e-number-field")!.addEventListener("beforeinput", (e) => e.preventDefault());
  });
  await decrement.click();
  await expect(numberField.input).toHaveValue("1.5");
  await expect(numberField.field).toHaveAttribute(
    "data-events",
    "beforeinput,input,change,beforeinput,input,change,beforeinput,input,change,beforeinput",
  );
  await expect(numberField.field).not.toHaveAttribute("data-submitted");
});

Given("a number field with custom step icons", ({ numberField }) => {
  numberField.markup = `<m3e-number-field label="Quantity" value="2" decrement-label="Remove one"
    increment-label="Add one" style="--m3e-form-field-icon-size: 18px">
    <span slot="decrement-icon" aria-hidden="true">-</span>
    <m3e-icon slot="increment-icon" name="add_circle" aria-hidden="true"></m3e-icon>
  </m3e-number-field>`;
});
Then("the custom icons retain step button behavior and restore the defaults when removed", async ({ numberField }) => {
  const decrement = numberField.field.getByRole("button", { name: "Remove one" });
  const increment = numberField.field.getByRole("button", { name: "Add one" });
  for (const name of ["decrement-icon", "increment-icon"]) {
    const icon = numberField.field.locator(`[slot="${name}"]`);
    await expect(icon).toBeVisible();
    await expect(icon).toHaveCSS("font-size", "18px");
    expect(
      await numberField.field
        .locator(`slot[name="${name}"]`)
        .evaluate((slot: HTMLSlotElement) => slot.assignedElements().map((element) => element.getAttribute("slot"))),
    ).toEqual([name]);
  }
  await increment.click();
  await expect(numberField.input).toHaveValue("3");
  await decrement.click();
  await expect(numberField.input).toHaveValue("2");
  await numberField.field
    .locator('[slot="decrement-icon"], [slot="increment-icon"]')
    .evaluateAll((icons) => icons.forEach((icon) => icon.remove()));
  await expect(numberField.field.locator('slot[name="decrement-icon"] svg')).toBeVisible();
  await expect(numberField.field.locator('slot[name="increment-icon"] svg')).toBeVisible();
  await increment.click();
  await expect(numberField.input).toHaveValue("3");
});

Then("the step buttons change arbitrary decimals by one within the bounds", async ({ page, numberField }) => {
  const decrement = numberField.field.getByRole("button", { name: "Decrease" });
  const increment = numberField.field.getByRole("button", { name: "Increase" });
  await numberField.field.evaluate((field: HTMLElementTagNameMap["m3e-number-field"]) => {
    field.min = 0;
    field.max = 3;
    field.value = 1.5;
  });
  await increment.click();
  await expect(numberField.input).toHaveValue("2.5");
  await increment.click();
  await expect(numberField.input).toHaveValue("3");
  await expect(increment).toBeDisabled();
  await decrement.click();
  await expect(numberField.input).toHaveValue("2");
  await numberField.field.evaluate((field: HTMLElementTagNameMap["m3e-number-field"]) => (field.value = 0.1));
  await increment.click();
  await expect(numberField.input).toHaveValue("1.1");
  await decrement.click();
  await expect(numberField.input).toHaveValue("0.1");
  await decrement.click();
  await expect(numberField.input).toHaveValue("0");
  await expect(decrement).toBeDisabled();
  await numberField.field.evaluate((field: HTMLElementTagNameMap["m3e-number-field"]) => (field.value = null));
  await increment.click();
  await expect(numberField.input).toHaveValue("1");
  expect(await page.evaluate(() => new FormData(document.querySelector("form")!).get("amount"))).toBe("1");
});

Then(
  "the step buttons support keyboard activation and respect disabled and readonly states",
  async ({ numberField }) => {
    const decrement = numberField.field.getByRole("button", { name: "Decrease" });
    const increment = numberField.field.getByRole("button", { name: "Increase" });
    await increment.focus();
    await increment.press("Enter");
    await expect(numberField.input).toHaveValue("1");
    await decrement.focus();
    await decrement.press("Space");
    await expect(numberField.input).toHaveValue("0");
    await numberField.field.evaluate((field: HTMLElementTagNameMap["m3e-number-field"]) => {
      field.readonly = true;
    });
    await expect(decrement).toBeDisabled();
    await expect(increment).toBeDisabled();
    await numberField.field.evaluate((field: HTMLElementTagNameMap["m3e-number-field"]) => {
      field.readonly = false;
      field.disabled = true;
    });
    await expect(decrement).toBeDisabled();
    await expect(increment).toBeDisabled();
    await expect(numberField.input).toHaveValue("0");
  },
);

When("the user starts an incomplete negative number", async ({ numberField }) => {
  await numberField.input.focus();
  await numberField.input.pressSequentially("-");
});
Then("the incomplete number remains invalid and can be completed after a rerender", async ({ page, numberField }) => {
  const result = await page.evaluate(async () => {
    const field = document.querySelector("m3e-number-field")!;
    const form = document.querySelector("form")!;
    field.hintText = "Enter an amount";
    await field.updateComplete;
    return { value: field.value, badInput: field.validity.badInput, formValue: new FormData(form).get("amount") };
  });
  expect(result).toEqual({ value: null, badInput: true, formValue: "" });
  await expect(numberField.field.locator('m3e-icon-button[slot="suffix"]')).toBeVisible();
  await numberField.input.pressSequentially("5");
  expect(await numberField.field.evaluate((field) => (field as HTMLElementTagNameMap["m3e-number-field"]).value)).toBe(
    -5,
  );
  expect(await page.evaluate(() => new FormData(document.querySelector("form")!).get("amount"))).toBe("-5");
});

Then("clearing removes the incomplete entry and reports the clear events", async ({ page, numberField }) => {
  const clear = numberField.field.getByRole("button", { name: "Clear" });
  const decrement = numberField.field.getByRole("button", { name: "Decrease" });
  const clearBounds = await clear.boundingBox();
  const decrementBounds = await decrement.boundingBox();
  expect(clearBounds).not.toBeNull();
  expect(decrementBounds).not.toBeNull();
  expect(clearBounds!.x + clearBounds!.width).toBeLessThanOrEqual(decrementBounds!.x);
  await page.evaluate(() => {
    const field = document.querySelector("m3e-number-field")!;
    const events: string[] = [];
    field.addEventListener("input", () => events.push("input"));
    field.addEventListener("clear", () => events.push("clear"));
    field.dataset.events = "";
    field.addEventListener("clear", () => {
      field.dataset.events = events.join(",");
    });
    field.clear();
  });
  await expect(numberField.field).toHaveAttribute("data-events", "input,clear");
  await expect(numberField.field.locator('m3e-icon-button[slot="suffix"]')).toHaveCount(0);
  const result = await page.evaluate(() => {
    const field = document.querySelector("m3e-number-field")!;
    return { value: field.value, badInput: field.validity.badInput };
  });
  expect(result).toEqual({ value: null, badInput: false });
  await expect(numberField.input).toBeFocused();
});

Then("blurring preserves the incomplete entry and its floated label", async ({ page, numberField }) => {
  await numberField.input.blur();
  const result = await page.evaluate(async () => {
    const field = document.querySelector("m3e-number-field")!;
    const formField = field.shadowRoot!.querySelector("m3e-form-field")!;
    await formField.updateComplete;
    return { badInput: field.validity.badInput, floated: formField.matches(":state(--float-label)") };
  });
  expect(result).toEqual({ badInput: true, floated: true });
});

Then("the number field forwards editing events and supports canceling beforeinput", async ({ page, numberField }) => {
  await page.evaluate(() => {
    const field = document.querySelector("m3e-number-field")!;
    field.addEventListener("beforeinput", (e) => {
      if (e.data === "9") e.preventDefault();
    });
    field.addEventListener("input", (e) => {
      field.dataset.input = `${e.inputType}:${e.data}:${field.value}`;
    });
  });
  await numberField.input.focus();
  await numberField.input.pressSequentially("29");
  await expect(numberField.field).toHaveAttribute("data-input", "insertText:2:2");
  expect(await numberField.input.inputValue()).toBe("2");
});

Then("readonly and disabled states control editing, validation, and submission", async ({ page }) => {
  const result = await page.evaluate(() => {
    const field = document.querySelector("m3e-number-field")!;
    const form = document.querySelector("form")!;
    field.value = 0;
    field.required = true;
    field.readonly = true;
    field.clear();
    const readonly = [field.value, field.willValidate, new FormData(form).get("amount")];
    field.readonly = false;
    field.disabled = true;
    field.clear();
    const disabled = [field.value, field.willValidate, new FormData(form).get("amount")];
    return { readonly, disabled };
  });
  expect(result).toEqual({ readonly: [0, false, "0"], disabled: [0, false, null] });
});

Given("a number field with a submit button", ({ numberField }) => {
  numberField.markup = `<form><m3e-number-field name="amount" label="Amount" value="3"></m3e-number-field><button>Submit</button></form>`;
});
Then("pressing Enter submits the form with its numeric value", async ({ page, numberField }) => {
  await page.evaluate(() =>
    document.querySelector("form")!.addEventListener("submit", (e) => {
      e.preventDefault();
      const form = e.currentTarget as HTMLFormElement;
      form.dataset.submitted = String(new FormData(form).get("amount"));
    }),
  );
  await numberField.input.focus();
  await numberField.input.press("Enter");
  await expect(page.locator("form")).toHaveAttribute("data-submitted", "3");
});

Given("two number fields in a form without a submit button", ({ numberField }) => {
  numberField.markup = `<form><m3e-number-field label="First"></m3e-number-field><m3e-number-field label="Second"></m3e-number-field></form>`;
});
Then("pressing Enter does not submit the form", async ({ page, numberField }) => {
  await page.evaluate(() =>
    document.querySelector("form")!.addEventListener("submit", (e) => {
      e.preventDefault();
      (e.currentTarget as HTMLFormElement).dataset.submitted = "yes";
    }),
  );
  await numberField.input.focus();
  await numberField.input.press("Enter");
  await page.waitForTimeout(100);
  await expect(page.locator("form")).not.toHaveAttribute("data-submitted");
});

Given("a form with a {string} and a {string} control", ({ numberField }, first: string, second: string) => {
  const allowed = ["text-field", "number-field", "date-field", "date-input"];
  if (!allowed.includes(first) || !allowed.includes(second)) throw new Error("Unexpected form control.");

  numberField.markup = `<form><m3e-${first} label="First"></m3e-${first}>
    <m3e-${second} label="Second"></m3e-${second}></form>`;
});
Then("pressing Enter in the first control does not submit the form", async ({ page }) => {
  await page.evaluate(() =>
    document.querySelector("form")!.addEventListener("submit", (e) => {
      e.preventDefault();
      (e.currentTarget as HTMLFormElement).dataset.submitted = "yes";
    }),
  );
  const input = page.locator("form > :first-child input");
  await input.focus();
  await input.press("Enter");
  await page.waitForTimeout(100);
  await expect(page.locator("form")).not.toHaveAttribute("data-submitted");
});

Given("a number field with a textarea, select, and checkbox", ({ numberField }) => {
  numberField.markup = `<form><m3e-number-field label="Amount"></m3e-number-field>
    <m3e-textarea label="Notes"></m3e-textarea><m3e-select label="Choice"></m3e-select>
    <m3e-checkbox>Confirm</m3e-checkbox></form>`;
});
Then("pressing Enter submits the form without a submit button", async ({ page, numberField }) => {
  await page.evaluate(() =>
    document.querySelector("form")!.addEventListener("submit", (e) => {
      e.preventDefault();
      (e.currentTarget as HTMLFormElement).dataset.submitted = "yes";
    }),
  );
  await numberField.input.focus();
  await numberField.input.press("Enter");
  await expect(page.locator("form")).toHaveAttribute("data-submitted", "yes");
});

Then(
  "a custom form control with its blocker property set to {string} causes submission to be {string}",
  async ({ page, numberField }, marker: string, submitted: string) => {
    await page.evaluate((blocks) => {
      class TestControl extends HTMLElement {
        static formAssociated = true;
        readonly blocksImplicitSubmission = blocks;

        constructor() {
          super();
          this.attachInternals();
        }
      }

      customElements.define("test-submission-control", TestControl);
      const form = document.querySelector("form")!;
      form.append(document.createElement("test-submission-control"));
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        form.dataset.submitted = "yes";
      });
    }, marker === "true");
    await numberField.input.focus();
    await numberField.input.press("Enter");
    if (submitted === "yes") {
      await expect(page.locator("form")).toHaveAttribute("data-submitted", "yes");
    } else {
      await page.waitForTimeout(100);
      await expect(page.locator("form")).not.toHaveAttribute("data-submitted");
    }
  },
);

Given("a required number field in a disabled fieldset", ({ numberField }) => {
  numberField.markup = `<form><fieldset disabled><m3e-number-field name="amount" required>
    </m3e-number-field></fieldset></form>`;
});
Then("the fieldset controls the number field's form state", async ({ page, numberField }) => {
  const fieldset = page.locator("fieldset");
  await expect(numberField.input).toBeDisabled();
  const state = () =>
    numberField.field.evaluate((field: HTMLElementTagNameMap["m3e-number-field"]) => {
      if (!field.form) throw new Error("Number field form is missing.");
      return {
        disabled: field.disabled,
        willValidate: field.willValidate,
        formValue: new FormData(field.form).get("amount"),
        valid: field.form.checkValidity(),
      };
    });
  expect(await state()).toEqual({ disabled: true, willValidate: false, formValue: null, valid: true });
  await fieldset.evaluate((element: HTMLFieldSetElement) => (element.disabled = false));
  await expect(numberField.input).toBeEnabled();
  expect(await state()).toEqual({ disabled: false, willValidate: true, formValue: "", valid: false });
  await numberField.field.evaluate((field: HTMLElementTagNameMap["m3e-number-field"]) => (field.disabled = true));
  await fieldset.evaluate((element: HTMLFieldSetElement) => {
    element.disabled = true;
    element.disabled = false;
  });
  expect(await state()).toEqual({ disabled: true, willValidate: false, formValue: null, valid: true });
});

Then("a newly connected number field resets its initial value before rendering", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const form = document.createElement("form");
    const field = document.createElement("m3e-number-field");
    field.name = "amount";
    field.setAttribute("value", "2.5");
    field.min = 3;
    field.step = "any";
    form.append(field);
    document.body.append(form);
    const beforeRender = !field.shadowRoot?.querySelector("input");
    const initial = [field.value, new FormData(form).get("amount"), form.checkValidity()];
    field.value = 7;
    const changed = [field.value, new FormData(form).get("amount"), form.checkValidity()];
    form.reset();
    const reset = [field.value, new FormData(form).get("amount"), form.checkValidity()];
    field.min = null;
    field.step = 1;
    field.value = 3.5;
    const onStep = form.checkValidity();
    field.value = 3;
    const offStep = form.checkValidity();
    form.reset();
    const resetBeforeRender = !field.shadowRoot?.querySelector("input");
    await field.updateComplete;
    const input = field.shadowRoot?.querySelector("input")?.value;
    form.remove();
    return { beforeRender, initial, changed, reset, onStep, offStep, resetBeforeRender, input };
  });
  expect(result).toEqual({
    beforeRender: true,
    initial: [2.5, "2.5", false],
    changed: [7, "7", true],
    reset: [2.5, "2.5", false],
    onStep: true,
    offStep: false,
    resetBeforeRender: true,
    input: "2.5",
  });
});

Then("number field changes immediately update form data and form validity", async ({ page }) => {
  const result = await page.evaluate(() => {
    const form = document.querySelector("form")!;
    const field = document.querySelector("m3e-number-field")!;
    const state = () => [new FormData(form).get("amount"), form.checkValidity()];
    field.required = true;
    const required = state();
    field.value = 5;
    const value = state();
    field.min = 6;
    const min = state();
    field.min = null;
    field.max = 4;
    const max = state();
    field.max = null;
    field.step = 2;
    const step = state();
    field.step = "any";
    const any = state();
    field.readonly = true;
    field.value = null;
    const readonly = state();
    field.readonly = false;
    const missing = state();
    field.disabled = true;
    const disabled = state();
    field.disabled = false;
    field.setAttribute("value", "0.5");
    field.step = 1;
    field.value = 1.5;
    const onStep = state();
    field.setAttribute("value", "0");
    field.value = 1.5;
    const offStep = state();
    return { required, value, min, max, step, any, readonly, missing, disabled, onStep, offStep };
  });
  expect(result).toEqual({
    required: ["", false],
    value: ["5", true],
    min: ["5", false],
    max: ["5", false],
    step: ["5", false],
    any: ["5", true],
    readonly: ["", true],
    missing: ["", false],
    disabled: [null, true],
    onStep: ["1.5", true],
    offStep: ["1.5", false],
  });
});

Given("a required clearable number field in a form", ({ numberField }) => {
  numberField.markup = `<form><m3e-number-field name="amount" label="Amount" required clearable step="any">
    </m3e-number-field></form>`;
});
When("the browser autofills the number field input without an input event", async ({ autofill }) =>
  autofill.forceAutofill('document.querySelector("m3e-number-field").shadowRoot.querySelector("input")', "12.5", true),
);
Then("the number field value, form data, validity and label reflect the autofilled number", async ({ page }) => {
  const field = page.locator("m3e-number-field");
  await expect
    .poll(() => field.evaluate((element: HTMLElementTagNameMap["m3e-number-field"]) => element.value))
    .toBe(12.5);
  await expect
    .poll(() => page.locator("form").evaluate((form: HTMLFormElement) => new FormData(form).get("amount")))
    .toBe("12.5");
  await expect
    .poll(() => field.evaluate((element: HTMLElementTagNameMap["m3e-number-field"]) => element.validity.valid))
    .toBe(true);
  await expect(field.locator('m3e-icon-button[aria-label="Clear"]')).toBeVisible();
  await expect
    .poll(() => field.locator("m3e-form-field").evaluate((element) => element.matches(":state(--float-label)")))
    .toBe(true);
});
When("the browser clears the number field input's autofill state and value", async ({ autofill }) =>
  autofill.forceAutofill('document.querySelector("m3e-number-field").shadowRoot.querySelector("input")', "", false),
);
Then("the number field value, form data, validity and label reflect the empty number", async ({ page }) => {
  const field = page.locator("m3e-number-field");
  await expect
    .poll(() => field.evaluate((element: HTMLElementTagNameMap["m3e-number-field"]) => element.value))
    .toBe(null);
  await expect
    .poll(() => page.locator("form").evaluate((form: HTMLFormElement) => new FormData(form).get("amount")))
    .toBe("");
  await expect
    .poll(() => field.evaluate((element: HTMLElementTagNameMap["m3e-number-field"]) => element.validity.valueMissing))
    .toBe(true);
  await expect(field.locator('m3e-icon-button[aria-label="Clear"]')).toHaveCount(0);
  await expect
    .poll(() => field.locator("m3e-form-field").evaluate((element) => element.matches(":state(--float-label)")))
    .toBe(false);
});

Given("a required number field with a {string} implicit submitter", ({ implicit }, submitter: string) => {
  implicit.configure("number-field", submitter);
});
When("the number field implicit submission form renders", async ({ implicit }) => implicit.render());
Then("Enter reports the invalid number field and submits when valid", async ({ implicit }) =>
  implicit.expectInvalidThenValid(),
);
Then("Enter submits the invalid number field without validation", async ({ implicit }) =>
  implicit.expectValidationBypassed(),
);
Then("another invalid control prevents number field submission", async ({ implicit }) =>
  implicit.expectOtherInvalidControl(),
);
Then(
  "canceled and modified Enter and disabled or canceled buttons do not submit the number field form",
  async ({ implicit }) => implicit.expectCanceledSubmission(),
);
Then("custom validity prevents number field submission until cleared", async ({ implicit }) =>
  implicit.expectCustomInvalidity(),
);
Then("an incomplete number prevents submission until complete", async ({ implicit }) => {
  await implicit.editor.focus();
  await implicit.editor.pressSequentially("-");
  await implicit.press();
  await expect(implicit.field).toHaveAttribute("data-invalid", "1");
  await implicit.expectNotSubmitted();
  expect(
    await implicit.field.evaluate((field: HTMLElementTagNameMap["m3e-number-field"]) => field.validity.badInput),
  ).toBe(true);
  await implicit.editor.pressSequentially("5");
  await implicit.press();
  await expect(implicit.form).toHaveAttribute("data-submissions", "1");
});

Given("a required number field with an external {string} implicit submitter", ({ implicit }, submitter: string) => {
  implicit.configure("number-field", submitter, true);
});
Then("Enter submits the number field form using the external submitter", async ({ implicit }) =>
  implicit.expectExternalSubmitter(),
);
