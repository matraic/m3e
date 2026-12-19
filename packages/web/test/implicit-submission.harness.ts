import { expect, type Locator, type Page } from "@playwright/test";
import type { M3eDateFieldElement } from "@m3e/web/date-field";
import type { M3eDateInputElement } from "@m3e/web/date-input";
import type { M3eMaskedFieldElement } from "@m3e/web/masked-field";
import type { M3eNumberFieldElement } from "@m3e/web/number-field";
import type { M3eTextFieldElement } from "@m3e/web/text-field";

type Field = "text-field" | "number-field" | "date-input" | "date-field" | "masked-field";

export class ImplicitSubmissionHarness {
  markup = "";
  fieldType: Field = "text-field";

  constructor(
    readonly page: Page,
    private readonly renderFixture: (html: string) => Promise<void>,
  ) {}

  configure(field: Field, submitter: string, external = false): void {
    this.fieldType = field;
    const formNoValidate = submitter.endsWith("-novalidate") && submitter !== "button-novalidate";
    const mask = field === "masked-field" ? ' mask="000-00-0000"' : "";
    const input = `<m3e-${field} name="value" required${mask}${external ? ' form="test-form"' : ""}></m3e-${field}>`;
    let button = "";
    switch (submitter) {
      case "native":
      case "form-novalidate":
        button = `<button type="submit"${external ? ' form="test-form"' : ""}>Submit</button>`;
        break;
      case "m3e":
      case "m3e-novalidate":
        button = `<m3e-button type="submit">Submit</m3e-button>`;
        break;
      case "button-novalidate":
        button = `<button type="submit" formnovalidate>Submit</button>`;
        break;
      case "image":
        button = `<input type="image" alt="Submit" form="test-form">`;
        break;
      case "none":
      case "none-novalidate":
        break;
      default:
        throw new Error(`Unexpected submitter: ${submitter}`);
    }
    this.markup = external
      ? `<form id="test-form"></form>${input}${button}`
      : `<form id="test-form"${formNoValidate ? " novalidate" : ""}>${input}${button}</form>`;
  }

  get form(): Locator {
    return this.page.locator("#test-form");
  }

  get field(): Locator {
    return this.page.locator(`m3e-${this.fieldType}`);
  }

  get editor(): Locator {
    return this.fieldType === "date-input" || this.fieldType === "date-field"
      ? this.field.getByRole("spinbutton").first()
      : this.field.locator("input").first();
  }

