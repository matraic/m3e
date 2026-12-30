/* eslint-disable @typescript-eslint/no-unsafe-declaration-merging */
import { css, CSSResultGroup, html, LitElement, nothing, PropertyValues } from "lit";
import { property } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";

import {
  AttachInternals,
  commaSeparatedStringConverter,
  ConstraintValidation,
  customElement,
  defaultValidationMessageLanguage,
  defaultValue,
  Dirty,
  Disabled,
  FormAssociated,
  formValue,
  MutationController,
  ReadOnly,
  Required,
  Touched,
  validate,
  validationMessageLanguage,
  waitForUpdate,
} from "@m3e/web/core";

import { FormFieldPresentation } from "@m3e/web/form-field";
import {
  defaultInvalidValueMessage,
  LocaleController,
  LocalizedConstraintValidation,
  TranslationController,
} from "@m3e/web/core/i18n";
import { defaultSelectMessages, M3eSelectElement } from "@m3e/web/select";

import "@m3e/web/form-field";
import "@m3e/web/icon-button";
import "@m3e/web/select";

/**
 * A select with integrated form-field presentation.
 *
 * @description
 * The `m3e-dropdown` component combines `m3e-select` with `m3e-form-field`,
 * supports single and multiple selection, and participates in form submission and validation.
 *
 * @example
 * Use `m3e-option` to provide choices.
 *
 * ```html
 * <m3e-dropdown label="Fruit" name="fruit" value="apple">
 *   <m3e-option value="apple">Apple</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-dropdown>
 * ```
 *
 * @example
 * Use option icon slots to show icons in the list and selected value.
 *
 * ```html
 * <m3e-dropdown label="Location" value="home">
 *   <m3e-option value="home"><m3e-icon slot="icon" name="home"></m3e-icon>Home</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-dropdown>
 * <m3e-dropdown label="Locations" multi value="home,work">
 *   <m3e-option value="home"><m3e-icon slot="icon" name="home"></m3e-icon>Home</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-dropdown>
 * ```
 *
 * @example
 * Set `variant` to `outlined` or `filled`.
 *
 * ```html
 * <m3e-dropdown label="Outlined" variant="outlined">
 *   <m3e-option value="apple">Apple</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-dropdown>
 * <!-- Additional variants omitted for brevity -->
 * ```
 *
 * @example
 * Fields use the expressive appearance by default. Set `appearance="baseline"` to use the baseline treatment.
 *
 * ```html
 * <m3e-dropdown label="Fruit" appearance="baseline">
 *   <m3e-option value="apple">Apple</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-dropdown>
 * ```
 *
 * @example
 * Use an empty option to let users return to an empty selection.
 *
 * ```html
 * <m3e-dropdown label="Favorite fruit">
 *   <m3e-option value="">None</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-dropdown>
 * ```
 *
 * @example
 * Use `m3e-optgroup` to group related options.
 *
 * ```html
 * <m3e-dropdown label="Produce">
 *   <m3e-optgroup>
 *     <span slot="label">Fruit</span>
 *     <m3e-option value="apple">Apple</m3e-option>
 *     <!-- Additional items omitted for brevity -->
 *   </m3e-optgroup>
 *   <!-- Additional groups omitted for brevity -->
 * </m3e-dropdown>
 * ```
 *
 * @example
 * Use `multi` and option-level `selected` attributes for initial selections.
 *
 * ```html
 * <m3e-dropdown label="Toppings" multi>
 *   <m3e-option value="cheese" selected>Extra cheese</m3e-option>
 *   <m3e-option value="mushroom" selected>Mushroom</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-dropdown>
 * ```
 *
 * @example
 * Set `value` to a comma-separated list for multiple initial selections.
 *
 * ```html
 * <m3e-dropdown label="Toppings by value" multi value="cheese,mushroom">
 *   <m3e-option value="cheese">Extra cheese</m3e-option>
 *   <m3e-option value="mushroom">Mushroom</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-dropdown>
 * ```
 *
 * @example
 * Use `hide-selection-indicator` to hide the single-selection indicator.
 *
 * ```html
 * <m3e-dropdown label="Fruit without indicator" value="apple" hide-selection-indicator>
 *   <!-- Items omitted for brevity -->
 * </m3e-dropdown>
 * ```
 *
 * @example
 * Configure the floating label and supporting text.
 *
 * ```html
 * <m3e-dropdown label="Fruit" float-label="always"
 *   hint-text="Choose a favorite" hide-subscript="never">
 *   <!-- Items omitted for brevity -->
 * </m3e-dropdown>
 * ```
 *
 * @example
 * Use `hide-label` to visually hide a label while keeping it accessible.
 *
 * ```html
 * <m3e-dropdown label="Favorite fruit" hide-label>
 *   <!-- Items omitted for brevity -->
 * </m3e-dropdown>
 * ```
 *
 * @example
 * Use `required` for a required selection or `error` to apply a custom validity error.
 *
 * ```html
 * <m3e-dropdown label="Favorite fruit" required
 *   hint-text="Choose one" error-text="Choose a fruit">
 *   <m3e-option value="">None</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-dropdown>
 * <m3e-dropdown label="Delivery" value="express" error error-text="Express delivery is unavailable">
 *   <m3e-option value="express">Express</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-dropdown>
 * ```
 *
 * @example
 * Use `clearable` to provide a clear button.
 *
 * ```html
 * <m3e-dropdown label="Fruit" value="apple" clearable clear-label="Clear fruit">
 *   <!-- Items omitted for brevity -->
 * </m3e-dropdown>
 * ```
 *
 * @example
 * Use text adornments and the `prefix` and `suffix` slots for other content.
 *
 * ```html
 * <m3e-dropdown class="serving-dropdown" label="Serving" value="one" prefix-text="Per" suffix-text="/ day" clearable>
 *   <m3e-option value="one">One</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-dropdown>
 * <m3e-dropdown label="Meal">
 *   <m3e-icon slot="prefix" name="restaurant" aria-hidden="true"></m3e-icon>
 *   <!-- Items omitted for brevity -->
 * </m3e-dropdown>
 * ```
 *
 * ```css
 * .serving-dropdown {
 *   --m3e-form-field-prefix-text-trailing-space: 4px;
 * }
 * ```
 *
 * @example
 * Use `readonly` or `disabled` on the field, or disable individual options.
 *
 * ```html
 * <m3e-dropdown label="Read-only fruit" value="apple" readonly>
 *   <!-- Items omitted for brevity -->
 * </m3e-dropdown>
 * <m3e-dropdown label="Disabled fruit" value="apple" disabled>
 *   <!-- Items omitted for brevity -->
 * </m3e-dropdown>
 * <m3e-dropdown label="Unavailable fruit">
 *   <m3e-option value="apple" disabled>Apple</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-dropdown>
 * ```
 *
 * @example
 * Customize no-data feedback with `no-data-label` and the `no-data` slot.
 *
 * ```html
 * <m3e-dropdown label="City" no-data-label="Choose a country first"></m3e-dropdown>
 * <m3e-dropdown label="Office" no-data-label="No offices available">
 *   <span slot="no-data">No offices are currently available.</span>
 * </m3e-dropdown>
 * ```
 *
 * @example
 * Use a dropdown in a form.
 *
 * ```html
 * <form>
 *   <m3e-dropdown label="Toppings" name="topping" multi required>
 *     <m3e-option value="cheese" selected>Extra cheese</m3e-option>
 *     <!-- Additional items omitted for brevity -->
 *   </m3e-dropdown>
 *   <m3e-button variant="filled" type="submit">Submit</m3e-button>
 *   <m3e-button type="reset">Reset</m3e-button>
 * </form>
 * ```
 *
 * @example
 * Use `--md-sys-density-scale` to adjust the field and dropdown density.
 *
 * ```html
 * <m3e-dropdown label="Density -3" class="density-3">
 *   <!-- Items omitted for brevity -->
 * </m3e-dropdown>
 * <!-- Additional fields omitted for brevity -->
 * ```
 *
 * ```css
 * .density-3 {
 *   --md-sys-density-scale: -3;
 * }
 * ```
 *
 * @tag m3e-dropdown
 *
 * @slot - Renders the options and option groups.
 * @slot label - Overrides the label text.
 * @slot prefix - Renders content before the control.
 * @slot suffix - Renders content after the control.
 * @slot clear-icon - Overrides the clear icon.
 * @slot hint - Overrides the hint text.
 * @slot no-data - Renders content when there are no options to show.
 *
 * @attr value - The selected value(s).
 * @attr multi - Whether multiple options can be selected.
 * @attr name - The name that identifies the element when submitting the associated form.
 * @attr required - Whether a value is required for the element.
 * @attr readonly - Whether the element is read-only.
 * @attr disabled - Whether the element is disabled.
 * @attr label - The label of the field.
 * @attr variant - The appearance variant of the field.
 * @attr appearance - The visual treatment of the field.
 * @attr hide-label - Whether the label is visually hidden.
 * @attr hide-required-marker - Whether the required marker is hidden.
 * @attr hide-subscript - Whether subscript content is hidden.
 * @attr float-label - Whether the label floats always or only when necessary.
 * @attr prefix-text - Text rendered before the control.
 * @attr suffix-text - Text rendered after the select arrow.
 * @attr hint-text - Hint text displayed when the control is valid.
 * @attr error-text - Error text displayed when the control is invalid.
 * @attr error - Whether to apply error text as a custom validity error.
 * @attr clearable - Whether the field presents a button to clear its value.
 * @attr clear-label - The accessible label of the clear button.
 * @attr hide-selection-indicator - Whether to hide the selection indicator for single selection.
 * @attr hide-no-data - Whether to hide the menu when there are no options.
 * @attr no-data-label - The text announced and presented when there are no options.
 *
 * @fires beforeinput - Dispatched before the selected state changes.
 * @fires input - Dispatched when the selected state changes.
 * @fires change - Dispatched when the selected state changes.
 * @fires clear - Dispatched when the field is cleared.
 * @fires invalid - Dispatched when validation fails.
 * @fires toggle - Dispatched when the options menu opens or closes.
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
 * @cssprop --m3e-select-container-shape - The corner radius of the select container.
 * @cssprop --m3e-select-disabled-color - The text color when the select is disabled.
 * @cssprop --m3e-select-disabled-color-opacity - The opacity level applied to the disabled text color.
 * @cssprop --m3e-select-icon-size - The size of the dropdown arrow icon.
 * @cssprop --m3e-icon-button-icon-color - Clear button icon color.
 * @cssprop --m3e-icon-button-hover-icon-color - Clear button icon color on hover.
 * @cssprop --m3e-icon-button-focus-icon-color - Clear button icon color on focus.
 * @cssprop --m3e-icon-button-pressed-icon-color - Clear button icon color when pressed.
 */
