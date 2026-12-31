import { css, CSSResultGroup, html, LitElement, PropertyValues, unsafeCSS } from "lit";
import { property, query, state } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";

import {
  addCustomState,
  AttachInternals,
  customElement,
  deleteCustomState,
  DesignToken,
  hasCustomState,
  prefersReducedMotion,
  registerStyleSheet,
  ResizeController,
  safeStyleMap,
  setCustomEnumState,
} from "@m3e/web/core";

import { directionality, SupportsDirectionality } from "@m3e/web/core/bidi";

import { M3eSliderThumbElement } from "./SliderThumbElement";
import { isSliderOrientation, SliderOrientation } from "./SliderOrientation";
import { isSliderSize, SliderSize } from "./SliderSize";

type SliderTick = { position: number; active: boolean; hidden: boolean };
type ThumbGeometry = { wrapper?: DOMRectReadOnly; handle?: DOMRectReadOnly };

/**
 * Allows for the selection of numeric values from a range.
 *
 * @description
 * The `m3e-slider` component enables users to select a numeric value from a continuous or discrete range.
 * Designed according to Material 3 principles, it supports labeled value indicators, tick marks, and
 * snapping behavior.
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
 * @example
 * Use `centered` to highlight the track between the midpoint and a single thumb.
 *
 * ```html
 * <m3e-slider centered min="-100" max="100" labelled>
 *   <m3e-slider-thumb value="-30" aria-label="Audio balance"></m3e-slider-thumb>
 * </m3e-slider>
 * ```
 *
 * @example
 * Use two slider thumbs to select a range.
 *
 * ```html
 * <m3e-slider>
 *   <m3e-slider-thumb value="20"></m3e-slider-thumb>
 *   <m3e-slider-thumb value="80"></m3e-slider-thumb>
 * </m3e-slider>
 * ```
 *
 * @example
 * Set `min` to allow negative values.
 *
 * ```html
 * <m3e-slider min="-50">
 *   <m3e-slider-thumb value="-20"></m3e-slider-thumb>
 * </m3e-slider>
 * ```
 *
 * @example
 * Use `orientation` to choose `horizontal` (default) or `vertical`.
 *
 * ```html
 * <m3e-slider orientation="vertical">
 *   <m3e-slider-thumb value="50"></m3e-slider-thumb>
 * </m3e-slider>
 * ```
 *
 * @example
 * Use `size` to choose `extra-small` (default), `small`, `medium`, `large`, or `extra-large`.
 *
 * ```html
 * <m3e-slider size="extra-small">
 *   <m3e-slider-thumb value="20"></m3e-slider-thumb>
 * </m3e-slider>
 * <!-- Additional sizes omitted for brevity -->
 * ```
 *
 * @example
 * Use inset icons with optional alternate icons on inactive track.
 * The two icons change content as the thumb passes them and hide while overlapped.
 * Near an endpoint, icons are inset by the thumb's footprint in addition to their normal padding.
 * Icons hide when the track cannot fit their size and padding.
 * Inset icons hide stop dots and discrete stop indicators.
 *
 * ```html
 * <m3e-slider size="medium" labelled>
 *   <m3e-icon slot="leading-icon" name="volume_down"></m3e-icon>
 *   <m3e-icon slot="trailing-icon" name="volume_up"></m3e-icon>
 *   <m3e-icon slot="leading-inactive-icon" name="volume_off"></m3e-icon>
 *   <m3e-icon slot="trailing-inactive-icon" name="volume_off"></m3e-icon>
 *   <m3e-slider-thumb value="50" aria-label="Volume"></m3e-slider-thumb>
 * </m3e-slider>
 * ```
 *
 * @example
 * Use `labelled` to show thumb values; set `displayWith` to customize their format.
 *
 * ```html
 * <m3e-slider labelled>
 *   <m3e-slider-thumb value="20"></m3e-slider-thumb>
 * </m3e-slider>
 * ```
 *
 * @example
 * Use `discrete` and a `step` greater than 1 to display tick marks.
 *
 * ```html
 * <m3e-slider discrete step="10">
 *   <m3e-slider-thumb value="20"></m3e-slider-thumb>
 * </m3e-slider>
 * ```
 *
 * @example
 * Use `disabled` on the slider to disable the control.
 *
 * ```html
 * <m3e-slider labelled disabled>
 *   <m3e-slider-thumb value="20"></m3e-slider-thumb>
 * </m3e-slider>
 * ```
 *
 * @example
 * Use `disabled` on an individual thumb while leaving the other thumb enabled.
 *
 * ```html
 * <m3e-slider labelled>
 *   <m3e-slider-thumb value="20"></m3e-slider-thumb>
 *   <m3e-slider-thumb disabled value="80"></m3e-slider-thumb>
 * </m3e-slider>
 * ```
 *
 * @tag m3e-slider
 *
 * @slot - Renders the thumbs of the slider.
 * @slot leading-icon - Renders the leading inset icon, also used as the inactive fallback.
 * @slot trailing-icon - Renders the trailing inset icon, also used as the inactive fallback.
 * @slot leading-inactive-icon - Replaces the leading icon on inactive track; otherwise the leading icon is used.
 * @slot trailing-inactive-icon - Replaces the trailing icon on inactive track; otherwise the trailing icon is used.
 *
 * @attr disabled - Whether the element is disabled.
 * @attr centered - Whether a single thumb's active track extends from the midpoint of the slider's range.
 * @attr discrete - Whether to show tick marks.
 * @attr labelled - Whether to show value labels.
 * @attr max - The maximum allowable value.
 * @attr min - The minimum allowable value.
 * @attr orientation - The orientation of the slider.
 * @attr step - The value at which the thumb will snap.
 * @attr size - The size of the slider.
 *
 * @fires beforeinput - Dispatched before the value of a thumb changes.
 * @fires input - Dispatched when the value of a thumb changes.
 * @fires change - Dispatched when the value of a thumb changes.
 *
 * @cssprop --m3e-slider-min-width - Minimum inline size of the slider host.
 * @cssprop --m3e-slider-icon-size - Size of inset icons.
 * @cssprop --m3e-slider-icon-padding - Minimum space around inset icons along the track.
 * @cssprop --m3e-slider-track-inside-corner-size - Radius of track corners facing a thumb or another segment.
 * @cssprop --m3e-slider-small-height - Height of the slider when size is small or extra-small.
 * @cssprop --m3e-slider-medium-height - Height of the slider when size is medium.
 * @cssprop --m3e-slider-large-height - Height of the slider when size is large.
 * @cssprop --m3e-slider-extra-large-height - Height of the slider when size is extra-large.
 * @cssprop --m3e-slider-small-active-track-shape - Corner shape of the active track for small sliders.
 * @cssprop --m3e-slider-small-inactive-active-track-start-shape - Corner shape of the inactive track start for small sliders.
 * @cssprop --m3e-slider-small-inactive-track-end-shape - Corner shape of the inactive track end for small sliders.
 * @cssprop --m3e-slider-medium-active-track-shape - Corner shape of the active track for medium sliders.
 * @cssprop --m3e-slider-medium-inactive-active-track-start-shape - Corner shape of the inactive track start for medium sliders.
 * @cssprop --m3e-slider-medium-inactive-track-end-shape - Corner shape of the inactive track end for medium sliders.
 * @cssprop --m3e-slider-large-active-track-shape - Corner shape of the active track for large sliders.
 * @cssprop --m3e-slider-large-inactive-active-track-start-shape - Corner shape of the inactive track start for large sliders.
 * @cssprop --m3e-slider-large-inactive-track-end-shape - Corner shape of the inactive track end for large sliders.
 * @cssprop --m3e-slider-extra-large-active-track-shape - Corner shape of the active track for extra-large sliders.
 * @cssprop --m3e-slider-extra-large-inactive-active-track-start-shape - Corner shape of the inactive track start for extra-large sliders.
 * @cssprop --m3e-slider-extra-large-inactive-track-end-shape - Corner shape of the inactive track end for extra-large sliders.
 * @cssprop --m3e-slider-extra-small-track-height - Height of the track for extra-small sliders.
 * @cssprop --m3e-slider-small-track-height - Height of the track for small sliders.
 * @cssprop --m3e-slider-medium-track-height - Height of the track for medium sliders.
 * @cssprop --m3e-slider-large-track-height - Height of the track for large sliders.
 * @cssprop --m3e-slider-extra-large-track-height - Height of the track for extra-large sliders.
 * @cssprop --m3e-slider-tick-size - Size of each tick mark.
 * @cssprop --m3e-slider-tick-shape - Corner shape of each tick mark.
 * @cssprop --m3e-slider-inactive-track-color - Background color of the inactive track when enabled.
 * @cssprop --m3e-slider-disabled-inactive-track-color - Base color of the inactive track when disabled.
 * @cssprop --m3e-slider-disabled-inactive-track-opacity - Opacity of the inactive track when disabled.
 * @cssprop --m3e-slider-active-track-color - Background color of the active track when enabled.
 * @cssprop --m3e-slider-disabled-active-track-color - Base color of the active track when disabled.
 * @cssprop --m3e-slider-disabled-active-track-opacity - Opacity of the active track when disabled.
 * @cssprop --m3e-slider-tick-active-color - Color of active ticks when enabled.
 * @cssprop --m3e-slider-disabled-tick-active-color - Color of active ticks when disabled.
 * @cssprop --m3e-slider-tick-inactive-color - Color of inactive ticks when enabled.
 * @cssprop --m3e-slider-disabled-tick-inactive-color - Color of inactive ticks when disabled.
 */
