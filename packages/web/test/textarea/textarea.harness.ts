import type { M3eTextareaElement } from "@m3e/web/textarea";
import type { Page } from "@playwright/test";

export class TextareaHarness {
  markup = "";

  constructor(
    readonly page: Page,
    private readonly renderFixture: (html: string) => Promise<void>,
  ) {}

  get field() {
    return this.page.locator("m3e-textarea").first();
  }
  get textarea() {
    return this.field.locator("textarea");
  }
  get form() {
    return this.page.locator("form");
  }

  render() {
    if (!this.markup) throw new Error("Textarea markup is missing.");
    return this.renderFixture(this.markup);
  }

  height() {
    return this.textarea.evaluate((textarea) => textarea.getBoundingClientRect().height);
  }

  async setValue(value: string) {
    await this.field.evaluate(async (field: M3eTextareaElement, next) => {
      field.value = next;
      await field.updateComplete;
    }, value);
  }

  async setAutosize(value: boolean) {
    await this.field.evaluate(async (field: M3eTextareaElement, next) => {
      field.autosize = next;
      await field.updateComplete;
    }, value);
  }
}
