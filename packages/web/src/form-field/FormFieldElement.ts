/**
 * Adapted from Angular Material Form Field
 * Source: https://github.com/angular/components/blob/main/src/material/form-field/form-field.ts
 *
 * @license MIT
 * Copyright (c) 2025 Google LLC
 * See LICENSE file in the project root for full license text.
 */

import { css, CSSResultGroup, html, LitElement, nothing, PropertyValues, unsafeCSS } from "lit";
import { query, state } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";

import {
  AttachInternals,
  customElement,
  deleteCustomState,
  DesignToken,
  FocusController,
  getTextContent,
  hasAssignedNodes,
  hasCustomState,
  HoverController,
  interceptProperty,
  isReadOnlyMixin,
  MutationController,
  PressedController,
  ReconnectedCallback,
  registerStyleSheet,
  ResizeController,
  setCustomEnumState,
  setCustomState,
  SlotContentController,
  validationMessageChanged,
  validationMessageLanguage,
  waitForUpdate,
  waitForUpgrade,
} from "@m3e/web/core";

import { M3eAriaDescriber, M3eInteractivityChecker } from "@m3e/web/core/a11y";
import { DirectionalityController } from "@m3e/web/core/bidi";
import { getNativeValidationMessageLanguage } from "@m3e/web/core/i18n";
import type { M3eAutofillElement } from "@m3e/web/autofill";
import type { M3eSecretElement } from "@m3e/web/secret";

import "@m3e/web/autofill";

import { findFormFieldControl, FormFieldControl } from "./FormFieldControl";
import { isFormFieldAppearance } from "./FormFieldAppearance";
import { FormFieldConfiguration } from "./FormFieldConfiguration";
import { FormFieldExpressiveStyle } from "./FormFieldExpressiveStyle";
import { FormFieldControlStyle, FormFieldLightDomStyle } from "./FormFieldLightDomStyle";
import { isFormFieldVariant } from "./FormFieldVariant";
import { isHideSubscriptType } from "./HideSubscriptType";
import { isFloatLabelType } from "./FloatLabelType";

/**
 * A container for form controls that applies Material Design styling and behavior.
 *
 * @description
 * The `m3e-form-field` component is a semantic, expressive container for form controls that anchors
 * label behavior, subscript messaging, and variant-specific layout. Designed according to Material Design 3
 * guidelines, it supports two visual variants—`outlined` and `filled`—each with dynamic elevation,
 * shape transitions, and adaptive color theming. The component responds to control state changes
 * (focus, hover, press, disabled, invalid) with smooth motion and semantic clarity, ensuring
 * visual hierarchy and emotional resonance.

 * The component is accessible by default, with ARIA annotations, contrast-safe color tokens,
 * and dynamic descriptions for hint and error messaging. It supports prefix and suffix content,
 * floating labels, and adaptive subscript visibility. When hosting a control with validation,
 * error messages are surfaced with `aria-invalid` and described for assistive technology.

 * Native form controls may not expose full state or messaging on their own. `m3e-form-field` bridges
 * these gaps by coordinating label floating, container styling, and subscript feedback.
 *
 * @example
 * Set `variant` to `outlined` (the default) or `filled`.
 *
 * ```html
 * <m3e-form-field variant="outlined">
 *   <label slot="label" for="fld">Outlined</label>
 *   <input id="fld" />
 * </m3e-form-field>
 * <!-- Additional variants omitted for brevity -->
 * ```
 *
 * @example
 * Use `appearance="baseline"` for the baseline text field treatment.
 *
 * ```html
 * <m3e-form-field appearance="baseline" variant="outlined">
 *   <label slot="label" for="fld">Name</label>
 *   <input id="fld" />
 * </m3e-form-field>
 * ```
 *
 * @example
 * Use `float-label="always"` to keep the label floated above the control.
 *
 * ```html
 * <m3e-form-field float-label="always">
 *   <label slot="label" for="fld">Always float label</label>
 *   <input id="fld" />
 * </m3e-form-field>
 * ```
 *
 * @example
 * Use `hide-label` to visually hide a label while keeping it accessible.
 *
 * ```html
 * <m3e-form-field hide-label>
 *   <label slot="label" for="search">Search</label>
 *   <input id="search" placeholder="Search" />
 * </m3e-form-field>
 * ```
 *
 * @example
 * Place hint text in the `hint` slot. Use `hide-subscript="never"` to keep the subscript visible.
 *
 * ```html
 * <m3e-form-field hide-subscript="never">
 *   <label slot="label" for="fld">Field w/ hint</label>
 *   <input id="fld" />
 *   <span slot="hint">Hint text</span>
 * </m3e-form-field>
 * ```
 *
 * @example
 * A required control displays its validation message after interaction or form submission, replacing the hint.
 * Subsequent value changes update the feedback and a form reset hides automatic feedback but preserves manual errors.
 *
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="fld5">Required field</label>
 *   <input id="fld5" required />
 *   <span slot="hint">Hint text</span>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Use the `error` slot to provide a custom error message for an invalid control.
 *
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="fld">Required field</label>
 *   <input id="fld" required />
 *   <span slot="hint">Hint text</span>
 *   <span slot="error">Custom error message</span>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Set `error` to manually apply the error slot text as the control's custom validity. Removing it clears the error state.
 * Read-only controls show the error, but remain excluded from native constraint validation.
 *
 * ```html
 * <m3e-form-field error>
 *   <label slot="label" for="fld">Manually validated field</label>
 *   <input id="fld" />
 *   <span slot="hint">Hint text</span>
 *   <span slot="error">Custom error message</span>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Use `hide-required-marker` to hide the required marker without removing the control's required constraint.
 *
 * ```html
 * <m3e-form-field hide-required-marker>
 *   <label slot="label" for="fld">Required field</label>
 *   <input id="fld" required />
 * </m3e-form-field>
 * ```
 *
 * @example
 * Use `prefix-text` and `suffix-text` for text such as currency symbols, and `prefix` and `suffix` for elements such as the clear button. Wire the clear button to reset the input.
 *
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="fld">Amount</label>
 *   <span slot="prefix-text">$</span>
 *   <input id="fld" type="number" placeholder="0" />
 *   <span slot="suffix-text">.00</span>
 *   <m3e-icon-button slot="suffix">
 *     <m3e-icon name="clear"></m3e-icon>
 *   </m3e-icon-button>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Set `--md-sys-density-scale` to adjust the field's density. Negative scales down to -3 are supported; additional classes are omitted.
 *
 * ```html
 * <m3e-form-field variant="outlined" class="density-3">
 *   <label slot="label" for="fld">Density -3</label>
 *   <input id="fld" />
 * </m3e-form-field>
 * <!-- Additional fields and variants omitted for brevity -->
 * ```
 *
 * ```css
 * .density-3 {
 *   --md-sys-density-scale: -3;
 * }
 * ```
 *
 * @tag m3e-form-field
 *
 * @slot - Renders the control of the field.
 * @slot label - Renders the label of the field.
 * @slot prefix - Renders content before the fields's control.
 * @slot prefix-text - Renders text before the fields's control.
 * @slot suffix - Renders content after the fields's control.
 * @slot suffix-text - Renders text after the fields's control.
 * @slot hint - Renders hint text in the fields's subscript, when the control is valid.
 * @slot error - Renders error text in the fields's subscript, when the control is invalid.
 *
 * @attr float-label - Specifies whether the label should float always or only when necessary.
 * @attr hide-label - Whether the label is visually hidden while remaining accessible.
 * @attr hide-required-marker - Whether the required marker should be hidden.
 * @attr hide-subscript - Whether subscript content is hidden.
 * @attr variant - The appearance variant of the field.
 * @attr appearance - The visual treatment of the field.
 * @attr error - Manually forces the field into an error state using the error slot text.
 *
 * @cssprop --m3e-form-field-font-size - Font size for the form field container text.
 * @cssprop --m3e-form-field-font-weight - Font weight for the form field container text.
 * @cssprop --m3e-form-field-line-height - Line height for the form field container text.
 * @cssprop --m3e-form-field-tracking - Letter spacing for the form field container text.
 * @cssprop --m3e-form-field-label-font-size - Font size for the floating label.
 * @cssprop --m3e-form-field-label-font-weight - Font weight for the floating label.
 * @cssprop --m3e-form-field-label-line-height - Line height for the floating label.
 * @cssprop --m3e-form-field-label-tracking - Letter spacing for the floating label.
 * @cssprop --m3e-form-field-subscript-font-size - Font size for hint and error text.
 * @cssprop --m3e-form-field-subscript-font-weight - Font weight for hint and error text.
 * @cssprop --m3e-form-field-subscript-line-height - Line height for hint and error text.
 * @cssprop --m3e-form-field-subscript-tracking - Letter spacing for hint and error text.
 * @cssprop --m3e-form-field-color - Text color for the form field container.
 * @cssprop --m3e-form-field-subscript-color - Color for hint and error text.
 * @cssprop --m3e-form-field-invalid-color - Color used when the control is invalid.
 * @cssprop --m3e-form-field-invalid-container-color - Filled expressive container color when invalid.
 * @cssprop --m3e-form-field-invalid-state-layer-color - Expressive state layer color when invalid.
 * @cssprop --m3e-form-field-focus-state-layer-color - Expressive state layer color when focused.
 * @cssprop --m3e-form-field-focus-state-layer-opacity - Expressive state layer opacity when focused.
 * @cssprop --m3e-form-field-focused-outline-color - Outline color when focused.
 * @cssprop --m3e-form-field-focused-color - Label color when focused.
 * @cssprop --m3e-form-field-outline-color - Outline color in outlined variant.
 * @cssprop --m3e-form-field-container-color - Background color in filled variant.
 * @cssprop --m3e-form-field-hover-container-color - Hover state layer color.
 * @cssprop --m3e-form-field-width - Width of the form field container.
 * @cssprop --m3e-form-field-icon-size - Size of prefix and suffix icons.
 * @cssprop --m3e-form-field-prefix-text-trailing-space - Space between prefix text and the control.
 * @cssprop --m3e-form-field-suffix-text-leading-space - Space between the control and suffix text.
 * @cssprop --m3e-outlined-form-field-container-shape - Corner radius for outlined container.
 * @cssprop --m3e-form-field-container-shape - Corner radius for filled container.
 * @cssprop --m3e-form-field-hover-container-opacity - Hover state layer opacity.
 * @cssprop --m3e-form-field-disabled-color - Color for disabled text.
 * @cssprop --m3e-form-field-disabled-opacity - Opacity for disabled text.
 * @cssprop --m3e-form-field-disabled-container-color - Background color for the disabled container.
 * @cssprop --m3e-form-field-disabled-container-opacity - Opacity for disabled container background.
 */
