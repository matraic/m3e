import type { M3eMaskedFieldElement } from "@m3e/web/masked-field";
import type { Page } from "@playwright/test";

export class MaskedFieldHarness {
  markup = "";

  constructor(
    private readonly page: Page,
    private readonly renderFixture: (html: string) => Promise<void>,
  ) {}

  get field() {
    return this.page.locator("m3e-masked-field");
  }

  get input() {
    return this.field.locator("input");
  }

  async render() {
    if (!this.markup) throw new Error("Masked field markup is missing.");
    await this.renderFixture(this.markup);
  }

  async enter(value: string) {
    await this.input.fill(value);
  }

  async values() {
    return this.field.evaluate((field: M3eMaskedFieldElement) => {
      if (!field.form) throw new Error("Masked field form is missing.");
      return {
        display: field.shadowRoot?.querySelector("input")?.value,
        value: field.value,
        submitted: new FormData(field.form).get(field.name),
        valid: field.validity.valid,
      };
    });
  }
}
