/* eslint-disable @typescript-eslint/no-unsafe-declaration-merging */
import { css, CSSResultGroup, html, LitElement, nothing, PropertyValues, TemplateResult } from "lit";
import { property, query } from "lit/decorators.js";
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

import { LocaleController, setNativeValidationMessageLanguage, TranslationController } from "@m3e/web/core/i18n";

import {
  FormFieldControlStyle,
  FormFieldLightDomStyle,
  FormFieldPresentation,
  M3eFormFieldElement,
} from "@m3e/web/form-field";

import { SecretField } from "@m3e/web/secret";

import "@m3e/web/autofill";
import "@m3e/web/form-field";
import "@m3e/web/icon-button";
import "@m3e/web/secret";

import {
  applyMaskEdit,
  formatMaskValue,
  getMaskCaretPosition,
  getMaskEditCandidate,
  getMaskRawOffset,
  isMaskValueComplete,
  isMaskValueEmpty,
  unmaskValue,
} from "./MaskEngine";

import { defaultMaskedFieldMessages } from "./MaskedFieldMessages";
import { isMaskedFieldValueFormat, MaskedFieldValueFormat } from "./MaskedFieldValueFormat";

/**
 * A text field that formats and validates input against a mask.
 *
 * @description
 * The `m3e-masked-field` component combines a native text input with `m3e-form-field`, applies an input mask,
 * and participates in form submission and constraint validation. It can visually conceal content until revealed.
 * Secret mode is visual presentation, not a security boundary. Applications must authorize access before supplying
 * protected values.
 *
 * Each pattern character accepts one matching character:
 *
 * - `0` / `9`: Required / optional digit.
 * - `#`: Optional digit, plus, or minus.
 * - `L` / `?`: Required / optional ASCII letter.
 * - `A` / `a`: Required / optional ASCII letter or digit.
 * - `&` / `C`: Required / optional non-control character.
 *
 * Characters that are not pattern or control characters are literals. Characters that do not match the mask are removed.
 * When no mask applies, the field accepts ordinary text. Use `>` or `<` to convert subsequent characters to uppercase
 * or lowercase and `|` to reset case conversion. Escape a character with `\` to treat it as a literal. Separate
 * alternative masks with `||`.
 * The alternative accepting the most characters is used. When alternatives accept the same number, a complete mask
 * takes precedence, then the first mask wins.
 *
 * Optional positions do not consume characters needed by later required positions. Unfilled positions are not shown.
 * Case conversions that expand a character into multiple characters leave that character unchanged.
 *
 * @example
 * Use a mask to format and validate a phone number.
 *
 * ```html
 * <m3e-masked-field label="Phone" name="phone" mask="(000) 000-0000"></m3e-masked-field>
 * ```
 *
 * @example
 * Use `secret` to conceal sensitive content until it is revealed.
 *
 * ```html
 * <m3e-masked-field label="Account number" mask="0000 0000" value="00001234"
 *   secret secret-variant="none" secret-placeholder="●●●● 1234"></m3e-masked-field>
 * ```
 *
 * @example
 * Generate a secret placeholder that follows the formatted value.
 *
 * ```html
 * <m3e-masked-field label="Account number" mask="0000 0000" value="00001234"
 *   secret secret-variant="none" secret-mask="show-last" secret-mask-preserve-formatting></m3e-masked-field>
 * ```
 *
 * @example
 * Provide an indicator for on-demand loading.
 *
 * ```html
 * <m3e-masked-field id="on-demand-account" label="Account number" mask="0000 0000"
 *   secret secret-variant="none" secret-placeholder="●●●● 1234">
 *   <m3e-loading-indicator slot="secret-loading-indicator"></m3e-loading-indicator>
 * </m3e-masked-field>
 * <p id="on-demand-status" role="status"></p>
 * ```
 *
 * @example
 * Use a circular progress indicator instead.
 *
 * ```html
 * <m3e-masked-field label="Account number" mask="0000 0000" secret secret-placeholder="●●●● 1234">
 *   <m3e-circular-progress-indicator slot="secret-loading-indicator" indeterminate></m3e-circular-progress-indicator>
 * </m3e-masked-field>
 * ```
 *
 * @example
 * Set `variant` to `outlined` or `filled`.
 *
 * ```html
 * <m3e-masked-field label="Outlined" mask="000-00-0000" placeholder="000-00-0000"></m3e-masked-field>
 * <!-- Additional variants omitted for brevity -->
 * ```
 *
 * @example
 * Fields use the expressive appearance by default. Set `appearance="baseline"` to use the baseline treatment.
 *
 * ```html
 * <m3e-masked-field label="Phone" mask="(000) 000-0000" appearance="baseline"></m3e-masked-field>
 * ```
 *
 * @example
 * Use `9` for an optional digit.
 *
 * ```html
 * <m3e-masked-field label="Extension" mask="0009" value="123"></m3e-masked-field>
 * ```
 *
 * @example
 * Convert letters to uppercase with `>` and reset case conversion with `|`.
 *
 * ```html
 * <m3e-masked-field label="Code" mask=">LL|000"></m3e-masked-field>
 * ```
 *
 * @example
 * Escape a character to display it as a literal.
 *
 * ```html
 * <m3e-masked-field label="Code with prefix" mask="\A00" value="42"></m3e-masked-field>
 * ```
 *
 * @example
 * Separate alternative masks with `||`.
 *
 * ```html
 * <m3e-masked-field label="ZIP code" mask="00000||00000-0000" inputmode="numeric"></m3e-masked-field>
 * ```
 *
 * @example
 * Select a mask dynamically. This example does not validate card numbers.
 *
 * ```html
 * <m3e-masked-field id="card-number" label="Card number" mask="0000 0000 0000 0000" inputmode="numeric">
 * </m3e-masked-field>
 * ```
 * ```js
 * const field = document.querySelector("#card-number");
 * field.resolveMask = (value) =>
 *   /^3[47]/.test(value.replace(/\D/g, "")) ? "0000 000000 00000" : "0000 0000 0000 0000";
 * ```
 *
 * @example
 * Use `float-label` and `hint-text` to configure the label and supporting text.
 *
 * ```html
 * <m3e-masked-field label="Phone" mask="(000) 000-0000" placeholder="(555) 123-4567"
 *   hint-text="Enter a 10-digit phone number" hide-subscript="never"
 *   float-label="always" inputmode="numeric"></m3e-masked-field>
 * ```
 *
 * @example
 * Use `hide-label` to visually hide a label while keeping it accessible.
 *
 * ```html
 * <m3e-masked-field label="Phone" mask="(000) 000-0000"
 *   placeholder="Phone number" hide-label></m3e-masked-field>
 * ```
 *
 * @example
 * Use `required` and `error-text` to display a validation message.
 *
 * ```html
 * <m3e-masked-field label="Phone" mask="(000) 000-0000" required
 *   hint-text="Enter a complete phone number" error-text="Enter all 10 digits"
 *   hide-subscript="never" inputmode="numeric"></m3e-masked-field>
 * <m3e-masked-field label="Required without marker" mask="0000"
 *   required hide-required-marker></m3e-masked-field>
 * ```
 *
 * @example
 * Use `error` and `error-text` to apply a custom validity error.
 *
 * ```html
 * <m3e-masked-field label="Code" mask="0000" value="1234" error
 *   error-text="This code is unavailable"></m3e-masked-field>
 * ```
 *
 * @example
 * Use `clearable` to provide a clear button.
 *
 * ```html
 * <m3e-masked-field label="Phone" mask="(000) 000-0000" value="5551234567"
 *   clearable clear-label="Clear phone number"></m3e-masked-field>
 * ```
 *
 * @example
 * Use `prefix-text` to add text before the input.
 *
 * ```html
 * <m3e-masked-field label="Extension" mask="0009" prefix-text="ext." value="123"></m3e-masked-field>
 * ```
 *
 * @example
 * Use `readonly` or `disabled` to control interaction.
 *
 * ```html
 * <m3e-masked-field label="Read-only" mask="000-00-0000" value="123456789" readonly></m3e-masked-field>
 * <m3e-masked-field label="Disabled" mask="000-00-0000" value="123456789" disabled></m3e-masked-field>
 * ```
 *
 * @example
 * Configure native text entry options.
 *
 * ```html
 * <m3e-masked-field label="Postal code" name="postal-code" mask="00000"
 *   autocomplete="postal-code" inputmode="numeric" enterkeyhint="done"
 *   spellcheck="false"></m3e-masked-field>
 * ```
 *
 * @example
 * Select part of the displayed value.
 *
 * ```html
 * <m3e-masked-field id="selection-field" label="Code" mask="000-00" value="12345"></m3e-masked-field>
 * <m3e-button id="select-prefix" variant="tonal">Select first digits</m3e-button>
 * ```
 *
 * ```js
 * const selectionField = document.querySelector("#selection-field");
 * document.querySelector("#select-prefix").addEventListener("click", () => {
 *   selectionField.focus();
 *   selectionField.setSelectionRange(0, 3);
 * });
 * ```
 *
 * @example
 * Submit raw and formatted values in a form.
 *
 * ```html
 * <form>
 *   <m3e-masked-field label="Raw submission" name="raw" mask="(000) 000-0000"
 *     value="5551234567" required></m3e-masked-field>
 *   <m3e-masked-field label="Masked submission" name="masked" mask="(000) 000-0000"
 *     value="5551234567" value-format="masked" required></m3e-masked-field>
 *   <m3e-button variant="filled" type="submit">Submit</m3e-button>
 *   <m3e-button type="reset">Reset</m3e-button>
 * </form>
 * ```
 *
 * @example
 * Use `--md-sys-density-scale` to adjust the field's height.
 *
 * ```html
 * <m3e-masked-field label="Density -3" mask="000-00-0000" class="density-3"></m3e-masked-field>
 * <!-- Additional fields omitted for brevity -->
 * ```
 *
 * ```css
 * .density-3 {
 *   --md-sys-density-scale: -3;
 * }
 * ```
 *
 * @tag m3e-masked-field
 *
 * @slot prefix - Renders content before the input.
 * @slot suffix - Renders content after the input.
 * @slot clear-icon - Overrides the default clear icon.
 * @slot show-secret-icon - Overrides the icon used to reveal secret content.
 * @slot hide-secret-icon - Overrides the icon used to conceal secret content.
 * @slot secret-loading-indicator - Renders in the visibility button while secret content is loading.
 *
 * @attr mask - The mask pattern used to format and validate the value.
 * @attr value-format - Whether the form submits the raw or formatted value.
 * @attr value - The raw value of the field.
 * @attr name - The name used when submitting the associated form.
 * @attr label - The label of the field.
 * @attr placeholder - Text displayed when the input is empty.
 * @attr autocomplete - The native autocomplete hint forwarded to the input.
 * @attr inputmode - The virtual keyboard hint forwarded to the input.
 * @attr enterkeyhint - The virtual keyboard enter key hint forwarded to the input.
 * @attr spellcheck - The spellchecking setting forwarded to the input.
 * @attr required - Whether a value is required.
 * @attr readonly - Whether the input is read-only.
 * @attr disabled - Whether the field is disabled.
 * @attr variant - The appearance variant of the field.
 * @attr appearance - The visual treatment of the field.
 * @attr float-label - Whether the label floats always or only when needed.
 * @attr hide-label - Whether the label is visually hidden while remaining accessible.
 * @attr hide-required-marker - Whether the required marker is hidden.
 * @attr hide-subscript - Whether hint and error content is hidden.
 * @attr hint-text - The hint displayed when the input is valid.
 * @attr error-text - The message displayed when the input is invalid.
 * @attr error - Whether to apply an error state to the field.
 * @attr prefix-text - Text displayed before the input.
 * @attr suffix-text - Text displayed after the input.
 * @attr clearable - Whether the field presents a button to clear its value.
 * @attr clear-label - The accessible label of the clear button.
 * @attr secret - Whether content is visually concealed until revealed.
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
 * @cssprop --m3e-form-field-icon-size - Size of prefix, suffix, and action icons.
 * @cssprop --m3e-form-field-prefix-text-trailing-space - Space between prefix text and the control.
 * @cssprop --m3e-form-field-suffix-text-leading-space - Space between the control and suffix text.
 * @cssprop --m3e-outlined-form-field-container-shape - Corner radius for the outlined container.
 * @cssprop --m3e-form-field-container-shape - Corner radius for the filled container.
 * @cssprop --m3e-form-field-hover-container-opacity - Hover state layer opacity.
 * @cssprop --m3e-form-field-disabled-color - Color for disabled text.
 * @cssprop --m3e-form-field-disabled-opacity - Opacity applied to disabled text.
 * @cssprop --m3e-form-field-disabled-container-color - Background color for the disabled container.
 * @cssprop --m3e-form-field-disabled-container-opacity - Opacity applied to the disabled container background.
 * @cssprop --m3e-icon-button-icon-color - Action button icon color.
 * @cssprop --m3e-icon-button-hover-icon-color - Action button icon color on hover.
 * @cssprop --m3e-icon-button-focus-icon-color - Action button icon color on focus.
 * @cssprop --m3e-icon-button-pressed-icon-color - Action button icon color when pressed.
 * @cssprop --m3e-secret-blackout-color - Color of the blackout overlay.
 * @cssprop --m3e-secret-blur-radius - Blur radius applied to concealed content.
 * @cssprop --m3e-secret-noise-color - Opaque background color beneath the static noise overlay.
 * @cssprop --m3e-secret-noise-texture-color - Color of the static noise texture.
 */