@customElement("m3e-slider")
export class M3eSliderElement extends SupportsDirectionality(AttachInternals(LitElement)) {
  static {
    registerStyleSheet(css`
      @property --_slider-lower-position {
        syntax: "<length>";
        inherits: false;
        initial-value: 0px;
      }
      @property --_slider-upper-position {
        syntax: "<length>";
        inherits: false;
        initial-value: 0px;
      }
    `);
  }

  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
    :host {
      display: inline-block;
      vertical-align: middle;
      min-inline-size: var(--m3e-slider-min-width, 200px);
      -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
      -webkit-touch-callout: none;
      -webkit-user-select: none;
      user-select: none;
      line-height: 0;
    }
    :host([hidden]) {
      display: none;
    }
    :host(:not([disabled])) {
      cursor: pointer;
    }
    :host(:is(:state(--extra-small), :--extra-small)),
    :host(:is(:state(--small), :--small)) {
      height: var(--m3e-slider-small-height, 44px);
    }
    :host(:is(:state(--extra-small), :--extra-small)) .base,
    :host(:is(:state(--small), :--small)) .base {
      --_slider-outer-radius: ${DesignToken.shape.corner.value.small};
      --_slider-active-track-shape: var(--m3e-slider-small-active-track-shape, var(--_slider-start-shape));
      --_slider-inactive-track-start-shape: var(
        --m3e-slider-small-inactive-active-track-start-shape,
        var(--_slider-start-shape)
      );
      --_slider-inactive-track-end-shape: var(--m3e-slider-small-inactive-track-end-shape, var(--_slider-end-shape));
    }
    :host(:is(:state(--extra-small), :--extra-small)) .track {
      height: calc(var(--m3e-slider-extra-small-track-height, 16px));
    }
    :host(:is(:state(--small), :--small)) .track {
      height: calc(var(--m3e-slider-small-track-height, 24px));
    }
    :host(:is(:state(--medium), :--medium)) {
      height: var(--m3e-slider-medium-height, 52px);
    }
    :host(:is(:state(--medium), :--medium)) .base {
      --_slider-outer-radius: ${DesignToken.shape.corner.value.medium};
      --_slider-active-track-shape: var(--m3e-slider-medium-active-track-shape, var(--_slider-start-shape));
      --_slider-inactive-track-start-shape: var(
        --m3e-slider-medium-inactive-active-track-start-shape,
        var(--_slider-start-shape)
      );
      --_slider-inactive-track-end-shape: var(--m3e-slider-medium-inactive-track-end-shape, var(--_slider-end-shape));
    }
    :host(:is(:state(--medium), :--medium)) .track {
      height: var(--m3e-slider-medium-track-height, 40px);
    }
    :host(:is(:state(--large), :--large)) {
      height: var(--m3e-slider-large-height, 68px);
    }
    :host(:is(:state(--large), :--large)) .base {
      --_slider-outer-radius: ${DesignToken.shape.corner.value.large};
      --_slider-active-track-shape: var(--m3e-slider-large-active-track-shape, var(--_slider-start-shape));
      --_slider-inactive-track-start-shape: var(
        --m3e-slider-large-inactive-active-track-start-shape,
        var(--_slider-start-shape)
      );
      --_slider-inactive-track-end-shape: var(--m3e-slider-large-inactive-track-end-shape, var(--_slider-end-shape));
    }
    :host(:is(:state(--large), :--large)) .track {
      height: var(--m3e-slider-large-track-height, 56px);
    }
    :host(:is(:state(--extra-large), :--extra-large)) {
      height: var(--m3e-slider-extra-large-height, 108px);
    }
    :host(:is(:state(--extra-large), :--extra-large)) .base {
      --_slider-outer-radius: ${DesignToken.shape.corner.value.extraLarge};
      --_slider-active-track-shape: var(--m3e-slider-extra-large-active-track-shape, var(--_slider-start-shape));
      --_slider-inactive-track-start-shape: var(
        --m3e-slider-extra-large-inactive-active-track-start-shape,
        var(--_slider-start-shape)
      );
      --_slider-inactive-track-end-shape: var(
        --m3e-slider-extra-large-inactive-track-end-shape,
        var(--_slider-end-shape)
      );
    }
    :host(:is(:state(--extra-large), :--extra-large)) .track {
      height: var(--m3e-slider-extra-large-track-height, 96px);
    }
    :host(:is(:state(--animating), :--animating)) .track {
      transition: ${unsafeCSS(
        `--_slider-lower-position var(--_slider-position-motion, ${DesignToken.motion.spring.fastEffects}),
        --_slider-upper-position var(--_slider-position-motion, ${DesignToken.motion.spring.fastEffects})`,
      )};
    }
    .base {
      --_slider-inner-radius: var(--m3e-slider-track-inside-corner-size, 2px);
      --_slider-left-shape: var(--_slider-outer-radius) var(--_slider-inner-radius) var(--_slider-inner-radius)
        var(--_slider-outer-radius);
      --_slider-right-shape: var(--_slider-inner-radius) var(--_slider-outer-radius) var(--_slider-outer-radius)
        var(--_slider-inner-radius);
      --_slider-start-shape: var(--_slider-left-shape);
      --_slider-end-shape: var(--_slider-right-shape);
      contain: layout style;
      display: inline-flex;
      align-items: center;
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: inherit;
      outline: none;
      touch-action: pan-y;
    }
    :host(:is(:state(--vertical), :--vertical)) .base {
      touch-action: pan-x;
    }
    :host(:is(:state(--rtl), :--rtl)) .base {
      --_slider-start-shape: var(--_slider-right-shape);
      --_slider-end-shape: var(--_slider-left-shape);
    }
    .track {
      /* Keep the track at the endpoint when the thumb's spring overshoots. */
      --_slider-lower-offset: clamp(
        0px,
        var(--_slider-lower-position),
        max(0px, 100% - var(--_slider-thumb-size, 0px))
      );
      /* Limit the inset near the track ends so it cannot leave a sliver at the bounds. */
      --_slider-lower-trailing-space: max(0px, 100% - var(--_slider-lower-offset) - var(--_slider-thumb-size, 0px));
      --_slider-lower-start: max(
        0px,
        var(--_slider-lower-offset) + min(var(--_slider-lower-inset, 0px), var(--_slider-lower-offset))
      );
      --_slider-lower-end: calc(
        100% - max(
            0px,
            var(--_slider-lower-trailing-space) +
              min(var(--_slider-lower-inset, 0px), var(--_slider-lower-trailing-space))
          )
      );
      --_slider-active-track-size: var(--_slider-lower-start);
      --_slider-inactive-track-after-offset: var(--_slider-lower-end);
      --_slider-inactive-track-after-size: calc(100% - var(--_slider-inactive-track-after-offset));
      contain: layout style paint;
      position: relative;
      flex: 1 1 auto;
      touch-action: inherit;
    }
    .range .track {
      --_slider-upper-offset: clamp(
        0px,
        var(--_slider-upper-position),
        max(0px, 100% - var(--_slider-upper-thumb-size, var(--_slider-thumb-size, 0px)))
      );
      --_slider-upper-trailing-space: max(
        0px,
        100% - var(--_slider-upper-offset) - var(--_slider-upper-thumb-size, var(--_slider-thumb-size, 0px))
      );
      --_slider-upper-start: max(
        0px,
        var(--_slider-upper-offset) + min(var(--_slider-upper-inset, 0px), var(--_slider-upper-offset))
      );
      --_slider-upper-end: calc(
        100% - max(
            0px,
            var(--_slider-upper-trailing-space) +
              min(var(--_slider-upper-inset, 0px), var(--_slider-upper-trailing-space))
          )
      );
      --_slider-inactive-track-before-size: var(--_slider-lower-start);
      --_slider-active-track-start: var(--_slider-lower-end);
      --_slider-active-track-end: max(var(--_slider-upper-start), var(--_slider-lower-end));
      --_slider-inactive-track-after-offset: var(--_slider-upper-end);
    }
    .centered .track {
      /* Both halves share a fixed 4px gap, even while the thumb animates across it. */
      --_slider-gap-start: max(0px, 50% - 2px);
      --_slider-gap-end: calc(100% - var(--_slider-gap-start));
      --_slider-inactive-track-before-size: min(var(--_slider-lower-start), var(--_slider-gap-start));
      --_slider-active-track-start: min(var(--_slider-lower-end), var(--_slider-gap-end));
      --_slider-active-track-end: max(var(--_slider-lower-start), var(--_slider-gap-start));
      --_slider-inactive-track-after-offset: max(var(--_slider-lower-end), var(--_slider-gap-end));
    }
    .track-inactive,
    .track-active {
      contain: layout style paint;
      position: absolute;
      height: 100%;
      touch-action: inherit;
    }
    .track-active {
      margin-inline-start: var(--_slider-active-track-offset, 0px);
      width: var(--_slider-active-track-size, 0px);
      border-radius: var(--_slider-active-track-shape);
    }
    :is(.centered, .range) .track-active {
      border-radius: var(--_slider-inner-radius, 0);
      /* Keep the painted layer stationary so the opposite edge does not jitter. */
      margin-inline-start: 0;
      width: 100%;
      clip-path: inset(
        0 calc(100% - var(--_slider-active-track-end)) 0 var(--_slider-active-track-start) round
          var(--_slider-inner-radius)
      );
    }
    :host(:is(:state(--rtl), :--rtl)) :is(.centered, .range) .track-active {
      clip-path: inset(
        0 var(--_slider-active-track-start) 0 calc(100% - var(--_slider-active-track-end)) round
          var(--_slider-inner-radius)
      );
    }
    .track-inactive.start {
      width: var(--_slider-inactive-track-before-size, 0px);
      border-radius: var(--_slider-inactive-track-start-shape);
    }
    .track-inactive.end {
      margin-inline-start: var(--_slider-inactive-track-after-offset, 0px);
      width: var(--_slider-inactive-track-after-size, 0px);
      border-radius: var(--_slider-inactive-track-end-shape);
    }
    .inset-icon {
      --m3e-icon-size: var(--m3e-slider-icon-size, 20px);
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      width: calc(
        var(--m3e-slider-icon-size, 20px) + 2 * var(--m3e-slider-icon-padding, ${DesignToken.measurement.space125})
      );
      height: var(--m3e-slider-icon-size, 20px);
      padding-inline: var(--m3e-slider-icon-padding, ${DesignToken.measurement.space125});
      font-size: var(--m3e-slider-icon-size, 20px);
      pointer-events: none;
      color: var(--m3e-slider-tick-inactive-color, ${DesignToken.color.onSecondaryContainer});
    }
    .inset-icon[hidden] {
      visibility: hidden;
    }
    .inset-icon.leading {
      inset-inline-start: var(--_slider-icon-offset, 0px);
    }
    .inset-icon.trailing {
      inset-inline-end: var(--_slider-icon-offset, 0px);
    }
    .inset-icon.endpoint {
      --_slider-icon-offset: var(--_slider-thumb-size, 0px);
    }
    .range .inset-icon.trailing.endpoint {
      --_slider-icon-offset: var(--_slider-upper-thumb-size, var(--_slider-thumb-size, 0px));
    }
    .inset-icon.active {
      color: var(--m3e-slider-tick-active-color, ${DesignToken.color.onPrimary});
    }
    :host([disabled]) .inset-icon {
      color: var(--m3e-slider-disabled-tick-inactive-color, ${DesignToken.color.onSurface});
    }
    :host([disabled]) .inset-icon.active {
      color: var(--m3e-slider-disabled-tick-active-color, ${DesignToken.color.inverseOnSurface});
    }
    .inset-icon slot {
      display: contents;
    }
    .inset-icon.active slot[name$="-inactive-icon"],
    .inset-icon:not(.with-inactive) slot[name$="-inactive-icon"],
    .inset-icon:not(.active).with-inactive slot:not([name$="-inactive-icon"]) {
      display: none;
    }
    .inset-icon ::slotted(*) {
      width: 100%;
      height: 100%;
      font-size: inherit;
      pointer-events: none;
    }
    .ticks {
      position: absolute;
      width: 100%;
      height: var(--m3e-slider-tick-size, 4px);
      overflow: visible;
      touch-action: inherit;
    }
    .with-icons .ticks {
      display: none;
    }
    .tick {
      position: absolute;
      top: 0;
      touch-action: inherit;
      inset-inline-start: calc(var(--m3e-slider-tick-size, 4px) + calc(var(--m3e-slider-tick-size, 4px) / 2));
      width: var(--m3e-slider-tick-size, 4px);
      height: var(--m3e-slider-tick-size, 4px);
      border-radius: var(--m3e-slider-tick-shape, ${DesignToken.shape.corner.full});
    }
    .tick.hidden {
      visibility: hidden;
    }
    .base.range .track-active {
      border-radius: var(--_slider-inner-radius);
    }
    :host(:not([disabled])) .track-inactive {
      background-color: var(--m3e-slider-inactive-track-color, ${DesignToken.color.secondaryContainer});
    }
    :host([disabled]) .track-inactive {
      background-color: color-mix(
        in srgb,
        var(--m3e-slider-disabled-inactive-track-color, ${DesignToken.color.onSurface})
          var(--m3e-slider-disabled-inactive-track-opacity, 12%),
        transparent
      );
    }
    :host(:not([disabled])) .track-active {
      background-color: var(--m3e-slider-active-track-color, ${DesignToken.color.primary});
    }
    :host([disabled]) .track-active {
      background-color: color-mix(
        in srgb,
        var(--m3e-slider-disabled-active-track-color, ${DesignToken.color.onSurface})
          var(--m3e-slider-disabled-active-track-opacity, 38%),
        transparent
      );
    }
    :host(:not([disabled])) .tick.active {
      background-color: var(--m3e-slider-tick-active-color, ${DesignToken.color.onPrimary});
    }
    :host([disabled]) .tick.active {
      background-color: var(--m3e-slider-disabled-tick-active-color, ${DesignToken.color.inverseOnSurface});
    }
    :host(:not([disabled])) .tick.inactive {
      background-color: var(--m3e-slider-tick-inactive-color, ${DesignToken.color.onSecondaryContainer});
    }
    :host([disabled]) .tick.inactive {
      background-color: var(--m3e-slider-disabled-tick-inactive-color, ${DesignToken.color.onSurface});
    }
    :host(:not([discrete])) .tick.active {
      display: none;
    }
    :host([labelled]) .base {
      --_slider-label-visibility: visible;
      --_slider-label-opacity: 1;
      --_slider-label-transform: scale(1);
    }
    @media (forced-colors: active) {
      :host .inset-icon {
        color: CanvasText;
      }
      :host([disabled]) .inset-icon {
        color: GrayText;
      }
      :host .inset-icon.active {
        color: Canvas;
      }
      :host(:not([disabled])) .track-inactive {
        background-color: unset;
      }
      :host(:not([disabled])) :is(.centered, .range) .track-inactive.start,
      :host(:not([disabled])) .track-inactive.end {
        border: 1px solid CanvasText;
        box-sizing: border-box;
      }
      :host(:not([disabled])) .tick.inactive {
        background-color: CanvasText;
      }
      :host(:not([disabled])) .tick.active {
        background-color: Canvas;
      }
      :host(:not([disabled])) .track-active {
        background-color: CanvasText;
      }
      :host([disabled]) :is(.centered, .range) .track-inactive.start,
      :host([disabled]) .track-inactive.end {
        border: 1px solid GrayText;
        box-sizing: border-box;
      }
      :host([disabled]) .track-active {
        background-color: GrayText;
      }
      :host([disabled]) .tick.inactive {
        background-color: GrayText;
      }
      :host([disabled]) .tick.active {
        background-color: Canvas;
      }
    }

