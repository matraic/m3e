/* eslint-disable @typescript-eslint/no-unsafe-declaration-merging */
import { css, CSSResultGroup, html, LitElement, nothing, PropertyValues } from "lit";
import { property, query, state } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";

import {
  AttachInternals,
  Labelled,
  ConstraintValidation,
  Dirty,
  Disabled,
  FormAssociated,
  Required,
  ReadOnly,
  RequiredConstraintValidation,
  Touched,
  DesignToken,
  formValue,
  defaultValue,
  M3eFocusRingElement,
  scrollIntoViewIfNeeded,
  Role,
  Focusable,
  prefersReducedMotion,
  forcedColorsActive,
  deleteCustomState,
  addCustomState,
  setCustomState,
  customElement,
  MutationController,
  ReconnectedCallback,
  commaSeparatedStringConverter,
  waitForUpgrade,
} from "@m3e/web/core";

import { ListKeyManager, M3eLiveAnnouncer } from "@m3e/web/core/a11y";
import { DirectionalityController } from "@m3e/web/core/bidi";
import { LocaleController, LocalizedConstraintValidation, TranslationController } from "@m3e/web/core/i18n";

import type { M3eFormFieldElement, FormFieldControl } from "@m3e/web/form-field";

import {
  cloneWithOptionProperties,
  copyOptionProperties,
  M3eOptionElement,
  M3eOptionPanelElement,
} from "@m3e/web/option";

import { defaultSelectMessages } from "./SelectMessages";

