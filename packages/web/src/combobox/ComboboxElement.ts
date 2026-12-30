/* eslint-disable @typescript-eslint/no-unsafe-declaration-merging */
import { css, CSSResultGroup, html, LitElement, nothing, PropertyValues } from "lit";
import { property } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { keyed } from "lit/directives/keyed.js";

import {
  AttachInternals,
  commaSeparatedStringConverter,
  ConstraintValidation,
  customElement,
  defaultValidationMessageLanguage,
  Dirty,
  Disabled,
  defaultValue,
  FormAssociated,
  formValue,
  handleImplicitSubmission,
  ReadOnly,
  Required,
  Touched,
  MutationController,
  SlotContentController,
  getTextContent,
  validate,
  validationMessageLanguage,
  waitForUpdate,
} from "@m3e/web/core";

import { FormFieldLightDomStyle, FormFieldPresentation } from "@m3e/web/form-field";
import {
  defaultInvalidValueMessage,
  LocaleController,
  LocalizedConstraintValidation,
  TranslationController,
} from "@m3e/web/core/i18n";

import {
  AutocompleteFilterMode,
  AutocompleteQueryEventDetail,
  defaultAutocompleteMessages,
  M3eAutocompleteElement,
} from "@m3e/web/autocomplete";

import { M3eOptionElement } from "@m3e/web/option";
import { InputChipSetChangeEventDetail, M3eInputChipElement, M3eInputChipSetElement } from "@m3e/web/chips";

import { ComboboxQueryEventDetail } from "./ComboboxQueryEventDetail";

import "@m3e/web/autocomplete";
import "@m3e/web/chips";
import "@m3e/web/form-field";
import "@m3e/web/icon-button";

