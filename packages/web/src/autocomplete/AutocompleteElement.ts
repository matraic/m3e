/* eslint-disable @typescript-eslint/no-unsafe-declaration-merging */
import { css, CSSResultGroup, html, LitElement, PropertyValues } from "lit";
import { property } from "lit/decorators.js";

import {
  HtmlFor,
  prefersReducedMotion,
  scrollIntoViewIfNeeded,
  forcedColorsActive,
  setCustomState,
  deleteCustomState,
  addCustomState,
  customElement,
  MutationController,
  ReconnectedCallback,
  waitForUpdate,
} from "@m3e/web/core";

import { ListKeyManager, M3eLiveAnnouncer } from "@m3e/web/core/a11y";
import { DirectionalityController } from "@m3e/web/core/bidi";
import { LocaleController, TranslationController } from "@m3e/web/core/i18n";

import {
  cloneWithOptionProperties,
  copyOptionProperties,
  M3eOptGroupElement,
  M3eOptionElement,
  M3eOptionPanelElement,
} from "@m3e/web/option";

import type { M3eFormFieldElement } from "@m3e/web/form-field";

import { AutocompleteFilterMode } from "./AutocompleteFilterMode";
import { defaultAutocompleteMessages } from "./AutocompleteMessages";
import { AutocompleteQueryEventDetail } from "./AutocompleteQueryEventDetail";

