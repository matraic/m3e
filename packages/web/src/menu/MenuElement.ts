/* eslint-disable @typescript-eslint/no-unsafe-declaration-merging */
import { css, CSSResultGroup, html, LitElement, PropertyValues, unsafeCSS } from "lit";
import { property, query } from "lit/decorators.js";

import {
  DesignToken,
  Role,
  AttachInternals,
  addCustomState,
  setCustomState,
  deleteCustomState,
  customElement,
  SuppressInitialAnimation,
  registerStyleSheet,
  ClickOutsideController,
  MutationController,
  ResizeController,
  setCustomEnumState,
} from "@m3e/web/core";

import { RovingTabIndexManager } from "@m3e/web/core/a11y";
import { positionAnchor } from "@m3e/web/core/anchoring";
import { DirectionalityController } from "@m3e/web/core/bidi";

import { M3eMenuItemElement } from "./MenuItemElement";
import { isMenuPositionX, MenuPositionX, MenuPositionY } from "./MenuPosition";
import { MenuItemElementBase } from "./MenuItemElementBase";
import { isMenuVariant, MenuVariant } from "./MenuVariant";

/**
 * Presents a list of choices on a temporary surface.
 *
 * @description
 * The `m3e-menu` component presents a list of choices on a temporary surface, typically anchored to a trigger element.
 * It supports dynamic positioning via `position-x` and `position-y` attributes, and renders its contents through the default slot.
 *
 * @example
 * Nest a menu trigger in a clickable element and connect its `for` attribute to the menu id.
 *
 * ```html
 * <m3e-button>
 *   <m3e-menu-trigger for="menu">Menu</m3e-menu-trigger>
 * </m3e-button>
 * <m3e-menu id="menu">
 *   <m3e-menu-item>Item 1</m3e-menu-item>
 *   <m3e-menu-item>Item 2</m3e-menu-item>
 * </m3e-menu>
 * ```
 *
 * @example
 * Use `variant` to choose `standard` (default) or `vibrant`.
 *
 * ```html
 * <!-- Trigger omitted for brevity -->
 * <m3e-menu id="menu" variant="vibrant">
 *   <m3e-menu-item>Item 1</m3e-menu-item>
 *   <m3e-menu-item>Item 2</m3e-menu-item>
 * </m3e-menu>
 * ```
 *
 * @example
 * Use the `icon` and `trailing-icon` slots for menu item icons.
 *
 * ```html
 * <!-- Trigger omitted for brevity -->
 * <m3e-menu id="menu">
 *   <m3e-menu-item>
 *     <m3e-icon slot="icon" name="dialpad"></m3e-icon>
 *     Redial
 *   </m3e-menu-item>
 *   <m3e-menu-item>
 *     <m3e-icon slot="icon" name="voicemail"></m3e-icon>
 *     Check voice mail
 *   </m3e-menu-item>
 *   <m3e-menu-item>
 *     <m3e-icon slot="icon" name="notifications_off"></m3e-icon>
 *     Disable alerts
 *   </m3e-menu-item>
 * </m3e-menu>
 * ```
 *
 * @example
 * Use `disabled` to disable a menu item.
 *
 * ```html
 * <!-- Trigger omitted for brevity -->
 * <m3e-menu id="menu">
 *   <m3e-menu-item disabled>
 *     <m3e-icon slot="icon" name="dialpad"></m3e-icon>
 *     Redial
 *   </m3e-menu-item>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-menu>
 * ```
 *
 * @example
 * Use checkbox menu items for independent selections and `checked` to control their state.
 *
 * ```html
 * <!-- Trigger omitted for brevity -->
 * <m3e-menu id="menu">
 *   <m3e-menu-item-checkbox checked>
 *     <m3e-icon slot="icon" name="format_bold"></m3e-icon>
 *     Bold
 *   </m3e-menu-item-checkbox>
 *   <m3e-menu-item-checkbox>
 *     <m3e-icon slot="icon" name="format_italic"></m3e-icon>
 *     Italic
 *   </m3e-menu-item-checkbox>
 *   <m3e-menu-item-checkbox>
 *     <m3e-icon slot="icon" name="format_underlined"></m3e-icon>
 *     Underline
 *   </m3e-menu-item-checkbox>
 * </m3e-menu>
 * ```
 *
 * @example
 * Use radio menu items for single selection and `checked` to control their state.
 *
 * ```html
 * <!-- Trigger omitted for brevity -->
 * <m3e-menu id="menu">
 *   <m3e-menu-item-radio checked>Ascending</m3e-menu-item-radio>
 *   <m3e-menu-item-radio>Descending</m3e-menu-item-radio>
 * </m3e-menu>
 * ```
 *
 * @example
 * Use menu item groups to organize independent sets of radio items.
 *
 * ```html
 * <!-- Trigger omitted for brevity -->
 * <m3e-menu id="menu">
 *   <m3e-menu-item-group>
 *     <m3e-menu-item-radio checked>Ascending</m3e-menu-item-radio>
 *     <m3e-menu-item-radio>Descending</m3e-menu-item-radio>
 *   </m3e-menu-item-group>
 *   <m3e-divider></m3e-divider>
 *   <m3e-menu-item-group>
 *     <m3e-menu-item-radio checked>Alphabetical</m3e-menu-item-radio>
 *     <m3e-menu-item-radio>By Date</m3e-menu-item-radio>
 *   </m3e-menu-item-group>
 * </m3e-menu>
 * ```
 *
 * @example
 * Use a menu gap to separate actions. It appears as a divider when the menu scrolls.
 *
 * ```html
 * <!-- Trigger omitted for brevity -->
 * <m3e-menu id="menu">
 *   <m3e-menu-item>Undo</m3e-menu-item>
 *   <m3e-menu-item>Redo</m3e-menu-item>
 *   <m3e-menu-gap></m3e-menu-gap>
 *   <m3e-menu-item>Cut</m3e-menu-item>
 *   <m3e-menu-item>Copy</m3e-menu-item>
 * </m3e-menu>
 * ```
 *
 * @example
 * Nest a menu trigger in a menu item and connect it to the submenu by id.
 *
 * ```html
 * <m3e-button>
 *   <m3e-menu-trigger for="menu1">Menu with submenus</m3e-menu-trigger>
 * </m3e-button>
 * <m3e-menu id="menu1">
 *   <m3e-menu-item>
 *     <m3e-menu-trigger for="submenu1">Fruits with A</m3e-menu-trigger>
 *   </m3e-menu-item>
 *   <m3e-menu-item>Grapes</m3e-menu-item>
 *   <m3e-menu-item>Olive</m3e-menu-item>
 *   <m3e-menu-item>Orange</m3e-menu-item>
 * </m3e-menu>
 * <m3e-menu id="submenu1">
 *   <m3e-menu-item>Apricot</m3e-menu-item>
 *   <m3e-menu-item>Avocado</m3e-menu-item>
 *   <m3e-menu-item>
 *     <m3e-menu-trigger for="submenu2">Apples</m3e-menu-trigger>
 *   </m3e-menu-item>
 * </m3e-menu>
 * <m3e-menu id="submenu2">
 *   <m3e-menu-item>Fuji</m3e-menu-item>
 *   <m3e-menu-item>Granny Smith</m3e-menu-item>
 *   <m3e-menu-item>Red Delicious</m3e-menu-item>
 * </m3e-menu>
 * ```
 *
 * @example
 * Apply a density scale of `-3` to adjust spacing.
 *
 * ```html
 * <!-- Trigger omitted for brevity -->
 * <m3e-menu id="menu" class="density-3">
 *   <m3e-menu-item>
 *     <m3e-icon slot="icon" name="stars"></m3e-icon>
 *     Item 1
 *   </m3e-menu-item>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-menu>
 * <!-- Additional menus omitted for brevity -->
 * ```
 *
 * ```css
 * .density-3 {
 *   --md-sys-density-scale: -3;
 * }
 * ```
 *
 * @tag m3e-menu
 *
 * @slot - Renders the contents of the menu.
 *
 * @attr position-x - The position of the menu, on the x-axis.
 * @attr position-y - The position of the menu, on the y-axis.
 * @attr variant - The appearance variant of the menu.
 *
 * @fires beforetoggle - Dispatched before the toggle state changes.
 * @fires toggle - Dispatched after the toggle state has changed.
 *
 * @cssprop --m3e-menu-container-shape - Controls the corner radius of the menu container.
 * @cssprop --m3e-menu-container-shape-family - Corner family applied to all corners of the menu container.
 * @cssprop --m3e-menu-container-shape-family-start-start - Corner family of the block-start, inline-start corner.
 * @cssprop --m3e-menu-container-shape-family-start-end - Corner family of the block-start, inline-end corner.
 * @cssprop --m3e-menu-container-shape-family-end-start - Corner family of the block-end, inline-start corner.
 * @cssprop --m3e-menu-container-shape-family-end-end - Corner family of the block-end, inline-end corner.
 * @cssprop --m3e-menu-active-container-shape - Controls the corner radius of the menu container when active.
 * @cssprop --m3e-menu-container-min-width - Minimum width of the menu container.
 * @cssprop --m3e-menu-container-max-width - Maximum width of the menu container.
 * @cssprop --m3e-menu-container-max-height - Maximum height of the menu container.
 * @cssprop --m3e-menu-container-padding-block - Vertical padding inside the menu container.
 * @cssprop --m3e-menu-container-padding-inline - Horizontal padding inside the menu container.
 * @cssprop --m3e-menu-container-color - Background color of the menu container.
 * @cssprop --m3e-menu-container-elevation - Box shadow elevation of the menu container.
 * @cssprop --m3e-vibrant-menu-container-color - Background color of the menu container for vibrant variant.
 * @cssprop --m3e-menu-divider-spacing - Vertical spacing around slotted `m3e-divider` elements.
 * @cssprop --m3e-menu-gap - Gap between content in the menu.
 * @cssprop --m3e-menu-group-gap - Size of the transparent gap between menu surfaces.
 */
