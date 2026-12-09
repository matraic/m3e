import type { Page } from "@playwright/test";

export class NumberFieldHarness {
  markup = "";

  constructor(
    readonly page: Page,
    private readonly renderFixture: (html: string) => Promise<void>,
  ) {}

  get field() {
    return this.page.locator("m3e-number-field").first();
  }

  get input() {
    return this.field.locator("input");
  }

  render() {
    if (!this.markup) throw new Error("Number field markup is missing.");
    return this.renderFixture(this.markup);
  }
}
