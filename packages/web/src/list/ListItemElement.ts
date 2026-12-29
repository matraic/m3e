import { css, CSSResultGroup, html, LitElement, PropertyValues, unsafeCSS } from "lit";
import { property } from "lit/decorators.js";

import {
  AttachInternals,
  customElement,
  DesignToken,
  ResizeController,
  Role,
  setCustomState,
  ReconnectedCallback,
} from "@m3e/web/core";

import type { M3eListElement } from "./ListElement";
import { ListItemContentType } from "./ListItemContentType";
import { isListItemLines, ListItemLines } from "./ListItemLines";

/**
 * An item in a list.
 *
 * @description
 * The `m3e-list-item` component represents a single item within a list. It supports rich
 * content, leading/trailing media, overline, supporting text, and trailing supporting text
 * via named slots. The component is highly customizable through CSS custom properties and
 * is designed for accessibility and flexible layout.
 *
 * @example
 * Use the `leading`, `overline`, `supporting-text`, and `trailing` slots to arrange item content.
 *
 * ```html
 * <m3e-list>
 *   <m3e-list-item>
 *     <m3e-icon slot="leading" name="person"></m3e-icon>
 *     <span slot="overline">Overline</span>
 *     Headline
 *     <span slot="supporting-text">Supporting text</span>
 *     <span slot="trailing">100+</span>
 *   </m3e-list-item>
 * </m3e-list>
 * ```
 *
 * @example
 * Use `lines` to set the line style without measuring text.
 *
 * ```html
 * <m3e-list>
 *   <m3e-list-item lines="1">Label text</m3e-list-item>
 *   <m3e-list-item lines="2">
 *     Label text
 *     <span slot="supporting-text">Supporting text</span>
 *   </m3e-list-item>
 *   <m3e-list-item lines="3">
 *     <span slot="overline">Overline</span>
 *     Label text
 *     <span slot="supporting-text">Supporting text</span>
 *   </m3e-list-item>
 * </m3e-list>
 * ```
 *
 * @example
 * Use the default `standard` variant to present a list of items.
 *
 * ```html
 * <m3e-list>
 *   <m3e-list-item>Item 1</m3e-list-item>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-list>
 * ```
 *
 * @tag m3e-list-item
 *
 * @attr lines - The number of lines to use for layout, or `auto` to detect the count from rendered text.
 *
 * @slot - Renders the content of the list item.
 * @slot leading - Renders the leading content of the list item.
 * @slot overline - Renders the overline of the list item.
 * @slot supporting-text - Renders the supporting text of the list item.
 * @slot trailing - Renders the trailing content of the list item.
 *
 * @cssprop --m3e-list-item-between-space - Horizontal gap between elements.
 * @cssprop --m3e-list-item-leading-space - Horizontal padding for the leading side.
 * @cssprop --m3e-list-item-trailing-space - Horizontal padding for the trailing side.
 * @cssprop --m3e-list-item-padding-inline - Horizontal padding for the list item.
 * @cssprop --m3e-list-item-padding-block - Vertical padding for the list item.
 * @cssprop --m3e-list-item-one-line-top-space - Top padding for one-line items.
 * @cssprop --m3e-list-item-one-line-bottom-space - Bottom padding for one-line items.
 * @cssprop --m3e-list-item-two-line-top-space - Top padding for two-line items.
 * @cssprop --m3e-list-item-two-line-bottom-space - Bottom padding for two-line items.
 * @cssprop --m3e-list-item-three-line-top-space - Top padding for three-line items.
 * @cssprop --m3e-list-item-three-line-bottom-space - Bottom padding for three-line items.
 * @cssprop --m3e-list-item-font-size - Font size for main content.
 * @cssprop --m3e-list-item-font-weight - Font weight for main content.
 * @cssprop --m3e-list-item-line-height - Line height for main content.
 * @cssprop --m3e-list-item-tracking - Letter spacing for main content.
 * @cssprop --m3e-list-item-overline-font-size - Font size for overline slot.
 * @cssprop --m3e-list-item-overline-font-weight - Font weight for overline slot.
 * @cssprop --m3e-list-item-overline-line-height - Line height for overline slot.
 * @cssprop --m3e-list-item-overline-tracking - Letter spacing for overline slot.
 * @cssprop --m3e-list-item-supporting-text-font-size - Font size for supporting text slot.
 * @cssprop --m3e-list-item-supporting-text-font-weight - Font weight for supporting text slot.
 * @cssprop --m3e-list-item-supporting-text-line-height - Line height for supporting text slot.
 * @cssprop --m3e-list-item-supporting-text-tracking - Letter spacing for supporting text slot.
 * @cssprop --m3e-list-item-trailing-text-font-size - Font size for trailing supporting text slot.
 * @cssprop --m3e-list-item-trailing-text-font-weight - Font weight for trailing supporting text slot.
 * @cssprop --m3e-list-item-trailing-text-line-height - Line height for trailing supporting text slot.
 * @cssprop --m3e-list-item-trailing-text-tracking - Letter spacing for trailing supporting text slot.
 * @cssprop --m3e-list-item-icon-size - Size for leading/trailing icons.
 * @cssprop --m3e-list-item-label-text-color - Color for the main content.
 * @cssprop --m3e-list-item-overline-color - Color for the overline slot.
 * @cssprop --m3e-list-item-supporting-text-color - Color for the supporting text slot.
 * @cssprop --m3e-list-item-leading-color - Color for the leading content.
 * @cssprop --m3e-list-item-trailing-color - Color for the trailing content.
 * @cssprop --m3e-list-item-container-color - Background color of the list item.
 * @cssprop --m3e-list-item-container-shape - Border radius of the list item.
 * @cssprop --m3e-list-item-container-shape-family - Corner family applied to all corners of the list item.
 * @cssprop --m3e-list-item-container-shape-family-start-start - Corner family of the block-start, inline-start corner.
 * @cssprop --m3e-list-item-container-shape-family-start-end - Corner family of the block-start, inline-end corner.
 * @cssprop --m3e-list-item-container-shape-family-end-start - Corner family of the block-end, inline-start corner.
 * @cssprop --m3e-list-item-container-shape-family-end-end - Corner family of the block-end, inline-end corner.
 * @cssprop --m3e-list-item-hover-container-shape - Border radius of the list item on hover.
 * @cssprop --m3e-list-item-focus-container-shape - Border radius of the list item on focus.
 * @cssprop --m3e-list-item-video-width - Width of the video slot.
 * @cssprop --m3e-list-item-video-height - Height of the video slot.
 * @cssprop --m3e-list-item-video-shape - Border radius of the video slot.
 * @cssprop --m3e-list-item-video-shape-family - Corner family applied to all corners of the video slot.
 * @cssprop --m3e-list-item-video-shape-family-start-start - Corner family of the block-start, inline-start corner.
 * @cssprop --m3e-list-item-video-shape-family-start-end - Corner family of the block-start, inline-end corner.
 * @cssprop --m3e-list-item-video-shape-family-end-start - Corner family of the block-end, inline-start corner.
 * @cssprop --m3e-list-item-video-shape-family-end-end - Corner family of the block-end, inline-end corner.
 * @cssprop --m3e-list-item-image-width - Width of the image slot.
 * @cssprop --m3e-list-item-image-height - Height of the image slot.
 * @cssprop --m3e-list-item-image-shape - Border radius of the image slot.
 * @cssprop --m3e-list-item-image-shape-family - Corner family applied to all corners of the image slot.
 * @cssprop --m3e-list-item-image-shape-family-start-start - Corner family of the block-start, inline-start corner.
 * @cssprop --m3e-list-item-image-shape-family-start-end - Corner family of the block-start, inline-end corner.
 * @cssprop --m3e-list-item-image-shape-family-end-start - Corner family of the block-end, inline-start corner.
 * @cssprop --m3e-list-item-image-shape-family-end-end - Corner family of the block-end, inline-end corner.
 * @cssprop --m3e-list-item-three-line-top-offset - Top offset for media in three line items.
 * @cssprop --m3e-list-item-one-line-height - Minimum height of a one line list item.
 * @cssprop --m3e-list-item-two-line-height - Minimum height of a two line list item.
 * @cssprop --m3e-list-item-three-line-height - Minimum height of a three line list item.
 */
