import { html, PropertyValues } from "lit";
import { property } from "lit/decorators.js";

import {
  AttachInternals,
  Labelled,
  Dirty,
  Disabled,
  FormAssociated,
  formValue,
  Touched,
  Role,
  setCustomState,
  customElement,
} from "@m3e/web/core";

import { SelectionManager, selectionManager } from "@m3e/web/core/a11y";
import { DirectionalityController } from "@m3e/web/core/bidi";

import { M3eChipSetElement } from "./ChipSetElement";
import { M3eFilterChipElement } from "./FilterChipElement";

/**
 * A container that organizes filter chips into a cohesive group, enabling selection and
 * deselection of values used to refine content or trigger contextual behavior.
 *
 * @description
 * The `m3e-filter-chip-set` component presents a group of filter chips, enabling users to select
 * one or more options to filter content or data sets. It supports single and multi-selection,
 * keyboard navigation, accessibility, and seamless form association, providing expressive and
 * interactive filtering experiences in line with Material 3 guidelines.
 *
 * @example
 * Use a filter chip set to select a filter; chips support `outlined` and `elevated` variants.
 *
 * ```html
 * <m3e-filter-chip-set>
 *   <m3e-filter-chip>Outlined</m3e-filter-chip>
 *   <m3e-filter-chip variant="elevated">Elevated</m3e-filter-chip>
 * </m3e-filter-chip-set>
 * ```
 *
 * @example
 * Use `selected` to preselect a filter chip and the `icon` slot to identify its topic.
 *
 * ```html
 * <m3e-filter-chip-set aria-label="Filter by topic">
 *   <m3e-filter-chip selected>
 *     <m3e-icon slot="icon" name="palette"></m3e-icon>Design
 *   </m3e-filter-chip>
 *   <!-- Additional chips omitted for brevity -->
 * </m3e-filter-chip-set>
 * ```
 *
 * @example
 * Set `multi` on the filter chip set to allow more than one topic to be selected.
 *
 * ```html
 * <m3e-filter-chip-set aria-label="Filter by topic" multi>
 *   <m3e-filter-chip selected>
 *     <m3e-icon slot="icon" name="palette"></m3e-icon>Design
 *   </m3e-filter-chip>
 *   <m3e-filter-chip selected>
 *     <m3e-icon slot="icon" name="accessibility_new"></m3e-icon>Accessibility
 *   </m3e-filter-chip>
 *   <!-- Additional chips omitted for brevity -->
 * </m3e-filter-chip-set>
 * ```
 *
 * @example
 * Use `disabled` to disable a filter chip or `disabled-interactive` to leave it keyboard-focusable.
 *
 * ```html
 * <m3e-filter-chip-set aria-label="Filter by topic">
 *   <m3e-filter-chip disabled>
 *     <m3e-icon slot="icon" name="palette"></m3e-icon>Design
 *   </m3e-filter-chip>
 *   <m3e-filter-chip disabled-interactive>
 *     <m3e-icon slot="icon" name="accessibility_new"></m3e-icon>Accessibility
 *   </m3e-filter-chip>
 *   <!-- Additional chips omitted for brevity -->
 * </m3e-filter-chip-set>
 * ```
 *
 * @example
 * Use `disabled` to disable the whole filter chip set.
 *
 * ```html
 * <m3e-filter-chip-set aria-label="Filter by topic" multi disabled>
 *   <!-- Chips omitted for brevity -->
 * </m3e-filter-chip-set>
 * ```
 *
 * @example
 * Use `hide-selection-indicator` to suppress the check mark on selected filter chips.
 *
 * ```html
 * <m3e-filter-chip-set aria-label="Filter by topic" hide-selection-indicator>
 *   <m3e-filter-chip>Design </m3e-filter-chip>
 *   <m3e-filter-chip>Accessibility </m3e-filter-chip>
 *   <m3e-filter-chip><m3e-icon slot="icon" name="motion_photos_on"></m3e-icon>Motion </m3e-filter-chip>
 *   <m3e-filter-chip><m3e-icon slot="icon" name="description"></m3e-icon>Documentation </m3e-filter-chip>
 * </m3e-filter-chip-set>
 * ```
 *
 * @tag m3e-filter-chip-set
 *
 * @slot - Renders the chips of the set.
 *
 * @attr disabled - Whether the element is disabled.
 * @attr hide-selection-indicator - Whether to hide the selection indicator.
 * @attr multi - Whether multiple chips can be selected.
 * @attr name - The name that identifies the element when submitting the associated form.
 * @attr vertical - Whether the element is oriented vertically.
 *
 * @fires beforeinput - Dispatched before the selected state of a chip changes.
 * @fires input - Dispatched when the selected state of a chip changes.
 * @fires change - Dispatched when the selected state of a chip changes.
 *
 * @cssprop --m3e-chip-set-spacing - The spacing (gap) between chips in the set.
 */
