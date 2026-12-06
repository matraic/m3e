/* eslint-disable @typescript-eslint/no-unsafe-declaration-merging */
import { css, CSSResultGroup, html, LitElement, nothing, PropertyValues } from "lit";
import { property, query, state } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";

import {
  AttachInternals,
  customElement,
  Disabled,
  FormAssociated,
  formValue,
  internals,
  isDisabledInteractiveMixin,
  isDisabledMixin,
  isFormSubmitterMixin,
} from "@m3e/web/core";

import { FormFieldVariant, HideSubscriptType, FloatLabelType } from "@m3e/web/form-field";

import "@m3e/web/form-field";
import "@m3e/web/icon-button";

import { isTextFieldType, TextFieldType } from "./TextFieldType";

/**
 * A ready-made text field with integrated labeling, validation, and supporting text.
 *
 * @description
 * The `m3e-text-field` component combines a native text input with `m3e-form-field` styling,
 * floating labels, hints, and validation messages. It supports text, email, password, search,
 * telephone, and URL input types and participates in form submission and constraint validation.
 *
 * Use prefix and suffix slots for additional content, or enable the built-in clear button.
 * The internal form field's CSS custom properties can be set on the text field.
 *
 * @example
 * Set a label and name to use a text field in a form.
 *
 * ```html
 * <form>
 *   <m3e-text-field label="Name" name="name" autocomplete="name"></m3e-text-field>
 *   <button type="submit">Submit</button>
 * </form>
 * ```
 *
 * @example
 * Set `variant` to `outlined` (the default) or `filled`, and use `float-label` to keep the label floated.
 *
 * ```html
 * <m3e-text-field label="Email" type="email" variant="filled" float-label="always"></m3e-text-field>
 * ```
 *
 * @example
 * Set `placeholder` and `hint-text` to provide guidance. Use `hide-subscript="never"` to keep the hint visible.
 *
 * ```html
 * <m3e-text-field label="Username" placeholder="Choose a username" hint-text="Use at least 3 characters"
 *   minlength="3" hide-subscript="never"></m3e-text-field>
 * ```
 *
 * @example
 * Use `required` and `error-text` to display a custom message when the field is invalid.
 *
 * ```html
 * <m3e-text-field label="Email" name="email" type="email" required
 *   error-text="Enter a valid email address"></m3e-text-field>
 * ```
 *
 * @example
 * Use `error` with `error-text` to apply a custom validity error manually.
 *
 * ```html
 * <m3e-text-field label="Username" value="taken" error error-text="This username is unavailable"></m3e-text-field>
 * ```
 *
 * @example
 * Set `maxlength` to limit entry and display a character counter in the hint area. Use `hide-counter` to hide it.
 *
 * ```html
 * <m3e-text-field label="Display name" maxlength="30" hint-text="Shown on your profile" hide-counter></m3e-text-field>
 * ```
 *
 * @example
 * Use `prefix-text` and `suffix-text` for text and the `prefix` and `suffix` slots for other content.
 *
 * ```html
 * <m3e-text-field label="Website" prefix-text="https://" suffix-text=".com">
 *   <m3e-icon slot="prefix" name="language" aria-hidden="true"></m3e-icon>
 * </m3e-text-field>
 * ```
 *
 * @example
 * Use `password-toggle` to let users show or hide a password.
 *
 * ```html
 * <m3e-text-field label="Password" type="password" password-toggle>
 *   <m3e-icon slot="show-password-icon" name="visibility"></m3e-icon>
 *   <m3e-icon slot="hide-password-icon" name="visibility_off"></m3e-icon>
 * </m3e-text-field>
 * ```
 *
 * @example
 * Use `clearable` to provide a clear button. Override its icon with the `clear-icon` slot.
 *
 * ```html
 * <m3e-text-field label="Name" name="name" clearable clear-label="Clear name">
 *   <m3e-icon slot="clear-icon" name="close"></m3e-icon>
 * </m3e-text-field>
 * ```
 *
 * @example
 * Configure the virtual keyboard and spellchecking for the input.
 *
 * ```html
 * <m3e-text-field label="Code" inputmode="numeric" enterkeyhint="done" spellcheck="false"></m3e-text-field>
 * ```
 *
 * @example
 * Select part of the text and replace it programmatically.
 *
 * ```html
 * <m3e-text-field id="name" label="Name" value="Ada Lovelace"></m3e-text-field>
 * ```
 *
 * ```js
 * const field = document.querySelector("#name");
 * field.setSelectionRange(0, 3);
 * field.setRangeText("Augusta");
 * ```
 *
 * @example
 * Use `readonly` to prevent editing while retaining focus, or `disabled` to disable the field.
 *
 * ```html
 * <m3e-text-field label="Account" value="Example" readonly></m3e-text-field>
 * <m3e-text-field label="Unavailable" value="Example" disabled></m3e-text-field>
 * ```
 *
 * @example
 * Set `--md-sys-density-scale` to adjust the field's density.
 *
 * ```html
 * <m3e-text-field class="density-3" label="Name"></m3e-text-field>
 * ```
 *
 * ```css
 * .density-3 {
 *   --md-sys-density-scale: -3;
 * }
 * ```
 *
 * @tag m3e-text-field
 *
 * @slot prefix - Renders content before the input.
 * @slot suffix - Renders content after the input.
 * @slot clear-icon - Overrides the default clear icon.
 * @slot show-password-icon - Overrides the icon used to show the password.
 * @slot hide-password-icon - Overrides the icon used to hide the password.
 *
 * @attr autocomplete - The native autocomplete hint forwarded to the input.
 * @attr clearable - Whether the field presents a button to clear its value.
 * @attr clear-label - The accessible label of the clear button.
 * @attr disabled - Whether the field is disabled.
 * @attr enterkeyhint - The virtual keyboard enter key hint forwarded to the input.
 * @attr error - Whether to apply `error-text` as a custom validity error.
 * @attr error-text - The message displayed when the input is invalid.
 * @attr float-label - Whether the label floats always or only when needed.
 * @attr hide-counter - Whether the character counter is hidden.
 * @attr hide-required-marker - Whether the required marker is hidden.
 * @attr hide-subscript - Whether hint and error content is hidden.
 * @attr hint-text - The hint displayed when the input is valid.
 * @attr inputmode - The virtual keyboard hint forwarded to the input.
 * @attr label - The label of the field.
 * @attr maxlength - The maximum input length; also displays a character counter unless hidden.
 * @attr minlength - The minimum input length.
 * @attr name - The name used when submitting the associated form.
 * @attr pattern - The regular expression used to validate the input value.
 * @attr password-toggle - Whether a password field provides a visibility button.
 * @attr show-password-label - The accessible label for showing the password.
 * @attr hide-password-label - The accessible label for hiding the password.
 * @attr placeholder - The text displayed when the input is empty.
 * @attr prefix-text - Text displayed before the input.
 * @attr readonly - Whether the input is read-only.
 * @attr required - Whether a value is required.
 * @attr spellcheck - The spellchecking setting forwarded to the input.
 * @attr suffix-text - Text displayed after the input.
 * @attr type - The native text input type.
 * @attr value - The value of the field.
 * @attr variant - The appearance variant of the field.
 *
 * @property inputMode - The native virtual keyboard hint.
 * @property enterKeyHint - The native virtual keyboard enter key hint.
 * @property spellcheck - Whether spellchecking is enabled.
 *
 * @fires beforeinput - Dispatched before a user edit; canceling it prevents the edit when cancelable.
 * @fires input - Dispatched when the user edits the value or the field is cleared.
 * @fires change - Dispatched when the input commits a value change.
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
 * @cssprop --m3e-form-field-icon-size - Size of prefix, suffix, and clear icons.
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
@customElement("m3e-text-field")
export class M3eTextFieldElement extends FormAssociated(Disabled(AttachInternals(LitElement))) {
  // Preserve HTMLElement's native reflected properties and enumerated spellcheck semantics.
  static override properties = {
    inputMode: { attribute: false, noAccessor: true },
    enterKeyHint: { attribute: false, noAccessor: true },
    spellcheck: { attribute: false, noAccessor: true },
  };

  /** @inheritdoc */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "inputmode", "enterkeyhint", "spellcheck"];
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
    .subscript {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .hint {
      flex: 1 1 auto;
      min-width: 0;
    }
    .counter {
      flex: 0 0 auto;
      white-space: nowrap;
    }
    .action-icon,
    ::slotted([slot="clear-icon"]),
    ::slotted([slot="show-password-icon"]),
    ::slotted([slot="hide-password-icon"]) {
      width: 1em;
      font-size: var(--m3e-form-field-icon-size, 24px);
    }
    slot[name="clear-icon"],
    slot[name="show-password-icon"],
    slot[name="hide-password-icon"] {
      --m3e-icon-size: var(--m3e-form-field-icon-size, 24px);
    }
    :host([clearable]) input[type="search"]::-webkit-search-cancel-button {
      display: none;
    }
  `;

  @query("input", true) private _input?: HTMLInputElement;
  @state() private _passwordVisible = false;

  /**
   * The label of the field.
   * @default ""
   */
  @property({ reflect: false, useDefault: true }) label: string = "";

  /**
   * Text that appears in the field's control when it has no value set.
   * @default ""
   */
  @property({ reflect: false, useDefault: true }) placeholder: string = "";

  /**
   * The appearance variant of the field.
   * @default "outlined"
   */
  @property({ reflect: true, useDefault: true }) variant: FormFieldVariant = "outlined";

  /**
   * Whether the required marker should be hidden.
   * @default false
   */
  @property({ attribute: "hide-required-marker", type: Boolean, reflect: true }) hideRequiredMarker = false;

  /**
   * Whether the character counter is hidden.
   * @default false
   */
  @property({ attribute: "hide-counter", type: Boolean, reflect: true }) hideCounter = false;

  /**
   * Whether subscript content is hidden.
   * @default "auto"
   */
  @property({ attribute: "hide-subscript", reflect: true, useDefault: true }) hideSubscript: HideSubscriptType = "auto";

  /**
   * Specifies whether the label should float always or only when necessary.
   * @default "auto"
   */
  @property({ attribute: "float-label", reflect: true, useDefault: true }) floatLabel: FloatLabelType = "auto";

  /**
   * Manually forces the field into an error state.
   * @default false
   */
  @property({ type: Boolean, reflect: false, useDefault: true }) error = false;

  /**
   * Error text in the field's subscript when the input is invalid.
   * @default ""
   */
  @property({ attribute: "error-text", reflect: false, useDefault: true }) errorText: string = "";

  /**
   * Hint text in the field's subscript when the input is valid.
   * @default ""
   */
  @property({ attribute: "hint-text", reflect: false, useDefault: true }) hintText: string = "";

  /**
   * Text rendered before the input.
   * @default ""
   */
  @property({ attribute: "prefix-text", reflect: false, useDefault: true }) prefixText: string = "";

  /**
   * Text rendered after the input.
   * @default ""
   */
  @property({ attribute: "suffix-text", reflect: false, useDefault: true }) suffixText: string = "";

  /**
   * The value of the field.
   * @default ""
   */
  @property({ reflect: false, useDefault: true }) value: string = "";

  /**
   * The type of the field.
   * @default "text"
   */
  @property({ reflect: false, useDefault: true }) type: TextFieldType = "text";

  /**
   * Whether a value is required.
   * @default false
   */
  @property({ type: Boolean, reflect: false, useDefault: true }) required: boolean = false;

  /**
   * Whether the input is read-only.
   * @default false
   */
  @property({ type: Boolean, reflect: false, useDefault: true }) readonly: boolean = false;

  /**
   * The maximum input length. A nonnegative value also displays a character counter unless hidden.
   * @default -1
   */
  @property({ attribute: "maxlength", type: Number, reflect: false, useDefault: true }) maxLength: number = -1;

  /**
   * The minimum input length. A negative value leaves the minimum unset.
   * @default -1
   */
  @property({ attribute: "minlength", type: Number, reflect: false, useDefault: true }) minLength: number = -1;

  /**
   * The regular expression used to validate the input value.
   * @default ""
   */
  @property({ reflect: false, useDefault: true }) pattern: string = "";

  /**
   * The native autocomplete hint forwarded to the input. An empty value leaves the attribute unset.
   * @default ""
   */
  @property({ reflect: false, useDefault: true }) autocomplete: string = "";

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
   * Whether a password field provides a visibility button.
   * @default false
   */
  @property({ attribute: "password-toggle", type: Boolean, reflect: true }) passwordToggle = false;

  /**
   * The accessible label for showing the password.
   * @default "Show password"
   */
  @property({ attribute: "show-password-label" }) showPasswordLabel = "Show password";

  /**
   * The accessible label for hiding the password.
   * @default "Hide password"
   */
  @property({ attribute: "hide-password-label" }) hidePasswordLabel = "Hide password";

  /** The start offset of the selection, or `null` for an unsupported input type. */
  get selectionStart(): number | null {
    return this.#selectionInput.selectionStart;
  }
  set selectionStart(value: number | null) {
    this.#selectionInput.selectionStart = value;
  }

  /** The end offset of the selection, or `null` for an unsupported input type. */
  get selectionEnd(): number | null {
    return this.#selectionInput.selectionEnd;
  }
  set selectionEnd(value: number | null) {
    this.#selectionInput.selectionEnd = value;
  }

  /** The direction of the selection, or `null` for an unsupported input type. */
  get selectionDirection(): "forward" | "backward" | "none" | null {
    return this.#selectionInput.selectionDirection;
  }
  set selectionDirection(value: "forward" | "backward" | "none" | null) {
    this.#selectionInput.selectionDirection = value;
  }

  /** Whether the element is a submittable element that is a candidate for constraint validation. */
  get willValidate(): boolean {
    return this[internals].willValidate;
  }

  /** The validity state of the element. */
  get validity(): ValidityState {
    return this[internals].validity;
  }

  /** The error message that would be displayed if the user submits the form, or an empty string if no error message. */
  get validationMessage(): string {
    return this[internals].validationMessage;
  }

  /** @inheritdoc */
  override get [formValue](): string | File | FormData | null {
    return this.value;
  }

  /** @private */
  get #selectionInput(): HTMLInputElement {
    // Selection APIs need the current value and input type, including before the first render.
    if (this.isUpdatePending) this.performUpdate();
    if (!this._input) throw new Error("The text field input is unavailable.");
    return this._input;
  }

  /**
   * Clears the value and focuses the input if the field is editable and not empty, regardless of `clearable`.
   * Dispatches `input` followed by `clear`.
   */
  clear(): void {
    if (!this._input || this.disabled || this.readonly || !this.value) return;

    this._input.focus();
    this._input.value = "";
    this._input.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true }));
    this.dispatchEvent(new Event("clear", { bubbles: true, composed: true }));
  }

  /** @inheritdoc */
  override focus(options?: FocusOptions): void {
    this._input?.focus(options);
  }

  /** @inheritdoc */
  override blur(): void {
    this._input?.blur();
  }

  /** @inheritdoc */
  override click(): void {
    this._input?.click();
  }

  /** Selects all text in the input. */
  select(): void {
    this.#selectionInput.select();
  }

  /**
   * Sets the input's selection range. Unsupported input types throw an `InvalidStateError`.
   * @param {number | null} start The start offset.
   * @param {number | null} end The end offset.
   * @param {"forward" | "backward" | "none"} direction The selection direction.
   */
  setSelectionRange(start: number | null, end: number | null, direction?: "forward" | "backward" | "none"): void {
    this.#selectionInput.setSelectionRange(start, end, direction);
  }

  /**
   * Replaces the selected text or a specified range. Unsupported input types throw an `InvalidStateError`.
   * @param args The replacement text, optionally followed by the start, end, and selection mode.
   */
  setRangeText(
    ...args: [replacement: string] | [replacement: string, start: number, end: number, selectionMode?: SelectionMode]
  ): void {
    const input = this.#selectionInput;
    if (args.length === 1) {
      input.setRangeText(args[0]);
    } else if (args.length >= 3) {
      input.setRangeText(args[0], args[1], args[2], args[3]);
    } else {
      throw new TypeError("setRangeText requires either one argument or at least three arguments.");
    }
    this.value = input.value;
    this.#syncValidity();
  }

  /**
   * Returns `true` if the element has no validity problems; otherwise,
   * returns `false`, fires an invalid event.
   * @returns {boolean} Whether the element is valid.
   */
  checkValidity(): boolean {
    this.#syncValidity();
    return this[internals].checkValidity();
  }

  /**
   * Returns `true` if the element has no validity problems; otherwise, returns `false`, fires
   * an invalid event, and (if the event isn't canceled) reports the problem to the user.
   * @returns {boolean} Whether the element is valid.
   */
  reportValidity(): boolean {
    this.#syncValidity();
    return this[internals].reportValidity();
  }

  /**
   * Sets a custom validity message on the input after it has rendered. Pass an empty string to clear the message.
   * @param {string} error The message to use for validity errors.
   */
  setCustomValidity(error: string) {
    if (this._input) {
      this._input.setCustomValidity(error);
      this.#syncValidity();
    }
  }

  /** @inheritdoc */
  override connectedCallback(): void {
    super.connectedCallback();

    if (!isTextFieldType(this.type)) {
      this.type = "text";
    }
  }

  /** @inheritdoc */
  override attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    super.attributeChangedCallback(name, oldValue, newValue);
    if (oldValue !== newValue && (name === "inputmode" || name === "enterkeyhint" || name === "spellcheck")) {
      this.requestUpdate();
    }
  }

  /** @inheritdoc */
  protected override willUpdate(_changedProperties: PropertyValues<this>): void {
    super.willUpdate(_changedProperties);

    if (_changedProperties.has("type")) {
      if (!isTextFieldType(this.type)) {
        this.type = "text";
      }
    }
    if (this.type !== "password" || !this.passwordToggle || this.disabled) {
      this._passwordVisible = false;
    }
  }

  /** @inheritdoc */
  protected override updated(_changedProperties: PropertyValues<this>): void {
    super.updated(_changedProperties);
    this.#syncValidity();
  }

  /** @inheritdoc */
  protected override render(): unknown {
    return html`<div class="base">
      <m3e-form-field
        class="field"
        variant="${this.variant}"
        float-label="${this.floatLabel}"
        ?hide-required-marker="${this.hideRequiredMarker}"
        hide-subscript="${this.hideSubscript}"
        ?error="${this.error}"
      >
        ${this.#renderLabel()}
        <slot name="prefix" slot="prefix"></slot>
        ${this.#renderPrefixText()}
        <input
          id="input"
          type="${this.type === "password" && this._passwordVisible ? "text" : this.type}"
          inputmode="${ifDefined(this.getAttribute("inputmode") ?? undefined)}"
          enterkeyhint="${ifDefined(this.getAttribute("enterkeyhint") ?? undefined)}"
          spellcheck="${ifDefined(this.getAttribute("spellcheck") ?? undefined)}"
          autocomplete="${ifDefined(this.autocomplete || undefined)}"
          placeholder="${ifDefined(this.placeholder || undefined)}"
          pattern="${ifDefined(this.pattern || undefined)}"
          ?required="${this.required}"
          ?readonly="${this.readonly}"
          ?disabled="${this.disabled}"
          minlength="${ifDefined(this.minLength > -1 ? this.minLength : undefined)}"
          maxlength="${ifDefined(this.maxLength > -1 ? this.maxLength : undefined)}"
          .value="${live(this.value)}"
          @beforeinput=${this.#handleBeforeInput}
          @input=${this.#handleInput}
          @change=${this.#handleChange}
          @invalid=${this.#handleInvalid}
          @keydown=${this.#handleKeyDown}
          @select=${this.#handleSelect}
        />
        ${this.#renderSuffixText()} ${this.#renderClearButton()} ${this.#renderPasswordToggle()}
        <slot name="suffix" slot="suffix"></slot>
        ${this.#renderSubscript()} ${this.#renderError()}
      </m3e-form-field>
      <m3e-autofill for="input" @autofill=${this.#handleAutofill}></m3e-autofill>
    </div>`;
  }

  /** @private */
  #renderLabel(): unknown {
    return this.label ? html`<label slot="label" for="input">${this.label}</label>` : nothing;
  }

  /** @private */
  #renderPrefixText(): unknown {
    return this.prefixText ? html`<span slot="prefix-text">${this.prefixText}</span>` : nothing;
  }

  /** @private */
  #renderSuffixText(): unknown {
    return this.suffixText ? html`<span slot="suffix-text">${this.suffixText}</span>` : nothing;
  }

  /** @private */
  #renderClearButton(): unknown {
    if (!this.clearable || !this.value || this.disabled || this.readonly) return nothing;
    return html`<m3e-icon-button slot="suffix" aria-label="${this.clearLabel}" @click=${this.clear}>
      <slot name="clear-icon">
        <svg class="action-icon" viewBox="0 -960 960 960" fill="currentColor">
          <path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
        </svg>
      </slot>
    </m3e-icon-button>`;
  }

  /** @private */
  #renderPasswordToggle(): unknown {
    if (this.type !== "password" || !this.passwordToggle || this.disabled) return nothing;
    return html`<m3e-icon-button
      slot="suffix"
      aria-label="${this._passwordVisible ? this.hidePasswordLabel : this.showPasswordLabel}"
      @click=${this.#togglePassword}
    >
      ${this.#renderPasswordIcon()}
    </m3e-icon-button>`;
  }

  /** @private */
  #renderPasswordIcon(): unknown {
    return this._passwordVisible
      ? html`<slot name="hide-password-icon">
          <svg class="action-icon" viewBox="0 0 24 24" fill="currentColor">
            <path
              d="M16.1,13.3l-1.45-1.45q0.22-1.18-0.67-2.2q-0.9-1.02-2.33-0.8L10.2,7.4q0.42-0.2 0.86-0.3T12,7q1.88,0 3.19,1.31T16.5,11.5q0,0.5-0.1,0.94T16.1,13.3Zm3.2,3.15l-1.45-1.4q0.95-0.72 1.69-1.59T20.8,11.5q-1.25-2.53-3.59-4.01T12,6q-0.72,0-1.42,0.1T9.2,6.4L7.65,4.85q1.03-0.43 2.1-0.64T12,4q3.78,0 6.73,2.09T23,11.5q-0.57,1.47-1.51,2.74T19.3,16.45Zm0.5,6.15l-4.2-4.15q-0.88,0.28-1.76,0.41T12,19q-3.78,0-6.73-2.09T1,11.5q0.53-1.33 1.33-2.46T4.15,7L1.4,4.2L2.8,2.8L21.2,21.2l-1.4,1.4ZM5.55,8.4Q4.83,9.05 4.23,9.82T3.2,11.5q1.25,2.52 3.59,4.01T12,17q0.5,0 0.98-0.06t0.97-0.14l-0.9-0.95q-0.28,0.07-0.53,0.11T12,16q-1.88,0-3.19-1.31T7.5,11.5q0-0.28 0.04-0.53t0.11-0.53L5.55,8.4Zm7.98,2.33ZM9.75,12.6Z"
            />
          </svg>
        </slot>`
      : html`<slot name="show-password-icon">
          <svg class="action-icon" viewBox="0 0 24 24" fill="currentColor">
            <path
              d="M15.19,14.69q1.31-1.31 1.31-3.19T15.19,8.31T12,7T8.81,8.31T7.5,11.5t1.31,3.19T12,16t3.19-1.31Zm-5.1-1.28Q9.3,12.63 9.3,11.5t0.79-1.91T12,8.8t1.91,0.79q0.79,0.79 0.79,1.91t-0.79,1.91T12,14.2t-1.91-0.79ZM5.35,16.96Q2.35,14.93 1,11.5Q2.35,8.07 5.35,6.04T12,4t6.65,2.04T23,11.5q-1.35,3.42-4.35,5.46T12,19T5.35,16.96ZM12,11.5Zm5.19,4.01q2.36-1.49 3.61-4.01q-1.25-2.53-3.61-4.01T12,6Q9.18,6 6.81,7.49T3.2,11.5q1.25,2.52 3.61,4.01T12,17t5.19-1.49Z"
            />
          </svg>
        </slot>`;
  }

  /** @private */
  #renderSubscript(): unknown {
    if (!this.hintText && !(this.maxLength > -1 && !this.hideCounter)) return nothing;
    return html`<div class="subscript" slot="hint">
      <span class="hint">${this.hintText}</span>
      ${this.#renderCounter()}
    </div>`;
  }

  /** @private */
  #renderCounter(): unknown {
    return this.maxLength > -1 && !this.hideCounter
      ? html`<span class="counter">${this.value.length} / ${this.maxLength}</span>`
      : nothing;
  }

  /** @private */
  #renderError(): unknown {
    return this.errorText ? html`<span slot="error">${this.errorText}</span>` : nothing;
  }

  /** @private */
  #togglePassword(): void {
    if (!this._input) return;
    const start = this._input.selectionStart;
    const end = this._input.selectionEnd;
    const direction = this._input.selectionDirection ?? undefined;
    this._passwordVisible = !this._passwordVisible;
    this._input.type = this._passwordVisible ? "text" : "password";
    if (start !== null && end !== null) this._input.setSelectionRange(start, end, direction);
  }

  /** @private */
  #handleAutofill(e: Event): void {
    e.stopPropagation();
    if (this._input) {
      this.value = this._input.value;
      this.#syncValidity();
    }
  }

  /** @private */
  #handleBeforeInput(e: InputEvent): void {
    e.stopPropagation();
    if (
      !this.dispatchEvent(
        new InputEvent("beforeinput", {
          bubbles: true,
          composed: true,
          cancelable: true,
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

    this.value = (e.target as HTMLInputElement).value;
    this.#syncValidity();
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

    this.value = (e.target as HTMLInputElement).value;
    this.#syncValidity();
    this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  }

  /** @private */
  #handleInvalid(e: Event): void {
    e.stopPropagation();
    this.#syncValidity();
    this.dispatchEvent(new Event("invalid", { cancelable: true }));
  }

  /** @private */
  #handleKeyDown(e: KeyboardEvent): void {
    if (!e.isTrusted || e.key !== "Enter" || e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;

    setTimeout(() => {
      if (e.defaultPrevented || this.disabled) return;

      const form = this.form;
      if (!form || !form.isConnected) return;

      const controls = Array.from(form.elements);
      const root = form.getRootNode();
      if (!(root instanceof Document || root instanceof ShadowRoot)) return;
      const images = Array.from(root.querySelectorAll<HTMLInputElement>('input[type="image"]')).filter(
        (input) => input.form === form,
      );
      const submitters = [...controls, ...images].filter(
        (control): control is HTMLElement =>
          (control instanceof HTMLButtonElement && control.type === "submit") ||
          (control instanceof HTMLInputElement && (control.type === "submit" || control.type === "image")) ||
          (isFormSubmitterMixin(control) && control.type === "submit"),
      );
      submitters.sort((a, b) => {
        if (a === b) return 0;
        return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      });

      const submitter = submitters[0];
      if (submitter) {
        if (
          submitter.matches(":disabled") ||
          (isDisabledMixin(submitter) && submitter.disabled) ||
          (isDisabledInteractiveMixin(submitter) && submitter.disabledInteractive)
        ) {
          return;
        }
        submitter.click();
        return;
      }

      const blockingTypes = [
        "text",
        "search",
        "tel",
        "url",
        "email",
        "password",
        "date",
        "month",
        "week",
        "time",
        "datetime-local",
        "number",
      ];
      const blockingFields = controls.filter(
        (control) =>
          control instanceof M3eTextFieldElement ||
          (control instanceof HTMLInputElement && blockingTypes.includes(control.type)),
      );
      if (blockingFields.length <= 1) form.requestSubmit();
    });
  }

  /** @private */
  #handleSelect(e: Event): void {
    e.stopPropagation();
    this.dispatchEvent(new Event("select", { bubbles: true, composed: true }));
  }

  /** @private */
  #syncValidity() {
    if (this._input) {
      const willValidate = this._input.willValidate;
      this[internals].setValidity(
        willValidate ? this._input.validity : {},
        willValidate ? this._input.validationMessage : "",
        this._input,
      );
    }
  }
}

interface M3eTextFieldElementEventMap extends HTMLElementEventMap {
  input: InputEvent;
  clear: Event;
}

export interface M3eTextFieldElement {
  addEventListener<K extends keyof M3eTextFieldElementEventMap>(
    type: K,
    listener: (this: M3eTextFieldElement, ev: M3eTextFieldElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;

  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;

  removeEventListener<K extends keyof M3eTextFieldElementEventMap>(
    type: K,
    listener: (this: M3eTextFieldElement, ev: M3eTextFieldElementEventMap[K]) => void,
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
    "m3e-text-field": M3eTextFieldElement;
  }
}
