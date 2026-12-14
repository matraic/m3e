import type { Page } from "@playwright/test";

export class ComboboxHarness {
  markup = "";

  constructor(
    readonly page: Page,
    private readonly renderFixture: (html: string) => Promise<void>,
  ) {}

  get field() {
    return this.page.locator("m3e-combobox").first();
  }

  get input() {
    return this.field.locator("input");
  }

  render() {
    if (!this.markup) throw new Error("Combobox markup is missing.");
    return this.renderFixture(this.markup);
  }

  value() {
    return this.field.evaluate((field: HTMLElementTagNameMap["m3e-combobox"]) => field.value);
  }
}