@customElement("m3e-dropdown")
export class M3eDropdownElement extends FormFieldPresentation(
  Required(
    ReadOnly(
      Dirty(
        Touched(
          LocalizedConstraintValidation(
            ConstraintValidation(FormAssociated(Disabled(AttachInternals(LitElement), true, false))),
          ),
        ),
      ),
    ),
    false,
  ),
) {
  /** @inheritdoc */
  static override shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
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
    .action-icon,
    ::slotted([slot="clear-icon"]) {
      width: 1em;
      font-size: var(--m3e-form-field-icon-size, 24px);
    }
    slot[name="clear-icon"] {
      --m3e-icon-size: var(--m3e-form-field-icon-size, 24px);
    }
  `;

  /** @private */ private _value = new Array<string>();
  /** @private */ readonly #locale = new LocaleController(this);
  /** @private */ readonly #translation = new TranslationController(this, this.#locale, "dropdown", {
    language: "en",
    messages: { clear: "Clear" },
  });
  /** @private */ readonly #selectTranslation = new TranslationController(this, this.#locale, "select", {
    language: "en",
    messages: defaultSelectMessages,
  });
  /** @private */ #valueSet = false;
  /** @private */ #selectionInitialized = false;
  /** @private */ #defaultCaptured = false;
  /** @private */ #initialValue: string | readonly string[] | null = null;
  /** @private */ #reconciliationGeneration = 0;
  /** @private */ #resolvedValues = new Set<string>();
  /** @private */ #clearing = false;

  constructor() {
    super();
    this.addEventListener("invalid", () => {
      if (this.isUpdatePending) this.performUpdate();
      const field = this.shadowRoot?.querySelector("m3e-form-field");
      field?.ensureRendered();
      this.#syncValidity();
      field?.notifyControlStateChange(true);
    });

    new MutationController(this, {
      config: {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["value", "disabled"],
      },
      callback: () => this.#reconcileSelection(),
    });
  }

  /** @inheritdoc */
  override connectedCallback(): void {
    if (!this.#defaultCaptured) {
      this.#initialValue = this.value;
      this.#defaultCaptured = true;
    }
    super.connectedCallback();
  }

  /** @inheritdoc */
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#reconciliationGeneration++;
  }

  /**
   * Whether multiple options can be selected.
   * @default false
   */
  @property({ type: Boolean }) multi = false;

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
   * Whether to hide the selection indicator for single selection.
   * @default false
   */
  @property({ attribute: "hide-selection-indicator", type: Boolean }) hideSelectionIndicator = false;

  /**
   * Whether to hide the menu when there are no options.
   * @default false
   */
  @property({ attribute: "hide-no-data", type: Boolean }) hideNoData = false;

  /**
   * The text announced and presented when there are no options.
   * @default "No options"
   */
  @property({ attribute: "no-data-label" })
  get noDataLabel(): string {
    return this.#selectTranslation.message("noData");
  }
  set noDataLabel(value: string | null) {
    this.#selectTranslation.setOverride("noData", value);
  }

  /**
   * The selected value(s).
   * @default null
   */
  @property({ converter: commaSeparatedStringConverter })
  get value(): string | readonly string[] | null {
    if (!this._value?.length) return null;
    return this.multi ? [...this._value] : this._value[0];
  }
  set value(value: string | readonly string[] | null) {
    this.#valueSet = true;
    this.#reconciliationGeneration++;
    this._value = [...new Set(typeof value === "string" ? [value] : (value ?? []))];
    this.#resolvedValues = new Set([...this.#resolvedValues].filter((x) => this._value.includes(x)));
  }

  /** @inheritdoc @internal */
  override get [defaultValue]() {
    return this.#selectionInitialized ? this.#initialValue : super[defaultValue];
  }

  /** @inheritdoc @internal */
  override [validate](): ValidityStateFlags | undefined {
    const validity = super[validate]();
    if (validity || this.readOnly) return validity;
    return this.required && !this._value?.some((x) => x.length > 0) ? { valueMissing: true } : undefined;
  }

  /** @inheritdoc @internal */
  override get [formValue]() {
    const values = this.value;
    if (Array.isArray(values)) {
      const data = new FormData();
      for (const value of values) data.append(this.name, value);
      return data;
    }
    return typeof values === "string" ? values : null;
  }

  /** @inheritdoc */
  formResetCallback(): void {
    this.value = this[defaultValue] as string | readonly string[] | null;
    this.markAsPristine();
    this.markAsUntouched();
    this.shadowRoot?.querySelector("m3e-form-field")?.resetControlState();
  }

  /** @inheritdoc */
  override setCustomValidity(error: string): void {
    super.setCustomValidity(error);
    this.#syncValidity();
  }

  /** Clears the selection, focuses the control, and dispatches input, change, and clear events. */
  clear(): void {
    const select = this.shadowRoot?.querySelector("m3e-select");
    if (this.disabled || this.readOnly || !select || !this._value.length) return;

    // The inner select dispatches change when cleared; emit the field's events only once.
    this.#clearing = true;
    try {
      select.focus();
      select.clear();
      this.value = null;
      this.dispatchEvent(new Event("input", { bubbles: true }));
      this.dispatchEvent(new Event("change", { bubbles: true }));
      this.#syncValidity();
      this.shadowRoot?.querySelector("m3e-form-field")?.notifyControlStateChange(true);
      this.dispatchEvent(new Event("clear", { bubbles: true, composed: true }));
    } finally {
      this.#clearing = false;
    }
  }

  /** @inheritdoc */
  protected override updated(changedProperties: PropertyValues<this>): void {
    super.updated(changedProperties);

    if (changedProperties.get("multi") === true && !this.multi) {
      this.value = this._value[0] ?? null;
    }

    if ((["value", "multi", "readOnly", "disabled"] as const).some((x) => changedProperties.has(x))) {
      void this.#reconcileSelection();
    }

    if (changedProperties.has("error") || changedProperties.has("errorText") || (this.error && !this.errorText)) {
      if (this.error || changedProperties.get("error") === true) {
        this.setCustomValidity(this.error ? this.errorText || this.#defaultError : "");
      }
    }

    this.#syncValidity();
  }

  /** @inheritdoc */
  protected override render(): unknown {
    return html`<m3e-form-field
      class="field"
      variant="${this.variant}"
      appearance="${this.appearance}"
      ?hide-required-marker="${this.hideRequiredMarker}"
      hide-subscript="${this.hideSubscript}"
      float-label="${this.floatLabel}"
      ?hide-label=${this.hideLabel}
      ?error=${this.error}
    >
      <label id="field-label" slot="label" for="field"><slot name="label">${this.label}</slot></label>
      <slot name="prefix" slot="prefix"></slot>
      ${this.prefixText ? html`<span slot="prefix-text">${this.prefixText}</span>` : nothing}
      <m3e-select
        id="field"
        aria-labelledby="field-label"
        ?disabled="${this.disabled}"
        ?readonly="${this.readOnly}"
        ?required="${this.required}"
        ?multi="${this.multi}"
        ?hide-selection-indicator="${this.hideSelectionIndicator}"
        ?hide-no-data="${this.hideNoData}"
        no-data-label=${ifDefined(this.#selectTranslation.override("noData"))}
        @toggle=${this.#handleToggle}
        @beforeinput=${this.#handleBeforeInput}
        @input=${this.#handleInput}
        @change=${this.#handleChange}
      >
        <slot @slotchange=${this.#reconcileSelection} @state-change=${this.#handleOptionStateChange}></slot>
        <slot name="no-data" slot="no-data"
          ><span lang=${ifDefined(this.#selectTranslation.language("noData"))}>${this.noDataLabel}</span></slot
        >
      </m3e-select>
      ${this.suffixText ? html`<span slot="suffix-text">${this.suffixText}</span>` : nothing}
      ${this.#renderClearButton()}
      <slot name="suffix" slot="suffix"></slot>
      <slot name="hint" slot="hint">${this.hintText}</slot>
      <span slot="error" lang=${ifDefined(this.#errorLanguage)}
        >${this.error ? this.errorText || this.#defaultError : this.errorText || this.validationMessage}</span
      >
    </m3e-form-field>`;
  }

  /** @private */
  get #defaultError(): string {
    return this[defaultInvalidValueMessage];
  }

  /** @private */
  get #errorLanguage(): string | undefined {
    if (this.errorText) return undefined;
    return this.error ? this[defaultValidationMessageLanguage]("customError") : this[validationMessageLanguage];
  }

  /** @private */
  #renderClearButton(): unknown {
    if (!this.clearable || !this._value.some((x) => x.length > 0) || this.disabled || this.readOnly) return nothing;
    return html`<m3e-icon-button
      slot="suffix"
      aria-label=${this.clearLabel}
      lang=${ifDefined(this.#translation.language("clear"))}
      @pointerdown=${(e: PointerEvent) => e.preventDefault()}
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
  async #reconcileSelection(): Promise<void> {
    if (!this.isConnected || !this.shadowRoot) return;

    // Discard work started before a newer value or option change.
    const generation = ++this.#reconciliationGeneration;
    const options = [...this.querySelectorAll("m3e-option")];

    await Promise.all(
      options.map(async (option) => {
        await waitForUpdate(option);
        await Promise.all([option.valueReady, option.labelReady]);
      }),
    );
    if (generation !== this.#reconciliationGeneration || !this.isConnected) return;

    if (!this.#selectionInitialized) {
      if (!this.#valueSet) {
        const selected = options.filter((x) => x.selected && !x.disabled).map((x) => x.value);
        this.value = this.multi ? selected : (selected[0] ?? null);
        this.#initialValue = this.value;
      }
      this.#selectionInitialized = true;
    }

    const values = this.multi ? this._value : this._value.slice(0, 1);
    const enabledValues = new Set(options.filter((x) => !x.disabled).map((x) => x.value));
    // Preserve unmatched values for options that may arrive later, but remove unavailable resolved values.
    const retainedValues = values.filter((x) => !this.#resolvedValues.has(x) || enabledValues.has(x));
    if (retainedValues.length !== values.length) {
      this.value = this.multi ? retainedValues : (retainedValues[0] ?? null);
      return;
    }
    this.#resolvedValues = new Set(values.filter((x) => enabledValues.has(x)));

    const select = this.shadowRoot.querySelector("m3e-select");
    if (select) {
      // Apply the complete selection before option state-change events can observe it.
      options.forEach((option) => (option.selected = values.includes(option.value)));
      select.value = this.value;
      await waitForUpdate(select);
    }
    this.shadowRoot.querySelector("m3e-form-field")?.notifyControlStateChange();
  }

  /** @private */
  #syncValidity(): void {
    this.shadowRoot?.querySelector("m3e-select")?.setCustomValidity(this.validationMessage);
  }

  /** @private */
  #handleOptionStateChange(e: Event): void {
    if (!this.#selectionInitialized || !(e.target instanceof HTMLElement)) return;
    const options = [...this.querySelectorAll("m3e-option")];
    const option = options.find((x) => x === e.target);
    if (!option || option.selected === this._value.includes(option.value)) return;

    if (!this.multi && option.selected && !option.disabled) {
      options.forEach((x) => {
        if (x !== option) x.selected = false;
      });
    }

    const selected = options.filter((x) => x.selected && !x.disabled).map((x) => x.value);
    this.value = this.multi ? selected : (selected[0] ?? null);
  }

  /** @private */
  #handleToggle(e: ToggleEvent): void {
    e.stopPropagation();
    this.dispatchEvent(new ToggleEvent("toggle", { oldState: e.oldState, newState: e.newState }));
  }

  /** @private */
  #handleBeforeInput(e: Event): void {
    e.stopPropagation();
    if (!this.dispatchEvent(new Event("beforeinput", { bubbles: true, cancelable: true }))) e.preventDefault();
  }

  /** @private */
  #handleInput(e: Event): void {
    e.stopPropagation();
    this.value = (e.target as M3eSelectElement).value;
    this.dispatchEvent(new Event("input", { bubbles: true }));
  }

  /** @private */
  #handleChange(e: Event): void {
    e.stopPropagation();
    if (this.#clearing) return;
    this.value = (e.target as M3eSelectElement).value;
    this.#syncValidity();
    this.shadowRoot?.querySelector("m3e-form-field")?.notifyControlStateChange(true);
    this.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

interface M3eDropdownElementEventMap extends HTMLElementEventMap {
  clear: Event;
  toggle: ToggleEvent;
}

export interface M3eDropdownElement {
  addEventListener<K extends keyof M3eDropdownElementEventMap>(
    type: K,
    listener: (this: M3eDropdownElement, ev: M3eDropdownElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener<K extends keyof M3eDropdownElementEventMap>(
    type: K,
    listener: (this: M3eDropdownElement, ev: M3eDropdownElementEventMap[K]) => void,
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
    "m3e-dropdown": M3eDropdownElement;
  }
}
