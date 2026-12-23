import { CSSResultGroup, html, LitElement, PropertyValues } from "lit";
import { property } from "lit/decorators.js";

import {
  AttachInternals,
  customElement,
  HtmlFor,
  Role,
  setCustomEnumState,
  setCustomState,
  Vertical,
  waitForUpdate,
} from "@m3e/web/core";
import { RovingTabIndexManager, M3eInteractivityChecker } from "@m3e/web/core/a11y";
import { DirectionalityController } from "@m3e/web/core/bidi";

import { isToolbarExitDirection, ToolbarExitDirection } from "./ToolbarExitDirection";
import { isToolbarScrollBehavior, ToolbarScrollBehavior } from "./ToolbarScrollBehavior";
import { isToolbarVariant, ToolbarVariant } from "./ToolbarVariant";
import { isToolbarShape, ToolbarShape } from "./ToolbarShape";

/** A physical edge of the screen toward which a toolbar exits. */
type ExitEdge = "top" | "bottom" | "left" | "right";

import { ToolbarShapeStyle, ToolbarStyle, ToolbarVariantStyle } from "./styles";

/**
 * Presents frequently used actions relevant to the current page.
 *
 * @description
 * The `m3e-toolbar` component presents contextual actions, navigation, and controls. Designed according to
 * Material 3 principles, it supports vertical and horizontal orientation, shape and variant customization,
 * and adaptive layout via CSS custom properties.
 *
 * @example
 * Use `variant` to choose `standard` (default) or `vibrant`.
 *
 * ```html
 * <m3e-toolbar variant="standard">
 *   <m3e-icon-button>
 *     <m3e-icon name="arrow_back"></m3e-icon>
 *   </m3e-icon-button>
 *   <m3e-icon-button>
 *     <m3e-icon name="arrow_forward"></m3e-icon>
 *   </m3e-icon-button>
 *   <m3e-icon-button width="wide" variant="filled">
 *     <m3e-icon name="add"></m3e-icon>
 *   </m3e-icon-button>
 *   <m3e-icon-button>
 *     <m3e-icon name="picture_in_picture"></m3e-icon>
 *   </m3e-icon-button>
 *   <m3e-icon-button>
 *     <m3e-icon name="more_vert"></m3e-icon>
 *   </m3e-icon-button>
 * </m3e-toolbar>
 * <m3e-toolbar variant="vibrant">
 *   <!-- Content omitted for brevity -->
 * </m3e-toolbar>
 * ```
 *
 * @example
 * Use `shape` to choose `square` (default) or `rounded`.
 *
 * ```html
 * <m3e-toolbar variant="vibrant" shape="rounded">
 *   <!-- Content omitted for brevity -->
 * </m3e-toolbar>
 * ```
 *
 * @example
 * Use `elevated` to raise the toolbar.
 *
 * ```html
 * <m3e-toolbar variant="vibrant" shape="rounded" elevated>
 *   <!-- Content omitted for brevity -->
 * </m3e-toolbar>
 * ```
 *
 * @example
 * Use `vertical` to orient the toolbar vertically.
 *
 * ```html
 * <m3e-toolbar variant="vibrant" shape="rounded" vertical>
 *   <!-- Content omitted for brevity -->
 * </m3e-toolbar>
 * ```
 *
 * @example
 * Attach a floating toolbar to a scroll container with `for` and use `scroll-behavior="exit-always"` to slide
 * it out of view as the container scrolls down and back in as soon as it scrolls up. Use `exit-direction`
 * to choose the edge it exits toward: `bottom` (default), `top`, `start` or `end`.
 *
 * ```html
 * <div class="frame">
 *   <div id="scrollContainer">
 *     <div class="scroll-item">Scroll down to hide, up to reveal</div>
 *   </div>
 *   <m3e-toolbar for="scrollContainer" scroll-behavior="exit-always" variant="vibrant" shape="rounded">
 *     <!-- Content omitted for brevity -->
 *   </m3e-toolbar>
 * </div>
 * ```
 *
 * ```css
 * .frame {
 *   position: relative;
 *   overflow: clip;
 * }
 * #scrollContainer {
 *   overflow-y: auto;
 *   height: 300px;
 * }
 * m3e-toolbar[for="scrollContainer"] {
 *   position: absolute;
 *   bottom: 16px;
 *   left: 50%;
 *   transform: translateX(-50%);
 * }
 * ```
 *
 * @example
 * Apply a density scale of `-3` to adjust spacing.
 *
 * ```html
 * <m3e-toolbar class="density-3">
 *   <!-- Content omitted for brevity -->
 * </m3e-toolbar>
 * ```
 *
 * ```css
 * .density-3 {
 *   --md-sys-density-scale: -3;
 * }
 * ```
 *
 * @tag m3e-toolbar
 *
 * @slot - Renders the content of the toolbar.
 *
 * @attr elevated - Whether the toolbar is elevated.
 * @attr exit-direction - The edge toward which the toolbar exits when hidden by its scroll behavior.
 * @attr for - The identifier of the scroll container to which this element is attached.
 * @attr scroll-behavior - The behavior applied when the attached scroll container is scrolled.
 * @attr shape - The shape of the toolbar.
 * @attr variant - The appearance variant of the toolbar.
 * @attr vertical - Whether the element is oriented vertically.
 *
 * @cssprop --m3e-toolbar-size - The size (height or width) of the toolbar.
 * @cssprop --m3e-toolbar-spacing - The gap between toolbar items.
 * @cssprop --m3e-toolbar-rounded-shape - Border radius for rounded shape.
 * @cssprop --m3e-toolbar-square-shape - Border radius for square shape.
 * @cssprop --m3e-toolbar-shape-family - Corner family applied to all corners of the toolbar.
 * @cssprop --m3e-toolbar-shape-family-start-start - Corner family of the block-start, inline-start corner.
 * @cssprop --m3e-toolbar-shape-family-start-end - Corner family of the block-start, inline-end corner.
 * @cssprop --m3e-toolbar-shape-family-end-start - Corner family of the block-end, inline-start corner.
 * @cssprop --m3e-toolbar-shape-family-end-end - Corner family of the block-end, inline-end corner.
 * @cssprop --m3e-toolbar-rounded-leading-space - Leading space for rounded shape.
 * @cssprop --m3e-toolbar-rounded-trailing-space - Trailing space for rounded shape.
 * @cssprop --m3e-toolbar-rounded-top-space - Top space for rounded shape.
 * @cssprop --m3e-toolbar-rounded-bottom-space - Bottom space for rounded shape.
 * @cssprop --m3e-toolbar-square-leading-space - Leading space for square shape.
 * @cssprop --m3e-toolbar-square-trailing-space - Trailing space for square shape.
 * @cssprop --m3e-toolbar-square-top-space - Top space for square shape.
 * @cssprop --m3e-toolbar-square-bottom-space - Bottom space for square shape.
 * @cssprop --m3e-toolbar-container-color - Container background color for all variants.
 * @cssprop --m3e-toolbar-button-container-color - Button container background color for all variants.
 * @cssprop --m3e-toolbar-selected-button-container-color - Selected button container background color for all variants.
 * @cssprop --m3e-toolbar-icon-color - Icon color for all variants.
 * @cssprop --m3e-toolbar-selected-icon-color - Selected icon color for all variants.
 * @cssprop --m3e-toolbar-label-color - Label color for all variants.
 * @cssprop --m3e-toolbar-selected-label-color - Selected label color for all variants.
 * @cssprop --m3e-toolbar-disabled-icon-color - Icon color when disabled for all variants.
 * @cssprop --m3e-toolbar-disabled-icon-opacity - Icon opacity when disabled for all variants.
 * @cssprop --m3e-toolbar-disabled-label-color - Label color when disabled for all variants.
 * @cssprop --m3e-toolbar-label-icon-opacity - Label opacity when disabled for all variants.
 * @cssprop --m3e-toolbar-hover-state-layer-color - State layer color on hover for all variants.
 * @cssprop --m3e-toolbar-hover-selected-state-layer-color - Selected state layer color on hover for all variants.
 * @cssprop --m3e-toolbar-hover-state-layer-opacity - State layer opacity on hover for all variants.
 * @cssprop --m3e-toolbar-hover-icon-color - Icon color on hover for all variants.
 * @cssprop --m3e-toolbar-hover-selected-icon-color - Selected icon color on hover for all variants.
 * @cssprop --m3e-toolbar-hover-label-color - Label color on hover for all variants.
 * @cssprop --m3e-toolbar-hover-selected-label-color - Selected label color on hover for all variants.
 * @cssprop --m3e-toolbar-focus-state-layer-color - State layer color on focus for all variants.
 * @cssprop --m3e-toolbar-focus-selected-state-layer-color - Selected state layer color on focus for all variants.
 * @cssprop --m3e-toolbar-focus-state-layer-opacity - State layer opacity on focus for all variants.
 * @cssprop --m3e-toolbar-focus-icon-color - Icon color on focus for all variants.
 * @cssprop --m3e-toolbar-focus-selected-icon-color - Selected icon color on focus for all variants.
 * @cssprop --m3e-toolbar-focus-label-color - Label color on focus for all variants.
 * @cssprop --m3e-toolbar-focus-selected-label-color - Selected label color on focus for all variants.
 * @cssprop --m3e-toolbar-pressed-state-layer-color - State layer color on press for all variants.
 * @cssprop --m3e-toolbar-pressed-selected-state-layer-color - Selected state layer color on press for all variants.
 * @cssprop --m3e-toolbar-pressed-state-layer-opacity - State layer opacity on press for all variants.
 * @cssprop --m3e-toolbar-pressed-icon-color - Icon color on press for all variants.
 * @cssprop --m3e-toolbar-pressed-selected-icon-color - Selected icon color on press for all variants.
 * @cssprop --m3e-toolbar-pressed-label-color - Label color on press for all variants.
 * @cssprop --m3e-toolbar-pressed-selected-label-color - Selected label color on press for all variants.
 * @cssprop --m3e-toolbar-standard-container-color - Container background color for the standard variant.
 * @cssprop --m3e-toolbar-standard-button-container-color - Button container background color for the standard variant.
 * @cssprop --m3e-toolbar-standard-selected-button-container-color - Selected button container background color for the standard variant.
 * @cssprop --m3e-toolbar-standard-icon-color - Icon color for the standard variant.
 * @cssprop --m3e-toolbar-standard-selected-icon-color - Selected icon color for the standard variant.
 * @cssprop --m3e-toolbar-standard-label-color - Label color for the standard variant.
 * @cssprop --m3e-toolbar-standard-selected-label-color - Selected label color for the standard variant.
 * @cssprop --m3e-toolbar-standard-disabled-icon-color - Icon color when disabled for the standard variant.
 * @cssprop --m3e-toolbar-standard-disabled-icon-opacity - Icon opacity when disabled for the standard variant.
 * @cssprop --m3e-toolbar-standard-disabled-label-color - Label color when disabled for the standard variant.
 * @cssprop --m3e-toolbar-standard-disabled-label-opacity - Label opacity when disabled for the standard variant.
 * @cssprop --m3e-toolbar-standard-hover-state-layer-color - State layer color on hover for the standard variant.
 * @cssprop --m3e-toolbar-standard-hover-selected-state-layer-color - Selected state layer color on hover for the standard variant.
 * @cssprop --m3e-toolbar-standard-hover-state-layer-opacity - State layer opacity on hover for the standard variant.
 * @cssprop --m3e-toolbar-standard-hover-icon-color - Icon color on hover for the standard variant.
 * @cssprop --m3e-toolbar-standard-hover-selected-icon-color - Selected icon color on hover for the standard variant.
 * @cssprop --m3e-toolbar-standard-hover-label-color - Label color on hover for the standard variant.
 * @cssprop --m3e-toolbar-standard-hover-selected-label-color - Selected label color on hover for the standard variant.
 * @cssprop --m3e-toolbar-standard-focus-state-layer-color - State layer color on focus for the standard variant.
 * @cssprop --m3e-toolbar-standard-focus-selected-state-layer-color - Selected state layer color on focus for the standard variant.
 * @cssprop --m3e-toolbar-standard-focus-state-layer-opacity - State layer opacity on focus for the standard variant.
 * @cssprop --m3e-toolbar-standard-focus-icon-color - Icon color on focus for the standard variant.
 * @cssprop --m3e-toolbar-standard-focus-selected-icon-color - Selected icon color on focus for the standard variant.
 * @cssprop --m3e-toolbar-standard-focus-label-color - Label color on focus for the standard variant.
 * @cssprop --m3e-toolbar-standard-focus-selected-label-color - Selected label color on focus for the standard variant.
 * @cssprop --m3e-toolbar-standard-pressed-state-layer-color - State layer color on press for the standard variant.
 * @cssprop --m3e-toolbar-standard-pressed-selected-state-layer-color - Selected state layer color on press for the standard variant.
 * @cssprop --m3e-toolbar-standard-pressed-state-layer-opacity - State layer opacity on press for the standard variant.
 * @cssprop --m3e-toolbar-standard-pressed-icon-color - Icon color on press for the standard variant.
 * @cssprop --m3e-toolbar-standard-pressed-selected-icon-color - Selected icon color on press for the standard variant.
 * @cssprop --m3e-toolbar-standard-pressed-label-color - Label color on press for the standard variant.
 * @cssprop --m3e-toolbar-standard-pressed-selected-label-color - Selected label color on press for the standard variant.
 * @cssprop --m3e-toolbar-vibrant-container-color - Container background color for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-button-container-color - Button container background color for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-selected-button-container-color - Selected button container background color for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-icon-color - Icon color for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-selected-icon-color - Selected icon color for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-label-color - Label color for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-selected-label-color - Selected label color for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-disabled-icon-color - Icon color when disabled for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-disabled-icon-opacity - Icon opacity when disabled for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-disabled-label-color - Label color when disabled for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-disabled-label-opacity - Label opacity when disabled for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-hover-state-layer-color - State layer color on hover for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-hover-selected-state-layer-color - Selected state layer color on hover for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-hover-state-layer-opacity - State layer opacity on hover for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-hover-icon-color - Icon color on hover for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-hover-selected-icon-color - Selected icon color on hover for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-hover-label-color - Label color on hover for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-hover-selected-label-color - Selected label color on hover for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-focus-state-layer-color - State layer color on focus for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-focus-selected-state-layer-color - Selected state layer color on focus for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-focus-state-layer-opacity - State layer opacity on focus for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-focus-icon-color - Icon color on focus for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-focus-selected-icon-color - Selected icon color on focus for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-focus-label-color - Label color on focus for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-focus-selected-label-color - Selected label color on focus for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-pressed-state-layer-color - State layer color on press for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-pressed-selected-state-layer-color - Selected state layer color on press for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-pressed-state-layer-opacity - State layer opacity on press for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-pressed-icon-color - Icon color on press for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-pressed-selected-icon-color - Selected icon color on press for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-pressed-label-color - Label color on press for the vibrant variant.
 * @cssprop --m3e-toolbar-vibrant-pressed-selected-label-color - Selected label color on press for the vibrant variant.
 */
