import { css, CSSResultGroup, html, PropertyValues, unsafeCSS } from "lit";
import { property } from "lit/decorators.js";

import { customElement, DesignToken, getTextContent, setCustomState, SlotContentController } from "@m3e/web/core";
import { M3eAriaDescriber } from "@m3e/web/core/a11y";
import { AnchorPosition } from "@m3e/web/core/anchoring";
import { Direction, M3eDirectionality } from "@m3e/web/core/bidi";

import { isTooltipPosition, TooltipPosition } from "./TooltipPosition";
import { TooltipElementBase } from "./TooltipElementBase";

/**
 * Adds additional context to a button or other UI element.
 *
 * @description
 * The `m3e-tooltip` component provides contextual information in response to user interaction, enhancing comprehension
 * and reducing ambiguity. Tooltips are positioned relative to a target element and support configurable delays for
 * show and hide behavior. The component is designed to reinforce accessibility and usability, especially in dense or
 * icon-driven interfaces. Use the `for` attribute to designate the element for which to provide a tooltip.
 *
 * @example
 * Connect a tooltip to a trigger by id.
 *
 * ```html
 * <m3e-icon-button id="button">
 *   <m3e-icon name="arrow_back"></m3e-icon>
 * </m3e-icon-button>
 * <m3e-tooltip for="button">Go Back</m3e-tooltip>
 * ```
 *
 * @example
 * Use `show-delay` and `hide-delay` to control the tooltip delays in milliseconds.
 *
 * ```html
 * <m3e-icon-button id="button">
 *   <m3e-icon name="arrow_back"></m3e-icon>
 * </m3e-icon-button>
 * <m3e-tooltip for="button" show-delay="0" hide-delay="200">Go Back</m3e-tooltip>
 * ```
 *
 * @example
 * Use `disabled` to prevent the tooltip from opening.
 *
 * ```html
 * <m3e-icon-button id="button">
 *   <m3e-icon name="arrow_back"></m3e-icon>
 * </m3e-icon-button>
 * <m3e-tooltip for="button" disabled>Go Back</m3e-tooltip>
 * ```
 *
 * @tag m3e-tooltip
 *
 * @slot - Renders the content of the tooltip.
 *
 * @attr disabled - Whether the element is disabled.
 * @attr for - The identifier of the interactive control to which this element is attached.
 * @attr hide-delay - The amount of time, in milliseconds, before hiding the tooltip.
 * @attr position - The position of the tooltip.
 * @attr show-delay - The amount of time, in milliseconds, before showing the tooltip.
 *
 * @cssprop --m3e-tooltip-padding - Internal spacing of the tooltip container.
 * @cssprop --m3e-tooltip-min-width - Minimum width of the tooltip.
 * @cssprop --m3e-tooltip-max-width - Maximum width of the tooltip.
 * @cssprop --m3e-tooltip-min-height - Minimum height of the tooltip container.
 * @cssprop --m3e-tooltip-max-height - Maximum height of the tooltip.
 * @cssprop --m3e-tooltip-shape - Border radius of the tooltip container.
 * @cssprop --m3e-tooltip-shape-family - Corner family applied to all corners of the tooltip container.
 * @cssprop --m3e-tooltip-shape-family-start-start - Corner family of the block-start, inline-start corner.
 * @cssprop --m3e-tooltip-shape-family-start-end - Corner family of the block-start, inline-end corner.
 * @cssprop --m3e-tooltip-shape-family-end-start - Corner family of the block-end, inline-start corner.
 * @cssprop --m3e-tooltip-shape-family-end-end - Corner family of the block-end, inline-end corner.
 * @cssprop --m3e-tooltip-container-color - Background color of the tooltip.
 * @cssprop --m3e-tooltip-supporting-text-color - Text color of supporting text.
 * @cssprop --m3e-tooltip-supporting-text-font-size - Font size of supporting text.
 * @cssprop --m3e-tooltip-supporting-text-font-weight - Font weight of supporting text.
 * @cssprop --m3e-tooltip-supporting-text-line-height - Line height of supporting text.
 * @cssprop --m3e-tooltip-supporting-text-tracking - Letter spacing of supporting text.
 */
