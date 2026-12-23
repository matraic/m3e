import { css, CSSResultGroup, html, LitElement, PropertyValues, svg, unsafeCSS } from "lit";
import { property, query, state } from "lit/decorators.js";

import {
  AnimationLoopController,
  AttachInternals,
  customElement,
  DesignToken,
  Disabled,
  Focusable,
  HtmlFor,
  M3eFocusRingElement,
  OffscreenController,
  prefersReducedMotion,
  ResizeController,
  Role,
  safeStyleMap,
} from "@m3e/web/core";

import { directionality, SupportsDirectionality } from "@m3e/web/core/bidi";
import { linearWavyPath, WavyAmplitude } from "@m3e/web/progress-indicator";

import { isSeekbarVariant, SeekbarVariant } from "./SeekbarVariant";

/** @private */
const MEDIA_EVENTS = [
  "loadedmetadata",
  "durationchange",
  "progress",
  "timeupdate",
  "play",
  "playing",
  "pause",
  "waiting",
  "canplay",
  "seeking",
  "seeked",
  "ended",
  "emptied",
  "error",
];

/**
 * An interactive playback timeline with optional buffered progress and a wavy active track.
 *
 * @description
 * The `m3e-seekbar` component provides an interactive playback timeline with played, buffered, and
 * remaining tracks. Designed according to Material 3 principles, it supports an animated wavy track,
 * customizable value labels, and pointer and keyboard seeking. It can synchronize with an audio or video
 * element or use application-supplied timeline values, emitting `input` during seeking and `change` on commit.
 *
 * @example
 * Show playback and buffered progress in seconds.
 *
 * ```html
 * <m3e-seekbar value="28" buffer-value="70" max="100" aria-label="Playback position"></m3e-seekbar>
 * ```
 *
 * @example
 * Bind directly to audio or video.
 *
 * ```html
 * <video id="media" src="nature.mp4"></video>
 * <m3e-seekbar for="media" variant="wavy" aria-label="Playback position"></m3e-seekbar>
 * ```
 *
 * @example
 * Animate a wavy track during playback.
 *
 * ```html
 * <m3e-seekbar variant="wavy" playing value="28" max="100" aria-label="Playback position"></m3e-seekbar>
 * ```
 *
 * @tag m3e-seekbar
 *
 * @attr disabled - Whether the seekbar is disabled.
 * @attr for - The ID of an audio or video element whose playback timeline is controlled.
 * @attr min - The minimum playback position.
 * @attr max - The maximum playback position.
 * @attr step - The seek increment; zero allows continuous pointer seeking.
 * @attr value - The playback position.
 * @attr buffer-value - The buffered playback position.
 * @attr playing - Whether playback is active.
 * @attr variant - The appearance of the active track.
 * @attr labelled - Whether to show a value label on handle hover, drag, or keyboard focus.
 *
 * @fires beforeinput - A cancelable event dispatched before a user changes the value.
 * @fires input - Dispatched while the user seeks.
 * @fires change - Dispatched when the user commits a seek.
 *
 * @cssprop --m3e-seekbar-min-width - Minimum inline size of the seekbar host.
 * @cssprop --m3e-seekbar-track-height - Thickness of the tracks.
 * @cssprop --m3e-seekbar-track-color - Color of the remaining track.
 * @cssprop --m3e-seekbar-buffer-color - Color of the buffered track.
 * @cssprop --m3e-seekbar-active-color - Color of the played track and handle.
 * @cssprop --m3e-seekbar-disabled-track-color - Base color of the remaining track when disabled.
 * @cssprop --m3e-seekbar-disabled-track-opacity - Opacity of the remaining track when disabled.
 * @cssprop --m3e-seekbar-disabled-buffer-color - Base color of the buffered track when disabled; defaults to the enabled buffer color or half-opacity disabled active color.
 * @cssprop --m3e-seekbar-disabled-buffer-opacity - Opacity applied to the buffered track color when disabled; defaults to 38%.
 * @cssprop --m3e-seekbar-disabled-active-color - Base color of the played track and handle when disabled.
 * @cssprop --m3e-seekbar-disabled-active-opacity - Opacity of the played track and handle when disabled.
 * @cssprop --m3e-seekbar-handle-width - Width of the handle.
 * @cssprop --m3e-seekbar-handle-pressed-width - Width of the handle while seeking or keyboard-focused.
 * @cssprop --m3e-seekbar-handle-height - Height of the handle.
 * @cssprop --m3e-seekbar-handle-gap - Gap between the tracks and handle.
 * @cssprop --m3e-seekbar-wave-amplitude - Amplitude of the wave.
 * @cssprop --m3e-seekbar-wave-wavelength - Wavelength of the wave.
 * @cssprop --m3e-seekbar-label-width - Minimum width of the floating label.
 * @cssprop --m3e-seekbar-label-height - Height of the floating label.
 * @cssprop --m3e-seekbar-label-margin - Space between the floating label and handle.
 * @cssprop --m3e-seekbar-label-shape - Corner shape of the floating label.
 * @cssprop --m3e-seekbar-label-container-color - Background color of the floating label.
 * @cssprop --m3e-seekbar-label-color - Text color of the floating label.
 * @cssprop --m3e-seekbar-label-font-size - Font size of the label text.
 * @cssprop --m3e-seekbar-label-font-weight - Font weight of the label text.
 * @cssprop --m3e-seekbar-label-line-height - Line height of the label text.
 * @cssprop --m3e-seekbar-label-tracking - Letter spacing of the label text.
 */