@customElement("m3e-toolbar")
export class M3eToolbarElement extends HtmlFor(Vertical(Role(AttachInternals(LitElement), "toolbar"))) {
  /** The styles of the element. */
  static override styles: CSSResultGroup = [ToolbarStyle, ToolbarShapeStyle, ToolbarVariantStyle];

  /** @private */ readonly #directionality = new DirectionalityController(this);

  /** @private */ readonly #scrollHandler = () => this.#handleScroll();
  /** @private */ readonly #scrollEndHandler = () => this.#settle();

  /** @private */ #directionalitySubscription?: () => void;
  /** @private */ #slotChangeVersion = 0;
  /** @private */ #settleTimer?: number;
  /** @private */ #lastScrollTop = 0;
  /** @private */ #exitOffset = 0;
  /** @private */ #exitLimit = 0;
  /** @private */ #settling = false;
  /** @private */ #inertByScroll = false;
  /** @private */ #focusKeyManager = new RovingTabIndexManager()
    .withHomeAndEnd()
    .withWrap()
    .withDirectionality(this.#directionality.direction);

  /**
   * The appearance variant of the toolbar.
   * @default "standard"
   */
  @property({ reflect: true, useDefault: true }) variant: ToolbarVariant = "standard";

  /**
   * The shape of the toolbar.
   * @default "square"
   */
  @property({ reflect: true, useDefault: true }) shape: ToolbarShape = "square";

  /**
   * Whether the toolbar is elevated.
   * @default false
   */
  @property({ type: Boolean, reflect: true }) elevated = false;

  /**
   * The behavior applied when the attached scroll container is scrolled.
   * @default "none"
   */
  @property({ attribute: "scroll-behavior", reflect: true, useDefault: true })
  scrollBehavior: ToolbarScrollBehavior = "none";

  /**
   * The edge toward which the toolbar exits when hidden by its scroll behavior.
   * @default "bottom"
   */
  @property({ attribute: "exit-direction", reflect: true, useDefault: true })
  exitDirection: ToolbarExitDirection = "bottom";

  /** @inheritdoc */
  override attach(control: HTMLElement): void {
    super.attach(control);

    this.#lastScrollTop = this.#getScrollTop(control);
    control.addEventListener("scroll", this.#scrollHandler, { passive: true });
    control.addEventListener("scrollend", this.#scrollEndHandler, { passive: true });
  }

  /** @inheritdoc */
  override detach(): void {
    this.control?.removeEventListener("scroll", this.#scrollHandler);
    this.control?.removeEventListener("scrollend", this.#scrollEndHandler);
    this.#resetExit();
    super.detach();
  }

  /** @inheritdoc */
  override connectedCallback(): void {
    super.connectedCallback();

    this.#applyVariant();
    this.#applyShape();

    this.#focusKeyManager.directionality = this.#directionality.direction;
    this.#directionalitySubscription = this.#directionality.observe(() => {
      this.#focusKeyManager.directionality = this.#directionality.direction;

      // The physical edge of a start or end exit flips with the direction.
      if (this.exitDirection === "start" || this.exitDirection === "end") {
        this.#resetExit();
      }
    });
  }

  /** @inheritdoc */
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#directionalitySubscription?.();
  }

  /** @inheritdoc */
  protected override willUpdate(_changedProperties: PropertyValues<this>): void {
    super.willUpdate(_changedProperties);

    if (_changedProperties.has("shape")) {
      this.#applyShape();
    }
    if (_changedProperties.has("variant")) {
      this.#applyVariant();
    }
    if (_changedProperties.has("scrollBehavior")) {
      this.#applyScrollBehavior();
    }
    if (_changedProperties.has("exitDirection")) {
      if (!isToolbarExitDirection(this.exitDirection)) {
        this.exitDirection = "bottom";
      }
      this.#resetExit();
    }
  }

  /** @inheritdoc */
  protected override update(changedProperties: PropertyValues<this>): void {
    super.update(changedProperties);

    if (changedProperties.has("vertical")) {
      this.#focusKeyManager.vertical = this.vertical;
    }
  }

  /** @inheritdoc */
  protected override render(): unknown {
    return html`<m3e-state-layer class="state-layer"></m3e-state-layer>
      <m3e-elevation class="elevation" level="${this.elevated ? 3 : 0}"></m3e-elevation>
      <div class="base">
        <slot @click=${this.#handleClick} @keydown=${this.#handleKeyDown} @slotchange=${this.#handleSlotChange}></slot>
      </div>`;
  }

  /** @private */
  #applyShape(): void {
    if (!isToolbarShape(this.shape)) {
      this.shape = "square";
    }
    setCustomEnumState(this, this.shape, "rounded", "square");
  }

  /** @private */
  #applyVariant(): void {
    if (!isToolbarVariant(this.variant)) {
      this.variant = "standard";
    }
    setCustomEnumState(this, this.variant, "standard", "vibrant");
  }