@customElement("m3e-filter-chip-set")
export class M3eFilterChipSetElement extends Labelled(
  Dirty(Touched(FormAssociated(Disabled(AttachInternals(Role(M3eChipSetElement, "radiogroup")))))),
) {

  /** @private */ readonly #directionality = new DirectionalityController(this);
  /** @private */ #directionalitySubscription?: () => void;
  /** @private */ #defaultSelectedChips?: readonly M3eFilterChipElement[];

  /** @internal */
  readonly [selectionManager] = new SelectionManager<M3eFilterChipElement>()
    .onActiveItemChange(() => this[selectionManager].activeItem?.focus())
    .onSelectedItemsChange(() => this.requestUpdate())
    .withWrap()
    .withDirectionality(this.#directionality.direction);

  /**
   * Whether multiple chips can be selected.
   * @default false
   */
  @property({ type: Boolean }) multi = false;

  /**
   * Whether to hide the selection indicator.
   * @default false
   */
  @property({ attribute: "hide-selection-indicator", type: Boolean }) hideSelectionIndicator = false;

  /** The chips of the set. */
  get chips(): readonly M3eFilterChipElement[] {
    return this[selectionManager]?.items ?? [];
  }

  /** The selected chip(s) of the set. */
  get selected(): readonly M3eFilterChipElement[] {
    return this[selectionManager]?.selectedItems ?? [];
  }

  /** The selected (enabled) value(s) of the set. */
  get value(): string | readonly string[] | null {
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

  /** @inheritdoc */
  override connectedCallback(): void {
    super.connectedCallback();
    this[selectionManager].directionality = this.#directionality.direction;
    this.#directionalitySubscription = this.#directionality.observe(
      () => (this[selectionManager].directionality = this.#directionality.direction),
    );
  }

  /** @inheritdoc */
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#directionalitySubscription?.();
  }

  /** @inheritdoc */
  formResetCallback(): void {
    const defaultChips = this.#captureDefaultSelection();
    const manager = this[selectionManager];
    manager.multi = this.multi;
    this.#handleSlotChange();

    for (const chip of [...manager.selectedItems]) {
      manager.deselect(chip);
    }

    const availableDefaults = defaultChips.filter((chip) => manager.items.includes(chip));
    const chipsToRestore = this.multi ? availableDefaults : availableDefaults.slice(0, 1);
    for (const chip of chipsToRestore) {
      manager.select(chip, false);
    }

    this.markAsPristine();
    this.markAsUntouched();
  }

  /** @inheritdoc */
  protected override firstUpdated(changedProperties: PropertyValues<this>): void {
    super.firstUpdated(changedProperties);
    this.#captureDefaultSelection();
  }

  /** @inheritdoc */
  protected override update(changedProperties: PropertyValues<this>): void {
    // Selection changes can request an update, so synchronize the manager before rendering.
    if (changedProperties.has("vertical")) {
      this[selectionManager].vertical = this.vertical;
    }

    if (changedProperties.has("disabled") && (changedProperties.get("disabled") !== undefined || this.disabled)) {
      this[selectionManager].disabled = this.disabled;
    }

    if (changedProperties.has("multi")) {
      this.role = this.multi ? "group" : "radiogroup";
      this.#updateChipRole();
      this[selectionManager].multi = this.multi;
      this[selectionManager].disableRovingTabIndex(this.multi);
    }

    if (changedProperties.has("multi") || changedProperties.has("disabled")) {
      // aria-disabled is not supported on radiogroup roles.
      this.ariaDisabled = this.multi && this.disabled ? "true" : null;
    }

    if (changedProperties.has("hideSelectionIndicator")) {
      this.chips.forEach((x) => setCustomState(x, "--hide-selection", this.hideSelectionIndicator));
    }

    super.update(changedProperties);

    if (changedProperties.has("multi") || changedProperties.has("vertical")) {
      // The Vertical mixin sets aria-orientation, which is unsupported on a group.
      this.ariaOrientation = this.multi ? null : this.vertical ? "vertical" : "horizontal";
    }
  }

  /** @inheritdoc */
  protected override render(): unknown {
    return html`<slot
      @slotchange=${this.#handleSlotChange}
      @keydown=${this.#handleKeyDown}
      @change=${this.#handleChange}
    ></slot>`;
  }

  /** @private */
  #captureDefaultSelection(): readonly M3eFilterChipElement[] {
    if (!this.#defaultSelectedChips) {
      const selected = [...this.querySelectorAll("m3e-filter-chip")].filter((chip) => chip.selected);
      this.#defaultSelectedChips = this.multi ? selected : selected.slice(0, 1);
    }
    return this.#defaultSelectedChips;
  }

  /** @private */
  #handleSlotChange() {
    const { added } = this[selectionManager].setItems([...this.querySelectorAll("m3e-filter-chip")]);
    added.forEach((x) => setCustomState(x, "--hide-selection", this.hideSelectionIndicator));
    this.#updateChipRole();
  }

  /** @private */
  #handleKeyDown(e: KeyboardEvent): void {
    if (!this.multi) {
      this[selectionManager].onKeyDown(e);
    }
  }

  /** @private */
  #handleChange(e: Event): void {
    e.stopPropagation();
    this.dispatchEvent(new Event("change", { bubbles: true }));
  }

  /** @private */
  #updateChipRole(): void {
    this.chips.forEach((x) => {
      if (this.multi) {
        x.role = "button";
        x.ariaPressed = `${x.selected}`;
        x.ariaSelected = x.ariaChecked = null;
      } else {
        x.role = "radio";
        x.ariaChecked = `${x.selected}`;
        x.ariaPressed = x.ariaSelected = null;
      }
    });
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "m3e-filter-chip-set": M3eFilterChipSetElement;
  }
}