@customElement("m3e-menu")
export class M3eMenuElement extends SuppressInitialAnimation(AttachInternals(Role(LitElement, "menu"))) {
  /** @private */ readonly #directionality = new DirectionalityController(this);
  static {
    registerStyleSheet(css`
      m3e-menu > m3e-divider {
        margin-block: var(--m3e-menu-divider-spacing, ${DesignToken.measurement.space100});
      }
    `);
  }

  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
    :host {
      position: absolute;
      direction: var(--_menu-direction, inherit);
      padding: unset;
      margin: unset;
      border: unset;
      overflow-y: auto;
      overflow-x: visible;
      scrollbar-width: ${DesignToken.scrollbar.thinWidth};
      scrollbar-color: ${DesignToken.scrollbar.color};
      scroll-padding-block: calc(
        var(--m3e-focus-ring-thickness, 3px) +
          var(--m3e-menu-container-padding-block, ${DesignToken.measurement.space50})
      );
      corner-start-start-shape: var(
        --m3e-menu-container-shape-family-start-start,
        var(--m3e-menu-container-shape-family, ${DesignToken.shape.family.startStart})
      );
      corner-start-end-shape: var(
        --m3e-menu-container-shape-family-start-end,
        var(--m3e-menu-container-shape-family, ${DesignToken.shape.family.startEnd})
      );
      corner-end-start-shape: var(
        --m3e-menu-container-shape-family-end-start,
        var(--m3e-menu-container-shape-family, ${DesignToken.shape.family.endStart})
      );
      corner-end-end-shape: var(
        --m3e-menu-container-shape-family-end-end,
        var(--m3e-menu-container-shape-family, ${DesignToken.shape.family.endEnd})
      );
      min-width: var(--m3e-menu-container-min-width, 112px);
      max-width: var(--m3e-menu-container-max-width, 280px);
      max-height: var(--m3e-menu-container-max-height, 282px);
      box-shadow: var(--m3e-menu-container-elevation, ${DesignToken.elevation.level3});
      opacity: 0;
      display: none;
    }
    :host([hidden]) {
      display: none;
    }
    .base {
      contain: layout style paint;
      display: flex;
      flex-direction: column;
      row-gap: var(--m3e-menu-gap, ${DesignToken.measurement.space25});
      min-width: inherit;
      max-width: inherit;
      line-height: 0;
      padding-block: var(--m3e-menu-container-padding-block, ${DesignToken.measurement.space50});
      padding-inline: var(--m3e-menu-container-padding-inline, ${DesignToken.measurement.space50});
      --m3e-focus-ring-outward-offset: 0px;
      --m3e-focus-ring-growth-factor: 1.5;
    }
    :host(:is(:state(--has-gaps), :--has-gaps):not(:is(:state(--gap-scroll), :--gap-scroll))) {
      overflow: visible;
      background-color: transparent;
      box-shadow: none;
    }
    :host(:is(:state(--has-gaps), :--has-gaps):not(:is(:state(--gap-scroll), :--gap-scroll))) .base {
      position: relative;
      contain: layout style;
      isolation: isolate;
      border-radius: inherit;
    }
    .surfaces {
      position: absolute;
      inset: 0;
      z-index: -1;
      pointer-events: none;
      border-radius: inherit;
    }
    .surface {
      position: absolute;
      inset-inline: 0;
      border-radius: inherit;
      corner-start-start-shape: var(
        --m3e-menu-container-shape-family-start-start,
        var(--m3e-menu-container-shape-family, ${DesignToken.shape.family.startStart})
      );
      corner-start-end-shape: var(
        --m3e-menu-container-shape-family-start-end,
        var(--m3e-menu-container-shape-family, ${DesignToken.shape.family.startEnd})
      );
      corner-end-start-shape: var(
        --m3e-menu-container-shape-family-end-start,
        var(--m3e-menu-container-shape-family, ${DesignToken.shape.family.endStart})
      );
      corner-end-end-shape: var(
        --m3e-menu-container-shape-family-end-end,
        var(--m3e-menu-container-shape-family, ${DesignToken.shape.family.endEnd})
      );
      background-color: var(
        --_menu-surface-color,
        var(--m3e-menu-container-color, ${DesignToken.color.surfaceContainer})
      );
      box-shadow: var(--m3e-menu-container-elevation, ${DesignToken.elevation.level3});
    }
    :host(:is(:state(--gap-scroll), :--gap-scroll)) {
      --_menu-gap-height: var(--m3e-divider-thickness, 1px);
      --_menu-gap-margin: var(--m3e-menu-divider-spacing, ${DesignToken.measurement.space100});
      --_menu-gap-line-display: block;
    }
    :host(:not(:is(:state(--active), :--active))) {
      border-radius: var(--m3e-menu-container-shape, ${DesignToken.shape.corner.small});
    }
    :host(:not(:is(:state(--active), :--active))) .base {
      --m3e-menu-item-first-child-shape: ${DesignToken.shape.corner.extraSmall};
      --m3e-menu-item-last-child-shape: ${DesignToken.shape.corner.extraSmall};
    }
    :host(:is(:state(--active), :--active)) {
      border-radius: var(--m3e-menu-active-container-shape, ${DesignToken.shape.corner.large});
    }
    :host(:not(:is(:state(--no-animate), :--no-animate))) {
      transition: ${unsafeCSS(
        `opacity ${DesignToken.motion.duration.short2} ${DesignToken.motion.easing.standard}, 
        transform ${DesignToken.motion.duration.short2} ${DesignToken.motion.easing.standard},
        overlay ${DesignToken.motion.duration.short2} ${DesignToken.motion.easing.standard} allow-discrete,
        display ${DesignToken.motion.duration.short2} ${DesignToken.motion.easing.standard} allow-discrete,
        border-radius ${DesignToken.motion.spring.fastEffects}`,
      )};
    }
    :host(:not([submenu])) {
      transform: scaleY(0.8);
    }
    :host(:not([submenu]):is(:state(--closing-submenus), :--closing-submenus):not(:popover-open)) {
      transform: scaleY(1);
    }
    :host(:not([submenu]):popover-open) {
      transform: scaleY(1);
      animation: bounce-open ${DesignToken.motion.spring.fastSpatial};
    }
    @keyframes bounce-open {
      0% {
        transform: scaleY(0);
      }
      100% {
        transform: scaleY(1);
      }
    }
    :host::backdrop {
      background-color: transparent;
    }
    :host(:popover-open) {
      display: block;
      opacity: 1;
    }
    :host(:is(:state(--bottom), :--bottom)) {
      transform-origin: top;
    }
    :host(:is(:state(--top), :--top)) {
      transform-origin: bottom;
    }
    :host(:is(:state(--shift-up), :--shift-up)) {
      margin-top: var(--m3e-menu-container-padding-block, ${DesignToken.measurement.space50});
    }
    :host(:is(:state(--vibrant), :--vibrant)) {
      background-color: var(--m3e-vibrant-menu-container-color, ${DesignToken.color.tertiaryContainer});
      --_menu-surface-color: var(--m3e-vibrant-menu-container-color, ${DesignToken.color.tertiaryContainer});
      --m3e-menu-item-color: var(--m3e-vibrant-menu-item-color, ${DesignToken.color.onTertiaryContainer});
      --m3e-menu-item-container-hover-color: var(
        --m3e-vibrant-menu-item-container-hover-color,
        ${DesignToken.color.onTertiaryContainer}
      );
      --m3e-menu-item-container-focus-color: var(
        --m3e-vibrant-menu-item-container-focus-color,
        ${DesignToken.color.onTertiaryContainer}
      );
      --m3e-menu-item-ripple-color: var(--m3e-vibrant-menu-item-ripple-color, ${DesignToken.color.onTertiaryContainer});
      --m3e-menu-item-active-state-layer-color: var(
        --m3e-vibrant-menu-item-active-state-layer-color,
        ${DesignToken.color.onTertiaryContainer}
      );
      --m3e-menu-item-selected-color: var(--m3e-vibrant-menu-item-selected-color, ${DesignToken.color.onTertiary});
      --m3e-menu-item-selected-container-color: var(
        --m3e-vibrant-menu-item-selected-container-color,
        ${DesignToken.color.tertiary}
      );
      --m3e-menu-item-selected-container-hover-color: var(
        --m3e-vibrant-menu-item-selected-container-hover-color,
        ${DesignToken.color.onTertiary}
      );
      --m3e-menu-item-container-selected-focus-color: var(
        --m3e-vibrant-menu-item-selected-container-focus-color,
        ${DesignToken.color.onTertiary}
      );
      --m3e-menu-item-selected-ripple-color: var(
        --m3e-vibrant-menu-item-selected-ripple-color,
        ${DesignToken.color.onTertiary}
      );
      --m3e-menu-item-disabled-color: var(
        --m3e-vibrant-menu-item-disabled-color,
        ${DesignToken.color.onTertiaryContainer}
      );
    }
    :host(:is(:state(--standard), :--standard)) {
      background-color: var(--m3e-menu-container-color, ${DesignToken.color.surfaceContainer});
    }
    @starting-style {
      :host(:popover-open) {
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion) {
      :host(:not(:is(:state(--no-animate), :--no-animate))) {
        transition: none;
      }
      :host(:not([submenu]):popover-open) {
        animation: none;
      }
    }
    @media (forced-colors: active) {
      :host {
        background-color: Menu;
        color: MenuText;
        outline: 1px solid MenuText;
      }
      :host(:is(:state(--has-gaps), :--has-gaps):not(:is(:state(--gap-scroll), :--gap-scroll))) {
        background-color: transparent;
        outline: none;
      }
      .surface {
        background-color: Menu;
        outline: 1px solid MenuText;
      }
    }
  `;

  /** @private */ static __activeMenu?: M3eMenuElement;

  /** @private */ #trigger?: HTMLElement;
  /** @private */ #anchorCleanup?: () => void;
  /** @private */ #positionVersion = 0;
  /** @private */ #showVersion = 0;
  /** @private */ #anchorLastPosition?: {
    x: number;
    y: number;
  };

  /** @private */ @query(".base") private readonly _base?: HTMLElement;
  /** @private */ @query(".surfaces") private readonly _surfaces?: HTMLElement;
  /** @private */ #gapFrame?: number;

  /** @private */ readonly #gapResizeController = new ResizeController(this, {
    skipInitial: true,
    callback: () => this.#scheduleGapLayout(),
  });

  /** @private */ readonly #listManager = new RovingTabIndexManager<MenuItemElementBase>()
    .withWrap()
    .withHomeAndEnd()
    .withVerticalOrientation();

  /** @private */ readonly #keyDownHandler = (e: KeyboardEvent) => this.#handleKeyDown(e);
  /** @private */ readonly #mouseEnterHandler = () => this.#handleMouseEnter();

  /** @private */ readonly #clickOutsideController = new ClickOutsideController(this, {
    target: null,
    callback: (composedPath) => {
      // If the menu isn't a submenu and no submenu is being clicked, close the entire menu
      if (!this.submenu && !composedPath.some((x) => x instanceof M3eMenuElement)) {
        this.hide();
      }
    },
  });

  /** @private */ readonly #toggleHandler = (e: ToggleEvent) => {
    switch (e.newState) {
      case "open":
        this.#clickOutsideController.observe(this);
        if (this.#trigger) {
          this.#clickOutsideController.observe(this.#trigger);
        }
        setTimeout(() => this.#listManager.setActiveItem(this.#listManager.items.find((x) => !x.disabled)), 40);
        this.#scheduleGapLayout();
        break;

      case "closed":
        this.#clickOutsideController.unobserveAll();
        this.#positionVersion++;
        this.#anchorCleanup?.();
        this.#anchorCleanup = undefined;
        this.#anchorLastPosition = undefined;
        break;
    }
  };

  /**
   * The position of the menu, on the x-axis.
   * @default "after"
   */
  @property({ attribute: "position-x" }) positionX: MenuPositionX = "after";

  /**
   * The position of the menu, on the y-axis.
   * @default "below"
   */
  @property({ attribute: "position-y" }) positionY: MenuPositionY = "below";

  /**
   * The appearance variant of the menu.
   * @default "standard"
   */
  @property({ reflect: true, useDefault: true }) variant: MenuVariant = "standard";

  /** The items of the menu. */
  get items(): ReadonlyArray<MenuItemElementBase> {
    return this.#listManager.items;
  }

  /** Whether the menu is open. */
  get isOpen() {
    return this.#trigger !== undefined;
  }

  /** Whether the menu is a submenu. */
  @property({ type: Boolean, reflect: true }) submenu = false;

  constructor() {
    super();

    this.#directionality.observe(() => {
      // Match logical CSS layout to positioning while allowing explicit host styles.
      this.style.setProperty("--_menu-direction", this.#directionality.direction);
      if (this.#trigger) void this.#positionMenu(this.#trigger);
    });
    new MutationController(this, {
      skipInitial: true,
      config: {
        attributes: true,
        attributeFilter: ["hidden", "style", "class"],
        childList: true,
        subtree: true,
      },
      callback: (records) => {
        if (records.some((record) => record.type === "childList")) {
          this.#handleSlotChange();
        } else {
          this.#observeGapContent();
          this.#scheduleGapLayout();
        }
      },
    });
  }

  /** @inheritdoc */
  override connectedCallback(): void {
    super.connectedCallback();
    this.style.setProperty("--_menu-direction", this.#directionality.direction);

    this.#applyVariant();
    this.#applyPosition();

    this.tabIndex = -1;
    this.setAttribute("popover", "manual");
    this.addEventListener("keydown", this.#keyDownHandler);
    this.addEventListener("mouseenter", this.#mouseEnterHandler);
    this.addEventListener("toggle", this.#toggleHandler);

    if (this._base) {
      this.#handleSlotChange();
    }
  }

  /** @inheritdoc */
  override disconnectedCallback(): void {
    super.disconnectedCallback();

    this.removeEventListener("keydown", this.#keyDownHandler);
    this.removeEventListener("mouseenter", this.#mouseEnterHandler);
    this.removeEventListener("toggle", this.#toggleHandler);

    if (this.#gapFrame !== undefined) {
      cancelAnimationFrame(this.#gapFrame);
      this.#gapFrame = undefined;
    }

    this.#showVersion++;
    this.#stopPositioning();
    if (this.#trigger) {
      this.#trigger.ariaExpanded = "false";
      this.#trigger = undefined;
    }
    this.#deactivate();
  }

  /**
   * Opens the menu.
   * @param {HTMLElement} trigger The element that triggered the menu.
   * @returns {Promise<void>} A `Promise` that resolves when the menu is opened.
   */
  async show(trigger: HTMLElement): Promise<void> {
    if (this.#trigger && this.#trigger !== trigger) {
      this.hide();
    }

    const showVersion = ++this.#showVersion;
    let direction;
    do {
      direction = this.#directionality.direction;
      await this.#positionMenu(trigger);
      if (showVersion !== this.#showVersion || !this.isConnected) return;
    } while (direction !== this.#directionality.direction);

    const parent = trigger.closest("m3e-menu");
    if (parent) {
      this.variant = parent.variant;
    } else {
      this._activate();
    }

    this.showPopover();

    this.#trigger = trigger;
    this.#trigger.ariaExpanded = "true";
  }

  /**
   * Positions the menu relative to its trigger.
   * @param {HTMLElement} trigger The element used to anchor the menu.
   * @private
   */
  async #positionMenu(trigger: HTMLElement): Promise<void> {
    const version = ++this.#positionVersion;
    this.#anchorCleanup?.();
    this.#anchorCleanup = undefined;
    let positionX = this.positionX;
    if (this.submenu && this.#directionality.direction === "rtl") {
      positionX = positionX === "before" ? "after" : "before";
    }

    const cleanup = await positionAnchor(
      this,
      trigger,
      {
        position: this.submenu
          ? positionX === "before"
            ? "left-start"
            : "right-start"
          : this.positionY === "above"
            ? positionX === "before"
              ? "top-end"
              : "top-start"
            : positionX === "before"
              ? "bottom-end"
              : "bottom-start",
        direction: () => this.#directionality.direction,
        inline: true,
        flip: true,
        shift: this.submenu ? "both" : "main",
        offset: !this.submenu ? 4 : undefined,
      },
      (x, y, position) => {
        if (version !== this.#positionVersion) return;
        if (!this.submenu) {
          setCustomState(this, "--top", position.includes("top"));
          setCustomState(this, "--bottom", position.includes("bottom"));
        } else {
          const top = this.#getAbsolutePosition(trigger).y;
          setCustomState(this, "--shift-up", Math.round(y) !== Math.round(top));
        }

        if (this.#anchorLastPosition?.x !== x) {
          this.style.left = `${x}px`;
          this.style.right = "auto";
        }

        if (this.#anchorLastPosition?.y !== y) {
          this.style.top = `${y}px`;
        }

        this.#anchorLastPosition = { x, y };
      },
    );
    if (version !== this.#positionVersion) {
      cleanup();
    } else {
      this.#anchorCleanup = cleanup;
    }
  }

  /**
   * Hides the menu.
   * @param {boolean} [restoreFocus=false] Whether to restore focus to the menu's trigger.
   */
  hide(restoreFocus: boolean = false): void {
    this.#showVersion++;
    this.#stopPositioning();
    if (this.isOpen) {
      setCustomState(
        this,
        "--closing-submenus",
        this.#listManager.items.some((item) => (<M3eMenuItemElement>item).submenu?.isOpen),
      );
    }

    for (const item of this.#listManager.items) {
      const submenu = (<M3eMenuItemElement>item).submenu;
      if (submenu && submenu.isOpen) {
        submenu.hide();
      }
    }

    this.#deactivate();
    this.hidePopover();

    if (this.#trigger) {
      this.#trigger.ariaExpanded = "false";
      if (restoreFocus) {
        this.#trigger.focus();
      }
      this.#trigger = undefined;
    }
  }

  /** Stops pending and active position updates. @private */
  #stopPositioning(): void {
    this.#positionVersion++;
    this.#anchorCleanup?.();
    this.#anchorCleanup = undefined;
    this.#anchorLastPosition = undefined;
  }

  /**
   * Closes this menu and any parenting menus.
   * @param {boolean} [restoreFocus=false] Whether to restore focus to the menu's trigger.
   */
  hideAll(restoreFocus: boolean = false): void {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    let menu: M3eMenuElement = this;
    while (menu.#trigger) {
      const parent = menu.#trigger.closest("m3e-menu");
      if (!parent) {
        break;
      }
      menu = parent;
    }
    menu.hide(restoreFocus);
  }

  /**
   * Toggles the menu.
   * @param {HTMLElement} trigger The element that triggered the menu.
   * @returns {Promise<void>} A `Promise` that resolves when the menu is opened or closed.
   */
  async toggle(trigger: HTMLElement): Promise<void> {
    if (this.#trigger) {
      this.hide();
    } else {
      await this.show(trigger);
    }
  }

  /** @inheritdoc */
  protected override willUpdate(_changedProperties: PropertyValues<this>): void {
    super.willUpdate(_changedProperties);

    if (_changedProperties.has("variant")) {
      this.#applyVariant();
    }
    if (_changedProperties.has("positionX") || _changedProperties.has("positionY")) {
      this.#applyPosition();
    }
  }

  /** @inheritdoc */
  protected override render(): unknown {
    return html`<div class="base">
      <div class="surfaces" aria-hidden="true"></div>
      <slot @slotchange=${this.#handleSlotChange}></slot>
    </div>`;
  }

  /** @private */
  #applyVariant(): void {
    if (!isMenuVariant(this.variant)) {
      this.variant = "standard";
    }
    setCustomEnumState(this, this.variant, "standard", "vibrant");
  }

  /** @private */
  #applyPosition(): void {
    if (!isMenuPositionX(this.positionX)) {
      this.positionX = "after";
    }
    if (!isMenuPositionX(this.positionY)) {
      this.positionY = "below";
    }
  }

  /** @private */
  #handleSlotChange(): void {
    const { added } = this.#listManager.setItems(
      [
        ...this.querySelectorAll<MenuItemElementBase>("m3e-menu-item,m3e-menu-item-checkbox,m3e-menu-item-radio"),
      ].filter((x) => x.closest("m3e-menu") === this),
    );

    if (!this.#listManager.activeItem) {
      this.#listManager.updateActiveItem(added.find((x) => !x.disabled));
    }

    this.#applyItemShapes([]);
    this.#observeGapContent();
    this.#scheduleGapLayout();
  }

  /** @private */
  #observeGapContent(): void {
    const targets = new Set<HTMLElement>([this]);
    if (this._base) {
      targets.add(this._base);
    }

    for (const element of this.querySelectorAll<HTMLElement>(
      "m3e-menu-gap,m3e-menu-item,m3e-menu-item-checkbox,m3e-menu-item-radio",
    )) {
      if (element.closest("m3e-menu") === this) {
        targets.add(element);
      }
    }

    for (const target of this.#gapResizeController.targets) {
      if (!targets.has(target)) {
        this.#gapResizeController.unobserve(target);
      }
    }

    for (const target of targets) {
      this.#gapResizeController.observe(target);
    }
  }

  /** @private */
  #scheduleGapLayout(): void {
    if (this.#gapFrame === undefined && this.isConnected) {
      this.#gapFrame = requestAnimationFrame(() => {
        this.#gapFrame = undefined;
        this.#layoutGaps();
      });
    }
  }

  /** @private */
  #layoutGaps(): void {
    const base = this._base;
    const surfaces = this._surfaces;

    if (!base || !surfaces || !this.matches(":popover-open")) {
      return;
    }

    const gaps = [...this.children].filter(
      (x): x is HTMLElement =>
        x instanceof HTMLElement && x.localName === "m3e-menu-gap" && x.getClientRects().length > 0,
    );

    setCustomState(this, "--has-gaps", gaps.length > 0);

    if (!gaps.length) {
      deleteCustomState(this, "--gap-scroll");
      surfaces.replaceChildren();
      this.#applyItemShapes([]);
      return;
    }

    // Measure the preferred gap layout even when the previous layout used dividers.
    deleteCustomState(this, "--gap-scroll");

    const scrolls = base.offsetHeight > this.clientHeight;
    setCustomState(this, "--gap-scroll", scrolls);

    if (scrolls) {
      surfaces.replaceChildren();
      this.#applyItemShapes([]);
      return;
    }

    this.#applyItemShapes(gaps);

    const style = getComputedStyle(base);
    const paddingStart = parseFloat(style.paddingTop);
    const paddingEnd = parseFloat(style.paddingBottom);
    const boundaries = [0];

    for (const gap of gaps) {
      boundaries.push(gap.offsetTop + paddingEnd, gap.offsetTop + gap.offsetHeight - paddingStart);
    }

    boundaries.push(base.offsetHeight);

    const elements: HTMLElement[] = [];
    for (let i = 0; i < boundaries.length; i += 2) {
      const surface = document.createElement("div");
      surface.className = "surface";
      surface.style.top = `${boundaries[i]}px`;
      surface.style.height = `${Math.max(0, boundaries[i + 1] - boundaries[i])}px`;
      elements.push(surface);
    }

    surfaces.replaceChildren(...elements);
  }

  /** @private */
  #applyItemShapes(gaps: readonly HTMLElement[]): void {
    const items = this.#listManager.items;
    const first = new Set<MenuItemElementBase>();
    const last = new Set<MenuItemElementBase>();

    for (const gap of gaps) {
      let before: MenuItemElementBase | undefined;
      let after: MenuItemElementBase | undefined;

      for (const item of items) {
        if (!item.getClientRects().length) {
          continue;
        }

        if (gap.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_PRECEDING) {
          before = item;
        } else if (gap.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING) {
          after = item;
          break;
        }
      }

      if (before && after) {
        last.add(before);
        first.add(after);
      }
    }

    items.forEach((item, index) => {
      setCustomState(item, "--first", (index === 0 && !item.previousElementSibling) || first.has(item));
      setCustomState(item, "--last", index === items.length - 1 || last.has(item));
    });
  }

  /** @private */
  #handleKeyDown(e: KeyboardEvent): void {
    switch (e.key) {
      case "Right":
      case "ArrowRight":
        if (this.#directionality.direction === "rtl") {
          e.preventDefault();
          this.hide(true);
        } else {
          this.#listManager.onKeyDown(e);
        }

        break;
      case "Left":
      case "ArrowLeft":
        if (this.#directionality.direction === "ltr") {
          e.preventDefault();
          this.hide(true);
        } else {
          this.#listManager.onKeyDown(e);
        }

        break;

      case "Tab":
        this.hideAll();
        break;

      case "Escape":
        if (!e.shiftKey && !e.ctrlKey) {
          this.hide(true);
        }
        break;

      default:
        this.#listManager.onKeyDown(e);
        break;
    }
  }

  /** @private */
  #handleMouseEnter(): void {
    this._activate();
  }

  /** @private */
  #getAbsolutePosition(element: HTMLElement): { x: number; y: number } {
    let x = 0,
      y = 0;

    for (
      let current: HTMLElement | null = element;
      current;
      current = current.offsetParent instanceof HTMLElement ? current.offsetParent : null
    ) {
      x += current.offsetLeft - current.scrollLeft + current.clientLeft;
      y += current.offsetTop - current.scrollTop + current.clientTop;
    }

    return { x, y };
  }

  /** @internal */
  _activate(): void {
    if (this !== M3eMenuElement.__activeMenu) {
      if (M3eMenuElement.__activeMenu) {
        deleteCustomState(M3eMenuElement.__activeMenu, "--active");
      }
      M3eMenuElement.__activeMenu = this;
      addCustomState(M3eMenuElement.__activeMenu, "--active");
    }
  }

  /** @private */
  #deactivate(): void {
    if (this === M3eMenuElement.__activeMenu) {
      deleteCustomState(M3eMenuElement.__activeMenu, "--active");
      M3eMenuElement.__activeMenu = undefined;
    }
  }
}

interface M3eMenuElementEventMap extends HTMLElementEventMap {
  beforetoggle: ToggleEvent;
  toggle: ToggleEvent;
}

export interface M3eMenuElement {
  addEventListener<K extends keyof M3eMenuElementEventMap>(
    type: K,
    listener: (this: M3eMenuElement, ev: M3eMenuElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;

  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;

  removeEventListener<K extends keyof M3eMenuElementEventMap>(
    type: K,
    listener: (this: M3eMenuElement, ev: M3eMenuElementEventMap[K]) => void,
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
    "m3e-menu": M3eMenuElement;
  }
}