@customElement("m3e-form-field")
export class M3eFormFieldElement extends FormFieldConfiguration(ReconnectedCallback(AttachInternals(LitElement))) {
  /** @private */ readonly #directionality = new DirectionalityController(this);
  static {
    registerStyleSheet(FormFieldLightDomStyle);
  }

  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
    ${FormFieldControlStyle}
    :host {
      display: inline-flex;
      flex-direction: column;
      vertical-align: middle;
      font-size: var(--m3e-form-field-font-size, ${DesignToken.typescale.standard.body.large.fontSize});
      font-weight: var(--m3e-form-field-font-weight, ${DesignToken.typescale.standard.body.large.fontWeight});
      line-height: var(--m3e-form-field-line-height, ${DesignToken.typescale.standard.body.large.lineHeight});
      letter-spacing: var(--m3e-form-field-tracking, ${DesignToken.typescale.standard.body.large.tracking});
      width: var(--m3e-form-field-width, 270px);
      color: var(--_form-field-color);
    }
    :host([hidden]) {
      display: none;
    }
    ::slotted(input)::placeholder,
    ::slotted(textarea)::placeholder {
      user-select: none;
      color: currentColor;
      transition: opacity ${DesignToken.motion.duration.extraLong1};
    }
    :host(
        :is(:state(--float-label-auto), :--float-label-auto):not(:is(:state(--float-label), :--float-label)):is(
            :state(--with-label),
            :--with-label
          )
      )
      ::slotted(input)::placeholder,
    :host(
        :is(:state(--float-label-auto), :--float-label-auto):not(:is(:state(--float-label), :--float-label)):is(
            :state(--with-label),
            :--with-label
          )
      )
      ::slotted(textarea)::placeholder {
      opacity: 0;
      transition: opacity 0s;
    }
    @media (prefers-reduced-motion) {
      ::slotted(input)::placeholder,
      ::slotted(textarea)::placeholder {
        transition: none !important;
      }
    }
    :host(:not(:is(:state(--disabled), :--disabled))) .base {
      cursor: var(--_form-field-cursor);
    }
    .base {
      display: flex;
      align-items: center;
      position: relative;
      min-height: calc(56px + ${DesignToken.density.calc(-3)});
      --_form-field-label-font-size: var(
        --m3e-form-field-label-font-size,
        ${DesignToken.typescale.standard.body.small.fontSize}
      );
      --_form-field-label-line-height: var(
        --m3e-form-field-label-line-height,
        ${DesignToken.typescale.standard.body.small.lineHeight}
      );
    }
    .content {
      display: flex;
      align-items: center;
      position: relative;
      flex: 1 1 auto;
      min-width: 0;
      min-height: var(--m3e-form-field-icon-size, 24px);
    }
    :host(:is(:state(--with-chip-set), :--with-chip-set)) .base {
      --_form-field-control-line-height: var(
        --m3e-form-field-line-height,
        ${DesignToken.typescale.standard.body.large.lineHeight}
      );
      --_form-field-chip-input-flex-basis: 0px;
      --_form-field-chip-input-min-width: min(2em, 100%);
    }
    :host(:is(:state(--outlined), :--outlined):is(:state(--with-textarea), :--with-textarea)) .content {
      /* Keep first-line actions inset even when the textarea line height is reduced. */
      --_form-field-textarea-block-space: max(
        calc(16px + ${DesignToken.density.calcHalf(-3)}),
        calc(28px + ${DesignToken.density.calcHalf(-3)} - 0.5lh)
      );
    }
    .prefix,
    .suffix {
      display: flex;
      align-items: center;
      position: relative;
      user-select: none;
      flex: none;
      font-size: var(--m3e-form-field-icon-size, 24px);
    }
    .prefix-text,
    .suffix-text {
      opacity: 1;
      transition: opacity ${DesignToken.motion.duration.extraLong1};
      user-select: none;
      flex: none;
    }
    :host(:is(:state(--with-prefix-text), :--with-prefix-text)) .prefix-text {
      margin-inline-end: var(--m3e-form-field-prefix-text-trailing-space, 0);
    }
    :host(:is(:state(--with-suffix-text), :--with-suffix-text)) .suffix-text {
      margin-inline-start: var(--m3e-form-field-suffix-text-leading-space, 0);
    }
    :host(:is(:state(--with-textarea), :--with-textarea)) :is(.prefix, .suffix) {
      align-self: flex-start;
      top: var(--_textarea-base-line-center);
      transform: translateY(-50%);
    }
    :host(:is(:state(--with-textarea), :--with-textarea)) :is(.prefix-text, .suffix-text) {
      position: relative;
      align-self: flex-start;
      top: var(--_textarea-content-line-center);
      transform: translateY(-50%);
    }
    :host(:is(:state(--with-chip-set), :--with-chip-set)) :is(.prefix, .suffix) {
      align-self: flex-start;
      top: var(--_chip-set-base-row-center, 50%);
      transform: translateY(-50%);
    }
    :host(:is(:state(--with-chip-set), :--with-chip-set)) :is(.prefix-text, .suffix-text) {
      position: relative;
      align-self: flex-start;
      top: var(--_chip-set-content-row-center, 50%);
      transform: translateY(-50%);
    }
    .input {
      display: inline-flex;
      flex-wrap: wrap;
      flex: 1 1 auto;
      min-width: 0;
    }
    .label {
      display: flex;
      position: absolute;
      pointer-events: none;
      user-select: none;
      top: 0;
      left: 0;
      right: 0;
      font-size: var(--m3e-form-field-label-font-size, ${DesignToken.typescale.standard.body.small.fontSize});
      font-weight: var(--m3e-form-field-label-font-weight, ${DesignToken.typescale.standard.body.small.fontWeight});
      line-height: var(--m3e-form-field-label-line-height, ${DesignToken.typescale.standard.body.small.lineHeight});
      letter-spacing: var(--m3e-form-field-label-tracking, ${DesignToken.typescale.standard.body.small.tracking});
      color: var(--_form-field-label-color, inherit);
      transition: ${unsafeCSS(
        `top ${DesignToken.motion.duration.short4}, 
        margin-top ${DesignToken.motion.duration.short4},
        font-size ${DesignToken.motion.duration.short4}, 
        line-height ${DesignToken.motion.duration.short4}`,
      )};
    }
    :host([hide-label]) .label {
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    :host(:is(:state(--with-select), :--with-select)) .label {
      margin-inline-end: 24px;
    }
    ::slotted([slot="label"]) {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .subscript {
      display: inline-flex;
      width: 100%;
      margin-top: 4px;
      font-size: var(--m3e-form-field-subscript-font-size, ${DesignToken.typescale.standard.body.small.fontSize});
      font-weight: var(--m3e-form-field-subscript-font-weight, ${DesignToken.typescale.standard.body.small.fontWeight});
      line-height: var(--m3e-form-field-subscript-line-height, ${DesignToken.typescale.standard.body.small.lineHeight});
      letter-spacing: var(--m3e-form-field-subscript-tracking, ${DesignToken.typescale.standard.body.small.tracking});
      min-height: var(--m3e-form-field-subscript-line-height, ${DesignToken.typescale.standard.body.small.lineHeight});
      color: var(--m3e-form-field-subscript-color, ${DesignToken.color.onSurfaceVariant});
    }
    .error,
    .hint {
      flex: 1 1 auto;
    }
    :host(:is(:state(--hide-subscript-always), :--hide-subscript-always)) .subscript {
      display: none;
    }
    :host(:is(:state(--hide-subscript-auto), :--hide-subscript-auto):not(:is(:state(--invalid), :--invalid)))
      .subscript {
      opacity: 0;
      margin-top: 4px;
      transform: translateY(-4px);
      transition: ${unsafeCSS(
        `opacity ${DesignToken.motion.duration.short4}, 
        transform ${DesignToken.motion.duration.short4}`,
      )};
    }
    :host(
        :is(:state(--hide-subscript-auto), :--hide-subscript-auto):not(:is(:state(--invalid), :--invalid)):focus-within
      )
      .subscript,
    :host(
        :is(:state(--hide-subscript-auto), :--hide-subscript-auto):not(:is(:state(--invalid), :--invalid)):is(
            :state(--pressed),
            :--pressed
          )
      )
      .subscript {
      opacity: 1;
      transform: translateY(0);
    }
    :host(:is(:state(--invalid), :--invalid)) .hint {
      display: none;
    }
    :host(:not(:is(:state(--invalid), :--invalid))) .error {
      display: none;
    }
    ::slotted(textarea) {
      scrollbar-width: ${DesignToken.scrollbar.thinWidth};
      scrollbar-color: ${DesignToken.scrollbar.color};
    }
    ::slotted(m3e-select),
    ::slotted(m3e-input-chip-set),
    ::slotted(m3e-date-input) {
      flex: 1 1 auto;
      min-width: 0;
    }
    :host(:is(:state(--outlined), :--outlined)) ::slotted(m3e-input-chip-set) {
      margin-block: calc(calc(56px + ${DesignToken.density.calc(-3)}) / 4);
    }
    :host(:is(:state(--baseline), :--baseline):is(:state(--outlined), :--outlined)) ::slotted(m3e-input-chip-set) {
      margin-block: min(
        calc((56px + ${DesignToken.density.calc(-3)}) / 4),
        calc(16px + ${DesignToken.density.calcHalf(-3)})
      );
    }
    :host(:is(:state(--float-label-auto), :--float-label-auto):not(:is(:state(--float-label), :--float-label))) .label {
      font-size: inherit;
    }

    :host(
        :is(:state(--float-label-auto), :--float-label-auto):not(:is(:state(--float-label), :--float-label)):is(
            :state(--with-label),
            :--with-label
          )
      )
      .prefix-text,
    :host(
        :is(:state(--float-label-auto), :--float-label-auto):not(:is(:state(--float-label), :--float-label)):is(
            :state(--with-label),
            :--with-label
          )
      )
      .suffix-text {
      opacity: 0;
      transition: opacity 0s;
    }
    .prefix {
      margin-inline-start: 16px;
    }
    :host(:is(:state(--with-prefix), :--with-prefix)) .prefix {
      margin-inline-end: 16px;
      margin-inline-start: 12px;
    }
    .suffix {
      margin-inline-end: 16px;
    }
    :host(:is(:state(--with-suffix), :--with-suffix)) .suffix {
      margin-inline-start: 4px;
      margin-inline-end: 8px;
    }
    :host(:is(:state(--with-textarea), :--with-textarea):is(:state(--with-suffix), :--with-suffix)) .suffix {
      /* Leave room for a resize handle alongside suffix touch targets. */
      margin-inline-end: max(16px, calc(16px - ${DesignToken.density.calcHalf(-3)}));
    }
    :host(:is(:state(--with-suffix), :--with-suffix):is(:state(--with-select), :--with-select)) .suffix {
      margin-inline-start: unset;
    }
    :host(:is(:state(--outlined), :--outlined)) .label {
      margin-top: calc(0px - var(--_form-field-label-line-height) / 2);
    }
    :host(:is(:state(--outlined), :--outlined)) .outline {
      position: absolute;
      display: flex;
      pointer-events: none;
      left: 0;
      top: 0;
      bottom: 0;
      right: 0;
    }
    :host(:is(:state(--outlined), :--outlined)) .pseudo-label {
      visibility: hidden;
      margin-inline-end: 8px;
      font-size: var(--_form-field-label-font-size);
      line-height: var(--_form-field-label-line-height);
      letter-spacing: var(--_form-field-label-tracking);
      max-width: 100%;
      transition-property: max-width, margin-inline-end;
      transition-duration: 1ms;
    }
    :host(
        :is(:state(--required), :--required):not([hide-required-marker]):not(:is(:state(--with-label), :--with-label))
      )
      .pseudo-label,
    :host(
        :is(:state(--required), :--required):not([hide-required-marker]):not(:is(:state(--with-label), :--with-label))
      )
      .required-marker {
      display: none;
    }
    :host(:is(:state(--outlined), :--outlined):is(:state(--required), :--required):not([hide-required-marker]))
      .pseudo-label {
      margin-inline-end: 4px;
    }
    :host(
        :is(:state(--outlined), :--outlined):is(:state(--float-label-auto), :--float-label-auto):not(
            :is(:state(--float-label), :--float-label)
          )
      )
      .pseudo-label {
      max-width: 0;
      margin-inline-end: 0px;
      transition-delay: ${DesignToken.motion.duration.short2};
    }
    :host(:is(:state(--outlined), :--outlined)) .outline-start,
    :host(:is(:state(--outlined), :--outlined)) .outline-notch,
    :host(:is(:state(--outlined), :--outlined)) .outline-end {
      box-sizing: border-box;
      border-width: var(--_form-field-outline-size, 1px);
      border-color: var(--_form-field-outline-color);
      transition: border-color ${DesignToken.motion.duration.short4};
    }
    :host(:is(:state(--outlined), :--outlined):not(:is(:state(--with-label), :--with-label))) .outline-notch {
      display: none;
    }
    :host(:is(:state(--outlined), :--outlined)) .outline-start {
      min-width: 12px;
      border-top-style: solid;
      border-inline-start-style: solid;
      border-bottom-style: solid;
      border-start-start-radius: var(--m3e-outlined-form-field-container-shape, ${DesignToken.shape.corner.extraSmall});
      border-end-start-radius: var(--m3e-outlined-form-field-container-shape, ${DesignToken.shape.corner.extraSmall});
    }
    :host(:is(:state(--outlined), :--outlined)) .outline-notch {
      border-bottom-style: solid;
    }
    :host(:is(:state(--outlined), :--outlined)) .outline-end {
      flex-grow: 1;
      min-width: 16px;
      border-top-style: solid;
      border-inline-end-style: solid;
      border-bottom-style: solid;
      border-start-end-radius: var(--m3e-outlined-form-field-container-shape, ${DesignToken.shape.corner.extraSmall});
      border-end-end-radius: var(--m3e-outlined-form-field-container-shape, ${DesignToken.shape.corner.extraSmall});
    }
    :host(:is(:state(--outlined), :--outlined):is(:state(--with-prefix), :--with-prefix)) .outline-start {
      min-width: calc(20px + var(--_prefix-width, 0px) + 4px);
    }
    :host(:is(:state(--outlined), :--outlined):not(:is(:state(--disabled), :--disabled))) .base:hover .outline,
    :host(:is(:state(--outlined), :--outlined):not(:is(:state(--disabled), :--disabled)):focus-within) .outline,
    :host(
        :is(:state(--outlined), :--outlined):not(:is(:state(--disabled), :--disabled)):is(:state(--pressed), :--pressed)
      )
      .outline {
      --_form-field-outline-size: 2px;
    }
    :host(:is(:state(--outlined), :--outlined)) .subscript {
      margin-inline: 16px;
      width: calc(100% - 32px);
    }
    :host(:is(:state(--outlined), :--outlined)) .content {
      min-height: calc(56px + ${DesignToken.density.calc(-3)});
      --_form-field-label-font-size: var(
        --m3e-form-field-label-font-size,
        ${DesignToken.typescale.standard.body.small.fontSize}
      );
    }

    :host(
        :is(:state(--baseline), :--baseline):is(:state(--outlined), :--outlined):not(
            :is(:state(--with-textarea), :--with-textarea, :state(--with-chip-set), :--with-chip-set)
          )
      )
      .content {
      box-sizing: border-box;
      padding-block: calc(16px + ${DesignToken.density.calcHalf(-3)});
    }
    :host(
        :is(:state(--baseline), :--baseline):is(:state(--outlined), :--outlined):is(
            :state(--with-chip-set),
            :--with-chip-set
          )
      )
      .content {
      min-height: max(
        calc(56px + ${DesignToken.density.calc(-3)}),
        calc(32px + ${DesignToken.density.calc(-3)} + var(--_form-field-control-line-height))
      );
    }
    :host(
        :is(:state(--outlined), :--outlined):is(:state(--float-label-auto), :--float-label-auto):not(
            :is(:state(--float-label), :--float-label)
          )
      )
      .label {
      margin-top: unset;
      line-height: calc(56px + ${DesignToken.density.calc(-3)});
      --_form-field-label-font-size: var(
        --m3e-form-field-label-font-size,
        ${DesignToken.typescale.standard.body.small.fontSize}
      );
    }
    :host(
        :is(:state(--baseline), :--baseline):is(:state(--outlined), :--outlined):is(
            :state(--float-label-auto),
            :--float-label-auto
          ):not(:is(:state(--float-label), :--float-label)):not(
            :is(:state(--with-textarea), :--with-textarea, :state(--with-chip-set), :--with-chip-set)
          )
      )
      .label {
      margin-top: max(
        0px,
        calc((var(--m3e-form-field-line-height, ${DesignToken.typescale.standard.body.large.lineHeight}) - 24px) / 2)
      );
    }
    :host(:is(:state(--filled), :--filled)) .base,
    :host(:is(:state(--expressive), :--expressive):is(:state(--outlined), :--outlined)) .base {
      --_select-arrow-margin-top: calc(
        0px - calc(16px / max(calc(0 - calc(var(--md-sys-density-scale, 0) + var(--md-sys-density-scale, 0))), 1))
      );
    }
    :host(:is(:state(--filled), :--filled)) .base::before {
      content: "";
      box-sizing: border-box;
      position: absolute;
      pointer-events: none;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      border-bottom-style: solid;
      border-width: 1px;
      border-radius: var(--m3e-form-field-container-shape, ${DesignToken.shape.corner.extraSmallTop});
      border-color: var(--_form-field-outline-color);
      background-color: var(--_form-field-container-color);
    }
    :host(:is(:state(--filled), :--filled):not(:is(:state(--disabled), :--disabled))) .base:hover::before,
    :host(:is(:state(--filled), :--filled):not(:is(:state(--disabled), :--disabled)):focus-within) .base::before,
    :host(:is(:state(--filled), :--filled):not(:is(:state(--disabled), :--disabled)):is(:state(--pressed), :--pressed))
      .base::before {
      border-width: 3px;
    }
    :host(:is(:state(--filled), :--filled)) .base::after {
      content: "";
      box-sizing: border-box;
      position: absolute;
      pointer-events: none;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: var(--_form-field-hover-container-color);
      transition: background-color ${DesignToken.motion.duration.short4};
    }
    :host(:is(:state(--filled), :--filled)) .subscript {
      margin-inline: 16px;
      width: calc(100% - 32px);
    }
    :host(:is(:state(--filled), :--filled)) .content {
      padding-top: calc(24px + ${DesignToken.density.calc(-3)});
      margin-bottom: var(--_form-field-textarea-content-margin-bottom, 8px);
    }
    :host(:is(:state(--filled), :--filled)) .label {
      top: max(0px, calc(8px + ${DesignToken.density.calc(-3)}));
    }
    :host(
        :is(:state(--filled), :--filled):is(:state(--float-label-auto), :--float-label-auto):not(
            :is(:state(--float-label), :--float-label)
          )
      )
      .label {
      top: 0px;
      line-height: calc(56px + ${DesignToken.density.calc(-3)} - 1px);
      --_form-field-label-font-size: var(
        --m3e-form-field-label-font-size,
        ${DesignToken.typescale.standard.body.small.fontSize}
      );
    }
    :host(:not(:is(:state(--disabled), :--disabled)):not(:focus-within):not(:is(:state(--pressed), :--pressed)))
      .base:hover {
      --_form-field-hover-container-color: color-mix(
        in srgb,
        var(--m3e-form-field-hover-container-color, ${DesignToken.color.onSurface})
          var(--m3e-form-field-hover-container-opacity, 8%),
        transparent
      );
    }
    :host(:not(:is(:state(--disabled), :--disabled)):not(:is(:state(--invalid), :--invalid))) {
      color: var(--m3e-form-field-color, ${DesignToken.color.onSurface});
    }
    :host(
        :is(:state(--outlined), :--outlined):not(:is(:state(--disabled), :--disabled)):not(
            :is(:state(--invalid), :--invalid)
          )
      )
      .base {
      --_form-field-outline-color: var(--m3e-form-field-outline-color, ${DesignToken.color.outline});
    }
    :host(
        :is(:state(--filled), :--filled):not(:is(:state(--disabled), :--disabled)):not(
            :is(:state(--invalid), :--invalid)
          )
      )
      .base {
      --_form-field-outline-color: var(--m3e-form-field-outline-color, ${DesignToken.color.onSurfaceVariant});
    }
    :host(
        :is(:state(--outlined), :--outlined):not(:is(:state(--disabled), :--disabled)):not(
            :is(:state(--invalid), :--invalid)
          ):focus-within
      )
      .base,
    :host(
        :is(:state(--outlined), :--outlined):not(:is(:state(--disabled), :--disabled)):not(
            :is(:state(--invalid), :--invalid)
          ):is(:state(--pressed), :--pressed)
      )
      .base,
    :host(
        :is(:state(--filled), :--filled):not(:is(:state(--disabled), :--disabled)):not(
            :is(:state(--invalid), :--invalid)
          ):focus-within
      )
      .base,
    :host(
        :is(:state(--filled), :--filled):not(:is(:state(--disabled), :--disabled)):not(
            :is(:state(--invalid), :--invalid)
          ):is(:state(--pressed), :--pressed)
      )
      .base {
      --_form-field-outline-color: var(--m3e-form-field-focused-outline-color, ${DesignToken.color.primary});
      --_form-field-label-color: var(--m3e-form-field-focused-color, ${DesignToken.color.primary});
    }
    :host(:not(:is(:state(--disabled), :--disabled))) .base {
      --_form-field-container-color: var(
        --m3e-form-field-container-color,
        ${DesignToken.color.surfaceContainerHighest}
      );
    }
    :host(:not(:is(:state(--disabled), :--disabled)):is(:state(--invalid), :--invalid)) .base {
      --_form-field-label-color: var(--m3e-form-field-invalid-color, ${DesignToken.color.error});
      --_form-field-outline-color: var(--m3e-form-field-invalid-color, ${DesignToken.color.error});
    }
    :host(:not(:is(:state(--disabled), :--disabled)):is(:state(--invalid), :--invalid)) .subscript {
      color: var(--m3e-form-field-invalid-color, ${DesignToken.color.error});
    }
    :host(:is(:state(--disabled), :--disabled)) {
      color: color-mix(
        in srgb,
        var(--m3e-form-field-disabled-color, ${DesignToken.color.onSurface}) var(--m3e-form-field-disabled-opacity, 38%),
        transparent
      );
    }
    :host(:is(:state(--disabled), :--disabled)) .subscript {
      color: inherit;
    }
    :host(:is(:state(--disabled), :--disabled)) .base {
      --_form-field-container-color: color-mix(
        in srgb,
        var(--m3e-form-field-disabled-container-color, ${DesignToken.color.onSurface})
          var(--m3e-form-field-disabled-container-opacity, 4%),
        transparent
      );
    }
    :host(:is(:state(--no-animate), :--no-animate)) *,
    :host(:is(:state(--no-animate), :--no-animate)) *::before,
    :host(:is(:state(--no-animate), :--no-animate)) *::after {
      transition: none !important;
    }
    @media (forced-colors: active) {
      :host(:is(:state(--filled), :--filled)) .base::after {
        transition: none;
      }
      :host {
        --_form-field-outline-color: CanvasText;
      }
      :host(:is(:state(--disabled), :--disabled)) {
        --_form-field-input-color: GrayText;
        --_form-field-color: GrayText;
        --_form-field-label-color: GrayText;
        --_form-field-outline-color: GrayText;
      }
    }
    @media (prefers-reduced-motion) {
      .base::before,
      .prefix-text,
      .suffix-text,
      .label,
      .subscript,
      .outline-start,
      .outline-notch,
      .outline-end,
      .pseudo-label {
        transition: none !important;
      }
    }
    ${FormFieldExpressiveStyle}
    :host(
        :is(:state(--with-chip-set), :--with-chip-set):is(:state(--float-label-auto), :--float-label-auto):not(
            :is(:state(--float-label), :--float-label)
          )
      )
      .label {
      margin-top: max(0px, calc((var(--_form-field-control-line-height) - 24px) / 2));
    }
  `;

  /** @private */ #ownsValidity = false;
  /** @private */ #control: FormFieldControl | null = null;
  /** @private */ #secret?: M3eSecretElement;
  /** @private */ #disconnectedControl: FormFieldControl | null = null;
  /** @private */ #controlRoot?: Document | ShadowRoot;
  /** @private */ #controlForm?: HTMLFormElement | null;
  /** @private */ #chipRow?: HTMLElement;
  /** @private */ #removeValueInterceptor?: () => void;
  /** @private */ #directionalityUnsubscribe?: () => void;
  /** @private */ #validationActivated = false;
  /** @private */ readonly #formResetHandler = () => this.resetControlState();
  /** @private */ readonly #controlInvalidHandler = () => this.#handleControlInvalid();
  /** @private */ readonly #validationMessageHandler = () => this.notifyControlStateChange();

  /** @private */
  readonly #controlMutationController = new MutationController(this, {
    target: null,
    config: { attributeFilter: ["disabled", "readonly", "required"] },
    callback: () => this.notifyControlStateChange(),
  });

  /** @private */
  readonly #secretMutationController = new MutationController(this, {
    target: null,
    config: {
      attributes: true,
      attributeFilter: ["revealed", "slot"],
      childList: true,
      characterData: true,
      subtree: true,
    },
    callback: () => this.notifyControlStateChange(),
  });

  /** @private */
  readonly #resizeController = new ResizeController(this, {
    target: null,
    callback: () => {
      this.#handlePrefixResize();
      this.#alignTextareaAdornments();
      this.#alignChipSetAdornments();
    },
  });

  /** @private */
  readonly #focusController = new FocusController(this, {
    target: null,
    filter: (e) => this.#ignoreEvent(e),
    callback: (focused) => {
      focused = focused && !(this.#control?.disabled ?? true);
      setCustomState(this, "--no-animate", false);
      this.#focused = focused;
      if (focused) {
        setCustomState(this, "--float-label", true);
      } else {
        this.#validationActivated = true;
        this._invalid = this.#isControlInvalid();
        this.notifyControlStateChange();
      }
    },
  });

  /** @private */ @query(".base") private readonly _base!: HTMLElement;
  /** @private */ @query(".content") private readonly _content!: HTMLElement;
  /** @private */ @query(".prefix") private readonly _prefix!: HTMLElement;
  /** @private */ @query(".suffix") private readonly _suffix!: HTMLElement;
  /** @private */ @query(".error") private readonly _error!: HTMLElement;
  /** @private */ @query(".hint") private readonly _hint!: HTMLElement;
  /** @private */ @query(".autofill") private readonly _autofill!: M3eAutofillElement;
  /** @private */
  readonly #pressedController = new PressedController(this, {
    target: null,
    filter: (e) => this.#ignoreEvent(e) || (!!this.#control && M3eInteractivityChecker.isInertOrHidden(this.#control)),
    callback: (pressed) => {
      setCustomState(this, "--pressed", pressed && !(this.#control?.disabled ?? true));
      if (!pressed && !this.#shouldFloatLabel) {
        deleteCustomState(this, "--float-label");
      }
    },
  });

  /** @private */ #focused = false;
  /** @private */ @state() private _required = false;
  /** @private */ @state() private _invalid = false;
  /** @private */ @state() private _validationMessage = "";
  /** @private */ @state() private _validationMessageLanguage?: string;
  /** @private */ #hintText = "";
  /** @private */ #errorText = "";
  /** @private */ #errorLanguage?: string;
  /** @private */ readonly #descriptions = new Map<string, { text: string; language?: string }>();

  constructor() {
    super();

    const config: MutationObserverInit = { childList: true, subtree: true, characterData: true };
    new SlotContentController(this, {
      slot: () => this.shadowRoot?.querySelector('slot[name="label"]'),
      config,
      callback: (slot) => this.#updateLabel(slot),
    });
    new SlotContentController(this, {
      slot: () => this.shadowRoot?.querySelector('slot[name="hint"]'),
      config,
      callback: () => this.#handleHintChange(),
    });
    new SlotContentController(this, {
      slot: () => this.shadowRoot?.querySelector('slot[name="error"]'),
      config: { ...config, attributes: true, attributeFilter: ["lang"] },
      callback: () => this.#handleErrorChange(),
    });

    for (const name of ["prefix-text", "suffix-text"]) {
      new SlotContentController(this, {
        slot: () => this.shadowRoot?.querySelector(`slot[name="${name}"]`),
        config,
        callback: (slot) => setCustomState(this, `--with-${name}`, !!slot && !!getTextContent(slot, true)),
      });
    }

    new HoverController(this, { callback: () => setCustomState(this, "--no-animate", false) });
  }

  /** @private */
  get #shouldFloatLabel(): boolean {
    return (
      this.#focused ||
      hasCustomState(this, "--pressed") ||
      (this.#control?.shouldLabelFloat !== undefined
        ? this.#control.shouldLabelFloat === true
        : (typeof this.#control?.value == "string" && this.#control.value.length > 0) ||
          (this.#control instanceof HTMLInputElement && this.#control.validity.badInput)) ||
      (this.#secret?.revealed === false &&
        [...this.#secret.children].some((element) => element.slot === "placeholder" && !!getTextContent(element, true)))
    );
  }

  /** A reference to the element used to anchor dropdown menus. */
  get menuAnchor() {
    return this._base;
  }

  /** A reference to the hosted form field control. */
  get control() {
    return this.#control;
  }

  /**
   * Notifies the form field that the state of the hosted `control` has changed.
   * @param {boolean} [checkValidity=false] Whether to check validity.
   */
  notifyControlStateChange(checkValidity: boolean = false): void {
    this.#alignChipSetAdornments();
    this._required = this.#control?.required === true;
    setCustomState(this, "--required", this._required);
    setCustomState(this, "--disabled", this.#control?.disabled === true);
    setCustomState(this, "--readonly", isReadOnlyMixin(this.#control) && this.#control.readOnly === true);
    if (this.floatLabel === "auto") {
      setCustomState(this, "--float-label", this.#shouldFloatLabel);
    }

    if (checkValidity) {
      this.#validationActivated = true;
      this._invalid = this.#isControlInvalid();
    }

    setCustomState(this, "--invalid", this._invalid);

    this._validationMessage = this.#control?.validationMessage ?? "";
    this._validationMessageLanguage =
      this.#control instanceof HTMLInputElement
        ? getNativeValidationMessageLanguage(this.#control)
        : this.#control?.[validationMessageLanguage];
    if (!this.isUpdatePending) {
      this.performUpdate();
    }
  }

  /** @internal */
  notifyControlValueChange(): void {
    const control = this.#control;
    if (control instanceof LitElement && control.isUpdatePending) {
      waitForUpdate(control).then(() => {
        if (this.#control === control) {
          this.notifyControlStateChange(this.#validationActivated);
        }
      });
      return;
    }

    this.notifyControlStateChange(this.#validationActivated);
  }

  /** @inheritdoc */
  override connectedCallback(): void {
    super.connectedCallback();

    this.#applyVariant();
    this.#applyAppearance();
    this.#applyFloatLabel();
    this.#applyHideSubscriptType();

    // Label animations are disabled on initial paint.
    setCustomState(this, "--no-animate", true);
  }

  /** @inheritdoc */
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#disconnectedControl = this.#control;
    this.#changeControl(null);
  }

  /** @inheritdoc */
  override reconnectedCallback(): void {
    super.reconnectedCallback();
    if (this.hasUpdated) {
      this.#initialize();
      this.#initializeControl();
    }
    this.#disconnectedControl = null;
  }

  /** @inheritdoc */
  protected override willUpdate(_changedProperties: PropertyValues<this>): void {
    super.willUpdate(_changedProperties);

    if (_changedProperties.has("variant")) {
      this.#applyVariant();
    }
    if (_changedProperties.has("appearance")) {
      this.#applyAppearance();
    }
    if (_changedProperties.has("floatLabel")) {
      this.#applyFloatLabel();
    }
    if (_changedProperties.has("hideSubscript")) {
      this.#applyHideSubscriptType();
    }
    if (_changedProperties.has("hideLabel")) {
      this.#updateLabel(this.shadowRoot?.querySelector('slot[name="label"]') ?? null);
    }
  }

  /** @internal */
  ensureRendered(): void {
    if (!this.hasUpdated) this.performUpdate();
    // Early focus and validation need the control before the initial slotchange.
    this.#initializeControl();
  }

  /** @internal */
  resetControlState(): void {
    this.#validationActivated = this.error;
    if (!this.error) this._invalid = false;
    setTimeout(() => this.notifyControlStateChange());
  }

  /** @inheritdoc */
  protected override firstUpdated(_changedProperties: PropertyValues): void {
    super.firstUpdated(_changedProperties);
    this.#initialize();
  }

  /** @inheritdoc */
  protected override updated(changedProperties: PropertyValues<this>): void {
    super.updated(changedProperties);

    if (changedProperties.has("variant") || changedProperties.has("appearance")) {
      this.#alignTextareaAdornments();
      this.#alignChipSetAdornments();
      this.#updateLabel(this.shadowRoot?.querySelector('slot[name="label"]') ?? null);
    }
  }

  /** @inheritdoc */
  protected override update(changedProperties: PropertyValues): void {
    if (changedProperties.has("error")) {
      this.#ownsValidity = true;
      this.#updateCustomValidity();
      this.#ownsValidity = this.error;
    }

    super.update(changedProperties);

    if (changedProperties.has("_invalid") && this.#control) {
      this.#control.ariaInvalid = this._invalid ? "true" : null;
      this.#syncDescriptions();
    }
  }

  /** @inheritdoc */
  protected override render(): unknown {
    return html`<div class="base" @click=${this.#handleContainerClick}>
        ${this.variant === "outlined"
          ? html`<div class="outline" aria-hidden="true">
              <div class="outline-start"></div>
              <div class="outline-notch">
                <div class="pseudo-label">
                  <span class="pseudo-label-text"></span> ${!this.hideRequiredMarker && this._required
                    ? html`&nbsp;*`
                    : nothing}
                </div>
              </div>
              <div class="outline-end"></div>
            </div>`
          : nothing}
        <div class="prefix">
          <slot name="prefix" @slotchange=${this.#handlePrefixSlotChange}></slot>
        </div>
        <div class="content">
          <span class="prefix-text"><slot name="prefix-text"></slot></span>
          <span class="input">
            <slot @slotchange=${this.#handleSlotChange} @change=${this.#handleControlChange}></slot>
          </span>
          <span class="suffix-text"><slot name="suffix-text"></slot></span>
          <span class="label">
            <slot name="label"></slot>
            ${!this.hideRequiredMarker && this._required
              ? html`<span class="required-marker" aria-hidden="true">&nbsp;*</span>`
              : nothing}
          </span>
        </div>
        <div class="suffix">
          <slot name="suffix" @slotchange=${this.#handleSuffixSlotChange}></slot>
        </div>
      </div>
      <span class="subscript" aria-hidden="true">
        <span class="error"
          ><slot name="error"
            ><span lang=${ifDefined(this._validationMessageLanguage)}>${this._validationMessage}</span></slot
          ></span
        >
        <span class="hint"><slot name="hint"></slot></span>
      </span>
      <m3e-autofill class="autofill" @autofill=${this.#handleAutofill}></m3e-autofill>`;
  }

  /** @private */
  #applyVariant(): void {
    if (!isFormFieldVariant(this.variant)) {
      this.variant = "outlined";
    }
    setCustomEnumState(this, this.variant, "filled", "outlined");
  }

  /** @private */
  #applyAppearance(): void {
    if (!isFormFieldAppearance(this.appearance)) {
      this.appearance = "expressive";
    }
    setCustomEnumState(this, this.appearance, "baseline", "expressive");
  }

  /** @private */
  #applyFloatLabel(): void {
    if (!isFloatLabelType(this.floatLabel)) {
      this.floatLabel = "auto";
    }
    setCustomState(this, "--float-label-auto", this.floatLabel === "auto");
    if (this.floatLabel === "auto") {
      setCustomState(this, "--float-label", this.#shouldFloatLabel);
    }
  }

  /** @private */
  #applyHideSubscriptType(): void {
    if (!isHideSubscriptType(this.hideSubscript)) {
      this.hideSubscript = "auto";
    }
    setCustomState(this, "--hide-subscript-always", this.hideSubscript === "always");
    setCustomState(this, "--hide-subscript-auto", this.hideSubscript === "auto");
    setCustomState(this, "--hide-subscript-never", this.hideSubscript === "never");
  }

  /** @private */
  #initialize(): void {
    this.#focusController.observe(this._base);
    this.#pressedController.observe(this._base);
  }

  /** @private */
  #initializeControl(): void {
    const controlSlot = this.shadowRoot?.querySelector<HTMLSlotElement>("slot:not([name])");
    if (controlSlot) this.#changeControl(findFormFieldControl(controlSlot));
  }

  /** @private */
  #updateLabel(slot: HTMLSlotElement | null): void {
    if (!slot) return;
    setCustomState(this, "--with-label", !this.hideLabel && slot.assignedElements({ flatten: true }).length > 0);
    // Slot callbacks run after rendering, so update the notch without scheduling another Lit update.
    const pseudoLabel = this.shadowRoot?.querySelector(".pseudo-label-text");
    if (pseudoLabel) {
      pseudoLabel.textContent = getTextContent(slot);
    }
  }

