/**
 * Adapted from Angular Material Paginator
 * Source: https://github.com/angular/components/blob/main/src/material/paginator/paginator.ts
 *
 * @license MIT
 * Copyright (c) 2025 Google LLC
 * See LICENSE file in the project root for full license text.
 */

/* eslint-disable @typescript-eslint/no-unsafe-declaration-merging */
import { css, CSSResultGroup, html, LitElement, nothing, PropertyValues, unsafeCSS } from "lit";
import { property } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";

import { AttachInternals, customElement, DesignToken, prefersReducedMotion, Role } from "@m3e/web/core";
import { SupportsDirectionality } from "@m3e/web/core/bidi";
import { LocaleController, TranslationController } from "@m3e/web/core/i18n";
import type { M3eSelectElement } from "@m3e/web/select";
import type { FormFieldAppearance, FormFieldVariant } from "@m3e/web/form-field";

import "@m3e/web/form-field";
import "@m3e/web/select";
import "@m3e/web/option";
import "@m3e/web/icon-button";
import "@m3e/web/tooltip";

import { PaginatorPageEventDetail } from "./PaginatorPageEventDetail";
import { defaultPaginatorMessages } from "./PaginatorMessages";
import { M3eOptionElement } from "@m3e/web/option";

/**
 * Provides navigation for paged information, typically used with a table.
 *
 * @description
 * The `m3e-paginator` component is a compact, accessible paginator control for navigating
 * paged data sets. It provides semantic first/previous/next/last navigation controls and an
 * optional page-size selector that integrates with Material design tokens and `m3e-form-field` variants
 * to ensure consistent typography, density, and spacing across applications.
 *
 * @example
 * Set `length` to paginate a collection.
 *
 * ```html
 * <m3e-paginator length="100"></m3e-paginator>
 * ```
 *
 * @example
 * Use `page-sizes` and `page-size` to configure the available and current page sizes.
 *
 * ```html
 * <m3e-paginator length="100" page-sizes="10,50,all" page-size="all"></m3e-paginator>
 * ```
 *
 * @example
 * Use `show-first-last-buttons` to show first and last page controls.
 *
 * ```html
 * <m3e-paginator length="100" show-first-last-buttons></m3e-paginator>
 * ```
 *
 * @example
 * Apply a density scale of `-3` to adjust spacing.
 *
 * ```html
 * <m3e-paginator class="density-3" length="100" show-first-last-buttons></m3e-paginator>
 * ```
 *
 * ```css
 * .density-3 {
 *   --md-sys-density-scale: -3;
 * }
 * ```
 *
 * @tag m3e-paginator
 *
 * @slot first-page-icon - Slot for a custom first-page icon.
 * @slot previous-page-icon - Slot for a custom previous-page icon.
 * @slot next-page-icon - Slot for a custom next-page icon.
 * @slot last-page-icon - Slot for a custom last-page icon.
 *
 * @attr disabled - Whether the element is disabled.
 * @attr first-page-label - The accessible label given to the button used to move to the first page.
 * @attr hide-page-size - Whether to hide page size selection.
 * @attr items-per-page-label - The label for the page size selector.
 * @attr last-page-label - The accessible label given to the button used to move to the last page.
 * @attr length - The length of the total number of items which are being paginated.
 * @attr next-page-label - The accessible label given to the button used to move to the next page.
 * @attr page-index - The zero-based page index of the displayed list of items.
 * @attr page-size - The number of items to display in a page.
 * @attr page-sizes - A comma separated list of available page sizes.
 * @attr page-size-variant - The appearance variant of the page size field.
 * @attr page-size-appearance - The visual treatment of the page size field.
 * @attr previous-page-label - The accessible label given to the button used to move to the previous page.
 * @attr show-first-last-buttons - Whether to show first/last buttons.
 *
 * @fires page - Dispatched when a user selects a different page size or navigates to another page.
 *
 * @cssprop --m3e-paginator-font-size - The font size used for paginator text.
 * @cssprop --m3e-paginator-font-weight - The font weight used for paginator text.
 * @cssprop --m3e-paginator-line-height - The line height used for paginator text.
 * @cssprop --m3e-paginator-tracking - The letter-spacing used for paginator text.
 */
