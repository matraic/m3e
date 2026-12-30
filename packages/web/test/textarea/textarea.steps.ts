import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";
import type { M3eTextareaElement } from "@m3e/web/textarea";

import { expect, test as componentTest } from "../fixtures";
import { AutofillHarness } from "../autofill/autofill.harness";
import { assertReadOnlyForcedError } from "../form-field/form-field.harness";
import { TextareaHarness } from "./textarea.harness";

export const test = mergeTests(componentTest, bddTest).extend<{
  textarea: TextareaHarness;
  autofill: AutofillHarness;
}>({
  textarea: async ({ page, render }, use) => use(new TextareaHarness(page, render)),
  autofill: async ({ page, render }, use) => use(new AutofillHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);
const lines = (count: number) => Array.from({ length: count }, (_, i) => `Line ${i + 1}`).join("\n");

Given("a textarea with a hidden label and placeholder", ({ textarea }) => {
  textarea.markup = `<m3e-textarea label="Notes" placeholder="Enter a note" hide-label></m3e-textarea>`;
});
When("the textarea renders", async ({ textarea }) => textarea.render());
Then("the textarea hidden label is accessible and its placeholder is visible", async ({ textarea }) => {
  await expect(textarea.textarea).toHaveAccessibleName("Notes");
  await expect(textarea.field.locator("m3e-form-field")).toHaveAttribute("hide-label", "");
  await expect(textarea.field.locator("m3e-form-field .label")).toHaveCSS("clip-path", "inset(50%)");
  await expect
    .poll(() => textarea.textarea.evaluate((element) => getComputedStyle(element, "::placeholder").opacity))
    .toBe("1");
});
When("the application shows the textarea label", async ({ textarea }) =>
  textarea.field.evaluate(async (field: M3eTextareaElement) => {
    field.hideLabel = false;
    await field.updateComplete;
  }),
);
Then("the textarea label is visible and its placeholder is hidden", async ({ textarea }) => {
  await expect(textarea.textarea).toHaveAccessibleName("Notes");
  await expect(textarea.field.locator("m3e-form-field")).not.toHaveAttribute("hide-label");
  await expect(textarea.field.locator("m3e-form-field .label")).toHaveCSS("clip-path", "none");
  await expect
    .poll(() => textarea.textarea.evaluate((element) => getComputedStyle(element, "::placeholder").opacity))
    .toBe("0");
});

Given("a form with a required textarea", ({ textarea }) => {
  textarea.markup = `<form><m3e-textarea label="Notes" name="notes" required></m3e-textarea>
    <button type="submit">Submit</button></form>`;
});
Then("the empty textarea is invalid", async ({ textarea }) => {
  expect(await textarea.form.evaluate((form: HTMLFormElement) => form.checkValidity())).toBe(false);
  await expect(textarea.textarea).toHaveAccessibleName("Notes");
});
When("the user enters multiline text", async ({ textarea }) => textarea.textarea.fill("First\nSecond"));
Then("the textarea and form contain the multiline value", async ({ textarea }) => {
  await expect(textarea.textarea).toHaveValue("First\nSecond");
  await expect
    .poll(() => textarea.form.evaluate((form: HTMLFormElement) => new FormData(form).get("notes")))
    .toBe("First\nSecond");
});
Then("pressing Enter inserts a newline without submitting the form", async ({ textarea }) => {
  await textarea.form.evaluate((form) =>
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      form.setAttribute("data-submitted", "true");
    }),
  );
  await textarea.textarea.press("End");
  await textarea.textarea.press("Enter");
  await expect(textarea.textarea).toHaveValue("First\nSecond\n");
  await expect(textarea.form).not.toHaveAttribute("data-submitted");
});
When("the textarea form is reset", async ({ textarea }) =>
  textarea.form.evaluate((form: HTMLFormElement) => form.reset()),
);
Then("the textarea and form are empty", async ({ textarea }) => {
  await expect(textarea.textarea).toHaveValue("");
  await expect.poll(() => textarea.form.evaluate((form: HTMLFormElement) => new FormData(form).get("notes"))).toBe("");
});
Then("a newly connected textarea focuses its native control immediately", async ({ page }) => {
  const focused = await page.evaluate(() => {
    const field = document.createElement("m3e-textarea");
    field.focus();
    const detached = document.activeElement !== field;
    document.body.append(field);
    const notFocusedOnConnect = document.activeElement !== field;
    field.focus();
    const focused = document.activeElement === field && field.shadowRoot?.activeElement?.localName === "textarea";
    field.remove();
    return detached && notFocusedOnConnect && focused;
  });
  expect(focused).toBe(true);
});
Then("textarea custom validity works before connection and can be cleared", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const field = document.createElement("m3e-textarea");
    field.setCustomValidity("Invalid note");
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
    before: [false, true, "Invalid note"],
    after: [false, "Invalid note"],
    cleared: [true, false, ""],
  });
});
Then("textarea validity immediately reflects required, value, and readonly changes", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const field = document.createElement("m3e-textarea");
    document.body.append(field);
    field.required = true;
    const beforeRender = [field.validity.valueMissing, field.validationMessage !== "", field.checkValidity()];
    await field.updateComplete;
    field.value = "Note";
    const populated = [field.checkValidity(), field.validity.valid];
    field.value = "";
    field.readonly = true;
    const readonly = [field.checkValidity(), field.validity.valid];
    field.readonly = false;
    const required = [field.validationMessage !== "", field.validity.valueMissing, field.checkValidity()];
    field.remove();
    return { beforeRender, populated, readonly, required };
  });
  expect(result).toEqual({
    beforeRender: [true, true, false],
    populated: [true, true],
    readonly: [true, true],
    required: [true, true, false],
  });
});
Then("reporting a new required textarea's validity focuses its native control", async ({ page }) => {
  const result = await page.evaluate(() => {
    const field = document.createElement("m3e-textarea");
    field.required = true;
    document.body.append(field);
    const valid = field.reportValidity();
    const focused = document.activeElement === field && field.shadowRoot?.activeElement?.localName === "textarea";
    field.remove();
    return { valid, focused };
  });
  expect(result).toEqual({ valid: false, focused: true });
});

