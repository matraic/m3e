/* eslint-disable @typescript-eslint/no-unsafe-declaration-merging */
import { css, CSSResultGroup, html, LitElement, nothing, PropertyValues, TemplateResult } from "lit";
import { property, query, state } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";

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

import { LocaleController, TranslationController } from "@m3e/web/core/i18n";

import {
  FormFieldPresentation,
  FormFieldControlStyle,
  FormFieldLightDomStyle,
  M3eFormFieldElement,
} from "@m3e/web/form-field";

import { SecretField } from "@m3e/web/secret";

import "@m3e/web/secret";
import "@m3e/web/form-field";
import "@m3e/web/icon-button";

import { isTextFieldType, TextFieldType } from "./TextFieldType";
import { defaultTextFieldMessages } from "./TextFieldMessages";

/**
 * A single-line text field with integrated form-field presentation and validation.
 *
 * @description
 * The `m3e-text-field` component combines a native text input with `m3e-form-field`,
 * supports common text-based input types, and participates in form submission and
 * constraint validation. It can visually conceal non-password content until revealed.
 *
 * @example
 * Use `m3e-text-field` for single-line text input.
 *
 * ```html
 * <m3e-text-field label="Name" name="name" value="Ada"></m3e-text-field>
 * ```
 *
 * @example
 * Set `variant` to `outlined` or `filled`.
 *
 * ```html
 * <m3e-text-field label="Outlined" placeholder="Enter a name"></m3e-text-field>
 * <!-- Additional variants omitted for brevity -->
 * ```
 *
 * @example
 * Fields use the expressive appearance by default. Set `appearance="baseline"` to use the baseline treatment.
 *
 * ```html
 * <m3e-text-field label="Name" appearance="baseline"></m3e-text-field>
 * ```
 *
 * @example
 * Set `type` to choose a native input type.
 *
 * ```html
 * <m3e-text-field label="Email" type="email" autocomplete="email"></m3e-text-field>
 * <!-- Additional types omitted for brevity -->
 * ```
 *
 * @example
 * Use `password-toggle` to let users show or hide a password.
 *
 * ```html
 * <m3e-text-field label="Password" type="password" autocomplete="current-password" password-toggle></m3e-text-field>
 * ```
 *
 * @example
 * Use `secret` to conceal sensitive content until it is revealed.
 *
 * ```html
 * <m3e-text-field label="Account number" value="0000 1234"
 *   secret secret-variant="none" secret-placeholder="●●●● 1234"></m3e-text-field>
 * ```
 *
 * @example
 * Generate a secret placeholder that follows the value.
 *
 * ```html
 * <m3e-text-field label="Account number" value="123456789"
 *   secret secret-variant="none" secret-mask="show-last"></m3e-text-field>
 * ```
 *
 * @example
 * Provide an indicator for on-demand loading.
 *
 * ```html
 * <m3e-text-field id="on-demand-account" label="Account number"
 *   secret secret-variant="none" secret-placeholder="●●●● 1234">
 *   <m3e-loading-indicator slot="secret-loading-indicator"></m3e-loading-indicator>
 * </m3e-text-field>
 * <p id="on-demand-status" role="status"></p>
 * ```
 *
 * @example
 * Use a circular progress indicator instead.
 *
 * ```html
 * <m3e-text-field label="Account number" secret secret-placeholder="●●●● 1234">
 *   <m3e-circular-progress-indicator slot="secret-loading-indicator" indeterminate></m3e-circular-progress-indicator>
 * </m3e-text-field>
 * ```
 *
 * @example
 * Set `placeholder` and `hint-text` to provide guidance. Use `hide-subscript="never"` to keep the hint visible.
 *
 * ```html
 * <m3e-text-field label="Username" placeholder="Choose a username"
 *   float-label="always" hint-text="Use at least 3 characters"
 *   minlength="3" hide-subscript="never"></m3e-text-field>
 * ```
 *
 * @example
 * Use `hide-label` to visually hide a label while keeping it accessible.
 *
 * ```html
 * <m3e-text-field label="Search" placeholder="Search" hide-label></m3e-text-field>
 * ```
 *
 * @example
 * Use `required` and `error-text` to display a custom message when the field is invalid.
 *
 * ```html
 * <m3e-text-field label="Email" type="email" required
 *   hint-text="Enter your email address" error-text="Enter a valid email address"></m3e-text-field>
 * <m3e-text-field label="Required without marker" required hide-required-marker></m3e-text-field>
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
 * <m3e-text-field label="Display name" maxlength="30"
 *   hint-text="Shown on your profile" hide-subscript="never"></m3e-text-field>
 * <m3e-text-field label="Short name" maxlength="30" hide-counter
 *   hint-text="Counter hidden" hide-subscript="never"></m3e-text-field>
 * ```
 *
 * @example
 * Use `clearable` to provide a clear button.
 *
 * ```html
 * <m3e-text-field label="Name" value="Ada" clearable clear-label="Clear name"></m3e-text-field>
 * <!-- Additional fields omitted for brevity -->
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
 * Use `readonly` to prevent editing while retaining focus, or `disabled` to disable the field.
 *
 * ```html
 * <m3e-text-field label="Read-only" value="Example" readonly></m3e-text-field>
 * <m3e-text-field label="Disabled" value="Example" disabled></m3e-text-field>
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
 * Select text programmatically.
 *
 * ```html
 * <m3e-text-field id="selection-field" label="Name" value="Ada Lovelace"></m3e-text-field>
 * <m3e-button id="select-first-name" variant="tonal">Select first name</m3e-button>
 * ```
 *
 * ```js
 * const selectionField = document.querySelector("#selection-field");
 * document.querySelector("#select-first-name").addEventListener("click", () => {
 *   selectionField.focus();
 *   selectionField.setSelectionRange(0, 3);
 * });
 * ```
 *
 * @example
 * Use a text field in a form.
 *
 * ```html
 * <form>
 *   <m3e-text-field label="Name" name="name" value="Ada" required
 *     clearable clear-label="Clear name"></m3e-text-field>
 *   <m3e-button variant="filled" type="submit">Submit</m3e-button>
 *   <m3e-button type="reset">Reset</m3e-button>
 * </form>
 * ```
 *
 * @example
 * Set `--md-sys-density-scale` to adjust the field's density.
 *
 * ```html
 * <m3e-text-field label="Density -3" class="density-3"></m3e-text-field>
 * <!-- Additional fields omitted for brevity -->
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
 * @slot show-secret-icon - Overrides the icon used to reveal secret content.
 * @slot hide-secret-icon - Overrides the icon used to conceal secret content.
 * @slot secret-loading-indicator - Renders in the visibility button while secret content is loading.
 *
 * @attr autocomplete - The native autocomplete hint forwarded to the input.
 * @attr clearable - Whether the field presents a button to clear its value.
 * @attr clear-label - The accessible label of the clear button.
 * @attr disabled - Whether the field is disabled.
 * @attr enterkeyhint - The virtual keyboard enter key hint forwarded to the input.
 * @attr error - Whether to apply `error-text` as a custom validity error.
 * @attr error-text - The message displayed when the input is invalid.
 * @attr float-label - Whether the label floats always or only when needed.
 * @attr hide-label - Whether the label is visually hidden while remaining accessible.
 * @attr hide-counter - Whether the character counter is hidden.
 * @attr hide-required-marker - Whether the required marker is hidden.
 * @attr hide-subscript - Whether hint and error content is hidden.
 * @attr hint-text - The hint displayed when the input is valid.
 * @attr inputmode - The virtual keyboard hint forwarded to the input.
 * @attr label - The label of the field.
 * @attr maxlength - The maximum input length.
 * @attr minlength - The minimum input length.
 * @attr name - The name used when submitting the associated form.
 * @attr pattern - The regular expression used to validate the input value.
 * @attr password-toggle - Whether a password field provides a visibility button.
 * @attr show-password-label - The accessible label for showing the password.
 * @attr hide-password-label - The accessible label for hiding the password.
 * @attr secret - Whether non-password content is visually concealed until revealed.
 * @attr secret-variant - The appearance of concealed content.
 * @attr secret-placeholder - Safe replacement text displayed while concealed.
 * @attr secret-mask - The pattern used to generate a concealed placeholder.
 * @attr secret-mask-leading - The number of leading characters to show.
 * @attr secret-mask-trailing - The number of trailing characters to show.
 * @attr secret-mask-preserve-formatting - Whether non-letter, non-number, non-mark characters remain visible.
 * @attr secret-mask-fixed-length - The fixed length of a full mask, or zero to match the value.
 * @attr secret-revealed - Whether secret content is revealed.
 * @attr secret-conceal-on-blur - Whether to conceal secret content when focus leaves the field.
 * @attr secret-loading - Whether secret content is being loaded.
 * @attr show-secret-label - The accessible label for revealing secret content.
 * @attr hide-secret-label - The accessible label for concealing secret content.
 * @attr placeholder - The text displayed when the input is empty.
 * @attr prefix-text - Text displayed before the input.
 * @attr readonly - Whether the input is read-only.
 * @attr required - Whether a value is required.
 * @attr spellcheck - The spellchecking setting forwarded to the input.
 * @attr suffix-text - Text displayed after the input.
 * @attr type - The native text input type.
 * @attr value - The value of the field.
 * @attr variant - The appearance variant of the field.
 * @attr appearance - The visual treatment of the field.
 *
 * @property inputMode - The native virtual keyboard hint.
 * @property enterKeyHint - The native virtual keyboard enter key hint.
 * @property spellcheck - Whether spellchecking is enabled.
 * @property secretMaskFormatter - A pure function that formats a concealed placeholder.
 *
 * @fires beforeinput - Dispatched before a user edit. Cancel the event to prevent a cancelable edit.
 * @fires input - Dispatched when the user edits the value or the field is cleared.
 * @fires change - Dispatched when the input commits a value change.
 * @fires clear - Dispatched when the value is cleared.
 * @fires invalid - Dispatched when constraint validation fails.
 * @fires select - Dispatched when text is selected.
 * @fires revealing - A cancelable Event before secret content is revealed.
 * @fires revealed - Dispatched after secret content is revealed.
 * @fires concealed - Dispatched after secret content is concealed.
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
 * @cssprop --m3e-icon-button-icon-color - Action button icon color.
 * @cssprop --m3e-icon-button-hover-icon-color - Action button icon color on hover.
 * @cssprop --m3e-icon-button-focus-icon-color - Action button icon color on focus.
 * @cssprop --m3e-icon-button-pressed-icon-color - Action button icon color when pressed.
 * @cssprop --m3e-secret-blackout-color - Color of the blackout overlay.
 * @cssprop --m3e-secret-blur-radius - Blur radius applied to concealed content.
 * @cssprop --m3e-secret-noise-color - Opaque background color beneath the static noise overlay.
 * @cssprop --m3e-secret-noise-texture-color - Color of the static noise texture.
 */