/**
 * A form control that allows users to select a value from a set of predefined options.
 *
 * @description
 * The `m3e-select` component follows Material Design 3 principles and provides a comprehensive
 * selection interface for capturing user input. It supports both single and multiple selection modes,
 * customizable validation states, and accessible keyboard navigation. The component integrates seamlessly
 * with form field containers and dynamically positions its option list menu to ensure optimal viewport
 * visibility. Selection changes are communicated through standard form events, enabling predictable integration
 * with form submission and reactive state management systems.
 *
 * @example
 * Place a select and its options inside a form field.
 *
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="select">Favorite fruit</label>
 *   <m3e-select id="select">
 *     <m3e-option>Apples</m3e-option>
 *     <m3e-option>Oranges</m3e-option>
 *     <m3e-option>Bananas</m3e-option>
 *     <m3e-option>Grapes</m3e-option>
 *   </m3e-select>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Use option icon slots to show icons in the list and selected value.
 *
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="select-icons">Location</label>
 *   <m3e-select id="select-icons" value="home">
 *     <m3e-option value="home"><m3e-icon slot="icon" name="home"></m3e-icon>Home</m3e-option>
 *     <!-- Additional items omitted for brevity -->
 *   </m3e-select>
 * </m3e-form-field>
 * <m3e-form-field>
 *   <label slot="label" for="select-icons-multi">Locations</label>
 *   <m3e-select id="select-icons-multi" multi value="home,work">
 *     <m3e-option value="home"><m3e-icon slot="icon" name="home"></m3e-icon>Home</m3e-option>
 *     <!-- Additional items omitted for brevity -->
 *   </m3e-select>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Use an option with an empty value to represent no meaningful selection.
 *
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="select">Favorite fruit</label>
 *   <m3e-select id="select">
 *     <m3e-option value="">None</m3e-option>
 *     <m3e-option>Apples</m3e-option>
 *     <m3e-option>Oranges</m3e-option>
 *     <m3e-option>Bananas</m3e-option>
 *     <m3e-option>Grapes</m3e-option>
 *   </m3e-select>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Group options with `m3e-optgroup`; nested groups are not supported.
 *
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="select">Pokemon</label>
 *   <m3e-select id="select">
 *     <m3e-optgroup>
 *       <span slot="label">Grass</span>
 *       <m3e-option>Bulbasaur</m3e-option>
 *       <m3e-option>Oddish</m3e-option>
 *       <m3e-option>Bellsprout</m3e-option>
 *     </m3e-optgroup>
 *     <!-- Additional option groups omitted for brevity -->
 *   </m3e-select>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Use `multi` to allow multiple selections and `selected` to select options.
 *
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="select">Toppings</label>
 *   <m3e-select id="select" multi>
 *     <m3e-option selected>Extra cheese</m3e-option>
 *     <m3e-option selected>Mushroom</m3e-option>
 *     <!-- Additional option groups omitted for brevity -->
 *   </m3e-select>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Use `multi` and `value` to set multiple selected options; do not combine this with option-level `selected`.
 *
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="select">Toppings</label>
 *   <m3e-select id="select" multi value="extra-cheese,mushroom">
 *     <m3e-option value="extra-cheese">Extra cheese</m3e-option>
 *     <m3e-option value="mushroom">Mushroom</m3e-option>
 *     <!-- Additional option groups omitted for brevity -->
 *   </m3e-select>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Use `no-data-label` to set the empty-state text.
 *
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="select">City</label>
 *   <m3e-select id="select" no-data-label="Choose a country first"></m3e-select>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Use `disabled` on the select to disable the entire control.
 *
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="select">Favorite fruit</label>
 *   <m3e-select id="select" disabled>
 *     <m3e-option selected>Apples</m3e-option>
 *     <!-- Additional option groups omitted for brevity -->
 *   </m3e-select>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Use `disabled` on an individual option.
 *
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="select">Favorite fruit</label>
 *   <m3e-select id="select">
 *     <m3e-option disabled>Apples</m3e-option>
 *     <!-- Additional option groups omitted for brevity -->
 *   </m3e-select>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Use `required` to require a selection.
 *
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="select">Favorite fruit</label>
 *   <m3e-select id="select" required>
 *     <m3e-option value="">None</m3e-option>
 *     <m3e-option>Apples</m3e-option>
 *     <!-- Additional option groups omitted for brevity -->
 *   </m3e-select>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Apply a density scale of `-3` to the form field and the select panel using `panel-class`.
 *
 * ```html
 * <m3e-form-field class="density-3">
 *   <label slot="label" for="select">Density -3</label>
 *   <m3e-select id="select" panel-class="density-3">
 *     <!-- Options omitted for brevity -->
 *   </m3e-select>
 * </m3e-form-field>
 * <!-- Additional fields omitted for brevity -->
 * ```
 *
 * ```css
 * .density-3 {
 *   --md-sys-density-scale: -3;
 * }
 * ```
 *
 * @tag m3e-select
 *
 * @slot - Renders the options of the select.
 * @slot arrow - Renders the dropdown arrow.
 * @slot no-data - Renders content when there are no options to show.
 * @slot value - Replaces the selected value display, including option icons.
 *
 * @attr disabled - Whether the element is disabled.
 * @attr hide-no-data - Whether to hide the menu when there are no options to show.
 * @attr hide-selection-indicator - Whether to hide the selection indicator for single select options.
 * @attr multi - Whether multiple options can be selected.
 * @attr name - The name that identifies the element when submitting the associated form.
 * @attr no-data-label - The text announced and presented when there are no options to show.
 * @attr panel-class - Class or list of classes to be applied to the select's overlay panel.
 * @attr required - Whether the element is required.
 * @attr readonly - Whether the element is read-only.
 * @attr value - Selected value(s), single for single‑select or comma‑separated for multi‑select.
 *
 * @fires beforeinput - Dispatched before the selected state changes.
 * @fires input - Dispatched when the selected state changes.
 * @fires change - Dispatched when the selected state changes.
 * @fires toggle - Dispatched when the options menu opens or closes.
 *
 * @cssprop --m3e-form-field-font-size - The font size of the select control.
 * @cssprop --m3e-form-field-font-weight - The font weight of the select control.
 * @cssprop --m3e-form-field-line-height - The line height of the select control.
 * @cssprop --m3e-form-field-tracking - The letter spacing of the select control.
 * @cssprop --m3e-select-container-shape - The corner radius of the select container.
 * @cssprop --m3e-select-disabled-color - The text color when the select is disabled.
 * @cssprop --m3e-select-disabled-color-opacity - The opacity level applied to the disabled text color.
 * @cssprop --m3e-select-icon-size - The size of the dropdown arrow icon.
 * @cssprop --m3e-option-icon-size - The size of selected option icons.
 * @cssprop --m3e-option-icon-label-space - The spacing between selected option icons and their labels.
 */
