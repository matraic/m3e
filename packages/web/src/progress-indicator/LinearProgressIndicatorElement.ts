import { css, CSSResultGroup, html, nothing, PropertyValues, svg } from "lit";
import { property } from "lit/decorators.js";

import {
  AnimationLoopController,
  customElement,
  DesignToken,
  registerStyleSheet,
  ResizeController,
  resolveFragmentUrl,
  safeStyleMap,
  setCustomEnumState,
} from "@m3e/web/core";

import { SupportsDirectionality } from "@m3e/web/core/bidi";

import { isLinearProgressMode, LinearProgressMode } from "./LinearProgressMode";
import { linearWavyPath } from "./LinearWavyGeometry";
import { ProgressElementIndicatorBase } from "./ProgressElementIndicatorBase";
import { WavyAmplitude, wavyAmplitudeTarget, wavyProgress } from "./WavyAmplitude";

/**
 * A horizontal bar for indicating progress and activity.
 *
 * @description
 * The `m3e-linear-progress-indicator` component displays a horizontal progress bar for tracking
 * the completion of a task or process. It supports `determinate`, `indeterminate`, `buffer`,
 * and `query` modes, and can be customized with CSS custom properties for thickness, shape, and color.
 * The component is accessible, animates smoothly, and adapts to various use cases including loading,
 * buffering, and activity indication.
 *
 * Set `synchronized` to align indeterminate or query motion with matching linear indicators in the same document.
 *
 * @example
 * Set `value` to show linear progress toward `max`.
 *
 * ```html
 * <m3e-linear-progress-indicator value="25"></m3e-linear-progress-indicator>
 * <m3e-linear-progress-indicator variant="wavy" value="25"></m3e-linear-progress-indicator>
 * ```
 *
 * @example
 * Use `mode="indeterminate"` when linear progress cannot be measured.
 *
 * ```html
 * <m3e-linear-progress-indicator mode="indeterminate"></m3e-linear-progress-indicator>
 * <m3e-linear-progress-indicator variant="wavy" mode="indeterminate"></m3e-linear-progress-indicator>
 * ```
 *
 * @example
 * Synchronize matching indeterminate indicators.
 *
 * ```html
 * <m3e-linear-progress-indicator mode="indeterminate" synchronized aria-label="Loading profile"></m3e-linear-progress-indicator>
 * <m3e-linear-progress-indicator mode="indeterminate" synchronized aria-label="Loading messages"></m3e-linear-progress-indicator>
 * ```
 *
 * @example
 * Use buffer mode with `value` and `buffer-value` to show progress and buffered progress.
 *
 * ```html
 * <m3e-linear-progress-indicator mode="buffer" value="10" buffer-value="25"></m3e-linear-progress-indicator>
 * <m3e-linear-progress-indicator variant="wavy" mode="buffer" value="10" buffer-value="25"></m3e-linear-progress-indicator>
 * ```
 *
 * @example
 * Use query mode to indicate pre-loading before progress begins.
 *
 * ```html
 * <m3e-linear-progress-indicator mode="query"></m3e-linear-progress-indicator>
 * <m3e-linear-progress-indicator variant="wavy" mode="query"></m3e-linear-progress-indicator>
 * ```
 *
 * @tag m3e-linear-progress-indicator
 *
 * @attr buffer-value - A fractional value, between 0 and `max`, indicating buffer progress.
 * @attr max - The maximum progress value.
 * @attr mode - The mode of the progress bar.
 * @attr synchronized - Whether indeterminate and query motion is synchronized with matching linear indicators.
 * @attr value - A fractional value, between 0 and `max`, indicating progress.
 * @attr variant - The appearance of the indicator.
 *
 * @cssprop --m3e-linear-progress-indicator-thickness - Thickness (height) of the progress bar.
 * @cssprop --m3e-linear-progress-indicator-shape - Border radius of the progress bar.
 * @cssprop --m3e-progress-indicator-track-color - Track color of the progress bar (background/buffer).
 * @cssprop --m3e-progress-indicator-color - Color of the progress indicator (foreground).
 * @cssprop --m3e-linear-wavy-progress-indicator-amplitude - Amplitude of the `wavy` variant.
 * @cssprop --m3e-linear-wavy-progress-indicator-wavelength - Wavelength of the `wavy` variant.
 * @cssprop --m3e-linear-wavy-indeterminate-progress-indicator-wavelength - Wavelength of the indeterminate/query `wavy` variant.
 */