@customElement("m3e-text-field")
export class M3eTextFieldElement extends ImplicitSubmissionBlocker(
  SecretField(FormFieldPresentation(FormAssociated(Disabled(AttachInternals(LitElement))))),
) {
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
  static override styles: CSSResultGroup = [
    FormFieldControlStyle,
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
      .secret {
        flex: 1 1 auto;
        min-width: 0;
        width: 100%;
      }
      .secret input {
        display: block;
        width: 100%;
      }
      .secret [slot="placeholder"] {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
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
      ::slotted([slot="hide-password-icon"]),
      ::slotted([slot="hide-secret-icon"]),
      ::slotted([slot="show-secret-icon"]) {
        width: 1em;
        font-size: var(--m3e-form-field-icon-size, 24px);
      }
      slot[name="clear-icon"],
      slot[name="show-password-icon"],
      slot[name="hide-password-icon"],
      slot[name="hide-secret-icon"],
      slot[name="show-secret-icon"] {
        --m3e-icon-size: var(--m3e-form-field-icon-size, 24px);
      }
      #secret-toggle {
        --m3e-icon-button-icon-size: var(--m3e-form-field-icon-size, 24px);
      }
      :host([clearable]) input[type="search"]::-webkit-search-cancel-button {
        display: none;
      }
    `,
    FormFieldLightDomStyle,
  ];

  /** @private */ readonly #translation = new TranslationController(this, new LocaleController(this), "textField", {
    language: "en",
    messages: defaultTextFieldMessages,
  });
  /** @private */ @query("input") private _input?: HTMLInputElement;
  /** @private */ @state() private _passwordVisible = false;

  /**
   * Text that appears in the field's control when it has no value set.
   * @default ""
   */
  @property({ reflect: false, useDefault: true }) placeholder: string = "";

  /**
   * Whether the character counter is hidden.
   * @default false
   */
  @property({ attribute: "hide-counter", type: Boolean, reflect: true }) hideCounter = false;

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
   * The maximum input length.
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
  @property({ attribute: "clear-label" })
  get clearLabel(): string {
    return this.#translation.message("clear");
  }
  set clearLabel(value: string | null) {
    this.#translation.setOverride("clear", value);
  }

  /**
   * Whether a password field provides a visibility button.
   * @default false
   */
  @property({ attribute: "password-toggle", type: Boolean, reflect: true }) passwordToggle = false;

  /**
   * The accessible label for showing the password.
   * @default "Show password"
   */
  @property({ attribute: "show-password-label" })
  get showPasswordLabel(): string {
    return this.#translation.message("showPassword");
  }
  set showPasswordLabel(value: string | null) {
    this.#translation.setOverride("showPassword", value);
  }

  /**
   * The accessible label for hiding the password.
   * @default "Hide password"
   */
  @property({ attribute: "hide-password-label" })
  get hidePasswordLabel(): string {
    return this.#translation.message("hidePassword");
  }
  set hidePasswordLabel(value: string | null) {
    this.#translation.setOverride("hidePassword", value);
  }

  /** @private */
  override get _secretEnabled(): boolean {
    return super._secretEnabled && this.type !== "password";
  }

  /** The start offset of the selection, or `null` for an unsupported input type. */
  get selectionStart(): number | null {
    return this.#nativeInput.selectionStart;
  }
  set selectionStart(value: number | null) {
    this.#nativeInput.selectionStart = value;
  }

  /** The end offset of the selection, or `null` for an unsupported input type. */
  get selectionEnd(): number | null {
    return this.#nativeInput.selectionEnd;
  }
  set selectionEnd(value: number | null) {
    this.#nativeInput.selectionEnd = value;
  }

  /** The direction of the selection, or `null` for an unsupported input type. */
  get selectionDirection(): "forward" | "backward" | "none" | null {
    return this.#nativeInput.selectionDirection;
  }
  set selectionDirection(value: "forward" | "backward" | "none" | null) {
    this.#nativeInput.selectionDirection = value;
  }

  /** Whether the element is a submittable element that is a candidate for constraint validation. */
  get willValidate(): boolean {
    return this[internals].willValidate;
  }

  /** The validity state of the element. */
  get validity(): ValidityState {
    this.#syncPendingValidity();
    return this[internals].validity;
  }

  /** The error message that would be displayed if the user submits the form, or an empty string if no error message. */
  get validationMessage(): string {
    this.#syncPendingValidity();
    return this[internals].validationMessage;
  }

  /** @inheritdoc */
  override get [formValue](): string | File | FormData | null {
    return this.value;
  }

  /** @private */
  get #nativeInput(): HTMLInputElement {
    if (this.isUpdatePending) this.performUpdate();
    this.renderRoot.querySelector("m3e-secret")?.ensureRendered();
    if (!this._input) throw new Error("The text field input is unavailable.");
    return this._input;
  }

  /**
   * Clears the value and focuses the input if the field is editable and not empty, regardless of `clearable`.
   * Dispatches `input` followed by `clear`.
   */
  clear(): void {
    if (!this._input || this.disabled || this.readonly || !this.value) return;

    if (this._secretConcealed) this.focus();
    else this._input.focus();
    this._input.value = "";
    this._input.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true }));
    this.dispatchEvent(new Event("clear", { bubbles: true, composed: true }));
  }

  /** @inheritdoc */
  override focus(options?: FocusOptions): void {
    if (!this.isConnected) return;
    const input = this.#nativeInput;
    // The form field must render its slot before the input can receive focus.
    this.renderRoot.querySelector("m3e-form-field")?.ensureRendered();
    if (this._secretConcealed) {
      this.renderRoot.querySelector<HTMLElement>("#secret-toggle")?.focus(options);
    } else {
      input.focus(options);
    }
  }

  /** @inheritdoc */
  override blur(): void {
    if (this._secretEnabled) this.renderRoot.querySelector<HTMLElement>("#secret-toggle")?.blur();
    this._input?.blur();
  }

  /** @inheritdoc */
  override click(): void {
    this._input?.click();
  }

  /** Selects all text in the input. */
  select(): void {
    this.#nativeInput.select();
  }

  /**
   * Sets the input's selection range. Unsupported input types throw an `InvalidStateError`.
   * @param {number | null} start The start offset.
   * @param {number | null} end The end offset.
   * @param {"forward" | "backward" | "none"} direction The selection direction.
   */
  setSelectionRange(start: number | null, end: number | null, direction?: "forward" | "backward" | "none"): void {
    this.#nativeInput.setSelectionRange(start, end, direction);
  }

  /**
   * Replaces the selected text or a specified range. Unsupported input types throw an `InvalidStateError`.
   * @param args The replacement text, optionally followed by the start, end, and selection mode.
   */
  setRangeText(
    ...args: [replacement: string] | [replacement: string, start: number, end: number, selectionMode?: SelectionMode]
  ): void {
    const input = this.#nativeInput;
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
   * Returns `true` when the field is valid. Otherwise, dispatches `invalid` and returns `false`.
   * @returns {boolean} Whether the element is valid.
   */
  checkValidity(): boolean {
    this.#syncPendingValidity();
    return this[internals].checkValidity();
  }

  /**
   * Returns `true` when the field is valid. Otherwise, dispatches `invalid`, reports the problem unless
   * the event is canceled, and returns `false`.
   * @returns {boolean} Whether the element is valid.
   */
  reportValidity(): boolean {
    if (this.isUpdatePending) this.performUpdate();
    if (this.isConnected) {
      this.renderRoot.querySelector("m3e-secret")?.ensureRendered();
      this.renderRoot.querySelector("m3e-form-field")?.ensureRendered();
    }
    this.#syncPendingValidity();
    return this[internals].reportValidity();
  }

  /**
   * Sets a custom validity message on the input. Pass an empty string to clear the message.
   * @param {string} error The message to use for validity errors.
   */
  setCustomValidity(error: string) {
    this.#nativeInput.setCustomValidity(error);
    this.#syncValidity();
  }

  /** Called when the associated form is reset. */
  formResetCallback(): void {
    this.value = this[defaultValue] as string;
    this.renderRoot.querySelector<M3eFormFieldElement>(".field")?.resetControlState();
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
    this._updateSecretState();
    if (this._secretConcealed && !this.disabled && this._input?.matches(":focus")) {
      this.renderRoot.querySelector<HTMLElement>("#secret-toggle")?.focus();
    }
  }

  /** @inheritdoc */
  protected override updated(_changedProperties: PropertyValues<this>): void {
    super.updated(_changedProperties);
    this.#syncValidity();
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
        ${this.#renderPrefixText()} ${this._renderSecretControl(this.#renderInput(), this.value)}
        ${this.#renderSuffixText()} ${this.#renderClearButton()} ${this.#renderPasswordToggle()}
        ${this._renderSecretToggle()}
        <slot name="suffix" slot="suffix"></slot>
        ${this.#renderSubscript()} ${this.#renderError()}
      </m3e-form-field>
      <m3e-autofill for="input" @autofill=${this.#handleAutofill}></m3e-autofill>`;
  }

  /** @private */
  #renderInput(): TemplateResult {
    return html`<input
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
      ?inert="${this._secretConcealed}"
      minlength="${ifDefined(this.minLength > -1 ? this.minLength : undefined)}"
      maxlength="${ifDefined(this.maxLength > -1 ? this.maxLength : undefined)}"
      .value="${live(this.value)}"
      @beforeinput=${this.#handleBeforeInput}
      @input=${this.#handleInput}
      @change=${this.#handleChange}
      @invalid=${this.#handleInvalid}
      @keydown=${this.#handleKeyDown}
      @select=${this.#handleSelect}
    />`;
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
    if (!this.clearable || !this.value || this.disabled || this.readonly || this._secretConcealed) return nothing;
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
  #renderPasswordToggle(): unknown {
    if (this.type !== "password" || !this.passwordToggle || this.disabled) return nothing;
    return html`<m3e-icon-button
      slot="suffix"
      aria-label="${this._passwordVisible ? this.hidePasswordLabel : this.showPasswordLabel}"
      lang="${ifDefined(this.#translation.language(this._passwordVisible ? "hidePassword" : "showPassword"))}"
      @click=${this.#togglePassword}
    >
      ${this._renderVisibilityIcon(this._passwordVisible, "show-password-icon", "hide-password-icon")}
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
    handleImplicitSubmission(e, this);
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
  #syncValidity() {
    if (this._input) {
      const willValidate = this._input.willValidate;
      this[internals].setValidity(
        willValidate ? this._input.validity : {},
        willValidate ? this._input.validationMessage : "",
        this._secretConcealed
          ? (this.renderRoot.querySelector<HTMLElement>("#secret-toggle") ?? this._input)
          : this._input,
      );
    }
  }
}

interface M3eTextFieldElementEventMap extends HTMLElementEventMap {
  input: InputEvent;
  clear: Event;
  revealing: Event;
  revealed: Event;
  concealed: Event;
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
