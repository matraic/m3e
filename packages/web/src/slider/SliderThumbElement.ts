import { css, CSSResultGroup, html, LitElement, PropertyValues, unsafeCSS } from "lit";
import { property, query } from "lit/decorators.js";

import {
  AttachInternals,
  customElement,
  DesignToken,
  Dirty,
  Disabled,
  Focusable,
  FormAssociated,
  formValue,
  M3eFocusRingElement,
  Role,
  Touched,
} from "@m3e/web/core";

/**
 * A thumb used to select a value in a slider.
 *
 * @description
 * The `m3e-slider-thumb` component is used within a `m3e-slider` to represent and select a specific value.
 * This component supports continuous and discrete input, form association, and accessibility semantics.
 * It emits `input` and `change` events to reflect value updates.
 *
 * @example
 * Place a thumb inside a slider to select a value.
 *
 * ```html
 * <m3e-slider>
 *   <m3e-slider-thumb></m3e-slider-thumb>
 * </m3e-slider>
 * ```
 *
 * @example
 * Use `min`, `max`, and `step` on the slider and `value` on its thumb.
 *
 * ```html
 * <m3e-slider min="1" max="5" step="0.5">
 *   <m3e-slider-thumb value="1.5"></m3e-slider-thumb>
 * </m3e-slider>
 * ```
 *
 * @tag m3e-slider-thumb
 *
 * @attr disabled - Whether the element is disabled.
 * @attr name - The name that identifies the element when submitting the associated form.
 * @attr value - The value of the thumb.
 *
 * @fires beforeinput - Dispatched before the value changes.
 * @fires input - Dispatched when the value changes.
 * @fires change - Dispatched when the value changes.
 * @fires click - Dispatched when the element is clicked.
 *
 * @cssprop --m3e-slider-thumb-width - Width of the slider thumb.
 * @cssprop --m3e-slider-thumb-padding - Space between the handle and the track away from the bounds.
 * @cssprop --m3e-slider-thumb-color - Active color of the slider thumb when enabled.
 * @cssprop --m3e-slider-thumb-pressed-width - Width of the thumb when pressed or keyboard-focused.
 * @cssprop --m3e-slider-thumb-disabled-color - Color of the thumb when disabled.
 * @cssprop --m3e-slider-thumb-disabled-opacity - Opacity of the thumb when disabled.
 * @cssprop --m3e-slider-label-width - Width of the floating label above the thumb.
 * @cssprop --m3e-slider-label-height - Height of the floating label above the thumb.
 * @cssprop --m3e-slider-label-margin - Space between the floating label and the thumb.
 * @cssprop --m3e-slider-label-container-color - Background color of the label container.
 * @cssprop --m3e-slider-label-color - Text color of the label.
 * @cssprop --m3e-slider-label-font-size - Font size of the label text.
 * @cssprop --m3e-slider-label-font-weight - Font weight of the label text.
 * @cssprop --m3e-slider-label-line-height - Line height of the label text.
 * @cssprop --m3e-slider-label-tracking - Letter spacing of the label text.
 */
