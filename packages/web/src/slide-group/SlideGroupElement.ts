import { css, CSSResultGroup, html, LitElement, nothing, PropertyValues } from "lit";
import { property, query, state } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";

import { customElement, debounce, ReconnectedCallback, ResizeController } from "@m3e/web/core";
import { DirectionalityController } from "@m3e/web/core/bidi";
import { LocaleController, TranslationController } from "@m3e/web/core/i18n";

import "@m3e/web/icon-button";

import { defaultSlideGroupMessages } from "./SlideGroupMessages";

/**
 * Presents pagination controls used to scroll overflowing content.
 *
 * @description
 * The `m3e-slide-group` component presents directional pagination controls for navigating overflowing content.
 * It orchestrates scrollable layouts with expressive slot-based icons and adaptive orientation, revealing navigation
 * affordances only when content exceeds a defined threshold.  It supports both horizontal and vertical flows, and
 * encodes accessibility through customizable labels and interaction states.
 *
 * @example
 * Place content inside a slide group; pagination controls appear when it overflows.
 *
 * ```html
 * <m3e-slide-group>
 *   <div>Item 1</div>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-slide-group>
 * ```
 *
 * @example
 * Use `vertical` to orient the slide group vertically.
 *
 * ```html
 * <m3e-slide-group vertical>
 *   <div>Item 1</div>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-slide-group>
 * ```
 *
 * @tag m3e-slide-group
 *
 * @slot - Renders the content to paginate.
 * @slot next-icon - Renders the icon to present for the next button.
 * @slot prev-icon - Renders the icon to present for the previous button.
 *
 * @attr disabled - Whether scroll buttons are disabled.
 * @attr next-page-label - The accessible label given to the button used to move to the previous page.
 * @attr previous-page-label - The accessible label given to the button used to move to the next page.
 * @attr threshold - A value, in pixels, indicating the scroll threshold at which to begin showing pagination controls.
 * @attr vertical - Whether content is oriented vertically.
 *
 * @cssprop --m3e-slide-group-button-icon-size - Sets icon size for scroll buttons; overrides default small icon size.
 * @cssprop --m3e-slide-group-button-size - Defines scroll button size; used for width (horizontal) or height (vertical).
 * @cssprop --m3e-slide-group-divider-top - Adds top border to content container for visual separation.
 * @cssprop --m3e-slide-group-divider-bottom - Adds bottom border to content container for visual separation.
 */