/**
 * An autocomplete field with integrated form-field presentation.
 *
 * @description
 * The `m3e-combobox` component combines `m3e-form-field` with `m3e-autocomplete`
 * and an optional `m3e-input-chip-set`.
 * It supports free text or required option selection and participates in form submission and validation.
 * In multiple mode, adornments and the clear button align with the first chip row.
 *
 * @example
 * Enter text or select a single option.
 *
 * ```html
 * <m3e-combobox label="Fruit" name="fruit" value="apple">
 *   <m3e-option value="apple">Apple</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-combobox>
 * ```
 *
 * @example
 * Set `variant` to `outlined` or `filled`.
 *
 * ```html
 * <m3e-combobox label="Outlined">
 *   <!-- Items omitted for brevity -->
 * </m3e-combobox>
 * <m3e-combobox label="Filled" variant="filled">
 *   <!-- Items omitted for brevity -->
 * </m3e-combobox>
 * ```
 *
 * @example
 * Fields use the expressive appearance by default. Set `appearance="baseline"` to use the baseline treatment.
 *
 * ```html
 * <m3e-combobox label="Fruit" appearance="baseline">
 *   <m3e-option value="apple">Apple</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-combobox>
 * ```
 *
 * @example
 * Use `require-selection` to discard unmatched text on commit.
 *
 * ```html
 * <m3e-combobox label="Fruit" require-selection>
 *   <m3e-option value="apple">Apple</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-combobox>
 * ```
 *
 * @example
 * Use `multi` to display selected options and committed text as chips.
 *
 * ```html
 * <m3e-combobox label="Tags" name="tags" multi>
 *   <m3e-option value="design">Design</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-combobox>
 * ```
 *
 * @example
 * Use option icons in selected chips.
 *
 * ```html
 * <m3e-combobox label="Locations" multi value="home,work">
 *   <m3e-option value="home"><m3e-icon slot="icon" name="home"></m3e-icon>Home</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-combobox>
 * ```
 *
 * @example
 * Use `max-chips` to limit visible chips while the field is unfocused.
 *
 * ```html
 * <m3e-combobox label="Tags" multi max-chips="1" value="design,motion">
 *   <m3e-option value="design">Design</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-combobox>
 * ```
 *
 * @example
 * Use `m3e-optgroup` to group options under a label.
 *
 * ```html
 * <m3e-combobox label="Produce" require-selection>
 *   <m3e-optgroup>
 *     <span slot="label">Fruit</span>
 *     <m3e-option value="apple">Apple</m3e-option>
 *     <!-- Additional items omitted for brevity -->
 *   </m3e-optgroup>
 *   <!-- Additional groups omitted for brevity -->
 * </m3e-combobox>
 * ```
 *
 * @example
 * Set `filter` to choose how suggestions match the entered text.
 *
 * ```html
 * <m3e-combobox label="Fruit" filter="starts-with">
 *   <m3e-option value="apple">Apple</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-combobox>
 * ```
 *
 * @example
 * Assign a function to `filter` for custom matching.
 *
 * ```html
 * <m3e-combobox id="custom-filter" label="Fruit by value">
 *   <m3e-option value="apple">Apple</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-combobox>
 * ```
 *
 * ```js
 * const customFilter = document.querySelector("#custom-filter");
 * customFilter.filter = (option, term) =>
 *   option.value.toLocaleLowerCase().startsWith(term.toLocaleLowerCase());
 * ```
 *
 * @example
 * Use `auto-activate` to activate the first matching option.
 *
 * ```html
 * <m3e-combobox label="Fruit" auto-activate>
 *   <m3e-option value="apple">Apple</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-combobox>
 * ```
 *
 * @example
 * Listen for `query` to load options and customize loading and no-data feedback.
 *
 * ```html
 * <m3e-combobox id="lazy-fruit" label="Search fruit" filter="none"
 *   loading-label="Searching fruit" no-data-label="No fruit found">
 *   <span slot="loading">Searching for fruit...</span>
 *   <span slot="no-data">Try another fruit.</span>
 * </m3e-combobox>
 * ```
 *
 * ```js
 * const lazy = document.querySelector("#lazy-fruit");
 * const fruit = ["Apple", "Pear", "Orange"];
 * let timer;
 *
 * lazy.addEventListener("query", (e) => {
 *   clearTimeout(timer);
 *   lazy.querySelectorAll("m3e-option").forEach((option) => option.remove());
 *   lazy.loading = true;
 *   const term = e.detail.term.trim().toLocaleLowerCase();
 *   timer = setTimeout(() => {
 *     fruit.filter((name) => name.toLocaleLowerCase().includes(term)).forEach((name) => {
 *       const option = document.createElement("m3e-option");
 *       option.textContent = name;
 *       lazy.append(option);
 *     });
 *     lazy.loading = false;
 *   }, 600);
 * });
 * ```
 *
 * @example
 * Use `float-label` and `hint-text` to configure the label and supporting text.
 *
 * ```html
 * <m3e-combobox label="Fruit" placeholder="Choose a fruit" hint-text="Choose your favorite"
 *   float-label="always" hide-subscript="never">
 *   <m3e-option value="apple">Apple</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-combobox>
 * ```
 *
 * @example
 * Use `hide-label` to visually hide a label while keeping it accessible.
 *
 * ```html
 * <m3e-combobox label="Fruit" placeholder="Choose a fruit" hide-label>
 *   <m3e-option value="apple">Apple</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-combobox>
 * ```
 *
 * @example
 * Use `required` for a required value or `error` to apply a custom validity error.
 *
 * ```html
 * <m3e-combobox label="Fruit" required error-text="Choose a fruit">
 *   <m3e-option value="apple">Apple</m3e-option>
 *   <m3e-option value="pear">Pear</m3e-option>
 * </m3e-combobox>
 * <m3e-combobox label="Tag" value="unavailable" error error-text="This tag is unavailable">
 * </m3e-combobox>
 * ```
 *
 * @example
 * Use `clearable` to provide a clear button.
 *
 * ```html
 * <m3e-combobox label="Fruit" value="apple" clearable clear-label="Clear fruit">
 *   <m3e-option value="apple">Apple</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 *   <m3e-icon slot="clear-icon" name="close"></m3e-icon>
 * </m3e-combobox>
 * ```
 *
 * @example
 * Use `prefix-text` and `suffix-text` for text adornments.
 *
 * ```html
 * <m3e-combobox label="Serving unit" value="cup" prefix-text="Per" suffix-text="/ day" clearable>
 *   <m3e-option value="cup">Cup</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-combobox>
 * ```
 *
 * @example
 * Combine text adornments with wrapping chips and chip overflow.
 *
 * ```html
 * <m3e-combobox class="chip-adornments" label="Tags" multi clearable prefix-text="Tags:" suffix-text="selected"
 *   value="design,motion,accessibility,typography,color,layout,icons,interaction">
 *   <m3e-option value="design">Design</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-combobox>
 *
 * <m3e-combobox class="chip-adornments" label="Tags with overflow" multi clearable max-chips="3"
 *   prefix-text="Tags:" suffix-text="selected"
 *   value="design,motion,accessibility,typography,color,layout,icons,interaction">
 *   <!-- Items omitted for brevity -->
 * </m3e-combobox>
 * ```
 *
 * ```css
 * .chip-adornments {
 *   --m3e-form-field-width: 100%;
 *   --m3e-form-field-prefix-text-trailing-space: 4px;
 *   --m3e-form-field-suffix-text-leading-space: 4px;
 * }
 * ```
 *
 * @example
 * Use `readonly` or `disabled` on the field, or disable individual options.
 *
 * ```html
 * <m3e-combobox label="Read-only" multi readonly value="design">
 *   <m3e-option value="design">Design</m3e-option>
 * </m3e-combobox>
 * <m3e-combobox label="Disabled" disabled value="apple">
 *   <m3e-option value="apple">Apple</m3e-option>
 * </m3e-combobox>
 * <m3e-combobox label="Unavailable fruit" require-selection>
 *   <m3e-option value="apple" disabled>Apple</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-combobox>
 * ```
 *
 * @example
 * Configure text entry hints and length constraints.
 *
 * ```html
 * <m3e-combobox label="Code" inputmode="text" enterkeyhint="done"
 *   spellcheck="false" autocapitalize="characters" minlength="3" maxlength="12"></m3e-combobox>
 * ```
 *
 * @example
 * Use a combobox in a form.
 *
 * ```html
 * <form>
 *   <m3e-combobox label="Tags" name="tags" multi required value="design"
 *     error-text="Choose at least one tag">
 *     <m3e-option value="design">Design</m3e-option>
 *     <!-- Additional items omitted for brevity -->
 *   </m3e-combobox>
 *   <m3e-button variant="filled" type="submit">Submit</m3e-button>
 *   <m3e-button type="reset">Reset</m3e-button>
 * </form>
 * ```
 *
 * @example
 * Use `--md-sys-density-scale` to adjust the field and dropdown density.
 *
 * ```html
 * <m3e-combobox label="Fruit" class="density-3">
 *   <m3e-option value="apple">Apple</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-combobox>
 * ```
 * ```css
 * .density-3 {
 *   --md-sys-density-scale: -3;
 * }
 * ```
 *
 * @tag m3e-combobox
 *
 * @slot - Renders the selectable options and option groups.
 * @slot label - Overrides the label text.
 * @slot prefix - Renders content before the control.
 * @slot suffix - Renders content after the control.
 * @slot clear-icon - Overrides the default clear icon.
 * @slot hint - Overrides the hint text.
 * @slot error - Overrides the error text.
 * @slot no-data - Renders content when there are no matching options.
 * @slot loading - Renders content while options are loading.
 *
 * @attr multi - Whether multiple values can be selected.
 * @attr require-selection - Whether the user is required to make a selection.
 * @attr value - The selected value, or comma-separated values in multiple mode.
 * @attr placeholder - The placeholder text.
 * @attr clearable - Whether the field presents a button to clear its value.
 * @attr clear-label - The accessible label of the clear button.
 * @attr max-chips - Maximum number of chips displayed while the field is not focused.
 * @attr inputmode - The virtual keyboard hint forwarded to the input.
 * @attr enterkeyhint - The enter key hint forwarded to the input.
 * @attr spellcheck - The spellchecking setting forwarded to the input.
 * @attr autocapitalize - The capitalization hint forwarded to the input.
 * @attr minlength - Minimum length of a typed entry.
 * @attr maxlength - Maximum length of a typed entry.
 * @attr disabled - Whether the field is disabled.
 * @attr readonly - Whether the field is read-only.
 * @attr required - Whether at least one nonempty value is required.
 * @attr name - The name used when submitting the associated form.
 * @attr label - The label of the field.
 * @attr variant - The appearance variant of the field.
 * @attr appearance - The visual treatment of the field.
 * @attr hide-label - Whether the label is visually hidden.
 * @attr hide-required-marker - Whether the required marker is hidden.
 * @attr hide-subscript - Whether subscript content is hidden.
 * @attr float-label - Whether the label floats always or only when necessary.
 * @attr hint-text - Hint text displayed when the control is valid.
 * @attr error-text - Error text displayed when the control is invalid.
 * @attr error - Whether to apply error text as a custom validity error.
 * @attr prefix-text - Text rendered before the control.
 * @attr suffix-text - Text rendered after the control.
 * @attr hide-selection-indicator - Whether the selection indicator is hidden.
 * @attr auto-activate - Whether the first matching option is automatically activated.
 * @attr case-sensitive - Whether filtering is case sensitive.
 * @attr filter - The option filtering mode.
 * @attr loading - Whether options are being loaded.
 * @attr hide-no-data - Whether the menu is hidden when no options match.
 * @attr hide-loading - Whether the menu is hidden while loading.
 * @attr loading-label - Text presented and announced while loading.
 * @attr no-data-label - Text presented and announced when no options match.
 * @attr results-label - Text announced when matching options change.
 *
 * @fires beforeinput - Dispatched before a user edit. Cancel the event to prevent a cancelable edit.
 * @fires input - Dispatched when the user edits text or changes a selection.
 * @fires change - Dispatched when the user commits a different value.
 * @fires clear - Dispatched when the field is cleared.
 * @fires invalid - Dispatched when validation fails.
 * @fires toggle - Dispatched when the options menu opens or closes.
 * @fires query - Dispatched when the control requests options.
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
 */