@customElement("m3e-paginator")
export class M3ePaginatorElement extends SupportsDirectionality(AttachInternals(Role(LitElement, "group"))) {
  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
    :host {
      display: block;
    }
    :host([hidden]) {
      display: none;
    }
    .outer {
      display: flex;
      overflow: hidden;
      font-size: var(--m3e-paginator-font-size, ${DesignToken.typescale.standard.body.small.fontSize});
      font-weight: var(--m3e-paginator-font-weight, ${DesignToken.typescale.standard.body.small.fontWeight});
      line-height: var(--m3e-paginator-line-height, ${DesignToken.typescale.standard.body.small.lineHeight});
      letter-spacing: var(--m3e-paginator-tracking, ${DesignToken.typescale.standard.body.small.tracking});
    }
    .inner {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      padding-inline: ${DesignToken.measurement.space100};
      width: 100%;
      --_density-scale: ${DesignToken.density.scale};
    }
    .page-size {
      display: flex;
      align-items: center;
    }
    .page-size[hidden],
    .range-actions[hidden] {
      visibility: hidden;
      min-width: 0;
      max-width: 0;
    }
    .form-field {
      --md-sys-density-scale: min(-2, var(--_density-scale));
      --m3e-form-field-font-size: var(--m3e-paginator-font-size, ${DesignToken.typescale.standard.body.small.fontSize});
      --m3e-form-field-font-weight: var(
        --m3e-paginator-font-weight,
        ${DesignToken.typescale.standard.body.small.fontWeight}
      );
      --m3e-form-field-line-height: var(
        --m3e-paginator-line-height,
        ${DesignToken.typescale.standard.body.small.lineHeight}
      );
      --m3e-form-field-tracking: var(--m3e-paginator-tracking, ${DesignToken.typescale.standard.body.small.tracking});
    }
    .items-per-page-label {
      margin-inline-end: ${DesignToken.measurement.space100};
    }
    .items-per-page-label,
    .range-label {
      text-box: trim-both text;
    }
    .form-field {
      min-width: auto;
      width: 96px;
      margin-inline: ${DesignToken.measurement.space50};
    }
    .range-label {
      margin-inline: ${unsafeCSS(`${DesignToken.measurement.space300} ${DesignToken.measurement.space400}`)};
    }
    :host([hide-page-size]) .range-label {
      margin-inline-start: unset;
    }
    .range-actions {
      display: flex;
      align-items: center;
      --_icon-button-size: auto;
      --_icon-button-min-size: 48px;
    }
    ::slotted([slot="first-page-icon"]),
    ::slotted([slot="previous-page-icon"]),
    ::slotted([slot="next-page-icon"]),
    ::slotted([slot="last-page-icon"]),
    svg {
      width: 1em;
      font-size: var(--m3e-icon-button-medium-icon-size, 24px) !important;
    }