/**
 * Enhances a text input with suggested options.
 *
 * @description
 * The `m3e-autocomplete` component augments a text input field with a dynamically positioned menu of filterable suggestions,
 * following Material Design 3 principles. It provides real-time filtering, keyboard navigation, automatic option activation,
 * and text highlighting to guide user selection. The component manages focus, selection state, and menu visibility while
 * integrating seamlessly with form field containers and supporting both required and optional selection modes.
 *
 * @example
 * Pair autocomplete with a form field.
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="fruit">Choose your favorite fruit</label>
 *   <input id="fruit" />
 * </m3e-form-field>
 * <m3e-autocomplete for="fruit">
 *   <m3e-option>Apples</m3e-option>
 *   <m3e-option>Oranges</m3e-option>
 *   <m3e-option>Bananas</m3e-option>
 *   <m3e-option>Grapes</m3e-option>
 * </m3e-autocomplete>
 * ```
 *
 * @example
 * Use `filter` and `case-sensitive` for a case-sensitive prefix match. Supply options as in the basic example.
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="fruit">Choose your favorite fruit</label>
 *   <input id="fruit" value="Apple" />
 * </m3e-form-field>
 * <m3e-autocomplete for="fruit" filter="starts-with" case-sensitive>
 *   <!-- Options omitted for brevity -->
 * </m3e-autocomplete>
 * ```
 *
 * @example
 * Set the `filter` property for custom matching. Supply options as in the basic example. Load the script before `DOMContentLoaded`.
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="fruit">Choose your favorite fruit</label>
 *   <input id="fruit" value="Apple" />
 * </m3e-form-field>
 * <m3e-autocomplete class="custom-filter" for="fruit">
 *   <!-- Options omitted for brevity -->
 * </m3e-autocomplete>
 * ```
 * ```js
 * window.addEventListener("DOMContentLoaded", () => {
 *   for (const autocomplete of document.querySelectorAll("m3e-autocomplete.custom-filter")) {
 *     autocomplete.filter = (option, term) =>
 *       option.value.toLocaleLowerCase().startsWith(term.toLocaleLowerCase());
 *   }
 * });
 * ```
 *
 * @example
 * Use `no-data-label` to set the empty-state text. Supply options as in the basic example.
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="fruit">Choose your favorite fruit</label>
 *   <input id="fruit" value="Pear" />
 * </m3e-form-field>
 * <m3e-autocomplete for="fruit" no-data-label="No data">
 *   <!-- Options omitted for brevity -->
 * </m3e-autocomplete>
 * ```
 *
 * @example
 * Load initial options when the input is focused. Define `usStates` and run the listener after the markup is available.
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="state">State</label>
 *   <input id="state" />
 * </m3e-form-field>
 * <m3e-autocomplete for="state" class="lazy">
 *   <m3e-loading-indicator slot="loading"></m3e-loading-indicator>
 * </m3e-autocomplete>
 * ```
 * ```js
 * const lazy = document.querySelector("m3e-autocomplete.lazy");
 * lazy.addEventListener("query", () => {
 *   if (!lazy.querySelector("m3e-option")) {
 *     lazy.loading = true;
 *     setTimeout(() => {
 *       usStates.forEach((state) => {
 *         const option = document.createElement("m3e-option");
 *         option.innerText = state;
 *         lazy.appendChild(option);
 *       });
 *       lazy.loading = false;
 *     }, 2000);
 *   }
 * });
 * ```
 *
 * @example
 * Search as the user types with debouncing and cancellation. Define `usStates` and run the listener after the markup is available.
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="state">State</label>
 *   <input id="state" />
 * </m3e-form-field>
 * <m3e-autocomplete for="state" filter="none" class="search">
 *   <m3e-loading-indicator slot="loading"></m3e-loading-indicator>
 * </m3e-autocomplete>
 * ```
 * ```js
 * const search = document.querySelector("m3e-autocomplete.search");
 *
 * let debounceTimer = -1;
 * let activeRequest = null;
 *
 * search.addEventListener("query", (e) => {
 *   const term = e.detail.term?.trim().toLowerCase();
 *
 *   // User is typing → reset debounce, but do NOT show loading yet
 *   clearTimeout(debounceTimer);
 *
 *   // If user cleared the field
 *   if (!term) {
 *     // Cancel any in‑flight request
 *     if (activeRequest) activeRequest.abort();
 *
 *     // Reset UI
 *     search.querySelectorAll("m3e-option").forEach((x) => x.remove());
 *     search.hideNoData = true;
 *     search.loading = false;
 *     return;
 *   }
 *
 *   // Now a real search is happening → show loading
 *   search.loading = true;
 *   search.hideNoData = false;
 *
 *   // If a request is already loading, keep showing loading
 *   // but cancel the old request
 *   if (activeRequest) activeRequest.abort();
 *
 *   // Start debounce
 *   debounceTimer = setTimeout(() => {
 *     // Clear old results (so we don't show stale data)
 *     search.querySelectorAll("m3e-option").forEach((x) => x.remove());
 *
 *     // Create a cancellable "request"
 *     const controller = new AbortController();
 *     activeRequest = controller;
 *
 *     // Simulate async search
 *     setTimeout(() => {
 *       // If canceled, do nothing
 *       if (controller.signal.aborted) return;
 *
 *       // Populate results
 *       usStates
 *         .filter((x) => x.toLowerCase().includes(term))
 *         .forEach((state) => {
 *           const option = document.createElement("m3e-option");
 *           option.innerText = state;
 *           search.appendChild(option);
 *         });
 *
 *       search.loading = false;
 *
 *       activeRequest = null;
 *     }, 2000);
 *   }, 300); // debounce delay
 * });
 * ```
 *
 * @example
 * Use `required` to require an option selection. Supply options as in the basic example.
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="fruit">Choose your favorite fruit</label>
 *   <input id="fruit" value="Apple" />
 * </m3e-form-field>
 * <m3e-autocomplete for="fruit" required>
 *   <!-- Options omitted for brevity -->
 * </m3e-autocomplete>
 * ```
 *
 * @example
 * Use `auto-activate` to activate the first option. Supply options as in the basic example.
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="fruit">Choose your favorite fruit</label>
 *   <input id="fruit" />
 * </m3e-form-field>
 * <m3e-autocomplete for="fruit" auto-activate>
 *   <!-- Options omitted for brevity -->
 * </m3e-autocomplete>
 * ```
 *
 * @example
 * Pair autocomplete with an input chip set. Supply options as in the basic example.
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="fruit">Choose your favorite fruits</label>
 *   <m3e-input-chip-set aria-label="Enter favorite fruits">
 *     <input id="fruit" slot="input" placeholder="Add fruit..." />
 *   </m3e-input-chip-set>
 * </m3e-form-field>
 * <m3e-autocomplete for="fruit">
 *   <!-- Options omitted for brevity -->
 * </m3e-autocomplete>
 * ```
 *
 * @example
 * Use option icons in autocomplete chips.
 *
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="location-chips">Locations</label>
 *   <m3e-input-chip-set aria-label="Enter locations">
 *     <input id="location-chips" slot="input" placeholder="Add location..." />
 *   </m3e-input-chip-set>
 * </m3e-form-field>
 * <m3e-autocomplete for="location-chips">
 *   <m3e-option><m3e-icon slot="icon" name="home"></m3e-icon>Home</m3e-option>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-autocomplete>
 * ```
 *
 * @example
 * Set `--md-sys-density-scale` on the form field and pass the same class to the autocomplete panel with `panel-class`.
 * ```html
 * <m3e-form-field class="density-3">
 *   <label slot="label" for="fld">Density -3</label>
 *   <input id="fld" />
 * </m3e-form-field>
 * <m3e-autocomplete for="fld" panel-class="density-3">
 *   <!-- Options omitted for brevity -->
 * </m3e-autocomplete>
 * <!-- Additional fields omitted for brevity -->
 * ```
 * ```css
 * .density-3 {
 *   --md-sys-density-scale: -3;
 * }
 * ```
 *
 * @tag m3e-autocomplete
 *
 * @attr auto-activate - Whether the first option should be automatically activated.
 * @attr case-sensitive - Whether filtering is case sensitive.
 * @attr filter - Mode in which to filter options.
 * @attr hide-selection-indicator - Whether to hide the selection indicator.
 * @attr hide-loading - Whether to hide the menu when loading options.
 * @attr hide-no-data - Whether to hide the menu when there are no options to show.
 * @attr loading - Whether options are being loaded.
 * @attr loading-label - The text announced and presented when loading options.
 * @attr no-data-label - The text announced and presented when no options are available for the current term.
 * @attr panel-class - Class or list of classes to be applied to the autocomplete's overlay panel.
 * @attr required - Whether the user is required to make a selection when interacting with the autocomplete.
 * @attr results-label - The text announced when available options change for the current term.
 *
 * @slot - Renders the options of the autocomplete.
 * @slot loading - Renders content when loading options.
 * @slot no-data - Renders content when there are no options to show.
 *
 * @fires toggle - Dispatched when the options menu opens or closes.
 * @fires query - Dispatched when the input is focused or when the user modifies its value.
 * @fires change - Dispatched when the committed value changes due to selecting an option or clearing the input.
 */