@customElement("m3e-seekbar")
export class M3eSeekbarElement extends SupportsDirectionality(
  HtmlFor(Focusable(Disabled(AttachInternals(Role(LitElement, "slider"))))),
) {
  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
    :host {
      display: inline-block;
      position: relative;
      vertical-align: middle;
      min-inline-size: var(--m3e-seekbar-min-width, 200px);
      block-size: 48px;
      outline: none;
      touch-action: pan-y;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
      --_seekbar-track-height: var(--m3e-seekbar-track-height, 4px);
      --_seekbar-handle-width: var(--m3e-seekbar-handle-width, 4px);
      --_seekbar-gap: var(--m3e-seekbar-handle-gap, 4px);
      --_seekbar-active-color: var(--m3e-seekbar-active-color, ${DesignToken.color.primary});
      --_seekbar-track-color: var(--m3e-seekbar-track-color, ${DesignToken.color.secondaryContainer});
    }
    :host([hidden]) {
      display: none;
    }
    :host(:not([aria-disabled="true"])) {
      cursor: pointer;
    }
    .track {
      position: absolute;
      inset-inline: calc(var(--_seekbar-handle-width) / 2);
      inset-block: 0;
      pointer-events: none;
    }
    .segments {
      position: absolute;
      inset: 0;
    }
    :host([aria-disabled="true"]) {
      --_seekbar-active-color: color-mix(
        in srgb,
        var(--m3e-seekbar-disabled-active-color, ${DesignToken.color.onSurface})
          var(--m3e-seekbar-disabled-active-opacity, 38%),
        transparent
      );
      --_seekbar-track-color: color-mix(
        in srgb,
        var(--m3e-seekbar-disabled-track-color, ${DesignToken.color.onSurface})
          var(--m3e-seekbar-disabled-track-opacity, 12%),
        transparent
      );
      --_seekbar-buffer-color: color-mix(
        in srgb,
        var(
            --m3e-seekbar-disabled-buffer-color,
            var(
              --m3e-seekbar-buffer-color,
              color-mix(
                in srgb,
                var(--m3e-seekbar-disabled-active-color, ${DesignToken.color.onSurface}) 50%,
                transparent
              )
            )
          )
          var(--m3e-seekbar-disabled-buffer-opacity, 38%),
        transparent
      );
    }
    .remaining,
    .buffer {
      position: absolute;
      top: calc(50% - var(--_seekbar-track-height) / 2);
      height: var(--_seekbar-track-height);
      border-radius: ${DesignToken.shape.corner.full};
      inset-inline-start: min(
        100%,
        calc(var(--_seekbar-position) + var(--_seekbar-current-handle-width) / 2 + var(--_seekbar-gap))
      );
    }
    .remaining {
      inset-inline-end: 0;
      background: var(--_seekbar-track-color);
    }
    .buffer {
      width: max(
        0px,
        calc(
          var(--_seekbar-buffer) - var(--_seekbar-position) - var(--_seekbar-current-handle-width) /
            2 - var(--_seekbar-gap)
        )
      );
      background: var(
        --_seekbar-buffer-color,
        var(
          --m3e-seekbar-buffer-color,
          color-mix(in srgb, var(--_seekbar-active-color) 50%, var(--_seekbar-track-color))
        )
      );
    }
    .active {
      position: absolute;
      inset-inline-start: 0;
      top: 50%;
      transform: translateY(-50%);
      color: var(--_seekbar-active-color);
      overflow: hidden;
    }
    :host(:is(:state(--rtl), :--rtl)) .active {
      transform: translateY(-50%) scaleX(-1);
    }
    .thumb {
      position: absolute;
      inset-inline-start: var(--_seekbar-position);
      top: 50%;
      translate: -50% -50%;
      display: flex;
      align-items: center;
      justify-content: center;
      width: calc(var(--_seekbar-handle-width) + 12px);
      height: 48px;
      pointer-events: auto;
    }
    .handle {
      width: var(--_seekbar-handle-width);
      height: var(--m3e-seekbar-handle-height, 28px);
      background: var(--_seekbar-active-color);
      border-radius: ${DesignToken.shape.corner.full};
      transition: ${unsafeCSS(`width ${DesignToken.motion.duration.short2} ${DesignToken.motion.easing.standard}`)};
    }
    :host(:not([aria-disabled="true"]):focus-visible) .track:not(.pointer-focused) .handle,
    :host(:not([aria-disabled="true"])) .thumb.dragging .handle {
      width: var(--m3e-seekbar-handle-pressed-width, 2px);
    }
    :host(:is(:state(--rtl), :--rtl)) .thumb {
      translate: 50% -50%;
    }
    .label {
      position: absolute;
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      min-width: var(--m3e-seekbar-label-width, 48px);
      width: max-content;
      height: var(--m3e-seekbar-label-height, 44px);
      padding-inline: 12px;
      top: calc(
        50% - var(--m3e-seekbar-handle-height, 28px) /
          2 - var(--m3e-seekbar-label-height, 44px) - var(--m3e-seekbar-label-margin, 4px)
      );
      inset-inline-start: 50%;
      translate: -50% 0;
      border-radius: var(--m3e-seekbar-label-shape, ${DesignToken.shape.corner.full});
      background: var(--m3e-seekbar-label-container-color, ${DesignToken.color.inverseSurface});
      color: var(--m3e-seekbar-label-color, ${DesignToken.color.inverseOnSurface});
      font-size: var(--m3e-seekbar-label-font-size, ${DesignToken.typescale.standard.label.medium.fontSize});
      font-weight: var(--m3e-seekbar-label-font-weight, ${DesignToken.typescale.standard.label.medium.fontWeight});
      line-height: var(--m3e-seekbar-label-line-height, ${DesignToken.typescale.standard.label.medium.lineHeight});
      letter-spacing: var(--m3e-seekbar-label-tracking, ${DesignToken.typescale.standard.label.medium.tracking});
      white-space: nowrap;
      pointer-events: none;
      visibility: hidden;
      opacity: 0;
      transform: scale(0);
      transition: ${unsafeCSS(
        `opacity ${DesignToken.motion.duration.short3} ${DesignToken.motion.easing.standard},
          transform ${DesignToken.motion.duration.short3} ${DesignToken.motion.easing.standard},
          visibility ${DesignToken.motion.duration.short3} ${DesignToken.motion.easing.standard} allow-discrete`,
      )};
    }
    .label-text {
      text-box: trim-both text;
    }
    :host(:is(:state(--rtl), :--rtl)) .label {
      translate: 50% 0;
    }
    :host([labelled]) .thumb:hover .label,
    :host([labelled]:focus-visible:not([aria-disabled="true"])) .track:not(.pointer-focused) .label,
    :host([labelled]:not([aria-disabled="true"])) .thumb.dragging .label {
      visibility: visible;
      opacity: 1;
      transform: scale(1);
    }
    @starting-style {
      .label {
        opacity: 0;
        transform: scale(0);
      }
    }
    @media (prefers-reduced-motion) {
      .label,
      .handle {
        transition: none;
      }
    }
    .focus-ring {
      left: 50%;
      top: 50%;
      right: auto;
      bottom: auto;
      width: var(--_seekbar-handle-width);
      height: var(--m3e-seekbar-handle-height, 28px);
      border-radius: ${DesignToken.shape.corner.full};
      translate: -50% -50%;
    }
    .track.pointer-focused .focus-ring {
      display: none;
    }
    .metrics,
    .track-metrics,
    .gap-metrics {
      position: absolute;
      visibility: hidden;
      pointer-events: none;
    }
    .metrics {
      width: var(--m3e-seekbar-wave-wavelength, 28px);
      height: var(--m3e-seekbar-wave-amplitude, 6px);
    }
    .track-metrics {
      width: var(--_seekbar-track-height);
      height: var(--_seekbar-handle-width);
    }
    .gap-metrics {
      width: var(--_seekbar-gap);
      height: 1px;
    }
    @media (forced-colors: active) {
      .label {
        forced-color-adjust: none;
        background: CanvasText;
        color: Canvas;
      }
      :host([aria-disabled="true"]) {
        --_seekbar-active-color: GrayText;
      }
      :host(:not([aria-disabled="true"])) {
        --_seekbar-active-color: CanvasText;
      }
      .remaining {
        background: GrayText;
        mask-image: radial-gradient(
          circle,
          black 0,
          black calc(var(--_seekbar-track-height) / 2),
          transparent calc(var(--_seekbar-track-height) / 2)
        );
        mask-size: calc(var(--_seekbar-track-height) * 2) 100%;
        mask-repeat: repeat;
      }
      .buffer {
        background: GrayText;
      }
      .active,
      .handle {
        forced-color-adjust: none;
      }
    }
  `;

  /** @private */ @query(".track") private readonly _track?: HTMLElement;
  /** @private */ @query(".handle") private readonly _handle?: HTMLElement;
  /** @private */ @query(".focus-ring") private readonly _focusRing?: M3eFocusRingElement;
  /** @private */ @query(".metrics") private readonly _metrics?: HTMLElement;
  /** @private */ @query(".track-metrics") private readonly _trackMetrics?: HTMLElement;
  /** @private */ @query(".gap-metrics") private readonly _gapMetrics?: HTMLElement;
  /** @private */ @state() private _preview?: number;
  /** @private */ @state() private _pointerFocused = false;
  /** @private */ @state() private _mediaUnavailable = false;

  /** @private */ #standaloneState?: Pick<M3eSeekbarElement, "min" | "max" | "value" | "bufferValue" | "playing">;
  /** @private */ #generatedValueText?: string;
  /** @private */ #unavailableTabIndex?: string;
  /** @private */ #mediaError: MediaError | null = null;

  /** @private */ #width = 0;
  /** @private */ #strokeWidth = 4;
  /** @private */ #handleWidth = 4;
  /** @private */ #gap = 4;
  /** @private */ #configuredAmplitude = 6;
  /** @private */ #wavelength = 28;
  /** @private */ #offset = 0;
  /** @private */ #pointerId?: number;
  /** @private */ #pointerValue?: number;
  /** @private */ #startValue = 0;
  /** @private */ #cancelValue = 0;
  /** @private */ #value = 0;
  /** @private */ #settingUserValue = false;
  /** @private */ #keyboardChanged = false;
  /** @private */ readonly #keyboardKeys = new Set<string>();

  /** @private */ readonly #amplitude = new WavyAmplitude({
    flattenDuration: 0.2,
    flattenEasing: [0, 0, 0.2, 1],
  });

  /** @private */ #motionQuery?: MediaQueryList;
  /** @private */ readonly #motionChanged = () => this.#syncAnimation();
  /** @private */ readonly #animation = new AnimationLoopController(this, (delta, time) => {
    this.#amplitude.sample(time);
    if (this.playing && !this.seeking && !this.#interactionDisabled) {
      this.#offset = (this.#offset + delta * this.#wavelength) % this.#wavelength;
    }
    this.requestUpdate();
  });

  /** @private */ readonly #offscreen = new OffscreenController(this, { callback: () => this.#syncAnimation() });
  /** @private */ readonly #resize = new ResizeController(this, {
    target: null,
    // The initial measurement runs after the first update completes.
    skipInitial: true,
    callback: () => this.#measure(),
  });

  /**
   * The minimum playback position.
   * @default 0
   */
  @property({ type: Number }) min = 0;

  /**
   * The maximum playback position.
   * @default 100
   */
  @property({ type: Number }) max = 100;

  /**
   * The seek increment; zero allows continuous pointer seeking.
   * @default 1
   */
  @property({ type: Number }) step = 1;

  /**
   * The playback position.
   * @default 0
   */
  @property({ type: Number }) get value(): number {
    return this.#value;
  }
  set value(value: number) {
    if (this.#pointerId !== undefined && !this.#settingUserValue) {
      this.#cancelValue = value;
    }
    this.#value = value;
  }

  /**
   * The buffered playback position.
   * @default 0
   */
  @property({ type: Number, attribute: "buffer-value" }) bufferValue = 0;

  /**
   * Whether playback is active.
   * @default false
   */
  @property({ type: Boolean, reflect: true }) playing = false;

  /**
   * The appearance of the active track.
   * @default "flat"
   */
  @property({ reflect: true, useDefault: true }) variant: SeekbarVariant = "flat";

  /**
   * Whether to show a value label on handle hover, drag, or keyboard focus.
   * @default false
   */
  @property({ type: Boolean, reflect: true }) labelled = false;

  /** The function used to format display values; bound media defaults to formatted time. */
  @property({ attribute: false }) displayWith: ((value: number) => string) | null = null;

  /** Whether the user is currently seeking. */
  get seeking(): boolean {
    return this.#pointerId !== undefined || this.#keyboardChanged;
  }

  /** @private */
  get #displayValue(): number {
    return this.#clamp(this._preview ?? this.value);
  }

  /** @private */
  get #labelText(): string {
    const value = this.#displayValue;
    return (
      this.displayWith?.(value) ?? (this.control instanceof HTMLMediaElement ? this.#formatTime(value) : String(value))
    );
  }

  /** @private */
  get #interactionDisabled(): boolean {
    return this.disabled || this._mediaUnavailable;
  }

  /** @inheritdoc */
  override attach(control: HTMLElement): void {
    if (this.htmlFor && control.id !== this.htmlFor) return;
    if (!(control instanceof HTMLMediaElement)) {
      console.warn("M3eSeekbarElement: for must reference an audio or video element.");
      return;
    }

    if (this.control) {
      this.detach();
    }

    this.#standaloneState = {
      min: this.min,
      max: this.max,
      value: this.value,
      bufferValue: this.bufferValue,
      playing: this.playing,
    };

    super.attach(control);

    if (this.isConnected) {
      for (const event of MEDIA_EVENTS) {
        control.addEventListener(event, this.#syncMedia);
      }
    }

    this.#syncMedia();
    this.requestUpdate();
  }

  /** @inheritdoc */
  override detach(): void {
    if (this.control instanceof HTMLMediaElement) {
      for (const event of MEDIA_EVENTS) {
        this.control.removeEventListener(event, this.#syncMedia);
      }
    }

    this.#finishPointer(false);
    this.#keyboardChanged = false;
    this.#keyboardKeys.clear();

    super.detach();

    if (this.#standaloneState) {
      Object.assign(this, this.#standaloneState);
      this.#standaloneState = undefined;
    }

    if (this.ariaValueText === this.#generatedValueText) {
      this.ariaValueText = null;
    }

    this.#generatedValueText = undefined;
    this.#mediaError = null;
    this._mediaUnavailable = !!this.htmlFor;

    this.requestUpdate();
  }

  /** @inheritdoc */
  override connectedCallback(): void {
    super.connectedCallback();

    this.addEventListener("pointerdown", this.#pointerDown);
    this.addEventListener("pointermove", this.#pointerMove);
    this.addEventListener("pointerup", this.#pointerUp);
    this.addEventListener("lostpointercapture", this.#pointerCancel);
    this.addEventListener("pointercancel", this.#pointerCancel);
    this.addEventListener("keydown", this.#keyDown);
    this.addEventListener("keyup", this.#keyUp);
    this.addEventListener("blur", this.#keyUp);

    this.#motionQuery = matchMedia("(prefers-reduced-motion)");
    this.#motionQuery.addEventListener("change", this.#motionChanged);
    this.updateComplete.then(() => {
      if (!this.isConnected) return;
      if (this._track) this.#resize.observe(this._track);
      if (this._handle) this.#resize.observe(this._handle);
      if (this._metrics) this.#resize.observe(this._metrics);
      if (this._trackMetrics) this.#resize.observe(this._trackMetrics);
      if (this._gapMetrics) this.#resize.observe(this._gapMetrics);
      this.#measure();
    });
  }

  /** @inheritdoc */
  override disconnectedCallback(): void {
    this.#finishPointer(false);
    this.#keyboardChanged = false;
    this.#keyboardKeys.clear();
    this._pointerFocused = false;

    this.removeEventListener("pointerdown", this.#pointerDown);
    this.removeEventListener("pointermove", this.#pointerMove);
    this.removeEventListener("pointerup", this.#pointerUp);
    this.removeEventListener("lostpointercapture", this.#pointerCancel);
    this.removeEventListener("pointercancel", this.#pointerCancel);
    this.removeEventListener("keydown", this.#keyDown);
    this.removeEventListener("keyup", this.#keyUp);
    this.removeEventListener("blur", this.#keyUp);

    this.#motionQuery?.removeEventListener("change", this.#motionChanged);

    super.disconnectedCallback();
  }

  /** @inheritdoc */
  protected override firstUpdated(changed: PropertyValues<this>): void {
    super.firstUpdated(changed);
    this._focusRing?.attach(this);
  }

  /** @inheritdoc */
  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);

    this.#updateMediaBinding(changed);
    this.#validateProperties(changed);

    // Finish invalid interactions and sync animation before rendering to avoid an extra update.
    if (this.#interactionDisabled || this.max <= this.min) {
      this.#finishPointer(false);
      this.#keyboardChanged = false;
      this.#keyboardKeys.clear();
    }

    this.#syncAnimation();
  }

  /** @inheritdoc */
  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.#updateAccessibility();
  }

  /** @inheritdoc */
  protected override render(): unknown {
    const fraction = this.#fraction(this.#displayValue);
    const activeWidth = Math.max(0, fraction * this.#width - this.#handleWidth / 2 - this.#gap);
    const amplitude = this.variant === "wavy" ? (this.#amplitude.value ?? 0) : 0;
    const pathWidth =
      this.#wavelength > 0 ? (Math.ceil(this.#width / this.#wavelength) + 2) * this.#wavelength : this.#width;
    const wave = linearWavyPath({
      width: pathWidth,
      strokeWidth: this.#strokeWidth,
      configuredAmplitude: this.#configuredAmplitude,
      amplitude,
      wavelength: this.#wavelength,
    });

    return html`
      <div
        class=${this._pointerFocused ? "track pointer-focused" : "track"}
        aria-hidden="true"
        style=${safeStyleMap({
          "--_seekbar-position": `${fraction * 100}%`,
          "--_seekbar-buffer": `${this.#fraction(this.bufferValue) * 100}%`,
          "--_seekbar-current-handle-width": `${this.#handleWidth}px`,
        })}
      >
        <div class="segments">
          <div class="remaining"></div>
          <div class="buffer"></div>
          <svg class="active" width=${activeWidth} height=${wave.height} viewBox=${`0 0 ${activeWidth} ${wave.height}`}>
            ${activeWidth > this.#strokeWidth
              ? svg`<path d=${wave.path} pathLength=${pathWidth} fill="none" stroke="currentColor"
                  stroke-width=${this.#strokeWidth} stroke-linecap="round"
                  stroke-dasharray=${`${activeWidth - this.#strokeWidth} ${pathWidth}`}
                  stroke-dashoffset=${-this.#offset - this.#strokeWidth / 2}
                  transform=${`translate(${-this.#offset} 0)`} />`
              : svg`<rect width=${activeWidth} height=${this.#strokeWidth} y=${(wave.height - this.#strokeWidth) / 2}
                  rx=${this.#strokeWidth / 2} fill="currentColor" />`}
          </svg>
        </div>
        <div class=${this.#pointerId !== undefined ? "thumb dragging" : "thumb"}>
          <div class="label" aria-hidden="true"><span class="label-text">${this.#labelText}</span></div>
          <div class="handle"></div>
          <m3e-focus-ring class="focus-ring" ?disabled=${this.#interactionDisabled}></m3e-focus-ring>
        </div>
      </div>
      <div class="metrics" aria-hidden="true"></div>
      <div class="track-metrics" aria-hidden="true"></div>
      <div class="gap-metrics" aria-hidden="true"></div>
    `;
  }

  /** @private */
  #updateMediaBinding(changed: PropertyValues<this>): void {
    if (!changed.has("htmlFor")) return;

    // The initial null value must not detach a control attached before the first update.
    if (
      this.control &&
      this.htmlFor !== this.control.id &&
      (this.htmlFor !== null || changed.get("htmlFor") !== undefined)
    ) {
      this.detach();
    }

    if (this.control instanceof HTMLMediaElement) this.#syncMedia();
    else this._mediaUnavailable = !!this.htmlFor;
  }

  /** @private */
  #validateProperties(changed: PropertyValues<this>): void {
    for (const key of ["min", "max", "step", "value", "bufferValue"] as const) {
      if (changed.has(key) && !Number.isFinite(this[key])) {
        console.warn(`M3eSeekbarElement: ${key} must be a finite number.`);
        this[key] = key === "max" ? 100 : key === "step" ? 1 : 0;
      }
    }

    if (this.step < 0) {
      console.warn("M3eSeekbarElement: step must be nonnegative.");
      this.step = 1;
    }

    if (!isSeekbarVariant(this.variant)) {
      console.warn("M3eSeekbarElement: variant must be flat or wavy.");
      this.variant = "flat";
    }
  }

  /** @private */
  #updateAccessibility(): void {
    this.ariaValueMin = String(this.min);
    this.ariaValueMax = String(Math.max(this.min, this.max));
    this.ariaValueNow = String(this.#displayValue);
    this.ariaOrientation = "horizontal";
    this.ariaDisabled = this.#interactionDisabled ? "true" : null;

    if (this._mediaUnavailable) {
      if (!this.disabled) this.#unavailableTabIndex ??= this.getAttribute("tabindex") ?? "0";
      this.removeAttribute("tabindex");
    } else if (!this.disabled && this.#unavailableTabIndex !== undefined) {
      this.setAttribute("tabindex", this.#unavailableTabIndex);
      this.#unavailableTabIndex = undefined;
    }

    this.#updateMediaValueText();
  }

  /** @private */
  readonly #syncMedia = (): void => {
    const media = this.control;
    if (!(media instanceof HTMLMediaElement)) return;

    const available = Number.isFinite(media.duration) && media.duration > 0 && !media.error;
    this._mediaUnavailable = !available;
    this.min = 0;
    this.max = available ? media.duration : 0;
    this.playing =
      available &&
      !media.paused &&
      !media.ended &&
      !media.seeking &&
      media.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA;

    if (!this.seeking) {
      this.value = available ? this.#clamp(media.currentTime) : 0;
    }

    this.bufferValue = 0;

    for (let i = 0; available && i < media.buffered.length; i++) {
      if (media.buffered.start(i) <= media.currentTime && media.buffered.end(i) >= media.currentTime) {
        this.bufferValue = this.#clamp(media.buffered.end(i));
        break;
      }
    }

    if (media.error && media.error !== this.#mediaError) {
      console.warn("M3eSeekbarElement: unable to load media.", media.error);
    }

    this.#mediaError = media.error;
    this.#updateMediaValueText();
  };

  /** @private */
  #updateMediaValueText(): void {
    if (
      this.control instanceof HTMLMediaElement &&
      (this.ariaValueText === null || this.ariaValueText === this.#generatedValueText)
    ) {
      this.#generatedValueText = `${this.#formatTime(this.#displayValue)} / ${this.#formatTime(this.max)}`;
      this.ariaValueText = this.#generatedValueText;
    }
  }

  /** @private */
  #formatTime(value: number): string {
    const seconds = Math.floor(Math.max(0, value));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainder = String(seconds % 60).padStart(2, "0");
    return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${remainder}` : `${minutes}:${remainder}`;
  }

  /** @private */
  #commitMediaValue(): boolean {
    const media = this.control;
    if (media instanceof HTMLMediaElement) {
      if (!Number.isFinite(media.duration) || media.duration <= 0 || media.error) {
        this.#syncMedia();
        return false;
      }
      media.currentTime = this.#clamp(this.value);
      this.#syncMedia();
    }
    return true;
  }

  /** @private */
  #measure(): void {
    if (!this._track || !this._handle || !this._metrics || !this._trackMetrics || !this._gapMetrics) return;

    const waveStyle = getComputedStyle(this._metrics);
    const trackStyle = getComputedStyle(this._trackMetrics);
    const gapStyle = getComputedStyle(this._gapMetrics);
    this.#width = this._track.clientWidth;
    this.#strokeWidth = Number.parseFloat(trackStyle.width);
    this.#handleWidth = Number.parseFloat(getComputedStyle(this._handle).width);
    this.#gap = Number.parseFloat(gapStyle.width);
    this.#configuredAmplitude = Number.parseFloat(waveStyle.height);
    this.#wavelength = Number.parseFloat(waveStyle.width);

    this.requestUpdate();
  }

  /** @private */
  #syncAnimation(): void {
    const reduced = prefersReducedMotion();
    const active =
      this.variant === "wavy" &&
      this.playing &&
      !this.seeking &&
      !this.#interactionDisabled &&
      this.max > this.min &&
      this.#wavelength > 0;

    const target = active ? this.#configuredAmplitude : 0;
    const previous = this.#amplitude.value;

    if (reduced) {
      this.#amplitude.reset();
    }

    this.#amplitude.setTarget(target, performance.now() / 1000);

    if (
      this.isConnected &&
      !this.#offscreen.offscreen &&
      !reduced &&
      this.variant === "wavy" &&
      this.#wavelength > 0 &&
      (active || this.#amplitude.animating)
    ) {
      this.#animation.start();
    } else {
      this.#animation.stop();
    }

    if (previous !== this.#amplitude.value) {
      this.requestUpdate();
    }
  }

  /** @private */
  #clamp(value: number): number {
    return Math.max(this.min, Math.min(Math.max(this.min, this.max), value));
  }

  /** @private */
  #fraction(value: number): number {
    return this.max > this.min ? (this.#clamp(value) - this.min) / (this.max - this.min) : 0;
  }

  /** @private */
  #addIncrement(value: number, increment: number, step: number): number {
    const decimalPlaces = (number: number): number => {
      const [coefficient, exponent = "0"] = number.toString().split("e");
      return Math.max(0, (coefficient.split(".")[1]?.length ?? 0) - Number(exponent));
    };
    const result = value + increment;
    const precision = Math.max(decimalPlaces(value), decimalPlaces(step));
    return precision <= 100 ? Number(result.toFixed(precision)) : result;
  }

  /** @private */
  #valueFromPoint(e: PointerEvent): number {
    const bounds = this._track!.getBoundingClientRect();
    let fraction = bounds.width > 0 ? (e.clientX - bounds.left) / bounds.width : 0;

    if (this[directionality].direction === "rtl") {
      fraction = 1 - fraction;
    }

    const value = this.min + Math.max(0, Math.min(1, fraction)) * (this.max - this.min);
    if (fraction >= 1) return this.max;
    if (!(this.step > 0)) return this.#clamp(value);

    const snapped = this.min + Math.round((value - this.min) / this.step) * this.step;
    return this.#clamp(Number.parseFloat(snapped.toPrecision(12)));
  }

  /** @private */
  #setUserValue(value: number): boolean {
    value = this.#clamp(value);

    if (value === (this._preview ?? this.#clamp(this.value))) {
      return false;
    }

    if (!this.dispatchEvent(new Event("beforeinput", { bubbles: true, composed: true, cancelable: true }))) {
      return false;
    }

    if (this.#pointerId !== undefined) {
      this._preview = value;
    }

    this.#settingUserValue = true;
    try {
      this.value = value;
    } finally {
      this.#settingUserValue = false;
    }
    this.ariaValueNow = String(value);
    this.#updateMediaValueText();

    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));

    return true;
  }

  /** @private */
  #seekFromPoint(e: PointerEvent): void {
    const value = this.#valueFromPoint(e);
    if (value === this.#pointerValue) return;

    this.#pointerValue = value;
    this.#setUserValue(value);
  }

  /** @private */
  readonly #pointerDown = (e: PointerEvent): void => {
    if (
      this.#interactionDisabled ||
      this.max <= this.min ||
      this.#pointerId !== undefined ||
      e.button !== 0 ||
      !this._track
    ) {
      return;
    }

    this.#keyUp();
    this._pointerFocused = true;

    this.focus();
    this._focusRing?.hide();
    this.#pointerId = e.pointerId;
    this.#startValue = this.#clamp(this.value);
    this.#cancelValue = this.#startValue;
    this._preview = this.#startValue;

    this.setPointerCapture(e.pointerId);
    this.#seekFromPoint(e);
  };

  /** @private */
  readonly #pointerMove = (e: PointerEvent): void => {
    if (e.pointerId === this.#pointerId && !this.#interactionDisabled) {
      this.#seekFromPoint(e);
    }
  };

  /** @private */
  readonly #pointerUp = (e: PointerEvent): void => {
    if (e.pointerId !== this.#pointerId) return;
    this.#seekFromPoint(e);
    this.#finishPointer(true);
  };

  /** @private */
  readonly #pointerCancel = (e: PointerEvent): void => {
    if (e.pointerId === this.#pointerId) this.#finishPointer(false);
  };

  /** @private */
  #finishPointer(commit: boolean): void {
    if (this.#pointerId === undefined) return;

    const pointerId = this.#pointerId;
    const value = this.#displayValue;
    this.#pointerId = undefined;
    this.#pointerValue = undefined;
    this._preview = undefined;

    if (this.hasPointerCapture(pointerId)) {
      this.releasePointerCapture(pointerId);
    }

    if (commit) {
      this.value = value;
      this.ariaValueNow = String(value);

      if (value !== this.#startValue && this.#commitMediaValue()) {
        this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
      } else {
        this.#syncMedia();
      }
    } else {
      if (this.control instanceof HTMLMediaElement) {
        this.#syncMedia();
      } else {
        this.value = this.#clamp(this.#cancelValue);
      }
      this.ariaValueNow = String(this.#clamp(this.value));
    }
  }

  /** @private */
  readonly #keyDown = (e: KeyboardEvent): void => {
    if (this.#interactionDisabled || this.#pointerId !== undefined) return;
    this._pointerFocused = false;

    if ((e.key === " " || e.key === "Enter") && !e.altKey && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      return;
    }

    if (this.max <= this.min) return;

    const step = this.step > 0 ? this.step : 1;
    const ascending = this[directionality].direction === "ltr";

    let value = this.#clamp(this.value);
    let increment = 0;
    switch (e.key) {
      case "Home":
        value = this.min;
        break;
      case "End":
        value = this.max;
        break;
      case "ArrowRight":
        increment = ascending ? step : -step;
        break;
      case "ArrowLeft":
        increment = ascending ? -step : step;
        break;
      case "ArrowUp":
        increment = step;
        break;
      case "ArrowDown":
        increment = -step;
        break;
      case "PageUp":
        increment = step * 10;
        break;
      case "PageDown":
        increment = -step * 10;
        break;
      default:
        return;
    }
    e.preventDefault();
    this.#keyboardKeys.add(e.key);
    if (increment !== 0) value = this.#addIncrement(value, increment, step);
    this.#keyboardChanged = this.#setUserValue(value) || this.#keyboardChanged;
    this.requestUpdate();
  };

  /** @private */
  readonly #keyUp = (e?: Event): void => {
    if (e?.type === "blur") {
      this._pointerFocused = false;
    }

    if (e instanceof KeyboardEvent) {
      if (!this.#keyboardKeys.delete(e.key) || this.#keyboardKeys.size > 0) return;
    } else {
      this.#keyboardKeys.clear();
    }

    if (!this.#keyboardChanged) return;

    this.#keyboardChanged = false;

    if (this.#commitMediaValue()) {
      this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    }

    this.requestUpdate();
  };
}

declare global {
  interface HTMLElementTagNameMap {
    "m3e-seekbar": M3eSeekbarElement;
  }
}