@customElement("m3e-list-item")
export class M3eListItemElement extends ReconnectedCallback(AttachInternals(Role(LitElement, "listitem"))) {
  /** @internal */
  static readonly _lineHeightStyles = css`
    :host(:is(:state(--one-line), :--one-line)) {
      min-height: calc(var(--m3e-list-item-one-line-height, 56px) + ${DesignToken.density.calc(-3)});
    }
    :host(:is(:state(--two-line), :--two-line)) {
      min-height: calc(var(--m3e-list-item-two-line-height, 72px) + ${DesignToken.density.calc(-3)});
    }
    :host(:is(:state(--three-line), :--three-line)) {
      min-height: calc(var(--m3e-list-item-three-line-height, 88px) + ${DesignToken.density.calc(-3)});
    }
  `;

  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
    ${M3eListItemElement._lineHeightStyles}
    :host {
      display: block;
    }
    .base {
      display: flex;
      min-height: inherit;
      width: 100%;
      box-sizing: border-box;
      column-gap: var(--m3e-list-item-between-space, ${DesignToken.measurement.space200});
      padding-inline-start: var(--m3e-list-item-leading-space, ${DesignToken.measurement.space200});
      padding-inline-end: var(--m3e-list-item-trailing-space, ${DesignToken.measurement.space200});
      --_shape-top: var(
        --_list-item-top-container-shape,
        var(--m3e-list-item-container-shape, ${DesignToken.shape.corner.none})
      );
      --_shape-bottom: var(
        --_list-item-bottom-container-shape,
        var(--m3e-list-item-container-shape, ${DesignToken.shape.corner.none})
      );
      --_growth: var(--m3e-swipe-reveal-shape-growth, 0px);
      border-top-left-radius: min(
        max(var(--_shape-top), calc(var(--_shape-top) + var(--_growth))),
        max(var(--_shape-top), ${DesignToken.shape.corner.large})
      );
      border-top-right-radius: min(
        max(var(--_shape-top), calc(var(--_shape-top) + var(--_growth))),
        max(var(--_shape-top), ${DesignToken.shape.corner.large})
      );
      border-bottom-left-radius: min(
        max(var(--_shape-bottom), calc(var(--_shape-bottom) + var(--_growth))),
        max(var(--_shape-bottom), ${DesignToken.shape.corner.large})
      );
      border-bottom-right-radius: min(
        max(var(--_shape-bottom), calc(var(--_shape-bottom) + var(--_growth))),
        max(var(--_shape-bottom), ${DesignToken.shape.corner.large})
      );
      corner-start-start-shape: var(
        --_list-item-top-container-shape-family-start-start,
        var(
          --m3e-list-item-container-shape-family-start-start,
          var(--m3e-list-item-container-shape-family, ${DesignToken.shape.family.startStart})
        )
      );
      corner-start-end-shape: var(
        --_list-item-top-container-shape-family-start-end,
        var(
          --m3e-list-item-container-shape-family-start-end,
          var(--m3e-list-item-container-shape-family, ${DesignToken.shape.family.startEnd})
        )
      );
      corner-end-start-shape: var(
        --_list-item-bottom-container-shape-family-end-start,
        var(
          --m3e-list-item-container-shape-family-end-start,
          var(--m3e-list-item-container-shape-family, ${DesignToken.shape.family.endStart})
        )
      );
      corner-end-end-shape: var(
        --_list-item-bottom-container-shape-family-end-end,
        var(
          --m3e-list-item-container-shape-family-end-end,
          var(--m3e-list-item-container-shape-family, ${DesignToken.shape.family.endEnd})
        )
      );
      transition: ${unsafeCSS(
        `border-radius ${DesignToken.motion.spring.fastEffects}, background-color ${DesignToken.motion.duration.short4} ${DesignToken.motion.easing.standard}`,
      )};
    }
    :host(:is(:state(--one-line), :--one-line)) .base {
      padding-block-start: var(--m3e-list-item-one-line-top-space, ${DesignToken.measurement.space100});
      padding-block-end: var(--m3e-list-item-one-line-bottom-space, ${DesignToken.measurement.space100});
    }
    :host(:is(:state(--two-line), :--two-line)) .base {
      padding-block-start: var(--m3e-list-item-two-line-top-space, ${DesignToken.measurement.space100});
      padding-block-end: var(--m3e-list-item-two-line-bottom-space, ${DesignToken.measurement.space100});
    }
    :host(:is(:state(--three-line), :--three-line)) .base {
      padding-block-start: var(--m3e-list-item-three-line-top-space, ${DesignToken.measurement.space150});
      padding-block-end: var(--m3e-list-item-three-line-bottom-space, ${DesignToken.measurement.space150});
    }
    :host(:not(:is(:state(--three-line), :--three-line))) .base {
      align-items: center;
    }
    :host(:is(:state(--three-line), :--three-line)) .base {
      align-items: flex-start;
    }
    :host(:not(:disabled):not([selected])) .base:not(.hover).focus-visible:not(.pressed) {
      --_shape-top: var(
        --_list-item-top-container-shape,
        var(--m3e-list-item-focus-container-shape, ${DesignToken.shape.corner.large})
      );
      --_shape-bottom: var(
        --_list-item-bottom-container-shape,
        var(--m3e-list-item-focus-container-shape, ${DesignToken.shape.corner.large})
      );
    }
    :host(:not(:disabled):not([selected])) .base.hover,
    :host(:not(:disabled):not([selected])) .base.pressed {
      --_shape-top: var(
        --_list-item-top-container-shape,
        var(--m3e-list-item-hover-container-shape, ${DesignToken.shape.corner.medium})
      );
      --_shape-bottom: var(
        --_list-item-bottom-container-shape,
        var(--m3e-list-item-hover-container-shape, ${DesignToken.shape.corner.medium})
      );
    }
    .content {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      flex-direction: column;
      align-items: unset;
      justify-content: unset;
    }
    /* Keep default-slot siblings inline before the line state is known. */
    .content > slot:not([name]) {
      display: block;
    }
    :host(:is(:state(--one-line), :--one-line)) .content > slot:not([name]) {
      text-box: trim-both text;
    }
    ::slotted([slot="overline"]) {
      font-size: var(--m3e-list-item-overline-font-size, ${DesignToken.typescale.standard.label.small.fontSize});
      font-weight: var(--m3e-list-item-overline-font-weight, ${DesignToken.typescale.standard.label.small.fontWeight});
      line-height: var(--m3e-list-item-overline-line-height, ${DesignToken.typescale.standard.label.small.lineHeight});
      letter-spacing: var(--m3e-list-item-overline-tracking, ${DesignToken.typescale.standard.label.small.tracking});
    }
    ::slotted([slot="supporting-text"]) {
      font-size: var(--m3e-list-item-supporting-text-font-size, ${DesignToken.typescale.standard.body.medium.fontSize});
      font-weight: var(
        --m3e-list-item-supporting-text-font-weight,
        ${DesignToken.typescale.standard.body.medium.fontWeight}
      );
      line-height: var(
        --m3e-list-item-supporting-text-line-height,
        ${DesignToken.typescale.standard.body.medium.lineHeight}
      );
      letter-spacing: var(
        --m3e-list-item-supporting-text-tracking,
        ${DesignToken.typescale.standard.body.medium.tracking}
      );
    }
    ::slotted(:not([slot])) {
      font-size: var(--m3e-list-item-font-size, ${DesignToken.typescale.standard.body.large.fontSize});
      font-weight: var(--m3e-list-item-font-weight, ${DesignToken.typescale.standard.body.large.fontWeight});
      line-height: var(--m3e-list-item-line-height, ${DesignToken.typescale.standard.body.large.lineHeight});
      letter-spacing: var(--m3e-list-item-tracking, ${DesignToken.typescale.standard.body.large.tracking});
    }
    :host(:is(:state(--has-leading), :--has-leading)) slot[name="leading"],
    :host(:is(:state(--has-trailing), :--has-trailing)) slot[name="trailing"] {
      display: flex;
      flex: none;
      justify-content: center;
    }
    :host(:not(:is(:state(--has-leading), :--has-leading))) slot[name="leading"] {
      display: var(--_list-item-leading-reserved-display, contents);
    }
    :host(:not(:is(:state(--has-trailing), :--has-trailing))) slot[name="trailing"] {
      display: var(--_list-item-trailing-reserved-display, contents);
    }
    slot[name="leading"] {
      min-width: var(--_list-item-leading-reserved-space, 0px);
      margin-inline-start: calc(0px - var(--_list-item-leading-reserved-outset, 0px));
    }
    slot[name="trailing"] {
      min-width: var(--_list-item-trailing-reserved-space, 0px);
      margin-inline-end: calc(0px - var(--_list-item-trailing-reserved-outset, 0px));
    }
    slot[name="leading"],
    slot[name="leading"] {
      --_icon-button-size: auto;
      --_icon-button-min-size: 48px;
    }
    ::slotted(span[slot="trailing"]),
    ::slotted([slot="trailing-supporting-text"]) {
      white-space: nowrap;
      font-size: var(--m3e-list-item-trailing-text-font-size, ${DesignToken.typescale.standard.label.small.fontSize});
      font-weight: var(
        --m3e-list-item-trailing-text-font-weight,
        ${DesignToken.typescale.standard.label.small.fontWeight}
      );
      line-height: var(
        --m3e-list-item-trailing-text-line-height,
        ${DesignToken.typescale.standard.label.small.lineHeight}
      );
      letter-spacing: var(
        --m3e-list-item-trailing-text-tracking,
        ${DesignToken.typescale.standard.label.small.tracking}
      );
    }
    ::slotted(video[slot="leading"]),
    ::slotted(video[slot="trailing"]),
    ::slotted(img[slot="leading"]),
    ::slotted(img[slot="trailing"]) {
      display: block;
      margin: 0 auto;
      overflow: hidden;
      object-fit: cover;
    }
    ::slotted(video) {
      width: var(--m3e-list-item-video-width, 100px);
      height: var(--m3e-list-item-video-height, 56px);
    }
    ::slotted(video[slot="leading"]),
    ::slotted(video[slot="trailing"]) {
      border-radius: var(--m3e-list-item-video-shape, ${DesignToken.shape.corner.none});
      corner-start-start-shape: var(
        --m3e-list-item-video-shape-family-start-start,
        var(--m3e-list-item-video-shape-family, ${DesignToken.shape.family.startStart})
      );
      corner-start-end-shape: var(
        --m3e-list-item-video-shape-family-start-end,
        var(--m3e-list-item-video-shape-family, ${DesignToken.shape.family.startEnd})
      );
      corner-end-start-shape: var(
        --m3e-list-item-video-shape-family-end-start,
        var(--m3e-list-item-video-shape-family, ${DesignToken.shape.family.endStart})
      );
      corner-end-end-shape: var(
        --m3e-list-item-video-shape-family-end-end,
        var(--m3e-list-item-video-shape-family, ${DesignToken.shape.family.endEnd})
      );
    }
    ::slotted(video[slot="leading"]) {
      margin-inline-start: calc(0px - var(--_list-item-leading-video-outset, 0px));
    }
    ::slotted(video[slot="trailing"]) {
      margin-inline-end: calc(0px - var(--_list-item-trailing-video-outset, 0px));
    }
    ::slotted(img) {
      user-drag: none;
      user-select: none;
      pointer-events: none;
      width: var(--m3e-list-item-image-width, 56px);
      height: var(--m3e-list-item-image-height, 56px);
    }
    ::slotted(img[slot="leading"]),
    ::slotted(img[slot="trailing"]) {
      border-radius: var(--m3e-list-item-image-shape, ${DesignToken.shape.corner.none});
      corner-start-start-shape: var(
        --m3e-list-item-image-shape-family-start-start,
        var(--m3e-list-item-image-shape-family, ${DesignToken.shape.family.startStart})
      );
      corner-start-end-shape: var(
        --m3e-list-item-image-shape-family-start-end,
        var(--m3e-list-item-image-shape-family, ${DesignToken.shape.family.startEnd})
      );
      corner-end-start-shape: var(
        --m3e-list-item-image-shape-family-end-start,
        var(--m3e-list-item-image-shape-family, ${DesignToken.shape.family.endStart})
      );
      corner-end-end-shape: var(
        --m3e-list-item-image-shape-family-end-end,
        var(--m3e-list-item-image-shape-family, ${DesignToken.shape.family.endEnd})
      );
    }
    ::slotted(m3e-icon[slot="leading"]),
    ::slotted(m3e-icon[slot="leading-icon"]),
    ::slotted(m3e-icon[slot="trailing"]),
    ::slotted(m3e-icon[slot="trailing-icon"]) {
      --m3e-icon-size: var(--m3e-list-item-icon-size, 24px);
    }
    :host(:not(:disabled)) ::slotted(m3e-icon[slot="leading"]),
    :host(:not(:disabled)) ::slotted(m3e-icon[slot="leading-icon"]) {
      color: var(--m3e-list-item-leading-color, ${DesignToken.color.onSurfaceVariant});
    }
    :host(:not(:disabled)) .content {
      color: var(--m3e-list-item-label-text-color, ${DesignToken.color.onSurface});
    }
    :host(:not(:disabled)) ::slotted([slot="overline"]) {
      color: var(--m3e-list-item-overline-color, ${DesignToken.color.onSurfaceVariant});
    }
    :host(:not(:disabled)) ::slotted([slot="supporting-text"]) {
      color: var(--m3e-list-item-supporting-text-color, ${DesignToken.color.onSurfaceVariant});
    }
    :host(:not(:disabled)) ::slotted([slot="trailing"]),
    :host(:not(:disabled)) ::slotted([slot="trailing-supporting-text"]),
    :host(:not(:disabled)) ::slotted([slot="trailing-icon"]) {
      color: var(--m3e-list-item-trailing-color, ${DesignToken.color.onSurfaceVariant});
    }
    :host(:not(:disabled)) .base {
      background-color: var(--_list-item-container-color, var(--m3e-list-item-container-color, transparent));
    }
    :host(:disabled) .base {
      background-color: var(--m3e-list-item-disabled-container-color, transparent);
    }
    :host(:disabled) ::slotted(video),
    :host(:disabled) ::slotted(img),
    :host(:disabled) ::slotted(m3e-avatar) {
      opacity: var(--m3e-list-item-disabled-media-opacity, 38%);
    }
    :host(:disabled) .content {
      color: color-mix(
        in srgb,
        var(--m3e-list-item-disabled-label-text-color, ${DesignToken.color.onSurface})
          var(--m3e-list-item-disabled-label-text-opacity, 38%),
        transparent
      );
    }
    :host(:disabled) ::slotted([slot="overline"]) {
      color: color-mix(
        in srgb,
        var(--m3e-list-item-disabled-overline-color, ${DesignToken.color.onSurface})
          var(--m3e-list-item-disabled-overline-opacity, 38%),
        transparent
      );
    }
    :host(:disabled) ::slotted([slot="supporting-text"]) {
      color: color-mix(
        in srgb,
        var(--m3e-list-item-disabled-supporting-text-color, ${DesignToken.color.onSurface})
          var(--m3e-list-item-disabled-supporting-text-opacity, 38%),
        transparent
      );
    }
    :host(:disabled) ::slotted([slot="leading"]),
    :host(:disabled) ::slotted([slot="leading-icon"]) {
      color: color-mix(
        in srgb,
        var(--m3e-list-item-disabled-leading-color, ${DesignToken.color.onSurface})
          var(--m3e-list-item-disabled-leading-opacity, 38%),
        transparent
      );
    }
    :host(:disabled) ::slotted([slot="trailing"]),
    :host(:disabled) ::slotted([slot="trailing-supporting-text"]),
    :host(:disabled) ::slotted([slot="trailing-icon"]) {
      color: color-mix(
        in srgb,
        var(--m3e-list-item-disabled-trailing-color, ${DesignToken.color.onSurface})
          var(--m3e-list-item-disabled-trailing-opacity, 38%),
        transparent
      );
    }
    :host(:not(:disabled)) .state-layer {
      --m3e-state-layer-hover-color: var(--m3e-list-item-hover-state-layer-color, ${DesignToken.color.onSurface});
      --m3e-state-layer-hover-opacity: var(
        --m3e-list-item-hover-state-layer-opacity,
        ${DesignToken.state.hoverStateLayerOpacity}
      );
      --m3e-state-layer-focus-color: var(--m3e-list-item-focus-state-layer-color, ${DesignToken.color.onSurface});
      --m3e-state-layer-focus-opacity: var(
        --m3e-list-item-focus-state-layer-opacity,
        ${DesignToken.state.focusStateLayerOpacity}
      );
    }
    :host(:not(:disabled)) .ripple {
      --m3e-ripple-color: var(--m3e-list-item-pressed-state-layer-color, ${DesignToken.color.onSurface});
      --m3e-ripple-opacity: var(
        --m3e-list-item-pressed-state-layer-opacity,
        ${DesignToken.state.pressedStateLayerOpacity}
      );
    }
    @media (forced-colors: active) {
      .base {
        transition: none;
      }
      :host(:disabled) ::slotted([slot="leading"]),
      :host(:disabled) ::slotted([slot="leading-icon"]),
      :host(:disabled) .content,
      :host(:disabled) ::slotted([slot="overline"]),
      :host(:disabled) ::slotted([slot="supporting-text"]),
      :host(:disabled) ::slotted([slot="trailing"]),
      :host(:disabled) ::slotted([slot="trailing-supporting-text"]),
      :host(:disabled) ::slotted([slot="trailing-icon"]) {
        color: GrayText;
      }
    }
    @media (prefers-reduced-motion) {
      .base {
        transition: none;
      }
    }
  `;

  /** @private */
  #resizeController = new ResizeController(this, { target: null, callback: () => this.#updateMultiline() });

  /** @private */ #lines: ListItemLines = "auto";
  /** @private */ #measuredLines?: number;
  /** @private */ #lineFrame?: number;
  /** @private */ #leadingContentType: ListItemContentType;
  /** @private */ #trailingContentType: ListItemContentType;

  /**
   * The number of lines to use for layout, or `auto` to detect the count from rendered text.
   * Explicit values set a minimum height and do not limit the content.
   * @default "auto"
   */
  @property({ reflect: true, useDefault: true })
  get lines(): ListItemLines {
    return this.#lines;
  }
  set lines(value: ListItemLines) {
    const lines = isListItemLines(value) ? value : "auto";
    if (this.#lines === lines) return;

    this.#lines = lines;
    this.#measuredLines = undefined;
    if (this.#lineFrame !== undefined) {
      cancelAnimationFrame(this.#lineFrame);
      this.#lineFrame = undefined;
    }

    const content = this.shadowRoot?.querySelector<HTMLElement>(".content");
    if (content) this.#resizeController.unobserve(content);
    if (lines === "auto") {
      this.#setLineStates();
      if (content && this.isConnected) {
        this.#resizeController.observe(content);
      }
    } else {
      // Explicit styles need no layout reads and are available before the next rendered frame.
      this.#setLineStates(Number(lines));
    }
  }

  /** The type of leading content. */
  get leadingContentType(): ListItemContentType {
    return this.#leadingContentType;
  }

  /** The type of trailing content. */
  get trailingContentType(): ListItemContentType {
    return this.#trailingContentType;
  }

  /** @inheritdoc */
  override reconnectedCallback(): void {
    super.reconnectedCallback();
    this.#initialize();
  }

  /** @inheritdoc */
  protected override firstUpdated(_changedProperties: PropertyValues): void {
    super.firstUpdated(_changedProperties);
    this.#initialize();
  }

  /** @private */
  #initialize(): void {
    const content = this.shadowRoot?.querySelector<HTMLElement>(".content");
    if (content && this.lines === "auto") {
      this.#resizeController.observe(content);
    }
  }

  /** @inheritdoc */
  protected override render(): unknown {
    return html`<div class="base">${this._renderBase()}</div>`;
  }

  /** @internal */
  protected _renderBase(): unknown {
    return html`<slot name="leading" @slotchange=${this._handleLeadingSlotChange}>
        <slot name="leading-icon" @slotchange=${this._handleLeadingSlotChange}></slot>
      </slot>
      <div class="content">
        <slot name="overline"></slot>
        <slot></slot>
        <slot name="supporting-text"></slot>
      </div>
      <slot name="trailing" @slotchange=${this._handleTrailingSlotChange}>
        <slot name="trailing-supporting-text" @slotchange=${this._handleTrailingSlotChange}></slot>
        <slot name="trailing-icon" @slotchange=${this._handleTrailingSlotChange}></slot>
      </slot>`;
  }

  /** @private */
  #updateMultiline(): void {
    if (this.lines !== "auto") return;
    const content = this.shadowRoot?.querySelector<HTMLElement>(".content");
    if (!content) return;
    // Text fragments exclude the height of inline controls from the line count.
    const lines = this.#countTextLines(content);
    if (this.#measuredLines === lines) return;

    this.#measuredLines = lines;
    if (this.#lineFrame !== undefined) cancelAnimationFrame(this.#lineFrame);

    // Defer state writes to rAF to avoid synchronous layout flush (forced reflow)
    this.#lineFrame = requestAnimationFrame(() => {
      this.#lineFrame = undefined;
      if (this.lines === "auto") {
        this.#setLineStates(lines);
      }
    });
  }

  /** @private */
  #setLineStates(lines?: number): void {
    setCustomState(this, "--one-line", lines !== undefined && lines <= 1);
    setCustomState(this, "--two-line", lines === 2);
    setCustomState(this, "--three-line", lines !== undefined && lines > 2);
  }

  /** @private */
  #countTextLines(content: HTMLElement): number {
    const range = document.createRange();
    let count = 0;

    for (const slot of content.querySelectorAll<HTMLSlotElement>(":scope > slot")) {
      const lines: Array<{ top: number; bottom: number }> = [];
      const visit = (node: Node): void => {
        if (node.nodeType === Node.TEXT_NODE) {
          if (!node.textContent?.trim()) return;
          range.selectNodeContents(node);
        } else if (node instanceof HTMLBRElement) {
          range.selectNode(node);
        } else {
          node.childNodes.forEach(visit);
          return;
        }

        // Fragments on the same line can have different bounds, and adjacent lines can overlap.
        const nodeLines = new Map<(typeof lines)[number], number>();
        for (const rect of range.getClientRects()) {
          if (!rect.height || (!rect.width && !(node instanceof HTMLBRElement))) continue;
          const line = lines.find((x) => {
            const nodeTop = nodeLines.get(x);
            return (
              rect.top < x.bottom && rect.bottom > x.top && (nodeTop === undefined || Math.abs(rect.top - nodeTop) < 1)
            );
          });
          if (line) {
            line.top = Math.max(line.top, rect.top);
            line.bottom = Math.min(line.bottom, rect.bottom);
            nodeLines.set(line, rect.top);
          } else {
            const newLine = { top: rect.top, bottom: rect.bottom };
            lines.push(newLine);
            nodeLines.set(newLine, rect.top);
          }
        }
      };

      slot.assignedNodes({ flatten: true }).forEach(visit);
      count += lines.length;
    }

    return count;
  }

  /** @internal */
  protected _handleLeadingSlotChange(e: Event): void {
    const contentType = this.#leadingContentType;
    this.#leadingContentType = this.#getSlotContentType(e.target as HTMLSlotElement);
    setCustomState(this, "--has-leading", this.#leadingContentType !== undefined);
    if (contentType !== this.#leadingContentType) {
      this.closest<M3eListElement>("m3e-list,m3e-action-list,m3e-selection-list")?.notifyLeadingContentTypeChange(
        contentType,
        this.#leadingContentType,
      );
    }
  }

  /** @internal */
  protected _handleTrailingSlotChange(e: Event): void {
    const contentType = this.#trailingContentType;
    this.#trailingContentType = this.#getSlotContentType(e.target as HTMLSlotElement);
    setCustomState(this, "--has-trailing", this.#trailingContentType !== undefined);
    if (contentType !== this.#trailingContentType) {
      this.closest<M3eListElement>("m3e-list,m3e-action-list,m3e-selection-list")?.notifyTrailingContentTypeChange(
        contentType,
        this.#trailingContentType,
      );
    }
  }

  /** @private */
  #getSlotContentType(slot: HTMLSlotElement): ListItemContentType {
    const elements = slot.assignedElements({ flatten: true });
    if (elements.some((x) => x.tagName === "VIDEO")) return "video";
    if (elements.some((x) => x.tagName === "IMG")) return "image";
    if (elements.some((x) => x.tagName === "M3E-AVATAR")) return "avatar";
    if (elements.some((x) => x.tagName === "M3E-ICON")) return "icon";
    return elements.length > 0 ? "text" : undefined;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "m3e-list-item": M3eListItemElement;
  }
}