  async render(): Promise<void> {
    if (!this.markup) throw new Error("Implicit submission markup is missing.");
    await this.renderFixture(this.markup);
    await this.page.evaluate(() => {
      const form = document.querySelector<HTMLFormElement>("#test-form")!;
      const field = document.querySelector<HTMLElement>("[name=value]")!;
      form.dataset.submissions = "0";
      field.dataset.invalid = "0";
      field.addEventListener("invalid", () => {
        field.dataset.invalid = String(Number(field.dataset.invalid) + 1);
      });
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        form.dataset.submissions = String(Number(form.dataset.submissions) + 1);
        const submitter = (e as SubmitEvent).submitter;
        form.dataset.submitter = submitter?.localName ?? "none";
        form.dataset.value = String(new FormData(form).get("value"));
      });
    });
  }

  async setValid(): Promise<void> {
    await this.page.evaluate(async (type) => {
      switch (type) {
        case "text-field": {
          const field = document.querySelector<M3eTextFieldElement>("m3e-text-field")!;
          field.value = "valid";
          await field.updateComplete;
          break;
        }
        case "masked-field": {
          const field = document.querySelector<M3eMaskedFieldElement>("m3e-masked-field")!;
          field.value = "123456789";
          await field.updateComplete;
          break;
        }
        case "number-field": {
          const field = document.querySelector<M3eNumberFieldElement>("m3e-number-field")!;
          field.value = 7;
          await field.updateComplete;
          break;
        }
        case "date-input": {
          const field = document.querySelector<M3eDateInputElement>("m3e-date-input")!;
          field.value = new Date(2026, 0, 15);
          await field.updateComplete;
          break;
        }
        case "date-field": {
          const field = document.querySelector<M3eDateFieldElement>("m3e-date-field")!;
          field.value = new Date(2026, 0, 15);
          await field.updateComplete;
          break;
        }
      }
    }, this.fieldType);
  }

  async press(key = "Enter"): Promise<void> {
    await this.editor.focus();
    await this.editor.press(key);
  }

  async expectNotSubmitted(): Promise<void> {
    await this.page.waitForTimeout(100);
    await expect(this.form).toHaveAttribute("data-submissions", "0");
  }

  async expectInvalidThenValid(): Promise<void> {
    await this.press();
    await expect(this.field).toHaveAttribute("data-invalid", "1");
    await this.expectNotSubmitted();
    await expect(this.editor).toBeFocused();
    await this.setValid();
    await this.press();
    await expect(this.form).toHaveAttribute("data-submissions", "1");
    await expect(this.field).toHaveAttribute("data-invalid", "1");
    await expect(this.form).not.toHaveAttribute("data-value", "");
  }

  async expectValidationBypassed(): Promise<void> {
    await this.press();
    await expect(this.form).toHaveAttribute("data-submissions", "1");
    await expect(this.field).toHaveAttribute("data-invalid", "0");
    expect(await this.field.evaluate((field) => field.matches(":invalid"))).toBe(true);
  }

  async expectOtherInvalidControl(): Promise<void> {
    await this.setValid();
    await this.form.evaluate((form) => {
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.required = true;
      checkbox.id = "required-checkbox";
      form.append(checkbox);
    });
    await this.press();
    await this.expectNotSubmitted();
    await expect(this.page.locator("#required-checkbox")).toBeFocused();
    await this.page.locator("#required-checkbox").check();
    await this.press();
    await expect(this.form).toHaveAttribute("data-submissions", "1");
  }

  async expectCustomInvalidity(): Promise<void> {
    await this.setValid();
    await this.field.evaluate((field: HTMLElement & { setCustomValidity(message: string): void }) =>
      field.setCustomValidity("Invalid value"),
    );
    await this.press();
    await expect(this.field).toHaveAttribute("data-invalid", "1");
    await this.expectNotSubmitted();
    await this.field.evaluate((field: HTMLElement & { setCustomValidity(message: string): void }) =>
      field.setCustomValidity(""),
    );
    await this.press();
    await expect(this.form).toHaveAttribute("data-submissions", "1");
  }

  async expectCanceledSubmission(): Promise<void> {
    await this.setValid();
    await this.field.evaluate((field) => {
      field.addEventListener("keydown", (e) => e.preventDefault(), { once: true });
    });
    await this.press();
    await this.expectNotSubmitted();
    if (this.fieldType === "date-input") {
      expect(await this.field.evaluate((field: M3eDateInputElement) => field.touched)).toBe(false);
    }
    for (const modifier of ["Control", "Alt", "Meta"]) {
      await this.press(`${modifier}+Enter`);
      await this.expectNotSubmitted();
    }
    const button = this.form.locator("button");
    await button.evaluate((element: HTMLButtonElement) => (element.disabled = true));
    await this.press();
    await this.expectNotSubmitted();
    if (this.fieldType === "date-input") {
      expect(await this.field.evaluate((field: M3eDateInputElement) => field.touched)).toBe(false);
    }
    await button.evaluate((element: HTMLButtonElement) => {
      element.disabled = false;
      element.addEventListener("click", (e) => e.preventDefault(), { once: true });
    });
    await this.press();
    await this.expectNotSubmitted();
    await this.press();
    await expect(this.form).toHaveAttribute("data-submissions", "1");
  }

  async expectExternalSubmitter(): Promise<void> {
    await this.setValid();
    await this.press();
    await expect(this.form).toHaveAttribute("data-submissions", "1");
    const submitter = await this.page
      .locator('[form="test-form"]')
      .last()
      .evaluate((element) => element.localName);
    await expect(this.form).toHaveAttribute("data-submitter", submitter);
  }
}
