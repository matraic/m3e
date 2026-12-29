import { LitElement, PropertyValues } from "lit";
import { property, query } from "lit/decorators.js";

import { AttachInternals, HoverController, HtmlFor, isDisabledMixin, ReconnectedCallback } from "@m3e/web/core";
import { M3ePlatform } from "@m3e/web/core/platform";
import { AnchorPosition, positionAnchor } from "@m3e/web/core/anchoring";
import { DirectionalityController } from "@m3e/web/core/bidi";
import { detectGesture, GestureController, phase } from "@m3e/web/gestures";
import { longPress } from "@m3e/web/gestures/long-press";

import { isTooltipTouchGestures, TooltipTouchGestures } from "./TooltipTouchGestures";

/** The space, in pixels, between the tooltip and anchor. */
const TOOLTIP_OFFSET = 4;

/** The default time, in milliseconds, before hiding a tooltip. */
const TOOLTIP_HIDE_DELAY = 200;

/** Provides a base implementation for a tooltip. This class must be inherited. */
export abstract class TooltipElementBase extends HtmlFor(ReconnectedCallback(AttachInternals(LitElement))) {
  /** @private */ private static __openTooltips = new Array<TooltipElementBase>();

  /** @internal */ @query(".base") protected readonly _base!: HTMLElement;
  /** @internal */ protected readonly _directionality = new DirectionalityController(this);
  /** @private */ #for: HTMLElement | null = null;
  /** @private */ #anchorCleanup?: () => void;
  /** @private */ #positionVersion = 0;
  /** @private */ #tooltipHovering = false;
  /** @private */ #controlFocused = false;
  /** @private */ #focusDelay?: number;

  /** @private */ readonly #controlClickHandler = () => this.#handleControlClick();
  /** @private */ readonly #controlFocusInHandler = (e: FocusEvent) => this.#handleControlFocusIn(e);
  /** @private */ readonly #controlFocusOutHandler = () => this.#handleControlFocusOut();
  /** @private */ readonly #documentKeyDownHandler = (e: KeyboardEvent) => this.#handleDocumentKeyDown(e);