@customElement("m3e-slider-thumb")
export class M3eSliderThumbElement extends Dirty(
  Touched(FormAssociated(Focusable(Disabled(AttachInternals(Role(LitElement, "slider")))))),
) {
  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
    :host {
      display: block;
      box-sizing: border-box;
      position: absolute;
      outline: none;
      top: 0;
      bottom: 0;
      border-radius: var(--m3e-slider-thumb-shape, ${DesignToken.shape.corner.full});
      -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
      -webkit-touch-callout: none;
      -webkit-user-select: none;
      user-select: none;
    }
    :host([hidden]) {
      display: none;
    }
    .base {
      contain: layout style;
      box-sizing: border-box;
      vertical-align: middle;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: inherit;
    }
    .touch {
      position: absolute;
      height: 48px;
      left: 0;
      right: 0;
      touch-action: pan-y;
    }
    .wrapper {
      box-sizing: border-box;
      display: inline-flex;
      justify-content: center;
      height: 100%;
      border-radius: inherit;
      width: calc(var(--m3e-slider-thumb-width, 4px) + calc(var(--m3e-slider-thumb-padding, 6px) * 2));
      padding-inline: var(--m3e-slider-thumb-padding, 6px);
    }
    .focus-ring {
      top: calc(0px - var(--m3e-focus-ring-thickness, 3px));
      bottom: calc(0px - var(--m3e-focus-ring-thickness, 3px));
      left: var(--m3e-focus-ring-thickness, 3px);
      right: var(--m3e-focus-ring-thickness, 3px);
    }
    .label {
      -webkit-user-select: none;
      user-select: none;
      position: absolute;
      display: flex;
      align-items: center;
      justify-content: center;
      visibility: hidden;
      opacity: 0;
      transform: scale(0);
      transition: ${unsafeCSS(
        `opacity ${DesignToken.motion.duration.short3} ${DesignToken.motion.easing.standard}, 
          transform ${DesignToken.motion.duration.short3} ${DesignToken.motion.easing.standard},
          visibility ${DesignToken.motion.duration.short3} ${DesignToken.motion.easing.standard} allow-discrete`,
      )};
      width: var(--m3e-slider-label-width, 48px);
      height: var(--m3e-slider-label-height, 44px);
      top: calc(0px - var(--m3e-slider-label-height, 44px) - var(--m3e-slider-label-margin, 4px));
      inset-inline-start: calc(0px - 100%);
      border-radius: var(--m3e-slider-label-shape, ${DesignToken.shape.corner.full});
      background-color: var(--m3e-slider-label-container-color, ${DesignToken.color.inverseSurface});
      color: var(--m3e-slider-label-color, ${DesignToken.color.inverseOnSurface});
      font-size: var(--m3e-slider-label-font-size, ${DesignToken.typescale.standard.label.medium.fontSize});
      font-weight: var(--m3e-slider-label-font-weight, ${DesignToken.typescale.standard.label.medium.fontWeight});
      line-height: var(--m3e-slider-label-line-height, ${DesignToken.typescale.standard.label.medium.lineHeight});
      letter-spacing: var(--m3e-slider-label-tracking, ${DesignToken.typescale.standard.label.medium.tracking});
    }
    .label-text {
      text-box: trim-both text;
    }
    :host(:hover) .label,
    :host(:is(:active, :focus-visible, :is(:state(--active), :--active)):not([aria-disabled="true"])) .label {
      visibility: var(--_slider-label-visibility, hidden);
      opacity: var(--_slider-label-opacity, 0);
      transform: var(--_slider-label-transform, scale(0));
    }
    @starting-style {
      .label {
        opacity: 0;
        transform: scale(0);
      }
    }
    .handle {
      flex: 0 0 auto;
      height: 100%;
      width: var(--m3e-slider-thumb-width, 4px);
      border-radius: inherit;
      transition: ${unsafeCSS(`width ${DesignToken.motion.duration.short2} ${DesignToken.motion.easing.standard}`)};
    }
    :host(:is(:active, :focus-visible, :is(:state(--active), :--active)):not([aria-disabled="true"])) .handle {
      width: var(--m3e-slider-thumb-pressed-width, 2px);
    }
    :host(:not([aria-disabled="true"])) .handle {
      background-color: var(--m3e-slider-thumb-color, ${DesignToken.color.primary});
    }
    :host([aria-disabled="true"]) .handle {
      opacity: var(--m3e-slider-thumb-disabled-opacity, 38%);
      background-color: var(--m3e-slider-thumb-disabled-color, ${DesignToken.color.onSurface});
    }
    @media (prefers-reduced-motion) {
      .label {
        transition: none;
      }
    }
    @media (forced-colors: active) {
      .label {
        forced-color-adjust: none;
        background-color: CanvasText;
        color: Canvas;
      }
      :host(:not([aria-disabled="true"])) .handle {
        background-color: CanvasText;
      }
      :host([aria-disabled="true"]) .handle {
        opacity: unset;
        background-color: GrayText;
      }
    }

    /* ── Vertical orientation ────────────────────────────────────────────────
       Set by the parent slider as a custom state: the thumb is slotted light DOM,
       so its own stylesheet cannot select on the slider's orientation attribute.

       The thumb is anchored to the bottom, because a vertical slider runs
       bottom-to-top and the parent positions it with a negative Y translation.
       Its block size mirrors what .wrapper gives the horizontal thumb on the
       inline axis, so the parent's clientHeight measurement stays symmetric with
       clientWidth. */
    :host(:is(:state(--vertical), :--vertical)) {
      top: auto;
      bottom: 0;
      inset-inline: 0;
      height: calc(var(--m3e-slider-thumb-width, 4px) + calc(var(--m3e-slider-thumb-padding, 6px) * 2));
    }
    :host(:is(:state(--vertical), :--vertical)) .touch {
      touch-action: pan-x;
      height: auto;
      width: 48px;
      top: 0;
      bottom: 0;
      inset-inline-start: 50%;
      translate: -50% 0;
    }
    :host(:is(:state(--vertical), :--vertical)) .wrapper {
      width: 100%;
      height: 100%;
      align-items: center;
      padding-inline: 0;
      padding-block: var(--m3e-slider-thumb-padding, 6px);
    }
    :host(:is(:state(--vertical), :--vertical)) .handle {
      width: 100%;
      height: var(--m3e-slider-thumb-width, 4px);
      transition: ${unsafeCSS(`height ${DesignToken.motion.duration.short2} ${DesignToken.motion.easing.standard}`)};
    }
    :host(
        :is(:state(--vertical), :--vertical):is(:active, :focus-visible, :is(:state(--active), :--active)):not(
            [aria-disabled="true"]
          )
      )
      .handle {
      width: 100%;
      height: var(--m3e-slider-thumb-pressed-width, 2px);
    }
    :host(:is(:state(--vertical), :--vertical)) .focus-ring {
      top: var(--m3e-focus-ring-thickness, 3px);
      bottom: var(--m3e-focus-ring-thickness, 3px);
      left: calc(0px - var(--m3e-focus-ring-thickness, 3px));
      right: calc(0px - var(--m3e-focus-ring-thickness, 3px));
    }
    :host(:is(:state(--vertical), :--vertical)) .label {
      top: calc(50% - calc(var(--m3e-slider-label-height, 44px) / 2));
      inset-inline-start: calc(0px - var(--m3e-slider-label-width, 48px) - var(--m3e-slider-label-margin, 4px));
    }
  `;

  /** @private */ @query(".focus-ring")
  private readonly _focusRing?: M3eFocusRingElement;

  /** @private */ @query(".wrapper")
  private readonly _wrapper?: HTMLElement;

  /** @private */ @query(".handle")
  private readonly _handle?: HTMLElement;

  /**
   * The value of the thumb.
   * @default null
   */
  @property({ type: Number, reflect: true }) value: number | null = null;

  /** @internal */
  get trackGeometryElements(): readonly [HTMLElement, HTMLElement] | undefined {
    return this._wrapper && this._handle ? [this._wrapper, this._handle] : undefined;
  }

  /** @inheritdoc */
  override get [formValue](): string | File | FormData | null {
    return this.value?.toString() ?? null;
  }

  /** @internal */
  get #labelText(): string {
    return this.closest("m3e-slider")?.displayWith?.(this.value) ?? this.value?.toString() ?? "";
  }

  /** @inheritdoc */
  override focus(options?: FocusOptions): void {
    if (this._focusRing) {
      this._focusRing.disabled = true;
    }

    super.focus(options);

    if (this._focusRing) {
      this._focusRing.disabled = this.disabled;
    }
  }

  /** @inheritdoc */
  protected override firstUpdated(_changedProperties: PropertyValues<this>): void {
    super.firstUpdated(_changedProperties);
    this._focusRing?.attach(this);
  }

  /** @inheritdoc */
  protected override update(changedProperties: PropertyValues<this>): void {
    super.update(changedProperties);

    if (changedProperties.has("value")) {
      this.dispatchEvent(new Event("value-change", { bubbles: true }));
    }
  }

  /** @inheritdoc */
  protected override render(): unknown {
    return html`<div class="label" aria-hidden="true"><span class="label-text">${this.#labelText}</span></div>
      <div class="base">
        <m3e-focus-ring class="focus-ring" ?disabled="${this.disabled}"></m3e-focus-ring>
        <div class="touch" aria-hidden="true"></div>
        <div class="wrapper">
          <div class="handle"></div>
        </div>
      </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "m3e-slider-thumb": M3eSliderThumbElement;
  }
}