@customElement("m3e-combobox")
export class M3eComboboxElement extends FormFieldPresentation(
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
  // Preserve HTMLElement's native reflected properties and enumerated spellcheck semantics.
  static override properties = {
    inputMode: { attribute: false, noAccessor: true },
    enterKeyHint: { attribute: false, noAccessor: true },
    spellcheck: { attribute: false, noAccessor: true },
    autocapitalize: { attribute: false, noAccessor: true },
  };

  /** @inheritdoc */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "inputmode", "enterkeyhint", "spellcheck", "autocapitalize"];
  }

  /** @inheritdoc */
  static override shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  /** The styles of the element. */
  static override styles: CSSResultGroup = [
    css`
      :host {
        display: inline-block;
        min-width: 0;
        vertical-align: middle;
        width: var(--m3e-form-field-width, 270px);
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
    `,
    FormFieldLightDomStyle,
  ];

  /** @private */ private _value = new Array<string>();
  /** @private */ #valueSet = false;
  /** @private */ #initialized = false;
  /** @private */ #defaultCaptured = false;
  /** @private */ #initialValue: string | readonly string[] | null = null;
  /** @private */ #generation = 0;
  /** @private */ #committedValue = "[]";
  /** @private */ #optionValues = new Set<string>();
  /** @private */ #editing = false;
  /** @private */ #clearing = false;
  /** @private */ readonly #locale = new LocaleController(this);
  /** @private */ readonly #translation = new TranslationController(this, this.#locale, "combobox", {
    language: "en",
    messages: { clear: "Clear" },
  });
  /** @private */ readonly #autocompleteTranslation = new TranslationController(this, this.#locale, "autocomplete", {
    language: "en",
    messages: defaultAutocompleteMessages,
  });
  /** @private */ #resultsLabel?: string | ((count: number) => string);
  /** @private */ #resultsTarget?: M3eAutocompleteElement;
  /** @private */ #forwardedResults?: string | ((count: number) => string);
  /** @private */ readonly #keyDownHandler = (e: KeyboardEvent) => this.#handleKeyDown(e);

  constructor() {
    super();

    new MutationController(this, {
      config: {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
      },
      callback: (records) => {
        if (
          records.length === 0 ||
          records.some((record) => {
            if (record.type !== "attributes") return true;
            const target = record.target;
            return (
              record.attributeName === "value" ||
              record.attributeName === "disabled" ||
              (target instanceof Element &&
                (target.closest('m3e-option > [slot="icon"]') !== null ||
                  (record.attributeName === "slot" && target.parentElement instanceof M3eOptionElement)))
            );
          })
        ) {
          this.#applyValueChange();
        }
      },
    });

    new SlotContentController(this, {
      slot: () => this.shadowRoot?.querySelector('slot[name="label"]'),
      config: { childList: true, subtree: true, characterData: true },
      callback: () => this.#syncLabels(),
    });
  }

  /** @internal */
  get blocksImplicitSubmission(): boolean {
    return true;
  }

  /** @inheritdoc */
  override connectedCallback(): void {
    if (!this.#defaultCaptured) {
      this.#initialValue = this.value;
      this.#defaultCaptured = true;
    }

    super.connectedCallback();
    this.addEventListener("keydown", this.#keyDownHandler);
  }

  /** @inheritdoc */
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#generation++;
    this.removeEventListener("keydown", this.#keyDownHandler);
  }

  /** @inheritdoc */
  override attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    super.attributeChangedCallback(name, oldValue, newValue);

    if (oldValue !== newValue && ["inputmode", "enterkeyhint", "spellcheck", "autocapitalize"].includes(name)) {
      this.requestUpdate();
    }
  }

  /**
   * The placeholder text.
   * @default ""
   */
  @property() placeholder = "";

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
   * Maximum number of chips displayed when not focused. All chips are displayed while focused.
   * @default null
   */
  @property({ attribute: "max-chips", type: Number }) maxChips: number | null = null;

  /**
   * The minimum typed entry length. A negative value leaves the minimum unset.
   * @default -1
   */
  @property({ attribute: "minlength", type: Number }) minLength = -1;

  /**
   * The maximum typed entry length. A negative value leaves the maximum unset.
   * @default -1
   */
  @property({ attribute: "maxlength", type: Number }) maxLength = -1;

  /**
   * Whether to hide the selection indicator.
   * @default false
   */
  @property({ attribute: "hide-selection-indicator", type: Boolean }) hideSelectionIndicator = false;

  /**
   * Whether the user is required to make a selection.
   * @default false
   */
  @property({ attribute: "require-selection", type: Boolean, reflect: true }) requireSelection = false;

  /**
   * Whether multiple options can be selected.
   * @default false
   */
  @property({ type: Boolean }) multi = false;

  /**
   * Whether the first option should be automatically activated.
   * @default false
   */
  @property({ attribute: "auto-activate", type: Boolean }) autoActivate = false;

  /**
   * Whether filtering is case sensitive.
   * @default false
   */
  @property({ attribute: "case-sensitive", type: Boolean }) caseSensitive = false;

  /**
   * Mode in which to filter options.
   * @default "contains"
   */
  @property() filter: AutocompleteFilterMode | ((option: M3eOptionElement, term: string) => boolean) = "contains";

  /**
   * Whether options are being loaded.
   * @default false
   */
  @property({ type: Boolean }) loading = false;

  /**
   * Whether to hide the menu when there are no options to show.
   * @default false
   */
  @property({ attribute: "hide-no-data", type: Boolean }) hideNoData = false;

  /**
   * Whether to hide the menu when loading options.
   * @default false
   */
  @property({ attribute: "hide-loading", type: Boolean }) hideLoading = false;

  /**
   * The text announced and presented when loading options.
   * @default "Loading..."
   */
  @property({ attribute: "loading-label" })
  get loadingLabel(): string {
    return this.#autocompleteTranslation.message("loading");
  }
  set loadingLabel(value: string | null) {
    this.#autocompleteTranslation.setOverride("loading", value);
  }

  /**
   * The text announced and presented when no options are available for the current term.
   * @default "No options"
   */
  @property({ attribute: "no-data-label" })
  get noDataLabel(): string {
    return this.#autocompleteTranslation.message("noData");
  }
  set noDataLabel(value: string | null) {
    this.#autocompleteTranslation.setOverride("noData", value);
  }

  /**
   * The text announced when available options change for the current term.
   * @default (count) => `${count} options`
   */
  @property({ attribute: "results-label" })
  get resultsLabel(): string | ((count: number) => string) {
    return (
      this.#resultsLabel ?? ((count) => this.#autocompleteTranslation.message("results")(count, this.#locale.locale))
    );
  }
  set resultsLabel(value: string | ((count: number) => string) | null) {
    const old = this.#resultsLabel;
    this.#resultsLabel = value ?? undefined;
    this.requestUpdate("resultsLabel", old);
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
    this.#generation++;
    this.#editing = false;
    this._value = [...new Set(typeof value === "string" ? [value] : (value ?? []))];
    this.#optionValues = new Set([...this.#optionValues].filter((x) => this._value.includes(x)));
    this.#committedValue = JSON.stringify(this._value);
  }

  /** @inheritdoc @internal */
  override get [defaultValue]() {
    return this.#initialized ? this.#initialValue : super[defaultValue];
  }

  /** @inheritdoc @internal */
  override [validate](): ValidityStateFlags | undefined {
    const validity = super[validate]();
    if (validity || this.readOnly) return validity;
    if (this.required && !this._value?.some((x) => x.length > 0)) return { valueMissing: true };

    const input = this.shadowRoot?.querySelector("input");
    if (input?.validity.tooShort) return { tooShort: true };
    if (input?.validity.tooLong) return { tooLong: true };

    return undefined;
  }

  /** @inheritdoc @internal */
  override get [formValue]() {
    const values = this.value;
    if (Array.isArray(values)) {
      if (!this.multi) {
        return values[0] ?? null;
      }

      const data = new FormData();
      for (const value of values) {
        data.append(this.name, value);
      }

      return data;
    }

    return typeof values === "string" ? values : null;
  }

  /** @inheritdoc */
  formResetCallback(): void {
    this.#editing = false;
    this.value = this[defaultValue] as string | readonly string[] | null;
    this.markAsPristine();
    this.markAsUntouched();
    this.#committedValue = JSON.stringify(this._value);

    const input = this.shadowRoot?.querySelector("input");
    if (input && this.multi) input.value = "";
  }

  /** @inheritdoc */
  override setCustomValidity(error: string): void {
    super.setCustomValidity(error);
    this.#syncValidity();
  }

  /**
   * Clears the value and pending text, focuses the control, and dispatches `input` followed by
   * `clear`. Also dispatches `change` when a committed value is removed, regardless of `clearable`.
   */
  clear(): void {
    const input = this.shadowRoot?.querySelector("input");
    if (this.disabled || this.readOnly || !input || (!this._value.length && !input.value)) return;

    const hadCommittedValue = this.#committedValue !== "[]";
    this.#clearing = true;

    try {
      input.focus();
      this.shadowRoot?.querySelector("m3e-autocomplete")?.clear();
      this.shadowRoot?.querySelectorAll("m3e-input-chip").forEach((x) => x.remove());

      if (hadCommittedValue) {
        this.#commit(null, true);
      } else {
        this.value = null;
        this.dispatchEvent(new Event("input", { bubbles: true }));
      }

      this.#syncValidity();
      this.shadowRoot?.querySelector("m3e-form-field")?.notifyControlStateChange();
      this.dispatchEvent(new Event("clear", { bubbles: true, composed: true }));
    } finally {
      this.#clearing = false;
    }
  }

  /** @inheritdoc */
  protected override updated(_changedProperties: PropertyValues<this>): void {
    super.updated(_changedProperties);

    if (_changedProperties.get("multi") === true && !this.multi) {
      this.value = this._value[0] ?? null;
    }

    if (
      _changedProperties.has("filter") &&
      typeof this.filter !== "function" &&
      !["contains", "starts-with", "ends-with", "none"].includes(this.filter)
    ) {
      this.filter = "contains";
    }

    if ((["value", "multi", "readOnly", "disabled"] as const).some((x) => _changedProperties.has(x))) {
      this.#applyValueChange();
    }

    if (_changedProperties.has("error") || _changedProperties.has("errorText") || (this.error && !this.errorText)) {
      if (this.error || _changedProperties.get("error") === true) {
        this.setCustomValidity(this.error ? this.errorText || this.#defaultError : "");
      }
    }

    this.#syncValidity();
    this.#syncLabels();
    const autocomplete = this.shadowRoot?.querySelector("m3e-autocomplete");
    if (autocomplete && (autocomplete !== this.#resultsTarget || this.#resultsLabel !== this.#forwardedResults)) {
      autocomplete.resultsLabel = this.#resultsLabel ?? null;
      this.#resultsTarget = autocomplete;
      this.#forwardedResults = this.#resultsLabel;
    }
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
        <label slot="label" for="field"><slot name="label">${this.label}</slot></label>
        <slot name="prefix" slot="prefix"></slot>
        ${this.prefixText ? html`<span slot="prefix-text">${this.prefixText}</span>` : nothing}
        ${this.multi ? this.#renderChipInput() : this.#renderTextInput()} ${this.#renderClearButton()}
        ${this.suffixText ? html`<span slot="suffix-text">${this.suffixText}</span>` : nothing}
        <slot name="suffix" slot="suffix"></slot>
        <slot name="hint" slot="hint">${this.hintText}</slot>
        <slot name="error" slot="error"
          ><span lang=${ifDefined(this.#errorLanguage)}
            >${this.error ? this.errorText || this.#defaultError : this.errorText || this.validationMessage}</span
          ></slot
        >
      </m3e-form-field>
      ${this.#renderAutocomplete()}`;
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
  #renderChipInput(): unknown {
    return html`<m3e-input-chip-set
      ?disabled="${this.disabled}"
      ?readonly="${this.readOnly}"
      aria-readonly="${this.readOnly}"
      ?required="${this.required}"
      max-chips=${ifDefined(this.maxChips ?? undefined)}
      @change=${this.#handleInputChangeSetChange}
    >
      <input
        id="field"
        slot="input"
        @input=${this.#handleChipInput}
        @invalid=${this.#handleInputInvalid}
        inputmode=${ifDefined(this.getAttribute("inputmode") ?? undefined)}
        enterkeyhint=${ifDefined(this.getAttribute("enterkeyhint") ?? undefined)}
        spellcheck=${ifDefined(this.getAttribute("spellcheck") ?? undefined)}
        autocapitalize=${ifDefined(this.getAttribute("autocapitalize") ?? undefined)}
        minlength=${ifDefined(this.minLength > -1 ? this.minLength : undefined)}
        maxlength=${ifDefined(this.maxLength > -1 ? this.maxLength : undefined)}
        ?readonly="${this.readOnly}"
        placeholder="${this.placeholder}"
        autocomplete="off"
      />
    </m3e-input-chip-set>`;
  }

  /** @private */
  #renderTextInput(): unknown {
    return html`<input
      id="field"
      @input=${this.#handleTextInput}
      @change=${this.#handleTextChange}
      @invalid=${this.#handleInputInvalid}
      inputmode=${ifDefined(this.getAttribute("inputmode") ?? undefined)}
      enterkeyhint=${ifDefined(this.getAttribute("enterkeyhint") ?? undefined)}
      spellcheck=${ifDefined(this.getAttribute("spellcheck") ?? undefined)}
      autocapitalize=${ifDefined(this.getAttribute("autocapitalize") ?? undefined)}
      minlength=${ifDefined(this.minLength > -1 ? this.minLength : undefined)}
      maxlength=${ifDefined(this.maxLength > -1 ? this.maxLength : undefined)}
      ?disabled="${this.disabled}"
      ?readonly="${this.readOnly}"
      ?required="${this.required}"
      placeholder="${this.placeholder}"
      autocomplete="off"
    />`;
  }

  /** @private */
  #renderAutocomplete(): unknown {
    // Recreate autocomplete when its target changes between an input and a chip set.
    return keyed(
      this.multi,
      html`<m3e-autocomplete
        for="field"
        ?required="${this.requireSelection}"
        ?auto-activate="${this.autoActivate}"
        ?case-sensitive="${this.caseSensitive}"
        ?loading="${this.loading}"
        ?hide-no-data="${this.hideNoData}"
        ?hide-loading="${this.hideLoading}"
        ?hide-selection-indicator="${this.hideSelectionIndicator}"
        no-data-label=${ifDefined(this.#autocompleteTranslation.override("noData"))}
        loading-label=${ifDefined(this.#autocompleteTranslation.override("loading"))}
        .filter=${this.filter}
        @toggle=${this.#handleToggle}
        @query=${this.#handleAutocompleteQuery}
        @change=${this.#handleAutocompleteChange}
      >
        <slot name="no-data" slot="no-data"
          ><span lang=${ifDefined(this.#autocompleteTranslation.language("noData"))}>${this.noDataLabel}</span></slot
        >
        <slot name="loading" slot="loading"
          ><span lang=${ifDefined(this.#autocompleteTranslation.language("loading"))}>${this.loadingLabel}</span></slot
        >
        <slot @slotchange=${this.#applyValueChange}></slot>
      </m3e-autocomplete>`,
    );
  }

  /** @private */
  #renderClearButton(): unknown {
    const hasValue = this._value.some((x) => x.length > 0) || !!this.shadowRoot?.querySelector("input")?.value;
    if (!this.clearable || !hasValue || this.disabled || this.readOnly) return nothing;

    return html`<m3e-icon-button
      slot="suffix"
      aria-label=${this.clearLabel}
      lang=${ifDefined(this.#translation.language("clear"))}
      @pointerdown=${this.#handleClearPointerDown}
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
  #handleClearPointerDown(e: PointerEvent): void {
    e.preventDefault();
  }

  /** @private */
  async #applyValueChange(): Promise<void> {
    if (!this.isConnected || !this.shadowRoot) return;

    // Ignore reconciliation started before a newer value or option change.
    const generation = ++this.#generation;
    const options = [...this.querySelectorAll("m3e-option")];

    await Promise.all(
      options.map(async (option) => {
        await waitForUpdate(option);
        await Promise.all([option.valueReady, option.labelReady]);
      }),
    );

    if (generation !== this.#generation || !this.isConnected) return;

    if (!this.#initialized) {
      if (!this.#valueSet) {
        const selected = options.filter((x) => x.selected && !x.disabled).map((x) => x.value);
        this.value = this.multi ? selected : (selected[0] ?? null);
        this.#initialValue = this.value;
      }

      this.#initialized = true;
    }

    const values = this.multi ? this._value : this._value.slice(0, 1);
    const enabledValues = new Set(options.filter((x) => !x.disabled).map((x) => x.value));
    const retainedValues = values.filter((x) => !this.#optionValues.has(x) || enabledValues.has(x));

    if (retainedValues.length !== values.length) {
      // Setting value resets editing; preserve it while removing unavailable options.
      const editing = this.#editing;
      this.value = this.multi ? retainedValues : (retainedValues[0] ?? null);
      this.#editing = editing;
      return;
    }

    // Only resolved values follow option lifecycle; unmatched values may still be loading.
    this.#optionValues = new Set(
      values.filter((x) => enabledValues.has(x) && (!this.#editing || this.#optionValues.has(x))),
    );

    if (!this.multi) {
      options.forEach((x) => {
        if (!this.#editing || !values.includes(x.value)) x.selected = !x.disabled && values.includes(x.value);
      });

      const input = this.shadowRoot.querySelector("input");
      const option = options.find((x) => x.value === values[0]);
      const display = option?.label ?? values[0] ?? "";

      if (input && !this.#editing && input.value !== display) input.value = display;
    } else {
      const set = this.shadowRoot.querySelector("m3e-input-chip-set");
      if (!set) return;

      await waitForUpdate(set);
      if (generation !== this.#generation) return;

      const chips = [...set.querySelectorAll("m3e-input-chip")];
      await Promise.all(chips.map((x) => x.valueReady));
      if (generation !== this.#generation) return;

      const retained = new Set<M3eInputChipElement>();
      for (const value of values) {
        const chip = chips.find((x) => x.value === value) ?? document.createElement("m3e-input-chip");
        const option = options.find((x) => x.value === value);
        const label = option?.label ?? value;

        chip.value = value;
        chip.removable = !this.readOnly && !this.disabled;
        chip.disabled = this.disabled;
        const labelNodes = [...chip.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE);
        if (labelNodes.map((node) => node.textContent).join("") !== label) {
          labelNodes.forEach((node) => node.remove());
          chip.appendChild(document.createTextNode(label));
        }
        chip._setOptionIcon(option);
        retained.add(chip);

        // Moving only when necessary preserves chip focus and removal listeners.
        const index = [...set.querySelectorAll("m3e-input-chip")].indexOf(chip);
        if (index !== retained.size - 1) {
          set.insertBefore(chip, set.querySelectorAll("m3e-input-chip")[retained.size - 1] ?? null);
        }
      }

      chips.filter((x) => !retained.has(x)).forEach((x) => x.remove());
    }

    this.shadowRoot.querySelector("m3e-form-field")?.notifyControlStateChange();
  }

  /** @private */
  #syncValidity(): void {
    const control = this.shadowRoot?.querySelector("m3e-input-chip-set, input");

    if (control instanceof HTMLInputElement || control instanceof M3eInputChipSetElement) {
      control.setCustomValidity(this.validationMessage);
    }
  }

  /** @private */
  #syncLabels(): void {
    if (!this.multi) return;

    const label = this.shadowRoot?.querySelector("label");
    const text = label ? getTextContent(label, true) : this.label;
    const set = this.shadowRoot?.querySelector("m3e-input-chip-set");
    const input = this.shadowRoot?.querySelector("input");

    if (set) set.ariaLabel = text || null;
    if (input) input.ariaLabel = text || null;
  }

  /** @private */
  #commit(value: string | readonly string[] | null, emitInput = false, deferChange = false): void {
    this.#editing = false;
    const previous = this.#committedValue;
    this.value = value;
    const committed = JSON.stringify(this._value);

    if (committed !== previous) {
      if (emitInput) this.dispatchEvent(new Event("input", { bubbles: true }));

      const dispatchChange = () => {
        if (this.isConnected && this.#committedValue === committed) {
          this.dispatchEvent(new Event("change", { bubbles: true }));
        }
      };

      // Clearing autocomplete selection can occur inside the native input listener.
      if (deferChange) setTimeout(dispatchChange);
      else dispatchChange();
    }
  }

  /** @private */
  #handleTextInput(): void {
    this.#editing = true;

    if (!this.requireSelection) {
      this.#optionValues.clear();
      const committed = this.#committedValue;
      const input = this.shadowRoot?.querySelector("input");

      // Keep the last committed value while exposing free text as the current value.
      this.value = input?.value || null;
      this.#editing = true;
      this.#committedValue = committed;
    }

    this.requestUpdate();
  }

  /** @private */
  #handleChipInput(): void {
    this.requestUpdate();
  }

  /** @private */
  #handleInputInvalid(e: Event): void {
    e.stopPropagation();

    if (!this.dispatchEvent(new Event("invalid", { cancelable: true }))) e.preventDefault();
  }

  /** @private */
  #handleTextChange(e: Event): void {
    e.stopPropagation();

    // Autocomplete reconciles required selection in its own native change listener.
    queueMicrotask(() => {
      const autocomplete = this.shadowRoot?.querySelector("m3e-autocomplete");
      const input = this.shadowRoot?.querySelector("input");
      if (!input || this.disabled || this.readOnly || this.#clearing) return;

      let value = input.value || null;
      if (autocomplete?.selected?.label === input.value) {
        value = autocomplete.value;
      } else if (this.requireSelection) {
        value = null;
      }

      this.#commit(value);
    });
  }

  /** @private */
  #handleKeyDown(e: KeyboardEvent): void {
    if (this.disabled || e.defaultPrevented || e.isComposing) return;

    const input = this.shadowRoot?.querySelector("input");
    if (this.multi && e.key === "Enter" && input?.value && !this.readOnly) {
      e.preventDefault();
      input.dispatchEvent(new Event("change", { bubbles: true }));
    } else {
      handleImplicitSubmission(e, this);
    }
  }

  /** @private */
  #handleToggle(e: ToggleEvent): void {
    e.stopPropagation();

    this.dispatchEvent(new ToggleEvent("toggle", { oldState: e.oldState, newState: e.newState }));
  }

  /** @private */
  #handleAutocompleteQuery(e: CustomEvent<AutocompleteQueryEventDetail>): void {
    e.stopPropagation();

    this.dispatchEvent(
      new CustomEvent<ComboboxQueryEventDetail>("query", {
        detail: { term: e.detail.term },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** @private */
  #handleAutocompleteChange(e: Event): void {
    e.stopPropagation();
    if (this.multi || this.disabled || this.readOnly || this.#clearing) return;

    const autocomplete = this.shadowRoot?.querySelector("m3e-autocomplete");
    const input = this.shadowRoot?.querySelector("input");
    const value = autocomplete?.value ?? (this.requireSelection ? null : input?.value || null);

    this.#commit(value, !!autocomplete?.selected, !autocomplete?.selected);
  }

  /** @private */
  #handleInputChangeSetChange(e: CustomEvent<InputChipSetChangeEventDetail>): void {
    e.stopPropagation();
    if (!e.detail || this.disabled || this.readOnly || this.#clearing) return;

    this.#commit(
      (e.target as M3eInputChipSetElement).chips.map((x) => x.value),
      true,
    );
  }
}

interface M3eComboboxElementEventMap extends HTMLElementEventMap {
  clear: Event;
  toggle: ToggleEvent;
  query: CustomEvent<AutocompleteQueryEventDetail>;
}

export interface M3eComboboxElement {
  addEventListener<K extends keyof M3eComboboxElementEventMap>(
    type: K,
    listener: (this: M3eComboboxElement, ev: M3eComboboxElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;

  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;

  removeEventListener<K extends keyof M3eComboboxElementEventMap>(
    type: K,
    listener: (this: M3eComboboxElement, ev: M3eComboboxElementEventMap[K]) => void,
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
    "m3e-combobox": M3eComboboxElement;
  }
}