  /** @private */
  readonly #hoverController = new HoverController(this, {
    target: null,
    endDelay: TOOLTIP_HIDE_DELAY,
    callback: (hovering, target) => {
      if (this._isInteractive) return;
      if (hovering) {
        if (target === this._base) {
          this.#tooltipHovering = true;
          return;
        }
        this.show();
      } else if (!this.#tooltipHovering || target === this._base) {
        this.#tooltipHovering = false;
        if (!this.#controlFocused) {
          this.hide();
        }
      }
    },
  });

  /** @private */ #longPressController?: GestureController;

  constructor() {
    super();
    this._directionality.observe(() => {
      if (this._base?.matches(":popover-open")) {
        void this.#positionTooltip();
      }
    });
  }

  /**
   * Whether the element is disabled.
   * @default false
   */
  @property({ type: Boolean, reflect: true }) disabled = false;

  /**
   * The amount of time, in milliseconds, before showing the tooltip.
   * @default 0
   */
  @property({ attribute: "show-delay", type: Number }) get showDelay(): number {
    return this.#hoverController.startDelay;
  }
  set showDelay(value: number) {
    this.#hoverController.startDelay = value;
  }

  /**
   * The amount of time, in milliseconds, before hiding the tooltip.
   * @default 200
   */
  @property({ attribute: "hide-delay", type: Number }) get hideDelay(): number {
    return this.#hoverController.endDelay;
  }
  set hideDelay(value: number) {
    this.#hoverController.endDelay = value;
  }

  /**
   * The mode in which to handle touch gestures.
   * @default "auto"
   */
  @property({ attribute: "touch-gestures" }) touchGestures: TooltipTouchGestures = "auto";

  /** Whether the tooltip is currently open. */
  get isOpen(): boolean {
    return TooltipElementBase.__openTooltips.includes(this);
  }

  /**
   * Whether the tooltip is interactive.
   * @internal
   */
  protected get _isInteractive() {
    return false;
  }

  /**
   * The position in which to anchor the tooltip relative to its trigger.
   * @internal
   */
  protected abstract get _anchorPosition(): AnchorPosition;

  /** @inheritdoc */
  override attach(control: HTMLElement): void {
    super.attach(control);

    this.#longPressController = detectGesture(
      control,
      longPress(
        phase({
          onStart: () => this.show(),
          onEnd: () => this.hide(),
          onCancel: () => this.hide(),
        }),
        {
          discrete: true,
          pointerTypes: ["touch"],
          inputFilter: () => !this._isInteractive,
        },
      ),
    );

    if (M3ePlatform.iOS || M3ePlatform.Android) {
      this.#disableNativeGesturesIfNecessary();
    } else {
      this.#hoverController.observe(control);
    }

    control.addEventListener("click", this.#controlClickHandler);
    control.addEventListener("focusin", this.#controlFocusInHandler);
    control.addEventListener("focusout", this.#controlFocusOutHandler);
  }

  /** @inheritdoc */
  override detach(): void {
    if (this.control) {
      this.#hoverController.unobserve(this.control);
      this.#longPressController?.destroy();
      this.control.removeEventListener("click", this.#controlClickHandler);
      this.control.removeEventListener("focusin", this.#controlFocusInHandler);
      this.control.removeEventListener("focusout", this.#controlFocusOutHandler);
      this.hide();
    }
    super.detach();
  }

  /** @inheritdoc */
  protected override willUpdate(_changedProperties: PropertyValues<this>): void {
    super.willUpdate(_changedProperties);

    if (_changedProperties.has("touchGestures") && !isTooltipTouchGestures(this.touchGestures)) {
      this.touchGestures = "auto";
    }
  }

  /** @inheritdoc */
  protected override update(changedProperties: PropertyValues): void {
    super.update(changedProperties);

    if (changedProperties.has("disabled") && this.disabled) {
      this.hide();
    }
  }

  /** @inheritdoc */
  override reconnectedCallback(): void {
    super.reconnectedCallback();
    this.#initialize();
  }

  /** @inheritdoc */
  protected override firstUpdated(_changedProperties: PropertyValues<this>): void {
    super.firstUpdated(_changedProperties);
    this.#initialize();
  }

  /** @private */
  #initialize(): void {
    if (this._base) {
      this.#hoverController.observe(this._base);
    }
  }

  /**
   * Manually shows the tooltip.
   * @returns {Promise<void>} A `Promise` that resolves when the tooltip is shown.
   */
  async show(): Promise<void> {
    if (!this.control || this.disabled || (isDisabledMixin(this.control) && this.control.disabled)) return;

    TooltipElementBase.__openTooltips.filter((x) => x !== this).forEach((x) => x.hide());

    this._base.showPopover();

    await this.#positionTooltip();

    if (!this._base.matches(":popover-open")) return;

    if (!TooltipElementBase.__openTooltips.includes(this)) {
      TooltipElementBase.__openTooltips.push(this);
    }

    document.addEventListener("keydown", this.#documentKeyDownHandler);
  }

  /** Positions the open tooltip against its control. @private */
  async #positionTooltip(): Promise<void> {
    if (!this.control) return;
    const version = ++this.#positionVersion;
    this.#anchorCleanup?.();
    this.#anchorCleanup = undefined;
    // Floating UI reads the popover's CSS direction for logical start/end placement.
    this._base.style.direction = this._directionality.direction;
    const position = this._anchorPosition;
    const oppositeSide = position === "left" ? "right" : position === "right" ? "left" : undefined;
    const cleanup = await positionAnchor(
      this._base,
      this.control,
      {
        position,
        inline: true,
        // A narrow viewport may not have enough room on either side of the control.
        flip: oppositeSide ? [oppositeSide, "bottom", "top"] : true,
        shift: "main",
        offset: TOOLTIP_OFFSET,
      },
      (x, y) => {
        if (version === this.#positionVersion) {
          this._updatePosition(this._base, x, y);
        }
      },
    );
    if (version !== this.#positionVersion) {
      cleanup();
    } else {
      this.#anchorCleanup = cleanup;
    }
  }

  /** Manually hides the tooltip. */
  hide(): void {
    this._base?.hidePopover();
    this.#positionVersion++;
    this.#anchorCleanup?.();
    this.#anchorCleanup = undefined;
    this.#hoverController.clearDelays();
    this.#clearFocusDelay();
    this.#controlFocused = false;
    document.removeEventListener("keydown", this.#documentKeyDownHandler);

    if (TooltipElementBase.__openTooltips.includes(this)) {
      TooltipElementBase.__openTooltips = TooltipElementBase.__openTooltips.filter((x) => x !== this);
    }
  }

  /**
   * Updates the position of the tooltip.
   * @internal
   * @param {HTMLElement} base The internal element of the tooltip to position.
   * @param {number} x The x-coordinate, in pixels, to which to position `base`.
   * @param {number} y The y-coordinate, in pixels, to which to position `base`.
   */
  protected abstract _updatePosition(base: HTMLElement, x: number, y: number): void;

  /** @private */
  #handleControlClick(): void {
    if (this._isInteractive) {
      if (TooltipElementBase.__openTooltips.includes(this)) {
        this.hide();
      } else {
        this.show();
      }
    } else {
      this.hide();
    }
  }

  /** @private */
  #handleControlFocusIn(e: FocusEvent): void {
    if (this._isInteractive) return;

    // Only show for keyboard focus (i.e. not when focused by pointer or touch).
    const target = e.composedPath()[0];
    if (!(target instanceof Element) || !target.matches(":focus-visible")) return;

    this.#controlFocused = true;
    this.#clearFocusDelay();

    if (this.isOpen) return;

    if (this.showDelay > 0) {
      this.#focusDelay = setTimeout(() => {
        this.#focusDelay = undefined;
        this.show();
      }, this.showDelay);
    } else {
      this.show();
    }
  }

  /** @private */
  #handleControlFocusOut(): void {
    if (this._isInteractive || !this.#controlFocused) return;

    this.#controlFocused = false;

    // If there is a pending show delay, cancel it and do not hide.
    if (this.#focusDelay !== undefined) {
      this.#clearFocusDelay();
      return;
    }

    if (this.hideDelay > 0) {
      this.#focusDelay = setTimeout(() => {
        this.#focusDelay = undefined;
        this.hide();
      }, this.hideDelay);
    } else {
      this.hide();
    }
  }

  /** @private */
  #handleDocumentKeyDown(e: KeyboardEvent): void {
    if (e.key === "Escape" && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      this.hide();
    }
  }

  /** @private */
  #clearFocusDelay(): void {
    clearTimeout(this.#focusDelay);
    this.#focusDelay = undefined;
  }

  /** @private */
  #disableNativeGesturesIfNecessary() {
    if (this.touchGestures !== "off" && this.#for) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const style: any = this.#for.style;

      // If gestures are set to `auto`, we don't disable text selection on inputs and
      // textareas, because it prevents the user from typing into them on iOS Safari.

      if (this.touchGestures === "on" || (this.#for.nodeName !== "INPUT" && this.#for.nodeName !== "TEXTAREA")) {
        style.userSelect = style.msUserSelect = style.webkitUserSelect = style.MozUserSelect = "none";
      }

      // If we have `auto` gestures and the element uses native HTML dragging,
      // we don't set `-webkit-user-drag` because it prevents the native behavior.

      if (this.touchGestures === "on" || !this.#for.draggable) {
        style.webkitUserDrag = "none";
      }

      style.touchAction = "none";
      style.webkitTapHighlightColor = "transparent";
    }
  }
}