@customElement("m3e-linear-progress-indicator")
export class M3eLinearProgressIndicatorElement extends SupportsDirectionality(ProgressElementIndicatorBase) {
  static {
    registerStyleSheet(css`
      @property --_linear-progress-start {
        syntax: "<number>";
        inherits: true;
        initial-value: 0;
      }
      @property --_linear-progress-size {
        syntax: "<number>";
        inherits: true;
        initial-value: 1;
      }
    `);
  }

  /** The styles of the element. */
  static override styles: CSSResultGroup = [
    ProgressElementIndicatorBase.styles,
    css`
      :host {
        display: block;
        position: relative;
      }
      .progress {
        width: 100%;
        height: 100%;
        position: relative;
        align-items: center;
        --_shape: var(--m3e-linear-progress-indicator-shape, ${DesignToken.shape.corner.full});
        border-radius: var(--_shape);
      }
      .stroke,
      .amplitude-and-wavelength {
        visibility: hidden;
        position: absolute;
      }
      .stroke {
        width: 100%;
        height: var(--m3e-linear-progress-indicator-thickness, 4px);
      }
      .amplitude-and-wavelength {
        height: var(--m3e-linear-wavy-progress-indicator-amplitude, 3px);
        width: var(--_linear-wavy-wavelength, var(--m3e-linear-wavy-progress-indicator-wavelength, 40px));
      }
      .primary,
      .secondary,
      .stop {
        height: var(--m3e-linear-progress-indicator-thickness, 4px);
        border-radius: var(--_shape);
      }
      .stop {
        aspect-ratio: 1;
        flex: none;
      }
      :host(:is(:state(--flat), :--flat)) {
        height: var(--m3e-linear-progress-indicator-thickness, 4px);
      }
      :host(:is(:state(--wavy), :--wavy)) {
        --_linear-wavy-wavelength: var(--m3e-linear-wavy-progress-indicator-wavelength, 40px);
        height: calc(
          var(--m3e-linear-progress-indicator-thickness, 4px) +
            calc(var(--_linear-wavy-amplitude, var(--m3e-linear-wavy-progress-indicator-amplitude, 3px)) * 2)
        );
      }
      :host(:is(:state(--wavy), :--wavy):is(:state(--indeterminate), :--indeterminate)),
      :host(:is(:state(--wavy), :--wavy):is(:state(--query), :--query)) {
        --_linear-wavy-wavelength: var(--m3e-linear-wavy-indeterminate-progress-indicator-wavelength, 24px);
      }
      :host(:is(:state(--wavy), :--wavy)) .primary,
      :host(:is(:state(--wavy), :--wavy)) .secondary {
        position: relative;
        height: 100%;
        overflow: hidden;
      }
      :host(:is(:state(--wavy), :--wavy)) .complete {
        position: absolute;
        margin: auto;
        top: calc(50% - calc(var(--m3e-linear-progress-indicator-thickness, 4px) / 2));
        left: 0;
        right: 0;
        height: var(--m3e-linear-progress-indicator-thickness, 4px);
        border-radius: var(--_shape);
      }
      :host(:is(:state(--wavy), :--wavy)) .secondary {
        height: var(--m3e-linear-progress-indicator-thickness, 4px);
      }
      :host(:is(:state(--wavy), :--wavy)) .progress,
      :host(:is(:state(--wavy), :--wavy)) .primary {
        border-radius: 0;
      }
      .wave {
        position: absolute;
        display: block;
        inset-inline-start: 0;
      }
      .wave,
      .wave .segment {
        --_start: clamp(0px, var(--_linear-progress-start) * var(--_width), var(--_width));
        --_end: clamp(
          0px,
          (var(--_linear-progress-start) + var(--_linear-progress-size)) * var(--_width),
          var(--_width)
        );
      }
      .wave .active-segment {
        opacity: sign(var(--_end) - var(--_start));
        clip-path: inset(0 calc(var(--_width) - var(--_end)) 0 var(--_start));
      }
      .wave-path {
        --_inset: min(
          var(--_shape),
          var(--m3e-linear-progress-indicator-thickness, 4px) / 2,
          (var(--_end) - var(--_start)) / 2
        );
        --_offset: calc(0px - var(--_start) - var(--_inset));
        stroke-dasharray: max(0px, var(--_end) - var(--_start) - 2 * var(--_inset)) var(--_path-width);
        animation: wave-slide 1s linear infinite;
      }
      @keyframes wave-slide {
        from {
          transform: translateX(0);
          stroke-dashoffset: var(--_offset);
        }
        to {
          transform: translateX(calc(0px - var(--_linear-wavy-wavelength)));
          stroke-dashoffset: calc(var(--_offset) - var(--_linear-wavy-wavelength));
        }
      }
      :host(:is(:state(--determinate), :--determinate)) .progress,
      :host(:is(:state(--buffer), :--buffer)) .progress {
        display: flex;
        overflow: hidden;
      }
      :host(:is(:state(--determinate), :--determinate)) .primary,
      :host(:is(:state(--buffer), :--buffer)) .primary {
        width: var(--_value, 0px);
        flex: none;
      }
      :host(:is(:state(--determinate), :--determinate)) .gap,
      :host(:is(:state(--buffer), :--buffer)) .gap {
        flex-basis: var(--m3e-linear-progress-indicator-thickness, 4px);
        flex-shrink: 1;
      }
      :host(:is(:state(--determinate), :--determinate)) .secondary,
      :host(:is(:state(--buffer), :--buffer)) .buffer {
        flex: 1 1 auto;
      }
      :host(:is(:state(--buffer), :--buffer)) .buffer {
        flex-shrink: 5;
        height: 100%;
        width: 100%;
        background-color: var(--m3e-progress-indicator-track-color, ${DesignToken.color.secondaryContainer});
        mask-image: radial-gradient(
          circle,
          black 0,
          black calc(var(--m3e-linear-progress-indicator-thickness, 4px) / 2),
          transparent calc(var(--m3e-linear-progress-indicator-thickness, 4px) / 2)
        );
        mask-size: calc(var(--m3e-linear-progress-indicator-thickness, 4px) * 2) 100%;
        mask-repeat: repeat;
        animation: buffer 250ms linear infinite;
      }
      :host(:is(:state(--rtl), :--rtl):is(:state(--buffer), :--buffer)) .buffer {
        transform: scaleX(-1);
      }
      @keyframes buffer {
        from {
          mask-position: 0 0;
        }
        to {
          mask-position: calc(-1 * calc(var(--m3e-linear-progress-indicator-thickness, 4px) * 2)) 0;
        }
      }
      :host(:is(:state(--buffer), :--buffer)) .secondary {
        width: var(--_buffer-value, 0px);
        flex: none;
      }
      :host(:is(:state(--indeterminate), :--indeterminate)) .primary,
      :host(:is(:state(--query), :--query)) .primary {
        position: absolute;
        top: 0;
        height: 100%;
        border-radius: var(--_shape);
        left: calc(var(--_linear-progress-start) * 100%);
        width: calc(var(--_linear-progress-size) * 100%);
        animation: indeterminate-primary 2.1s infinite linear;
      }
      :host(:is(:state(--indeterminate), :--indeterminate)) .secondary,
      :host(:is(:state(--query), :--query)) .secondary {
        position: absolute;
        top: 0;
        height: 100%;
        border-radius: var(--_shape);
        left: calc(var(--_linear-progress-start) * 100%);
        width: calc(var(--_linear-progress-size) * 100%);
        animation: indeterminate-secondary 2.1s infinite linear;
        animation-delay: 1.15s;
        animation-fill-mode: backwards;
      }
      :host(:is(:state(--indeterminate), :--indeterminate)) .progress,
      :host(:is(:state(--query), :--query)) .progress {
        overflow: hidden;
        position: relative;
      }
      :host(:not(:is(:state(--rtl), :--rtl)):is(:state(--query), :--query)) .progress,
      :host(:is(:state(--rtl), :--rtl):is(:state(--indeterminate), :--indeterminate)) .progress {
        transform: scaleX(-1);
      }
      :host(:is(:state(--flat), :--flat)) .primary,
      :host(:is(:state(--flat), :--flat):is(:state(--indeterminate), :--indeterminate)) .secondary,
      :host(:is(:state(--flat), :--flat):is(:state(--query), :--query)) .secondary,
      :host(:is(:state(--wavy), :--wavy)) .complete,
      .stop {
        background-color: var(--m3e-progress-indicator-color, ${DesignToken.color.primary});
      }
      :host(:is(:state(--wavy), :--wavy)) .progress {
        color: var(--m3e-progress-indicator-color, ${DesignToken.color.primary});
      }
      :host(:is(:state(--determinate), :--determinate)) .secondary,
      :host(:is(:state(--buffer), :--buffer)) .secondary,
      :host(:is(:state(--flat), :--flat):is(:state(--indeterminate), :--indeterminate)) .track,
      :host(:is(:state(--flat), :--flat):is(:state(--query), :--query)) .track {
        background-color: var(--m3e-progress-indicator-track-color, ${DesignToken.color.secondaryContainer});
      }
      .wave .track {
        fill: var(--m3e-progress-indicator-track-color, ${DesignToken.color.secondaryContainer});
      }
      .wave rect {
        y: calc(50% - var(--m3e-linear-progress-indicator-thickness, 4px) / 2);
        height: var(--m3e-linear-progress-indicator-thickness, 4px);
        rx: min(var(--_shape), var(--m3e-linear-progress-indicator-thickness, 4px) / 2);
      }
      .track-before {
        width: var(--_start);
      }
      .track-after {
        x: var(--_end);
        width: calc(var(--_width) - var(--_end));
      }
      .segment.first {
        animation: indeterminate-primary 2.1s linear infinite;
      }
      .segment.second {
        animation: indeterminate-secondary 2.1s linear 1.15s infinite backwards;
      }
      :host(:is(:state(--flat), :--flat):is(:state(--indeterminate), :--indeterminate)) .track,
      :host(:is(:state(--flat), :--flat):is(:state(--query), :--query)) .track {
        position: absolute;
        margin: auto;
        top: calc(50% - calc(var(--m3e-linear-progress-indicator-thickness, 4px) / 2));
        left: 0;
        right: 0;
        height: var(--m3e-linear-progress-indicator-thickness, 4px);
        border-radius: var(--_shape);
      }
      @keyframes indeterminate-primary {
        0% {
          --_linear-progress-start: -1.45167;
          --_linear-progress-size: 0.08;
        }
        20% {
          --_linear-progress-start: -1.13333;
          --_linear-progress-size: 0.48;
        }
        60% {
          --_linear-progress-start: 0.56333;
          --_linear-progress-size: 0.78;
        }
        100% {
          --_linear-progress-start: 1;
          --_linear-progress-size: 0.08;
        }
      }
      @keyframes indeterminate-secondary {
        0% {
          --_linear-progress-start: -0.54888;
          --_linear-progress-size: 0.08;
        }
        20% {
          --_linear-progress-start: -0.2;
          --_linear-progress-size: 0.48;
        }
        60% {
          --_linear-progress-start: 0.6;
          --_linear-progress-size: 0.78;
        }
        100% {
          --_linear-progress-start: 1.6;
          --_linear-progress-size: 0.08;
        }
      }
    `,
  ];

