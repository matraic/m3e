import type { Page } from "@playwright/test";

export class DropdownHarness {
  attributes = "";
  options = `<m3e-option value="apple">Apple</m3e-option>
    <m3e-option value="banana">Banana</m3e-option>`;
  noData = "";
  adornments = "";
  container = "";

  constructor(
    readonly page: Page,
    private readonly renderFixture: (html: string) => Promise<void>,
  ) {}

  get field() {
    return this.page.locator("m3e-dropdown");
  }

  async render() {
    const form = `<form>
      <m3e-dropdown label="Fruit" name="fruit" ${this.attributes}>${this.options}${this.noData}${this.adornments}</m3e-dropdown>
      <button type="reset">Reset</button>
    </form>`;
    const markup =
      this.container === "dialog"
        ? `<dialog>${form}</dialog>`
        : this.container === "popover"
          ? `<div popover>${form}</div>`
          : form;
    await this.renderFixture(markup);
    await this.field.evaluate((field) => {
      for (const type of ["beforeinput", "input", "change", "clear"]) {
        field.addEventListener(type, () => {
          const events = field.getAttribute("data-events");
          field.setAttribute("data-events", events ? `${events},${type}` : type);
        });
      }
    });
  }
}
