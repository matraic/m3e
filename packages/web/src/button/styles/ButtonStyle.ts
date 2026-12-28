import { css, CSSResultGroup, unsafeCSS } from "lit";

import { DesignToken } from "@m3e/web/core";

/**
 * Baseline styles for `M3eButtonElement`.
 * @internal
 */
export const ButtonStyle: CSSResultGroup = css`
  :host {
    display: inline-block;
    outline: none;
    -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
    -webkit-user-select: none;
    user-select: none;
  }
  :host(:not([href])) {
    -webkit-touch-callout: none;
  }
  :host([hidden]) {
    display: none;
  }
  .base {
    box-sizing: border-box;
    vertical-align: middle;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    position: relative;
    width: 100%;
    corner-start-start-shape: var(
      --m3e-button-shape-family-start-start,
      var(--m3e-button-shape-family, ${DesignToken.shape.family.startStart})
    );
    corner-start-end-shape: var(
      --m3e-button-shape-family-start-end,
      var(--m3e-button-shape-family, ${DesignToken.shape.family.startEnd})
    );
    corner-end-start-shape: var(
      --m3e-button-shape-family-end-start,
      var(--m3e-button-shape-family, ${DesignToken.shape.family.endStart})
    );
    corner-end-end-shape: var(
      --m3e-button-shape-family-end-end,
      var(--m3e-button-shape-family, ${DesignToken.shape.family.endEnd})
    );
    transition: ${unsafeCSS(
      `background-color ${DesignToken.motion.duration.short4} ${DesignToken.motion.easing.standard}`,
    )};
  }
  .touch {
    position: absolute;
    height: 48px;
    width: max(48px, 100%);
    margin: auto;
  }
  :host(:is(:state(--pressed), :--pressed)) .base,
  :host(:is(:state(--resting), :--resting)) .base {
    transition: ${unsafeCSS(`background-color ${DesignToken.motion.duration.short4} ${DesignToken.motion.easing.standard},
          border-radius ${DesignToken.motion.spring.fastEffects}`)};
  }
  .wrapper {
    box-sizing: border-box;
    position: relative;
    width: 100%;
    overflow: hidden;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .label {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    text-box: trim-both text;
    transition: ${unsafeCSS(`color ${DesignToken.motion.duration.short4} ${DesignToken.motion.easing.standard}`)};
  }
  .icon {
    transition: ${unsafeCSS(`color ${DesignToken.motion.duration.short4} ${DesignToken.motion.easing.standard}`)};

    --_button-indicator-size: 1em;
    --_button-indicator-thickness: 0.1em;
    --_button-indicator-wavelength: 0.3125em;
    --_button-contained-indicator-size: 0.791667em;
  }
  :host(:not(:disabled):not(:is([disabled-interactive], [loading]))) {
    cursor: pointer;
  }
  :host(:is([disabled-interactive], [loading])) {
    cursor: not-allowed;
  }
  ::slotted([slot="icon"]),
  ::slotted([slot="loading-indicator"]),
  ::slotted([slot="selected-icon"]),
  ::slotted([slot="trailing-icon"]) {
    font-size: inherit !important;
    flex: none;
  }
  ::slotted(svg[slot="icon"]),
  ::slotted(svg[slot="loading-indicator"]),
  ::slotted(svg[slot="selected-icon"]),
  ::slotted(svg[slot="trailing-icon"]) {
    width: 1em;
    height: 1em;
  }
  :host([toggle]:not([selected])) .base.with-selected-icon slot[name="selected-icon"],
  :host([toggle][selected]) .base.with-selected-icon slot[name="icon"] {
    display: none;
  }
  .loading-indicator {
    display: none;
  }
  :host([loading]) .base.with-loading-indicator .loading-indicator {
    display: inline-flex;
  }
  :host([loading]) .base.with-loading-indicator[data-loading-position="leading"] slot[name="icon"],
  :host([loading]) .base.with-loading-indicator[data-loading-position="leading"] slot[name="selected-icon"],
  :host([loading]) .base.with-loading-indicator[data-loading-position="trailing"] slot[name="trailing-icon"] {
    display: none;
  }
  :host([loading]) .base[data-loading-position="trailing"] .loading-indicator {
    order: 1;
  }
  :host([loading]) .base.with-loading-indicator[data-loading-position="center"] .loading-indicator {
    display: flex;
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
  }
  :host([loading]) .base.with-loading-indicator[data-loading-position="center"] .label {
    opacity: 0;
  }
  .centered-loading-label {
    position: absolute;
  }
  a {
    all: unset;
    display: block;
    position: absolute;
    top: 0px;
    left: 0px;
    right: 0px;
    bottom: 0px;
    z-index: 1;
  }
  :host(:is(:state(--grouped), :--grouped):is(:state(--connected), :--connected)) {
    flex: 1 1 auto;
  }
  :host(:is(:state(--grouped), :--grouped):not(:is(:state(--connected), :--connected))) {
    transition: var(--_swipe-reveal-sizing-transition, ${unsafeCSS(`width ${DesignToken.motion.spring.fastSpatial}`)});
  }
  :host(:is(:state(--grouped), :--grouped):not(:is(:state(--connected), :--connected))) .wrapper {
    transition: var(
      --_swipe-reveal-sizing-transition,
      ${unsafeCSS(
        `padding-inline-start ${DesignToken.motion.spring.fastSpatial}, padding-inline-end ${DesignToken.motion.spring.fastSpatial}`,
      )}
    );
  }
  :host(:is(:state(--grouped), :--grouped):not(:is(:state(--connected), :--connected))) {
    flex-shrink: 0;
    flex-grow: 0;
  }
  :host(
    :is(:state(--grouped), :--grouped):not(:is(:state(--connected), :--connected)):not(
        :is(
          :state(--pressed),
          :--pressed,
          :state(--group-pressed),
          :--group-pressed,
          :state(--adjacent-pressed),
          :--adjacent-pressed
        )
      )
  ) {
    width: var(--_button-width);
  }
  :host(
    :is(:state(--grouped), :--grouped):not(:is(:state(--connected), :--connected)):not(
        :is(:state(--pressed), :--pressed, :state(--group-pressed), :--group-pressed)
      ):is(:state(--adjacent-pressed), :--adjacent-pressed)
  ) {
    width: calc(var(--_button-width) - var(--_adjacent-shrink, 0px));
  }
  :host(
    :is(:state(--grouped), :--grouped):not(:is(:state(--connected), :--connected)):is(
        :state(--group-pressed),
        :--group-pressed
      )
  ) {
    width: calc(var(--_button-width) + var(--_pressed-growth, 0px));
  }
  :host(
      :is(:state(--grouped), :--grouped):not(:is(:state(--connected), :--connected)):is(
          :state(--pressed),
          :--pressed,
          :state(--group-pressed),
          :--group-pressed,
          :state(--adjacent-pressed),
          :--adjacent-pressed,
          :state(--no-resize),
          :--no-resize
        )
    )
    .label {
    text-overflow: clip;
  }
  :host(:is(:state(--squished), :--squished)) {
    --_adjacent-shrink: calc(var(--_button-width) * (1 - var(--_squish-progress, 1)));
    width: calc(var(--_button-width) - var(--_adjacent-shrink));
    flex-shrink: 0;
  }
  :host(:is(:state(--squished), :--squished)) .label {
    text-overflow: clip;
  }
  @media (forced-colors: active) {
    .base,
    .label,
    .icon {
      transition: none;
    }
    :host(:is(:state(--pressed), :--pressed)) .base,
    :host(:is(:state(--resting), :--resting)) .base {
      transition: ${unsafeCSS(`border-radius ${DesignToken.motion.spring.fastEffects}`)};
    }
    :host(:not(:disabled):not(:is([disabled-interactive], [loading])):not([toggle])) .base {
      background-color: ButtonFace !important;
      outline-color: ButtonText !important;
    }
    :host(:not(:disabled):not(:is([disabled-interactive], [loading])):not([toggle])) .label,
    :host(:not(:disabled):not(:is([disabled-interactive], [loading])):not([toggle])) .icon {
      color: ButtonText !important;
    }
    :host(:not(:disabled):not(:is([disabled-interactive], [loading]))[toggle]:not([selected])) .base {
      background-color: ButtonFace !important;
      outline-color: ButtonText !important;
    }
    :host(:not(:disabled):not(:is([disabled-interactive], [loading]))[toggle]:not([selected])) .label,
    :host(:hover:not(:disabled):not(:is([disabled-interactive], [loading]))[toggle]:not([selected])) .label,
    :host(:not(:disabled):not(:is([disabled-interactive], [loading]))[toggle]:not([selected]):focus) .label,
    :host(:not(:disabled):not(:is([disabled-interactive], [loading]))[toggle]:not([selected])) .icon,
    :host(:hover:not(:disabled):not(:is([disabled-interactive], [loading]))[toggle]:not([selected])) .icon,
    :host(:not(:disabled):not(:is([disabled-interactive], [loading]))[toggle]:not([selected]):focus) .icon {
      color: ButtonText !important;
    }
    :host(:not(:disabled):not(:is([disabled-interactive], [loading]))[toggle][selected]) .base {
      background-color: ButtonText !important;
      outline: none !important;
    }
    :host(:not(:disabled):not(:is([disabled-interactive], [loading]))[toggle][selected]) .label,
    :host(:hover:not(:disabled):not(:is([disabled-interactive], [loading]))[toggle][selected]) .label,
    :host(:not(:disabled):not(:is([disabled-interactive], [loading]))[toggle][selected]:focus) .label,
    :host(:not(:disabled):not(:is([disabled-interactive], [loading]))[toggle][selected]) .icon,
    :host(:hover:not(:disabled):not(:is([disabled-interactive], [loading]))[toggle][selected]) .icon,
    :host(:not(:disabled):not(:is([disabled-interactive], [loading]))[toggle][selected]:focus) .icon {
      forced-color-adjust: none;
      color: ButtonFace !important;
      background-color: ButtonText !important;
    }
    :host(:disabled) .base,
    :host(:is([disabled-interactive], [loading])) .base {
      outline-color: GrayText !important;
      background-color: unset !important;
    }
    :host(:disabled) .label,
    :host(:is([disabled-interactive], [loading])) .label,
    :host(:disabled) .icon,
    :host(:is([disabled-interactive], [loading])) .icon {
      color: GrayText !important;
    }
    .base {
      outline-style: solid;
    }
    :host(:is(:state(--extra-small), :--extra-small)) .base {
      outline-offset: calc(0px - var(--m3e-button-extra-small-outline-thickness, 1px));
      outline-width: var(--m3e-button-extra-small-outline-thickness, 1px);
    }
    :host(:is(:state(--small), :--small)) .base {
      outline-offset: calc(0px - var(--m3e-button-small-outline-thickness, 1px));
      outline-width: var(--m3e-button-small-outline-thickness, 1px);
    }
    :host(:is(:state(--medium), :--medium)) .base {
      outline-offset: calc(0px - var(--m3e-button-medium-outline-thickness, 1px));
      outline-width: var(--m3e-button-medium-outline-thickness, 1px);
    }
    :host(:is(:state(--large), :--large)) .base {
      outline-offset: calc(0px - var(--m3e-button-large-outline-thickness, 2px));
      outline-width: var(--m3e-button-large-outline-thickness, 2px);
    }
    :host(:is(:state(--extra-large), :--extra-large)) .base {
      outline-offset: calc(0px - var(--m3e-button-extra-large-outline-thickness, 3px));
      outline-width: var(--m3e-button-extra-large-outline-thickness, 3px);
    }
  }
  @media (prefers-reduced-motion) {
    :host(:is(:state(--grouped), :--grouped):not(:is(:state(--connected), :--connected))),
    :host(:is(:state(--grouped), :--grouped):not(:is(:state(--connected), :--connected))) .wrapper,
    :host(:is(:state(--pressed), :--pressed)) .base,
    :host(:is(:state(--resting), :--resting)) .base,
    .base,
    .label,
    .icon {
      transition: none;
    }
  }
`;