  /** @private */
  #handlePrefixSlotChange(e: Event): void {
    setCustomState(this, "--with-prefix", hasAssignedNodes(<HTMLSlotElement>e.target));
    this.#resizeController.observe(this._prefix);
  }

  /** @private */
  #handleSuffixSlotChange(e: Event): void {
    setCustomState(this, "--with-suffix", hasAssignedNodes(<HTMLSlotElement>e.target));
  }

  /** @private */
  #handlePrefixResize(): void {
    if (this.variant === "outlined") {
      this._base.style.setProperty("--_prefix-width", `${this._prefix.clientWidth}px`);
    }
  }

  /** @private */
  #alignTextareaAdornments(): void {
    if (!(this.#control instanceof HTMLTextAreaElement)) return;

    const style = getComputedStyle(this.#control);
    let lineHeight = parseFloat(style.lineHeight);
    if (Number.isNaN(lineHeight)) {
      const measure = document.createElement("span");
      measure.style.position = "absolute";
      measure.style.visibility = "hidden";
      measure.style.height = "1lh";
      measure.style.lineHeight = "normal";
      measure.style.fontFamily = style.fontFamily;
      measure.style.fontSize = style.fontSize;
      measure.style.fontStyle = style.fontStyle;
      measure.style.fontWeight = style.fontWeight;
      measure.style.fontStretch = style.fontStretch;
      this.renderRoot.appendChild(measure);
      try {
        lineHeight = parseFloat(getComputedStyle(measure).height);
      } finally {
        measure.remove();
      }
    }

    const baseRect = this._base.getBoundingClientRect();
    const baseStyle = getComputedStyle(this._base);
    const baseHeight = parseFloat(baseStyle.height);
    const baseWidth = parseFloat(baseStyle.width);

    if (!baseRect.height || !baseHeight || !baseRect.width || !baseWidth) {
      return;
    }

    const scale = baseRect.height / baseHeight;
    const center = parseFloat(style.borderTopWidth) + parseFloat(style.paddingTop) + lineHeight / 2;
    const controlRect = this.#control.getBoundingClientRect();
    const controlTop = controlRect.top;
    const trailingGap =
      style.direction === "rtl" ? controlRect.left - baseRect.left : baseRect.right - controlRect.right;
    const trailingSpace = Math.max(
      0,
      trailingGap / (baseRect.width / baseWidth) - Math.min(0, parseFloat(style.marginInlineEnd)),
    );

    this._base.style.setProperty("--_textarea-base-line-center", `${(controlTop - baseRect.top) / scale + center}px`);
    this._base.style.setProperty("--_form-field-textarea-trailing-space", `${trailingSpace}px`);
    this._content.style.setProperty(
      "--_textarea-content-line-center",
      `${(controlTop - this._content.getBoundingClientRect().top) / scale + center - parseFloat(getComputedStyle(this._content).paddingTop)}px`,
    );
  }

  /** @private */
  #alignChipSetAdornments(): void {
    if (this.#control?.tagName !== "M3E-INPUT-CHIP-SET") return;

    const control = this.#control;
    const row =
      [...control.querySelectorAll<HTMLElement>("m3e-input-chip")].find((chip) => chip.getClientRects().length > 0) ??
      control.shadowRoot?.querySelector<HTMLElement>(".overflow") ??
      control.querySelector<HTMLElement>('[slot="input"]');

    if (row !== this.#chipRow) {
      if (this.#chipRow) this.#resizeController.unobserve(this.#chipRow);
      this.#chipRow = row ?? undefined;
      if (this.#chipRow) this.#resizeController.observe(this.#chipRow);
    }

    if (!row) return;

    const baseRect = this._base.getBoundingClientRect();
    const baseHeight = parseFloat(getComputedStyle(this._base).height);
    const rowRect = row.getBoundingClientRect();
    if (!baseRect.height || !baseHeight || !rowRect.height) return;

    // Measure the first visible row rather than the set, whose height grows as chips wrap.
    const scale = baseRect.height / baseHeight;
    const rowCenter = rowRect.top + rowRect.height / 2;
    const contentRect = this._content.getBoundingClientRect();
    const contentPadding = parseFloat(getComputedStyle(this._content).paddingTop);

    this._base.style.setProperty("--_chip-set-base-row-center", `${(rowCenter - baseRect.top) / scale}px`);
    this._content.style.setProperty(
      "--_chip-set-content-row-center",
      `${(rowCenter - contentRect.top) / scale - contentPadding}px`,
    );
  }

  /** @private */
  #handleSlotChange(e: Event): void {
    this.#changeControl(findFormFieldControl(<HTMLSlotElement>e.target));
  }

  /** @private */
  #handleContainerClick(e: MouseEvent): void {
    if (this.#ignoreEvent(e, true)) return;

    if (
      this.#control &&
      !this.#focused &&
      !this.#control.disabled &&
      !M3eInteractivityChecker.isInertOrHidden(this.#control)
    ) {
      if (this.#control.onContainerClick) {
        this.#control.onContainerClick(e);
      } else {
        this.#control.focus();
      }
    }
  }

  /** @private */
  #handleControlInvalid(): void {
    this.#validationActivated = true;
    this._invalid = true;
    this.notifyControlStateChange();
  }

  /** @private */
  #isControlInvalid(): boolean {
    return !(this.#control?.checkValidity?.() ?? true) || (!!this.#control && this.error);
  }

  /** @private */
  #handleAutofill(e: Event): void {
    e.stopPropagation();
    this.notifyControlStateChange();
  }

  /** @private */
  #handleControlChange(): void {
    this.#validationActivated = true;
    this._invalid = this.#isControlInvalid();
    this.notifyControlStateChange();
  }

  /** @private */
  #ignoreEvent(e: Event, ignoreControl: boolean = false): boolean {
    if (e.composed) {
      const path = e.composedPath();
      return path.includes(this._suffix) || (ignoreControl && this.control !== null && path.includes(this.control));
    }
    return false;
  }

  /** @private */
  #changeControl(control: FormFieldControl | null): void {
    const ancestor = control?.closest("m3e-secret");
    const secret = ancestor && this.contains(ancestor) ? ancestor : undefined;
    if (this.#secret !== secret) {
      if (this.#secret) this.#secretMutationController.unobserve(this.#secret);
      this.#secret = secret;
      if (secret) {
        this.#secretMutationController.observe(secret);
        if (!customElements.get("m3e-secret")) {
          waitForUpgrade(secret).then(() => {
            if (this.#secret === secret) this.notifyControlStateChange();
          });
        }
      }
      if (this.#control === control && control) this.notifyControlStateChange();
    }
    if (this.#control === control) return;
    if (this.#control) {
      for (const description of this.#descriptions.values()) {
        M3eAriaDescriber.removeDescription(
          this.#control,
          description.text,
          "tooltip",
          this.#controlRoot,
          description.language,
        );
      }
      this.#descriptions.clear();

      this.#controlMutationController.unobserve(this.#control);
      if (this.#chipRow) this.#resizeController.unobserve(this.#chipRow);
      this.#chipRow = undefined;
      this.#directionalityUnsubscribe?.();
      this.#directionalityUnsubscribe = undefined;
      this.#resizeController.unobserve(this.#control);
      this.#resizeController.unobserve(this._base);
      this.#resizeController.unobserve(this._content);
      this._autofill.detach();
      this.#control.removeEventListener("invalid", this.#controlInvalidHandler);
      this.#control.removeEventListener(validationMessageChanged, this.#validationMessageHandler);
      this.#controlForm?.removeEventListener("reset", this.#formResetHandler);
      this.#removeValueInterceptor?.();
      this.#removeValueInterceptor = undefined;
    }
    this.#control = control;
    if (control && control !== this.#disconnectedControl) {
      this.#validationActivated = false;
      this._invalid = false;
    }
    const root = control?.getRootNode();
    this.#controlRoot = root instanceof Document || root instanceof ShadowRoot ? root : undefined;
    this.#controlForm = control?.form;

    if (["INPUT", "TEXTAREA", "M3E-DATE-INPUT"].includes(this.#control?.tagName ?? "")) {
      this._base.style.setProperty("--_form-field-cursor", "text");
    } else {
      this._base.style.removeProperty("--_form-field-cursor");
    }

    setCustomState(this, "--with-select", this.#control?.tagName === "M3E-SELECT");
    setCustomState(this, "--with-textarea", this.#control instanceof HTMLTextAreaElement);
    setCustomState(this, "--with-chip-set", this.#control?.tagName === "M3E-INPUT-CHIP-SET");

    if (this.#control instanceof HTMLTextAreaElement) {
      this.#directionalityUnsubscribe = this.#directionality.observe(() => this.#alignTextareaAdornments());
      this.#resizeController.observe(this.#control);
      this.#resizeController.observe(this._base);
      this.#resizeController.observe(this._content);
      this.#alignTextareaAdornments();
    } else {
      this._base.style.removeProperty("--_textarea-base-line-center");
      this._base.style.removeProperty("--_form-field-textarea-trailing-space");
      this._content.style.removeProperty("--_textarea-content-line-center");
    }

    if (this.#control?.tagName === "M3E-INPUT-CHIP-SET") {
      this.#resizeController.observe(this.#control);
      this.#resizeController.observe(this._base);
      this.#resizeController.observe(this._content);
      this.#alignChipSetAdornments();
    } else {
      this._base.style.removeProperty("--_chip-set-base-row-center");
      this._content.style.removeProperty("--_chip-set-content-row-center");
    }

    if (hasCustomState(this, "--with-select")) {
      this._base.style.setProperty("--_form-field-cursor", "pointer");
    }

    // Reset validity ownership when the control changes.
    this.#ownsValidity = this.error;

    if (this.#control) {
      if (this.#control instanceof HTMLInputElement || this.#control instanceof HTMLTextAreaElement) {
        this._autofill.attach(this.#control);
      }
      this.#controlMutationController.observe(this.#control);
      this.#control.addEventListener("invalid", this.#controlInvalidHandler);
      this.#control.addEventListener(validationMessageChanged, this.#validationMessageHandler);
      this.#controlForm?.addEventListener("reset", this.#formResetHandler);
      this.#control.ariaInvalid = this._invalid ? "true" : null;

      this.#syncDescriptions();

      const control = this.#control;
      const tagname = control.tagName.toLowerCase();
      if (tagname.startsWith("m3e-") && !customElements.get(tagname)) {
        waitForUpgrade(control).then(() => this.#bindValueInterceptor(control));
      } else {
        this.#bindValueInterceptor(control);
      }

      if (this.#ownsValidity) {
        this.#updateCustomValidity();
      } else {
        this.notifyControlStateChange();
      }
    }
  }

  /** @private */
  #bindValueInterceptor(control: FormFieldControl): void {
    if (this.#control !== control || this.#removeValueInterceptor) return;
    if (control instanceof LitElement && !control.hasUpdated) {
      waitForUpdate(control).then(() => {
        if (this.#control !== control || this.#removeValueInterceptor) return;
        this.#bindValueInterceptor(control);
        this.notifyControlValueChange();
      });
      return;
    }

    this.#removeValueInterceptor = interceptProperty(control, "value", {
      set: (value, setter) => {
        setter(value);
        this.notifyControlValueChange();
      },
    });
  }

  /** @private */
  #handleHintChange(): void {
    const hintText = getTextContent(this._hint, true);
    if (hintText === this.#hintText) return;

    this.#hintText = hintText;
    this.#syncDescriptions();
  }

  /** @private */
  #handleErrorChange(): void {
    const errorText = getTextContent(this._error, true);
    const slot = this.shadowRoot?.querySelector<HTMLSlotElement>('slot[name="error"]');
    const assigned = slot?.assignedNodes() ?? [];
    const language = assigned.length
      ? (slot?.assignedElements({ flatten: true })[0]?.getAttribute("lang") ?? undefined)
      : this._validationMessageLanguage;
    if (errorText === this.#errorText && language === this.#errorLanguage) return;

    this.#errorText = errorText;
    this.#errorLanguage = language;

    if (this.#ownsValidity) {
      this.#updateCustomValidity();
    }

    this.#syncDescriptions();
  }

  /** @private */
  #syncDescriptions(): void {
    if (!this.#control) return;
    const descriptions = new Map<string, { text: string; language?: string }>();
    if (this.#hintText) descriptions.set(JSON.stringify([this.#hintText, null]), { text: this.#hintText });
    if (this._invalid && this.#errorText) {
      descriptions.set(JSON.stringify([this.#errorText, this.#errorLanguage ?? null]), {
        text: this.#errorText,
        language: this.#errorLanguage,
      });
    }

    for (const [key, description] of this.#descriptions) {
      if (!descriptions.has(key)) {
        M3eAriaDescriber.removeDescription(
          this.#control,
          description.text,
          "tooltip",
          this.#controlRoot,
          description.language,
        );
        this.#descriptions.delete(key);
      }
    }
    for (const [key, description] of descriptions) {
      if (!this.#descriptions.has(key)) {
        M3eAriaDescriber.describe(this.#control, description.text, "tooltip", description.language);
        this.#descriptions.set(key, description);
      }
    }
  }

  /** @inheritdoc */
  #updateCustomValidity(): void {
    if (!this.#ownsValidity) return;
    if (this.error) {
      this.control?.setAttribute("aria-invalid", "true");
    } else {
      this.control?.removeAttribute("aria-invalid");
    }

    this.control?.setCustomValidity?.(this.error ? this.#errorText : "");
    this.#handleControlChange();
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "m3e-form-field": M3eFormFieldElement;
  }
}