@customElement("m3e-tooltip")
export class M3eTooltipElement extends TooltipElementBase {
  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
    :host {
      display: contents;
    }
    :host([hidden]) {
      display: none;
    }
    .base {
      contain: layout style paint;
      position: absolute;
      pointer-events: none;
      margin: unset;
      border: unset;
      word-break: normal;
      overflow-wrap: break-word;
      padding: var(--m3e-tooltip-padding, ${DesignToken.measurement.space50} ${DesignToken.measurement.space100});
      min-width: var(--m3e-tooltip-min-width, 40px);
      max-width: var(--m3e-tooltip-max-width, 200px);
      min-height: var(--m3e-tooltip-min-height, 24px);
      max-height: var(--m3e-tooltip-max-height, 40vh);
      box-sizing: border-box;
      overflow: hidden;
      text-align: center;
      border-radius: var(--m3e-tooltip-shape, ${DesignToken.shape.corner.extraSmall});
      corner-start-start-shape: var(
        --m3e-tooltip-shape-family-start-start,
        var(--m3e-tooltip-shape-family, ${DesignToken.shape.family.startStart})
      );
      corner-start-end-shape: var(
        --m3e-tooltip-shape-family-start-end,
        var(--m3e-tooltip-shape-family, ${DesignToken.shape.family.startEnd})
      );
      corner-end-start-shape: var(
        --m3e-tooltip-shape-family-end-start,
        var(--m3e-tooltip-shape-family, ${DesignToken.shape.family.endStart})
      );
      corner-end-end-shape: var(
        --m3e-tooltip-shape-family-end-end,
        var(--m3e-tooltip-shape-family, ${DesignToken.shape.family.endEnd})
      );
      background-color: var(--m3e-tooltip-container-color, ${DesignToken.color.inverseSurface});
      color: var(--m3e-tooltip-supporting-text-color, ${DesignToken.color.inverseOnSurface});
      font-size: var(--m3e-tooltip-supporting-text-font-size, ${DesignToken.typescale.standard.body.small.fontSize});
      font-weight: var(
        --m3e-tooltip-supporting-text-font-weight,
        ${DesignToken.typescale.standard.body.small.fontWeight}
      );
      line-height: var(
        --m3e-tooltip-supporting-text-line-height,
        ${DesignToken.typescale.standard.body.small.lineHeight}
      );
      letter-spacing: var(
        --m3e-tooltip-supporting-text-tracking,
        ${DesignToken.typescale.standard.body.small.tracking}
      );
      display: none;
      opacity: 0;
      transform: scale(0.8);
      transition: ${unsafeCSS(
        `opacity ${DesignToken.motion.duration.short3} ${DesignToken.motion.easing.standard}, 
        transform ${DesignToken.motion.duration.short3} ${DesignToken.motion.easing.standard},
        overlay ${DesignToken.motion.duration.short3} ${DesignToken.motion.easing.standard} allow-discrete,
        display ${DesignToken.motion.duration.short3} ${DesignToken.motion.easing.standard} allow-discrete`,
      )};
    }
    :host(:is(:state(--multiline), :--multiline)) .base {
      text-align: start;
    }
    .base::backdrop {
      background-color: transparent;
    }
    .base:popover-open {
      display: block;
      opacity: 1;
      transform: scale(1);
    }
    @starting-style {
      .base:popover-open {
        opacity: 0;
        transform: scale(0.8);
      }
    }
    @media (prefers-reduced-motion) {
      .base {
        transition: none;
      }
    }
    @media (forced-colors: active) {
      .base {
        background-color: Canvas;
        color: CanvasText;
        box-sizing: border-box;
        border: 1px solid CanvasText;
      }
    }
  `;

  /** @private */ #message?: string | null;
  /** @private */ #attached = false;
  /** @private */ #descriptionRoot?: Document | ShadowRoot;
  /** @private */ #anchorLastPosition?: { x: number; y: number; dir: Direction };

  constructor() {
    super();
    new SlotContentController(this, {
      slot: () => this.shadowRoot?.querySelector("slot"),
      config: { childList: true, subtree: true, characterData: true },
      callback: (slot) => this.#updateMessage(slot),
    });
  }

  /**
   * The position of the tooltip.
   * @default "below"
   */
  @property() position: TooltipPosition = "below";

  /** @inheritdoc */
  protected get _anchorPosition(): AnchorPosition {
    return this.position === "above"
      ? "top"
      : this.position === "below"
        ? "bottom"
        : this.position === "before"
          ? M3eDirectionality.current === "ltr"
            ? "left"
            : "right"
          : M3eDirectionality.current === "ltr"
            ? "right"
            : "left";
  }

  /** @inheritdoc */
  override attach(control: HTMLElement): void {
    super.attach(control);
    this.#attached = true;

    if (this.#message) {
      M3eAriaDescriber.describe(control, this.#message);
      const root = control.getRootNode();
      this.#descriptionRoot = root instanceof Document || root instanceof ShadowRoot ? root : undefined;
    }
  }

  /** @inheritdoc */
  override detach(): void {
    if (this.control && this.#message && this.#descriptionRoot) {
      M3eAriaDescriber.removeDescription(this.control, this.#message, "tooltip", this.#descriptionRoot);
      this.#descriptionRoot = undefined;
    }
    this.#attached = false;
    super.detach();
  }

  /** @inheritdoc */
  override connectedCallback(): void {
    super.connectedCallback();
    this.ariaHidden = "true";
  }

  /** @inheritdoc */
  override show(): Promise<void> {
    this.#anchorLastPosition = undefined;
    return super.show();
  }

  /** @inheritdoc */
  override hide(): void {
    super.hide();
    this.#anchorLastPosition = undefined;
  }

  /** @inheritdoc */
  protected override willUpdate(_changedProperties: PropertyValues<this>): void {
    super.willUpdate(_changedProperties);

    if (_changedProperties.has("position") && !isTooltipPosition(this.position)) {
      this.position = "below";
    }
  }

  /** @inheritdoc */
  protected override render(): unknown {
    return html`<div class="base" popover="manual" @toggle=${this.#handleToggle}>
      <slot></slot>
    </div>`;
  }

  /** @inheritdoc */
  protected _updatePosition(base: HTMLElement, x: number, y: number): void {
    if (this.#anchorLastPosition?.dir !== M3eDirectionality.current || this.#anchorLastPosition?.x !== x) {
      if (M3eDirectionality.current === "rtl") {
        base.style.right = `${window.innerWidth - x - base.clientWidth}px`;
        base.style.left = "";
      } else {
        base.style.left = `${x}px`;
        base.style.right = "";
      }
    }

    if (this.#anchorLastPosition?.y !== y) {
      base.style.top = `${y}px`;
    }

    this.#anchorLastPosition = { x, y, dir: M3eDirectionality.current };
  }

  /** @private */
  #updateMessage(slot: HTMLSlotElement | null): void {
    const message = slot ? getTextContent(slot, true) : "";
    if (this.isConnected && this.#attached && this.control) {
      if (this.#message && this.#descriptionRoot) {
        M3eAriaDescriber.removeDescription(this.control, this.#message, "tooltip", this.#descriptionRoot);
        this.#descriptionRoot = undefined;
      }

      this.#message = message;

      if (this.#message) {
        M3eAriaDescriber.describe(this.control, this.#message);
        const root = this.control.getRootNode();
        this.#descriptionRoot = root instanceof Document || root instanceof ShadowRoot ? root : undefined;
      }
    } else {
      this.#message = message;
    }
  }

  /** @private */
  #handleToggle(e: ToggleEvent): void {
    if (e.newState === "open") {
      const multiline = this._base.getBoundingClientRect().height > parseFloat(getComputedStyle(this._base).minHeight);
      setCustomState(this, "--multiline", multiline);
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "m3e-tooltip": M3eTooltipElement;
  }
}
