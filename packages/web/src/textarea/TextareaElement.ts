/* eslint-disable @typescript-eslint/no-unsafe-declaration-merging */
import { css, CSSResultGroup, html, LitElement, nothing, PropertyValues } from "lit";
import { property, query } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";

import { AttachInternals, customElement, Disabled, FormAssociated, formValue, internals } from "@m3e/web/core";
import { LocaleController, TranslationController } from "@m3e/web/core/i18n";
import { FormFieldLightDomStyle, FormFieldPresentation } from "@m3e/web/form-field";
import type { M3eTextareaAutosizeElement } from "@m3e/web/textarea-autosize";

import "@m3e/web/form-field";
import "@m3e/web/icon-button";
import "@m3e/web/textarea-autosize";

import { defaultTextareaMessages } from "./TextareaMessages";

/**
 * A multiline text field with integrated form-field presentation and optional autosizing.
 *
 * @description
 * The `m3e-textarea` component combines a native textarea with `m3e-form-field`,
 * participates in form submission and constraint validation, and can automatically
 * resize to fit its content.
 *
 * @example
 * Use `m3e-textarea` for multiline text input.
 *
 * ```html
 * <m3e-textarea label="Message" name="message" value="Hello, world!"></m3e-textarea>
 * ```
 *
 * @example
 * Set `variant` to `outlined` or `filled`.
 *
 * ```html
 * <m3e-textarea label="Outlined" placeholder="Enter a note"></m3e-textarea>
 * <!-- Additional variants omitted for brevity -->
 * ```
 *
 * @example
 * Fields use the expressive appearance by default. Set `appearance="baseline"` to use the baseline treatment.
 *
 * ```html
 * <m3e-textarea label="Notes" appearance="baseline"></m3e-textarea>
 * ```
 *
 * @example
 * Use `rows` to set the initial height.
 *
 * ```html
 * <m3e-textarea label="Notes" rows="3" placeholder="Enter a note"></m3e-textarea>
 * ```
 *
 * @example
 * Use `autosize` to fit the content and constrain the height with `min-rows` and `max-rows`.
 *
 * ```html
 * <m3e-textarea label="Description" autosize min-rows="2" max-rows="5"
 *   placeholder="Type several lines"></m3e-textarea>
 * ```
 *
 * @example
 * Use `float-label` and `hint-text` to configure the label and supporting text.
 *
 * ```html
 * <m3e-textarea label="Notes" placeholder="Enter a note" float-label="always"
 *   hint-text="Add any useful details" hide-subscript="never"></m3e-textarea>
 * ```
 *
 * @example
 * Use `hide-label` to visually hide a label while keeping it accessible.
 *
 * ```html
 * <m3e-textarea label="Notes" placeholder="Enter a note" hide-label></m3e-textarea>
 * ```
 *
 * @example
 * Use `required` and `error-text` to display a validation message.
 *
 * ```html
 * <m3e-textarea label="Message" required hint-text="Enter a message"
 *   error-text="A message is required"></m3e-textarea>
 * <m3e-textarea label="Required without marker" required hide-required-marker></m3e-textarea>
 * ```
 *
 * @example
 * Use `error` with `error-text` to apply a custom validity error.
 *
 * ```html
 * <m3e-textarea label="Message" value="Example" error
 *   error-text="This message cannot be used"></m3e-textarea>
 * ```
 *
 * @example
 * Set `maxlength` to limit entry and display a counter. Use `hide-counter` to hide it.
 *
 * ```html
 * <m3e-textarea label="Message" maxlength="200"
 *   hint-text="Up to 200 characters" hide-subscript="never"></m3e-textarea>
 * <m3e-textarea label="Note" maxlength="200" hide-counter
 *   hint-text="Counter hidden" hide-subscript="never"></m3e-textarea>
 * ```
 *
 * @example
 * Use `clearable` to provide a clear button.
 *
 * ```html
 * <m3e-textarea label="Message" value="Hello!" clearable clear-label="Clear message"></m3e-textarea>
 * ```
 *
 * @example
 * Use `prefix-text` and `suffix-text` for text and the `prefix` and `suffix` slots for other content.
 *
 * ```html
 * <m3e-textarea label="Comment" prefix-text="Note:">
 *   <m3e-icon slot="prefix" name="edit" aria-hidden="true"></m3e-icon>
 * </m3e-textarea>
 * ```
 *
 * @example
 * Use `readonly` to prevent editing or `disabled` to disable the field.
 *
 * ```html
 * <m3e-textarea label="Read-only" value="Saved note" readonly></m3e-textarea>
 * <m3e-textarea label="Disabled" value="Unavailable" disabled></m3e-textarea>
 * ```
 *
 * @example
 * Configure autofill and spellchecking.
 *
 * ```html
 * <m3e-textarea label="Address" autocomplete="street-address" spellcheck="false"></m3e-textarea>
 * ```
 *
 * @example
 * Select text programmatically.
 *
 * ```html
 * <m3e-textarea id="selection-field" label="Message" value="Hello, world!"></m3e-textarea>
 * <m3e-button id="select-greeting" variant="tonal">Select greeting</m3e-button>
 * ```
 *
 * ```js
 * const selectionField = document.querySelector("#selection-field");
 * document.querySelector("#select-greeting").addEventListener("click", () => {
 *   selectionField.focus();
 *   selectionField.setSelectionRange(0, 5);
 * });
 * ```
 *
 * @example
 * Use a textarea in a form.
 *
 * ```html
 * <form>
 *   <m3e-textarea label="Feedback" name="feedback" value="Hello!" required
 *     clearable clear-label="Clear feedback"></m3e-textarea>
 *   <m3e-button variant="filled" type="submit">Submit</m3e-button>
 *   <m3e-button type="reset">Reset</m3e-button>
 * </form>
 * ```
 *
 * @example
 * Set `--md-sys-density-scale` to adjust the field's density.
 *
 * ```html
 * <m3e-textarea label="Density -3" class="density-3"></m3e-textarea>
 * <!-- Additional fields omitted for brevity -->
 * ```
 *
 * ```css
 * .density-3 {
 *   --md-sys-density-scale: -3;
 * }
 * ```
 *
 * @tag m3e-textarea
 *
 * @slot prefix - Renders content before the textarea.
 * @slot suffix - Renders content after the textarea.
 * @slot clear-icon - Overrides the default clear icon.
 *
 * @attr label - The label of the field.
 * @attr name - The name used when submitting the associated form.
 * @attr value - The value of the field.
 * @attr variant - The appearance variant of the field.
 * @attr appearance - The visual treatment of the field.
 * @attr rows - The native number of visible rows when autosizing is disabled.
 * @attr cols - The native visible width in average character widths.
 * @attr autosize - Whether the textarea automatically resizes to fit its content.
 * @attr min-rows - The minimum number of rows when autosizing, or zero to leave it unset.
 * @attr max-rows - The maximum number of rows when autosizing, or zero to leave it unset.
 * @attr placeholder - Text displayed when the textarea is empty.
 * @attr autocomplete - The native autocomplete hint.
 * @attr inputmode - The native virtual keyboard hint.
 * @attr enterkeyhint - The native virtual keyboard enter key hint.
 * @attr spellcheck - The native spellchecking setting.
 * @attr required - Whether a value is required.
 * @attr readonly - Whether the textarea is read-only.
 * @attr disabled - Whether the field is disabled.
 * @attr minlength - The minimum input length.
 * @attr maxlength - The maximum input length.
 * @attr float-label - Whether the label floats always or only when needed.
 * @attr hide-label - Whether the label is visually hidden while remaining accessible.
 * @attr hide-required-marker - Whether the required marker is hidden.
 * @attr hide-counter - Whether the character counter is hidden.
 * @attr hide-subscript - Whether hint and error content is hidden.
 * @attr hint-text - The hint displayed when the textarea is valid.
 * @attr error-text - The message displayed when the textarea is invalid.
 * @attr error - Whether to apply error-text as a custom validity error.
 * @attr prefix-text - Text displayed before the textarea.
 * @attr suffix-text - Text displayed after the textarea.
 * @attr clearable - Whether the field offers a clear button.
 * @attr clear-label - The accessible label of the clear button.
 *
 * @property inputMode - The native virtual keyboard hint.
 * @property enterKeyHint - The native virtual keyboard enter key hint.
 * @property spellcheck - Whether spellchecking is enabled.
 *
 * @fires beforeinput - Dispatched before a user edit. Cancel the event to prevent a cancelable edit.
 * @fires input - Dispatched when the user edits or clears the value.
 * @fires change - Dispatched when the textarea commits a value change.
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
 * @cssprop --m3e-form-field-invalid-container-color - Filled expressive container color when invalid.
 * @cssprop --m3e-form-field-invalid-state-layer-color - Expressive state layer color when invalid.
 * @cssprop --m3e-form-field-focus-state-layer-color - Expressive state layer color when focused.
 * @cssprop --m3e-form-field-focus-state-layer-opacity - Expressive state layer opacity when focused.
 * @cssprop --m3e-form-field-focused-outline-color - Outline color when focused.
 * @cssprop --m3e-form-field-focused-color - Label color when focused.
 * @cssprop --m3e-form-field-outline-color - Outline color in the outlined variant.
 * @cssprop --m3e-form-field-container-color - Background color in the filled variant.
 * @cssprop --m3e-form-field-hover-container-color - Hover state layer color.
 * @cssprop --m3e-form-field-width - Width of the form field container.
 * @cssprop --m3e-form-field-icon-size - Size of prefix, suffix, and clear icons.
 * @cssprop --m3e-form-field-prefix-text-trailing-space - Space between prefix text and the control.
 * @cssprop --m3e-form-field-suffix-text-leading-space - Space between the control and suffix text.
 * @cssprop --m3e-outlined-form-field-container-shape - Corner radius for the outlined container.
 * @cssprop --m3e-form-field-container-shape - Corner radius for the filled container.
 * @cssprop --m3e-form-field-hover-container-opacity - Hover state layer opacity.
 * @cssprop --m3e-form-field-disabled-color - Color for disabled text.
 * @cssprop --m3e-form-field-disabled-opacity - Opacity for disabled text.
 * @cssprop --m3e-form-field-disabled-container-color - Background color for the disabled container.
 * @cssprop --m3e-form-field-disabled-container-opacity - Opacity for the disabled container background.
 * @cssprop --m3e-icon-button-icon-color - Clear button icon color.
 * @cssprop --m3e-icon-button-hover-icon-color - Clear button icon color on hover.
 * @cssprop --m3e-icon-button-focus-icon-color - Clear button icon color on focus.
 * @cssprop --m3e-icon-button-pressed-icon-color - Clear button icon color when pressed.
 */