Given("a form with a disabled textarea and a read-only textarea", ({ textarea }) => {
  textarea.markup = `<form><m3e-textarea name="disabled" value="disabled" disabled required></m3e-textarea>
    <m3e-textarea name="readonly" value="readonly" readonly required></m3e-textarea></form>`;
});
Then("the disabled textarea is excluded and the read-only textarea is submitted", async ({ textarea }) => {
  expect(
    await textarea.form.evaluate((form: HTMLFormElement) => ({
      valid: form.checkValidity(),
      disabled: new FormData(form).get("disabled"),
      readonly: new FormData(form).get("readonly"),
    })),
  ).toEqual({ valid: true, disabled: null, readonly: "readonly" });
});

Given("a read-only textarea with a forced error", ({ textarea }) => {
  textarea.markup = `<form><m3e-textarea label="Notes" readonly error error-text="Unavailable"></m3e-textarea></form>`;
});
Then("the read-only textarea presents and clears its forced error", async ({ textarea }) =>
  assertReadOnlyForcedError(textarea.field, textarea.textarea),
);

When("the application sets a value with mixed line endings", async ({ textarea }) => textarea.setValue("A\r\nB\rC"));
Then("the field and form contain normalized line endings", async ({ textarea }) => {
  await expect(textarea.textarea).toHaveValue("A\nB\nC");
  expect(await textarea.field.evaluate((field: M3eTextareaElement) => field.value)).toBe("A\nB\nC");
  expect(await textarea.form.evaluate((form: HTMLFormElement) => new FormData(form).get("notes"))).toBe("A\nB\nC");
});

