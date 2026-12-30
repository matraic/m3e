/* eslint-disable @typescript-eslint/no-unsafe-declaration-merging */
import { css, CSSResultGroup, html, LitElement, nothing, PropertyDeclaration, PropertyValues } from "lit";
import { property } from "lit/decorators.js";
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

import { isNumberFieldGrouping, NumberFieldGrouping } from "./NumberFieldGrouping";
import { defaultNumberFieldMessages } from "./NumberFieldMessages";

/**
 * A numeric field with integrated form-field presentation and step controls.
 *
 * @description
 * The `m3e-number-field` component combines a native input with `m3e-form-field`, provides step controls,
 * supports locale-aware formatting, and participates in form submission and constraint validation.
 *
 * @example
 * Set a label and an initial value.
 *
 * ```html
 * <m3e-number-field label="Quantity" value="2"></m3e-number-field>
 * ```
 *
 * @example
 * Use `secret` to conceal sensitive content until it is revealed.
 *
 * ```html
 * <m3e-number-field label="Account balance" value="1234.5" step="any" secret secret-variant="none"
 *   secret-placeholder="●●●●.●●"></m3e-number-field>
 * ```
 *
 * @example
 * Generate a secret placeholder from the displayed value.
 *
 * ```html
 * <m3e-number-field label="Account balance" value="1234.5" grouping="auto" step="any" secret secret-variant="none"
 *   secret-mask="full" secret-mask-preserve-formatting></m3e-number-field>
 * ```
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
 * Fields use the expressive appearance by default. Set `appearance="baseline"` to use the baseline treatment.
 *
 * ```html
 * <m3e-number-field label="Quantity" appearance="baseline"></m3e-number-field>
 * ```
 *
 * @example
 * Use `min` and `max` to set the value bounds. `step` sets the interval between valid values and how much the step
 * buttons and Up and Down Arrow keys change the value. For example, with `min="0"` and `step="2"`, valid values
 * include 0, 2, 4, and so on. If omitted, `step` defaults to `1`.
 *
 * ```html
 * <m3e-number-field label="Quantity" value="2" min="0" max="10" step="2"></m3e-number-field>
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
 * Use `precision` to limit fractional digits and `min-fraction-digits` to control displayed trailing zeros.
 * An editable field commits a rounded value on blur. Step controls are disabled when the next step cannot satisfy
 * precision and bounds. Use `step="any"` to allow values without a step constraint.
 *
 * ```html
 * <m3e-number-field label="Amount" step="any" precision="2" min-fraction-digits="2" value="12.5"></m3e-number-field>
 * ```
 *
 * @example
 * Use `grouping` to format a value while displaying and editing it. The field submits the numeric value.
 *
 * ```html
 * <m3e-number-field label="Amount" grouping="auto" step="any" min-fraction-digits="2"
 *   name="amount" value="1234.5"></m3e-number-field>
 * ```
 *
 * @example
 * Override the locale's grouping and decimal separators.
 *
 * ```html
 * <m3e-number-field label="Amount" grouping="always" group-separator="_"
 *   decimal-separator="." step="any" value="1234.5"></m3e-number-field>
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
 * <m3e-number-field label="Required without marker" required hide-required-marker></m3e-number-field>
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
 * <m3e-number-field label="Price" prefix-text="$" suffix-text="USD" step="any" value="12.5"></m3e-number-field>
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
 * <form>
 *   <m3e-number-field label="Quantity" name="quantity" value="2" required clearable clear-label="Clear quantity"
 *     error-text="Enter a quantity"></m3e-number-field>
 *   <m3e-button variant="filled" type="submit">Submit</m3e-button>
 *   <m3e-button type="reset">Reset</m3e-button>
 * </form>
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
 * @slot show-secret-icon - Overrides the icon used to reveal secret content.
 * @slot hide-secret-icon - Overrides the icon used to conceal secret content.
 * @slot secret-loading-indicator - Renders in the visibility button while secret content is loading.
 * @attr value - The initial numeric value.
 * @attr min - The minimum allowed value.
 * @attr max - The maximum allowed value.
 * @attr step - The positive step interval, or `any`.
 * @attr grouping - Whether to use no grouping, locale-preferred grouping, or always group integer digits.
 * @attr group-separator - A custom grouping separator.
 * @attr decimal-separator - The decimal separator, or `default` to use the locale separator.
 * @attr precision - The maximum fractional digits accepted while editing, or `null` for unrestricted precision.
 * @attr min-fraction-digits - The minimum fractional digits displayed.
 * @attr name - The name used when submitting the associated form.
 * @attr label - The label of the field.
 * @attr placeholder - Text displayed when the input is empty.
 * @attr autocomplete - The native autocomplete hint forwarded to the input.
 * @attr inputmode - The virtual keyboard hint forwarded to the input.
 * @attr enterkeyhint - The virtual keyboard enter key hint forwarded to the input.
 * @attr required - Whether a value is required.
 * @attr readonly - Whether the input is read-only.
 * @attr disabled - Whether the field is disabled.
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
 * @attr variant - The appearance variant of the field.
 * @attr appearance - The visual treatment of the field.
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
 * @property secretMaskFormatter - A pure function that formats a concealed placeholder from the displayed value.
 *
 * @fires beforeinput - Dispatched before a user edit; canceling it prevents the edit when cancelable.
 * @fires input - Dispatched when the user edits, steps, clears, or commits a rounded value.
 * @fires change - Dispatched when the input commits a value change or a step button is activated.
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
@customElement("m3e-number-field")
export class M3eNumberFieldElement extends ImplicitSubmissionBlocker(
  SecretField(FormFieldPresentation(FormAssociated(Disabled(AttachInternals(LitElement))))),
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
      ::slotted([slot="increment-icon"]),
      ::slotted([slot="show-secret-icon"]),
      ::slotted([slot="hide-secret-icon"]) {
        width: 1em;
        font-size: var(--m3e-form-field-icon-size, 24px);
      }
      slot[name="clear-icon"],
      slot[name="decrement-icon"],
      slot[name="increment-icon"],
      slot[name="show-secret-icon"],
      slot[name="hide-secret-icon"] {
        --m3e-icon-size: var(--m3e-form-field-icon-size, 24px);
      }
      #secret-toggle {
        --m3e-icon-button-icon-size: var(--m3e-form-field-icon-size, 24px);
      }
    `,
    FormFieldLightDomStyle,
  ];

  /** @private */ #value?: number | null;
  /** @private */ #min?: number | null;
  /** @private */ #max?: number | null;
  /** @private */ #step?: number | "any";
  /** @private */ #customValidity = "";
  /** @private */ #stepping = false;
  /** @private */ #forwardGroupDeletion = false;
  /** @private */ #initializedInput?: HTMLInputElement;
  /** @private */ #secretDisplayValue = "";
  /** @private */ readonly #locale = new LocaleController(this);
  /** @private */ readonly #translation = new TranslationController(this, this.#locale, "numberField", {
    language: "en",
    messages: defaultNumberFieldMessages,
  });
  /** @private */ readonly #validationTranslation = new TranslationController(
    this,
    this.#locale,
    "numberFieldValidation",
    {
      language: "en",
      messages: {
        badInput: "Enter a number.",
        precision: (precision) => `Enter a number with no more than ${precision} fractional digits.`,
      },
    },
  );
  /** @private */ #displayLocale = "";
  /** @private */ #editingLocale?: string;
  /**
   * Base constructors can request an update before this class's private fields exist.
   * @private
   */
  #validityReady = false;

  constructor() {
    super();
    this.#validityReady = true;
    this.addEventListener("invalid", () => {
      if (this._secretEnabled) {
        this.renderRoot?.querySelector<M3eFormFieldElement>(".field")?.notifyControlStateChange(true);
      }
    });
  }

  /**
   * The numeric value, or `null` when empty or incomplete.
   * @default null
   */
  @property({ type: Number })
  get value(): number | null {
    return #value in this ? (this.#value ?? null) : null;
  }

  set value(value: number | null) {
    this.#value = value !== null && Number.isFinite(value) ? value : null;

    if (this.#inputElement) {
      if (!this.#inputElement.matches(":focus")) this.#editingLocale = undefined;
      this.#writeInputValue();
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
    return this.#min ?? null;
  }

  set min(value: number | null) {
    this.#min = value;
  }

  /**
   * The maximum allowed value, or `null` when unset.
   * @default null
   */
  @property({ type: Number })
  get max(): number | null {
    return this.#max ?? null;
  }

  set max(value: number | null) {
    this.#max = value;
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
    return this.#step ?? 1;
  }

  set step(value: number | "any") {
    this.#step = value;
  }

  /**
   * Whether to use no grouping, locale-preferred grouping, or always group integer digits.
   * @default "none"
   */
  @property({ useDefault: true }) grouping: NumberFieldGrouping = "none";

  /**
   * A custom single-character grouping separator.
   * @default ""
   */
  @property({ attribute: "group-separator", useDefault: true }) groupSeparator = "";

  /**
   * The decimal separator, or "default" to use the locale separator.
   * @default "default"
   */
  @property({ attribute: "decimal-separator", useDefault: true }) decimalSeparator = "default";

  /**
   * The maximum number of fractional digits accepted while editing, or `null` for unrestricted precision.
   * @default null
   */
  @property({ type: Number }) precision: number | null = null;

  /**
   * The minimum number of fractional digits shown.
   * @default null
   */
  @property({ type: Number, attribute: "min-fraction-digits" }) minFractionDigits: number | null = null;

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
  @property({ attribute: "clear-label" })
  get clearLabel(): string {
    return this.#translation.message("clear");
  }
  set clearLabel(value: string | null) {
    this.#translation.setOverride("clear", value);
  }

  /**
   * The accessible label of the decrement button.
   * @default "Decrease"
   */
  @property({ attribute: "decrement-label" })
  get decrementLabel(): string {
    return this.#translation.message("decrement");
  }
  set decrementLabel(value: string | null) {
    this.#translation.setOverride("decrement", value);
  }

  /**
   * The accessible label of the increment button.
   * @default "Increase"
   */
  @property({ attribute: "increment-label" })
  get incrementLabel(): string {
    return this.#translation.message("increment");
  }
  set incrementLabel(value: string | null) {
    this.#translation.setOverride("increment", value);
  }

  /** Whether the field is a candidate for constraint validation. */
  get willValidate(): boolean {
    this.#syncPendingValidity();
    return !this.disabled && !this.readonly && this[internals].willValidate;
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
    return this.disabled ? null : this.value === null ? "" : String(this.value);
  }

  /** @private */
  get #defaultNumericValue(): string | undefined {
    const value = this.getAttribute("value");
    if (value === null) return undefined;

    const number = Number(value);
    return Number.isFinite(number) ? String(number) : undefined;
  }

  /** @private */
  get #inputElement(): HTMLInputElement | undefined {
    return this.renderRoot?.querySelector<HTMLInputElement>("input") ?? undefined;
  }

  /** @private */
  get #input(): HTMLInputElement {
    if (this.isUpdatePending) this.performUpdate();
    this.renderRoot.querySelector("m3e-secret")?.ensureRendered();
    if (!this.#inputElement) throw new Error("The number field input is unavailable.");

    this.#configureInput(this.#inputElement);
    return this.#inputElement;
  }

  /** Clears an editable field, including an incomplete entry, and dispatches input followed by clear. */
  clear(): void {
    if (this.disabled || this.readonly || !this.#inputElement || (!this.#inputElement.value && !this.#hasBadInput))
      return;

    if (this._secretConcealed) this.focus();
    else this.#inputElement.focus();
    this.#inputElement.value = "";
    this.#inputElement.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true }));
    this.dispatchEvent(new Event("clear", { bubbles: true, composed: true }));
  }

  /** @inheritdoc */
  override focus(options?: FocusOptions): void {
    if (!this.isConnected) return;
    const input = this.#input;
    this.renderRoot.querySelector<M3eFormFieldElement>(".field")?.ensureRendered();
    if (this._secretConcealed) this.renderRoot.querySelector<HTMLElement>("#secret-toggle")?.focus(options);
    else input.focus(options);
  }

  /** @inheritdoc */
  override blur(): void {
    this.#inputElement?.blur();
    this.renderRoot.querySelector<HTMLElement>("#secret-toggle")?.blur();
  }

  /** @inheritdoc */
  override click(): void {
    this.#inputElement?.click();
  }

  /** Selects the contents of the input. */
  select(): void {
    this.#input.select();
  }

  /** Increments the value using the native step algorithm. */
  stepUp(count?: number): void {
    this.#stepProgrammatically(1, count);
  }

  /** Decrements the value using the native step algorithm. */
  stepDown(count?: number): void {
    this.#stepProgrammatically(-1, count);
  }

  /** Checks the field's validity and dispatches invalid when necessary. */
  checkValidity(): boolean {
    this.#syncPendingValidity();
    return this[internals].checkValidity();
  }

  /** Reports the field's validity and focuses the invalid control unless canceled. */
  reportValidity(): boolean {
    if (this.isUpdatePending) this.performUpdate();
    if (this.isConnected) {
      this.renderRoot.querySelector("m3e-secret")?.ensureRendered();
      this.renderRoot.querySelector<M3eFormFieldElement>(".field")?.ensureRendered();
    }
    this.#syncPendingValidity();
    return this[internals].reportValidity();
  }

  /** Sets a custom validity message; pass an empty string to clear it. */
  setCustomValidity(error: string): void {
    this.#customValidity = error;
    this.#syncValidity();
  }

  /** Called when the associated form is reset. */
  formResetCallback(): void {
    this.value = this[defaultValue] as number | null;
    if (this.#inputElement) this.#inputElement.value = "";
    this.#writeInputValue();
    this.requestUpdate();
    this.#syncValidity();
    this.renderRoot.querySelector<M3eFormFieldElement>(".field")?.resetControlState();
  }

  /** @inheritdoc */
  override connectedCallback(): void {
    super.connectedCallback();

    this.#syncValidity();
    if (this.#inputElement) this.requestUpdate();
  }

  /** @inheritdoc */
  override requestUpdate(name?: PropertyKey, oldValue?: unknown, options?: PropertyDeclaration): void {
    if (#validityReady in this && this.#validityReady) this.#normalizeFormattingOption(name);

    super.requestUpdate(name, oldValue, options);

    if (
      #validityReady in this &&
      this.#validityReady &&
      this.isConnected &&
      (name === "value" ||
        name === "min" ||
        name === "max" ||
        name === "step" ||
        name === "required" ||
        name === "readonly" ||
        name === "disabled" ||
        name === "error" ||
        name === "errorText")
    ) {
      this.#syncValidity();
    }
  }

  /** @inheritdoc */
  override attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    super.attributeChangedCallback(name, oldValue, newValue);

    if (oldValue !== newValue && (name === "inputmode" || name === "enterkeyhint")) {
      this.requestUpdate();
    }
  }

  /** @inheritdoc */
  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);

    const localeChanged = this.#displayLocale !== this.#locale.locale;
    this.#displayLocale = this.#locale.locale;

    if (this.#inputElement) {
      this.#configureInput(this.#inputElement);
    }

    if (
      (localeChanged && !this.#editingLocale && this.value !== null) ||
      changed.has("grouping") ||
      changed.has("groupSeparator") ||
      changed.has("decimalSeparator") ||
      changed.has("precision") ||
      changed.has("minFractionDigits")
    ) {
      this.#writeInputValue();
    }

    this.#syncValidity();
    if (this._secretEnabled && this.#inputElement) {
      const input = this.#inputElement;
      queueMicrotask(() => {
        if (!this.isConnected || !this._secretEnabled || this.#inputElement !== input) return;
        if (this.#secretDisplayValue !== input.value) {
          this.#secretDisplayValue = input.value;
          this.requestUpdate();
        }
      });
    }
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
        ${this.label ? html`<label slot="label" for="input">${this.label}</label>` : nothing}
        <slot name="prefix" slot="prefix"></slot>
        ${this.prefixText ? html`<span slot="prefix-text">${this.prefixText}</span>` : nothing}
        ${this._renderSecretControl(
          html`<input
            id="input"
            type="${this.#usesFormattedInput ? "text" : "number"}"
            role="${ifDefined(this.#usesFormattedInput ? "spinbutton" : undefined)}"
            aria-label="${ifDefined(this.label || undefined)}"
            value="${ifDefined(this.#defaultNumericValue)}"
            min="${ifDefined(this.min ?? undefined)}"
            max="${ifDefined(this.max ?? undefined)}"
            step="${this.step}"
            placeholder="${this.placeholder}"
            autocomplete="${this.autocomplete}"
            inputmode="${ifDefined(
              this.getAttribute("inputmode") ?? (this.#usesFormattedInput ? "decimal" : undefined),
            )}"
            enterkeyhint="${ifDefined(this.getAttribute("enterkeyhint") ?? undefined)}"
            ?required=${this.required}
            ?readonly=${this.readonly}
            ?disabled=${this.disabled}
            ?inert=${this._secretConcealed}
            @beforeinput=${this.#handleBeforeInput}
            @input=${this.#handleInput}
            @change=${this.#handleChange}
            @keydown=${this.#handleKeyDown}
            @select=${this.#handleSelect}
            @focus=${this.#handleFocus}
            @blur=${this.#handleBlur}
            @compositionend=${this.#handleCompositionEnd}
          />`,
          this.#secretDisplayValue,
        )}
        ${this.suffixText ? html`<span slot="suffix-text">${this.suffixText}</span>` : nothing}
        ${this.#renderClearButton()} ${this.#renderStepper()} ${this._renderSecretToggle()}
        <slot name="suffix" slot="suffix"></slot>
        ${this.hintText ? html`<span slot="hint">${this.hintText}</span>` : nothing}
        ${this.errorText ? html`<span slot="error">${this.errorText}</span>` : nothing}
      </m3e-form-field>
      <m3e-autofill for="input" @autofill=${this.#handleAutofill}></m3e-autofill>`;
  }

  /** @private */
  #renderClearButton(): unknown {
    if (
      !this.clearable ||
      (this.value === null && !this.#hasBadInput) ||
      this.disabled ||
      this.readonly ||
      this._secretConcealed
    ) {
      return nothing;
    }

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
  #renderStepper(): unknown {
    return html`<span class="stepper" slot="suffix">
      <m3e-icon-button
        aria-label="${this.decrementLabel}"
        lang="${ifDefined(this.#translation.language("decrement"))}"
        ?disabled=${this.disabled || this.readonly || this._secretConcealed || this.#stepCandidate(-1) === null}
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
        lang="${ifDefined(this.#translation.language("increment"))}"
        ?disabled=${this.disabled || this.readonly || this._secretConcealed || this.#stepCandidate(1) === null}
        @click=${this.#handleIncrement}
      >
        <slot name="increment-icon">
          <svg class="action-icon" viewBox="0 -960 960 960" fill="currentColor">
            <path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
          </svg>
        </slot>
      </m3e-icon-button>
    </span>`;
  }

  /** @private */
  #normalizeFormattingOption(name?: PropertyKey): void {
    if (name === "grouping" && !isNumberFieldGrouping(this.grouping)) {
      this.grouping = "none";
    }

    if (
      name === "precision" &&
      this.precision !== null &&
      (!Number.isInteger(this.precision) || this.precision < 0 || this.precision > 15)
    ) {
      this.precision = null;
    }

    if (
      name === "minFractionDigits" &&
      this.minFractionDigits !== null &&
      (!Number.isInteger(this.minFractionDigits) || this.minFractionDigits < 0 || this.minFractionDigits > 15)
    ) {
      this.minFractionDigits = null;
    }
  }

  /** @private */
  #configureInput(input: HTMLInputElement): void {
    const type = this.#usesFormattedInput ? "text" : "number";
    if (input.type !== type) input.type = type;

    const defaultValue = this.#defaultNumericValue;
    if (input.getAttribute("value") !== (defaultValue ?? null)) {
      if (defaultValue === undefined) input.removeAttribute("value");
      else input.setAttribute("value", defaultValue);
    }

    input.min = this.min === null ? "" : String(this.min);
    input.max = this.max === null ? "" : String(this.max);
    input.step = String(this.step);
    input.required = this.required;
    input.readOnly = this.readonly;
    input.disabled = this.disabled;

    if (this.#initializedInput !== input) {
      this.#initializedInput = input;
      this.#writeInputValue();
    }
  }

  /** @private */
  #syncPendingValidity(): void {
    if (this.isUpdatePending) this.performUpdate();

    this.#syncValidity();
  }

  /** @private */
  #syncValidity(): void {
    const nativeInput = this.#inputElement;
    if (nativeInput) this.#configureInput(nativeInput);

    const input = this.#createNumericInput();
    input.required = this.required;
    input.readOnly = this.readonly;
    input.disabled = this.disabled;

    const source = input.validity;
    const flags: ValidityStateFlags = {};
    for (const flag of [
      "badInput",
      "customError",
      "patternMismatch",
      "rangeOverflow",
      "rangeUnderflow",
      "stepMismatch",
      "tooLong",
      "tooShort",
      "typeMismatch",
      "valueMissing",
    ] as const) {
      if (source[flag]) flags[flag] = true;
    }

    let message = input.validationMessage;
    let messageLanguage: string | undefined;
    const customValidity = this.#customValidity || (this.error ? this.errorText : "");
    if (customValidity) {
      flags.customError = true;
      message = customValidity;
    }

    if (this.#hasBadInput) {
      flags.badInput = true;
      if (!message) {
        message = this.#validationTranslation.message("badInput");
        messageLanguage = this.#validationTranslation.value.language;
      }
    }

    const parsedInput = this.#usesFormattedInput && nativeInput ? this.#parseInput(nativeInput.value) : null;
    const fractionDigits = Math.max(
      parsedInput?.fractionDigits ?? 0,
      this.value === null ? 0 : this.#fractionDigits(this.value),
    );

    if (this.precision !== null && fractionDigits > this.precision) {
      flags.customError = true;
      if (!customValidity) {
        message = this.#validationTranslation.message("precision")(this.precision, this.#locale.locale);
        messageLanguage = this.#validationTranslation.value.language;
      }
    }

    nativeInput?.setCustomValidity(customValidity || (this.#usesFormattedInput ? message : ""));
    if (nativeInput) {
      setNativeValidationMessageLanguage(
        nativeInput,
        nativeInput.validationMessage === message ? messageLanguage : undefined,
      );
    }
    this[internals].setValidity(
      input.willValidate ? flags : {},
      input.willValidate ? message : "",
      (this._secretConcealed ? this.renderRoot?.querySelector<HTMLElement>("#secret-toggle") : nativeInput) ??
        undefined,
    );

    if (nativeInput) this.#syncInputAria(nativeInput);
  }

  /** @private */
  #syncInputAria(input: HTMLInputElement): void {
    if (this.#usesFormattedInput) {
      for (const [name, value] of [
        ["aria-valuemin", this.min],
        ["aria-valuemax", this.max],
        ["aria-valuenow", this.value],
        ["aria-valuetext", this.value === null ? null : this.#formatValue(this.value)],
      ] as const) {
        if (value === null) input.removeAttribute(name);
        else input.setAttribute(name, String(value));
      }
    } else {
      for (const name of ["aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext"]) {
        input.removeAttribute(name);
      }
    }
  }

  /** @private */
  #handleBeforeInput(e: InputEvent): void {
    e.stopPropagation();
    this.#forwardGroupDeletion = false;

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

    if (!e.defaultPrevented) this.#prepareNumericEdit(e);
  }

  /** @private */
  #handleInput(e: InputEvent): void {
    e.stopPropagation();
    this.#readInput();

    if (this.#usesFormattedInput && !e.isComposing) {
      this.#formatEditedInput();
      const input = this.#inputElement;
      if (this.#forwardGroupDeletion && e.inputType === "deleteContentForward" && input) {
        const start = input.selectionStart ?? 0;
        const group = [...this.#groupCharacters].find((character) => input.value.slice(start).startsWith(character));
        if (group) input.setSelectionRange(start + group.length, start + group.length);
      }
    }
    this.#forwardGroupDeletion = false;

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

    if (this.#usesFormattedInput && !this.disabled && !this.readonly) {
      if (this.#commitFormattedInput()) {
        this.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true }));
      }
    } else {
      this.#readInput();
    }

    this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  }

  /** @private */
  #handleAutofill(e: Event): void {
    e.stopPropagation();
    this.#readInput();
    if (this.#usesFormattedInput) this.#formatEditedInput();
  }

  /** @private */
  #readInput(): void {
    if (!this.#inputElement) return;

    const oldValue = this.value;
    const value = this.#usesFormattedInput
      ? this.#parseInput(this.#inputElement.value).value
      : this.#inputElement.valueAsNumber;
    this.#value = value === null || Number.isNaN(value) ? null : value;

    this.requestUpdate("value", oldValue);
    if (Object.is(oldValue, this.value)) this.requestUpdate();
    this.#syncValidity();
  }

  /** @private */
  #handleSelect(e: Event): void {
    e.stopPropagation();
    this.dispatchEvent(new Event("select", { bubbles: true, composed: true }));
  }

  /** @private */
  get #usesFormattedInput(): boolean {
    return (
      this.grouping !== "none" ||
      this.groupSeparator !== "" ||
      this.decimalSeparator !== "default" ||
      this.precision !== null ||
      this.minFractionDigits !== null
    );
  }

  /** @private */
  get #hasBadInput(): boolean {
    if (!this.#inputElement) return false;
    return this.#usesFormattedInput
      ? this.#parseInput(this.#inputElement.value).badInput
      : this.#inputElement.validity.badInput;
  }

  /** @private */
  #formatValue(value: number): string {
    const requestedMinimum = this.minFractionDigits ?? this.precision ?? 0;
    const minimumFractionDigits =
      this.precision === null ? requestedMinimum : Math.min(requestedMinimum, this.precision);
    const maximumFractionDigits = Math.max(
      minimumFractionDigits,
      this.precision ?? Math.min(100, this.#fractionDigits(value)),
    );
    const options: Intl.NumberFormatOptions = {
      useGrouping: this.grouping !== "none",
      minimumFractionDigits,
      maximumFractionDigits,
    };
    if (this.grouping !== "none") Reflect.set(options, "useGrouping", this.grouping);

    return new Intl.NumberFormat(this.#currentLocale, options)
      .formatToParts(value)
      .map((part) => {
        if (part.type === "group" && this.groupSeparator) return this.groupSeparator;
        if (part.type === "decimal" && this.decimalSeparator !== "default") return this.decimalSeparator;
        return part.value;
      })
      .join("");
  }

  /** @private */
  get #decimalCharacter(): string {
    if (this.decimalSeparator !== "default") return this.decimalSeparator;
    return (
      new Intl.NumberFormat(this.#currentLocale).formatToParts(1.1).find((part) => part.type === "decimal")?.value ??
      "."
    );
  }

  /** @private */
  get #groupCharacters(): Set<string> {
    const localeGroup = new Intl.NumberFormat(this.#currentLocale, { useGrouping: true })
      .formatToParts(12345)
      .find((part) => part.type === "group")?.value;

    return new Set(
      [localeGroup, this.groupSeparator].filter(
        (separator): separator is string => !!separator && separator !== this.#decimalCharacter,
      ),
    );
  }

  /** @private */
  #formatEditedInput(): void {
    const input = this.#inputElement;
    if (!input) return;

    const parsed = this.#parseInput(input.value);
    if (parsed.value === null || (this.precision !== null && parsed.fractionDigits > this.precision)) return;

    const original = input.value;
    const decimal = this.#decimalCharacter;
    const decimalIndex = original.indexOf(decimal);
    let formatted = this.#formatValue(parsed.value);

    if (decimalIndex !== -1) {
      const fraction = original.slice(decimalIndex + decimal.length);
      const formattedDecimal = formatted.indexOf(decimal);
      if (formattedDecimal === -1) formatted += decimal + fraction;
      else if (fraction.length > formatted.slice(formattedDecimal + decimal.length).length) {
        formatted += fraction.slice(formatted.slice(formattedDecimal + decimal.length).length);
      }
    }

    if (formatted === original) return;

    const groups = this.#groupCharacters;
    const isDecoration = (character: string) => groups.has(character) || /[\u061c\u200e\u200f]/.test(character);
    const mapPosition = (position: number): number => {
      if (decimalIndex !== -1 && position > decimalIndex) {
        const formattedDecimal = formatted.indexOf(decimal);
        const fractionOffset = [...original.slice(decimalIndex + decimal.length, position)].length;
        const fraction = [...formatted.slice(formattedDecimal + decimal.length)].slice(0, fractionOffset).join("");
        return formattedDecimal + decimal.length + fraction.length;
      }

      const count = [...original.slice(0, position)].filter((character) => !isDecoration(character)).length;
      if (!count) return 0;

      let seen = 0;
      let offset = 0;
      for (const character of formatted) {
        offset += character.length;
        if (!isDecoration(character) && ++seen === count) return offset;
      }
      return formatted.length;
    };

    const start = mapPosition(input.selectionStart ?? original.length);
    const end = mapPosition(input.selectionEnd ?? original.length);
    const direction = input.selectionDirection ?? undefined;
    input.value = formatted;
    input.setSelectionRange(start, end, direction);
  }

  /** @private */
  #parseInput(text: string): { value: number | null; badInput: boolean; fractionDigits: number; incomplete: boolean } {
    if (!text.trim()) return { value: null, badInput: false, fractionDigits: 0, incomplete: false };

    const parts = new Intl.NumberFormat(this.#currentLocale, { useGrouping: true }).formatToParts(-12345.6);
    const localeDecimal = parts.find((part) => part.type === "decimal")?.value ?? ".";
    const localeMinus = new Intl.NumberFormat(this.#currentLocale)
      .formatToParts(-1)
      .find((part) => part.type === "minusSign")?.value;
    const digitFormatter = new Intl.NumberFormat(this.#currentLocale, { useGrouping: false });
    const localizedDigits = new Map<string, string>();

    for (let digit = 0; digit <= 9; digit++) {
      const localized = digitFormatter.formatToParts(digit).find((part) => part.type === "integer")?.value;
      if (localized) localizedDigits.set(localized, String(digit));
    }

    let normalized = text.trim().replace(/[\u061c\u200e\u200f]/g, "");
    for (const [localized, digit] of localizedDigits)
      normalized = normalized.replace(new RegExp(this.#escapeRegExp(localized), "g"), digit);

    if (localeMinus) normalized = normalized.replace(new RegExp(this.#escapeRegExp(localeMinus), "g"), "-");

    const decimal = this.decimalSeparator === "default" ? localeDecimal : this.decimalSeparator;
    for (const separator of this.#groupCharacters) {
      normalized = normalized.replace(new RegExp(this.#escapeRegExp(separator), "g"), "");
    }

    if (decimal !== ".") normalized = normalized.replace(new RegExp(this.#escapeRegExp(decimal), "g"), ".");

    const fractionDigits = normalized.match(/\.(\d*)$/)?.[1]?.length ?? 0;
    const incomplete = /^[+-]?(?:\d*(?:\.\d*)?)$/.test(normalized) && !/\d/.test(normalized);
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized)) {
      return { value: null, badInput: true, fractionDigits, incomplete };
    }

    const value = Number(normalized);
    return Number.isFinite(value)
      ? { value, badInput: false, fractionDigits, incomplete: false }
      : { value: null, badInput: true, fractionDigits, incomplete: false };
  }

  /** @private */
  #fractionDigits(value: number): number {
    const [coefficient, exponentText] = String(Math.abs(value)).split("e");
    const digits = coefficient.split(".")[1]?.length ?? 0;
    return Math.max(0, digits - Number(exponentText ?? 0));
  }

  /** @private */
  #escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  /** @private */
  #writeInputValue(): void {
    if (!this.#inputElement) return;
    if (this.value === null) {
      if (!this.#hasBadInput || !this.#inputElement.matches(":focus")) this.#inputElement.value = "";
      return;
    }

    this.#inputElement.value = this.#usesFormattedInput ? this.#formatValue(this.value) : String(this.value);
  }

  /** @private */
  #createNumericInput(): HTMLInputElement {
    const input = this.ownerDocument.createElement("input");
    input.type = "number";
    if (this.min !== null) input.min = String(this.min);
    if (this.max !== null) input.max = String(this.max);
    input.step = String(this.step);
    if (this.#defaultNumericValue !== undefined) input.setAttribute("value", this.#defaultNumericValue);
    input.value = this.value === null ? "" : String(this.value);

    return input;
  }

  /** @private */
  #stepProgrammatically(direction: -1 | 1, count?: number): void {
    const input = this.#usesFormattedInput ? this.#createNumericInput() : this.#input;
    if (direction === 1) input.stepUp(count);
    else input.stepDown(count);

    this.value = Number.isNaN(input.valueAsNumber) ? null : input.valueAsNumber;
  }

  /** @private */
  #prepareNumericEdit(e: InputEvent): void {
    const input = this.#inputElement;
    let start = input?.selectionStart ?? 0;
    let end = input?.selectionEnd ?? start;
    let decimalCaret: number | undefined;

    if (this.#usesFormattedInput && input && !e.isComposing && !this.#stepping) {
      const decimal = this.#decimalCharacter;
      const decimalIndex = input.value.indexOf(decimal);
      const decimalEnd = decimalIndex + decimal.length;
      const backward = e.inputType === "deleteContentBackward";
      const forward = e.inputType === "deleteContentForward";
      if (
        e.cancelable &&
        decimalIndex !== -1 &&
        ((start === end && ((backward && start === decimalEnd) || (forward && start === decimalIndex))) ||
          ((backward || forward) && start === decimalIndex && end === decimalEnd))
      ) {
        const offset = backward ? decimalIndex : decimalEnd;
        const digit = backward ? [...input.value.slice(0, offset)].pop() : [...input.value.slice(offset)][0];
        if (!digit || !/\p{N}/u.test(digit)) {
          e.preventDefault();
          input.setSelectionRange(offset, offset);
          return;
        }
        start = backward ? offset - digit.length : offset;
        end = backward ? offset : offset + digit.length;
      } else if (start === end) {
        if (e.inputType === "insertText" && e.data && /^\p{N}+$/u.test(e.data)) {
          const zero = new Intl.NumberFormat(this.#currentLocale, { useGrouping: false })
            .formatToParts(0)
            .find((part) => part.type === "integer")!.value;
          const integerEnd = decimalIndex === -1 ? input.value.length : decimalIndex;
          if (input.value.slice(start, integerEnd) === zero && !/\p{N}/u.test(input.value.slice(0, start))) {
            end = start + zero.length;
          }
        }
        if (e.inputType === "insertText" && e.data === decimal && decimalIndex !== -1) {
          decimalCaret = decimalEnd;
        } else if (e.inputType === "insertText" && e.data && decimalIndex !== -1 && start > decimalIndex) {
          const fraction = input.value.slice(decimalIndex + decimal.length);
          const minimum = Math.min(this.minFractionDigits ?? this.precision ?? 0, this.precision ?? 15);
          const zero = new Intl.NumberFormat(this.#currentLocale, { useGrouping: false })
            .formatToParts(0)
            .find((part) => part.type === "integer")!.value;
          const remainder = input.value.slice(start);
          if (
            start < input.value.length &&
            ((this.precision !== null && fraction.length >= this.precision) ||
              (fraction.length >= minimum && [...remainder].every((character) => character === zero)))
          ) {
            end += [...remainder][0].length;
          }
        } else if (e.inputType === "deleteContentForward") {
          this.#forwardGroupDeletion = [...this.#groupCharacters].some((character) =>
            input.value.slice(start).startsWith(character),
          );
        }
      }

      if (backward && input.selectionStart === input.selectionEnd && decimalIndex !== -1) {
        const digit = [...input.value.slice(0, decimalIndex)].pop();
        const digitStart = decimalIndex - (digit?.length ?? 0);
        if (
          digit &&
          /\p{N}/u.test(digit) &&
          !/\p{N}/u.test(input.value.slice(0, digitStart)) &&
          ((start === end && start === decimalIndex) || (start === digitStart && end === decimalIndex))
        ) {
          const remaining = this.#parseInput(input.value.slice(0, digitStart) + input.value.slice(decimalIndex));
          if (remaining.value === 0 || remaining.incomplete) {
            start = 0;
            end = input.value.length;
          }
        }
      }
    }

    const rejected = decimalCaret === undefined && this.#shouldRejectInput(e, start, end);
    if (rejected || decimalCaret !== undefined) e.preventDefault();

    if (!rejected && this.#usesFormattedInput && input) {
      if (decimalCaret !== undefined) input.setSelectionRange(decimalCaret, decimalCaret);
      else if (start !== input.selectionStart || end !== input.selectionEnd) input.setSelectionRange(start, end);
    }
  }

  /** @private */
  #shouldRejectInput(e: InputEvent, start: number, end: number): boolean {
    if (this.#stepping || e.isComposing || !e.inputType.startsWith("insert") || !this.#inputElement) return false;
    const data = e.data ?? e.dataTransfer?.getData("text/plain");
    if (data === null || data === undefined) return false;

    const candidate = `${this.#inputElement.value.slice(0, start)}${data}${this.#inputElement.value.slice(end)}`;
    const parsed = this.#parseInput(candidate);
    if (this.#usesFormattedInput && parsed.badInput && !parsed.incomplete) return true;
    if (this.precision === null) return false;

    return /[eE]/.test(candidate) || parsed.fractionDigits > this.precision;
  }

  /** @private */
  #handleCompositionEnd(): void {
    if (this.#usesFormattedInput) {
      this.#readInput();
      this.#formatEditedInput();
    }
  }

  /** @private */
  get #currentLocale(): string {
    return this.#editingLocale ?? this.#locale.locale;
  }

  /** @private */
  #handleFocus(): void {
    this.#editingLocale ??= this.#locale.locale;
  }

  /** @private */
  #handleBlur(): void {
    const input = this.#inputElement;
    if (input && !this.disabled && !this.readonly) {
      if (!this.#usesFormattedInput) {
        // Chromium can display a trailing decimal even when the value is already canonical.
        const value = input.value;
        if (value !== "" && !input.validity.badInput) input.value = value;
      } else if (this.#commitFormattedInput()) {
        this.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true }));
        this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
      }
    }

    // Keep an incomplete entry in its original locale until it can be committed.
    if (this.#usesFormattedInput && this.#hasBadInput) return;

    const editingLocale = this.#editingLocale;
    this.#editingLocale = undefined;
    if (editingLocale && editingLocale !== this.#locale.locale) {
      if (this.value !== null) {
        this.#writeInputValue();
      }

      this.#syncValidity();
      this.requestUpdate();
    }
  }

  /** @private */
  #commitFormattedInput(): boolean {
    if (!this.#inputElement) return false;

    const oldValue = this.value;
    this.#readInput();

    if (this.value !== null) {
      this.#inputElement.value = this.#formatValue(this.value);
      this.#readInput();
    }

    return !Object.is(oldValue, this.value);
  }

  /** @private */
  #stepCandidate(direction: -1 | 1): number | null {
    const current = this.value ?? Number.NaN;
    if (
      !Number.isNaN(current) &&
      ((direction === -1 && this.min !== null && Number.isFinite(this.min) && current <= this.min) ||
        (direction === 1 && this.max !== null && Number.isFinite(this.max) && current >= this.max))
    ) {
      return null;
    }

    const candidate = this.#createNumericInput();
    if (this.step === "any") {
      candidate.step = "1";
      if (!Number.isNaN(current)) {
        // Use the current value as the step base without snapping arbitrary decimals.
        candidate.removeAttribute("min");
        candidate.removeAttribute("max");
        candidate.setAttribute("value", String(current));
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

    if (
      Number.isNaN(value) ||
      (this.precision !== null && this.#fractionDigits(value) > this.precision) ||
      candidate.validity.rangeUnderflow ||
      candidate.validity.rangeOverflow ||
      (this.step !== "any" && candidate.validity.stepMismatch) ||
      (value === this.value && !this.#hasBadInput)
    ) {
      return null;
    }

    return value;
  }

  /** @private */
  #stepByUser(direction: -1 | 1): void {
    if (this.disabled || this.readonly || this._secretConcealed) return;

    const input = this.#input;
    const value = this.#stepCandidate(direction);
    if (value === null) return;

    const beforeInput = new InputEvent("beforeinput", {
      bubbles: true,
      composed: true,
      cancelable: true,
      inputType: "insertText",
      data: String(value),
    });

    this.#stepping = true;
    let allowed: boolean;
    try {
      allowed = input.dispatchEvent(beforeInput);
    } finally {
      this.#stepping = false;
    }
    if (!allowed) return;

    input.value = this.#usesFormattedInput ? this.#formatValue(value) : String(value);
    input.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true }));
    input.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  }

  /** @inheritdoc */
  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    this._updateSecretState();
    if (this._secretConcealed && !this.disabled && this.#inputElement?.matches(":focus")) {
      this.renderRoot.querySelector<HTMLElement>("#secret-toggle")?.focus();
    }

    if (this.groupSeparator && [...this.groupSeparator].length !== 1) {
      throw new RangeError("The group separator must be a single character.");
    }

    if (this.decimalSeparator !== "default" && [...this.decimalSeparator].length !== 1) {
      throw new RangeError("The decimal separator must be 'default' or a single character.");
    }

    if (this.groupSeparator && this.groupSeparator === this.#decimalCharacter) {
      throw new RangeError("The group and decimal separators must be different.");
    }
  }

  /** @private */
  #handleKeyDown(e: KeyboardEvent): void {
    if (
      !e.defaultPrevented &&
      this.#usesFormattedInput &&
      !e.altKey &&
      !e.ctrlKey &&
      !e.metaKey &&
      (e.key === "ArrowUp" || e.key === "ArrowDown")
    ) {
      e.preventDefault();
      this.#stepByUser(e.key === "ArrowUp" ? 1 : -1);
    }

    handleImplicitSubmission(e, this);
  }

  /** @private */
  readonly #handleDecrement = () => this.#stepByUser(-1);

  /** @private */
  readonly #handleIncrement = () => this.#stepByUser(1);
}

interface M3eNumberFieldElementEventMap extends HTMLElementEventMap {
  input: InputEvent;
  clear: Event;
  revealing: Event;
  revealed: Event;
  concealed: Event;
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
