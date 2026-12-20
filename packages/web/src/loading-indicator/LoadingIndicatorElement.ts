import { LitElement, html, css, PropertyValues, unsafeCSS } from "lit";
import { property, query } from "lit/decorators.js";

import {
  AttachInternals,
  customElement,
  DesignToken,
  OffscreenController,
  ReconnectedCallback,
  Role,
  setCustomEnumState,
  springEasing,
} from "@m3e/web/core";

import { isLoadingIndicatorVariant, LoadingIndicatorVariant } from "./LoadingIndicatorVariant";
import { LoadingIndicatorToken } from "./LoadingIndicatorToken";
import { ShapePolygon } from "./ShapePolygon";

/**
 * The easing of each 650 ms morph step, as in Compose's `LoadingIndicator`: every `MorphIntervalMillis` (650 ms) a
 * morph starts on `spring(dampingRatio = 0.6f, stiffness = 200f, visibilityThreshold = 0.1f)`. The spring overshoots
 * by about 9.5% and Compose ends it at 297 ms, where shape and rotation jump to their targets and rest until the next
 * step.
 */
const MORPH_EASING = unsafeCSS(springEasing(0.6, 200, 650, 0.1));

/** The easing of each morph step under reduced motion, or without `linear()` support: same pace, no overshoot. */
const MORPH_EASING_NO_OVERSHOOT = unsafeCSS("cubic-bezier(0.34, 0.88, 0.34, 1)");

/**
 * Shows indeterminate progress for a short wait time.
 *
 * @description
 * The `m3e-loading-indicator` component uses animation to grab attention, mitigate perceived latency, and indicate
 * that an activity is in progress.
 *
 * When placed over other content, use the `variant` attribute to change the appearance from `uncontained` (the default),
 * to `contained` so that it has strong contrast to help it stand out better.
 *
 * While animating, the indicator changes shape and turns a quarter turn every 650 milliseconds, on a spring that
 * briefly overshoots each shape. With reduced motion, it keeps the same pace without overshooting.
 *
 * Set `synchronized` to align indeterminate motion with other synchronized loading indicators in the same document.
 * Offscreen indicators pause and rejoin the shared timeline when visible.
 *
 * For pull-to-refresh, each increment of 1 in `pull-progress` rotates the indicator counterclockwise by one full turn.
 * Progress can exceed 1, negative values are clamped to 0, and the indicator stops when progress stops changing.
 * Remove the attribute or set `pullProgress` to `null` when no pull gesture is active.
 *
 * @example
 * Use `variant` to choose `uncontained` (default) or `contained`.
 *
 * ```html
 * <m3e-loading-indicator></m3e-loading-indicator>
 * <m3e-loading-indicator variant="contained"></m3e-loading-indicator>
 * ```
 *
 * @example
 * Synchronize multiple indicators in the same document.
 *
 * ```html
 * <m3e-loading-indicator synchronized aria-label="Loading profile"></m3e-loading-indicator>
 * <m3e-loading-indicator synchronized aria-label="Loading messages"></m3e-loading-indicator>
 * ```
 *
 * @example
 * Combine a loading indicator with a pan gesture for pull-to-refresh behavior.
 *
 * ```html
 * <div id="pull-target">
 *   <m3e-loading-indicator id="indicator" variant="contained"></m3e-loading-indicator>
 * </div>
 * <m3e-pan-gesture id="pull-gesture" for="pull-target" lock-axis="y"></m3e-pan-gesture>
 *
 * <script>
 *   const target = document.getElementById("pull-target");
 *   const indicator = document.getElementById("indicator");
 *   const gesture = document.getElementById("pull-gesture");
 *   const pullDistancePerTurn = 120;
 *
 *   gesture.addEventListener("gesture", ({ detail }) => {
 *     switch (detail.phase) {
 *       case "start":
 *         indicator.pullProgress = 0;
 *         break;
 *       case "update":
 *         indicator.pullProgress = Math.max(0, detail.totalDeltaY / pullDistancePerTurn);
 *         break;
 *       case "cancel":
 *       case "end":
 *         indicator.pullProgress = null;
 *         break;
 *     }
 *   });
 * </script>
 * ```
 *
 * @tag m3e-loading-indicator
 *
 * @attr variant - The appearance variant of the indicator.
 * @attr pull-progress - Pull-to-refresh progress in turns; each increment of 1 rotates the indicator one full turn.
 * @attr synchronized - Whether indeterminate motion is synchronized with other indicators in the same document.
 *
 * @cssprop --m3e-loading-indicator-active-indicator-color - Uncontained active indicator color.
 * @cssprop --m3e-loading-indicator-contained-active-indicator-color - Contained active indicator color.
 * @cssprop --m3e-loading-indicator-contained-container-color - Contained container (background) color.
 * @cssprop --m3e-loading-indicator-active-indicator-size - Size of the active indicator.
 * @cssprop --m3e-loading-indicator-container-shape - Container shape.
 * @cssprop --m3e-loading-indicator-container-size - Container size.
 */
