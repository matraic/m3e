import type { M3eTextFieldElement } from "@m3e/web/text-field";
import type { Page } from "@playwright/test";

export class TextFieldHarness {
  markup = "";

  constructor(
    private readonly page: Page,
    private readonly renderFixture: (html: string, direction?: "ltr" | "rtl", setupScript?: string) => Promise<void>,
  ) {}

  get form() {
    return this.page.locator("#text-form");
  }

  get field() {
    return this.page.locator("m3e-text-field");
  }

  render(setupScript?: string) {
    if (!this.markup) throw new Error("Text field markup is missing.");
    return this.renderFixture(this.markup, undefined, setupScript);
  }

  async makeRequired() {
    await this.field.evaluate(async (field: M3eTextFieldElement) => {
      field.required = true;
      await field.updateComplete;
    });
  }

  checkFormValidity() {
    return this.form.evaluate((form: HTMLFormElement) => {
      const field = form.querySelector("m3e-text-field");
      if (!field) throw new Error("Text field is missing from the form.");

      let invalidEventCount = 0;
      let invalidEventIsCancelable = false;
      field.addEventListener("invalid", (e) => {
        invalidEventCount++;
        invalidEventIsCancelable = e.cancelable;
        e.preventDefault();
      });

      return {
        valid: form.checkValidity(),
        invalidEventCount,
        invalidEventIsCancelable,
      };
    });
  }