@customElement("m3e-select")
export class M3eSelectElement
  extends ReconnectedCallback(
    Focusable(
      Labelled(
        RequiredConstraintValidation(
          Dirty(
            Touched(
              ReadOnly(
                Required(
                  LocalizedConstraintValidation(
                    ConstraintValidation(FormAssociated(Disabled(AttachInternals(Role(LitElement, "combobox"))))),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    ),
  )
  implements FormFieldControl
{
  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
    :host {
      display: inline-flex;
      vertical-align: middle;
      outline: none;
      position: relative;
      font-size: var(--m3e-form-field-font-size, ${DesignToken.typescale.standard.body.large.fontSize});
      font-weight: var(--m3e-form-field-font-weight, ${DesignToken.typescale.standard.body.large.fontWeight});
      line-height: var(--m3e-form-field-line-height, ${DesignToken.typescale.standard.body.large.lineHeight});
      letter-spacing: var(--m3e-form-field-tracking, ${DesignToken.typescale.standard.body.large.tracking});
      min-height: var(--m3e-form-field-line-height, ${DesignToken.typescale.standard.body.large.lineHeight});
      border-radius: var(--m3e-select-container-shape, ${DesignToken.shape.corner.extraSmall});
    }
    :host([hidden]) {
      display: none;
    }
    :host(:not(:disabled)) {
      cursor: pointer;
      -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
    }
    :host(:disabled) {
      color: color-mix(
        in srgb,
        var(--m3e-select-disabled-color, ${DesignToken.color.onSurface}) var(--m3e-select-disabled-color-opacity, 38%),
        transparent
      );
    }
    .options {
      display: none;
    }
    .base {
      flex: 1 1 auto;
      display: inline-flex;
      align-items: center;
      overflow: hidden;
    }
    .value-icon {
      display: inline-flex;
      vertical-align: middle;
      font-size: var(--m3e-option-icon-size, 20px);
      pointer-events: none;
    }
    .value-icon > * {
      flex: none;
      width: 1em;
      font-size: var(--m3e-option-icon-size, 20px) !important;
    }
    .value-icon.leading {
      margin-inline-end: var(--m3e-option-icon-label-space, ${DesignToken.measurement.space100});
    }
    .value-icon.trailing {
      margin-inline-start: var(--m3e-option-icon-label-space, ${DesignToken.measurement.space100});
    }
    slot[name="value"]:has(.value-icon) .value-label {
      vertical-align: middle;
    }
    .arrow-wrapper {
      display: flex;
      align-items: center;
      justify-content: center;
      margin-top: var(--_select-arrow-margin-top);
      color: var(--_select-arrow-color, inherit);
    }
    ::slotted([slot="arrow"]),
    .arrow {
      vertical-align: middle;
      width: 1em;
      height: 1em;
      font-size: var(--m3e-select-icon-size, 24px);
    }
    :host(:is(:state(--open), :--open)) .focus-ring {
      display: none;
    }
  `;

  /** @private */ static __nextId = 0;

  /** @private */ @state() private _pendingValue?: { value: string | readonly string[] | null };
  /** @private */ #initialValue?: { value: string | readonly string[] | null };

  /** @private */ private _options = new Array<M3eOptionElement>();
  /** @private */ #clone?: HTMLElement;

  /** @private */ #menu?: M3eOptionPanelElement;
  /** @private */ #noDataFallback?: HTMLElement;
  /** @private */ #menuShowTimeout?: ReturnType<typeof setTimeout>;
  /** @private */ #menuHideTimeout?: ReturnType<typeof setTimeout>;
  /** @private */ #reopenMenuOnClose = false;
  /** @private */ #ignoreKeyUp = false;
  /** @private */ #ignoreFocusVisible = false;
  /** @private */ readonly #directionality = new DirectionalityController(this);
  /** @private */ readonly #locale = new LocaleController(this);
  /** @private */ readonly #translations = new TranslationController(this, this.#locale, "select", {
    language: "en",
    messages: defaultSelectMessages,
  });

  /** @private */ readonly #id = `m3e-select-${M3eSelectElement.__nextId++}`;
  /** @private */ readonly #listId = `${this.#id}-list`;

  /** @private */ readonly #clickHandler = (e: Event) => this.#handleClick(e);
  /** @private */ readonly #keyDownHandler = (e: KeyboardEvent) => this.#handleKeyDown(e);
  /** @private */ readonly #keyUpHandler = (e: KeyboardEvent) => this.#handleKeyUp(e);
  /** @private */ readonly #menuToggleHandler = (e: ToggleEvent) => this.#handleMenuToggle(e);
  /** @private */ readonly #menuPointerDownHandler = (e: PointerEvent) => this.#handleMenuPointerDown(e);
  /** @private */ readonly #menuPointerUpHandler = (e: PointerEvent) => this.#handleMenuPointerUp(e);
  /** @private */ #menuPressedOption?: M3eOptionElement;

  /** @private */ private readonly _listKeyManager = new ListKeyManager<M3eOptionElement>()
    .withWrap()
    .withHomeAndEnd()
    .withPageUpAndDown()
    .withVerticalOrientation()
    .withTypeahead()
    .onActiveItemChange(() => {
      if (this._listKeyManager.activeItem) {
        this.#activateOption(this._listKeyManager.activeItem);
      }
    });

  /** @private */ @query(".focus-ring") private readonly _focusRing?: M3eFocusRingElement;

  /** @private */ readonly #mutationController = new MutationController(this, {
    target: null,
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
            target instanceof Element &&
            (target.closest('m3e-option > [slot="icon"], m3e-option > [slot="trailing-icon"]') !== null ||
              (record.attributeName === "slot" && target.parentElement instanceof M3eOptionElement) ||
              (record.attributeName === "lang" && target instanceof M3eOptionElement))
          );
        })
      ) {
        this.#handleMutation();
      }
    },
  });

  constructor() {
    super();
    this.#directionality.observe(() => this.#syncMenuContext());
    this.#locale.observe(() => this.#syncMenuContext());
  }

  /** The selected (enabled) value(s). */
  @property({ converter: commaSeparatedStringConverter, reflect: false })
  get value(): string | readonly string[] | null {
    if (this._pendingValue) {
      return Array.isArray(this._pendingValue.value) ? [...this._pendingValue.value] : this._pendingValue.value;
    }

    const values = this.selected.filter((x) => !x.disabled).map((x) => x.value);
    switch (values.length) {
      case 0:
        return null;
      case 1:
        return values[0];
      default:
        return values;
    }
  }
  set value(value: string | readonly string[] | null) {
    // If array, ensure array is copied.
    if (Array.isArray(value)) {
      value = [...value];
    }

    this._pendingValue = { value };
  }

  /**
   * Whether to hide the selection indicator for single select options.
   * @default false
   */
  @property({ attribute: "hide-selection-indicator", type: Boolean }) hideSelectionIndicator = false;

  /**
   * Whether to hide the menu when there are no options to show.
   * @default false
   */
  @property({ attribute: "hide-no-data", type: Boolean }) hideNoData = false;

  /**
   * The text announced and presented when there are no options to show.
   * @default "No options"
   */
  @property({ attribute: "no-data-label" })
  get noDataLabel(): string {
    return this.#translations.message("noData");
  }
  set noDataLabel(value: string | null) {
    this.#translations.setOverride("noData", value);
  }

  /**
   * Whether multiple options can be selected.
   * @default false
   */
  @property({ type: Boolean }) multi = false;

  /**
   * Class or list of classes to be applied to the select's overlay panel.
   * @default ""
   */
  @property({ attribute: "panel-class" }) panelClass = "";

  get #options(): readonly M3eOptionElement[] {
    return this._listKeyManager?.items ?? [];
  }

  get #selected(): readonly M3eOptionElement[] {
    return this.#options.filter((x) => x.selected);
  }

  /** The options that can be selected. */
  get options(): readonly M3eOptionElement[] {
    return this._options ?? [];
  }

  /** The selected option(s). */
  get selected(): readonly M3eOptionElement[] {
    return this.options.filter((x) => x.selected);
  }

  /** @inheritdoc @internal */
  override get [formValue]() {
    const values = this.value;
    if (Array.isArray(values)) {
      const data = new FormData();
      for (const value of values) {
        data.append(this.name, value);
      }
      return data;
    }
    return <string | null>values;
  }

  /** @inheritdoc @internal */
  override get [defaultValue]() {
    return this.#initialValue?.value ?? null;
  }

  /** @inheritdoc */
  get shouldLabelFloat(): boolean {
    return this.selected.filter((x) => !x.isEmpty).length > 0;
  }

  /** @private */
  get #formField(): M3eFormFieldElement | null {
    return this.closest("m3e-form-field");
  }

  /** @private */
  get #shouldShowMenu(): boolean {
    return this._options.length > 0 || (!this.hideNoData && this.noDataLabel.length > 0);
  }

  /** @inheritdoc */
  onContainerClick(): void {
    this.#ignoreFocusVisible = true;
    this.#toggleMenu();
    this.focus({ preventScroll: true });
  }

  /**
   * Clears the value of the element.
   * @param [restoreFocus=false] Whether to restore input focus.
   */
  clear(restoreFocus = false): void {
    const selected = this.#selected;
    const willChange = selected.length > 0;

    if (willChange) {
      selected.forEach((x) => {
        x.selected = false;
        this.#updateSelectionState(x);
      });
      this.requestUpdate();
    }

    this.#hideMenu();

    if (willChange) {
      this.dispatchEvent(new Event("change", { bubbles: true }));
    }

    if (restoreFocus) {
      this.focus();
    }
  }

  /** @inheritdoc */
  override connectedCallback(): void {
    super.connectedCallback();
    this.#initialValue ??= { value: this.value };

    this.ariaHasPopup = "listbox";
    this.ariaExpanded = "false";

    this.addEventListener("click", this.#clickHandler);
    this.addEventListener("keydown", this.#keyDownHandler);
    this.addEventListener("keyup", this.#keyUpHandler);
  }

  /** @inheritdoc */
  override reconnectedCallback(): void {
    super.reconnectedCallback();
    this.#initMutation();
  }

  /** @inheritdoc */
  override disconnectedCallback(): void {
    this.#removeMenu();

    super.disconnectedCallback();

    this.removeEventListener("click", this.#clickHandler);
    this.removeEventListener("keydown", this.#keyDownHandler);
    this.removeEventListener("keyup", this.#keyUpHandler);
  }

  /** @inheritdoc */
  protected override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);

    // Initialize options before rendering to avoid scheduling a second update.
    if (!this.hasUpdated) {
      this.#initMutation();
    }
  }

  /** @inheritdoc */
  protected override update(changedProperties: PropertyValues): void {
    // Clear the pending value before rendering to avoid scheduling a second update.
    if (changedProperties.has("_pendingValue") && this.options.length > 0) {
      this.#applyPendingValue();
    }

    super.update(changedProperties);

    if ((changedProperties.has("disabled") && this.disabled) || (changedProperties.has("readOnly") && this.readOnly)) {
      this.#hideMenu();
    }

    if (changedProperties.has("hideSelectionIndicator")) {
      this.#options.forEach((x) => setCustomState(x, "--hide-selection-indicator", this.hideSelectionIndicator));
    }

    this.#syncNoDataFallback();

    // Suppress the empty panel when its message is hidden or its label is empty.
    if (this.#menu && !this.#shouldShowMenu) {
      this.#hideMenu();
    }
  }

  /** @inheritdoc */
  protected override firstUpdated(_changedProperties: PropertyValues<this>): void {
    super.firstUpdated(_changedProperties);

    this._focusRing?.attach(this);

    if (this.#formField && this._focusRing) {
      this._focusRing.style.display = "none";
    }
  }

  /** @inheritdoc */
  protected override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    this.#formField?.notifyControlStateChange();
  }

  /** @inheritdoc */
  protected override render(): unknown {
    return html` <m3e-focus-ring class="focus-ring"></m3e-focus-ring>
      <div class="base">
        <m3e-text-overflow>
          <slot name="value">
            ${this.selected
              .filter((x) => !x.isEmpty)
              .map(
                (x, i) =>
                  html`${i > 0 ? html`<span class="value-label">,&#32;</span>` : nothing}${this.#renderValueIcon(
                      x,
                      "icon",
                    )}<span class="value-label" lang="${ifDefined(x.getAttribute("lang") ?? undefined)}"
                      >${x.label.trim()}</span
                    >${this.#renderValueIcon(x, "trailing-icon")}`,
              )}
          </slot>
        </m3e-text-overflow>
        <div class="arrow-wrapper" aria-hidden="true">
          <slot name="arrow">
            <svg class="arrow" viewBox="0 -960 960 960" fill="currentColor">
              <path d="M480-360 280-560h400L480-360Z" />
            </svg>
          </slot>
        </div>
      </div>
      <div class="options" aria-hidden="true" @state-change=${this.#handleOptionStateChange}>
        <slot></slot>
      </div>`;
  }

  /** @private */
  #renderValueIcon(option: M3eOptionElement, name: "icon" | "trailing-icon"): unknown {
    const nodes = option._cloneIcon(name);
    if (!nodes.length) return nothing;
    return html`<span class="value-icon ${name === "icon" ? "leading" : "trailing"}" aria-hidden="true" inert
      >${nodes}</span
    >`;
  }

  /** @private */
  #initMutation(): void {
    this.#mutationController.hostDisconnected();
    const slot = this.querySelector<HTMLSlotElement>("slot:not([name])");
    if (slot) {
      this.#mutationController.observe(slot);
      // Cloning a forwarded slot loses its assigned content, so copy that content into the panel clone.
      const noDataSlot = this.querySelector<HTMLSlotElement>("slot[slot='no-data']");
      if (noDataSlot) {
        this.#mutationController.observe(noDataSlot);
      }
    } else {
      this.#mutationController.observe(this);
    }
    this.#handleMutation();
  }

  /** @private */
  #handleOptionStateChange(e: Event): void {
    if (!(e.target instanceof M3eOptionElement)) return;
    e.stopImmediatePropagation();

    const index = this.options.indexOf(e.target);
    if (index == -1) return;

    const clone = this.#options[index];
    if (!clone) return;

    clone.disabled = e.target.disabled;

    if (clone.selected !== e.target.selected) {
      clone.selected = e.target.selected;
    }

    this.requestUpdate();

    this.#formField?.notifyControlValueChange();
  }

  /** @private */
  #handleMutation(): void {
    const previousCount = this._options.length;
    const slot = this.querySelector<HTMLSlotElement>("slot:not([name])");
    const slotted = slot?.assignedElements({ flatten: true });

    this.#clone = cloneWithOptionProperties(this);

    if (slotted) {
      const clonedSlot = this.#clone.querySelector<HTMLSlotElement>("slot:not([name])");
      if (clonedSlot) {
        clonedSlot.replaceWith(...slotted.map((x) => cloneWithOptionProperties(x)));
      }
    }

    const noDataSlot = this.querySelector<HTMLSlotElement>("slot[slot='no-data']");
    const clonedNoDataSlot = this.#clone.querySelector<HTMLSlotElement>("slot[slot='no-data']");
    if (noDataSlot && clonedNoDataSlot) {
      const noData = document.createElement("span");
      noData.slot = "no-data";
      noData.replaceChildren(...noDataSlot.assignedNodes({ flatten: true }).map((node) => node.cloneNode(true)));
      clonedNoDataSlot.replaceWith(noData);
    }

    const { added } = this._listKeyManager.setItems([...this.#clone.querySelectorAll("m3e-option")]);
    added.forEach((x) => {
      x.id = x.id || `${this.#id}-option-${this._listKeyManager.items.indexOf(x)}`;
      setCustomState(x, "--hide-selection-indicator", this.hideSelectionIndicator);
    });

    this._options = slotted
      ? slotted.flatMap((x) => (x instanceof M3eOptionElement ? [x] : [...x.querySelectorAll("m3e-option")]))
      : [...this.querySelectorAll("m3e-option")];

    this.#applyPendingValue();
    this.requestUpdate();

    this.#formField?.notifyControlStateChange();

    if (this.#menu) {
      this.#projectClone();
      setCustomState(this.#menu, "--no-data", this._options.length === 0);

      if (this._options.length === 0) {
        this.removeAttribute("aria-activedescendant");

        if (previousCount > 0 && this.noDataLabel) {
          this.#announceNoData();
        }
      } else if (previousCount === 0) {
        this._listKeyManager.setActiveItem(
          this.#selected.find((x) => !x.disabled) ?? this.#options.find((x) => !x.disabled),
        );
      }

      if (!this.#shouldShowMenu) {
        this.#hideMenu();
      }
    }
  }

  /** @private */
  #handleClick(e: Event): void {
    if (e.defaultPrevented || this.disabled || this.readOnly) return;
    this.#toggleMenu();
  }

  /** @private */
  #handleKeyDown(e: KeyboardEvent): void {
    if (e.defaultPrevented || this.disabled || this.readOnly) return;
    this.#ignoreFocusVisible = false;

    switch (e.key) {
      case " ":
      case "Enter":
        e.preventDefault();
        if (!this.multi) {
          if (this.#menu && this._listKeyManager.activeItem) {
            this.#selectOption(this._listKeyManager.activeItem);
          }
          if (this.#menu?.isOpen) {
            this.#hideMenuAfterSelection();
          } else {
            this.#showMenu();
          }
        } else if (!this.#menu) {
          this.#ignoreKeyUp = true;
          this.#toggleMenu();
        }

        break;

      case "Escape":
      case "Tab":
        this.#hideMenu();
        break;

      case "Down":
      case "ArrowDown":
        if (this.multi && !this.#menu) {
          this.#toggleMenu();
        } else {
          this._listKeyManager.onKeyDown(e);
          if (!this.#menu && this._listKeyManager.activeItem) {
            this.#selectOption(this._listKeyManager.activeItem);
          }
        }
        break;

      default:
        this._listKeyManager.onKeyDown(e);
        if (!this.multi && !this.#menu && this._listKeyManager.activeItem) {
          this.#selectOption(this._listKeyManager.activeItem);
        }
        break;
    }
  }

  /** @private */
  #handleKeyUp(e: KeyboardEvent): void {
    if (e.defaultPrevented || this.disabled || this.readOnly) return;

    if (this.#ignoreKeyUp) {
      this.#ignoreKeyUp = false;
      return;
    }

    switch (e.key) {
      case " ":
      case "Enter":
        if (!this.multi) return;
        e.preventDefault();
        if (this.#menu && this._listKeyManager.activeItem) {
          this.#selectOption(this._listKeyManager.activeItem);
        }
        break;
    }
  }

  /** @private */
  #handleMenuPointerDown(e: PointerEvent): void {
    this.#menuPressedOption = undefined;

    if (e.button === 2) return;
    // Prevent click to avoid stealing focus.
    e.preventDefault();
    e.stopImmediatePropagation();

    const option = <M3eOptionElement | undefined>(
      e.composedPath().find((x) => x instanceof HTMLElement && x.tagName === "M3E-OPTION")
    );

    if (option && !option.disabled) {
      this.#menuPressedOption = option;
    }
  }

  /** @private */
  #handleMenuPointerUp(e: PointerEvent): void {
    const pressedOption = this.#menuPressedOption;
    this.#menuPressedOption = undefined;

    if (e.button === 2) return;

    if (!pressedOption) return;

    const option = <M3eOptionElement | undefined>(
      e.composedPath().find((x) => x instanceof HTMLElement && x.tagName === "M3E-OPTION")
    );

    if (option === pressedOption) {
      this.#selectOption(option);
      this._listKeyManager.setActiveItem(option);
      if (this.multi) {
        this.requestUpdate();
      }
    }

    if (!this.multi) this.#hideMenuAfterSelection();
  }

  /** @private */
  #handleMenuToggle(e: ToggleEvent): void {
    if (!this.#menu) return;

    if (e.newState !== "closed") {
      const option = this.#selected.find((x) => !x.disabled) ?? this._listKeyManager.items.find((x) => !x.disabled);
      this._listKeyManager.setActiveItem(option);
      if (option) {
        scrollIntoViewIfNeeded(option, this.#menu, { block: "nearest", behavior: "instant" });
      }
      this.dispatchEvent(
        new ToggleEvent("toggle", {
          oldState: e.oldState,
          newState: e.newState,
        }),
      );
    } else {
      if (prefersReducedMotion()) {
        this.#destroyMenu(e);
      } else {
        // NOTE: use transitionend is preferred but doesn't fire when used here.
        // This is a workaround until that is fixed.
        setTimeout(() => this.#destroyMenu(e), 100);
      }
    }
  }

  /** @private */
  #removeMenu(): void {
    clearTimeout(this.#menuShowTimeout);
    this.#menuShowTimeout = undefined;
    this.#cancelMenuHide();
    this.#reopenMenuOnClose = false;
    if (!this.#menu) return;

    // Keep the generated fallback out of the clone so it is not mistaken for custom content.
    this.#noDataFallback?.remove();
    this.#noDataFallback = undefined;
    this.#clone?.replaceChildren(...this.#menu.childNodes);

    this.#menu.remove();
    this.#menu.removeEventListener("toggle", this.#menuToggleHandler);
    this.#menu.removeEventListener("pointerdown", this.#menuPointerDownHandler);
    this.#menu.removeEventListener("pointerup", this.#menuPointerUpHandler);
    this.#menu = undefined;

    this.ariaExpanded = "false";
    this.removeAttribute("aria-controls");
    this.removeAttribute("aria-activedescendant");

    deleteCustomState(this, "--open");
  }

  /** @private */
  #destroyMenu(e: ToggleEvent): void {
    if (!this.#menu) return;

    const reopen = this.#reopenMenuOnClose;
    this.#removeMenu();
    this.requestUpdate();

    this.#formField?.notifyControlStateChange();

    this.dispatchEvent(
      new ToggleEvent("toggle", {
        oldState: e.oldState,
        newState: e.newState,
      }),
    );

    if (reopen && this.isConnected) {
      this.#showMenu();
    }
  }

  /** @private */
  #toggleMenu(): void {
    if (this.disabled || this.readOnly) return;
    if (this.#menu && this.ariaExpanded !== "false") {
      this.#hideMenu();
    } else {
      this.#showMenu();
    }
  }

  /** @private */
  #showMenu(): void {
    this.#cancelMenuHide();
    if (this.disabled || this.readOnly) return;
    copyOptionProperties(this._options, this._listKeyManager.items);
    if (this.#menu) {
      // A collapsed panel can remain mounted until its closing animation finishes.
      this.#reopenMenuOnClose = this.ariaExpanded === "false";
      return;
    }

    // The panel's empty-state content is aria-hidden, even when it is visually displayed.
    if (this._options.length === 0 && this.noDataLabel) {
      this.#announceNoData();
    }

    if (!this.#shouldShowMenu) return;

    this.#locale.refresh();
    this.#menu = document.createElement("m3e-option-panel");
    this.#syncMenuContext();
    if (this.multi) {
      this.#menu.ariaMultiSelectable = "true";
    }

    this.#menu.id = this.#listId;

    if (this.panelClass) {
      for (const klass of this.panelClass
        .split(/\s+/)
        .map((d) => d.trim())
        .filter(Boolean)) {
        this.#menu.classList.add(klass);
      }
    }

    this.#menu.style.overflowX = "hidden";
    this.#menu.scrollStrategy = "reposition";
    this.#menu.fitAnchorWidth = true;
    this.#menu.addEventListener("toggle", this.#menuToggleHandler);
    this.#menu.addEventListener("pointerdown", this.#menuPointerDownHandler);
    this.#menu.addEventListener("pointerup", this.#menuPointerUpHandler);

    this.#projectClone();
    setCustomState(this.#menu, "--no-data", this._options.length === 0);

    // Keep the panel in the select's shadow root so ARIA references resolve.
    const root = this.getRootNode();
    const host =
      root instanceof ShadowRoot
        ? root
        : (this.closest("[popover]") ?? this.closest("dialog[open]") ?? this.closest("m3e-dialog") ?? document.body);

    host.appendChild(this.#menu);

    this.ariaExpanded = "true";
    this.setAttribute("aria-controls", this.#listId);
    this.#formField?.notifyControlStateChange();

    const menu = this.#menu;
    // Skip the deferred show if the menu was removed or the empty state was suppressed.
    this.#menuShowTimeout = setTimeout(() => {
      this.#menuShowTimeout = undefined;

      if (this.#menu !== menu) return;
      if (this.#shouldShowMenu) {
        menu.show(this, this.#formField?.menuAnchor);
        addCustomState(this, "--open");
      } else {
        this.#removeMenu();
        this.#formField?.notifyControlStateChange();
      }
    });
  }

  /** Synchronizes the detached panel's language and direction with the select. @private */
  #syncMenuContext(): void {
    this.#menu?.setInheritedContext(this.#locale.language, this.#directionality.direction);
  }

  /** @private */
  #projectClone(): void {
    if (!this.#clone || !this.#menu) return;

    const children = [...this.#clone.childNodes];
    this.#noDataFallback = undefined;

    if (!this.#clone.querySelector(":scope > [slot='no-data']")) {
      const noData = document.createElement("span");
      noData.slot = "no-data";
      noData.translate = false;

      const text = document.createElement("span");
      text.translate = true;
      noData.append(text);

      this.#noDataFallback = noData;
      this.#syncNoDataFallback();
      children.push(noData);
    }

    this.#menu.replaceChildren(...children);
  }

  /** @private */
  #syncNoDataFallback(): void {
    const text = this.#noDataFallback?.firstElementChild;
    if (!text) return;
    text.textContent = this.noDataLabel;
    const language = this.#translations.language("noData");
    if (language === undefined) text.removeAttribute("lang");
    else text.setAttribute("lang", language);
  }

  /** @private */
  #announceNoData(): void {
    M3eLiveAnnouncer.announce(
      this.noDataLabel,
      "polite",
      undefined,
      this.#translations.language("noData") ?? this.#locale.language ?? undefined,
    );
  }

  /** @private */
  #hideMenu(): void {
    this.#cancelMenuHide();
    this.#reopenMenuOnClose = false;
    if (!this.#menu) return;

    // A panel that has not opened yet will not emit a close event to clean itself up.
    if (this.#menuShowTimeout !== undefined) {
      this.#removeMenu();
      this.#formField?.notifyControlStateChange();
      return;
    }

    this.#menu.hide();
    deleteCustomState(this, "--open");
  }

  /** @private */
  #hideMenuAfterSelection(): void {
    this.#cancelMenuHide();
    if (prefersReducedMotion()) {
      this.#hideMenu();
      return;
    }

    const menu = this.#menu;
    this.#menuHideTimeout = setTimeout(() => {
      this.#menuHideTimeout = undefined;
      if (this.#menu === menu) this.#hideMenu();
    }, 150);
  }

  /** @private */
  #cancelMenuHide(): void {
    clearTimeout(this.#menuHideTimeout);
    this.#menuHideTimeout = undefined;
  }

  /** @private */
  #activateOption(option: M3eOptionElement): void {
    this.setAttribute("aria-activedescendant", option.id);
    if (this.#menu) {
      scrollIntoViewIfNeeded(option, this.#menu, { block: "nearest", behavior: "instant" });

      const focusVisible = !this.#ignoreFocusVisible && (this.matches(":focus-visible") || forcedColorsActive());

      this.#options.forEach((x) => {
        const active = x === option && focusVisible;
        if (active) {
          x.focusRing?.show();
          x.stateLayer?.show("focused");
        } else {
          x.focusRing?.hide();
          x.stateLayer?.hide("focused");
        }
      });
    }
  }

  /** @private */
  #updateSelectionState(clone: M3eOptionElement): void {
    const option = this._options[this._listKeyManager.items.indexOf(clone)];
    if (option) {
      option.selected = clone.selected;
    }
  }

  /** @private */
  #selectOption(option: M3eOptionElement): void {
    if (this.disabled || this.readOnly || option.disabled) return;
    const selected = this.multi ? !option.selected : true;
    if (option.selected === selected) return;

    if (this.dispatchEvent(new Event("beforeinput", { bubbles: true, cancelable: true }))) {
      option.selected = selected;
      this.#updateSelectionState(option);

      if (!this.multi) {
        this.#selected
          .filter((x) => x !== option)
          .forEach((x) => {
            x.selected = false;
            this.#updateSelectionState(x);
          });
      }

      this.requestUpdate();
      this.#formField?.notifyControlStateChange();

      this.dispatchEvent(new Event("input", { bubbles: true }));
      this.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  /** @private */
  async #applyPendingValue(): Promise<void> {
    if (!this._pendingValue || this.options.length === 0) return;
    const values =
      this._pendingValue.value === null
        ? null
        : !Array.isArray(this._pendingValue.value)
          ? [this._pendingValue.value]
          : this._pendingValue.value;

    this._pendingValue = undefined;

    if (values === null) {
      for (const option of this.options) {
        await waitForUpgrade(option);
        await option.valueReady;
        option.selected = false;
      }
    } else {
      for (const option of this.options) {
        await waitForUpgrade(option);
        await option.valueReady;

        option.selected = values.includes(option.value);
      }
    }
  }
}

interface M3eSelectElementEventMap extends HTMLElementEventMap {
  toggle: ToggleEvent;
}

export interface M3eSelectElement {
  addEventListener<K extends keyof M3eSelectElementEventMap>(
    type: K,
    listener: (this: M3eSelectElement, ev: M3eSelectElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;

  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;

  removeEventListener<K extends keyof M3eSelectElementEventMap>(
    type: K,
    listener: (this: M3eSelectElement, ev: M3eSelectElementEventMap[K]) => void,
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
    "m3e-select": M3eSelectElement;
  }
}