@customElement("m3e-loading-indicator")
export class M3eLoadingIndicatorElement extends ReconnectedCallback(Role(AttachInternals(LitElement), "progressbar")) {
  /** The styles of the element. */
  static override styles = css`
    :host {
      display: inline-block;
      aspect-ratio: 1 / 1;
      contain: layout paint style;
      vertical-align: middle;
    }
    :host([hidden]) {
      display: none;
    }
    :host(:is(:state(--offscreen), :--offscreen)) .container * {
      animation-play-state: paused !important;
    }
    :host(:is(:state(--uncontained), :--uncontained)) {
      width: ${LoadingIndicatorToken.activeIndicatorSize};
      contain: layout style;
    }
    :host(:is(:state(--contained), :--contained)) {
      width: ${LoadingIndicatorToken.containerSize};
      --_loading-indicator-active-size: var(--_button-contained-indicator-size, 38px);
    }
    :host(:is(:state(--uncontained), :--uncontained)) .active-indicator {
      background-color: ${LoadingIndicatorToken.activeIndicatorColor};
    }
    :host(:is(:state(--contained), :--contained)) .active-indicator {
      background-color: ${LoadingIndicatorToken.containedActiveIndicatorColor};
    }
    :host(:is(:state(--contained), :--contained)) .container {
      background-color: ${LoadingIndicatorToken.containedContainerColor};
    }
    .container {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      border-radius: ${LoadingIndicatorToken.containerShape};
    }
    :host(:is(:state(--uncontained), :--uncontained)) .container {
      overflow: visible;
    }
    .active-indicator {
      margin: auto;
      flex-shrink: 0;
      aspect-ratio: 1 / 1;
      /* The polygons are inset by 10% on each side to leave room for spring overshoot. */
      width: calc(${LoadingIndicatorToken.activeIndicatorSize} * 1.0104);
      transform-origin: center;
      transition: clip-path ${DesignToken.motion.spring.slowEffects};
      will-change: transform, clip-path;

      --_polygon-soft-burst: polygon(${ShapePolygon["soft-burst"]}) var(--_polygon-reference-box,);
      --_polygon-9-sided-cookie: polygon(${ShapePolygon["9-sided-cookie"]}) var(--_polygon-reference-box,);
      --_polygon-pentagon: polygon(${ShapePolygon["pentagon"]}) var(--_polygon-reference-box,);
      --_polygon-pill: polygon(${ShapePolygon["pill"]}) var(--_polygon-reference-box,);
      --_polygon-sunny: polygon(${ShapePolygon["sunny"]}) var(--_polygon-reference-box,);
      --_polygon-4-sided-cookie: polygon(${ShapePolygon["4-sided-cookie"]}) var(--_polygon-reference-box,);
      --_polygon-oval: polygon(${ShapePolygon["oval"]}) var(--_polygon-reference-box,);
    }
    @supports (clip-path: polygon(0 0, 100% 0, 0 100%) padding-box) {
      .active-indicator {
        /* With no border or padding, this equals the border box and avoids Chromium's accelerated morph lag. */
        --_polygon-reference-box: padding-box;
      }
    }
    .active-indicator-wrapper {
      transform-origin: center;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .container.animate .active-indicator-wrapper {
      animation: rotate-outer 4666ms linear infinite;
      will-change: transform;
    }
    .container.pull .active-indicator-wrapper {
      transform: rotate(var(--_pull-rotation, 0deg));
      will-change: transform;
    }
    .container.pull .active-indicator {
      clip-path: var(--_polygon-soft-burst);
    }
    @keyframes rotate-outer {
      0% {
        transform: rotate(0deg);
      }
      100% {
        transform: rotate(360deg);
      }
    }
    .container.animate .active-indicator {
      animation:
        morph 4550ms infinite,
        rotate-inner 2600ms infinite;
      animation-timing-function: ${MORPH_EASING_NO_OVERSHOOT};
    }
    @supports (animation-timing-function: linear(0, 1)) {
      .container.animate .active-indicator {
        animation-timing-function: ${MORPH_EASING};
      }
    }
    @media (prefers-reduced-motion) {
      .container.animate .active-indicator {
        animation-timing-function: ${MORPH_EASING_NO_OVERSHOOT};
      }
    }
    /* Seven shapes, one every 650 ms. */
    @keyframes morph {
      0% {
        clip-path: var(--_polygon-soft-burst);
      }
      14.2857% {
        clip-path: var(--_polygon-9-sided-cookie);
      }
      28.5714% {
        clip-path: var(--_polygon-pentagon);
      }
      42.8571% {
        clip-path: var(--_polygon-pill);
      }
      57.1429% {
        clip-path: var(--_polygon-sunny);
      }
      71.4286% {
        clip-path: var(--_polygon-4-sided-cookie);
      }
      85.7143% {
        clip-path: var(--_polygon-oval);
      }
      100% {
        clip-path: var(--_polygon-soft-burst);
      }
    }
    /* A quarter turn every 650 ms, with the same steps as the morph. Seven quarter turns don't close a loop, so the
       rotation has its own four-step cycle. */
    @keyframes rotate-inner {
      0% {
        transform: rotate(0deg);
      }
      25% {
        transform: rotate(90deg);
      }
      50% {
        transform: rotate(180deg);
      }
      75% {
        transform: rotate(270deg);
      }
      100% {
        transform: rotate(360deg);
      }
    }
    @media (forced-colors: active) {
      .active-indicator {
        background-color: CanvasText !important;
      }
    }
  `;

