import { css, CSSResultGroup, unsafeCSS } from "lit";

import { DesignToken } from "@m3e/web/core";

/**
 * Baseline styles for `M3eIconButtonElement`.
 * @internal
 */
export const IconButtonStyle: CSSResultGroup = css`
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
  .layout,
  .base {
    box-sizing: border-box;
    vertical-align: middle;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .layout {
    width: var(--_icon-button-size, 100%);
    min-width: var(--_icon-button-min-size);
    min-height: var(--_icon-button-min-size);
    height: var(--_icon-button-size, 100%);
  }
  .base {
    position: relative;
    width: var(--_icon-button-size, 100%);
    corner-start-start-shape: var(
      --m3e-icon-button-shape-family-start-start,
      var(--m3e-icon-button-shape-family, ${DesignToken.shape.family.startStart})
    );
    corner-start-end-shape: var(
      --m3e-icon-button-shape-family-start-end,
      var(--m3e-icon-button-shape-family, ${DesignToken.shape.family.startEnd})
    );
    corner-end-start-shape: var(
      --m3e-icon-button-shape-family-end-start,
      var(--m3e-icon-button-shape-family, ${DesignToken.shape.family.endStart})
    );
    corner-end-end-shape: var(
      --m3e-icon-button-shape-family-end-end,
      var(--m3e-icon-button-shape-family, ${DesignToken.shape.family.endEnd})
    );
    transition: ${unsafeCSS(
      `background-color ${DesignToken.motion.duration.short4} ${DesignToken.motion.easing.standard}`,
    )};
  }
  .touch {
    position: absolute;
    aspect-ratio: 1 / 1;
    height: 48px;
    left: auto;
    right: auto;
  }
  :host(:is(:state(--pressed), :--pressed)) .base,
  :host(:is(:state(--resting), :--resting)) .base {
    transition: ${unsafeCSS(`background-color ${DesignToken.motion.duration.short4} ${DesignToken.motion.easing.standard},
          border-radius ${DesignToken.motion.spring.fastEffects}`)};
  }
  .wrapper {
    width: 100%;
    overflow: hidden;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: var(
      --_swipe-reveal-sizing-transition,
      ${unsafeCSS(`padding-inline ${DesignToken.motion.spring.fastEffects}`)}
    );
  }
  .icon {
    transition: ${unsafeCSS(`color ${DesignToken.motion.duration.short4} ${DesignToken.motion.easing.standard}`)};

    --m3e-icon-size: 1em;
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
  ::slotted(*) {
    font-size: inherit !important;
    flex: none;
    transform: var(--_icon-button-icon-transform);
    transform-origin: center center;
    transition: ${unsafeCSS(
      `transform var(--_icon-button-icon-transform-transition, ${DesignToken.motion.spring.fastEffects})`,
    )};
  }
  ::slotted(svg) {
    width: 1em;
    height: 1em;
  }
  :host([toggle]:not([selected])) .base.with-selected-icon slot[name="selected"],
  :host([toggle][selected]) .base.with-selected-icon slot:not([name]) {
    display: none;
  }
  :host(:not([loading])) slot[name="loading-indicator"],
  :host([loading]) .base:not(.with-loading-indicator) slot[name="loading-indicator"],
  :host([loading]) .base.with-loading-indicator slot:not([name]),
  :host([loading]) .base.with-loading-indicator slot[name="selected"] {
    display: none;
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
  :host(:is(:state(--squished), :--squished)) {
    --_adjacent-shrink: calc(var(--_button-width) * (1 - var(--_squish-progress, 1)));
    width: calc(var(--_button-width) - var(--_adjacent-shrink));
    flex-shrink: 0;
  }
  @media (forced-colors: active) {
    .base,
    .icon {
      transition: none;
    }
    :host(:is(:state(--pressed), :--pressed)) .base,
    :host(:is(:state(--resting), :--resting)) .base {
      transition: border-radius ${DesignToken.motion.spring.fastEffects};
    }
    :host(:not(:disabled):not(:is([disabled-interactive], [loading])):not([toggle])) .base {
      background-color: ButtonFace !important;
      outline-color: ButtonText !important;
    }
    :host(:not(:disabled):not(:is([disabled-interactive], [loading])):not([toggle])) .icon {
      color: ButtonText !important;
    }
    :host(:not(:disabled):not(:is([disabled-interactive], [loading]))[toggle]:not([selected])) .base {
      background-color: ButtonFace !important;
      outline-color: ButtonText !important;
    }
    :host(:not(:disabled):not(:is([disabled-interactive], [loading]))[toggle]:not([selected])) .icon,
    :host(:hover:not(:disabled):not(:is([disabled-interactive], [loading]))[toggle]:not([selected])) .icon,
    :host(:not(:disabled):not(:is([disabled-interactive], [loading]))[toggle]:not([selected]):focus) .icon {
      color: ButtonText !important;
    }
    :host(:not(:disabled):not(:is([disabled-interactive], [loading]))[toggle][selected]) .base {
      background-color: ButtonText !important;
      outline: none !important;
    }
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
    :host(:disabled) .icon,
    :host(:is([disabled-interactive], [loading])) .icon {
      color: GrayText !important;
    }
    .base {
      outline-style: solid;
    }
    :host(:is(:state(--extra-small), :--extra-small)) .base {
      outline-offset: calc(0px - var(--m3e-icon-button-extra-small-outline-thickness, 1px));
      outline-width: var(--m3e-icon-button-extra-small-outline-thickness, 1px);
    }
    :host(:is(:state(--small), :--small)) .base {
      outline-offset: calc(0px - var(--m3e-icon-button-small-outline-thickness, 1px));
      outline-width: var(--m3e-icon-button-small-outline-thickness, 1px);
    }
    :host(:is(:state(--medium), :--medium)) .base {
      outline-offset: calc(0px - var(--m3e-icon-button-medium-outline-thickness, 1px));
      outline-width: var(--m3e-icon-button-medium-outline-thickness, 1px);
    }
    :host(:is(:state(--large), :--large)) .base {
      outline-offset: calc(0px - var(--m3e-icon-button-large-outline-thickness, 2px));
      outline-width: var(--m3e-icon-button-large-outline-thickness, 2px);
    }
    :host(:is(:state(--extra-large), :--extra-large)) .base {
      outline-offset: calc(0px - var(--m3e-icon-button-extra-large-outline-thickness, 3px));
      outline-width: var(--m3e-icon-button-extra-large-outline-thickness, 3px);
    }
  }
  @media (prefers-reduced-motion) {
    :host(:is(:state(--grouped), :--grouped):not(:is(:state(--connected), :--connected))),
    :host(:is(:state(--grouped), :--grouped):not(:is(:state(--connected), :--connected))) .wrapper,
    :host(:is(:state(--pressed), :--pressed)) .base,
    :host(:is(:state(--resting), :--resting)) .base,
    .base,
    .wrapper,
    .icon {
      transition: none;
    }
  }
`;
