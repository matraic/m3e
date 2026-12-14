import type { Page } from "@playwright/test";

import { AutofillHarness } from "../autofill/autofill.harness";

export class FormFieldHarness {
  html = "";
  floatingFontSize = "";
  notchWidth = 0;
  nativeValidationMessage = "";
  readonly autofill: AutofillHarness;

  constructor(
    readonly page: Page,
    private readonly renderFixture: (html: string) => Promise<void>,
  ) {
    this.autofill = new AutofillHarness(page, renderFixture);
  }

  get field() {
    return this.page.locator("m3e-form-field").first();
  }

  get control() {
    return this.field.locator("input, textarea").first();
  }

  markup(label: string, fieldAttributes = "", inputAttributes = "", content = "") {
    return `<m3e-form-field ${fieldAttributes}>
      <label slot="label" for="field-control">${label}</label>
      <input id="field-control" ${inputAttributes}>
      ${content}
    </m3e-form-field>`;
  }

  requiredMarkup(attributes = "") {
    return this.markup(
      "Required field",
      attributes,
      "required",
      '<span slot="hint">Helpful hint</span><span slot="error">This field is required</span>',
    );
  }

  async render() {
    await this.page.emulateMedia({ reducedMotion: "reduce" });
    await this.renderFixture(`${this.html}<div id="field-destination"></div><div id="removed-controls"></div>
      <button id="after-field">After</button>`);
  }

  async state(name: string) {
    return this.field.evaluate((element, state) => element.matches(`:state(--${state})`), name);
  }

  placeholderOpacity() {
    return this.control.evaluate((control) => getComputedStyle(control, "::placeholder").opacity);
  }

  textAdornmentSpacing() {
    return this.field.evaluate((field) => {
      const root = field.shadowRoot;
      const prefix = root?.querySelector(".prefix-text");
      const control = root?.querySelector(".input");
      const suffix = root?.querySelector(".suffix-text");
      if (!prefix || !control || !suffix) throw new Error("Form field layout is missing.");

      const prefixRect = prefix.getBoundingClientRect();
      const controlRect = control.getBoundingClientRect();
      const suffixRect = suffix.getBoundingClientRect();
      const rtl = getComputedStyle(field).direction === "rtl";

      return {
        prefix: Math.round(rtl ? prefixRect.left - controlRect.right : controlRect.left - prefixRect.right),
        suffix: Math.round(rtl ? controlRect.left - suffixRect.right : suffixRect.left - controlRect.right),
      };
    });
  }

  async subscriptStyle() {
    return this.field.locator(".subscript").evaluate((element) => {
      const style = getComputedStyle(element);
      return { display: style.display, opacity: style.opacity };
    });
  }
}
