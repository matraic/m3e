import type { Page } from "@playwright/test";

export class DateFieldHarness {
  markup = "";

  constructor(
    readonly page: Page,
    private readonly renderFixture: (html: string, direction?: "ltr" | "rtl", setupScript?: string) => Promise<void>,
  ) {}

  get field() {
    return this.page.locator("m3e-date-field").first();
  }

  get input() {
    return this.field.locator("m3e-date-input");
  }

  get form() {
    return this.page.locator("form");
  }

  render(setupScript?: string) {
    if (!this.markup) throw new Error("Date field markup is missing.");
    return this.renderFixture(this.markup, undefined, setupScript);
  }
}