Given("a form with an initially populated textarea", ({ textarea }) => {
  textarea.markup = `<form><m3e-textarea label="Notes" name="notes" value="Original"></m3e-textarea></form>`;
});
Then("the initial textarea value is restored", async ({ textarea }) => {
  await expect(textarea.textarea).toHaveValue("Original");
  await expect
    .poll(() => textarea.form.evaluate((form: HTMLFormElement) => new FormData(form).get("notes")))
    .toBe("Original");
});
When("the textarea reconnects to its form", async ({ textarea }) => {
  await textarea.field.evaluate((field) => {
    const parent = field.parentElement;
    if (!parent) throw new Error("Textarea parent is missing.");
    field.remove();
    parent.append(field);
  });
});
When("the application removes the textarea value attribute", async ({ textarea }) => {
  await textarea.field.evaluate(async (field: M3eTextareaElement) => {
    field.removeAttribute("value");
    await field.updateComplete;
  });
});

Given("a clearable textarea with a value", ({ textarea }) => {
  textarea.markup = `<form><m3e-textarea label="Notes" name="notes" value="Hello world" clearable></m3e-textarea></form>`;
});
Then("selection and replacement update the textarea and form value", async ({ textarea }) => {
  await textarea.field.evaluate((field: M3eTextareaElement) => {
    field.setSelectionRange(6, 11);
    field.setRangeText("M3E");
    field.addEventListener("input", () => field.setAttribute("data-events", "input"));
    field.addEventListener("clear", () =>
      field.setAttribute("data-events", `${field.getAttribute("data-events")},clear`),
    );
  });
  await expect(textarea.textarea).toHaveValue("Hello M3E");
  await expect
    .poll(() => textarea.form.evaluate((form: HTMLFormElement) => new FormData(form).get("notes")))
    .toBe("Hello M3E");
});
When("the user clears the textarea", async ({ textarea }) =>
  textarea.field.getByRole("button", { name: "Clear" }).click(),
);
Then("the textarea is empty and reports input followed by clear", async ({ textarea }) => {
  await expect(textarea.textarea).toHaveValue("");
  await expect(textarea.textarea).toBeFocused();
  await expect(textarea.field).toHaveAttribute("data-events", "input,clear");
});
Then("textarea selection methods and properties control the selected range", async ({ textarea }) => {
  const result = await textarea.field.evaluate((field: M3eTextareaElement) => {
    const form = field.form;
    if (!form) throw new Error("Textarea form is missing.");
    field.parentElement?.addEventListener("select", (e) => {
      field.setAttribute("data-select-target", String(e.target === field && e.bubbles));
    });
    let editEvents = 0;
    field.addEventListener("input", () => editEvents++);
    field.addEventListener("change", () => editEvents++);
    field.select();
    const all = [field.selectionStart, field.selectionEnd];
    field.selectionStart = 1;
    field.selectionEnd = 4;
    field.selectionDirection = "backward";
    const properties = [field.selectionStart, field.selectionEnd, field.selectionDirection];
    field.setSelectionRange(6, 11, "forward");
    const range = [field.selectionStart, field.selectionEnd, field.selectionDirection];
    field.setRangeText("Hi", 0, 5, "end");
    const replacement = [field.value, new FormData(form).get(field.name), field.selectionStart, field.selectionEnd];
    return { all, properties, range, replacement, editEvents };
  });
  expect(result).toEqual({
    all: [0, 11],
    properties: [1, 4, "backward"],
    range: [6, 11, "forward"],
    replacement: ["Hi world", "Hi world", 2, 2],
    editEvents: 0,
  });
  await expect(textarea.textarea).toHaveValue("Hi world");
});
Then("the textarea forwards selection events", async ({ textarea }) => {
  await expect(textarea.field).toHaveAttribute("data-select-target", "true");
});

When("the application cancels textarea beforeinput", async ({ textarea }) => {
  await textarea.field.evaluate((field) => field.addEventListener("beforeinput", (e) => e.preventDefault()));
});
When("the user attempts to edit the textarea", async ({ textarea }) => {
  await textarea.textarea.focus();
  await textarea.page.keyboard.type("X");
});
Then("the textarea value remains empty", async ({ textarea }) => {
  await expect(textarea.textarea).toHaveValue("");
  expect(await textarea.field.evaluate((field: M3eTextareaElement) => field.value)).toBe("");
});