    /* ── Vertical orientation ────────────────────────────────────────────────
       Everything above lays the slider out along the inline axis. These rules
       re-map it to the block axis and are deliberately additive: they come last
       and so win on source order, which keeps the horizontal path untouched.

       Segments are anchored with bottom rather than margin-inline-start because a
       vertical slider runs bottom-to-top, so the offsets the element writes —
       measured from the end holding the minimum — already point the right way.
       The same track offsets and lengths apply along either axis.

       Corner radii are composed from the symmetric corner tokens rather than the
       Start/End ones, whose 4-value radii round the inline edges. */
    :host(:is(:state(--vertical), :--vertical)) {
      min-inline-size: auto;
      min-block-size: var(--m3e-slider-min-width, 200px);
      /* Containing block for .base below. */
      position: relative;
    }
    /* .base is taken out of flow rather than sized with height: 100%. A vertical
       host has no definite block size of its own - its height comes from
       min-block-size, from a flex parent, or from the consumer - and a percentage
       height resolves against the parent's *computed* height, which is auto. That
       collapses .base to zero and takes the track and both thumbs with it, since
       .base is their containing block. Insets resolve against the used height, so
       they work in every case. */
    :host(:is(:state(--vertical), :--vertical)) .base {
      --_slider-start-shape: var(--_slider-inner-radius) var(--_slider-inner-radius) var(--_slider-outer-radius)
        var(--_slider-outer-radius);
      --_slider-end-shape: var(--_slider-outer-radius) var(--_slider-outer-radius) var(--_slider-inner-radius)
        var(--_slider-inner-radius);
      position: absolute;
      inset: 0;
      width: auto;
      height: auto;
      flex-direction: column;
    }
    :host(:is(:state(--vertical), :--vertical):is(:state(--extra-small), :--extra-small)),
    :host(:is(:state(--vertical), :--vertical):is(:state(--small), :--small)) {
      height: auto;
      width: var(--m3e-slider-small-height, 44px);
    }
    :host(:is(:state(--vertical), :--vertical):is(:state(--extra-small), :--extra-small)) .track {
      height: auto;
      width: calc(var(--m3e-slider-extra-small-track-height, 16px));
    }
    :host(:is(:state(--vertical), :--vertical):is(:state(--small), :--small)) .track {
      height: auto;
      width: calc(var(--m3e-slider-small-track-height, 24px));
    }
    :host(:is(:state(--vertical), :--vertical):is(:state(--medium), :--medium)) {
      height: auto;
      width: var(--m3e-slider-medium-height, 52px);
    }
    :host(:is(:state(--vertical), :--vertical):is(:state(--medium), :--medium)) .track {
      height: auto;
      width: var(--m3e-slider-medium-track-height, 40px);
    }
    :host(:is(:state(--vertical), :--vertical):is(:state(--large), :--large)) {
      height: auto;
      width: var(--m3e-slider-large-height, 68px);
    }
    :host(:is(:state(--vertical), :--vertical):is(:state(--large), :--large)) .track {
      height: auto;
      width: var(--m3e-slider-large-track-height, 56px);
    }
    :host(:is(:state(--vertical), :--vertical):is(:state(--extra-large), :--extra-large)) {
      height: auto;
      width: var(--m3e-slider-extra-large-height, 108px);
    }
    :host(:is(:state(--vertical), :--vertical):is(:state(--extra-large), :--extra-large)) .track {
      height: auto;
      width: var(--m3e-slider-extra-large-track-height, 96px);
    }
    :host(:is(:state(--vertical), :--vertical):is(:state(--extra-small), :--extra-small)) .base {
      --_slider-outer-radius: ${DesignToken.shape.corner.small};
      --_slider-active-track-shape: var(--m3e-slider-extra-small-active-track-shape, var(--_slider-start-shape));
      --_slider-inactive-track-start-shape: var(
        --m3e-slider-extra-small-inactive-active-track-start-shape,
        var(--_slider-start-shape)
      );
      --_slider-inactive-track-end-shape: var(
        --m3e-slider-extra-small-inactive-track-end-shape,
        var(--_slider-end-shape)
      );
    }
    :host(:is(:state(--vertical), :--vertical):is(:state(--small), :--small)) .base {
      --_slider-outer-radius: ${DesignToken.shape.corner.small};
    }
    :host(:is(:state(--vertical), :--vertical):is(:state(--medium), :--medium)) .base {
      --_slider-outer-radius: ${DesignToken.shape.corner.medium};
    }
    :host(:is(:state(--vertical), :--vertical):is(:state(--large), :--large)) .base {
      --_slider-outer-radius: ${DesignToken.shape.corner.large};
    }
    :host(:is(:state(--vertical), :--vertical):is(:state(--extra-large), :--extra-large)) .base {
      --_slider-outer-radius: ${DesignToken.shape.corner.extraLarge};
    }
    :host(:is(:state(--vertical), :--vertical)) .track-inactive,
    :host(:is(:state(--vertical), :--vertical)) .track-active {
      width: 100%;
      height: auto;
      margin-inline-start: 0;
    }
    :host(:is(:state(--vertical), :--vertical)) .track-active {
      bottom: var(--_slider-active-track-offset, 0px);
      height: var(--_slider-active-track-size, 0px);
    }
    :host(:is(:state(--vertical), :--vertical)) :is(.centered, .range) .track-active {
      bottom: 0;
      height: 100%;
      clip-path: inset(
        calc(100% - var(--_slider-active-track-end)) 0 var(--_slider-active-track-start) 0 round
          var(--_slider-inner-radius)
      );
    }
    :host(:is(:state(--vertical), :--vertical)) .track-inactive.start {
      bottom: 0;
      height: var(--_slider-inactive-track-before-size, 0px);
    }
    :host(:is(:state(--vertical), :--vertical)) .track-inactive.end {
      bottom: var(--_slider-inactive-track-after-offset, 0px);
      height: var(--_slider-inactive-track-after-size, 0px);
    }
    :host(:is(:state(--vertical), :--vertical)) .ticks {
      width: var(--m3e-slider-tick-size, 4px);
      height: 100%;
    }
    :host(:is(:state(--vertical), :--vertical)) .inset-icon {
      inset-inline: auto;
      left: 50%;
      top: auto;
      transform: translateX(-50%);
      width: var(--m3e-slider-icon-size, 20px);
      height: calc(
        var(--m3e-slider-icon-size, 20px) + 2 * var(--m3e-slider-icon-padding, ${DesignToken.measurement.space125})
      );
      padding-inline: 0;
      padding-block: var(--m3e-slider-icon-padding, ${DesignToken.measurement.space125});
    }
    :host(:is(:state(--vertical), :--vertical)) .inset-icon.leading {
      bottom: var(--_slider-icon-offset, 0px);
    }
    :host(:is(:state(--vertical), :--vertical)) .inset-icon.trailing {
      top: var(--_slider-icon-offset, 0px);
    }
    :host(:is(:state(--vertical), :--vertical)) .tick {
      top: auto;
      inset-inline-start: 0;
      bottom: calc(var(--m3e-slider-tick-size, 4px) + calc(var(--m3e-slider-tick-size, 4px) / 2));
    }
  `;

  /** @private */ #directionalitySubscription?: () => void;

  /** @private */
  @query(".track", true) private readonly _track?: HTMLElement;

  /** @private */
  @state() private _ticks: SliderTick[] = [];

  /** @private */
  @state() private _hasIcons = false;

  /** @private */ readonly #changedThumbs = new Set<M3eSliderThumbElement>();
  /** @private */ readonly #pointerCancelValues = new Map<M3eSliderThumbElement, number | null>();
  /** @private */ readonly #thumbGeometry = new WeakMap<M3eSliderThumbElement, ThumbGeometry>();
  /** @private */ readonly #geometryTargets = new Map<
    Element,
    { thumb: M3eSliderThumbElement; part: keyof ThumbGeometry }
  >();
  /** @private */ #thumbs = new Array<M3eSliderThumbElement>();
  /** @private */ #activeThumb?: M3eSliderThumbElement;
  /** @private */ #pointerId?: number;
  /** @private */ #pointerStartX = 0;
  /** @private */ #pointerStartY = 0;
  /** @private */ #pointerDrag = false;
  /** @private */ #pointerCrossAxis = false;
  /** @private */ #touchPointer = false;
  /** @private */ #animatingThumb?: M3eSliderThumbElement;
  /** @private */ #endpointFrame?: number;
  /** @private */ #endpointTrackEdge?: string;
  /** @private Extent of the slider along its own axis. */ #cachedSize = 0;
  /** @private Extent of a thumb along the slider's axis. */ #cachedThumbSize = 0;
  /** @private Client coordinate of the axis start edge — left when horizontal, top when vertical. */
  #cachedClientStart = 0;
  /** @private Client coordinate of the axis end edge — right when horizontal, bottom when vertical. */
  #cachedClientEnd = 0;
  /** @private Extent of the slider's bounding rect along its own axis. */ #cachedClientSize = 0;
  /** @private */ #lastThumbMoveTimestamp = 0;

  /** @private */
  readonly #resizeController = new ResizeController(this, {
    skipInitial: true,
    callback: () => {
      this.#updateCachedDimensions();
      this.#updateDimensions();
    },
  });

  /** @private */
  readonly #geometryController = new ResizeController(this, {
    target: null,
    skipInitial: true,
    callback: (entries) => {
      for (const entry of entries) {
        const target = this.#geometryTargets.get(entry.target);
        if (!target) continue;

        const geometry = this.#thumbGeometry.get(target.thumb) ?? {};
        geometry[target.part] = entry.contentRect;
        this.#thumbGeometry.set(target.thumb, geometry);
      }

      this.#updateThumbInsets();
    },
  });

  /** @private */
  readonly #iconController = new ResizeController(this, {
    target: null,
    skipInitial: true,
    config: { box: "border-box" },
    callback: () => this.#updateInsetIcons(),
  });

  /**
   * The orientation of the slider.
   * @default "horizontal"
   */
  @property({ reflect: true, useDefault: true })
  orientation: SliderOrientation = "horizontal";

  /**
   * The size of the slider.
   * @default "extra-small"
   */
  @property({ reflect: true, useDefault: true }) size: SliderSize = "extra-small";

  /**
   * Whether the element is disabled.
   * @default false
   */
  @property({ type: Boolean, reflect: true }) disabled = false;

  /**
   * Whether a single thumb's active track extends from the midpoint of the slider's range.
   * @default false
   */
  @property({ type: Boolean, reflect: true }) centered = false;

  /**
   * Whether to show tick marks.
   * @default false
   */
  @property({ type: Boolean, reflect: true }) discrete = false;

  /**
   * The minimum allowable value.
   * @default 0
   */
  @property({ type: Number }) min = 0;

  /**
   * The maximum allowable value.
   * @default 100
   */
  @property({ type: Number }) max = 100;

  /**
   * The value at which the thumb will snap.
   * @default 1
   */
  @property({ type: Number }) step = 1;

  /**
   * Whether to show value labels on thumb hover, press, drag, or keyboard focus.
   * @default false
   */
  @property({ type: Boolean, reflect: true }) labelled = false;

  /** The function used to format display values. */
  @property({ attribute: false }) displayWith: ((value: number | null) => string) | null = null;

  /**
   * Whether the slider is laid out along the block axis.
   * @private
   */
  get #vertical(): boolean {
    return this.orientation === "vertical";
  }

  /** @private */
  get #hasStopIndicators(): boolean {
    return this.discrete && this.step > 1;
  }

  /** The thumbs used to select values. */
  get thumbs(): readonly M3eSliderThumbElement[] {
    return this.#thumbs;
  }

  /** Whether the slider is a range slider. */
  get isRange(): boolean {
    return this.#thumbs.length > 1;
  }

  /** The thumb used to select a value. */
  get thumb(): M3eSliderThumbElement | null {
    return this.#thumbs[0] ?? null;
  }

  /** The thumb used to select the lower value of a range slider. */
  get lowerThumb(): M3eSliderThumbElement | null {
    return this.thumb;
  }

  /** The thumb used to select the upper value of a range slider. */
  get upperThumb(): M3eSliderThumbElement | null {
    return this.#thumbs[1] ?? null;
  }

  /** @inheritdoc */
  override connectedCallback(): void {
    super.connectedCallback();

    this.#thumbs.forEach((thumb) => this.#resizeController.observe(thumb));
    this.#observeThumbGeometry();
    this.#syncInsetIcons();
    this.#applySize();
    this.#applyOrientation();
    this.#directionalitySubscription = this[directionality].observe(() => {
      this.#updateDimensions();
      this.requestUpdate();
    });
  }

  /** @inheritdoc */
  override disconnectedCallback(): void {
    this.#cancelPointer();
    super.disconnectedCallback();
    this.#stopAnimation();
    this.#changedThumbs.clear();
    this.#geometryTargets.clear();
    this.#directionalitySubscription?.();
  }

  /** @inheritdoc */
  protected override willUpdate(_changedProperties: PropertyValues<this>): void {
    super.willUpdate(_changedProperties);

    if (_changedProperties.has("size")) {
      this.#applySize();
    }
    if (_changedProperties.has("orientation")) {
      this.#applyOrientation();
    }
    // Recompute ticks before rendering to avoid scheduling another update.
    if (
      _changedProperties.has("min") ||
      _changedProperties.has("max") ||
      _changedProperties.has("orientation") ||
      _changedProperties.has("centered") ||
      _changedProperties.has("discrete") ||
      _changedProperties.has("step")
    ) {
      this.#updateDimensions();
    }
  }

  /** @inheritdoc */
  protected override updated(_changedProperties: PropertyValues<this>): void {
    super.updated(_changedProperties);

    if (_changedProperties.has("disabled")) {
      this.#thumbs.forEach((x) => (x.disabled = this.disabled));
    }
    const boundsChanged = _changedProperties.has("min") || _changedProperties.has("max");
    if (boundsChanged || _changedProperties.has("orientation")) {
      this.#updateThumbs();
    }
    if (_changedProperties.has("orientation")) {
      // The axis changed, so every cached measurement and every thumb transform
      // now describes the wrong one.
      this.#resizeController.unobserve(this);
      this.#resizeController.observe(this);
    }
    if (this.#iconController.hasTargets) {
      this.#updateInsetIcons();
    }
  }

  /** @inheritdoc */
  protected override render(): unknown {
    return html`<div
      class="base ${this.isRange ? "range" : this.centered ? "centered" : ""} ${this._hasIcons ? "with-icons" : ""}"
      tabindex="${ifDefined(!this.disabled ? "-1" : undefined)}"
      @pointerdown=${this.#handlePointerDown}
      @pointermove=${this.#handlePointerMove}
      @pointerup=${this.#handlePointerUp}
      @pointercancel=${this.#handlePointerCancel}
      @keydown=${this.#handleKeyDown}
      @keyup=${this.#handleKeyUp}
      @value-change=${this.#handleThumbChange}
    >
      <div class="track" aria-hidden="true" ?hidden=${!this.thumb}>
        <div class="track-inactive start"></div>
        <div class="track-active"></div>
        <div class="track-inactive end"></div>
        ${this.#renderInsetIcon("leading")} ${this.#renderInsetIcon("trailing")}
      </div>
      <div class="ticks" aria-hidden="true">${this._ticks.map((x) => this.#renderTick(x))}</div>
      <slot @slotchange=${this.#handleSlotChange}></slot>
    </div>`;
  }

  /** @private */
  #applySize(): void {
    if (!isSliderSize(this.size)) {
      this.size = "extra-small";
    }
    setCustomEnumState(this, this.size, "extra-large", "extra-small", "large", "medium", "small");
  }

  /** @private */
  #applyOrientation(): void {
    if (!isSliderOrientation(this.orientation)) {
      this.orientation = "horizontal";
    }
    setCustomEnumState(this, this.orientation, "horizontal", "vertical");
  }

  /** @private */
  #renderTick(tick: SliderTick) {
    return html`<div
      class="tick ${tick.active ? "active" : "inactive"}${tick.hidden ? " hidden" : ""}"
      style="${safeStyleMap({
        transform: this.#translate(tick.position),
      })}"
    ></div>`;
  }

  /** @private */
  #renderInsetIcon(position: "leading" | "trailing") {
    return html`<div class="inset-icon ${position}" hidden>
      <slot name="${position}-icon" @slotchange=${this.#syncInsetIcons}></slot>
      <slot name="${position}-inactive-icon" @slotchange=${this.#syncInsetIcons}></slot>
    </div>`;
  }

  /** @private */
  #syncInsetIcons(): void {
    // The cached track query must not run before the first render.
    if (!this.hasUpdated) return;
    this.#iconController.unobserveAll();
    const track = this._track;
    if (!track) return;

    for (const icon of track.querySelectorAll<HTMLElement>(".inset-icon")) {
      const slots = Array.from(icon.querySelectorAll("slot"));
      icon.classList.toggle(
        "with-content",
        slots.some((slot) => slot.assignedElements({ flatten: true }).length > 0),
      );
      icon.classList.toggle("with-inactive", slots[1].assignedElements({ flatten: true }).length > 0);
    }
    const slots = Array.from(track.querySelectorAll("slot"));
    const hasIcons = slots.some((slot) => slot.assignedElements().length);
    this._hasIcons = hasIcons;
    if (hasIcons) {
      this.#iconController.observe(track);
      track
        .querySelectorAll<HTMLElement>(".track-active, .track-inactive, .inset-icon")
        .forEach((element) => this.#iconController.observe(element));
    }
  }

  /** @private */
  #updateInsetIcons(): void {
    const track = this._track;
    if (!track || !this.thumb) return;

    const bounds = track.getBoundingClientRect();
    const reverse = this.#vertical || this[directionality].direction === "rtl";
    const size = this.#vertical ? bounds.height : bounds.width;
    const extent = (rect: DOMRect): [number, number] => {
      if (this.#vertical) return [bounds.bottom - rect.bottom, bounds.bottom - rect.top];
      return reverse
        ? [bounds.right - rect.right, bounds.right - rect.left]
        : [rect.left - bounds.left, rect.right - bounds.left];
    };
    const thumbs = this.#thumbs.map((thumb) => extent(thumb.getBoundingClientRect()));
    const lowerCenter = (thumbs[0][0] + thumbs[0][1]) / 2;
    const upperCenter = (thumbs[thumbs.length - 1][0] + thumbs[thumbs.length - 1][1]) / 2;
    const activeStart = this.isRange ? lowerCenter : this.centered ? Math.min(lowerCenter, size / 2) : 0;
    const activeEnd = this.isRange ? upperCenter : this.centered ? Math.max(lowerCenter, size / 2) : lowerCenter;
    const icons = Array.from(track.querySelectorAll<HTMLElement>(".inset-icon.with-content"), (icon) => {
      const rect = icon.getBoundingClientRect();
      const style = getComputedStyle(icon);
      const axisSize = this.#vertical ? rect.height : rect.width;
      const cssSize = parseFloat(this.#vertical ? style.height : style.width);
      const padding = parseFloat(this.#vertical ? style.paddingTop : style.paddingLeft);
      const leading = icon.classList.contains("leading");
      const anchor = leading ? axisSize / 2 : size - axisSize / 2;
      const thumb = leading ? thumbs[0] : thumbs[thumbs.length - 1];
      const thumbCenter = (thumb[0] + thumb[1]) / 2;
      const endpoint = leading ? thumbCenter < anchor : thumbCenter > anchor;
      const offset = endpoint ? thumb[1] - thumb[0] : 0;
      return {
        icon,
        rect,
        axisSize,
        anchor,
        endpoint,
        offset,
        center: anchor + (leading ? offset : -offset),
        contentSize: cssSize > 0 ? axisSize * (1 - (2 * padding) / cssSize) : 0,
      };
    });
    const required = icons.reduce((total, { axisSize, offset }) => total + axisSize + offset, 0);
    for (const { icon, rect, anchor, endpoint, center, contentSize } of icons) {
      const isActive = anchor >= activeStart && anchor <= activeEnd;
      // Classify at the unshifted anchor so the endpoint inset cannot flip the state back.
      icon.classList.toggle("endpoint", endpoint);
      icon.classList.toggle("active", isActive);
      const slot = icon.querySelector<HTMLSlotElement>(
        !isActive && icon.classList.contains("with-inactive")
          ? 'slot[name$="-inactive-icon"]'
          : 'slot:not([name$="-inactive-icon"])',
      )!;
      icon.hidden =
        slot.assignedElements({ flatten: true }).length === 0 ||
        size < required ||
        contentSize <= 0 ||
        thumbs.some(([start, end]) => start < center + contentSize / 2 && end > center - contentSize / 2) ||
        (this.#vertical ? rect.width > bounds.width : rect.height > bounds.height);
    }
  }

  /** @private */
  #handleSlotChange(e: Event): void {
    this.#thumbs.forEach((thumb) => this.#resizeController.unobserve(thumb));
    this.#geometryController.unobserveAll();
    this.#geometryTargets.clear();
    this.#thumbs = (<HTMLSlotElement>e.target)
      .assignedElements({ flatten: true })
      .filter((x) => x instanceof M3eSliderThumbElement);

    if (this.#thumbs.length > 2) {
      this.#thumbs.length = 2;
    }
    if (this.#animatingThumb && !this.#thumbs.includes(this.#animatingThumb)) {
      this.#stopAnimation();
    }

    this.#updateThumbInsets();
    this.#updateThumbs();
    this.#updateDimensions();
    this.#thumbs.forEach((thumb) => this.#resizeController.observe(thumb));
    this.#observeThumbGeometry();
  }

  /** @private */
  #updateThumbs(): void {
    this.#thumbs.forEach((thumb, i) => {
      if (this.disabled) {
        thumb.disabled = true;
      }
      thumb.ariaValueMin = `${this.#thumbs[i - 1]?.value ?? this.min}`;
      thumb.ariaValueMax = `${this.#thumbs[i + 1]?.value ?? this.max}`;
      thumb.ariaValueNow = `${thumb.value ?? this.#thumbs[i - 1]?.value ?? this.min}`;
      thumb.ariaOrientation = this.orientation;

      // The thumb is slotted light DOM, so its own stylesheet cannot select on the
      // slider's orientation. A custom state carries it across.
      if (this.#vertical) {
        addCustomState(thumb, "--vertical");
      } else {
        deleteCustomState(thumb, "--vertical");
      }
    });
  }

  /**
   * Positions an element `pos` along the slider's axis, measured from the end that
   * holds `min`. Vertical sliders run bottom-to-top, so the offset is negated and
   * directionality does not apply.
   * @private
   */
  #translate(pos: number): string {
    return this.#vertical
      ? `translate(0, ${-pos}px)`
      : `translate(${this[directionality].direction === "rtl" ? -pos : pos}px, 0)`;
  }

  /** @private */
  #pointFromValue(value: number): number {
    return (this.#cachedSize - this.#cachedThumbSize) * ((value - this.min) / (this.max - this.min));
  }

  /** @private */
  #valueFromPoint(e: PointerEvent): number {
    // The axis end holds `min` for a vertical slider, as it does in rtl.
    const pos =
      this.#vertical || this[directionality].direction === "rtl"
        ? this.#cachedClientEnd - (this.#vertical ? e.clientY : e.clientX)
        : e.clientX - this.#cachedClientStart;

    const step = this.step === 0 ? 1 : this.step;
    const numSteps = Math.floor((this.max - this.min) / step);

    const thumbRatio = this.#cachedSize ? this.#cachedThumbSize / this.#cachedSize : 0;
    const percentage = (pos / this.#cachedClientSize - thumbRatio / 2) / (1 - thumbRatio || 1);

    const fixedPercentage = Math.round(percentage * numSteps) / numSteps;
    const impreciseValue = fixedPercentage * (this.max - this.min) + this.min;
    return Math.round(impreciseValue / step) * step;
  }

  /**
   * Refreshes layout sizes after resize delivery, or pointer coordinates before a new interaction.
   * @private
   */
  #updateCachedDimensions(): void {
    if (!this.lowerThumb) return;

    const size = this.#vertical ? this.clientHeight : this.clientWidth;
    const thumbSize = this.#vertical ? this.lowerThumb.clientHeight : this.lowerThumb.clientWidth;

    this.#cachedSize = size;
    this.#cachedThumbSize = thumbSize;

    const rect = this.getBoundingClientRect();
    const clientStart = this.#vertical ? rect.top : rect.left;
    const clientEnd = this.#vertical ? rect.bottom : rect.right;
    const clientSize = this.#vertical ? rect.height : rect.width;

    this.#cachedClientStart = clientStart;
    this.#cachedClientEnd = clientEnd;
    this.#cachedClientSize = clientSize;
    this._track?.style.setProperty("--_slider-thumb-size", `${thumbSize}px`);

    const upperThumb = this.upperThumb;
    if (upperThumb) {
      const upperThumbSize = this.#vertical ? upperThumb.clientHeight : upperThumb.clientWidth;
      this._track?.style.setProperty("--_slider-upper-thumb-size", `${upperThumbSize}px`);
    }
  }

  /** Positions thumbs and tracks using the latest measured layout. @private */
  #updateDimensions(): void {
    const lowerThumb = this.lowerThumb;
    if (!lowerThumb) {
      if (this._ticks.length) this._ticks = [];
      return;
    }
    const style = this._track?.style;
    if (!style) return;

    const lowerValue = lowerThumb.value ?? this.min;
    const lowerPos = this.#pointFromValue(lowerValue);
    lowerThumb.style.transform = this.#translate(lowerPos);
    style.setProperty("--_slider-lower-position", `${lowerPos}px`);

    const upperThumb = this.upperThumb;
    const centered = this.centered && !upperThumb;
    let activeTickStart = -Infinity;
    let activeTickEnd = lowerValue;

    if (upperThumb) {
      const upperValue = upperThumb.value ?? lowerValue;
      const upperPos = this.#pointFromValue(upperValue);
      upperThumb.style.transform = this.#translate(upperPos);
      style.setProperty("--_slider-upper-position", `${upperPos}px`);
      activeTickStart = lowerValue;
      activeTickEnd = upperValue;
    } else if (centered) {
      const midpointValue = this.min + (this.max - this.min) / 2;
      activeTickStart = Math.min(lowerValue, midpointValue);
      activeTickEnd = Math.max(lowerValue, midpointValue);
    }

    this.#updateTicks(centered, activeTickStart, activeTickEnd);
  }

  /** @private */
  #updateTicks(centered: boolean, activeStart: number, activeEnd: number): void {
    const ticks: SliderTick[] = [];
    const thumbPositions: number[] = [];
    for (const thumb of this.#thumbs) {
      if (thumb.value != null) thumbPositions.push(this.#pointFromValue(thumb.value));
    }
    const halfThumb = this.#cachedSize > 0 ? this.#cachedThumbSize / 2 : 0;
    const addTick = (value: number) => {
      const position = this.#pointFromValue(value);
      ticks.push({
        position,
        active: value > activeStart && value < activeEnd,
        hidden: thumbPositions.some((thumbPosition) => Math.abs(thumbPosition - position) < halfThumb),
      });
    };

    if (this.#hasStopIndicators) {
      for (let value = this.min; value <= this.max; value += this.step) addTick(value);
    } else {
      addTick(this.min);
      if (!centered && this.min < 0 && this.max > 0) addTick(0);
      addTick(this.max);
    }
    this._ticks = ticks;
  }

  /** @private */
  #handlePointerDown(e: PointerEvent): void {
    if (e.pointerType === "mouse" && e.button > 1) return;
    if (!this.lowerThumb || this.disabled) return;

    this.#updateCachedDimensions();

    if (e.target instanceof HTMLElement) {
      e.target.setPointerCapture(e.pointerId);
    }

    this.#changedThumbs.clear();
    this.#lastThumbMoveTimestamp = e.timeStamp;
    this.#pointerCancelValues.clear();
    this.#pointerId = e.pointerId;
    this.#pointerStartX = e.clientX;
    this.#pointerStartY = e.clientY;
    this.#pointerDrag = false;
    this.#pointerCrossAxis = false;
    this.#touchPointer = e.pointerType !== "mouse";

    this.#activeThumb = e.composedPath().find((x) => x instanceof M3eSliderThumbElement);

    if (this.#activeThumb) {
      this.#pointerCancelValues.set(this.#activeThumb, this.#activeThumb.value);
      if (!this.#touchPointer) {
        addCustomState(this.#activeThumb, "--active");
      }
      return;
    }

    const value = this.#valueFromPoint(e);

    if (!this.upperThumb) {
      if (!this.lowerThumb.disabled) {
        this.#activeThumb = this.lowerThumb;
      }
    } else {
      const lowerValue = this.lowerThumb.value ?? this.min;
      const upperValue = this.upperThumb.value ?? lowerValue;

      if (value < lowerValue) {
        if (!this.lowerThumb.disabled) {
          this.#activeThumb = this.lowerThumb;
        }
      } else if (value > upperValue) {
        if (!this.upperThumb.disabled) {
          this.#activeThumb = this.upperThumb;
        }
      } else {
        const mid = (lowerValue + upperValue) / 2;
        if (value < mid && !this.lowerThumb.disabled) {
          this.#activeThumb = this.lowerThumb;
        } else if (!this.upperThumb.disabled) {
          this.#activeThumb = this.upperThumb;
        }
      }
    }

    if (this.#activeThumb) {
      this.#pointerCancelValues.set(this.#activeThumb, this.#activeThumb.value);
      const min =
        this.#activeThumb === this.upperThumb ? Math.max(this.min, this.lowerThumb.value ?? this.min) : this.min;
      const max =
        this.#activeThumb === this.lowerThumb && this.upperThumb
          ? Math.min(this.max, this.upperThumb.value ?? this.max)
          : this.max;

      // Defer touch changes until a tap or an axis-aligned drag distinguishes them from scrolling.
      if (!this.#touchPointer) {
        this.#changeThumb(this.#activeThumb, Math.min(max, Math.max(min, value)), true);
        addCustomState(this.#activeThumb, "--active");
      }
    }
  }

  /** @private */
  #handlePointerMove(e: PointerEvent): void {
    if (e.pointerId !== this.#pointerId) return;
    if (
      !(e.target instanceof HTMLElement) ||
      !e.target.hasPointerCapture(e.pointerId) ||
      !this.#activeThumb ||
      this.#activeThumb.disabled
    ) {
      return;
    }

    if (this.#touchPointer) {
      const axis = Math.abs(this.#vertical ? e.clientY - this.#pointerStartY : e.clientX - this.#pointerStartX);
      const cross = Math.abs(this.#vertical ? e.clientX - this.#pointerStartX : e.clientY - this.#pointerStartY);

      // Ignore small movements and distinguish slider-axis drags from cross-axis scrolling.
      if (!this.#pointerDrag) {
        if (cross >= 8 && cross > axis) {
          this.#pointerCrossAxis = true;
        }
        if (axis < 8 || axis <= cross) {
          return;
        }
        this.#pointerDrag = true;
        addCustomState(this.#activeThumb, "--active");
      }
    }

    let value = this.#valueFromPoint(e);
    let min = this.min;
    let max = this.max;

    if (this.#activeThumb === this.upperThumb) {
      min = Math.max(min, this.lowerThumb?.value ?? 0);
    } else if (this.upperThumb) {
      max = Math.min(max, this.upperThumb.value ?? this.max);
    }

    value = Math.min(max, Math.max(min, value));
    if (value === this.#activeThumb.value) {
      return;
    }

    const effectiveStep = this.step === 0 ? 1 : this.step;
    let animate = effectiveStep !== 1 && !this.#hasStopIndicators;

    if (animate) {
      for (const coalescedEvent of e.getCoalescedEvents()) {
        if (coalescedEvent.timeStamp - this.#lastThumbMoveTimestamp < 90) {
          animate = false;
        }
        this.#lastThumbMoveTimestamp = coalescedEvent.timeStamp;
      }
    }

    if (!animate && hasCustomState(this, "--animating")) {
      this.#stopAnimation();
    }

    this.#changeThumb(this.#activeThumb, value, animate);
  }

  /** @private */
  #handlePointerUp(e: PointerEvent): void {
    if (e.pointerType === "mouse" && e.button > 1) return;
    if (!this.lowerThumb || this.disabled) return;
    if (e.pointerId !== this.#pointerId) return;

    if (e.target instanceof HTMLElement) {
      e.target.releasePointerCapture(e.pointerId);
    }

    this.#lastThumbMoveTimestamp = 0;

    if (this.#activeThumb && !this.#activeThumb.disabled) {
      if (this.#touchPointer && !this.#pointerDrag && !this.#pointerCrossAxis) {
        const value = this.#valueFromPoint(e);
        const min =
          this.#activeThumb === this.upperThumb ? Math.max(this.min, this.lowerThumb.value ?? this.min) : this.min;
        const max =
          this.#activeThumb === this.lowerThumb && this.upperThumb
            ? Math.min(this.max, this.upperThumb.value ?? this.max)
            : this.max;
        this.#changeThumb(this.#activeThumb, Math.min(max, Math.max(min, value)), true);
        addCustomState(this.#activeThumb, "--active");
      } else if (this.#pointerCrossAxis) {
        this.#restorePointerValues();
      }

      this.#commitThumb(this.#activeThumb);
      this.#activeThumb.focus();
      deleteCustomState(this.#activeThumb, "--active");
    }

    this.#clearPointer();
  }

  /** @private */
  #handlePointerCancel(e: PointerEvent): void {
    if (e.pointerId !== this.#pointerId) return;
    this.#cancelPointer();
  }

  /** @private */
  #cancelPointer(): void {
    this.#restorePointerValues();
    this.#clearPointer();
  }

  /** @private */
  #restorePointerValues(): void {
    // Discard the preview without dispatching a change event, even if input has already fired.
    for (const [thumb, value] of this.#pointerCancelValues) {
      if (thumb.value === value) continue;
      thumb.value = value;
      thumb.markAsDirty();
      thumb.markAsTouched();
    }
    this.#changedThumbs.clear();
    if (this.#activeThumb) {
      deleteCustomState(this.#activeThumb, "--active");
    }
  }

  /** @private */
  #clearPointer(): void {
    this.#pointerId = undefined;
    this.#pointerDrag = false;
    this.#pointerCrossAxis = false;
    this.#touchPointer = false;
    this.#pointerCancelValues.clear();
    this.#lastThumbMoveTimestamp = 0;
  }

  /** @private */
  #handleKeyDown(e: KeyboardEvent): void {
    this.#activeThumb = e.composedPath().find((x) => x instanceof M3eSliderThumbElement);

    if (!this.#activeThumb) return;

    let min = this.min;
    let max = this.max;

    if (this.#activeThumb === this.upperThumb) {
      min = Math.max(min, this.lowerThumb?.value ?? 0);
    } else if (this.upperThumb) {
      max = Math.min(max, this.upperThumb.value ?? this.max);
    }

    const value = this.#activeThumb.value ?? min;

    // A vertical slider runs bottom-to-top, so ArrowUp always increases and
    // directionality — an inline-axis concern — does not apply.
    const ascending = this.#vertical || this[directionality].direction === "ltr";

    switch (e.key) {
      case "Home":
        this.#changeThumb(this.#activeThumb, min);
        e.preventDefault();
        break;

      case "End":
        this.#changeThumb(this.#activeThumb, max);
        e.preventDefault();
        break;

      case "PageUp":
        if (ascending) {
          this.#changeThumb(this.#activeThumb, Math.min(max, value + (this.step > 1 ? this.step : 10)));
        } else {
          this.#changeThumb(this.#activeThumb, Math.max(min, value - (this.step > 1 ? this.step : 10)));
        }

        e.preventDefault();
        break;

      case "PageDown":
        if (ascending) {
          this.#changeThumb(this.#activeThumb, Math.max(min, value - (this.step > 1 ? this.step : 10)));
        } else {
          this.#changeThumb(this.#activeThumb, Math.min(max, value + (this.step > 1 ? this.step : 10)));
        }
        e.preventDefault();
        break;

      case "Down":
      case "ArrowDown":
      case "Left":
      case "ArrowLeft":
        if (ascending) {
          this.#changeThumb(this.#activeThumb, Math.max(min, value - this.step));
        } else {
          this.#changeThumb(this.#activeThumb, Math.min(max, value + this.step));
        }

        e.preventDefault();

        break;

      case "Up":
      case "ArrowUp":
      case "Right":
      case "ArrowRight":
        if (ascending) {
          this.#changeThumb(this.#activeThumb, Math.min(max, value + this.step));
        } else {
          this.#changeThumb(this.#activeThumb, Math.max(min, value - this.step));
        }

        e.preventDefault();
        break;

      case " ":
        e.preventDefault();
        break;
    }
  }

  /** @private */
  #handleKeyUp(e: KeyboardEvent): void {
    const activeThumb = e.composedPath().find((x) => x instanceof M3eSliderThumbElement);
    if (activeThumb) {
      this.#commitThumb(activeThumb);
    }
  }

  /** @private */
  #handleThumbChange(e: Event): void {
    e.stopPropagation();
    this.#updateThumbs();
    this.#updateDimensions();
    if (e.target === this.#animatingThumb) {
      this.#watchEndpoint(this.#animatingThumb, this.#animatingThumb.value ?? this.min);
    }
  }

  /** @private */
  #observeThumbGeometry(): void {
    for (const thumb of this.#thumbs) {
      void thumb.updateComplete.then(() => {
        if (!this.isConnected || !this.#thumbs.includes(thumb)) return;
        const elements = thumb.trackGeometryElements;
        if (!elements) return;
        const [wrapper, handle] = elements;
        this.#geometryTargets.set(wrapper, { thumb, part: "wrapper" });
        this.#geometryTargets.set(handle, { thumb, part: "handle" });
        this.#geometryController.observe(wrapper);
        this.#geometryController.observe(handle);
      });
    }
  }

  /** @private */
  #updateThumbInsets(): void {
    const style = this._track?.style;
    if (!style) return;
    for (const [name, thumb] of [
      ["lower", this.lowerThumb],
      ["upper", this.upperThumb],
    ] as const) {
      const geometry = thumb ? this.#thumbGeometry.get(thumb) : undefined;
      if (!geometry?.wrapper || !geometry.handle) {
        style.removeProperty(`--_slider-${name}-inset`);
      } else {
        const normal = this.#vertical ? geometry.wrapper.height : geometry.wrapper.width;
        const current = this.#vertical ? geometry.handle.height : geometry.handle.width;
        const inset = (normal - current) / 2;
        style.setProperty(`--_slider-${name}-inset`, `${inset}px`);
      }
    }
  }

  /** @private */
  readonly #handleAnimationEnd = (event: TransitionEvent): void => {
    if (event.target === this.#animatingThumb && event.propertyName === "transform") {
      this.#stopAnimation();
    }
  };

  /** Keeps the terminal track collapsed through an endpoint spring's return bounce. @private */
  #watchEndpoint(thumb: M3eSliderThumbElement, value: number): void {
    this.#clearEndpoint();
    if (!this.#hasStopIndicators || (value !== this.min && value !== this.max)) return;

    const name = thumb === this.upperThumb ? "upper" : "lower";
    const minimum = value === this.min;
    const check = () => {
      this.#endpointFrame = undefined;
      const animation = thumb
        .getAnimations()
        .find((animation) => animation instanceof CSSTransition && animation.transitionProperty === "transform");
      if (!animation) return;

      if ((animation.effect?.getComputedTiming().progress ?? 0) >= 1) {
        this.#endpointTrackEdge = `--_slider-${name}-${minimum ? "start" : "end"}`;
        this._track?.style.setProperty(this.#endpointTrackEdge, minimum ? "0px" : "100%");
      } else {
        this.#endpointFrame = requestAnimationFrame(check);
      }
    };
    this.#endpointFrame = requestAnimationFrame(check);
  }

  /** @private */
  #clearEndpoint(): void {
    if (this.#endpointFrame !== undefined) {
      cancelAnimationFrame(this.#endpointFrame);
      this.#endpointFrame = undefined;
    }
    if (this.#endpointTrackEdge) {
      this._track?.style.removeProperty(this.#endpointTrackEdge);
      this.#endpointTrackEdge = undefined;
    }
  }

  /** @private */
  #stopAnimation(): void {
    this.#clearEndpoint();
    const thumb = this.#animatingThumb;
    if (!thumb) return;
    for (const animation of thumb.getAnimations()) {
      if (animation instanceof CSSTransition && animation.transitionProperty === "transform") {
        animation.cancel();
      }
    }
    for (const animation of this._track?.getAnimations() ?? []) {
      if (
        animation instanceof CSSTransition &&
        (animation.transitionProperty === "--_slider-lower-position" ||
          animation.transitionProperty === "--_slider-upper-position")
      ) {
        animation.cancel();
      }
    }
    thumb.removeEventListener("transitionend", this.#handleAnimationEnd);
    thumb.style.transition = "";
    this.#animatingThumb = undefined;
    deleteCustomState(this, "--animating");
    this._track?.style.removeProperty("--_slider-position-motion");
  }

  /** @private */
  #changeThumb(thumb: M3eSliderThumbElement, value: number, animate = false): void {
    if (thumb.value === value) return;

    if (thumb.dispatchEvent(new Event("beforeinput", { bubbles: true, cancelable: true }))) {
      if (animate && !prefersReducedMotion()) {
        if (this.#animatingThumb && this.#animatingThumb !== thumb) this.#stopAnimation();
        const motion = this.#hasStopIndicators
          ? DesignToken.motion.spring.defaultSpatial
          : DesignToken.motion.spring.fastEffects;
        this._track?.style.setProperty("--_slider-position-motion", `${motion}`);
        addCustomState(this, "--animating");
        this.#animatingThumb = thumb;
        thumb.addEventListener("transitionend", this.#handleAnimationEnd);
        thumb.style.transition = `transform ${motion}`;
      } else if (this.#hasStopIndicators && hasCustomState(this, "--animating")) {
        this.#stopAnimation();
      }
      this.#changedThumbs.add(thumb);
      thumb.value = value;
      thumb.markAsDirty();
      thumb.markAsTouched();
      thumb.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }

  /** @private */
  #commitThumb(thumb: M3eSliderThumbElement): void {
    if (this.#changedThumbs.has(thumb)) {
      thumb.dispatchEvent(new Event("change", { bubbles: true }));
      this.#changedThumbs.delete(thumb);
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "m3e-slider": M3eSliderElement;
  }
}