@customElement("m3e-textarea")
export class M3eTextareaElement extends FormFieldPresentation(FormAssociated(Disabled(AttachInternals(LitElement)))) {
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
  static override styles: CSSResultGroup = [
    css`
      :host {
        display: inline-block;
        min-width: 0;
        vertical-align: middle;
        width: var(--m3e-form-field-width, 270px);
      }
      :host([hidden]) {
        display: none;
      }
      .field {
        min-width: 0;
        width: 100%;
      }
      textarea {
        resize: vertical;
      }
      .field[variant="outlined"] textarea {
        margin-block: var(--_form-field-textarea-block-space);
      }
      :host(:not([autosize])) .field {
        --_form-field-textarea-content-margin-bottom: 0px;
        --_form-field-textarea-content-padding-bottom: 0px;
      }
      :host(:not([autosize])) textarea {
        padding-block-end: calc(8px + var(--_form-field-textarea-label-hidden-block-space, 0px));
        margin-inline-end: calc(0px - var(--_form-field-textarea-trailing-space, 0px));
        padding-inline-end: var(--_form-field-textarea-trailing-space, 0px);
      }
      :host(:not([autosize])) .field[variant="outlined"] textarea {
        margin-block: 0;
        padding-block: var(--_form-field-textarea-block-space);
      }
      :host(:not([autosize])) .field[variant="outlined"]:is(:state(--expressive), :--expressive) textarea {
        padding-block-end: calc(8px + var(--_form-field-textarea-label-hidden-block-space, 0px));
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
      ::slotted([slot="clear-icon"]) {
        width: 1em;
        font-size: var(--m3e-form-field-icon-size, 24px);
      }
      slot[name="clear-icon"] {
        --m3e-icon-size: var(--m3e-form-field-icon-size, 24px);
      }
    `,
    FormFieldLightDomStyle,
  ];