Then("a noncancelable textarea beforeinput is forwarded without cancellation", async ({ textarea }) => {
  const result = await textarea.field.evaluate((field: M3eTextareaElement) => {
    let forwarded: { cancelable: boolean; defaultPrevented: boolean } | undefined;
    field.addEventListener("beforeinput", (e) => {
      e.preventDefault();
      forwarded = { cancelable: e.cancelable, defaultPrevented: e.defaultPrevented };
    });
    const native = new InputEvent("beforeinput", { bubbles: true, composed: true, cancelable: false });
    field.shadowRoot!.querySelector("textarea")!.dispatchEvent(native);
    return { forwarded, nativePrevented: native.defaultPrevented };
  });
  expect(result).toEqual({ forwarded: { cancelable: false, defaultPrevented: false }, nativePrevented: false });
});

Given("a textarea with a value and hint", ({ textarea }) => {
  textarea.markup = `<m3e-textarea value="Ada" hint-text="Your note"></m3e-textarea>`;
});
Then("the textarea counter follows native maximum length parsing", async ({ textarea }) => {
  const results = await textarea.field.evaluate(async (field: M3eTextareaElement) => {
    const results: [number, string | null][] = [];
    for (const value of [Infinity, NaN, -2, -0.5, 1.5, 1e21, 0, 2147483648, 5]) {
      field.maxLength = value;
      await field.updateComplete;
      results.push([
        field.shadowRoot!.querySelector("textarea")!.maxLength,
        field.shadowRoot!.querySelector(".counter")?.textContent ?? null,
      ]);
    }
    field.setAttribute("maxlength", "Infinity");
    await field.updateComplete;
    results.push([
      field.shadowRoot!.querySelector("textarea")!.maxLength,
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
  await expect(textarea.field.locator('div[slot="hint"] > .hint')).toHaveText("Your note");
  await textarea.field.evaluate((field: M3eTextareaElement) => (field.hintText = ""));
  await expect(textarea.field.locator('div.subscript[slot="hint"]')).toHaveCount(0);
});

Given("an autosizing {string} textarea with adornments", ({ textarea }, variant: string) => {
  textarea.markup = `<m3e-textarea label="Notes" variant="${variant}" autosize min-rows="1"
      value="One" clearable prefix-text="Prefix" suffix-text="Suffix"
      style="--m3e-form-field-line-height:24px">
    <span slot="prefix" style="display:block;width:24px;height:24px">P</span>
    <span slot="suffix" style="display:block;width:24px;height:24px">S</span>
  </m3e-textarea>`;
});
When("the application sets the textarea text adornment spacing", async ({ textarea }) => {
  await textarea.field.evaluate((field) => {
    field.style.setProperty("--m3e-form-field-prefix-text-trailing-space", "8px");
    field.style.setProperty("--m3e-form-field-suffix-text-leading-space", "12px");
  });
});
Then("the textarea text adornments have the configured spacing", async ({ textarea }) => {
  const formField = textarea.field.locator("m3e-form-field");

  await expect(formField.locator(".prefix-text")).toHaveCSS("margin-inline-end", "8px");
  await expect(formField.locator(".suffix-text")).toHaveCSS("margin-inline-start", "12px");
});
Then("the textarea adornments align with its first line", async ({ textarea }) => {
  await expect
    .poll(() =>
      textarea.field.evaluate((field) => {
        const formField = field.shadowRoot!.querySelector("m3e-form-field")!;
        const control = field.shadowRoot!.querySelector("textarea")!;
        const style = getComputedStyle(control);
        const lineCenter =
          control.getBoundingClientRect().top +
          parseFloat(style.borderTopWidth) +
          parseFloat(style.paddingTop) +
          parseFloat(style.lineHeight) / 2;
        const root = formField.shadowRoot!;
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

Given(
  "an outlined {word} textarea with actions in {word} at density {int}",
  async ({ textarea }, mode: string, direction: string, density: number) => {
    await textarea.page.emulateMedia({ reducedMotion: "reduce" });
    textarea.markup = `<m3e-textarea label="Notes" appearance="baseline" rows="3" min-rows="3" ${mode === "auto" ? "autosize" : ""}
        value="One&#10;Two&#10;Three" clearable prefix-text="Prefix" suffix-text="Suffix" dir="${direction}"
        style="--m3e-form-field-width:400px;--md-sys-density-scale:${density}">
      <m3e-icon-button slot="prefix" aria-label="Prefix action">P</m3e-icon-button>
      <m3e-icon-button slot="suffix" aria-label="Suffix action">S</m3e-icon-button>
    </m3e-textarea>`;
  },
);
Then("the outlined textarea has {int} pixels of vertical text spacing", async ({ textarea }, spacing: number) => {
  await expect
    .poll(() =>
      textarea.field.evaluate((field) => {
        const control = field.shadowRoot!.querySelector("textarea")!;
        const base = field.shadowRoot!.querySelector("m3e-form-field")!.shadowRoot!.querySelector(".base")!;
        const fieldRect = base.getBoundingClientRect();
        const rect = control.getBoundingClientRect();
        const style = getComputedStyle(control);
        return {
          top: rect.top - fieldRect.top + parseFloat(style.borderTopWidth) + parseFloat(style.paddingTop),
          bottom:
            fieldRect.bottom - rect.bottom + parseFloat(style.borderBottomWidth) + parseFloat(style.paddingBottom),
        };
      }),
    )
    .toEqual({ top: spacing, bottom: spacing });
});
Then("the textarea action focus rings fit within the field", async ({ textarea }) => {
  for (const name of ["Prefix action", "Clear", "Suffix action"]) {
    const button = textarea.field.getByRole("button", { name });
    await button.focus();
    await expect(button).toBeFocused();
    await expect
      .poll(() =>
        button.evaluate((element) => {
          const root = element.getRootNode();
          const field = element.closest("m3e-textarea") ?? (root instanceof ShadowRoot ? root.host : null);
          if (!field) throw new Error("Textarea host was not found.");
          const base = field.shadowRoot!.querySelector("m3e-form-field")!.shadowRoot!.querySelector(".base")!;
          const outline = element.shadowRoot!.querySelector("m3e-focus-ring")!.shadowRoot!.querySelector(".outline")!;
          const fieldRect = base.getBoundingClientRect();
          const rect = outline.getBoundingClientRect();
          const style = getComputedStyle(outline);
          const outset = parseFloat(style.outlineOffset) + parseFloat(style.outlineWidth);
          return (
            outline.classList.contains("visible") &&
            rect.top - outset >= fieldRect.top - 0.5 &&
            rect.bottom + outset <= fieldRect.bottom + 0.5 &&
            rect.left - outset >= fieldRect.left - 0.5 &&
            rect.right + outset <= fieldRect.right + 0.5
          );
        }),
      )
      .toBe(true);
    expect(await button.locator(".touch").evaluate((touch) => touch.getBoundingClientRect().height)).toBe(48);
  }
});
Then("the textarea suffix is inset {int} pixels from the field edge", async ({ textarea }, inset: number) => {
  await expect
    .poll(() =>
      textarea.field.evaluate((field) => {
        const formField = field.shadowRoot!.querySelector("m3e-form-field")!;
        const base = formField.shadowRoot!.querySelector(".base")!.getBoundingClientRect();
        const suffix = formField.shadowRoot!.querySelector(".suffix")!.getBoundingClientRect();
        return getComputedStyle(formField).direction === "rtl" ? suffix.left - base.left : base.right - suffix.right;
      }),
    )
    .toBe(inset);
});
When("the application sets the textarea line height to {int} pixels", async ({ textarea }, lineHeight: number) => {
  await textarea.field.evaluate(
    (field, height) => field.style.setProperty("--m3e-form-field-line-height", `${height}px`),
    lineHeight,
  );
});
When("the application sets the textarea appearance to expressive", async ({ textarea }) =>
  textarea.field.evaluate((field: M3eTextareaElement) => (field.appearance = "expressive")),
);

Given("a textarea with three rows", ({ textarea }) => {
  textarea.markup = `<m3e-textarea label="Notes" rows="3"></m3e-textarea>`;
});
Then("it uses native rows and manual vertical resizing", async ({ textarea }) => {
  await expect(textarea.textarea).toHaveAttribute("rows", "3");
  await expect(textarea.field.locator("m3e-textarea-autosize")).toHaveCount(0);
  expect(await textarea.textarea.evaluate((element) => getComputedStyle(element).resize)).toBe("vertical");
});

Given("a manually resizable {string} textarea in {word}", ({ textarea }, variant: string, direction: string) => {
  textarea.markup = `<m3e-textarea label="Notes" appearance="baseline" variant="${variant}" dir="${direction}" rows="3"></m3e-textarea>`;
});
Given("a manually resizable textarea with trailing content", ({ textarea }) => {
  textarea.markup = `<m3e-textarea label="Notes" appearance="baseline" rows="3" value="Hello" clearable suffix-text="Suffix">
    <button slot="suffix" type="button" aria-label="Suffix action">S</button>
  </m3e-textarea>`;
});
Then("the textarea resize handle reaches the field edge with text padding", async ({ textarea }) => {
  await expect
    .poll(() =>
      textarea.field.evaluate((field) => {
        const control = field.shadowRoot!.querySelector("textarea")!;
        const formField = field.shadowRoot!.querySelector("m3e-form-field")!;
        const base = formField.shadowRoot!.querySelector(".base")!.getBoundingClientRect();
        const input = formField.shadowRoot!.querySelector(".input")!.getBoundingClientRect();
        const rect = control.getBoundingClientRect();
        const style = getComputedStyle(control);
        const rtl = style.direction === "rtl";
        const contentWidth =
          rect.width -
          parseFloat(style.paddingLeft) -
          parseFloat(style.paddingRight) -
          parseFloat(style.borderLeftWidth) -
          parseFloat(style.borderRightWidth);
        return {
          inlineGap: Math.round(rtl ? rect.left - base.left : base.right - rect.right),
          bottomGap: Math.round(base.bottom - rect.bottom),
          hasInlinePadding: parseFloat(style.paddingInlineEnd) >= 16,
          hasBottomPadding:
            parseFloat(style.paddingBottom) ===
            (formField.variant === "outlined" && formField.appearance === "baseline" ? 16 : 8),
          preservesTextWidth: Math.abs(contentWidth - input.width) < 1,
        };
      }),
    )
    .toEqual({ inlineGap: 0, bottomGap: 0, hasInlinePadding: true, hasBottomPadding: true, preservesTextWidth: true });
});
When("the textarea is manually resized", async ({ textarea }) => {
  const bounds = await textarea.textarea.boundingBox();
  if (!bounds) throw new Error("Textarea is not visible.");
  const rtl = (await textarea.textarea.evaluate((control) => getComputedStyle(control).direction)) === "rtl";
  const x = rtl ? bounds.x + 10 : bounds.x + bounds.width - 10;
  const y = bounds.y + bounds.height - 5;
  await textarea.page.mouse.move(x, y);
  await textarea.page.mouse.down();
  await textarea.page.mouse.move(x, y + 50, { steps: 5 });
  await textarea.page.mouse.up();
  await expect.poll(() => textarea.height()).toBeGreaterThan(bounds.height + 30);
});
When("the document direction changes to right-to-left", async ({ textarea }) => {
  await textarea.page.evaluate(() => {
    document.documentElement.dir = "rtl";
  });
});

Given(
  "an expressive {string} textarea with {word} label in {word} at density {int}",
  ({ textarea }, variant: string, label: string, direction: string, density: number) => {
    textarea.markup = `<m3e-textarea variant="${variant}" dir="${direction}" rows="3"
      ${label === "hidden" ? 'label="Notes" hide-label' : ""}
      style="--md-sys-density-scale:${density}"></m3e-textarea>`;
  },
);
Then(
  "the textarea resize handle reaches the bottom with {int} pixels of text padding",
  async ({ textarea }, padding: number) => {
    await expect
      .poll(() =>
        textarea.field.evaluate((field) => {
          const control = field.shadowRoot!.querySelector("textarea")!;
          const base = field.shadowRoot!.querySelector("m3e-form-field")!.shadowRoot!.querySelector(".base")!;
          return {
            gap: Math.round(base.getBoundingClientRect().bottom - control.getBoundingClientRect().bottom),
            padding: parseFloat(getComputedStyle(control).paddingBottom),
          };
        }),
      )
      .toEqual({ gap: 0, padding });
  },
);
When("the application hides the textarea label", async ({ textarea }) =>
  textarea.field.evaluate(async (field: M3eTextareaElement) => {
    field.hideLabel = true;
    await field.updateComplete;
  }),
);

Given(
  "a one-row manually resizable {string} textarea with a clear button in {word} at density {int}",
  ({ textarea }, variant: string, direction: string, density: number) => {
    textarea.markup = `<m3e-textarea label="Notes" rows="1" variant="${variant}" dir="${direction}" value="One" clearable
      style="--md-sys-density-scale:${density}"></m3e-textarea>`;
  },
);
Then("the clear button leaves at least {int} pixels for the resize corner", async ({ textarea }, clearance: number) => {
  await expect
    .poll(() =>
      textarea.field.evaluate((field) => {
        const formField = field.shadowRoot!.querySelector("m3e-form-field")!;
        const base = formField.shadowRoot!.querySelector(".base")!.getBoundingClientRect();
        const button = field.shadowRoot!.querySelector("m3e-icon-button")!;
        const touch = button.shadowRoot!.querySelector(".touch")!.getBoundingClientRect();
        return getComputedStyle(formField).direction === "rtl" ? touch.left - base.left : base.right - touch.right;
      }),
    )
    .toBeGreaterThanOrEqual(clearance);
});
Then("the textarea resize corner is unobstructed", async ({ textarea }) => {
  await expect
    .poll(() =>
      textarea.field.evaluate((field) => {
        const control = field.shadowRoot!.querySelector("textarea")!;
        const rect = control.getBoundingClientRect();
        const rtl = getComputedStyle(control).direction === "rtl";
        return [2, 5, 11].every((distanceX) =>
          [5, 11].every((distanceY) => {
            const x = rtl ? rect.left + distanceX : rect.right - distanceX;
            return field.shadowRoot!.elementFromPoint(x, rect.bottom - distanceY) === control;
          }),
        );
      }),
    )
    .toBe(true);
});

Given("an autosizing textarea with row limits", ({ textarea }) => {
  textarea.markup = `<m3e-textarea label="Notes" autosize min-rows="2" max-rows="3"
    style="--m3e-form-field-line-height: 20px"></m3e-textarea>`;
});
Then("the textarea starts at its minimum height", async ({ textarea }) => {
  await expect.poll(() => textarea.textarea.evaluate((element) => element.style.minHeight)).toBe("40px");
  await expect.poll(() => textarea.height()).toBe(40);
});
When("the user enters six lines", async ({ textarea }) => textarea.textarea.fill(lines(6)));
Then("the textarea grows to its maximum height", async ({ textarea }) => {
  await expect.poll(() => textarea.height()).toBe(60);
});
When("the application changes the maximum rows", async ({ textarea }) => {
  await textarea.field.evaluate(async (field: M3eTextareaElement) => {
    field.maxRows = 4;
    await field.updateComplete;
  });
});
Then("the textarea follows the new maximum height", async ({ textarea }) => {
  await expect.poll(() => textarea.height()).toBe(80);
});
When("the user enters one line", async ({ textarea }) => textarea.textarea.fill("One line"));

Given("an autosizing textarea with one minimum row and three native rows", ({ textarea }) => {
  textarea.markup = `<m3e-textarea label="Notes" autosize rows="3" min-rows="1"
    style="--m3e-form-field-line-height: 20px"></m3e-textarea>`;
});
Then("the textarea height is one line", async ({ textarea }) => {
  await expect.poll(() => textarea.height()).toBe(20);
});

Given("an autosizing textarea in a form", ({ textarea }) => {
  textarea.markup = `<form><m3e-textarea label="Notes" name="notes" rows="2" autosize min-rows="2"
    style="--m3e-form-field-line-height: 20px"></m3e-textarea></form>`;
});
When("the application sets a multiline value", async ({ textarea }) => textarea.setValue(lines(5)));
Then("the textarea grows to fit the programmatic value", async ({ textarea }) => {
  await expect.poll(() => textarea.height()).toBe(100);
});
Then("the textarea returns to its initial height", async ({ textarea }) => {
  await expect.poll(() => textarea.height()).toBe(40);
});
When("the browser autofills the textarea without an input event", async ({ textarea, autofill }) => {
  await textarea.field.evaluate((field) => field.addEventListener("input", () => field.setAttribute("data-input", "")));
  await autofill.forceAutofill(
    'document.querySelector("m3e-textarea").shadowRoot.querySelector("textarea")',
    lines(5),
    true,
  );
});
Then("the textarea form value and height reflect autofill", async ({ textarea }) => {
  await expect.poll(() => textarea.field.evaluate((field: M3eTextareaElement) => field.value)).toBe(lines(5));
  await expect
    .poll(() => textarea.form.evaluate((form: HTMLFormElement) => new FormData(form).get("notes")))
    .toBe(lines(5));
  await expect.poll(() => textarea.height()).toBe(100);
  await expect(textarea.field).not.toHaveAttribute("data-input");
});
When("the application disables textarea autosizing", async ({ textarea }) => textarea.setAutosize(false));
Then("native rows and manual vertical resizing are restored", async ({ textarea }) => {
  await expect(textarea.field.locator("m3e-textarea-autosize")).toHaveCount(0);
  await expect
    .poll(() =>
      textarea.textarea.evaluate((element) => {
        const style = getComputedStyle(element);
        return element.getBoundingClientRect().height - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
      }),
    )
    .toBe(40);
  expect(await textarea.textarea.evaluate((element) => getComputedStyle(element).resize)).toBe("vertical");
});
When("the application enables textarea autosizing", async ({ textarea }) => textarea.setAutosize(true));
When("the application sets a multiline placeholder", async ({ textarea }) => {
  await textarea.field.evaluate(async (field: M3eTextareaElement) => {
    field.placeholder = "First\nSecond\nThird\nFourth";
    await field.updateComplete;
  });
});
Then("the textarea grows to fit the placeholder", async ({ textarea }) => {
  await expect.poll(() => textarea.height()).toBe(80);
});
When("the user selects part of the textarea", async ({ textarea }) => {
  await textarea.textarea.focus();
  await textarea.textarea.evaluate((element: HTMLTextAreaElement) => element.setSelectionRange(2, 5, "backward"));
});
Then("the textarea retains its selection", async ({ textarea }) => {
  await textarea.page.evaluate(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
  await expect
    .poll(() =>
      textarea.textarea.evaluate((element: HTMLTextAreaElement) => [
        element.selectionStart,
        element.selectionEnd,
        element.selectionDirection,
      ]),
    )
    .toEqual([2, 5, "backward"]);
});
When("the user edits in the middle of the textarea", async ({ textarea }) => {
  await textarea.textarea.focus();
  await textarea.textarea.evaluate((element: HTMLTextAreaElement) => element.setSelectionRange(2, 2));
  await textarea.page.keyboard.type("X");
});
Then("the textarea retains the caret after the edit", async ({ textarea }) => {
  await expect(textarea.textarea).toHaveValue("LiXne 1\nLine 2\nLine 3\nLine 4\nLine 5");
  await expect.poll(() => textarea.textarea.evaluate((element: HTMLTextAreaElement) => element.selectionStart)).toBe(3);
});