  /** @private */
  #applyScrollBehavior(): void {
    if (!isToolbarScrollBehavior(this.scrollBehavior)) {
      this.scrollBehavior = "none";
    }
    setCustomState(this, "--exit-always", this.scrollBehavior === "exit-always");
    if (this.scrollBehavior !== "exit-always") {
      this.#resetExit();
    }
  }

  /** @private */
  #handleScroll(): void {
    const control = this.control;
    if (!control) return;

    const scrollTop = this.#getScrollTop(control);
    const delta = scrollTop - this.#lastScrollTop;
    this.#lastScrollTop = scrollTop;

    if (this.scrollBehavior !== "exit-always") return;

    // If the browser does not report when scrolling has finished, settles once scrolling has been idle.
    clearTimeout(this.#settleTimer);
    if (!("onscrollend" in window)) {
      this.#settleTimer = setTimeout(() => this.#settle(), 150);
    }

    if (delta === 0) return;

    // Like the Compose floating toolbar, the toolbar moves by the distance scrolled, with no threshold. It starts
    // exiting on the first pixel scrolled down and starts returning on the first pixel scrolled up.

    const offset = this.#interruptSettle();
    const limit = this.#measureExitLimit();
    this.#setExitOffset(Math.min(limit, Math.max(0, offset + delta)), limit);
  }

  /** @private */
  #settle(): void {
    clearTimeout(this.#settleTimer);
    if (this.scrollBehavior !== "exit-always" || !this.control) return;

    const offset = this.#exitOffset;
    const limit = this.#exitLimit;
    if (offset <= 0 || offset >= limit) return;

    // When scrolling stops part way, the toolbar settles toward the nearer side, as in Compose. Compose treats
    // less than 1% as fully visible, so that is restored without motion.

    // A scroll and its end can be reported in the same frame, before the latest offset was ever styled. Without a
    // style flush, the settle would then start from the previous offset (such as the resting place).

    void this.offsetWidth;

    const fraction = offset / limit;
    this.#setSettling(fraction >= 0.01);
    this.#setExitOffset(fraction < 0.5 ? 0 : limit, limit);
  }

  /** @private */
  #interruptSettle(): number {
    // A scroll during a settle continues from where the toolbar is on screen, not from the settle target.

    if (!this.#settling) return this.#exitOffset;

    const [x = 0, y = 0] = getComputedStyle(this)
      .translate.split(" ")
      .map((value) => parseFloat(value) || 0);

    this.#setSettling(false);
    const edge = this.#getExitEdge();
    return Math.abs(edge === "top" || edge === "bottom" ? y : x);
  }

  /** @private */
  #measureExitLimit(): number {
    // The toolbar exits fully, past the visible edge of its scroll container, as Compose moves it past the edge of
    // its parent. The resting position excludes the offset currently applied (without a settle in progress, the
    // toolbar is drawn at that offset).

    const control = this.control;
    if (!control) return 0;

    const edge = this.#getExitEdge();
    const [dx, dy] = this.#getExitTranslation(edge, this.#exitOffset);
    const rect = this.getBoundingClientRect();
    const top = rect.top - dy;
    const bottom = rect.bottom - dy;
    const left = rect.left - dx;
    const right = rect.right - dx;

    const bounds = control.getBoundingClientRect();
    switch (edge) {
      case "bottom":
        return Math.max(rect.height, Math.min(bounds.bottom, window.innerHeight) - top);
      case "top":
        return Math.max(rect.height, bottom - Math.max(bounds.top, 0));
      case "left":
        return Math.max(rect.width, right - Math.max(bounds.left, 0));
      case "right":
        return Math.max(rect.width, Math.min(bounds.right, window.innerWidth) - left);
    }
  }

  /** @private */
  #setExitOffset(offset: number, limit: number): void {
    this.#exitOffset = offset;
    this.#exitLimit = limit;

    if (offset > 0) {
      const [x, y] = this.#getExitTranslation(this.#getExitEdge(), offset);
      this.style.setProperty("--_toolbar-exit-translate", `${x}px ${y}px`);
    } else {
      this.style.removeProperty("--_toolbar-exit-translate");
    }

    // Like the Compose floating toolbar, a toolbar that is moved from its resting place cannot be focused.
    // Being inert also lets pointer input reach the content behind it.

    if (offset > 0 && !this.inert) {
      this.inert = true;
      this.#inertByScroll = true;
    } else if (offset === 0 && this.#inertByScroll) {
      this.inert = false;
      this.#inertByScroll = false;
    }
  }

  /** @private */
  #resetExit(): void {
    clearTimeout(this.#settleTimer);
    this.#setSettling(false);
    this.#setExitOffset(0, 0);
  }

  /** @private */
  #setSettling(settling: boolean): void {
    this.#settling = settling;
    setCustomState(this, "--settling", settling);
  }

  /** @private */
  #getExitEdge(): ExitEdge {
    const rtl = this.#directionality.direction === "rtl";
    switch (this.exitDirection) {
      case "start":
        return rtl ? "right" : "left";
      case "end":
        return rtl ? "left" : "right";
      default:
        return this.exitDirection;
    }
  }

  /** @private */
  #getExitTranslation(edge: ExitEdge, offset: number): [number, number] {
    switch (edge) {
      case "bottom":
        return [0, offset];
      case "top":
        return [0, -offset];
      case "left":
        return [-offset, 0];
      case "right":
        return [offset, 0];
    }
  }

  /** @private */
  #getScrollTop(control: HTMLElement): number {
    // Overscroll (such as rubber-banding) is ignored, so it does not move the toolbar.
    return Math.min(Math.max(0, control.scrollTop), Math.max(0, control.scrollHeight - control.clientHeight));
  }

  /** @private */
  async #handleSlotChange(): Promise<void> {
    const version = ++this.#slotChangeVersion;

    await Promise.all(
      [...this.querySelectorAll("*")].filter((item) => item instanceof LitElement).map((item) => waitForUpdate(item)),
    );

    if (version !== this.#slotChangeVersion || !this.isConnected) return;

    const items = M3eInteractivityChecker.findInteractiveElements(this, true);
    const { added } = this.#focusKeyManager.setItems(items);
    if (!this.#focusKeyManager.activeItem) {
      const active = added.find((x) => !x.hasAttribute("disabled"));
      if (active) {
        this.#focusKeyManager.updateActiveItem(active);
      }
    }
  }

  /** @private */
  #handleKeyDown(e: KeyboardEvent): void {
    this.#focusKeyManager.onKeyDown(e);
  }

  /** @private */
  #handleClick(e: Event): void {
    const item = e.composedPath().find((x) => x instanceof HTMLElement && this.#focusKeyManager.items.includes(x));
    if (item) {
      this.#focusKeyManager.updateActiveItem(<HTMLElement>item);
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "m3e-toolbar": M3eToolbarElement;
  }
}