@customElement("m3e-slide-group")
export class M3eSlideGroupElement extends ReconnectedCallback(LitElement) {
  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
    :host {
      display: flex;
      flex-wrap: nowrap;
    }
    :host([hidden]) {
      display: none;
    }
    :host([vertical]) {
      flex-direction: column;
    }
    .prev-button,
    .next-button {
      flex: none;
      --m3e-icon-button-small-shape-round: 0px;
      --m3e-icon-button-small-shape-square: 0px;
      --m3e-icon-button-small-shape-pressed-morph: 0px;
      --m3e-focus-ring-visibility: hidden;
    }
    ::slotted(prev-icon),
    ::slotted(next-icon),
    .icon {
      width: 1em;
      font-size: var(--m3e-slide-group-button-icon-size, var(--m3e-icon-button-small-icon-size, 24px)) !important;
    }
    :host(:not([vertical])) .prev-button,
    :host(:not([vertical])) .next-button {
      --m3e-icon-button-small-container-height: 100%;
      width: var(--m3e-slide-group-button-size, 40px);
    }
    :host([vertical]) .prev-button,
    :host([vertical]) .next-button {
      width: unset;
      --m3e-icon-button-small-container-height: var(--m3e-slide-group-button-size, 40px);
    }
    :host([vertical]) .prev-button .icon,
    :host([vertical]) .next-button .icon {
      transform: rotate(90deg);
    }
    .content {
      contain: layout style;
      flex: 1 1 auto;
      display: inherit;
      flex-wrap: inherit;
      flex-direction: inherit;
      position: relative;
      border-top: var(--m3e-slide-group-divider-top);
      border-bottom: var(--m3e-slide-group-divider-bottom);
      scrollbar-width: none;
    }
    .content::-webkit-scrollbar {
      display: none;
    }
    :host([vertical]) .content {
      overflow-x: hidden;
      overflow-y: auto;
    }
    :host(:not([vertical])) .content {
      overflow-x: auto;
      overflow-y: hidden;
    }
  `;

  /** @private */ private static __rtlScrollType?: "default" | "negative" | "reverse";

  /** @private */ readonly #directionality = new DirectionalityController(this);
  /** @private */ readonly #translation = new TranslationController(this, new LocaleController(this), "slideGroup", {
    language: "en",
    messages: defaultSlideGroupMessages,
  });
  /** @private */ #directionalitySubscription?: () => void;

  /** @private */
  readonly #resizeController = new ResizeController(this, {
    target: null,
    callback: () => this._updatePaging(),
  });

  /** @private */ readonly #observedContent = new Set<HTMLElement>();

  /** @internal A reference to the container used to scroll content. */
  @query(".content") scrollContainer!: HTMLElement;

  /** @private */
  @query("slot:not([name])") private readonly _contentSlot!: HTMLSlotElement;

  /** @private */ @state() private _canPage = false;
  /** @private */ @state() private _canPageStart = false;
  /** @private */ @state() private _canPageEnd = false;

  /**
   * Whether scroll buttons are disabled.
   * @default false
   */
  @property({ type: Boolean, reflect: true }) disabled = false;

  /**
   * Whether content is oriented vertically.
   * @default false
   */
  @property({ type: Boolean, reflect: true }) vertical = false;

  /**
   * A value, in pixels, indicating the scroll threshold at which to begin showing pagination controls.
   * @default 0
   */
  @property({ type: Number }) threshold = 0;

  /**
   * The accessible label given to the button used to move to the previous page.
   * @default "Previous page"
   */
  @property({ attribute: "previous-page-label" })
  get previousPageLabel(): string {
    return this.#translation.message("previousPage");
  }
  set previousPageLabel(value: string | null) {
    this.#translation.setOverride("previousPage", value);
  }

  /**
   * The accessible label given to the button used to move to the next page.
   * @default "Next page"
   */
  @property({ attribute: "next-page-label" })
  get nextPageLabel(): string {
    return this.#translation.message("nextPage");
  }
  set nextPageLabel(value: string | null) {
    this.#translation.setOverride("nextPage", value);
  }

  /** @inheritdoc */
  override connectedCallback(): void {
    super.connectedCallback();
    this.#directionalitySubscription = this.#directionality.observe(() => {
      this.requestUpdate();
      this._updatePaging();
    });
  }

  /** @inheritdoc */
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#directionalitySubscription?.();
    this.#observedContent.clear();
  }

  /** @inheritdoc */
  override reconnectedCallback(): void {
    super.reconnectedCallback();
    this.#resizeController.observe(this.scrollContainer);
    this.#syncObservedContent();
  }

  /** @inheritdoc */
  protected override firstUpdated(_changedProperties: PropertyValues): void {
    super.firstUpdated(_changedProperties);
    this.#resizeController.observe(this.scrollContainer);
    this.#syncObservedContent();
  }

  /** @inheritdoc */
  protected override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    if (changedProperties.has("disabled") || changedProperties.has("vertical") || changedProperties.has("threshold")) {
      this._updatePaging();
    }
  }

  /** @inheritdoc */
  protected override render(): unknown {
    const prevButton = html`<m3e-icon-button
      class="prev-button"
      tabindex="-1"
      aria-label="${this.previousPageLabel}"
      lang="${ifDefined(this.#translation.language("previousPage"))}"
      ?disabled="${!this._canPageStart}"
      @click=${this.#pageStart}
    >
      <slot name="prev-icon">
        ${this.#directionality.direction === "ltr" || this.vertical
          ? html`<svg class="icon" viewBox="0 -960 960 960" fill="currentColor">
              <path d="M640-80 240-480l400-400 71 71-329 329 329 329-71 71Z" />
            </svg>`
          : html`<svg class="icon" viewBox="0 -960 960 960" fill="currentColor">
              <path d="m321-80-71-71 329-329-329-329 71-71 400 400L321-80Z" />
            </svg>`}
      </slot>
    </m3e-icon-button>`;

    const nextButton = html`<m3e-icon-button
      class="next-button"
      tabindex="-1"
      aria-label="${this.nextPageLabel}"
      lang="${ifDefined(this.#translation.language("nextPage"))}"
      ?disabled="${!this._canPageEnd}"
      @click=${this.#pageEnd}
    >
      <slot name="next-icon">
        ${this.#directionality.direction === "ltr" || this.vertical
          ? html`<svg class="icon" viewBox="0 -960 960 960" fill="currentColor">
              <path d="m321-80-71-71 329-329-329-329 71-71 400 400L321-80Z" />
            </svg>`
          : html`<svg class="icon" viewBox="0 -960 960 960" fill="currentColor">
              <path d="M640-80 240-480l400-400 71 71-329 329 329 329-71 71Z" />
            </svg>`}
      </slot>
    </m3e-icon-button>`;

    return html`${this._canPage ? prevButton : nothing}
      <div class="content" @scroll=${this._updatePaging}><slot @slotchange=${this.#handleSlotChange}></slot></div>
      ${this._canPage ? nextButton : nothing}`;
  }

  /** @private */
  #handleSlotChange(): void {
    this.#syncObservedContent();
    this._updatePaging();
  }

  /** @private */
  #syncObservedContent(): void {
    // The scroll container's box is unchanged when slotted content grows, so observe each assigned element.
    const elements = this._contentSlot
      .assignedElements()
      .filter((element): element is HTMLElement => element instanceof HTMLElement);
    for (const element of this.#observedContent) {
      if (!elements.includes(element)) {
        this.#resizeController.unobserve(element);
        this.#observedContent.delete(element);
      }
    }
    for (const element of elements) {
      if (!this.#observedContent.has(element)) {
        this.#resizeController.observe(element);
        this.#observedContent.add(element);
      }
    }
  }

  /** @private */
  #pageStart(): void {
    if (!this.vertical) {
      let left = this.#horizontalScrollPosition() - this.scrollContainer.clientWidth;
      if (left <= this.threshold) {
        left = 0;
      }
      this.#scrollToHorizontalPosition(left);
    } else {
      let top = this.scrollContainer.scrollTop - this.scrollContainer.clientHeight;
      if (top <= this.threshold) {
        top = 0;
      }
      this.scrollContainer.scrollTo({ top, behavior: "smooth" });
    }
  }

  /** @private */
  #pageEnd(): void {
    if (!this.vertical) {
      const max = this.scrollContainer.scrollWidth - this.scrollContainer.clientWidth;
      let left = this.#horizontalScrollPosition() + this.scrollContainer.clientWidth;
      if (left >= max - this.threshold) {
        left = max;
      }
      this.#scrollToHorizontalPosition(left);
    } else {
      let top = this.scrollContainer.scrollTop + this.scrollContainer.clientHeight;
      if (top >= this.scrollContainer.scrollHeight - this.scrollContainer.clientHeight - this.threshold) {
        top = this.scrollContainer.scrollHeight - this.scrollContainer.clientHeight;
      }
      this.scrollContainer.scrollTo({ top, behavior: "smooth" });
    }
  }

  /** @private */
  @debounce(40)
  private _updatePaging(): void {
    const canPage = this._canPage;
    if (this.disabled) {
      this._canPage = false;
    } else if (!this.vertical) {
      this._canPage =
        Math.round(this.scrollContainer.scrollWidth) > Math.round(this.scrollContainer.clientWidth) + this.threshold;
      if (this._canPage) {
        const left = Math.round(this.#horizontalScrollPosition());
        this._canPageStart = left > this.threshold;
        this._canPageEnd =
          left + this.threshold < Math.round(this.scrollContainer.scrollWidth - this.scrollContainer.clientWidth);
      }
    } else {
      this._canPage =
        Math.round(this.scrollContainer.scrollHeight) > Math.round(this.scrollContainer.clientHeight) + this.threshold;
      if (this._canPage) {
        this._canPageStart = Math.round(this.scrollContainer.scrollTop) > this.threshold;
        this._canPageEnd =
          Math.round(this.scrollContainer.scrollTop) + +this.threshold <
          Math.round(this.scrollContainer.scrollHeight - this.scrollContainer.clientHeight);
      }
    }

    if (!this._canPage) {
      this._canPageStart = this._canPageEnd = false;
    }

    if (canPage != this._canPage) {
      // Emit internal (undocumented) event for use with tabs.
      this["dispatchEvent"](new CustomEvent("pagination-changed"));
    }
  }

  /** @private */
  #horizontalScrollPosition(): number {
    const scrollLeft = this.scrollContainer.scrollLeft;
    if (this.#directionality.direction !== "rtl") {
      return scrollLeft;
    }

    const max = this.scrollContainer.scrollWidth - this.scrollContainer.clientWidth;
    switch (this.#rtlScrollType()) {
      case "negative":
        return -scrollLeft;
      case "reverse":
        return max - scrollLeft;
      default:
        return scrollLeft;
    }
  }

  /** @private */
  #scrollToHorizontalPosition(left: number): void {
    if (this.#directionality.direction === "rtl") {
      const max = this.scrollContainer.scrollWidth - this.scrollContainer.clientWidth;
      switch (this.#rtlScrollType()) {
        case "negative":
          left = -left;
          break;
        case "reverse":
          left = max - left;
          break;
      }
    }
    this.scrollContainer.scrollTo({ left, behavior: "smooth" });
  }

  /** @private */
  #rtlScrollType(): "default" | "negative" | "reverse" {
    if (M3eSlideGroupElement.__rtlScrollType) {
      return M3eSlideGroupElement.__rtlScrollType;
    }

    const element = document.createElement("div");
    const content = document.createElement("div");
    element.dir = "rtl";
    element.style.position = "absolute";
    element.style.width = "4px";
    element.style.height = "1px";
    element.style.overflow = "scroll";
    element.style.visibility = "hidden";
    content.style.width = "8px";
    element.append(content);
    document.body.append(element);

    const initial = element.scrollLeft;
    element.scrollLeft = 1;
    M3eSlideGroupElement.__rtlScrollType = initial > 0 ? "reverse" : element.scrollLeft === 0 ? "negative" : "default";
    element.remove();

    return M3eSlideGroupElement.__rtlScrollType;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "m3e-slide-group": M3eSlideGroupElement;
  }
}
