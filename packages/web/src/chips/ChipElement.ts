import { css, CSSResultGroup, html, LitElement, nothing, PropertyValues, unsafeCSS } from "lit";
import { property, query } from "lit/decorators.js";

import {
  AttachInternals,
  customElement,
  DeferredPromise,
  DesignToken,
  getTextContent,
  hasAssignedNodes,
  isDisabledInteractiveMixin,
  isDisabledMixin,
  isInteractionDisabled,
  isLinkButtonMixin,
  M3eElevationElement,
  M3eFocusRingElement,
  M3eRippleElement,
  M3eStateLayerElement,
  PressedController,
  renderPseudoLink,
  setCustomEnumState,
  setCustomState,
  SlotContentController,
  SuppressInitialAnimation,
} from "@m3e/web/core";

import { ChipAppearance, isChipAppearance } from "./ChipAppearance";
import { ChipVariant, isChipVariant } from "./ChipVariant";

/**
 * A non-interactive chip used to convey small pieces of information.
 *
 * @description
 * The `m3e-chip` component establishes the foundational structure for chips. It supports expressive styling,
 * accessible interaction, and flexible content projection, aligning with Material 3 guidelines. Appearance
 * variants include `elevated` and `outlined`, enabling visual differentiation and contextual emphasis.
 *
 * @example
 * Group non-interactive chips in a chip set.
 *
 * ```html
 * <m3e-chip-set>
 *   <m3e-chip>Confidential</m3e-chip>
 *   <m3e-chip>Draft</m3e-chip>
 *   <m3e-chip>Finance</m3e-chip>
 *   <m3e-chip>Presentation</m3e-chip>
 * </m3e-chip-set>
 * ```
 *
 * @example
 * Choose the `outlined` (default) or `elevated` variant.
 *
 * ```html
 * <m3e-chip>Outlined</m3e-chip>
 * <m3e-chip variant="elevated">Elevated</m3e-chip>
 * ```
 *
 * @example
 * Use the baseline appearance for the original chip styling.
 *
 * ```html
 * <m3e-chip>Expressive</m3e-chip>
 * <m3e-chip appearance="baseline">Baseline</m3e-chip>
 * ```
 *
 * @example
 * Place an icon before the Finance chip's text with the `icon` slot.
 *
 * ```html
 * <m3e-chip>
 *   <m3e-icon slot="icon" name="finance"></m3e-icon>
 *   Finance
 * </m3e-chip>
 * ```
 *
 * @tag m3e-chip
 *
 * @slot - Renders the label of the chip.
 * @slot icon - Renders an icon before the chip's label.
 * @slot trailing-icon - Renders an icon after the chip's label.
 *
 * @attr value - A string representing the value of the chip.
 * @attr variant - The appearance variant of the chip.
 * @attr appearance - The visual treatment of the chip.
 *
 * @cssprop --m3e-chip-container-shape - Border radius of the chip container.
 * @cssprop --m3e-chip-container-shape-family - Corner family applied to all corners of the chip container.
 * @cssprop --m3e-chip-container-shape-family-start-start - Corner family of the block-start, inline-start corner.
 * @cssprop --m3e-chip-container-shape-family-start-end - Corner family of the block-start, inline-end corner.
 * @cssprop --m3e-chip-container-shape-family-end-start - Corner family of the block-end, inline-start corner.
 * @cssprop --m3e-chip-container-shape-family-end-end - Corner family of the block-end, inline-end corner.
 * @cssprop --m3e-chip-container-height - Base height of the chip container before density adjustment.
 * @cssprop --m3e-chip-label-text-font-size - Font size of the chip label text.
 * @cssprop --m3e-chip-label-text-font-weight - Font weight of the chip label text.
 * @cssprop --m3e-chip-label-text-line-height - Line height of the chip label text.
 * @cssprop --m3e-chip-label-text-tracking - Letter spacing of the chip label text.
 * @cssprop --m3e-chip-label-text-color - Label text color in default state.
 * @cssprop --m3e-chip-icon-color - Icon color in default state.
 * @cssprop --m3e-chip-icon-size - Font size of leading/trailing icons.
 * @cssprop --m3e-chip-spacing - Horizontal gap between chip content elements.
 * @cssprop --m3e-chip-padding-start - Default start padding when no icon is present.
 * @cssprop --m3e-chip-padding-end - Default end padding when no trailing icon is present.
 * @cssprop --m3e-chip-with-icon-padding-start - Start padding when leading icon is present.
 * @cssprop --m3e-chip-with-icon-padding-end - End padding when trailing icon is present.
 * @cssprop --m3e-elevated-chip-container-color - Background color for elevated variant.
 * @cssprop --m3e-elevated-chip-elevation - Elevation level for elevated variant.
 * @cssprop --m3e-elevated-chip-hover-elevation - Elevation level on hover.
 * @cssprop --m3e-outlined-chip-outline-thickness - Outline thickness for outlined variant.
 * @cssprop --m3e-outlined-chip-outline-color - Outline color for outlined variant.
 */