@customElement("m3e-masked-field")
export class M3eMaskedFieldElement extends ImplicitSubmissionBlocker(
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
      .action-icon,
      ::slotted([slot="clear-icon"]),
      ::slotted([slot="hide-secret-icon"]),
      ::slotted([slot="show-secret-icon"]) {
        width: 1em;
        font-size: var(--m3e-form-field-icon-size, 24px);
      }
      slot[name="clear-icon"],
      slot[name="hide-secret-icon"],
      slot[name="show-secret-icon"] {
        --m3e-icon-size: var(--m3e-form-field-icon-size, 24px);
      }
      #secret-toggle {
        --m3e-icon-button-icon-size: var(--m3e-form-field-icon-size, 24px);
      }
    `,
    FormFieldLightDomStyle,
  ];

  /** @private */ readonly #locale = new LocaleController(this);
  /** @private */ readonly #translation = new TranslationController(this, this.#locale, "maskedField", {
    language: "en",
    messages: defaultMaskedFieldMessages,
  });
  /** @private */ readonly #validationTranslation = new TranslationController(
    this,
    this.#locale,
    "maskedFieldValidation",
    { language: "en", messages: { incomplete: "The value is incomplete.", required: "Please fill out this field." } },
  );
  /** @private */ @query("input", true) private _input?: HTMLInputElement;
  /** @private */ #customValidity = "";
  /** @private */ #activeMask?: {
    value: string;
    mask: string;
    fallback: string;
    resolver: ((value: string) => string) | undefined;
  };

  /**
   * The mask pattern used to format and validate the value.
   * @default ""
   */
  @property({ useDefault: true }) mask = "";

  /**
   * Selects a mask for a proposed value before it is filtered. Existing mask literals are removed, but new or pasted
   * characters can include literals or characters the chosen mask rejects. The callback must be pure and return a mask
   * string. The selected mask is retained for the resulting value until the next edit or mask, value, or resolver change.
   * Assign a new callback to reevaluate the current value. When unset, the `mask` property is used.
   */
  @property({ attribute: false }) resolveMask?: (value: string) => string;

  /**
   * Whether the form submits the raw or formatted value.
   * @default "raw"
   */
  @property({ attribute: "value-format", reflect: true, useDefault: true })
  valueFormat: MaskedFieldValueFormat = "raw";

  /**
   * The raw value of the field.
   * @default ""
   */
  @property({ reflect: false, useDefault: true }) value = "";

  /**
   * Text that appears in the field's control when it has no value set.
   * @default ""
   */
  @property({ reflect: false, useDefault: true }) placeholder = "";

  /**
   * The native autocomplete hint forwarded to the input.
   * @default ""
   */
  @property({ reflect: false, useDefault: true }) autocomplete = "";

  /**
   * Whether a value is required.
   * @default false
   */
  @property({ type: Boolean, reflect: false, useDefault: true }) required = false;

  /**
   * Whether the input is read-only.
   * @default false
   */
  @property({ type: Boolean, reflect: false, useDefault: true }) readonly = false;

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

  /** The start offset of the selection. */
  get selectionStart(): number | null {
    return this.#nativeInput.selectionStart;
  }
  set selectionStart(value: number | null) {
    this.#nativeInput.selectionStart = value;
  }

  /** The end offset of the selection. */
  get selectionEnd(): number | null {
    return this.#nativeInput.selectionEnd;
  }
  set selectionEnd(value: number | null) {
    this.#nativeInput.selectionEnd = value;
  }

  /** The direction of the selection. */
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

  /** The error message that would be displayed if the field is invalid. */
  get validationMessage(): string {
    this.#syncPendingValidity();
    return this[internals].validationMessage;
  }

  /** @inheritdoc */
  override get [formValue](): string | null {
    if (this.disabled) return null;
    return this.valueFormat === "masked" ? formatMaskValue(this.#maskFor(this.value), this.value) : this.value;
  }

  /** @private */
  #maskFor(value: string): string {
    if (
      this.#activeMask?.value === value &&
      this.#activeMask.fallback === this.mask &&
      this.#activeMask.resolver === this.resolveMask
    ) {
      return this.#activeMask.mask;
    }
    return this.#resolveMask(value);
  }

  /** @private */
  #resolveMask(value: string): string {
    if (!this.resolveMask) return this.mask;

    const mask = this.resolveMask(value);
    if (typeof mask !== "string") throw new TypeError("resolveMask must return a mask string.");
    return mask;
  }

  /** @private */
  #rememberMask(value: string, mask: string): void {
    this.#activeMask = { value, mask, fallback: this.mask, resolver: this.resolveMask };
  }

  /** @private */
  get #nativeInput(): HTMLInputElement {
    if (this.isUpdatePending) this.performUpdate();
    this.renderRoot.querySelector("m3e-secret")?.ensureRendered();
    if (!this._input) throw new Error("The masked field input is unavailable.");
    return this._input;
  }

  /** Clears the value and focuses the input if the field is editable and not empty. */
  clear(): void {
    if (!this._input || this.disabled || this.readonly || !this.value) return;

    if (this._secretConcealed) this.focus();
    else this._input.focus();
    this.value = "";
    this._input.value = "";
    this.#syncValidity();
    this.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true, inputType: "deleteContent" }));
    this.dispatchEvent(new Event("clear", { bubbles: true, composed: true }));
  }

  /** @inheritdoc */
  override focus(options?: FocusOptions): void {
    if (!this.isConnected) return;
    const input = this.#nativeInput;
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

  /** Sets the input's selection range. */
  setSelectionRange(start: number | null, end: number | null, direction?: "forward" | "backward" | "none"): void {
    this.#nativeInput.setSelectionRange(start, end, direction);
  }

  /**
   * Replaces the selected text or a specified range.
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
    this.#syncInputValue(input, true);
  }

  /** Returns `true` when the field is valid. Otherwise, dispatches `invalid` and returns `false`. */
  checkValidity(): boolean {
    this.#syncPendingValidity();
    return this[internals].checkValidity();
  }

  /** Reports the field's validation state and focuses the input if invalid. */
  reportValidity(): boolean {
    if (this.isUpdatePending) this.performUpdate();
    if (this.isConnected) {
      this.renderRoot.querySelector("m3e-secret")?.ensureRendered();
      this.renderRoot.querySelector("m3e-form-field")?.ensureRendered();
    }
    this.#syncPendingValidity();
    return this[internals].reportValidity();
  }

  /** Sets a custom validity message on the input. Pass an empty string to clear the message. */
  setCustomValidity(error: string): void {
    this.#customValidity = error;
    this.#nativeInput.setCustomValidity(error);
    this.#syncValidity();
  }

  /** Called when the associated form is reset. */
  formResetCallback(): void {
    this.value = this[defaultValue] as string;
    const field = this.renderRoot.querySelector<M3eFormFieldElement>(".field");
    field?.resetControlState();
    if (this.error) {
      this.#syncValidity();
      field?.notifyControlStateChange(true);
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
  protected override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);

    this._updateSecretState();
    if (this._secretConcealed && !this.disabled && this._input?.matches(":focus")) {
      this.renderRoot.querySelector<HTMLElement>("#secret-toggle")?.focus();
    }

    if (changedProperties.has("valueFormat") && !isMaskedFieldValueFormat(this.valueFormat)) {
      this.valueFormat = "raw";
    }

    if (changedProperties.has("mask") || changedProperties.has("value") || changedProperties.has("resolveMask")) {
      const mask = this.#maskFor(this.value);
      const value = unmaskValue(mask, this.value);
      this.#rememberMask(value, mask);
      if (value !== this.value) this.value = value;
    }
  }

  /** @inheritdoc */
  protected override updated(changedProperties: PropertyValues<this>): void {
    super.updated(changedProperties);
    this.#syncValidity();

    // Do not activate validation for the initial default error state.
    const errorChanged = changedProperties.has("error") && (this.error || changedProperties.get("error") !== undefined);
    const activeErrorTextChanged = this.error && changedProperties.has("errorText");

    if (errorChanged || activeErrorTextChanged) {
      const field = this.renderRoot.querySelector<M3eFormFieldElement>("m3e-form-field");

      // Wait until the form field has rendered its current error content before updating its state.
      field?.updateComplete.then(() => {
        if (!this.isConnected) return;

        this.#syncValidity();
        field.notifyControlStateChange(true);
      });
    }
  }

  /** @inheritdoc */
  protected override render(): unknown {
    const displayValue = formatMaskValue(this.#maskFor(this.value), this.value);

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
        ${this.label ? html`<label slot="label" for="input">${this.label}</label>` : nothing}
        <slot name="prefix" slot="prefix"></slot>
        ${this.prefixText ? html`<span slot="prefix-text">${this.prefixText}</span>` : nothing}
        ${this._renderSecretControl(this.#renderInput(displayValue), displayValue)}
        ${this.suffixText ? html`<span slot="suffix-text">${this.suffixText}</span>` : nothing}
        ${this.#renderClearButton()} ${this._renderSecretToggle()}
        <slot name="suffix" slot="suffix"></slot>
        ${this.hintText ? html`<span slot="hint">${this.hintText}</span>` : nothing}
        ${this.errorText ? html`<span slot="error">${this.errorText}</span>` : nothing}
      </m3e-form-field>
      <m3e-autofill for="input" @autofill=${this.#handleAutofill}></m3e-autofill>`;
  }

  /** @private */
  #renderInput(displayValue: string): TemplateResult {
    return html`<input
      id="input"
      type="text"
      inputmode="${ifDefined(this.getAttribute("inputmode") ?? undefined)}"
      enterkeyhint="${ifDefined(this.getAttribute("enterkeyhint") ?? undefined)}"
      spellcheck="${ifDefined(this.getAttribute("spellcheck") ?? undefined)}"
      autocomplete="${ifDefined(this.autocomplete || undefined)}"
      placeholder="${ifDefined(this.placeholder || undefined)}"
      ?required="${this.required}"
      ?readonly="${this.readonly}"
      ?disabled="${this.disabled}"
      ?inert="${this._secretConcealed}"
      .value="${live(displayValue)}"
      @beforeinput=${this.#handleBeforeInput}
      @input=${this.#handleInput}
      @change=${this.#handleChange}
      @invalid=${this.#handleInvalid}
      @keydown=${this.#handleKeyDown}
      @select=${this.#handleSelect}
    />`;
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
  #handleAutofill(e: Event): void {
    e.stopPropagation();
    if (!this._input) return;

    this.#syncInputValue(this._input);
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
          inputType: e.inputType,
          isComposing: e.isComposing,
        }),
      )
    ) {
      e.preventDefault();
      return;
    }

    this.#deleteAcrossLiteral(e);
  }

  /** @private */
  #deleteAcrossLiteral(e: InputEvent): void {
    const mask = this.#maskFor(this.value);
    if (
      !mask ||
      !e.cancelable ||
      e.isComposing ||
      this.disabled ||
      this.readonly ||
      (e.inputType !== "deleteContentBackward" && e.inputType !== "deleteContentForward")
    ) {
      return;
    }

    const input = e.currentTarget as HTMLInputElement;
    const start = input.selectionStart;
    const end = input.selectionEnd;

    if (start === null || end === null) return;

    const backward = e.inputType === "deleteContentBackward";
    const hasSelection = start !== end;
    const rangeStart = !hasSelection && backward ? Math.max(0, start - 1) : start;
    const rangeEnd = !hasSelection && !backward ? Math.min(input.value.length, end + 1) : end;

    if (rangeStart === rangeEnd) return;

    const rawStart = getMaskRawOffset(mask, this.value, rangeStart);
    const rawEnd = getMaskRawOffset(mask, this.value, rangeEnd);

    if (rawStart !== rawEnd) return;

    // A literal would be restored by formatting, so delete the next editable character instead.
    e.preventDefault();
    const characters = Array.from(this.value);

    // Input offsets count UTF-16 code units, but deletion operates on whole characters.
    const characterIndex = Array.from(this.value.slice(0, rawStart)).length - (backward ? 1 : 0);
    if (characterIndex < 0 || characterIndex >= characters.length) return;

    characters.splice(characterIndex, 1);
    const value = characters.join("");
    const caretRawOffset = characters.slice(0, characterIndex).join("").length;

    input.value = formatMaskValue(mask, value);
    const caret = getMaskCaretPosition(mask, value, caretRawOffset);
    input.setSelectionRange(caret, caret);
    input.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true, inputType: e.inputType }));
  }

  /** @private */
  #handleInput(e: InputEvent): void {
    e.stopPropagation();
    if (e.isComposing) return;

    this.#syncInputValue(e.currentTarget as HTMLInputElement);
    this.dispatchEvent(
      new InputEvent("input", {
        bubbles: true,
        composed: true,
        data: e.data,
        dataTransfer: e.dataTransfer,
        inputType: e.inputType,
        isComposing: e.isComposing,
      }),
    );
  }

  /** @private */
  #handleChange(e: Event): void {
    e.stopPropagation();
    this.#syncInputValue(e.currentTarget as HTMLInputElement);
    this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  }

  /** @private */
  #syncInputValue(input: HTMLInputElement, preserveSelection = false): void {
    const selectionStart = input.selectionStart ?? input.value.length;
    const selectionEnd = input.selectionEnd ?? selectionStart;
    const selectionDirection = input.selectionDirection ?? undefined;

    const previousMask = this.#maskFor(this.value);
    if (input.value === formatMaskValue(previousMask, this.value)) return;

    const candidate = getMaskEditCandidate(previousMask, this.value, input.value);
    const nextMask = this.#resolveMask(candidate);

    // Translate the edited display selection to raw offsets before formatting the new value.
    const rawSelectionStart = applyMaskEdit(
      previousMask,
      this.value,
      input.value.slice(0, selectionStart),
      nextMask,
    ).length;
    const rawSelectionEnd = preserveSelection
      ? applyMaskEdit(previousMask, this.value, input.value.slice(0, selectionEnd), nextMask).length
      : rawSelectionStart;

    const value = applyMaskEdit(previousMask, this.value, input.value, nextMask);
    this.#rememberMask(value, nextMask);
    if (value === this.value && nextMask !== previousMask) this.requestUpdate();
    this.value = value;
    input.value = formatMaskValue(nextMask, this.value);
    input.setSelectionRange(
      getMaskCaretPosition(nextMask, this.value, rawSelectionStart),
      getMaskCaretPosition(nextMask, this.value, rawSelectionEnd),
      selectionDirection,
    );
    this.#syncValidity();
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
  #syncValidity(): void {
    if (!this._input) return;

    const mask = this.#maskFor(this.value);
    const empty = isMaskValueEmpty(mask, this.value);
    const maskError =
      !empty && !isMaskValueComplete(mask, this.value) ? this.#validationTranslation.message("incomplete") : "";
    const anchor = this._secretConcealed
      ? (this.renderRoot.querySelector<HTMLElement>("#secret-toggle") ?? this._input)
      : this._input;

    this._input.setCustomValidity(this.#customValidity || (this.error ? this.errorText : "") || maskError);
    setNativeValidationMessageLanguage(
      this._input,
      maskError && !this.#customValidity && !(this.error && this.errorText)
        ? this.#validationTranslation.value.language
        : undefined,
    );

    if (this.required && empty && this._input.willValidate) {
      this[internals].setValidity(
        { valueMissing: true, customError: this._input.validity.customError },
        this._input.validationMessage || this.#validationTranslation.message("required"),
        anchor,
      );
      return;
    }

    this[internals].setValidity(
      this._input.willValidate ? this._input.validity : {},
      this._input.willValidate ? this._input.validationMessage : "",
      anchor,
    );
  }
}

interface M3eMaskedFieldElementEventMap extends HTMLElementEventMap {
  input: InputEvent;
  clear: Event;
  revealing: Event;
  revealed: Event;
  concealed: Event;
}

export interface M3eMaskedFieldElement {
  addEventListener<K extends keyof M3eMaskedFieldElementEventMap>(
    type: K,
    listener: (this: M3eMaskedFieldElement, ev: M3eMaskedFieldElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;

  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;

  removeEventListener<K extends keyof M3eMaskedFieldElementEventMap>(
    type: K,
    listener: (this: M3eMaskedFieldElement, ev: M3eMaskedFieldElementEventMap[K]) => void,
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
    "m3e-masked-field": M3eMaskedFieldElement;
  }
}