@customElement("m3e-autocomplete")
export class M3eAutocompleteElement extends ReconnectedCallback(HtmlFor(LitElement)) {
  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
    :host {
      display: contents;
    }
    :host([hidden]) {
      display: none;
    }
    .options {
      display: none;
    }
  `;

  /** @private */ private static __nextId = 0;

  /** @private */ readonly #id = `m3e-autocomplete-${M3eAutocompleteElement.__nextId}`;
  /** @private */ readonly #menuId = `${this.#id}-menu`;
  /** @private */ private _options = new Array<M3eOptionElement>();
  /** @private */ #clone?: HTMLElement;
  /** @private */ #ignoreFocusVisible = false;
  /** @private */ #menu?: M3eOptionPanelElement;
  /** @private */ readonly #directionality = new DirectionalityController(this);
  /** @private */ readonly #locale = new LocaleController(this);
  /** @private */ readonly #translations = new TranslationController(this, this.#locale, "autocomplete", {
    language: "en",
    messages: defaultAutocompleteMessages,
  });
  /** @private */ #noDataFallback?: HTMLElement;
  /** @private */ #loadingFallback?: HTMLElement;
  /** @private */ #resultsLabel?: string | ((count: number) => string);
  /** @private */ #reopenMenuOnClose = false;
  /** @private */ #ignoreHideMenuOnBlur = false;
  /** @private */ #inputChanged = false;
  /** @private */ #loadingCompletionPending = false;
  /** @private */ #mutationUpdate?: Promise<void>;
  /** @private */ #hasFocus = false;
  /** @private */ #lastLoadingAnnouncement?: { message: string; language?: string };
  /** @private */ #mutationAbortController?: AbortController;

  /** @private */ readonly #clickHandler = () => this.#handleClick();
  /** @private */ readonly #formFieldPointerDownHandler = () => this.#handleFormFieldPointerDown();
  /** @private */ readonly #focusHandler = () => this.#handleFocus();
  /** @private */ readonly #blurHandler = () => this.#handleBlur();
  /** @private */ readonly #keyDownHandler = (e: KeyboardEvent) => this.#handleKeyDown(e);
  /** @private */ readonly #inputHandler = (e: Event) => this.#handleInput(e);
  /** @private */ readonly #changeHandler = () => this.#handleChange();
  /** @private */ readonly #menuToggleHandler = (e: ToggleEvent) => this.#handleMenuToggle(e);
  /** @private */ readonly #menuPointerDownHandler = (e: PointerEvent) => this.#handleMenuPointerDown(e);
  /** @private */ readonly #menuPointerUpHandler = (e: PointerEvent) => this.#handleMenuPointerUp(e);
  /** @private */ #menuPressedOption?: M3eOptionElement;
  /** @private */ #menuShowTimeout?: ReturnType<typeof setTimeout>;
  /** @private */ #menuHideTimeout?: ReturnType<typeof setTimeout>;

  /** @private */ private readonly _listKeyManager = new ListKeyManager<M3eOptionElement>()
    .withWrap()
    .withHomeAndEnd()
    .withPageUpAndDown()
    .withVerticalOrientation()
    .withSkipPredicate((item) => item.disabled || item.hidden === true)
    .onActiveItemChange(() => {
      if (this._listKeyManager.activeItem) {
        this.#activateOption(this._listKeyManager.activeItem);
      }
    });

  /** @private */ readonly #mutationController = new MutationController(this, {
    target: null,
    config: {
      childList: true,
      subtree: true,
      characterData: true,
    },
    callback: () => this.#handleMutation(),
  });
  /** @private */ readonly #inputStateController = new MutationController(this, {
    target: null,
    config: { attributes: true, attributeFilter: ["disabled", "readonly"] },
    callback: () => {
      if (this.#input?.disabled || this.#input?.readOnly) this.#hideMenu();
    },
  });

  constructor() {
    super();
    this.#directionality.observe(() => this.#syncMenuContext());
    this.#locale.observe(() => this.#syncMenuContext());
  }

  /**
   * Whether to hide the selection indicator.
   * @default false
   */
  @property({ attribute: "hide-selection-indicator", type: Boolean }) hideSelectionIndicator = false;

  /**
   * Whether the user is required to make a selection when interacting with the autocomplete.
   * @default false
   */
  @property({ type: Boolean, reflect: true }) required = false;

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
  @property({
    converter: {
      fromAttribute(value: string | null): AutocompleteFilterMode {
        if (value === null) return "contains";
        if (value === "starts-with" || value === "ends-with" || value === "contains" || value === "none") {
          return value;
        }
        return "contains";
      },
    },
  })
  filter: AutocompleteFilterMode | ((option: M3eOptionElement, term: string) => boolean) = "contains";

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
    return this.#translations.message("loading");
  }
  set loadingLabel(value: string | null) {
    this.#translations.setOverride("loading", value);
  }

  /**
   * The text announced and presented when no options are available for the current term.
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
   * The text announced when available options change for the current term.
   * @default (count) => `${count} options`
   */
  @property({ attribute: "results-label" })
  get resultsLabel(): string | ((count: number) => string) {
    return this.#resultsLabel ?? ((count) => this.#translations.message("results")(count, this.#locale.locale));
  }
  set resultsLabel(value: string | ((count: number) => string) | null) {
    const old = this.#resultsLabel;
    this.#resultsLabel = value ?? undefined;
    this.requestUpdate("resultsLabel", old);
  }

  /**
   * Class or list of classes to be applied to the autocomplete's overlay panel.
   * @default ""
   */
  @property({ attribute: "panel-class" }) panelClass = "";

  /** The options that can be selected. */
  get options(): readonly M3eOptionElement[] {
    return this._options ?? [];
  }

  /** The selected option. */
  get selected(): M3eOptionElement | null {
    return this.options.find((x) => x.selected) ?? null;
  }

  /** The selected (enabled) value. */
  get value(): string | null {
    const selected = this.selected;
    return selected && !selected.disabled ? selected.value : null;
  }

  /** @private */
  get #options(): readonly M3eOptionElement[] {
    return this._listKeyManager?.items ?? [];
  }

  /** @private */
  get #input(): HTMLInputElement | null {
    return this.control ? <HTMLInputElement>this.control : null;
  }

  /** @private */
  get #hasNoDataSlot(): boolean {
    return (this.#clone?.querySelector(":scope > [slot='no-data']") ?? null) !== null;
  }

  /** @private */
  get #hasLoadingSlot(): boolean {
    return (this.#clone?.querySelector(":scope > [slot='loading']") ?? null) !== null;
  }

  /** @private */
  get #shouldShowMenu(): boolean {
    if (this.loading && this.hideLoading) return false;

    return (
      this.#options.some((x) => x.hidden === false) ||
      (this.loading && !this.hideLoading && this.loadingLabel.length > 0) ||
      (!this.loading && !this.hideNoData && this.noDataLabel.length > 0)
    );
  }

  /** @private */
  get #formField(): M3eFormFieldElement | null {
    return this.control?.closest("m3e-form-field") ?? null;
  }

  /** @inheritdoc */
  override attach(control: HTMLElement): void {
    if (!(control instanceof HTMLInputElement)) return;

    super.attach(control);
    this.#inputStateController.observe(control);

    control.autocomplete = "off";
    control.role = "combobox";
    control.ariaAutoComplete = "list";
    control.ariaExpanded = "false";

    control.addEventListener("click", this.#clickHandler);
    control.addEventListener("focus", this.#focusHandler);
    control.addEventListener("blur", this.#blurHandler);
    control.addEventListener("keydown", this.#keyDownHandler);
    control.addEventListener("input", this.#inputHandler);
    control.addEventListener("change", this.#changeHandler);

    this.#formField?.addEventListener("pointerdown", this.#formFieldPointerDownHandler);
  }

  /** @inheritdoc */
  override detach(): void {
    if (this.control) {
      this.#inputStateController.unobserve(this.control);
      this.#formField?.removeEventListener("pointerdown", this.#formFieldPointerDownHandler);

      this.control.role = null;
      this.control.ariaAutoComplete = null;
      this.control.ariaExpanded = null;

      this.control.removeEventListener("click", this.#clickHandler);
      this.control.removeEventListener("focus", this.#focusHandler);
      this.control.removeEventListener("blur", this.#blurHandler);
      this.control.removeEventListener("keydown", this.#keyDownHandler);
      this.control.removeEventListener("input", this.#inputHandler);
      this.control.removeEventListener("change", this.#changeHandler);
    }
    super.detach();
  }

  /**
   * Clears the value of the element.
   * @param [restoreFocus=false] Whether to restore input focus.
   */
  clear(restoreFocus = false): void {
    if (!this.#input) return;

    this.#input.value = "";
    if (this.#clearOptions()) {
      this.dispatchEvent(new Event("change", { bubbles: true }));
    }
    this.#filterOptions();

    if (restoreFocus) {
      this.#input.focus();
    } else {
      this.#hideMenu();
    }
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
  }

  /** @inheritdoc */
  protected override firstUpdated(_changedProperties: PropertyValues): void {
    super.firstUpdated(_changedProperties);
    this.#initMutation();
  }

  /** @inheritdoc */
  protected override update(changedProperties: PropertyValues<this>): void {
    super.update(changedProperties);

    if (changedProperties.has("hideNoData") && this.hideNoData && this.#menu) {
      setCustomState(this.#menu, "--no-data", false);
    }

    this.#syncFallback(this.#noDataFallback, this.noDataLabel, this.#translations.language("noData"));
    this.#syncFallback(this.#loadingFallback, this.loadingLabel, this.#translations.language("loading"));
    if (this.loading && this.#hasFocus && this.#lastLoadingAnnouncement) this.#announceLoading();

    // An empty label suppresses the panel only when no other content can be shown.
    if (this.#menu && !this.#shouldShowMenu) {
      this.#hideMenu();
    }

    if (changedProperties.has("loading")) {
      if (this.loading) {
        this.#loadingCompletionPending = false;
        if (this.#hasFocus) {
          this.#announceLoading();
        }
        if (this.#menu && !this.#shouldShowMenu) {
          this.#hideMenu();
        } else if (this.#menu) {
          // Loading can begin while the suggestions panel is already open.
          setCustomState(this.#menu, "--loading", true);
        } else if (this.#hasFocus && !this.#menu && this.#shouldShowMenu) {
          this.#showMenu();
        }
      } else if (changedProperties.get("loading") === true) {
        this.#lastLoadingAnnouncement = undefined;
        this.#loadingCompletionPending = true;
        void this.#finishLoading();
      } else if (this.#menu && !this.#shouldShowMenu) {
        this.#hideMenu();
      } else if (this.#menu) {
        deleteCustomState(this.#menu, "--loading");
      } else if (this.#hasFocus) {
        this.#showMenu();
      }
    }
  }

  /** @private */
  async #finishLoading(): Promise<void> {
    // Let the mutation observer pick up options delivered alongside loading=false.
    await this.updateComplete;
    let update: Promise<void> | undefined;
    do {
      update = this.#mutationUpdate;
      await update;
    } while (update !== this.#mutationUpdate);

    if (this.loading || !this.#loadingCompletionPending || !this.isConnected) return;
    this.#loadingCompletionPending = false;

    const count = this.#filterOptions();
    if (this.#menu && !this.#shouldShowMenu) {
      this.#hideMenu();
    } else if (!this.#menu && this.#hasFocus) {
      this.#showMenu();
    }
    this.#announceResults(count);
  }

  /** @inheritdoc */
  protected override render(): unknown {
    return html`<div class="options" aria-hidden="true" @state-change=${this.#handleOptionStateChange}>
      <slot></slot>
    </div>`;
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
    clone.selected = e.target.selected;
  }

  /** @private */
  #initMutation(): void {
    this.#mutationController.hostDisconnected();

    const slot = this.querySelector<HTMLSlotElement>("slot:not([name])");
    if (slot) {
      this.#mutationController.observe(slot);

      // Feedback slots can change independently of the forwarded options.
      for (const name of ["no-data", "loading"]) {
        const forwarded = this.querySelector<HTMLSlotElement>(`slot[slot="${name}"]`);
        if (forwarded) {
          this.#mutationController.observe(forwarded);
        }
      }
    } else {
      this.#mutationController.observe(this);
    }

    this.#handleMutation();
  }

  /** @private */
  #handleMutation(): void {
    this.#mutationUpdate = this.#updateOptions();
  }

  /** @private */
  async #updateOptions(): Promise<void> {
    if (this.#mutationAbortController) {
      this.#mutationAbortController.abort();
    }
    const mutationAbortController = new AbortController();
    this.#mutationAbortController = mutationAbortController;

    const slot = this.querySelector<HTMLSlotElement>("slot:not([name])");
    const slotted = slot?.assignedElements({ flatten: true });

    const options = slotted
      ? slotted.flatMap((x) => (x instanceof M3eOptionElement ? [x] : [...x.querySelectorAll("m3e-option")]))
      : [...this.querySelectorAll("m3e-option")];

    for (const option of options) {
      if (mutationAbortController.signal.aborted) {
        break;
      }
      await waitForUpdate(option);
    }

    if (mutationAbortController.signal.aborted) {
      return;
    }

    this._options = options;

    this.#clone = cloneWithOptionProperties(this);
    if (slotted) {
      const clonedSlot = this.#clone.querySelector<HTMLSlotElement>("slot:not([name])");
      if (clonedSlot) {
        clonedSlot.replaceWith(...slotted.map((x) => cloneWithOptionProperties(x)));
      }
    }

    // Cloned slots lose their assignments, so copy the forwarded feedback into the panel clone.
    for (const name of ["no-data", "loading"]) {
      const forwardedSlot = this.querySelector<HTMLSlotElement>(`slot[slot="${name}"]`);
      const clonedSlot = this.#clone.querySelector<HTMLSlotElement>(`slot[slot="${name}"]`);
      if (!forwardedSlot || !clonedSlot) continue;

      const nodes = forwardedSlot.assignedNodes({ flatten: true });
      if (!nodes.length) {
        // Removing the empty slot allows the panel's label fallback to be used.
        clonedSlot.remove();
        continue;
      }

      const content = document.createElement("span");
      content.slot = name;
      content.replaceChildren(...nodes.map((node) => node.cloneNode(true)));
      clonedSlot.replaceWith(content);
    }

    const { added } = this._listKeyManager.setItems([...this.#clone.querySelectorAll("m3e-option")]);
    added.forEach((x) => {
      x.id = x.id || `${this.#id}-option-${this._listKeyManager.items.indexOf(x)}`;
      setCustomState(x, "--hide-selection-indicator", this.hideSelectionIndicator);
    });

    if (this.#menu) {
      const count = this.#filterOptions();
      this.#projectClone();
      if (!this.#shouldShowMenu) {
        this.#hideMenu();
      } else {
        this.#updateMenuState(this.#menu, count);
        if (!this.#menu.isOpen && this.#menuShowTimeout === undefined) {
          this.#reopenMenuOnClose = true;
        }
      }
    } else if (this.#hasFocus) {
      this.#showMenu();
    }
  }

  /** @private */
  #handleClick(): void {
    this.#ignoreFocusVisible = true;
    this.#showMenu();
  }

  /** @private */
  #handleFormFieldPointerDown(): void {
    this.#ignoreHideMenuOnBlur = true;
  }

  /** @private */
  #handleFocus(): void {
    this.#hasFocus = true;
    this.#ignoreFocusVisible = true;

    if (this.options.length == 0 && !(<HTMLInputElement>this.control).readOnly) {
      this.dispatchEvent(
        new CustomEvent<AutocompleteQueryEventDetail>("query", {
          detail: { term: this.#input?.value ?? "" },
          bubbles: true,
          composed: true,
        }),
      );
    }

    if (this.#menu && !this.#menu.isOpen) {
      this.#reopenMenuOnClose = true;
    } else {
      this.#showMenu();
    }
  }

  /** @private */
  #handleBlur(): void {
    this.#hasFocus = false;
    this.#lastLoadingAnnouncement = undefined;
    if (!this.#ignoreHideMenuOnBlur) {
      this.#hideMenu();
    }
    this.#ignoreHideMenuOnBlur = false;
  }

  /** @private */
  #handleInput(e: Event): void {
    if (!this.#input || e.defaultPrevented) return;

    this.#cancelMenuHide();

    this.dispatchEvent(
      new CustomEvent<AutocompleteQueryEventDetail>("query", {
        detail: { term: this.#input.value },
        bubbles: true,
        composed: true,
      }),
    );

    if (this.#input.value === "" && this.#clearOptions()) {
      this.dispatchEvent(new Event("change", { bubbles: true }));
    }

    this.#inputChanged = true;
    try {
      if (!this.#menu) {
        this.#showMenu();
      } else {
        this.#filterOptions();
        if (!this.#shouldShowMenu) {
          this.#hideMenu();
        } else if (!this.#menu.isOpen && this.#menuShowTimeout === undefined) {
          this.#reopenMenuOnClose = true;
        }
      }
    } finally {
      this.#inputChanged = false;
      this.#formField?.notifyControlStateChange(true);
    }
  }

  /** @private */
  #handleChange(): void {
    if (this.#input) {
      const selected = this.selected;
      if (this.required) {
        this.#input.value = selected?.label ?? "";
      } else if (selected && selected.label !== this.#input.value && this.#clearOptions()) {
        this.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
  }

  /** @private */
  #handleKeyDown(e: KeyboardEvent): void {
    if (e.defaultPrevented) return;

    this.#ignoreFocusVisible = false;

    switch (e.key) {
      case "Backspace":
      case "Delete":
        if (this.#input && !this.#input.value) {
          this.#hideMenu();
        }
        break;

      case "Enter":
        if (this.#menu && this._listKeyManager.activeItem) {
          e.preventDefault();
          this.#selectOption(this._listKeyManager.activeItem);
          this.#hideMenuAfterSelection();
        } else if (this.#menu) {
          setTimeout(() => {
            if (this.#input && !this.#input.value) {
              this.#hideMenu();
            }
          });
        }
        break;

      case "Escape":
      case "Tab":
        this.#hideMenu();
        break;

      case "Up":
      case "ArrowUp":
        if (e.altKey) {
          this.#hideMenu();
        } else {
          this._listKeyManager.onKeyDown(e);
        }
        break;

      case "Down":
      case "ArrowDown":
        if (!this.#menu) {
          this.#showMenu();
          e.preventDefault();
        } else if (!this.#menu.isOpen) {
          // A closed panel can still be mounted while its exit animation finishes.
          this.#reopenMenuOnClose = true;
          e.preventDefault();
        } else {
          this._listKeyManager.onKeyDown(e);
        }
        break;

      default:
        this._listKeyManager.onKeyDown(e);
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
      this._listKeyManager.setActiveItem(option);
      this.#selectOption(option);
    }

    this.#hideMenuAfterSelection();
  }

  /** @private */
  #handleMenuToggle(e: ToggleEvent): void {
    if (!this.#menu) return;

    if (e.newState !== "closed") {
      this.#reopenMenuOnClose = false;
      const option = this.#options.find((x) => x.selected && !x.disabled && !x.hidden);
      if (option) {
        this._listKeyManager.setActiveItem(option);
        scrollIntoViewIfNeeded(option, this.#menu);
      } else {
        this.#autoActivate();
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
        const menu = this.#menu;
        setTimeout(() => {
          if (this.#menu === menu) {
            this.#destroyMenu(e);
          }
        }, 100);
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
    this.#loadingFallback?.remove();
    this.#loadingFallback = undefined;
    this.#clone?.replaceChildren(...this.#menu.childNodes);

    this.#menu.remove();
    this.#menu.removeEventListener("toggle", this.#menuToggleHandler);
    this.#menu.removeEventListener("pointerdown", this.#menuPointerDownHandler);
    this.#menu.removeEventListener("pointerup", this.#menuPointerUpHandler);
    this.#menu = undefined;

    if (!this.#input) return;

    this.#input.ariaExpanded = "false";
    this.#input.removeAttribute("aria-controls");
    this.#input.removeAttribute("aria-activedescendant");
  }

  /** @private*/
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

    if (this.#input?.slot === "input" && this.#input.parentElement?.tagName === "M3E-INPUT-CHIP-SET") {
      this.#clearOptions();
    }
    if (reopen && this.#hasFocus && this.isConnected) {
      this.#showMenu();
    }
  }

  /** @private */
  #showMenu(): void {
    this.#cancelMenuHide();
    copyOptionProperties(this._options, this.#options);
    if (this.#menu || !this.#input || this.#input.readOnly || this.#input.disabled) return;

    const count = this.#filterOptions();

    if (!this.#shouldShowMenu) return;

    this.#locale.refresh();
    this.#menu = document.createElement("m3e-option-panel");
    this.#syncMenuContext();
    this.#menu.id = this.#menuId;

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

    this.#updateMenuState(this.#menu, count);

    // Keep the panel in the input's shadow root so ARIA references resolve.
    const root = this.#input.getRootNode();
    const host =
      root instanceof ShadowRoot
        ? root
        : (this.closest("[popover]") ?? this.closest("dialog[open]") ?? this.closest("m3e-dialog") ?? document.body);

    host.appendChild(this.#menu);

    this.#input.setAttribute("aria-controls", this.#menuId);
    this.#formField?.notifyControlStateChange();

    if (this._listKeyManager.activeItem && this.autoActivate) {
      this.#activateOption(this._listKeyManager.activeItem, true);
    }

    const input = this.#input;
    const menu = this.#menu;
    // Skip the deferred show if the options were filtered away in the meantime.
    this.#menuShowTimeout = setTimeout(() => {
      this.#menuShowTimeout = undefined;
      if (this.#menu !== menu) return;
      if (this.#shouldShowMenu) menu.show(input, this.#formField?.menuAnchor);
      else {
        this.#removeMenu();
        this.#formField?.notifyControlStateChange();
      }
    });
  }

  /** Synchronizes the detached panel's language and direction with the autocomplete. @private */
  #syncMenuContext(): void {
    this.#menu?.setInheritedContext(this.#locale.language, this.#directionality.direction);
  }

  /** @private */
  #projectClone(): void {
    if (!this.#clone || !this.#menu) return;
    const children = [...this.#clone.childNodes];
    this.#noDataFallback = undefined;
    this.#loadingFallback = undefined;
    // Create the fallback even for an empty label so a later label change is reflected.
    if (!this.#hasNoDataSlot) {
      const noDataSpan = document.createElement("span");
      noDataSpan.slot = "no-data";
      noDataSpan.translate = false;

      const text = document.createElement("span");
      text.translate = true;
      noDataSpan.append(text);

      this.#noDataFallback = noDataSpan;
      this.#syncFallback(noDataSpan, this.noDataLabel, this.#translations.language("noData"));
      children.push(noDataSpan);
    }
    if (!this.#hasLoadingSlot) {
      const loadingSpan = document.createElement("span");
      loadingSpan.slot = "loading";
      loadingSpan.translate = false;

      const text = document.createElement("span");
      text.translate = true;
      loadingSpan.append(text);

      this.#loadingFallback = loadingSpan;
      this.#syncFallback(loadingSpan, this.loadingLabel, this.#translations.language("loading"));
      children.push(loadingSpan);
    }
    this.#menu.replaceChildren(...children);
  }

  /** @private */
  #syncFallback(fallback: HTMLElement | undefined, message: string, language: string | undefined): void {
    const text = fallback?.firstElementChild;
    if (!text) return;
    text.textContent = message;
    if (language === undefined) text.removeAttribute("lang");
    else text.setAttribute("lang", language);
  }

  /** @private */
  #updateMenuState(menu: M3eOptionPanelElement, count: number): void {
    setCustomState(menu, "--loading", this.loading);
    setCustomState(menu, "--no-data", count == 0);
  }

  /** @private */
  #hideMenu(): void {
    this.#cancelMenuHide();
    this.#reopenMenuOnClose = false;
    if (this.#menuShowTimeout !== undefined) {
      this.#removeMenu();
      this.#formField?.notifyControlStateChange();
      return;
    }
    this.#menu?.hide();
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
  #activateOption(option: M3eOptionElement, forceFocusVisible = false): void {
    if (!this.#input) return;

    this.#input.setAttribute("aria-activedescendant", option.id);

    if (this.#menu) {
      scrollIntoViewIfNeeded(option, this.#menu, { block: "nearest", behavior: "instant" });

      const focusVisible =
        forceFocusVisible ||
        (!this.#ignoreFocusVisible && (this.#input.matches(":focus-visible") || forcedColorsActive()));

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
  async #updateSelectionState(clone: M3eOptionElement): Promise<void> {
    const option = this._options[this._listKeyManager.items.indexOf(clone)];
    if (option) {
      for (const candidate of this._options) {
        candidate.selected = candidate === option && clone.selected;
      }
      await Promise.all(this._options.map((x) => waitForUpdate(x)));
    }
  }

  /** @private */
  async #selectOption(option: M3eOptionElement): Promise<void> {
    if (!this.#input || this.#input.disabled || this.#input.readOnly || option.disabled) return;
    if (option.selected && this.#input?.value === option.label) return;

    option.selected = true;
    await this.#updateSelectionState(option);
    await waitForUpdate(option);

    this.requestUpdate();
    await waitForUpdate(this);

    if (this.#input) {
      this.#input.value = option.label;
    }

    this.dispatchEvent(new Event("change", { bubbles: true }));

    this.#formField?.notifyControlStateChange(true);
  }

  /** @private */
  #filterOption(clone: M3eOptionElement, option: M3eOptionElement, term: string, exactTerm: string): boolean {
    const value = this.caseSensitive ? option.value : option.value.toLowerCase();
    switch (this.filter) {
      case "starts-with":
        clone.term = exactTerm;
        clone.highlightMode = this.filter;
        return value.startsWith(term);
      case "ends-with":
        clone.term = exactTerm;
        clone.highlightMode = this.filter;
        return value.endsWith(term);
      case "contains":
        clone.term = exactTerm;
        clone.highlightMode = this.filter;
        return value.includes(term);
      case "none":
        clone.disableHighlight = true;
        return true;
      default:
        if (this.filter instanceof Function) {
          clone.disableHighlight = true;
          return this.filter(option, exactTerm);
        }

        // Invalid filter, fallback to contains
        clone.term = exactTerm;
        clone.highlightMode = this.filter;
        return value.includes(term);
    }
  }

  /** @private */
  #filterOptions(): number {
    if (!this.#input) return 0;

    const oldCount = this.#options.filter((x) => x.hidden === false).length;
    const shouldAnnounce = !this.loading && this.#inputChanged;
    this.#inputChanged = false;

    const exactTerm = this.#input.value;
    const term = this.caseSensitive ? exactTerm : exactTerm.toLocaleLowerCase();

    let newCount = 0;
    let first = false;
    let last: M3eOptionElement | undefined;

    for (let i = 0; i < this.#options.length; i++) {
      const clone = this.#options[i];
      const option = this._options[i];
      clone.hidden = !this.#filterOption(clone, option, term, exactTerm);

      if (clone.hidden === true) {
        this.#deactivateOption(clone);
        deleteCustomState(clone, "--first");
        deleteCustomState(clone, "--last");
      } else {
        newCount++;
        if (!first && !(clone.parentElement instanceof M3eOptGroupElement)) {
          addCustomState(clone, "--first");
          first = true;
          addCustomState(clone, "--last");
          last = clone;
        } else {
          deleteCustomState(clone, "--first");
          if (last) {
            deleteCustomState(last, "--last");
          }
          addCustomState(clone, "--last");
          last = clone;
        }
      }
    }

    if (this.#menu) {
      this.#updateMenuState(this.#menu, newCount);
    }

    const groups = this.#menu?.querySelectorAll("m3e-optgroup") ?? this.#clone?.querySelectorAll("m3e-optgroup") ?? [];
    for (const group of groups) {
      group.hidden = [...group.querySelectorAll("m3e-option")].every((x) => x.hidden === true);
    }

    if (shouldAnnounce) {
      this.#announceResults(newCount, oldCount);
    }

    this.#autoActivate();
    return newCount;
  }

  /** @private */
  #clearOptions(): boolean {
    const selected = this._listKeyManager.items.filter((x) => x.selected);
    if (selected.length > 0) {
      selected.forEach((x) => {
        x.selected = false;
        this.#updateSelectionState(x);
      });
      return true;
    }
    return false;
  }

  /** @private */
  #announceResults(newCount: number, oldCount?: number): void {
    if (!this.#hasFocus) return;
    if (newCount == 0) {
      if ((oldCount === undefined || oldCount > 0) && this.noDataLabel) {
        M3eLiveAnnouncer.announce(
          this.noDataLabel,
          "polite",
          undefined,
          this.#translations.language("noData") ?? this.#locale.language ?? undefined,
        );
      }
    } else if (oldCount != newCount) {
      const message = this.resultsLabel instanceof Function ? this.resultsLabel(newCount) : this.resultsLabel;
      if (message) {
        M3eLiveAnnouncer.announce(
          message,
          "polite",
          undefined,
          this.#resultsLabel === undefined ? this.#translations.value.language : (this.#locale.language ?? undefined),
        );
      }
    }
  }

  /** @private */
  #announceLoading(): void {
    const message = this.loadingLabel;
    const language = this.#translations.language("loading") ?? this.#locale.language ?? undefined;
    if (this.#lastLoadingAnnouncement?.message === message && this.#lastLoadingAnnouncement.language === language)
      return;
    this.#lastLoadingAnnouncement = { message, language };
    if (message) M3eLiveAnnouncer.announce(message, "polite", undefined, language);
  }

  /** @private */
  #autoActivate(): void {
    if (this.autoActivate && (!this._listKeyManager.activeItem || !this._listKeyManager.activeItem.selected)) {
      const option = this.#options.find((x) => !x.disabled && x.hidden === false);
      if (option) {
        this._listKeyManager.setActiveItem(option);
        if (this.#menu) {
          scrollIntoViewIfNeeded(option, this.#menu, { block: "nearest", behavior: "instant" });
        }
      }
    }
  }

  /** @private */
  #deactivateOption(option: M3eOptionElement): void {
    option.focusRing?.hide();
    option.stateLayer?.hide("focused");
    if (option === this._listKeyManager.activeItem) {
      this._listKeyManager.updateActiveItem(null);
      this.#input?.removeAttribute("aria-activedescendant");
    }
  }
}

interface M3eAutocompleteElementEventMap extends HTMLElementEventMap {
  toggle: ToggleEvent;
  query: CustomEvent<AutocompleteQueryEventDetail>;
}

export interface M3eAutocompleteElement {
  addEventListener<K extends keyof M3eAutocompleteElementEventMap>(
    type: K,
    listener: (this: M3eAutocompleteElement, ev: M3eAutocompleteElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;

  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;

  removeEventListener<K extends keyof M3eAutocompleteElementEventMap>(
    type: K,
    listener: (this: M3eAutocompleteElement, ev: M3eAutocompleteElementEventMap[K]) => void,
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
    "m3e-autocomplete": M3eAutocompleteElement;
  }
}