  /** @private */
  @query(".container") private readonly _container?: HTMLElement;

  /** @private */ readonly #offscreen: OffscreenController;

  /**
   * The appearance variant of the indicator.
   * @default "uncontained"
   */
  @property({ reflect: true, useDefault: true }) variant: LoadingIndicatorVariant = "uncontained";

  /**
   * Pull-to-refresh progress in turns; each increment of 1 rotates the indicator one full turn. Set to `null` when no
   * pull gesture is active.
   * @default null
   */
  @property({ attribute: "pull-progress", type: Number, reflect: true }) pullProgress: number | null = null;

  /**
   * Whether indeterminate motion is synchronized with other loading indicators in the same document.
   * @default false
   */
  @property({ type: Boolean, reflect: true }) synchronized = false;

  constructor() {
    super();
    this.#offscreen = new OffscreenController(this, {
      callback: (offscreen) => {
        if (!offscreen) this.#synchronizeAnimations();
      },
    });
  }

  /** @inheritdoc */
  override connectedCallback(): void {
    super.connectedCallback();

    this.#applyVariant();
    this.ariaValueMin = this.ariaValueMin || "0";
    this.ariaValueMax = this.ariaValueMax || "100";
  }

  /** @inheritdoc */
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._container?.classList.toggle("animate", false);
    this._container?.classList.toggle("pull", false);
  }

  /** @inheritdoc */
  override reconnectedCallback(): void {
    super.reconnectedCallback();
    this.#applyPullProgress();
  }

  /** @inheritdoc */
  protected override willUpdate(_changedProperties: PropertyValues<this>): void {
    super.willUpdate(_changedProperties);

    if (_changedProperties.has("variant")) {
      this.#applyVariant();
    }
    if (_changedProperties.has("pullProgress")) {
      this.#applyPullProgress();
    }
    if (_changedProperties.has("synchronized")) {
      this.#synchronizeAnimations();
    }
  }

  /** @inheritdoc */
  protected override firstUpdated(_changedProperties: PropertyValues): void {
    super.firstUpdated(_changedProperties);
    this.#applyPullProgress();
  }

  /** @inheritdoc */
  override render() {
    return html`<div class="container" aria-hidden="true">
      <div class="active-indicator-wrapper">
        <div class="active-indicator"></div>
      </div>
    </div>`;
  }

  /** @private */
  #applyVariant(): void {
    if (!isLoadingIndicatorVariant(this.variant)) {
      this.variant = "uncontained";
    }
    setCustomEnumState(this, this.variant, "contained", "uncontained");
  }

  /** @private */
  #applyPullProgress(): void {
    const pullProgress = this.pullProgress;
    const pulling = pullProgress !== null && !Number.isNaN(pullProgress);

    this._container?.classList.toggle("pull", pulling);
    this._container?.classList.toggle("animate", !pulling);

    if (pulling) {
      this._container?.style.setProperty(
        "--_pull-rotation",
        `${-360 * (Number.isFinite(pullProgress) ? Math.max(0, pullProgress) : 0)}deg`,
      );
    } else {
      this.#synchronizeAnimations();
    }
  }

  /** @private */
  #synchronizeAnimations(): void {
    if (!this.isConnected || !this.synchronized || this.#offscreen.offscreen) return;
    for (const animation of this._container?.getAnimations({ subtree: true }) ?? []) {
      // Share the document timeline's origin, including after an offscreen pause.
      if (animation instanceof CSSAnimation) animation.startTime = 0;
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "m3e-loading-indicator": M3eLoadingIndicatorElement;
  }
}
