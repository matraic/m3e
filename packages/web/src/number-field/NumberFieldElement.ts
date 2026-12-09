/* eslint-disable @typescript-eslint/no-unsafe-declaration-merging */
import { css, CSSResultGroup, html, LitElement, nothing, PropertyDeclaration, PropertyValues } from "lit";
import { property, query } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";

import {
  AttachInternals,
  customElement,
  defaultValue,
  Disabled,
  FormAssociated,
  formValue,
  handleImplicitSubmission,
  ImplicitSubmissionBlocker,
  internals,
} from "@m3e/web/core";

import { FormFieldPresentation } from "@m3e/web/form-field";
import type { M3eFormFieldElement } from "@m3e/web/form-field";

import "@m3e/web/autofill";
import "@m3e/web/form-field";
import "@m3e/web/icon-button";

/**
 * A numeric field with integrated form-field presentation and step controls.
 *
 * @description
 * The `m3e-number-field` component combines a native number input with `m3e-form-field`,
 * provides step controls, and participates in form submission and constraint validation.
 *
 * @example
 * Set `variant` to `outlined` or `filled`.
 *
 * ```html
 * <m3e-number-field label="Outlined" placeholder="Enter a quantity"></m3e-number-field>
 * <!-- Additional variants omitted for brevity -->
 * ```
 *
 * @example
 * Set a label and an initial value.
 *
 * ```html
 * <m3e-number-field label="Quantity" value="2"></m3e-number-field>
 * ```
 *
 * @example
 * Use `min`, `max`, and `step` to constrain the value.
 *
 * ```html
 * <m3e-number-field label="Quantity" value="2" min="0" max="10" step="1"></m3e-number-field>
 * ```
 *
 * @example
 * Use `step="any"` to allow decimal values without a step constraint. The step buttons
 * use the configured step, or `1` when `step` is `any`.
 *
 * ```html
 * <m3e-number-field label="Amount" prefix-text="$" step="any" value="12.5"></m3e-number-field>
 * ```
 *
 * @example
 * Override the step button icons.
 *
 * ```html
 * <m3e-number-field label="Quantity" value="2">
 *   <m3e-icon slot="decrement-icon" name="remove_circle" aria-hidden="true"></m3e-icon>
 *   <m3e-icon slot="increment-icon" name="add_circle" aria-hidden="true"></m3e-icon>
 * </m3e-number-field>
 * ```
 *
 * @example
 * Use `float-label` and `hint-text` to configure the label and supporting text.
 *
 * ```html
 * <m3e-number-field label="Quantity" placeholder="Enter a quantity" float-label="always"
 *   hint-text="Choose between 1 and 10" min="1" max="10" hide-subscript="never"></m3e-number-field>
 * ```
 *
 * @example
 * Use `hide-label` to visually hide a label while keeping it accessible.
 *
 * ```html
 * <m3e-number-field label="Quantity" placeholder="Quantity" hide-label></m3e-number-field>
 * ```
 *
 * @example
 * Use `required` and `error-text` to display a validation message.
 *
 * ```html
 * <m3e-number-field label="Quantity" required min="1" max="10"
 *   hint-text="Choose between 1 and 10" error-text="Enter a quantity between 1 and 10"></m3e-number-field>
 * <!-- Additional fields omitted for brevity -->
 * ```
 *
 * @example
 * Use `error` and `error-text` to apply a custom validity error.
 *
 * ```html
 * <m3e-number-field label="Quantity" value="2" error error-text="Quantity unavailable"></m3e-number-field>
 * ```
 *
 * @example
 * Use `clearable` to offer a clear action.
 *
 * ```html
 * <m3e-number-field label="Quantity" value="2" clearable clear-label="Clear quantity"></m3e-number-field>
 * ```
 *
 * @example
 * Use `prefix-text` and `suffix-text` for text adornments.
 *
 * ```html
 * <m3e-number-field label="Price" prefix-text="$" suffix-text="USD" step="0.01" value="12.5"></m3e-number-field>
 * ```
 *
 * @example
 * Use `readonly` or `disabled` to control interaction.
 *
 * ```html
 * <m3e-number-field label="Read-only" value="2" readonly></m3e-number-field>
 * <m3e-number-field label="Disabled" value="2" disabled></m3e-number-field>
 * ```
 *
 * @example
 * Use `required`, `error-text`, and `clearable` in a form.
 *
 * ```html
 * <form id="number-field-form" class="number-field-form">
 *   <m3e-number-field label="Quantity" name="quantity" value="2" required clearable clear-label="Clear quantity"
 *     error-text="Enter a quantity"></m3e-number-field>
 *   <m3e-button variant="filled" type="submit">Submit</m3e-button>
 *   <m3e-button type="reset">Reset</m3e-button>
 *   <output id="number-field-result" aria-live="polite"></output>
 * </form>
 * ```
 *
 * ```css
 * .number-field-form {
 *   display: flex;
 *   flex-wrap: wrap;
 *   align-items: flex-start;
 *   gap: 16px;
 * }
 *
 * .number-field-form output {
 *   flex-basis: 100%;
 * }
 * ```
 *
 * ```js
 * const form = document.querySelector("#number-field-form");
 * const result = document.querySelector("#number-field-result");
 * form.addEventListener("submit", (e) => {
 *   e.preventDefault();
 *   result.textContent = `Quantity: ${new FormData(form).get("quantity")}`;
 * });
 * form.addEventListener("reset", () => {
 *   result.textContent = "";
 * });
 * ```
 *
 * @example
 * Use `--md-sys-density-scale` to adjust the field's height.
 *
 * ```html
 * <m3e-number-field label="Density -3" class="density-3"></m3e-number-field>
 * <!-- Additional fields omitted for brevity -->
 * ```
 *
 * ```css
 * .density-3 {
 *   --md-sys-density-scale: -3;
 * }
 * ```
 *
 * @tag m3e-number-field
 *
 * @slot prefix - Renders content before the input.
 * @slot suffix - Renders content after the input.
 * @slot clear-icon - Overrides the default clear icon.
 * @slot decrement-icon - Overrides the default decrement icon.
 * @slot increment-icon - Overrides the default increment icon.
 * @attr value - The initial numeric value.
 * @attr min - The minimum allowed value.
 * @attr max - The maximum allowed value.
 * @attr step - The positive step interval, or `any`.
 * @attr name - The name used when submitting the associated form.
 * @attr label - The label of the field.
 * @attr placeholder - Text displayed when the input is empty.
 * @attr autocomplete - The native autocomplete hint forwarded to the input.
 * @attr inputmode - The virtual keyboard hint forwarded to the input.
 * @attr enterkeyhint - The virtual keyboard enter key hint forwarded to the input.
 * @attr required - Whether a value is required.
 * @attr readonly - Whether the input is read-only.
 * @attr disabled - Whether the field is disabled.
 * @attr variant - The appearance variant of the field.
 * @attr float-label - Whether the label floats always or only when needed.
 * @attr hide-label - Whether the label is visually hidden while remaining accessible.
 * @attr hide-required-marker - Whether the required marker is hidden.
 * @attr hide-subscript - Whether hint and error content is hidden.
 * @attr hint-text - The hint displayed when the input is valid.
 * @attr error-text - The message displayed when the input is invalid.
 * @attr error - Whether to apply `error-text` as a custom validity error.
 * @attr prefix-text - Text displayed before the input.
 * @attr suffix-text - Text displayed after the input.
 * @attr clearable - Whether the field presents a button to clear its value.
 * @attr clear-label - The accessible label of the clear button.
 * @attr decrement-label - The accessible label of the decrement button.
 * @attr increment-label - The accessible label of the increment button.
 *
 * @fires beforeinput - Dispatched before a user edit; canceling it prevents the edit when cancelable.
 * @fires input - Dispatched when the user edits, steps, or clears the field.
 * @fires change - Dispatched when the input commits a value change or a step button is activated.
 * @fires clear - Dispatched when the value is cleared.
 * @fires invalid - Dispatched when constraint validation fails.
 * @fires select - Dispatched when text is selected.
 *
 * @cssprop --m3e-form-field-font-size - Font size for the form field container text.
 * @cssprop --m3e-form-field-font-weight - Font weight for the form field container text.
 * @cssprop --m3e-form-field-line-height - Line height for the form field container text.
 * @cssprop --m3e-form-field-tracking - Letter spacing for the form field container text.
 * @cssprop --m3e-form-field-label-font-size - Font size for the floating label.
 * @cssprop --m3e-form-field-label-font-weight - Font weight for the floating label.
 * @cssprop --m3e-form-field-label-line-height - Line height for the floating label.
 * @cssprop --m3e-form-field-label-tracking - Letter spacing for the floating label.
 * @cssprop --m3e-form-field-subscript-font-size - Font size for hint and error text.
 * @cssprop --m3e-form-field-subscript-font-weight - Font weight for hint and error text.
 * @cssprop --m3e-form-field-subscript-line-height - Line height for hint and error text.
 * @cssprop --m3e-form-field-subscript-tracking - Letter spacing for hint and error text.
 * @cssprop --m3e-form-field-color - Text color for the form field container.
 * @cssprop --m3e-form-field-subscript-color - Color for hint and error text.
 * @cssprop --m3e-form-field-invalid-color - Color used when the control is invalid.
 * @cssprop --m3e-form-field-focused-outline-color - Outline color when focused.
 * @cssprop --m3e-form-field-focused-color - Label color when focused.
 * @cssprop --m3e-form-field-outline-color - Outline color in the outlined variant.
 * @cssprop --m3e-form-field-container-color - Background color in the filled variant.
 * @cssprop --m3e-form-field-hover-container-color - Hover background color in the filled variant.
 * @cssprop --m3e-form-field-width - Width of the form field container.
 * @cssprop --m3e-form-field-icon-size - Size of prefix, suffix, and action icons.
 * @cssprop --m3e-outlined-form-field-container-shape - Corner radius for the outlined container.
 * @cssprop --m3e-form-field-container-shape - Corner radius for the filled container.
 * @cssprop --m3e-form-field-hover-container-opacity - Hover background opacity in the filled variant.
 * @cssprop --m3e-form-field-disabled-color - Color for disabled text.
 * @cssprop --m3e-form-field-disabled-opacity - Opacity for disabled text.
 * @cssprop --m3e-form-field-disabled-container-color - Background color for the disabled container.
 * @cssprop --m3e-form-field-disabled-container-opacity - Opacity for the disabled container background.
 * @cssprop --m3e-icon-button-icon-color - Action button icon color.
 * @cssprop --m3e-icon-button-hover-icon-color - Action button icon color on hover.
 * @cssprop --m3e-icon-button-focus-icon-color - Action button icon color on focus.
 * @cssprop --m3e-icon-button-pressed-icon-color - Action button icon color when pressed.
 */