@customElement("m3e-chip")
export class M3eChipElement extends SuppressInitialAnimation(AttachInternals(LitElement)) {
  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
    :host {
      display: inline-flex;
      min-height: calc(var(--m3e-chip-container-height, 32px) + ${DesignToken.density.calc(-3)});
      vertical-align: middle;
      outline: none;
      -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
    }
    :host([hidden]) {
      display: none;
    }
    :host(:is(:state(--expressive), :--expressive)) {
      --_chip-container-shape: ${DesignToken.shape.corner.medium};
      --_chip-spacing: ${DesignToken.measurement.space50};
      --_chip-with-trailing-icon-padding: ${DesignToken.measurement.space50};
      --_chip-icon-color: ${DesignToken.color.onSurfaceVariant};
    }
    :host(
        :is(:state(--expressive), :--expressive):is(:state(--pressed), :--pressed):not(:disabled):not(
            [disabled-interactive]
          )
      )
      .base {
      border-radius: var(
        --m3e-chip-pressed-container-shape,
        var(--m3e-chip-container-shape, ${DesignToken.shape.corner.small})
      );
    }
    :host(:not(:is(:state(--no-animate), :--no-animate))) .base {
      transition: ${unsafeCSS(
        `background-color ${DesignToken.motion.duration.short4} ${DesignToken.motion.easing.standard}, border-radius ${DesignToken.motion.spring.fastEffects}`,
      )};
    }
    .base {
      box-sizing: border-box;
      vertical-align: middle;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      position: relative;
      width: 100%;
      border-radius: var(--m3e-chip-container-shape, var(--_chip-container-shape, ${DesignToken.shape.corner.small}));
      corner-start-start-shape: var(
        --m3e-chip-container-shape-family-start-start,
        var(--m3e-chip-container-shape-family, ${DesignToken.shape.family.startStart})
      );
      corner-start-end-shape: var(
        --m3e-chip-container-shape-family-start-end,
        var(--m3e-chip-container-shape-family, ${DesignToken.shape.family.startEnd})
      );
      corner-end-start-shape: var(
        --m3e-chip-container-shape-family-end-start,
        var(--m3e-chip-container-shape-family, ${DesignToken.shape.family.endStart})
      );
      corner-end-end-shape: var(
        --m3e-chip-container-shape-family-end-end,
        var(--m3e-chip-container-shape-family, ${DesignToken.shape.family.endEnd})
      );
      font-size: var(--m3e-chip-label-text-font-size, ${DesignToken.typescale.standard.label.large.fontSize});
      font-weight: var(--m3e-chip-label-text-font-weight, ${DesignToken.typescale.standard.label.large.fontWeight});
      line-height: var(--m3e-chip-label-text-line-height, ${DesignToken.typescale.standard.label.large.lineHeight});
      letter-spacing: var(--m3e-chip-label-text-tracking, ${DesignToken.typescale.standard.label.large.tracking});
    }
    :host(:not(m3e-chip):not(:disabled):not([disabled-interactive])) {
      cursor: pointer;
    }
    :host(:not(m3e-chip):not(:disabled)[disabled-interactive]) {
      cursor: not-allowed;
    }
    :host(:not(m3e-chip):not(:disabled):not([disabled-interactive])) .base {
      -webkit-user-select: none;
      user-select: none;
    }
    :host(:not(m3e-chip):not(:disabled):not([disabled-interactive]):not([href])) .base {
      -webkit-touch-callout: none;
    }
    .touch {
      position: absolute;
      height: 100%;
      min-height: 48px;
      left: 0;
      right: 0;
      top: 50%;
      transform: translateY(-50%);
    }
    .wrapper {
      width: 100%;
      overflow: hidden;
      display: inline-flex;
      align-items: center;
      column-gap: var(--m3e-chip-spacing, var(--_chip-spacing, ${DesignToken.measurement.space100}));
    }
    .label {
      flex: 1 1 auto;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      text-box: trim-both text;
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
    :host(:is(:state(--elevated), :--elevated)) .base {
      background-color: var(--m3e-elevated-chip-container-color, ${DesignToken.color.surfaceContainerLow});

      --m3e-elevation-level: var(--m3e-elevated-chip-elevation, ${DesignToken.elevation.level1});
      --m3e-elevation-hover-level: var(--m3e-elevated-chip-hover-elevation, ${DesignToken.elevation.level2});
      --m3e-elevation-focus-level: var(--m3e-elevated-chip-elevation, ${DesignToken.elevation.level1});
      --m3e-elevation-pressed-level: var(--m3e-elevated-chip-elevation, ${DesignToken.elevation.level1});
    }
    :host(:is(:state(--outlined), :--outlined)) .base {
      outline-width: var(--m3e-outlined-chip-outline-thickness, 1px);
      outline-style: solid;
      outline-offset: calc(0px - var(--m3e-outlined-chip-outline-thickness, 1px));
    }
    :host(:not(:disabled):not([disabled-interactive]):is(:state(--outlined), :--outlined)) .base {
      outline-color: var(--m3e-outlined-chip-outline-color, ${DesignToken.color.outlineVariant});
    }
    :host(:disabled:is(:state(--outlined), :--outlined)) .base,
    :host([disabled-interactive]:is(:state(--outlined), :--outlined)) .base {
      outline-color: color-mix(
        in srgb,
        var(--m3e-outlined-chip-disabled-outline-color, ${DesignToken.color.onSurface})
          var(--m3e-outlined-chip-disabled-outline-opacity, 12%),
        transparent
      );
    }
    :host(:is(:state(--with-icon), :--with-icon)) .wrapper {
      padding-inline-start: var(--m3e-chip-with-icon-padding-start, ${DesignToken.measurement.space100});
    }
    :host(:not(:is(:state(--with-icon), :--with-icon))) .wrapper {
      padding-inline-start: var(--m3e-chip-padding-start, var(--_chip-padding, ${DesignToken.measurement.space200}));
    }
    :host(:is(:state(--with-trailing-icon), :--with-trailing-icon)) .wrapper {
      padding-inline-end: var(
        --m3e-chip-with-icon-padding-end,
        var(--_chip-with-trailing-icon-padding, ${DesignToken.measurement.space100})
      );
    }
    :host(:not(:is(:state(--with-trailing-icon), :--with-trailing-icon))) .wrapper {
      padding-inline-end: var(--m3e-chip-padding-end, var(--_chip-padding, ${DesignToken.measurement.space200}));
    }
    ::slotted([slot="icon"]),
    ::slotted([slot="trailing-icon"]) {
      flex: none;
      width: 1em;
      font-size: var(--m3e-chip-icon-size, 18px) !important;
    }
    :host(:not(:disabled):not([disabled-interactive]):not([selected])) .base {
      color: var(--m3e-chip-label-text-color, ${DesignToken.color.onSurface});
    }
    :host(:not(:disabled):not([disabled-interactive]):not([selected])) ::slotted([slot="icon"]),
    :host(:not(:disabled):not([disabled-interactive]):not([selected])) ::slotted([slot="trailing-icon"]) {
      color: var(--m3e-chip-icon-color, var(--_chip-icon-color, ${DesignToken.color.primary}));
    }
    :host(:disabled) .base,
    :host([disabled-interactive]) .base {
      color: color-mix(
        in srgb,
        var(--m3e-chip-disabled-label-text-color, ${DesignToken.color.onSurface})
          var(--m3e-chip-disabled-label-text-opacity, 38%),
        transparent
      );
    }
    :host(:disabled) ::slotted([slot="icon"]),
    :host([disabled-interactive]) ::slotted([slot="icon"]),
    :host(:disabled) ::slotted([slot="trailing-icon"]),
    :host([disabled-interactive]) ::slotted([slot="trailing-icon"]) {
      color: color-mix(
        in srgb,
        var(--m3e-chip-disabled-icon-color, ${DesignToken.color.onSurface}) var(--m3e-chip-disabled-icon-opacity, 38%),
        transparent
      );
    }
    :host(:is(:state(--elevated), :--elevated):disabled) .base,
    :host(:is(:state(--elevated), :--elevated)[disabled-interactive]) .base {
      background-color: color-mix(
        in srgb,
        var(--m3e-elevated-chip-disabled-container-color, ${DesignToken.color.onSurface})
          var(--m3e-elevated-chip-disabled-container-opacity, 12%),
        transparent
      );
      --m3e-elevation-level: var(--m3e-elevated-chip-disabled-elevation, ${DesignToken.elevation.level0});
    }
    @media (prefers-reduced-motion) {
      :host(:not(:is(:state(--no-animate), :--no-animate))) .base {
        transition: none;
      }
    }
    @media (forced-colors: active) {
      :host(:not(:is(:state(--no-animate), :--no-animate))) .base {
        transition: none;
      }
      :host(:not(:disabled):not([disabled-interactive]):not([selected])) .base,
      :host(:not(:disabled):not([disabled-interactive]):not([selected])) ::slotted([slot="icon"]),
      :host(:not(:disabled):not([disabled-interactive]):not([selected])) ::slotted([slot="trailing-icon"]) {
        color: CanvasText;
      }
      :host(:not(:disabled):not([disabled-interactive]):is(:state(--outlined), :--outlined)) .base {
        outline-color: CanvasText;
      }
      :host(:disabled) .base,
      :host([disabled-interactive]) .base,
      :host(:disabled) ::slotted([slot="icon"]),
      :host([disabled-interactive]) ::slotted([slot="icon"]),
      :host(:disabled) ::slotted([slot="trailing-icon"]),
      :host([disabled-interactive]) ::slotted([slot="trailing-icon"]) {
        color: GrayText;
      }
      :host(:disabled:is(:state(--outlined), :--outlined)) .base,
      :host([disabled-interactive]:is(:state(--outlined), :--outlined)) .base {
        outline-color: GrayText;
      }
    }
  `;

  /** @private */ @query(".elevation") private readonly _elevation?: M3eElevationElement;
  /** @private */ @query(".focus-ring") private readonly _focusRing?: M3eFocusRingElement;
  /** @private */ @query(".state-layer") private readonly _stateLayer?: M3eStateLayerElement;
  /** @private */ @query(".ripple") private readonly _ripple?: M3eRippleElement;

  /** @private */ #value?: string;
  /** @private */ #textContent = "";
  /** @private */ readonly #valueReady = new DeferredPromise();

  constructor() {
    super();
    new SlotContentController(this, {
      slot: () => this.shadowRoot?.querySelector(".label > slot:not([name])"),
      config: { childList: true, subtree: true, characterData: true },
      callback: (slot) => {
        this.#textContent = slot ? getTextContent(slot) : "";
        this.#valueReady.resolve();
      },
    });
    if (this.localName !== "m3e-chip") {
      new PressedController(this, {
        isPressedKey: (key) => this.localName !== "m3e-input-chip" && (key === " " || key === "Enter"),
        minPressedDuration: 225,
        callback: (pressed) =>
          setCustomState(
            this,
            "--pressed",
            pressed && !(isDisabledMixin(this) && this.disabled) && !isInteractionDisabled(this),
          ),
      });
    }
  }

  /**
   * The appearance variant of the chip.
   * @default "outlined"
   */
  @property({ reflect: true, useDefault: true }) variant: ChipVariant = "outlined";

  /**
   * The visual treatment of the chip.
   * @default "expressive"
   */
  @property({ reflect: true, useDefault: true }) appearance: ChipAppearance = "expressive";

  /** A string representing the value of the chip. */
  @property() get value() {
    return this.#value ?? this.#textContent;
  }
  set value(value: string) {
    this.#value = value;
  }

  /** The textual label of the chip. */
  get label() {
    return this.#textContent;
  }

  /** Returns a `Promise` that resolves when the value is ready. */
  get valueReady(): Promise<void> {
    return this.#valueReady.ready;
  }

  /** @inheritdoc */
  override connectedCallback(): void {
    super.connectedCallback();
    this.#applyVariant();
    this.#applyAppearance();
  }

  /** @inheritdoc */
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    setCustomState(this, "--pressed", false);
  }

  /** @inheritdoc */
  protected override firstUpdated(_changedProperties: PropertyValues): void {
    super.firstUpdated(_changedProperties);

    if (this.role === "listitem") {
      this.removeAttribute("tabindex");
    }

    [this._elevation, this._focusRing, this._stateLayer, this._ripple].forEach((x) => {
      if (!x?.htmlFor) {
        x?.attach(this);
      }
    });
  }

  /** @inheritdoc */
  protected override willUpdate(_changedProperties: PropertyValues<this>): void {
    super.willUpdate(_changedProperties);

    if (_changedProperties.has("value")) {
      this.#valueReady.resolve();
    }

    if (_changedProperties.has("variant")) {
      this.#applyVariant();
    }
    if (_changedProperties.has("appearance")) {
      this.#applyAppearance();
    }
  }

  /** @inheritdoc */
  protected override render(): unknown {
    const disabled = !isDisabledMixin(this) || this.disabled;
    const disabledInteractive = isDisabledInteractiveMixin(this) && this.disabledInteractive;

    return html`<div class="base">
      <m3e-elevation class="elevation" ?disabled="${disabled || disabledInteractive}"></m3e-elevation>
      <m3e-state-layer class="state-layer" ?disabled="${disabled || disabledInteractive}"></m3e-state-layer>
      <m3e-focus-ring class="focus-ring" ?disabled="${disabled}"></m3e-focus-ring>
      <m3e-ripple class="ripple" ?disabled="${disabled || disabledInteractive}"></m3e-ripple>
      <div class="touch" aria-hidden="true"></div>
      ${isLinkButtonMixin(this) ? this[renderPseudoLink]() : nothing}
      <div class="wrapper">${this.#renderContent()}</div>
    </div>`;
  }

  /** @private */
  #applyVariant(): void {
    if (!isChipVariant(this.variant)) {
      this.variant = "outlined";
    }
    setCustomEnumState(this, this.variant, "elevated", "outlined");
  }

  /** @private */
  #applyAppearance(): void {
    if (!isChipAppearance(this.appearance)) {
      this.appearance = "expressive";
    }
    setCustomEnumState(this, this.appearance, "baseline", "expressive");
  }

  /** @private */
  #renderContent(): unknown {
    return html`${this._renderIcon()}
      <div class="label">${this._renderSlot()}</div>
      ${this._renderTrailingIcon()}`;
  }

  /** @internal */
  protected _renderIcon(): unknown {
    return html`<slot name="icon" aria-hidden="true" @slotchange=${this.#handleIconSlotChange}></slot>`;
  }

  /** @internal */
  protected _renderTrailingIcon(): unknown {
    return html`<slot
      name="trailing-icon"
      aria-hidden="true"
      @slotchange=${this.#handleTrailingIconSlotChange}
    ></slot>`;
  }

  /** @internal */
  protected _renderSlot(): unknown {
    return html`<slot></slot>`;
  }

  /** @private */
  #handleIconSlotChange(e: Event): void {
    setCustomState(this, "--with-icon", hasAssignedNodes(<HTMLSlotElement>e.target));
  }

  /** @private */
  #handleTrailingIconSlotChange(e: Event): void {
    setCustomState(this, "--with-trailing-icon", hasAssignedNodes(<HTMLSlotElement>e.target));
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "m3e-chip": M3eChipElement;
  }
}