    :host(:is(:state(--rtl), :--rtl)) svg {
      transform: rotate(180deg);
    }
  `;

  /** @private */ private static __nextId = 0;
  /** @private */ readonly #pageSizeLabelId = `m3e-paginator-page-size-label-${M3ePaginatorElement.__nextId++}`;
  /** @private */ readonly #locale = new LocaleController(this);
  /** @private */ readonly #translation = new TranslationController(this, this.#locale, "paginator", {
    language: "en",
    messages: defaultPaginatorMessages,
  });
  /** @private */ #selectOpen = false;

  /**
   * Whether the element is disabled.
   * @default false
   */
  @property({ type: Boolean, reflect: true }) disabled = false;

  /**
   * The zero-based page index of the displayed list of items.
   * @default 0
   */
  @property({ attribute: "page-index", type: Number }) pageIndex = 0;

  /**
   * The length of the total number of items which are being paginated.
   * @default 0
   */
  @property({ type: Number }) length = 0;

  /**
   * The number of items to display in a page.
   * @default 50
   */
  @property({ attribute: "page-size", converter: (value) => (value === "all" ? "all" : Number(value)) })
  pageSize: number | "all" = 50;

  /**
   * A comma separated list of available page sizes.
   * @default "5,10,25,50,100"
   */
  @property({ attribute: "page-sizes" }) pageSizes = "5,10,25,50,100";

  /**
   * Whether to hide page size selection.
   * @default false
   */
  @property({ attribute: "hide-page-size", type: Boolean, reflect: true }) hidePageSize = false;

  /**
   * Whether to show first/last buttons.
   * @default false
   */
  @property({ attribute: "show-first-last-buttons", type: Boolean }) showFirstLastButtons = false;

  /**
   * The label for the page size selector.
   * @default "Items per page:"
   */
  @property({ attribute: "items-per-page-label" })
  get itemsPerPageLabel(): string {
    return this.#translation.message("itemsPerPage");
  }
  set itemsPerPageLabel(value: string | null) {
    this.#translation.setOverride("itemsPerPage", value);
  }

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

  /**
   * The accessible label given to the button used to move to the first page.
   * @default "First page"
   */
  @property({ attribute: "first-page-label" })
  get firstPageLabel(): string {
    return this.#translation.message("firstPage");
  }
  set firstPageLabel(value: string | null) {
    this.#translation.setOverride("firstPage", value);
  }

  /**
   * The accessible label given to the button used to move to the last page.
   * @default "Last page"
   */
  @property({ attribute: "last-page-label" })
  get lastPageLabel(): string {
    return this.#translation.message("lastPage");
  }
  set lastPageLabel(value: string | null) {
    this.#translation.setOverride("lastPage", value);
  }

  /**
   * The appearance variant of the page size field.
   * @default "outlined"
   */
  @property({ attribute: "page-size-variant" }) pageSizeVariant: FormFieldVariant = "outlined";

  /**
   * The visual treatment of the page size field.
   * @default "expressive"
   */
  @property({ attribute: "page-size-appearance" }) pageSizeAppearance: FormFieldAppearance = "expressive";

  /** The total number of pages. */
  get pageCount(): number {
    return !this.pageSize || this.pageSize === "all" ? 0 : Math.ceil(this.length / this.pageSize);
  }

  /** Whether a previous page can be displayed. */
  get hasPreviousPage(): boolean {
    return this.pageSize !== "all" && this.pageSize > 0 && this.pageIndex >= 1;
  }

  /** Whether a next page can be displayed. */
  get hasNextPage(): boolean {
    return this.pageSize !== "all" && this.pageSize > 0 && this.pageIndex < this.pageCount - 1;
  }

  /**
   * A function used to format the range label.
   * @param {number} pageIndex The zero-based index of the current page.
   * @param {number | "all"} pageSize The current number of items to display in a page.
   * @param {number} length The current length of the total number of items which are being paginated.
   * @returns {string} The range label.
   */
  rangeLabelFormatter?: (pageIndex: number, pageSize: number | "all", length: number) => string;

  /** Move to the first page. */
  firstPage(): void {
    if (this.hasPreviousPage) {
      const previousPageIndex = this.pageIndex;
      this.pageIndex = 0;
      this.#emitPageEvent(previousPageIndex);
    }
  }

  /** Move to the previous page. */
  previousPage(): void {
    if (this.hasPreviousPage) {
      const previousPageIndex = this.pageIndex;
      this.pageIndex--;
      this.#emitPageEvent(previousPageIndex);
    }
  }

  /** Move to the next page. */
  nextPage(): void {
    if (this.hasNextPage) {
      const previousPageIndex = this.pageIndex;
      this.pageIndex++;
      this.#emitPageEvent(previousPageIndex);
    }
  }

  /** Move to the last page. */
  lastPage(): void {
    if (this.hasNextPage) {
      const previousPageIndex = this.pageIndex;
      this.pageIndex = this.pageCount - 1;
      this.#emitPageEvent(previousPageIndex);
    }
  }

  /** @inheritdoc */
  protected override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);

    if (changedProperties.has("pageIndex") || changedProperties.has("pageSize") || changedProperties.has("pageSizes")) {
      const pageSizes = this.#parsePageSizes();
      if (!pageSizes.includes(this.pageSize)) {
        this.pageSizes = [...pageSizes, this.pageSize].join(",");
        this.pageSizes = this.#parsePageSizes().join(",");
      }
    }
  }

  /** @inheritdoc */
  protected override update(changedProperties: PropertyValues<this>): void {
    if (prefersReducedMotion() || (!changedProperties.has("pageSize") && !changedProperties.has("pageIndex"))) {
      super.update(changedProperties);
      return;
    }

    // FLIP the page-size and (optionally) range-actions sections to provide smooth transitions during layout shifts.

    const pageSize = this.shadowRoot?.querySelector<HTMLElement>(".page-size");
    const rangeElement =
      changedProperties.has("pageSize") && (changedProperties.get("pageSize") === "all" || this.pageSize === "all")
        ? this.shadowRoot?.querySelector<HTMLElement>(".range-actions")
        : null;

    const items = new Array<HTMLElement>();
    if (pageSize) items.push(pageSize);
    if (rangeElement) items.push(rangeElement);

    if (items.length > 0) {
      const first = items.map((x) => x.getBoundingClientRect());
      super.update(changedProperties);

      const last = items.map((x) => x.getBoundingClientRect());
      items.forEach((x, i) => {
        const dx = first[i].left - last[i].left;
        x.style.transformOrigin = `${dx > 0 ? "right" : "left"} center`;
        x.style.transform = `translateX(${dx}px)`;
      });

      requestAnimationFrame(() => {
        items.forEach((x) => {
          x.addEventListener(
            "transitionend",
            () => {
              x.style.transition = "";
              x.style.transformOrigin = "";
            },
            { once: true },
          );

          // Note: a shorter duration is used when not changing from/to "all" page size to avoid flicker on the outlined
          // form-field’s 1px border caused by GPU layer promotion drawing the outline at subpixel positions.

          const duration = rangeElement ? DesignToken.motion.duration.short3 : DesignToken.motion.duration.short2;
          x.style.transition = `transform ${duration} ${DesignToken.motion.easing.standard}`;
          x.style.transform = "";
        });
      });
    } else {
      super.update(changedProperties);
    }
  }

  /** @inheritdoc */
  protected override render(): unknown {
    return html`<div class="outer">
      <div class="inner">${this.#renderPageSize()} ${this.#renderRangeActions()}</div>
    </div>`;
  }

  /** @private */
  #renderPageSize(): unknown {
    const sizes = this.#parsePageSizes();
    const { language, messages } = this.#translation.value;
    return html`<div class="page-size" ?hidden="${this.hidePageSize}">
      <div
        id="${this.#pageSizeLabelId}"
        class="items-per-page-label"
        aria-live="polite"
        lang="${ifDefined(this.#translation.language("itemsPerPage"))}"
      >
        ${this.itemsPerPageLabel}
      </div>
      <m3e-form-field
        class="form-field"
        variant="${this.pageSizeVariant}"
        appearance="${this.pageSizeAppearance}"
        hide-subscript="always"
      >
        <m3e-select
          class="select"
          aria-labelledby="${this.#pageSizeLabelId}"
          hide-selection-indicator
          ?disabled="${this.disabled || sizes.length <= 1}"
          @change=${this.#handleSelectChange}
          @toggle=${this.#handleSelectToggle}
        >
          ${sizes.map(
            (x) =>
              html`<m3e-option
                value="${x}"
                ?selected="${x === this.pageSize}"
                lang="${ifDefined(x === "all" ? language : undefined)}"
              >
                ${x === "all" ? messages.all : x}
              </m3e-option>`,
          )}
        </m3e-select>
      </m3e-form-field>
    </div>`;
  }

  /** @private */
  #parsePageSizes(): Array<number | "all"> {
    const sizes: Array<number | "all"> = this.pageSizes
      .split(",")
      .map((x) => x.trim())
      .filter((x) => x !== "")
      .map((x) => (x === "all" ? x : Number(x)));

    const numericSizes = <Array<number>>sizes.filter((x) => x !== "all");
    numericSizes.sort((a, b) => a - b);
    return sizes.some((x) => x === "all") ? [...numericSizes, "all"] : numericSizes;
  }

  /** @private */
  #renderRangeActions(): unknown {
    const { language, messages } = this.#translation.value;
    let range: string;

    if (this.rangeLabelFormatter) {
      range = this.rangeLabelFormatter(this.pageIndex, this.pageSize, this.length);
    } else if (this.pageSize === "all") {
      range = "";
    } else {
      const length = Math.max(this.length, 0);
      let start: number;
      let end: number;

      if (length === 0 || this.pageSize <= 0) {
        start = 0;
        end = 0;
      } else {
        const startIndex = this.pageIndex * this.pageSize;
        start = startIndex + 1;
        end = startIndex < length ? Math.min(startIndex + this.pageSize, length) : startIndex + this.pageSize;
      }

      range = messages.range(start, end, length, this.#locale.locale);
    }

    return html`<div class="range-actions" ?hidden="${this.pageSize === "all"}">
      <div class="range-label" lang="${ifDefined(this.rangeLabelFormatter ? undefined : language)}">${range}</div>
      ${!this.showFirstLastButtons
        ? nothing
        : html`<m3e-icon-button
              id="firstPageButton"
              aria-label="${this.firstPageLabel}"
              lang="${ifDefined(this.#translation.language("firstPage"))}"
              ?disabled="${this.disabled || !this.hasPreviousPage}"
              @click=${this.firstPage}
            >
              <slot name="first-page-icon">
                <svg viewBox="0 -960 960 960" fill="currentColor">
                  <path d="M240-240v-480h80v480h-80Zm440 0L440-480l240-240 56 56-184 184 184 184-56 56Z" />
                </svg>
              </slot>
            </m3e-icon-button>
            <m3e-tooltip
              for="firstPageButton"
              position="above"
              lang="${ifDefined(this.#translation.language("firstPage"))}"
              >${this.firstPageLabel}</m3e-tooltip
            >`}
      <m3e-icon-button
        id="previousPageButton"
        aria-label="${this.previousPageLabel}"
        lang="${ifDefined(this.#translation.language("previousPage"))}"
        ?disabled="${this.disabled || !this.hasPreviousPage}"
        @click=${this.previousPage}
      >
        <slot name="previous-page-icon">
          <svg viewBox="0 -960 960 960" fill="currentColor">
            <path d="M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z" />
          </svg>
        </slot>
      </m3e-icon-button>
      <m3e-tooltip
        for="previousPageButton"
        position="above"
        lang="${ifDefined(this.#translation.language("previousPage"))}"
        >${this.previousPageLabel}</m3e-tooltip
      >
      <m3e-icon-button
        id="nextPageButton"
        aria-label="${this.nextPageLabel}"
        lang="${ifDefined(this.#translation.language("nextPage"))}"
        ?disabled="${this.disabled || !this.hasNextPage}"
        @click=${this.nextPage}
      >
        <slot name="next-page-icon">
          <svg viewBox="0 -960 960 960" fill="currentColor">
            <path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" />
          </svg>
        </slot>
      </m3e-icon-button>
      <m3e-tooltip for="nextPageButton" position="above" lang="${ifDefined(this.#translation.language("nextPage"))}"
        >${this.nextPageLabel}</m3e-tooltip
      >
      ${!this.showFirstLastButtons
        ? nothing
        : html`<m3e-icon-button
              id="lastPageButton"
              aria-label="${this.lastPageLabel}"
              lang="${ifDefined(this.#translation.language("lastPage"))}"
              ?disabled="${this.disabled || !this.hasNextPage}"
              @click=${this.lastPage}
            >
              <slot name="last-page-icon">
                <svg viewBox="0 -960 960 960" fill="currentColor">
                  <path d="m280-240-56-56 184-184-184-184 56-56 240 240-240 240Zm360 0v-480h80v480h-80Z" />
                </svg>
              </slot>
            </m3e-icon-button>
            <m3e-tooltip
              for="lastPageButton"
              position="above"
              lang="${ifDefined(this.#translation.language("lastPage"))}"
              >${this.lastPageLabel}</m3e-tooltip
            >`}
    </div>`;
  }

  /** @private */
  #handleSelectChange(e: Event): void {
    const option = (e.target as M3eSelectElement)?.selected[0];
    if (option && (prefersReducedMotion() || !this.#selectOpen)) {
      this.#updatePageSize(option);
    }
  }

  /** @private */
  #handleSelectToggle(e: ToggleEvent): void {
    this.#selectOpen = e.newState !== "closed";
    if (!this.#selectOpen && !prefersReducedMotion()) {
      const option = this.shadowRoot?.querySelector("m3e-select")?.selected[0];
      if (option) {
        this.#updatePageSize(option);
      }
    }
  }

  /** @private */
  #updatePageSize(option: M3eOptionElement): void {
    const pageSize = option.value === "all" ? "all" : Number(option.value);
    if (pageSize !== this.pageSize) {
      const previousPageIndex = this.pageIndex;
      this.pageIndex = 0;
      this.pageSize = pageSize;
      this.#emitPageEvent(previousPageIndex);
    }
  }

  /** @private */
  #emitPageEvent(previousPageIndex: number): void {
    this.dispatchEvent(
      new CustomEvent<PaginatorPageEventDetail>("page", {
        detail: {
          previousPageIndex: previousPageIndex,
          pageIndex: this.pageIndex,
          pageSize: this.pageSize,
          length: this.length,
        },
      }),
    );
  }
}

interface M3ePaginatorElementEventMap extends HTMLElementEventMap {
  page: CustomEvent<PaginatorPageEventDetail>;
}

export interface M3ePaginatorElement {
  addEventListener<K extends keyof M3ePaginatorElementEventMap>(
    type: K,
    listener: (this: M3ePaginatorElement, ev: M3ePaginatorElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;

  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;

  removeEventListener<K extends keyof M3ePaginatorElementEventMap>(
    type: K,
    listener: (this: M3ePaginatorElement, ev: M3ePaginatorElementEventMap[K]) => void,
    options?: boolean | EventListenerOptions,
  ): void;

  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ): void;
}

declare global {
  interface HTMLElementTagNameMap {
    "m3e-paginator": M3ePaginatorElement;
  }
}