@customElement("m3e-number-field")
export class M3eNumberFieldElement extends ImplicitSubmissionBlocker(
  FormFieldPresentation(FormAssociated(Disabled(AttachInternals(LitElement)))),
) {
  /** @inheritdoc */
  static override properties = {
    inputMode: { attribute: false, noAccessor: true },
    enterKeyHint: { attribute: false, noAccessor: true },
  };

  /** @inheritdoc */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "inputmode", "enterkeyhint"];
  }

  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
    :host {
      display: inline-flex;
      min-width: 0;
      width: var(--m3e-form-field-width, 270px);
    }
    :host([hidden]) {
      display: none;
    }
    .base {
      display: flex;
      flex: 1 1 auto;
      min-width: 0;
      width: 100%;
    }
    .field {
      flex: 1 1 auto;
      min-width: 0;
    }
    input {
      appearance: textfield;
    }
    input::-webkit-inner-spin-button,
    input::-webkit-outer-spin-button {
      -webkit-appearance: none;
      margin: 0;
    }
    .stepper {
      display: inline-flex;
      align-items: center;
      --m3e-icon-button-icon-size: var(--m3e-form-field-icon-size, 24px);
    }
    .action-icon,
    ::slotted([slot="clear-icon"]),
    ::slotted([slot="decrement-icon"]),
    ::slotted([slot="increment-icon"]) {
      width: 1em;
      font-size: var(--m3e-form-field-icon-size, 24px);
    }
    slot[name="clear-icon"],
    slot[name="decrement-icon"],
    slot[name="increment-icon"] {
      --m3e-icon-size: var(--m3e-form-field-icon-size, 24px);
    }
  `;

  /** @private */ @query("input", true) private _input?: HTMLInputElement;
  /** @private */ private _value?: number | null;
  /** @private */ private _min?: number | null;
  /** @private */ private _max?: number | null;
  /** @private */ private _step?: number | "any";
  /**
   * Base constructors can request an update before this class's private fields exist.
   * @private
   */
  private _validityReady = false;

  constructor() {
    super();
    this._validityReady = true;
  }

  /**
   * The numeric value, or `null` when empty or incomplete.
   * @default null
   */
  @property({ type: Number })
  get value(): number | null {
    return this._value ?? null;
  }

  set value(value: number | null) {
    this._value = value !== null && Number.isFinite(value) ? value : null;
    if (this._input) {
      this._input.value = this.value === null ? "" : String(this.value);
      this.requestUpdate();
      this.#syncValidity();
    }
  }

  /**
   * The minimum allowed value, or `null` when unset.
   * @default null
   */
  @property({ type: Number })
  get min(): number | null {
    return this._min ?? null;
  }

  set min(value: number | null) {
    this._min = value;
  }

  /**
   * The maximum allowed value, or `null` when unset.
   * @default null
   */
  @property({ type: Number })
  get max(): number | null {
    return this._max ?? null;
  }

  set max(value: number | null) {
    this._max = value;
  }

  /**
   * The positive step interval, or `"any"` to allow any decimal value.
   * @default 1
   */
  @property({
    converter: {
      fromAttribute(value: string | null): number | "any" {
        if (value === null) return 1;
        if (value === "any") return value;
        return Number(value);
      },
    },
  })
  get step(): number | "any" {
    return this._step ?? 1;
  }

  set step(value: number | "any") {
    this._step = value;
  }

  /**
   * The placeholder displayed when the field is empty.
   * @default ""
   */
  @property({ useDefault: true }) placeholder = "";

  /**
   * The native autocomplete hint.
   * @default ""
   */
  @property({ useDefault: true }) autocomplete = "";

  /**
   * Whether a value is required.
   * @default false
   */
  @property({ type: Boolean, useDefault: true }) required = false;

  /**
   * Whether the input is read-only.
   * @default false
   */
  @property({ type: Boolean, reflect: true, useDefault: true }) readonly = false;

  /**
   * Whether the field presents a button to clear its value.
   * @default false
   */
  @property({ type: Boolean, reflect: true }) clearable = false;

  /**
   * The accessible label of the clear button.
   * @default "Clear"
   */
  @property({ attribute: "clear-label" }) clearLabel = "Clear";

  /**
   * The accessible label of the decrement button.
   * @default "Decrease"
   */
  @property({ attribute: "decrement-label" }) decrementLabel = "Decrease";

  /**
   * The accessible label of the increment button.
   * @default "Increase"
   */
  @property({ attribute: "increment-label" }) incrementLabel = "Increase";

  /** Whether the field is a candidate for constraint validation. */
  get willValidate(): boolean {
    this.#syncPendingValidity();
    return !this.disabled && this[internals].willValidate;
  }

  /** The validity state of the field. */
  get validity(): ValidityState {
    this.#syncPendingValidity();
    return this[internals].validity;
  }

  /** The validation message, or an empty string when valid. */
  get validationMessage(): string {
    this.#syncPendingValidity();
    return this[internals].validationMessage;
  }

  /** @internal */
  override get [formValue](): string | File | FormData | null {
    if (this.disabled) return null;
    return this._input?.value ?? (this.value === null ? "" : String(this.value));
  }

  /** @private */
  get #nativeInput(): HTMLInputElement {
    if (this.isUpdatePending) this.performUpdate();
    if (!this._input) throw new Error("The number field input is unavailable.");
    return this._input;
  }

  /** @private */
  get #defaultInputValue(): string | undefined {
    const value = this.getAttribute("value");
    if (value === null) return undefined;
    const number = Number(value);
    return Number.isFinite(number) ? String(number) : undefined;
  }

  /** Clears an editable field, including an incomplete entry, and dispatches input followed by clear. */
  clear(): void {
    if (
      !this._input ||
      this.disabled ||
      this.readonly ||
      (this._input.value === "" && !this._input.validity.badInput)
    ) {
      return;
    }

    this._input.focus();
    this._input.value = "";
    this._input.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true }));
    this.dispatchEvent(new Event("clear", { bubbles: true, composed: true }));
  }

  /** @inheritdoc */
  override focus(options?: FocusOptions): void {
    if (!this.isConnected) return;
    const input = this.#nativeInput;
    this.renderRoot.querySelector<M3eFormFieldElement>(".field")?.ensureRendered();
    input.focus(options);
  }

  /** @inheritdoc */
  override blur(): void {
    this._input?.blur();
  }

  /** @inheritdoc */
  override click(): void {
    this._input?.click();
  }

  /** Selects the contents of the input. */
  select(): void {
    this.#nativeInput.select();
  }

  /** Increments the value using the native step algorithm. */
  stepUp(count?: number): void {
    const input = this.#nativeInput;
    input.stepUp(count);
    this.#readInput();
  }

  /** Decrements the value using the native step algorithm. */
  stepDown(count?: number): void {
    const input = this.#nativeInput;
    input.stepDown(count);
    this.#readInput();
  }

  /** Checks the field's validity and dispatches invalid when necessary. */
  checkValidity(): boolean {
    this.#syncPendingValidity();
    return this[internals].checkValidity();
  }

  /** Reports the field's validity and focuses the invalid control unless canceled. */
  reportValidity(): boolean {
    if (this.isUpdatePending) this.performUpdate();
    if (this.isConnected) this.renderRoot.querySelector<M3eFormFieldElement>(".field")?.ensureRendered();
    this.#syncPendingValidity();
    return this[internals].reportValidity();
  }

  /** Sets a custom validity message; pass an empty string to clear it. */
  setCustomValidity(error: string): void {
    this.#nativeInput.setCustomValidity(error);
    this.#syncValidity();
  }

  /** Called when the associated form is reset. */
  formResetCallback(): void {
    const value = this[defaultValue];
    if (value !== null && (typeof value !== "number" || !Number.isFinite(value))) {
      throw new Error("The number field default value is invalid.");
    }

    this.value = value;
    this.requestUpdate();
    this.#syncValidity();
    this.renderRoot.querySelector<M3eFormFieldElement>(".field")?.resetControlState();
  }

  /** @inheritdoc */
  override connectedCallback(): void {
    super.connectedCallback();
    this.#syncValidity();
  }

  /** @inheritdoc */
  override requestUpdate(name?: PropertyKey, oldValue?: unknown, options?: PropertyDeclaration): void {
    super.requestUpdate(name, oldValue, options);
    if (
      this._validityReady &&
      this.isConnected &&
      (name === "value" ||
        name === "min" ||
        name === "max" ||
        name === "step" ||
        name === "required" ||
        name === "readonly" ||
        name === "disabled")
    ) {
      this.#syncValidity();
    }
  }

  /** @inheritdoc */
  override attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    super.attributeChangedCallback(name, oldValue, newValue);
    if (oldValue !== newValue && (name === "inputmode" || name === "enterkeyhint")) this.requestUpdate();
  }

  /** @inheritdoc */
  protected override firstUpdated(changed: PropertyValues<this>): void {
    super.firstUpdated(changed);
    if (this._input) this._input.value = this.value === null ? "" : String(this.value);
    this.#syncValidity();
  }

  /** @inheritdoc */
  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.#syncValidity();
  }

  /** @inheritdoc */
  protected override render(): unknown {
    const hasEntry = this.value !== null || this._input?.validity.badInput;
    return html`<div class="base">
      <m3e-form-field
        class="field"
        variant="${this.variant}"
        float-label="${this.floatLabel}"
        ?hide-label="${this.hideLabel}"
        ?hide-required-marker="${this.hideRequiredMarker}"
        hide-subscript="${this.hideSubscript}"
        ?error="${this.error}"
      >
        ${this.label ? html`<label slot="label" for="input">${this.label}</label>` : nothing}
        <slot name="prefix" slot="prefix"></slot>
        ${this.prefixText ? html`<span slot="prefix-text">${this.prefixText}</span>` : nothing}
        <input
          id="input"
          type="number"
          value="${ifDefined(this.#defaultInputValue)}"
          min="${ifDefined(this.min ?? undefined)}"
          max="${ifDefined(this.max ?? undefined)}"
          step="${this.step}"
          inputmode="${ifDefined(this.getAttribute("inputmode") ?? undefined)}"
          enterkeyhint="${ifDefined(this.getAttribute("enterkeyhint") ?? undefined)}"
          autocomplete="${ifDefined(this.autocomplete || undefined)}"
          placeholder="${ifDefined(this.placeholder || undefined)}"
          ?required="${this.required}"
          ?readonly="${this.readonly}"
          ?disabled="${this.disabled}"
          @beforeinput=${this.#handleBeforeInput}
          @input=${this.#handleInput}
          @change=${this.#handleChange}
          @invalid=${this.#handleInvalid}
          @keydown=${this.#handleKeyDown}
          @select=${this.#handleSelect}
        />
        ${this.suffixText ? html`<span slot="suffix-text">${this.suffixText}</span>` : nothing}
        ${this.clearable && hasEntry && !this.disabled && !this.readonly
          ? html`<m3e-icon-button slot="suffix" aria-label="${this.clearLabel}" @click=${this.clear}>
              <slot name="clear-icon">
                <svg class="action-icon" viewBox="0 -960 960 960" fill="currentColor">
                  <path
                    d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z"
                  />
                </svg>
              </slot>
            </m3e-icon-button>`
          : nothing}
        <span class="stepper" slot="suffix">
          <m3e-icon-button
            aria-label="${this.decrementLabel}"
            ?disabled=${this.disabled ||
            this.readonly ||
            (this.value !== null && this.min !== null && Number.isFinite(this.min) && this.value <= this.min)}
            @click=${this.#handleDecrement}
          >
            <slot name="decrement-icon">
              <svg class="action-icon" viewBox="0 -960 960 960" fill="currentColor">
                <path d="M200-440v-80h560v80H200Z" />
              </svg>
            </slot>
          </m3e-icon-button>
          <m3e-icon-button
            aria-label="${this.incrementLabel}"
            ?disabled=${this.disabled ||
            this.readonly ||
            (this.value !== null && this.max !== null && Number.isFinite(this.max) && this.value >= this.max)}
            @click=${this.#handleIncrement}
          >
            <slot name="increment-icon">
              <svg class="action-icon" viewBox="0 -960 960 960" fill="currentColor">
                <path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
              </svg>
            </slot>
          </m3e-icon-button>
        </span>
        <slot name="suffix" slot="suffix"></slot>
        ${this.hintText ? html`<span slot="hint">${this.hintText}</span>` : nothing}
        ${this.errorText ? html`<span slot="error">${this.errorText}</span>` : nothing}
      </m3e-form-field>
      <m3e-autofill for="input" @autofill=${this.#handleAutofill}></m3e-autofill>
    </div>`;
  }

  /** @private */
  #readInput(): void {
    if (!this._input) return;

    const oldValue = this.value;
    const value = this._input.valueAsNumber;
    this._value = Number.isNaN(value) ? null : value;
    this.requestUpdate("value", oldValue);

    if (Object.is(oldValue, this.value)) this.requestUpdate();
    this.#syncValidity();
  }

  /** @private */
  #handleAutofill(e: Event): void {
    e.stopPropagation();
    this.#readInput();
  }

  /** @private */
  #handleBeforeInput(e: InputEvent): void {
    e.stopPropagation();
    if (
      !this.dispatchEvent(
        new InputEvent("beforeinput", {
          bubbles: true,
          composed: true,
          cancelable: e.cancelable,
          data: e.data,
          dataTransfer: e.dataTransfer,
          detail: e.detail,
          inputType: e.inputType,
          isComposing: e.isComposing,
        }),
      )
    ) {
      e.preventDefault();
    }
  }

  /** @private */
  #handleInput(e: InputEvent): void {
    e.stopPropagation();
    this.#readInput();
    this.dispatchEvent(
      new InputEvent("input", {
        bubbles: true,
        composed: true,
        data: e.data,
        dataTransfer: e.dataTransfer,
        detail: e.detail,
        inputType: e.inputType,
        isComposing: e.isComposing,
      }),
    );
  }

  /** @private */
  #handleChange(e: Event): void {
    e.stopPropagation();
    this.#readInput();
    this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  }

  /** @private */
  #handleInvalid(e: Event): void {
    e.stopPropagation();
    this.#syncValidity();
    this.dispatchEvent(new Event("invalid", { cancelable: true }));
  }

  /** @private */
  #handleSelect(e: Event): void {
    e.stopPropagation();
    this.dispatchEvent(new Event("select", { bubbles: true, composed: true }));
  }

  /** @private */
  #handleKeyDown(e: KeyboardEvent): void {
    handleImplicitSubmission(e, this);
  }

  /** @private */
  readonly #handleDecrement = () => this.#step(-1);

  /** @private */
  readonly #handleIncrement = () => this.#step(1);

  /** @private */
  #step(direction: -1 | 1): void {
    if (this.disabled || this.readonly) return;

    const input = this.#nativeInput;
    const current = input.valueAsNumber;
    if (
      !Number.isNaN(current) &&
      ((direction === -1 && this.min !== null && Number.isFinite(this.min) && current <= this.min) ||
        (direction === 1 && this.max !== null && Number.isFinite(this.max) && current >= this.max))
    ) {
      return;
    }

    const candidate = input.cloneNode(false) as HTMLInputElement;
    candidate.value = input.value;
    if (this.step === "any") {
      candidate.step = "1";
      if (!Number.isNaN(current)) {
        // Use the current value as the step base without snapping arbitrary decimals.
        candidate.removeAttribute("min");
        candidate.removeAttribute("max");
        candidate.setAttribute("value", input.value);
      } else {
        candidate.removeAttribute("value");
      }
    }

    if (direction === 1) candidate.stepUp();
    else candidate.stepDown();

    let value = candidate.valueAsNumber;
    if (this.step === "any" && !Number.isNaN(value)) {
      if (this.min !== null && Number.isFinite(this.min)) value = Math.max(value, this.min);
      if (this.max !== null && Number.isFinite(this.max)) value = Math.min(value, this.max);
      candidate.valueAsNumber = value;
    }
    if (candidate.value === input.value && !input.validity.badInput) return;

    const beforeInput = new InputEvent("beforeinput", {
      bubbles: true,
      composed: true,
      cancelable: true,
      inputType: "insertText",
      data: candidate.value,
    });
    if (!input.dispatchEvent(beforeInput)) return;

    input.value = candidate.value;
    input.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true }));
    input.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  }

  /** @private */
  #syncPendingValidity(): void {
    if (this.isUpdatePending) this.performUpdate();
    this.#syncValidity();
  }

  /** @private */
  #syncValidity(): void {
    const nativeInput = this._input;
    if (!nativeInput && !this.isConnected) return;

    const input = nativeInput ?? this.ownerDocument.createElement("input");
    if (!nativeInput) input.type = "number";

    const defaultValue = this.#defaultInputValue ?? null;
    if (input.getAttribute("value") !== defaultValue) {
      if (defaultValue === null) input.removeAttribute("value");
      else input.setAttribute("value", defaultValue);
    }
    if (!nativeInput) input.value = this.value === null ? "" : String(this.value);

    const min = this.min === null ? "" : String(this.min);
    const max = this.max === null ? "" : String(this.max);
    if (input.min !== min) input.min = min;
    if (input.max !== max) input.max = max;
    if (input.step !== String(this.step)) input.step = String(this.step);
    if (input.required !== this.required) input.required = this.required;
    if (input.readOnly !== this.readonly) input.readOnly = this.readonly;
    if (input.disabled !== this.disabled) input.disabled = this.disabled;

    const willValidate = input.willValidate;
    this[internals].setValidity(
      willValidate ? input.validity : {},
      willValidate ? input.validationMessage : "",
      nativeInput ?? undefined,
    );
  }
}

interface M3eNumberFieldElementEventMap extends HTMLElementEventMap {
  input: InputEvent;
  clear: Event;
}

export interface M3eNumberFieldElement {
  addEventListener<K extends keyof M3eNumberFieldElementEventMap>(
    type: K,
    listener: (this: M3eNumberFieldElement, ev: M3eNumberFieldElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener<K extends keyof M3eNumberFieldElementEventMap>(
    type: K,
    listener: (this: M3eNumberFieldElement, ev: M3eNumberFieldElementEventMap[K]) => void,
    options?: boolean | EventListenerOptions,
  ): void;
  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ): void;
}

declare global {
  interface HTMLElementTagNameMap {
    "m3e-number-field": M3eNumberFieldElement;
  }
}