  /** @private */ private static __nextMaskId = 0;
  /** @private */ #maskId = `m3e-linear-progress-mask-${M3eLinearProgressIndicatorElement.__nextMaskId++}`;

  /** @private */ #strokeWidth = 0;
  /** @private */ #width = 0;
  /** @private */ #amplitude = 0;
  /** @private */ #wavelength = 0;

  /** @private */ readonly #wavyAmplitude = new WavyAmplitude();
  /** @private */ readonly #wavyAnimationLoop = new AnimationLoopController(this, (_, t) => {
    if (this.#wavyAmplitude.sample(t)) this.requestUpdate();

    if (!this.#wavyAmplitude.animating) this.#wavyAnimationLoop.stop();
  });

  /** @private */ readonly #resizeController = new ResizeController(this, {
    skipInitial: true,
    target: null,
    callback: (entries) => {
      for (const entry of entries) {
        if (entry.target.classList.contains("stroke")) {
          this.#width = Math.round(entry.contentRect.width);
        }
      }

      this.#updateStroke();
      this.#updateAmplitudeAndWavelength();

      queueMicrotask(() => this.requestUpdate());
    },
  });

  /**
   * The mode of the progress bar.
   * @default "determinate"
   */
  @property({ reflect: true, useDefault: true }) mode: LinearProgressMode = "determinate";

  /**
   * A fractional value, between 0 and `max`, indicating buffer progress.
   * @default 0
   */
  @property({ attribute: "buffer-value", type: Number }) bufferValue = 0;

  /** @inheritdoc */
  override connectedCallback(): void {
    super.connectedCallback();

    this.#applyMode();
  }

  /** @inheritdoc */
  override reconnectedCallback(): void {
    super.reconnectedCallback();

    this.#initialize();
    this.#syncWavyAmplitude();
  }

  /** @inheritdoc */
  protected override willUpdate(_changedProperties: PropertyValues<this>): void {
    super.willUpdate(_changedProperties);

    if (_changedProperties.has("mode")) {
      this.#applyMode();
    }
  }

  /** @inheritdoc */
  protected override firstUpdated(_changedProperties: PropertyValues): void {
    super.firstUpdated(_changedProperties);

    this.#initialize();
  }

  /** @private */
  #applyMode(): void {
    if (!isLinearProgressMode(this.mode)) {
      this.mode = "determinate";
    }

    setCustomEnumState(this, this.mode, "buffer", "determinate", "indeterminate", "query");
  }

  /**
   * Reads CSS measurement probes and reconnects observation to the rendered instances.
   * @private
   */
  #initialize(): void {
    this.#updateStroke();
    this.#updateAmplitudeAndWavelength();

    const stroke = this.shadowRoot?.querySelector<HTMLElement>(".stroke");
    if (stroke) {
      this.#resizeController.observe(stroke);
    }

    const amplitudeAndWavelength = this.shadowRoot?.querySelector<HTMLElement>(".amplitude-and-wavelength");
    if (amplitudeAndWavelength) {
      this.#resizeController.observe(amplitudeAndWavelength);
    }

    this.requestUpdate();
  }

  /** @inheritdoc */
  protected override update(changedProperties: PropertyValues<this>): void {
    super.update(changedProperties);

    if (
      changedProperties.has("mode") ||
      (changedProperties.has("value") && (this.mode === "indeterminate" || this.mode === "query"))
    ) {
      this.ariaValueNow = this.mode === "indeterminate" || this.mode === "query" ? null : `${this.value}`;
    }
  }

  /** @inheritdoc */
  protected override updated(_changedProperties: PropertyValues<this>): void {
    super.updated(_changedProperties);

    if (_changedProperties.has("value") || _changedProperties.has("bufferValue") || _changedProperties.has("max")) {
      const progress = this.shadowRoot?.querySelector<HTMLElement>(".progress");

      progress?.style.setProperty("--_value", `${(this.value / this.max) * 100}%`);
      progress?.style.setProperty("--_buffer-value", `${(this.bufferValue / this.max) * 100}%`);
    }

    if (_changedProperties.has("mode") || _changedProperties.has("variant")) {
      this.#resizeController.unobserveAll();
      this.#initialize();
    }

    this.#syncWavyAmplitude();
    if (this.mode === "indeterminate" || this.mode === "query") {
      this._synchronizeCssAnimations();
    }
  }

  /** @private */
  #getTargetAmplitude(): number {
    return wavyAmplitudeTarget(
      wavyProgress(this.value, this.max),
      this.#amplitude,
      this.mode === "indeterminate" || this.mode === "query",
    );
  }

  /**
   * Retargets the amplitude and reserves host height for waves still flattening after a CSS change.
   * @private
   */
  #syncWavyAmplitude(): void {
    if (this.variant !== "wavy") {
      this.#wavyAnimationLoop.stop();
      this.#wavyAmplitude.reset();
      this.style.removeProperty("--_linear-wavy-amplitude");

      return;
    }

    this.#wavyAmplitude.setTarget(this.#getTargetAmplitude(), performance.now() / 1000);
    if (this.isConnected && !this._offscreenController.offscreen && this.#wavyAmplitude.animating) {
      this.#wavyAnimationLoop.start();
    }

    this.style.setProperty(
      "--_linear-wavy-amplitude",
      `${Math.max(this.#amplitude, this.#wavyAmplitude.value ?? this.#amplitude)}px`,
    );
  }

  /** @inheritdoc */
  protected override _offscreenChanged(): void {
    super._offscreenChanged();

    if (!this._offscreenController.offscreen) {
      this.#syncWavyAmplitude();
      if (this.mode === "indeterminate" || this.mode === "query") {
        this._synchronizeCssAnimations();
      }
    } else {
      this.#wavyAnimationLoop.stop();
    }
  }

  /** @inheritdoc */
  protected override render(): unknown {
    const activeWidth = wavyProgress(this.value, this.max) * this.#width;
    const activity = this.mode === "indeterminate" || this.mode === "query";
    const waveWidth = activity ? this.#width : activeWidth;
    // Whole wavelengths let pathLength express dash positions in horizontal pixels.
    const pathWidth = this.#wavelength > 0 ? (Math.ceil(waveWidth / this.#wavelength) + 1) * this.#wavelength : 0;
    const amplitude = this.#wavyAmplitude.value ?? this.#getTargetAmplitude();

    const wave =
      this.variant === "wavy" && this.#strokeWidth > 0 && this.#wavelength > 0
        ? linearWavyPath({
            width: pathWidth,
            strokeWidth: this.#strokeWidth,
            configuredAmplitude: this.#amplitude,
            amplitude,
            wavelength: this.#wavelength,
          })
        : undefined;

    const graphic = wave ? this.#renderWave(waveWidth, wave.height, pathWidth, wave.path, activity) : nothing;
    return html`<div class="progress" aria-hidden="true">
        ${activity && wave ? graphic : this.#renderBars(activity, graphic)}
      </div>
      ${this.#renderResizeObservedElements()}`;
  }

  /** @private */
  #renderBars(activity: boolean, wave: unknown): unknown {
    return html`
      ${activity ? html`<div class="track"></div>` : nothing}
      ${!activity && this.value <= 0
        ? nothing
        : html`<div class="primary">${wave}</div>
            ${!activity ? html`<div class="gap"></div>` : nothing}`}
      ${this.mode !== "buffer" || this.bufferValue > 0 ? html`<div class="secondary"></div>` : nothing}
      ${this.mode === "buffer" && this.bufferValue > 0 ? html`<div class="gap"></div>` : nothing}
      ${this.mode === "buffer" ? html`<div class="buffer"></div>` : nothing}
      ${!activity && this.value > 0
        ? html`<div class="gap"></div>
            <div class="stop"></div>`
        : nothing}
    `;
  }

  /**
   * Moves the dash along with the translating wave so its round caps stay at the visible bounds.
   * @private
   */
  #renderWave(width: number, height: number, pathWidth: number, path: string, activity: boolean): unknown {
    if (!activity && this.max > 0 && this.value >= this.max && this.#wavyAmplitude.value === 0) {
      return html`<div class="complete"></div>`;
    }

    const stroke = svg`<path class="wave-path" d=${path} pathLength=${pathWidth} stroke="currentColor"
      stroke-width=${this.#strokeWidth} fill="none" stroke-linecap="round" />`;
    const track = svg`<rect class="track-before" /><rect class="track-after" />`;
    return html`<svg
      class="wave"
      width=${width}
      height=${height}
      viewBox="0 0 ${width} ${height}"
      style=${safeStyleMap({ "--_width": `${width}px`, "--_path-width": `${pathWidth}px` })}
    >
      ${activity
        ? svg`
        <mask id=${this.#maskId} maskUnits="userSpaceOnUse">
          <g class="segment first" fill="white">${track}</g>
        </mask>
        <g mask=${resolveFragmentUrl(this.#maskId)}>
          <g class="segment second track">${track}</g>
        </g>
        <g class="segment first active-segment">${stroke}</g>
        <g class="segment second active-segment">${stroke}</g>`
        : stroke}
    </svg>`;
  }

  /** @private */
  #renderResizeObservedElements(): unknown {
    return html`<div class="stroke" aria-hidden="true"></div>
      <div class="amplitude-and-wavelength" aria-hidden="true"></div>`;
  }

  /** @private */
  #updateStroke(): void {
    const element = this.shadowRoot?.querySelector<HTMLElement>(".stroke");

    if (element) {
      this.#strokeWidth = element.clientHeight;
    }
  }

  /** @private */
  #updateAmplitudeAndWavelength(): void {
    const element = this.shadowRoot?.querySelector<HTMLElement>(".amplitude-and-wavelength");

    if (element) {
      this.#amplitude = element.clientHeight;
      this.#wavelength = element.clientWidth;
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "m3e-linear-progress-indicator": M3eLinearProgressIndicatorElement;
  }
}