  /** @private */ readonly #translation = new TranslationController(this, new LocaleController(this), "textarea", {
    language: "en",
    messages: defaultTextareaMessages,
  });
  /** @private */ @query("textarea", true) private _textarea?: HTMLTextAreaElement;
  /** @private */ @query("m3e-textarea-autosize") private _autosize?: M3eTextareaAutosizeElement;

  constructor() {
    super();
    this.value = "";
  }

  /**
   * The placeholder displayed when the field is empty.
   * @default ""
   */
  @property({ useDefault: true }) placeholder = "";

  /**
   * Whether the character counter is hidden.
   * @default false
   */
  @property({ attribute: "hide-counter", type: Boolean, reflect: true }) hideCounter = false;

  /** @private */ private _value?: string;

  /**
   * The value of the field.
   * @default ""
   */
  @property({ useDefault: true }) get value(): string {
    return this._value ?? "";
  }

  set value(value: string) {
    this._value = value.replace(/\r\n?/g, "\n");
  }

  /**
   * Whether a value is required.
   * @default false
   */
  @property({ type: Boolean, useDefault: true }) required = false;

  /**
   * Whether the textarea is read-only.
   * @default false
   */
  @property({ type: Boolean, useDefault: true }) readonly = false;

  /**
   * The maximum input length.
   * @default -1
   */
  @property({ attribute: "maxlength", type: Number, useDefault: true }) maxLength = -1;

  /**
   * The minimum input length, or -1 when unset.
   * @default -1
   */
  @property({ attribute: "minlength", type: Number, useDefault: true }) minLength = -1;

  /**
   * The native autocomplete hint.
   * @default ""
   */
  @property({ useDefault: true }) autocomplete = "";

  /**
   * The native number of visible rows.
   * @default 2
   */
  @property({ type: Number, useDefault: true }) rows = 2;

  /**
   * The native visible width in average character widths.
   * @default 20
   */
  @property({ type: Number, useDefault: true }) cols = 20;

  /**
   * Whether to resize to fit content.
   * @default false
   */
  @property({ type: Boolean, reflect: true }) autosize = false;

  /**
   * The minimum number of autosized rows, or zero when unset.
   * @default 0
   */
  @property({ attribute: "min-rows", type: Number, useDefault: true }) minRows = 0;

  /**
   * The maximum number of autosized rows, or zero when unset.
   * @default 0
   */
  @property({ attribute: "max-rows", type: Number, useDefault: true }) maxRows = 0;

  /**
   * Whether the field presents a clear button.
   * @default false
   */
  @property({ type: Boolean, reflect: true }) clearable = false;

  /**
   * The accessible label of the clear button.
   * @default "Clear"
   */
  @property({ attribute: "clear-label" })
  get clearLabel(): string {
    return this.#translation.message("clear");
  }
  set clearLabel(value: string | null) {
    this.#translation.setOverride("clear", value);
  }

  /** The start offset of the selection. */
  get selectionStart(): number {
    return this.#nativeTextarea.selectionStart;
  }

  set selectionStart(value: number) {
    this.#nativeTextarea.selectionStart = value;
  }

  /** The end offset of the selection. */
  get selectionEnd(): number {
    return this.#nativeTextarea.selectionEnd;
  }

  set selectionEnd(value: number) {
    this.#nativeTextarea.selectionEnd = value;
  }

  /** The direction of the selection. */
  get selectionDirection(): "forward" | "backward" | "none" {
    return this.#nativeTextarea.selectionDirection;
  }

  set selectionDirection(value: "forward" | "backward" | "none") {
    this.#nativeTextarea.selectionDirection = value;
  }

  /** Whether the field is a candidate for constraint validation. */
  get willValidate(): boolean {
    return this[internals].willValidate;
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

  /** @inheritdoc */
  override get [formValue](): string | File | FormData | null {
    return this.value;
  }

  /** @private */
  get #nativeTextarea(): HTMLTextAreaElement {
    if (this.isUpdatePending) this.performUpdate();
    if (!this._textarea) throw new Error("The textarea control is unavailable.");
    return this._textarea;
  }

  /** Clears an editable nonempty field, focuses it, and dispatches input followed by clear. */
  clear(): void {
    if (!this._textarea || this.disabled || this.readonly || !this.value) return;
    this._textarea.focus();
    this._textarea.value = "";
    this._textarea.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true }));
    this.dispatchEvent(new Event("clear", { bubbles: true, composed: true }));
  }

  /** @inheritdoc */
  override focus(options?: FocusOptions): void {
    if (!this.isConnected) return;
    const textarea = this.#nativeTextarea;
    // The form field must render its slot before the textarea can receive focus.
    this.renderRoot.querySelector("m3e-form-field")?.ensureRendered();
    textarea.focus(options);
  }

  /** @inheritdoc */
  override blur(): void {
    this._textarea?.blur();
  }

  /** @inheritdoc */
  override click(): void {
    this._textarea?.click();
  }

  /** Selects all text in the textarea. */
  select(): void {
    this.#nativeTextarea.select();
  }

  /** Sets the selection range and optional direction. */
  setSelectionRange(start: number, end: number, direction?: "forward" | "backward" | "none"): void {
    this.#nativeTextarea.setSelectionRange(start, end, direction);
  }

  /** Replaces the selected text, or a specified range. */
  setRangeText(
    ...args: [replacement: string] | [replacement: string, start: number, end: number, selectionMode?: SelectionMode]
  ): void {
    const textarea = this.#nativeTextarea;
    if (args.length === 1) textarea.setRangeText(args[0]);
    else if (args.length >= 3) textarea.setRangeText(args[0], args[1], args[2], args[3]);
    else throw new TypeError("setRangeText requires either one argument or at least three arguments.");
    this.value = textarea.value;
    this.#syncValidity();
  }

  /** Checks the field's validity and dispatches invalid when necessary. */
  checkValidity(): boolean {
    this.#syncPendingValidity();
    return this[internals].checkValidity();
  }

  /** Reports the field's validity and focuses the invalid control unless canceled. */
  reportValidity(): boolean {
    if (this.isUpdatePending) this.performUpdate();
    if (this.isConnected) this.renderRoot.querySelector("m3e-form-field")?.ensureRendered();
    this.#syncPendingValidity();
    return this[internals].reportValidity();
  }

  /** Sets a custom validity message on the textarea. */
  setCustomValidity(error: string): void {
    this.#nativeTextarea.setCustomValidity(error);
    this.#syncValidity();
  }

  /** Recalculates the height when autosizing is enabled. */
  resizeToFitContent(force = false): void {
    this._autosize?.resizeToFitContent(force);
  }

  /** @inheritdoc */
  override attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    super.attributeChangedCallback(name, oldValue, newValue);
    if (oldValue !== newValue && (name === "inputmode" || name === "enterkeyhint" || name === "spellcheck")) {
      this.requestUpdate();
    }
  }

  /** @inheritdoc */
  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    if (changed.has("autosize") && !this.autosize && this._autosize) {
      this._autosize.reset();
      this._textarea?.style.removeProperty("resize");
    }
  }

  /** @inheritdoc */
  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.#syncValidity();
    if (changed.has("rows") || changed.has("placeholder")) this.resizeToFitContent(true);
    else if (changed.has("value")) this.resizeToFitContent();
  }

  /** @inheritdoc */
  protected override render(): unknown {
    return html`<m3e-form-field
        class="field"
        variant="${this.variant}"
        appearance="${this.appearance}"
        float-label="${this.floatLabel}"
        ?hide-label="${this.hideLabel}"
        ?hide-required-marker="${this.hideRequiredMarker}"
        hide-subscript="${this.hideSubscript}"
        ?error="${this.error}"
      >
        ${this.#renderLabel()}
        <slot name="prefix" slot="prefix"></slot>
        ${this.#renderPrefixText()}
        <textarea
          id="textarea"
          rows="${this.autosize ? 1 : this.rows}"
          cols="${this.cols}"
          inputmode="${ifDefined(this.getAttribute("inputmode") ?? undefined)}"
          enterkeyhint="${ifDefined(this.getAttribute("enterkeyhint") ?? undefined)}"
          spellcheck="${ifDefined(this.getAttribute("spellcheck") ?? undefined)}"
          autocomplete="${ifDefined(this.autocomplete || undefined)}"
          placeholder="${ifDefined(this.placeholder || undefined)}"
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
          @select=${this.#handleSelect}
        ></textarea>
        ${this.#renderSuffixText()} ${this.#renderClearButton()}
        <slot name="suffix" slot="suffix"></slot>
        ${this.#renderSubscript()} ${this.#renderError()}
      </m3e-form-field>
      <m3e-autofill for="textarea" @autofill=${this.#handleAutofill}></m3e-autofill>
      ${this.#renderAutosize()}`;
  }

  /** @private */
  #renderLabel(): unknown {
    return this.label ? html`<label slot="label" for="textarea">${this.label}</label>` : nothing;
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
    return html`<m3e-icon-button
      slot="suffix"
      aria-label="${this.clearLabel}"
      lang="${ifDefined(this.#translation.language("clear"))}"
      @click=${this.clear}
    >
      <slot name="clear-icon">
        <svg class="action-icon" viewBox="0 -960 960 960" fill="currentColor">
          <path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
        </svg>
      </slot>
    </m3e-icon-button>`;
  }

  /** @private */
  #renderSubscript(): unknown {
    const maxLength = this.maxLength > -1 ? Number.parseInt(String(this.maxLength), 10) : -1;
    const showCounter = !this.hideCounter && maxLength >= 0 && maxLength <= 0x7fffffff;
    if (!this.hintText && !showCounter) return nothing;
    return html`<div class="subscript" slot="hint">
      <span class="hint">${this.hintText}</span>
      ${showCounter ? html`<span class="counter">${this.value.length} / ${maxLength}</span>` : nothing}
    </div>`;
  }

  /** @private */
  #renderError(): unknown {
    return this.errorText ? html`<span slot="error">${this.errorText}</span>` : nothing;
  }

  /** @private */
  #renderAutosize(): unknown {
    return this.autosize
      ? html`<m3e-textarea-autosize
          for="textarea"
          min-rows="${this.minRows}"
          max-rows="${this.maxRows}"
        ></m3e-textarea-autosize>`
      : nothing;
  }

  /** @private */
  #handleAutofill(e: Event): void {
    e.stopPropagation();
    if (this._textarea) {
      this.value = this._textarea.value;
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
          cancelable: e.cancelable,
          data: e.data,
          dataTransfer: e.dataTransfer,
          detail: e.detail,
          inputType: e.inputType,
          isComposing: e.isComposing,
        }),
      )
    )
      e.preventDefault();
  }

  /** @private */
  #handleInput(e: InputEvent): void {
    e.stopPropagation();
    this.value = (e.target as HTMLTextAreaElement).value;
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
    this.value = (e.target as HTMLTextAreaElement).value;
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
  #handleSelect(e: Event): void {
    e.stopPropagation();
    this.dispatchEvent(new Event("select", { bubbles: true, composed: true }));
  }

  /** @private */
  #syncPendingValidity(): void {
    if (this.isUpdatePending) this.performUpdate();
    this.#syncValidity();
  }

  /** @private */
  #syncValidity(): void {
    if (this._textarea) {
      const willValidate = this._textarea.willValidate;
      this[internals].setValidity(
        willValidate ? this._textarea.validity : {},
        willValidate ? this._textarea.validationMessage : "",
        this._textarea,
      );
    }
  }
}

interface M3eTextareaElementEventMap extends HTMLElementEventMap {
  input: InputEvent;
  clear: Event;
}

export interface M3eTextareaElement {
  addEventListener<K extends keyof M3eTextareaElementEventMap>(
    type: K,
    listener: (this: M3eTextareaElement, e: M3eTextareaElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener<K extends keyof M3eTextareaElementEventMap>(
    type: K,
    listener: (this: M3eTextareaElement, e: M3eTextareaElementEventMap[K]) => void,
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
    "m3e-textarea": M3eTextareaElement;
  }
}