  observeSubmission() {
    return this.form.evaluate((form: HTMLFormElement) => {
      form.ownerDocument.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          form.removeAttribute("data-keydown-complete");
          queueMicrotask(() => form.setAttribute("data-keydown-complete", "true"));
        }
      });
      form.ownerDocument.addEventListener("click", (e) => {
        if (e.target instanceof HTMLElement && (e.target.id === "submit" || e.target.id === "second")) {
          form.setAttribute("data-clicked", e.target.id);
          form.setAttribute("data-click-trusted", String(e.isTrusted));
          form.setAttribute("data-click-after-keydown", String(form.hasAttribute("data-keydown-complete")));
        }
      });
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const submitter = e.submitter;
        const data =
          submitter instanceof HTMLButtonElement || submitter instanceof HTMLInputElement
            ? new FormData(form, submitter)
            : new FormData(form);
        form.setAttribute("data-submitted", String(data.get("name")));
        form.setAttribute("data-submitter", submitter?.localName ?? "none");
        form.setAttribute("data-action", String(data.get("action")));
      });
    });
  }

  async pressEnter(modifier?: string) {
    await this.field
      .first()
      .locator("input")
      .press(modifier ? `${modifier}+Enter` : "Enter");
    await this.page.waitForTimeout(100);
  }

  submit() {
    return this.form.locator('button[type="submit"]').click();
  }

  reportValidity(target: "form" | "field") {
    return this.field.evaluate((field: M3eTextFieldElement, target) => {
      field.blur();
      if (target === "form") {
        if (!field.form) throw new Error("Text field form is missing.");
        return field.form.reportValidity();
      }
      return field.reportValidity();
    }, target);
  }

  cancelInvalid() {
    return this.field.evaluate((field) => field.addEventListener("invalid", (e) => e.preventDefault()));
  }

  forwardedAffixText() {
    return this.field.evaluate((field) => {
      const formField = field.shadowRoot?.querySelector("m3e-form-field");
      if (!formField?.shadowRoot) throw new Error("Form field is missing from the text field.");

      const assignedText = (name: "prefix" | "suffix") =>
        formField.shadowRoot
          ?.querySelector<HTMLSlotElement>(`slot[name="${name}"]`)
          ?.assignedElements({ flatten: true })
          .map((element) => element.textContent?.trim() ?? "")
          .join("");

      return { prefix: assignedText("prefix"), suffix: assignedText("suffix") };
    });
  }

  autocompleteAttributes() {
    return this.field.evaluateAll((fields) =>
      fields.map((field) => field.shadowRoot?.querySelector("input")?.getAttribute("autocomplete") ?? null),
    );
  }

  get input() {
    return this.field.locator("input");
  }

  get clearButton() {
    return this.field.getByRole("button", { name: "Clear name" });
  }

  observeClear() {
    return this.field.evaluate((field: M3eTextFieldElement) => {
      const form = field.form;
      if (!form) throw new Error("Text field form is missing.");
      const events: string[] = [];
      for (const type of ["input", "clear"]) {
        field.addEventListener(type, () => {
          events.push(type);
          field.setAttribute("data-events", events.join(","));
          field.setAttribute("data-form-value", String(new FormData(form).get(field.name)));
          field.setAttribute("data-form-valid", String(form.checkValidity()));
        });
      }
    });
  }

  setEditableState(readonly: boolean, disabled: boolean) {
    return this.field.evaluate(
      async (field: M3eTextFieldElement, state) => {
        field.readonly = state.readonly;
        field.disabled = state.disabled;
        await field.updateComplete;
      },
      { readonly, disabled },
    );
  }

  setCounterHidden(hidden: boolean) {
    return this.field.evaluate(async (field: M3eTextFieldElement, value) => {
      field.hideCounter = value;
      await field.updateComplete;
    }, hidden);
  }

  exerciseSelection() {
    return this.field.evaluate((field: M3eTextFieldElement) => {
      field.parentElement?.addEventListener("select", (e) => {
        field.setAttribute("data-select-target", String(e.target === field && e.bubbles));
      });
      field.select();
      const all = [field.selectionStart, field.selectionEnd];
      field.selectionStart = 1;
      field.selectionEnd = 3;
      field.selectionDirection = "backward";
      const properties = [field.selectionStart, field.selectionEnd, field.selectionDirection];
      field.setSelectionRange(4, 8, "forward");
      const range = [field.selectionStart, field.selectionEnd, field.selectionDirection];
      return { all, properties, range };
    });
  }

  replaceRanges() {
    return this.field.evaluate((field: M3eTextFieldElement) => {
      const form = field.form;
      if (!form) throw new Error("Text field form is missing.");
      let editEvents = 0;
      field.addEventListener("input", () => editEvents++);
      field.addEventListener("change", () => editEvents++);
      field.setSelectionRange(1, 4);
      field.setRangeText("xy");
      const first = { field: field.value, form: new FormData(form).get(field.name), valid: field.checkValidity() };
      field.setRangeText("Z", 0, 1, "end");
      const second = {
        field: field.value,
        form: new FormData(form).get(field.name),
        valid: field.checkValidity(),
        start: field.selectionStart,
        end: field.selectionEnd,
      };
      return { first, second, editEvents };
    });
  }

  selectBeforeRender() {
    return this.field.evaluate(async (existing: M3eTextFieldElement) => {
      const field = document.createElement("m3e-text-field") as M3eTextFieldElement;
      field.value = "Hello";
      field.select();
      const initial = [field.selectionStart, field.selectionEnd];
      field.value = "WXYZ";
      field.setSelectionRange(1, 3);
      const changed = [field.selectionStart, field.selectionEnd];
      field.setRangeText("!");
      existing.after(field);
      await field.updateComplete;
      const input = field.shadowRoot?.querySelector("input");
      if (!input) throw new Error("Text field input is missing.");
      return { initial, changed, value: field.value, input: input.value };
    });
  }

  selectionOnEmail() {
    return this.field.evaluate((field: M3eTextFieldElement) => {
      field.type = "email";
      const start = field.selectionStart;
      const end = field.selectionEnd;
      const direction = field.selectionDirection;
      const errorName = (action: () => void) => {
        try {
          action();
        } catch (error) {
          if (error instanceof DOMException) return error.name;
          throw error;
        }
        return null;
      };
      return {
        start,
        end,
        direction,
        rangeError: errorName(() => field.setSelectionRange(0, 1)),
        replacementError: errorName(() => field.setRangeText("x")),
        setterError: errorName(() => (field.selectionStart = 0)),
      };
    });
  }

  formState() {
    return this.field.evaluate((field: M3eTextFieldElement) => {
      const form = field.form;
      if (!form) throw new Error("Text field form is missing.");
      return {
        value: field.value,
        submitted: new FormData(form).get(field.name),
        valid: form.checkValidity(),
      };
    });
  }

  resetForm() {
    return this.form.evaluate((form: HTMLFormElement) => form.reset());
  }

  setFieldsetDisabled(disabled: boolean) {
    return this.form.locator("fieldset").evaluate((fieldset: HTMLFieldSetElement, value) => {
      fieldset.disabled = value;
    }, disabled);
  }

  validity() {
    return this.field.evaluate((field: M3eTextFieldElement) => ({
      valid: field.checkValidity(),
      tooShort: field.validity.tooShort,
      patternMismatch: field.validity.patternMismatch,
      typeMismatch: field.validity.typeMismatch,
      customError: field.validity.customError,
      message: field.validationMessage,
    }));
  }

  setCustomValidity(message: string) {
    return this.field.evaluate((field: M3eTextFieldElement, value) => field.setCustomValidity(value), message);
  }

  reportCustomValidity() {
    return this.field.evaluate((field: M3eTextFieldElement) => {
      let invalidEvents = 0;
      let cancelable = false;
      field.addEventListener("invalid", (e) => {
        invalidEvents++;
        cancelable = e.cancelable;
        e.preventDefault();
      });
      return {
        valid: field.reportValidity(),
        invalidEvents,
        cancelable,
        customError: field.validity.customError,
        message: field.validationMessage,
      };
    });
  }

  setManualError(error: boolean) {
    return this.field.evaluate(async (field: M3eTextFieldElement, value) => {
      field.error = value;
      await field.updateComplete;
    }, error);
  }

  setUnsupportedType() {
    return this.field.evaluate((field) => field.setAttribute("type", "number"));
  }

  setLabelAndHint() {
    return this.field.evaluate(async (field: M3eTextFieldElement) => {
      field.label = "Display name";
      field.hintText = "Shown publicly";
      await field.updateComplete;
    });
  }

  placeholderOpacity() {
    return this.input.evaluate((input) => getComputedStyle(input, "::placeholder").opacity);
  }

  setFloatLabel(value: "auto" | "always") {
    return this.field.evaluate(async (field: M3eTextFieldElement, floatLabel) => {
      field.floatLabel = floatLabel;
      await field.updateComplete;
    }, value);
  }

  setLabel(value: string) {
    return this.field.evaluate(async (field: M3eTextFieldElement, label) => {
      field.label = label;
      await field.updateComplete;
    }, value);
  }

  setAppearanceAndAffixes() {
    return this.field.evaluate(async (field: M3eTextFieldElement) => {
      field.variant = "outlined";
      field.floatLabel = "auto";
      field.hideRequiredMarker = false;
      field.prefixText = "From";
      field.suffixText = "To";
      await field.updateComplete;
    });
  }

  observeEditing(cancel: boolean) {
    return this.field.evaluate((field: M3eTextFieldElement, shouldCancel) => {
      const form = field.form;
      if (!form) throw new Error("Text field form is missing.");
      const events: Array<{
        type: string;
        data: string | null;
        inputType: string | null;
        target: boolean;
        bubbles: boolean;
        composed: boolean;
        formValue: FormDataEntryValue | null;
      }> = [];
      field.setAttribute("data-edit-events", "[]");
      for (const type of ["beforeinput", "input", "change"]) {
        field.addEventListener(type, (e) => {
          if (shouldCancel && type === "beforeinput") e.preventDefault();
          events.push({
            type,
            data: e instanceof InputEvent ? e.data : null,
            inputType: e instanceof InputEvent ? e.inputType : null,
            target: e.target === field,
            bubbles: e.bubbles,
            composed: e.composed,
            formValue: new FormData(form).get(field.name),
          });
          field.setAttribute("data-edit-events", JSON.stringify(events));
        });
      }
    }, cancel);
  }

  clear() {
    return this.field.evaluate((field: M3eTextFieldElement) => field.clear());
  }

  focus() {
    return this.field.evaluate((field: M3eTextFieldElement) => field.focus());
  }

  blur() {
    return this.field.evaluate((field: M3eTextFieldElement) => field.blur());
  }

  click() {
    return this.field.evaluate((field: M3eTextFieldElement) => {
      let clicks = 0;
      field.addEventListener("click", () => clicks++);
      field.click();
      return clicks;
    });
  }

  clearProgrammatically() {
    return this.field.evaluate((field: M3eTextFieldElement) => {
      const previous = field.value;
      let events = 0;
      field.addEventListener("input", () => events++);
      field.addEventListener("clear", () => events++);
      field.clear();
      return { previous, current: field.value, events };
    });
  }
}
