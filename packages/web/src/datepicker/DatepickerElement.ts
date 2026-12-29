/* eslint-disable @typescript-eslint/no-unsafe-declaration-merging */
import { css, CSSResultGroup, html, LitElement, nothing, PropertyValues, unsafeCSS } from "lit";
import { property, query, state } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";

import {
  addCustomState,
  customElement,
  AttachInternals,
  dateConverter,
  deleteCustomState,
  DesignToken,
  Role,
  ScrollLockController,
  setCustomState,
  SuppressInitialAnimation,
  InertController,
  ReconnectedCallback,
  prefersReducedMotion,
  HtmlFor,
  waitForUpdate,
} from "@m3e/web/core";

import { positionAnchor } from "@m3e/web/core/anchoring";
import { DirectionalityController } from "@m3e/web/core/bidi";
import { LocaleController, TranslationController } from "@m3e/web/core/i18n";
import { Breakpoint, M3eBreakpointObserver } from "@m3e/web/core/layout";
import { M3eCalendarElement, CalendarView, defaultCalendarMessages } from "@m3e/web/calendar";
import type { M3eDateInputElement } from "@m3e/web/date-input";

import "@m3e/web/core/a11y";
import "@m3e/web/button";
import "@m3e/web/calendar";

import { DatepickerVariant, isDatepickerVariant } from "./DatepickerVariant";
import { defaultDatepickerMessages } from "./DatepickerMessages";

/**
 * Presents a date picker on a temporary surface.
 *
 * @description
 * The `m3e-datepicker` component provides a date‑selection experience
 * consistent with Material 3 guidance for layout, motion, and accessibility.
 * It displays a temporary surface that allows users to select a date or date
 * range using calendar-based views. The picker supports month, year, and
 * multi‑year views, enabling users to navigate across time efficiently.
 *
 * While open, the picker uses a focused selection flow. Users review their
 * choice and complete the interaction through confirm, dismiss, or clear
 * actions, ensuring intentional updates to the field or control that invoked it.
 *
 * It accepts and emits plain `Date` values, allowing applications to apply their
 * own formatting, parsing, and localization.
 *
 * Date string handling: date attributes accept ISO-style strings. `yyyy-MM-dd` is
 * interpreted as a local date, and `yyyy-MM-ddTHH:mm:ss` as local date and time.
 * A timestamp ending in `Z` or an offset such as `+05:30` represents an instant;
 * its local date may differ from the date in the string. Timestamps may include
 * three fractional-second digits. Unrecognized string formats convert to `null`.
 * Date properties are `Date` objects or `null`.
 *
 * @example
 * Nest the toggle in a clickable element and set its `for` to the datepicker's id. With a native input, handle the picker's `change` event to copy the selected date into the field.
 *
 * ```html
 * <m3e-form-field variant="outlined">
 *   <label slot="label" for="field">Date Field</label>
 *   <input autocomplete="off" id="field" />
 *   <m3e-icon-button slot="suffix">
 *     <m3e-icon name="calendar_today"></m3e-icon>
 *     <m3e-datepicker-toggle for="datepicker"></m3e-datepicker-toggle>
 *   </m3e-icon-button>
 *   <span slot="hint">MM/DD/YYYY</span>
 * </m3e-form-field>
 * <m3e-datepicker id="datepicker"></m3e-datepicker>
 * ```
 *
 * @example
 * Set the datepicker's `for` to the id of an `m3e-date-input` so the picker can update the segmented field directly.
 *
 * ```html
 * <m3e-form-field variant="outlined">
 *   <label slot="label" for="field">Date Picker</label>
 *   <m3e-date-input id="field"></m3e-date-input>
 *   <m3e-icon-button aria-label="Open calendar" slot="suffix">
 *     <m3e-icon name="calendar_today"></m3e-icon>
 *     <m3e-datepicker-toggle for="datepicker"></m3e-datepicker-toggle>
 *   </m3e-icon-button>
 *   <span slot="hint">MM/DD/YYYY</span>
 * </m3e-form-field>
 * <m3e-datepicker id="datepicker" for="field"></m3e-datepicker>
 * ```
 *
 * @example
 * Use `variant` to select `docked` (default), `modal`, or `auto`. Provide a toggle or open the picker programmatically.
 *
 * ```html
 * <m3e-datepicker variant="auto"></m3e-datepicker>
 * ```
 *
 * @example
 * Set `date` and use `clearable` to allow clearing. The form field and toggle are omitted; provide a native input with id `field` and a `toLocaleDateString(date)` function that formats a `Date` or `null`. Run the script after the element is available and upgraded.
 *
 * ```html
 * <!-- Form field omitted for brevity -->
 * <m3e-datepicker id="datepicker" date="2026-01-01" clearable></m3e-datepicker>
 * ```
 * ```js
 * const picker = document.querySelector("#datepicker");
 * const field = document.querySelector("#field");
 * field.value = toLocaleDateString(picker.date);
 * picker.addEventListener("change", () => {
 *   field.value = toLocaleDateString(picker.date);
 * });
 * ```
 *
 * @example
 * Use `start-at` to select the initially displayed period. The form field and toggle are omitted.
 *
 * ```html
 * <!-- Form field omitted for brevity -->
 * <m3e-datepicker id="datepicker" start-at="2026-01-01"></m3e-datepicker>
 * ```
 *
 * @example
 * Use `start-view` to select `month` (default), `year`, or `multi-year`. The form field and toggle are omitted.
 *
 * ```html
 * <!-- Form field omitted for brevity -->
 * <m3e-datepicker id="datepicker" start-view="multi-year"></m3e-datepicker>
 * ```
 *
 * @example
 * Set `range-start` and `range-end` to preselect a date range. Run the script after the elements have upgraded and provide `toLocaleDateString(date)` to format a `Date` or `null` for the native input.
 *
 * ```html
 * <m3e-form-field variant="outlined">
 *   <label slot="label" for="field">Date Range Field</label>
 *   <input autocomplete="off" id="field" />
 *   <m3e-icon-button slot="suffix">
 *     <m3e-icon name="calendar_today"></m3e-icon>
 *     <m3e-datepicker-toggle for="range-picker"></m3e-datepicker-toggle>
 *   </m3e-icon-button>
 *   <span slot="hint">MM/DD/YYYY - MM/DD/YYYY</span>
 * </m3e-form-field>
 *
 * <m3e-datepicker
 *   id="range-picker"
 *   range-start="2026-01-01"
 *   range-end="2026-01-09"
 *   start-at="2026-01-01"
 * ></m3e-datepicker>
 * ```
 * ```js
 * const picker = document.querySelector("#range-picker");
 * const field = document.querySelector("#field");
 * field.value = toLocaleDateString(picker.rangeStart) + " - " + toLocaleDateString(picker.rangeEnd);
 * picker.addEventListener("change", () => {
 *   field.value = toLocaleDateString(picker.rangeStart) + " - " + toLocaleDateString(picker.rangeEnd);
 * });
 * ```
 *
 * @example
 * Use `min-date` and `max-date` to restrict selectable dates. The form field and toggle are omitted.
 *
 * ```html
 * <!-- Form field omitted for brevity -->
 * <m3e-datepicker
 *   id="picker1"
 *   start-at="2026-04-01"
 *   min-date="2026-01-01"
 *   max-date="2026-04-30"
 * ></m3e-datepicker>
 * ```
 *
 * @example
 * Set `blackoutDates` to a predicate that disables dates. Provide a picker with id `blackout-dates` and an `isWeekend(date)` function that returns a boolean. Run the script after the element is available and upgraded.
 *
 * ```js
 * document.querySelector("#blackout-dates").blackoutDates = (date) => isWeekend(date);
 * ```
 *
 * @example
 * Set `specialDates` to identify dates to highlight and `specialDateLabel` to provide date-specific accessible descriptions. Dates without a custom description use the localized "Special date" fallback.
 *
 * ```js
 * const picker = document.querySelector("#special-dates");
 * picker.specialDates = (date) => isHoliday(date);
 * picker.specialDateLabel = (date) => isHoliday(date) ? "Public holiday" : null;
 * ```
 *
 * @tag m3e-datepicker
 *
 * @attr variant - The appearance variant of the picker.
 * @attr clearable - Whether the user can clear the selected date and close the picker.
 * @attr date - The selected date.
 * @attr max-date - The maximum date that can be selected.
 * @attr min-date - The minimum date that can be selected.
 * @attr range - Whether a range of dates can be selected.
 * @attr range-end - End of a date range.
 * @attr range-start - Start of a date range.
 * @attr range-end-label - Accessible description for the last date in a selected range.
 * @attr range-start-label - Accessible description for the first date in a selected range.
 * @attr start-at - A date specifying the period (month or year) to start the calendar in.
 * @attr start-view - The initial view used to select a date.
 * @attr previous-month-label - The accessible label given to the button used to move to the previous month.
 * @attr next-month-label - The accessible label given to the button used to move to the next month.
 * @attr previous-year-label - The accessible label given to the button used to move to the previous year.
 * @attr next-year-label - The accessible label given to the button used to move to the next year.
 * @attr previous-multi-year-label - The accessible label given to the button used to move to the previous 24 years.
 * @attr next-multi-year-label - The accessible label given to the button used to move to the next 24 years.
 * @attr clear-label - The label given to the button used clear the selected date and close the picker.
 * @attr confirm-label - The label given to the button used apply the selected date and close the picker.
 * @attr dismiss-label - The label given to the button used discard the selected date and close the picker.
 * @attr label - The label given to the the picker.
 * @attr for - The identifier of the interactive control to which this element is attached.
 *
 * @fires change - Dispatched when the selected date changes.
 * @fires beforetoggle - Dispatched before the toggle state changes.
 * @fires toggle - Dispatched after the toggle state has changed.
 *
 * @cssprop --m3e-datepicker-container-padding-block - Block‑axis padding of the date picker container.
 * @cssprop --m3e-datepicker-container-padding-inline - Inline‑axis padding of the date picker container.
 * @cssprop --m3e-datepicker-container-color - Background color of the standard container surface.
 * @cssprop --m3e-datepicker-container-elevation - Elevation shadow applied to the container surface.
 * @cssprop --m3e-datepicker-container-shape-family - Corner family applied to all corners of the picker container.
 * @cssprop --m3e-datepicker-container-shape-family-start-start - Corner family of the block-start, inline-start corner.
 * @cssprop --m3e-datepicker-container-shape-family-start-end - Corner family of the block-start, inline-end corner.
 * @cssprop --m3e-datepicker-container-shape-family-end-start - Corner family of the block-end, inline-start corner.
 * @cssprop --m3e-datepicker-container-shape-family-end-end - Corner family of the block-end, inline-end corner.
 * @cssprop --m3e-datepicker-modal-headline-color - Color used for the modal headline text.
 * @cssprop --m3e-datepicker-modal-headline-font-size - Font size used for the modal headline text.
 * @cssprop --m3e-datepicker-modal-headline-font-weight - Font weight used for the modal headline text.
 * @cssprop --m3e-datepicker-modal-headline-line-height - Line height used for the modal headline text.
 * @cssprop --m3e-datepicker-modal-headline-tracking - Letter spacing used for the modal headline text.
 * @cssprop --m3e-datepicker-modal-supporting-text-color - Color used for supporting text in modal mode.
 * @cssprop --m3e-datepicker-modal-supporting-text-font-size - Font size used for supporting text in modal mode.
 * @cssprop --m3e-datepicker-modal-supporting-text-font-weight - Font weight used for supporting text in modal mode.
 * @cssprop --m3e-datepicker-modal-supporting-text-line-height - Line height used for supporting text in modal mode.
 * @cssprop --m3e-datepicker-modal-supporting-text-tracking - Letter spacing used for supporting text in modal mode.
 * @cssprop --m3e-datepicker-actions-padding-inline - Inline‑axis padding of the action row.
 * @cssprop --m3e-datepicker-docked-container-color - Background color of the container in docked mode.
 * @cssprop --m3e-datepicker-docked-container-shape - Corner radius of the container in docked mode.
 * @cssprop --m3e-datepicker-modal-container-color - Background color of the container in modal mode.
 * @cssprop --m3e-datepicker-modal-container-shape - Corner radius of the container in modal mode.
 * @cssprop --m3e-divider-thickness - Thickness of divider elements within the picker.
 * @cssprop --m3e-divider-color - Color of divider rules within the picker.
 * @cssprop --m3e-dialog-scrim-color - Base color used for the modal scrim behind the picker.
 * @cssprop --m3e-dialog-scrim-opacity - Opacity applied to the scrim color in modal mode.
 */
@customElement("m3e-datepicker")
export class M3eDatepickerElement extends HtmlFor(
  SuppressInitialAnimation(ReconnectedCallback(AttachInternals(Role(LitElement, "dialog")))),
) {
  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
    :host {
      direction: var(--_datepicker-direction, inherit);
      flex-direction: column;
      margin: unset;
      border: unset;
      padding-block: var(--m3e-datepicker-container-padding-block, ${DesignToken.measurement.space150});
      padding-inline: var(--m3e-datepicker-container-padding-inline, ${DesignToken.measurement.space50});
      background-color: var(--m3e-datepicker-container-color, ${DesignToken.color.surfaceContainer});
      box-shadow: var(--m3e-datepicker-container-elevation, ${DesignToken.elevation.level3});
      corner-start-start-shape: var(
        --m3e-datepicker-container-shape-family-start-start,
        var(--m3e-datepicker-container-shape-family, ${DesignToken.shape.family.startStart})
      );
      corner-start-end-shape: var(
        --m3e-datepicker-container-shape-family-start-end,
        var(--m3e-datepicker-container-shape-family, ${DesignToken.shape.family.startEnd})
      );
      corner-end-start-shape: var(
        --m3e-datepicker-container-shape-family-end-start,
        var(--m3e-datepicker-container-shape-family, ${DesignToken.shape.family.endStart})
      );
      corner-end-end-shape: var(
        --m3e-datepicker-container-shape-family-end-end,
        var(--m3e-datepicker-container-shape-family, ${DesignToken.shape.family.endEnd})
      );
      opacity: 0;
      display: none;
    }
    :host([hidden]) {
      display: none;
    }
    .calendar {
      min-width: 0;
      max-width: 100%;
      --m3e-calendar-container-color: transparent;
      --m3e-calendar-container-elevation: ${DesignToken.elevation.level0};
      --m3e-calendar-container-shape: ${DesignToken.shape.corner.none};
    }
    .headline {
      color: var(--m3e-datepicker-modal-headline-color, ${DesignToken.color.onSurfaceVariant});
      font-size: var(
        --m3e-datepicker-modal-headline-font-size,
        ${DesignToken.typescale.standard.headline.large.fontSize}
      );
      font-weight: var(
        --m3e-datepicker-modal-headline-font-weight,
        ${DesignToken.typescale.standard.headline.large.fontWeight}
      );
      line-height: var(
        --m3e-datepicker-modal-headline-line-height,
        ${DesignToken.typescale.standard.headline.large.lineHeight}
      );
      letter-spacing: var(
        --m3e-datepicker-modal-headline-tracking,
        ${DesignToken.typescale.standard.headline.large.tracking}
      );
      margin-block-start: ${DesignToken.measurement.space450};
      margin-block-end: ${DesignToken.measurement.space150};
      margin-inline: ${DesignToken.measurement.space300};
    }
    .supporting-text {
      color: var(--m3e-datepicker-modal-supporting-text-color, ${DesignToken.color.onSurfaceVariant});
      font-size: var(
        --m3e-datepicker-modal-supporting-text-font-size,
        ${DesignToken.typescale.standard.label.large.fontSize}
      );
      font-weight: var(
        --m3e-datepicker-modal-supporting-text-font-weight,
        ${DesignToken.typescale.standard.label.large.fontWeight}
      );
      line-height: var(
        --m3e-datepicker-modal-supporting-text-line-height,
        ${DesignToken.typescale.standard.label.large.lineHeight}
      );
      letter-spacing: var(
        --m3e-datepicker-modal-supporting-text-tracking,
        ${DesignToken.typescale.standard.label.large.tracking}
      );
      margin-block-start: ${DesignToken.measurement.space200};
      margin-inline: ${DesignToken.measurement.space300};
    }
    .divider {
      height: var(--m3e-divider-thickness, 1px);
      width: 100%;
      position: relative;
    }
    .divider::before {
      content: "";
      box-sizing: border-box;
      position: absolute;
      border-bottom: var(--m3e-divider-thickness, 1px) solid
        var(--m3e-divider-color, ${DesignToken.color.outlineVariant});
      height: inherit;
      left: calc(0px - ${DesignToken.measurement.space50});
      right: calc(0px - ${DesignToken.measurement.space50});
    }
    .actions {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      justify-content: flex-end;
      row-gap: ${DesignToken.measurement.space100};
      column-gap: ${DesignToken.measurement.space100};
      padding-inline: var(--m3e-datepicker-actions-padding-inline, ${DesignToken.measurement.space100});
    }
    .actions > m3e-button {
      min-width: 0;
      max-width: 100%;
    }
    .spacer {
      flex: 1 1 auto;
    }
    :host(:is(:state(--docked), :--docked)) {
      position: absolute;
      background-color: var(--m3e-datepicker-docked-container-color, ${DesignToken.color.surfaceContainer});
      border-radius: var(--m3e-datepicker-docked-container-shape, ${DesignToken.shape.corner.large});
    }
    :host(:is(:state(--modal), :--modal)) {
      position: fixed;
      inset: 0;
      margin: auto;
      box-sizing: border-box;
      max-width: calc(100dvw - 16px);
      max-height: calc(100dvh - 16px);
      overflow-y: auto;
      transform-origin: top;
      background-color: var(--m3e-datepicker-modal-container-color, ${DesignToken.color.surfaceContainerHigh});
      border-radius: var(--m3e-datepicker-modal-container-shape, ${DesignToken.shape.corner.extraLarge});
    }
    :host(:not(:is(:state(--no-animate), :--no-animate))) {
      transition: ${unsafeCSS(
        `opacity ${DesignToken.motion.duration.short2} ${DesignToken.motion.easing.standard}, 
        transform ${DesignToken.motion.duration.short2} ${DesignToken.motion.easing.standard},
        overlay ${DesignToken.motion.duration.short2} ${DesignToken.motion.easing.standard} allow-discrete,
        display ${DesignToken.motion.duration.short2} ${DesignToken.motion.easing.standard} allow-discrete`,
      )};
    }
    :host {
      transform: scaleY(0.8);
    }
    :host(:popover-open) {
      transform: scaleY(1);
      display: inline-flex;
      opacity: 1;
    }
    :host(:is(:state(--docked), :--docked))::backdrop {
      background-color: transparent;
    }
    :host(:is(:state(--modal), :--modal))::backdrop {
      background-color: color-mix(in srgb, var(--m3e-dialog-scrim-color, ${DesignToken.color.scrim}) 0%, transparent);
      margin-inline-end: -20px;
    }
    :host(:is(:state(--modal), :--modal):not(:popover-open))::backdrop {
      transition: ${unsafeCSS(
        `background-color ${DesignToken.motion.duration.short3} ${DesignToken.motion.easing.standard}, 
        overlay ${DesignToken.motion.duration.short3} ${DesignToken.motion.easing.standard} allow-discrete,
        visibility ${DesignToken.motion.duration.short3} ${DesignToken.motion.easing.standard} allow-discrete`,
      )};
    }
    :host(:is(:state(--modal), :--modal):popover-open)::backdrop {
      background-color: color-mix(
        in srgb,
        var(--m3e-dialog-scrim-color, ${DesignToken.color.scrim}) var(--m3e-dialog-scrim-opacity, 32%),
        transparent
      );
      transition: ${unsafeCSS(
        `background-color ${DesignToken.motion.duration.long2} ${DesignToken.motion.easing.standard}, 
        overlay ${DesignToken.motion.duration.long2} ${DesignToken.motion.easing.standard} allow-discrete,
        visibility ${DesignToken.motion.duration.long2} ${DesignToken.motion.easing.standard} allow-discrete`,
      )};
    }
    :host(:is(:state(--bottom), :--bottom)) {
      transform-origin: top;
    }
    :host(:is(:state(--top), :--top)) {
      transform-origin: bottom;
    }
    @starting-style {
      :host(:popover-open) {
        transform: scaleY(0.8);
      }
      :host(:is(:state(--modal), :--modal):popover-open)::backdrop {
        background-color: color-mix(in srgb, var(--m3e-dialog-scrim-color, ${DesignToken.color.scrim}) 0%, transparent);
      }
    }
    @media (prefers-reduced-motion) {
      :host(:not(:is(:state(--no-animate), :--no-animate))) {
        transition: none;
      }
    }
    @media (forced-colors: active) {
      :host {
        background-color: Menu;
        color: MenuText;
        border: 1px solid CanvasText;
      }
    }
  `;

  /** @private */ readonly #directionality = new DirectionalityController(this);

  /** @private */ #closeTimeout = -1;
  /** @private */ readonly #locale = new LocaleController(this);
  /** @private */ readonly #translation = new TranslationController(this, this.#locale, "datepicker", {
    language: "en",
    messages: defaultDatepickerMessages,
  });
  /** @private */ readonly #calendarTranslation = new TranslationController(this, this.#locale, "calendar", {
    language: "en",
    messages: defaultCalendarMessages,
  });
  /** @private */ @state() private _open = false;
  /** @private */ @state() private _date?: Date | null;
  /** @private */ @state() private _rangeStart?: Date | null;
  /** @private */ @state() private _rangeEnd?: Date | null;

  /** @private */ @query("m3e-calendar") private readonly _calendar!: M3eCalendarElement;
  /** @private */ @state() private _variant?: Exclude<DatepickerVariant, "auto">;
  /** @private */ #breakpointUnobserve?: () => void;
  /** @private */ #connectionVersion = 0;

  /** @private */ #trigger?: HTMLElement;
  /** @private */ #anchor?: HTMLElement;
  /** @private */ #anchorCleanup?: Awaited<ReturnType<typeof positionAnchor>>;
  /** @private */ #anchorLastPosition?: { x: number; y: number };
  /** @private */ #positionVersion = 0;

  /** @private */ readonly #scrollLockController = new ScrollLockController(this);
  /** @private */ readonly #inertController = new InertController(this);
  /** @private */ readonly #documentClickHandler = (e: MouseEvent) => this.#handleDocumentClick(e);
  /** @private */ readonly #documentKeyDownHandler = (e: KeyboardEvent) => this.#handleDocumentKeyDown(e);

  /** @private */
  readonly #toggleHandler = (e: ToggleEvent) => {
    if (e.newState === "closed") {
      this.#clearSelectionState();
      this.#positionVersion++;
      this.#anchorCleanup?.();
      this.#anchorCleanup = undefined;
      this.#anchorLastPosition = undefined;

      clearTimeout(this.#closeTimeout);

      if (!prefersReducedMotion()) {
        this.#closeTimeout = setTimeout(() => (this._open = false), 100);
      } else {
        this._open = false;
      }
    }
  };

  /**
   * The appearance variant of the picker.
   * @default "docked"
   */
  @property() variant: DatepickerVariant = "docked";

  /**
   * The initial view used to select a date.
   * @default "month"
   */
  @property({ attribute: "start-view" }) startView: CalendarView = "month";

  /**
   * The selected date.
   * @default null
   */
  @property({ converter: dateConverter }) date: Date | null = null;

  /**
   * A date specifying the period (month or year) to start the calendar in.
   * @default null
   */
  @property({ attribute: "start-at", converter: dateConverter }) startAt: Date | null = null;

  /**
   * The minimum date that can be selected.
   * @default null
   */
  @property({ attribute: "min-date", converter: dateConverter }) minDate: Date | null = null;

  /**
   * The maximum date that can be selected.
   * @default null
   */
  @property({ attribute: "max-date", converter: dateConverter }) maxDate: Date | null = null;

  /**
   * Whether a range of dates can be selected.
   * @default false
   */
  @property({ type: Boolean }) range = false;

  /**
   * Start of a date range.
   * @default null
   */
  @property({ attribute: "range-start", converter: dateConverter }) rangeStart: Date | null = null;

  /**
   * End of a date range.
   * @default null
   */
  @property({ attribute: "range-end", converter: dateConverter }) rangeEnd: Date | null = null;

  /**
   * Accessible description for the first date in a selected range.
   * @default "Range start"
   */
  @property({ attribute: "range-start-label" })
  get rangeStartLabel(): string {
    return this.#calendarTranslation.message("rangeStart") ?? defaultCalendarMessages.rangeStart;
  }
  set rangeStartLabel(value: string | null) {
    this.#calendarTranslation.setOverride("rangeStart", value);
  }

  /**
   * Accessible description for the last date in a selected range.
   * @default "Range end"
   */
  @property({ attribute: "range-end-label" })
  get rangeEndLabel(): string {
    return this.#calendarTranslation.message("rangeEnd") ?? defaultCalendarMessages.rangeEnd;
  }
  set rangeEndLabel(value: string | null) {
    this.#calendarTranslation.setOverride("rangeEnd", value);
  }

  /**
   * A function used to determine whether a date cannot be selected.
   * @default null
   */
  @property({ attribute: false }) blackoutDates: ((date: Date) => boolean) | null = null;

  /**
   * A function used to determine whether a date is special.
   * @default null
   */
  @property({ attribute: false }) specialDates: ((date: Date) => boolean) | null = null;

  /**
   * A function that returns an accessible description for a special date.
   * Return `null` to use the localized generic description.
   * @default null
   */
  @property({ attribute: false }) specialDateLabel: ((date: Date) => string | null) | null = null;

  /**
   * The accessible label given to the button used to move to the previous month.
   * @default "Previous month"
   */
  @property({ attribute: "previous-month-label" })
  get previousMonthLabel(): string {
    return this.#calendarTranslation.message("previousMonth");
  }
  set previousMonthLabel(value: string | null) {
    this.#calendarTranslation.setOverride("previousMonth", value);
  }

  /**
   * The accessible label given to the button used to move to the previous year.
   * @default "Previous year"
   */
  @property({ attribute: "previous-year-label" })
  get previousYearLabel(): string {
    return this.#calendarTranslation.message("previousYear");
  }
  set previousYearLabel(value: string | null) {
    this.#calendarTranslation.setOverride("previousYear", value);
  }

  /**
   * The accessible label given to the button used to move to the previous 24 years.
   * @default "Previous 24 years"
   */
  @property({ attribute: "previous-multi-year-label" })
  get previousMultiYearLabel(): string {
    return this.#calendarTranslation.message("previousMultiYear");
  }
  set previousMultiYearLabel(value: string | null) {
    this.#calendarTranslation.setOverride("previousMultiYear", value);
  }

  /**
   * The accessible label given to the button used to move to the next month.
   * @default "Next month"
   */
  @property({ attribute: "next-month-label" })
  get nextMonthLabel(): string {
    return this.#calendarTranslation.message("nextMonth");
  }
  set nextMonthLabel(value: string | null) {
    this.#calendarTranslation.setOverride("nextMonth", value);
  }

  /**
   * The accessible label given to the button used to move to the next year.
   * @default "Next year"
   */
  @property({ attribute: "next-year-label" })
  get nextYearLabel(): string {
    return this.#calendarTranslation.message("nextYear");
  }
  set nextYearLabel(value: string | null) {
    this.#calendarTranslation.setOverride("nextYear", value);
  }

  /**
   * The accessible label given to the button used to move to the next 24 years.
   * @default "Next 24 years"
   */
  @property({ attribute: "next-multi-year-label" })
  get nextMultiYearLabel(): string {
    return this.#calendarTranslation.message("nextMultiYear");
  }
  set nextMultiYearLabel(value: string | null) {
    this.#calendarTranslation.setOverride("nextMultiYear", value);
  }

  /**
   * Whether the user can clear the selected date and close the picker.
   * @default false
   */
  @property({ type: Boolean }) clearable = false;

  /**
   * The label given to the button used clear the selected date and close the picker.
   * @default "Clear"
   */
  @property({ attribute: "clear-label" })
  get clearLabel(): string {
    return this.#translation.message("clear");
  }
  set clearLabel(value: string | null) {
    this.#translation.setOverride("clear", value);
  }

  /**
   * The label given to the button used apply the selected date and close the picker.
   * @default "OK"
   */
  @property({ attribute: "confirm-label" })
  get confirmLabel(): string {
    return this.#translation.message("confirm");
  }
  set confirmLabel(value: string | null) {
    this.#translation.setOverride("confirm", value);
  }

  /**
   * The label given to the button used discard the selected date and close the picker.
   * @default "Cancel"
   */
  @property({ attribute: "dismiss-label" })
  get dismissLabel(): string {
    return this.#translation.message("dismiss");
  }
  set dismissLabel(value: string | null) {
    this.#translation.setOverride("dismiss", value);
  }

  /**
   * The label given to the the picker.
   * @default "Select date"
   */
  @property()
  get label(): string {
    return this.#translation.message("label");
  }
  set label(value: string | null) {
    this.#translation.setOverride("label", value);
  }

  /** Whether the picker is open. */
  get isOpen() {
    return this.#trigger !== undefined;
  }

  /** The current variant applied to the picker. */
  get currentVariant(): Exclude<DatepickerVariant, "auto"> {
    return this._variant ?? (this.variant !== "modal" ? "docked" : "modal");
  }

  /** @inheritdoc */
  override attach(control: HTMLElement): void {
    if (control.tagName === "M3E-DATE-INPUT") {
      super.attach(control);
    }
  }

  constructor() {
    super();
    this.#directionality.observe(() => {
      // Match logical CSS layout to positioning while allowing explicit host styles.
      this.style.setProperty("--_datepicker-direction", this.#directionality.direction);
      void this.#anchorCleanup?.update();
    });
  }

  /** @inheritdoc */
  override connectedCallback(): void {
    super.connectedCallback();
    this.style.setProperty("--_datepicker-direction", this.#directionality.direction);

    this.setAttribute("popover", "manual");
    this.addEventListener("toggle", this.#toggleHandler);
  }

  /** @inheritdoc */
  override disconnectedCallback(): void {
    super.disconnectedCallback();

    this.#connectionVersion++;
    if (this.#trigger) {
      this.#trigger.ariaExpanded = "false";
      this.#trigger = undefined;
    }
    this.#anchor = undefined;
    clearTimeout(this.#closeTimeout);
    this._open = false;
    this.#clearSelectionState();
    this._variant = undefined;
    this.#breakpointUnobserve?.();

    this.#clearAnchoring();

    deleteCustomState(this, "--docked");
    deleteCustomState(this, "--modal");

    this.removeEventListener("toggle", this.#toggleHandler);
    document.removeEventListener("click", this.#documentClickHandler);
    document.removeEventListener("keydown", this.#documentKeyDownHandler);
  }

  /** @inheritdoc */
  override reconnectedCallback(): void {
    super.reconnectedCallback();

    if (this.variant === "auto") {
      this.#initBreakpointMonitoring();
    }
  }

  /**
   * Opens the picker.
   * @param {HTMLElement} trigger The element that triggered the picker.
   * @param {HTMLElement | undefined} anchor The element used to position the picker.
   * @returns {Promise<void>} A `Promise` that resolves when the picker is opened or disconnected during opening.
   */
  async show(trigger: HTMLElement, anchor?: HTMLElement): Promise<void> {
    const connectionVersion = this.#connectionVersion;
    if (this.#trigger && this.#trigger !== trigger) {
      this.hide();
    }

    clearTimeout(this.#closeTimeout);

    if (this.currentVariant === "modal") {
      this.#scrollLockController.lock();
      this.#inertController.lock();
    }

    // The calendar is rendered on demand
    this._open = true;

    // Wait for the calendar to render
    await waitForUpdate(this);
    if (connectionVersion !== this.#connectionVersion) return;

    const calendar = this._calendar;

    // When bound to a control, use the control's value.
    if (this.control) {
      this.date = (<M3eDateInputElement>this.control).value;
    }

    calendar.startView = this.startView;
    calendar.startAt = this.startAt;
    calendar.minDate = (<M3eDateInputElement>this.control)?.minDate ?? this.minDate;
    calendar.maxDate = (<M3eDateInputElement>this.control)?.maxDate ?? this.maxDate;
    calendar.date = this.date;
    calendar.rangeStart = this.rangeStart;
    calendar.rangeEnd = this.rangeEnd;
    calendar.specialDates = this.specialDates;
    calendar.specialDateLabel = this.specialDateLabel;
    calendar.blackoutDates = (<M3eDateInputElement>this.control)?.blackoutDates ?? this.blackoutDates;

    await waitForUpdate(calendar);
    if (connectionVersion !== this.#connectionVersion) return;

    this.#trigger = trigger;
    this.#trigger.ariaExpanded = "true";
    this.#anchor = anchor;

    await this.#updatePosition();
    if (connectionVersion !== this.#connectionVersion) return;
    this.showPopover();

    document.addEventListener("click", this.#documentClickHandler);
    document.addEventListener("keydown", this.#documentKeyDownHandler);

    await calendar.focusActiveCell();
  }

  /**
   * Hides the picker.
   * @param {boolean} [restoreFocus=false] Whether to restore focus to the picker's trigger.
   */
  hide(restoreFocus: boolean = false): void {
    if (!this.isOpen) return;

    document.removeEventListener("click", this.#documentClickHandler);
    document.removeEventListener("keydown", this.#documentKeyDownHandler);

    if (this.currentVariant === "modal") {
      this.#scrollLockController.unlock();
      this.#inertController.unlock();
    }

    this.hidePopover();

    if (this.#trigger) {
      this.#trigger.ariaExpanded = "false";
      if (restoreFocus) {
        this.#trigger.focus();
      }
      this.#trigger = undefined;
    }
  }

  /**
   * Toggles the picker.
   * @param {HTMLElement} trigger The element that triggered the picker.
   * @param {HTMLElement | undefined} anchor The element used to position the picker.
   * @returns {Promise<void>} A `Promise` that resolves when the picker is opened or closed.
   */
  async toggle(trigger: HTMLElement, anchor?: HTMLElement): Promise<void> {
    if (this.#trigger) {
      this.hide();
    } else {
      await this.show(trigger, anchor);
    }
  }

  /** @inheritdoc */
  protected override render(): unknown {
    return html`<m3e-focus-trap ?disabled="${!this._open}">
      ${this.#renderHeader()}${this.#renderCalendar()}${this.#renderActions()}
    </m3e-focus-trap>`;
  }

  /** @inheritdoc */
  #renderHeader(): unknown {
    if (this.currentVariant === "docked") return nothing;

    const rangeStart = this._rangeStart ?? this.rangeStart;
    const rangeEnd = this._rangeStart ? this._rangeEnd : (this._rangeEnd ?? this.rangeEnd);
    const selectedDate = this._date ?? this.date;

    return html`<div class="supporting-text" lang="${ifDefined(this.#translation.language("label"))}">
        ${this.label}
      </div>
      ${rangeStart
        ? html`<div class="headline">
            ${new Intl.DateTimeFormat(this.#locale.locale, {
              calendar: "gregory",
              month: "short",
              day: "numeric",
            }).format(rangeStart) +
            " – " +
            (rangeEnd
              ? new Intl.DateTimeFormat(this.#locale.locale, {
                  calendar: "gregory",
                  month: "short",
                  day: "numeric",
                }).format(rangeEnd)
              : "")}
          </div>`
        : html`<div class="headline">
            ${selectedDate
              ? new Intl.DateTimeFormat(this.#locale.locale, {
                  calendar: "gregory",
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                }).format(selectedDate)
              : "––"}
          </div>`}
      <div class="divider"></div>`;
  }

  /** @private */
  #renderCalendar(): unknown {
    // Calendar is rendered only when open
    return this._open
      ? html`<m3e-calendar
          class="calendar"
          previous-month-label="${ifDefined(this.#calendarTranslation.override("previousMonth"))}"
          previous-year-label="${ifDefined(this.#calendarTranslation.override("previousYear"))}"
          previous-multi-year-label="${ifDefined(this.#calendarTranslation.override("previousMultiYear"))}"
          next-month-label="${ifDefined(this.#calendarTranslation.override("nextMonth"))}"
          next-year-label="${ifDefined(this.#calendarTranslation.override("nextYear"))}"
          next-multi-year-label="${ifDefined(this.#calendarTranslation.override("nextMultiYear"))}"
          range-start-label="${ifDefined(this.#calendarTranslation.override("rangeStart"))}"
          range-end-label="${ifDefined(this.#calendarTranslation.override("rangeEnd"))}"
          @change=${this.#handleCalendarChange}
        ></m3e-calendar>`
      : nothing;
  }

  /** @private */
  #renderActions(): unknown {
    return html`<div class="actions">
      ${this.clearable
        ? html`<m3e-button lang="${ifDefined(this.#translation.language("clear"))}" @click=${this.#handleClearClick}
            >${this.clearLabel}</m3e-button
          >`
        : nothing}
      <div class="spacer" aria-hidden="true"></div>
      <m3e-button lang="${ifDefined(this.#translation.language("dismiss"))}" @click=${this.#handleDismissClick}
        >${this.dismissLabel}</m3e-button
      >
      <m3e-button lang="${ifDefined(this.#translation.language("confirm"))}" @click=${this.#handleConfirmClick}
        >${this.confirmLabel}</m3e-button
      >
    </div>`;
  }

  /** @inheritdoc */
  protected override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);

    if (["date", "rangeStart", "rangeEnd"].some((x) => changedProperties.has(<keyof M3eDatepickerElement>x))) {
      this.#clearSelectionState();
    }
    if (changedProperties.has("rangeStart") && this.rangeStart) {
      this.range = true;
    }
    if (changedProperties.has("rangeStart") && this.rangeStart && !changedProperties.has("date")) {
      this.date = new Date(this.rangeStart);
    }
    if (changedProperties.has("rangeEnd") && this.rangeEnd && !changedProperties.has("date")) {
      this.date = new Date(this.rangeEnd);
    }
    if (changedProperties.has("variant")) {
      if (!isDatepickerVariant(this.variant)) {
        this.variant = "docked";
      }
      this.#breakpointUnobserve?.();

      if (this.variant === "auto") {
        this.#initBreakpointMonitoring();
      } else {
        this._variant = undefined;
        this.#updateVariant();
      }
    }
  }

  /** @private */
  #handleDocumentClick(e: MouseEvent): void {
    if (this.isOpen && !e.composedPath().some((x) => x === this || x === this.#trigger)) {
      this.hide();
    }
  }

  /** @private */
  #handleCalendarChange(e: Event): void {
    const calendar = <M3eCalendarElement>e.target;
    this._date = calendar.date;
    this._rangeStart = calendar.rangeStart;
    this._rangeEnd = calendar.rangeEnd;

    if (this.range && !this._rangeStart && this._date) {
      this._rangeStart = new Date(this._date);
      calendar.rangeStart = this._rangeStart;
    }
  }

  /** @private */
  #handleClearClick(): void {
    this.date = null;
    this.rangeStart = null;
    this.rangeEnd = null;

    this.hide(true);
    this.dispatchEvent(new Event("change", { bubbles: true }));
    this.#updateInput();
  }

  /** @private */
  #handleDismissClick(): void {
    this.hide(true);
  }

  /** @private */
  #handleConfirmClick(): void {
    this.date = this._date ?? this.date;
    this.rangeStart = this._rangeStart === undefined ? this.rangeStart : this._rangeStart;
    this.rangeEnd = this._rangeEnd === undefined ? this.rangeEnd : this._rangeEnd;
    this.hide(true);
    this.dispatchEvent(new Event("change", { bubbles: true }));
    this.#updateInput();
  }

  /** @private */
  async #updateInput(): Promise<void> {
    if (this.control) {
      const dateInput = <M3eDateInputElement>this.control;
      if (await dateInput.applyPickerValue(this.date, "date")) {
        dateInput.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
  }

  /** @private */
  #handleDocumentKeyDown(e: KeyboardEvent): void {
    if (this.isOpen && this.currentVariant === "modal" && e.key === "Escape" && !e.shiftKey && !e.ctrlKey) {
      e.preventDefault();
      this.hide(true);
    }
  }

  /** @private */
  #initBreakpointMonitoring(): void {
    this.#breakpointUnobserve = M3eBreakpointObserver.observe([Breakpoint.XSmall, Breakpoint.Small], (matches) => {
      this._variant = matches.get(Breakpoint.XSmall) || matches.get(Breakpoint.Small) ? "modal" : "docked";
      this.#updateVariant();
    });
  }

  /** @private */
  #updateVariant(): void {
    switch (this.currentVariant) {
      case "docked":
        this.ariaModal = null;
        deleteCustomState(this, "--modal");
        addCustomState(this, "--docked");
        this.#scrollLockController.unlock();
        this.#inertController.unlock();
        break;

      case "modal":
        this.ariaModal = "true";
        deleteCustomState(this, "--docked");
        addCustomState(this, "--modal");
        if (this.isOpen) {
          this.#scrollLockController.lock();
          this.#inertController.lock();
        }

        break;
    }

    if (this.isOpen) {
      this.#updatePosition();
    }
  }

  /** @private */
  async #updatePosition(): Promise<void> {
    if (this.currentVariant === "docked" && this.#trigger) {
      const positionVersion = ++this.#positionVersion;
      this.#anchorCleanup?.();
      this.#anchorCleanup = undefined;
      this.#anchorLastPosition = undefined;
      const cleanup = await positionAnchor(
        this,
        this.#anchor ?? this.#trigger,
        {
          position: "bottom-start",
          direction: () => this.#directionality.direction,
          inline: true,
          flip: true,
          shift: "both",
        },
        (x, y, position) => {
          if (positionVersion !== this.#positionVersion) return;
          setCustomState(this, "--top", position.includes("top"));
          setCustomState(this, "--bottom", position.includes("bottom"));

          if (this.#anchorLastPosition?.x !== x) {
            this.style.left = `${x}px`;
            this.style.right = "auto";
          }

          if (this.#anchorLastPosition?.y !== y) {
            this.style.top = `${y}px`;
          }

          this.#anchorLastPosition = { x, y };
        },
      );
      if (positionVersion !== this.#positionVersion) {
        cleanup();
      } else {
        this.#anchorCleanup = cleanup;
      }
    } else {
      this.#clearAnchoring();
    }
  }

  /** @private */
  #clearAnchoring(): void {
    this.#positionVersion++;
    this.#anchorCleanup?.();
    this.#anchorCleanup = undefined;
    this.#anchorLastPosition = undefined;
    this.style.left = "";
    this.style.right = "";
    this.style.top = "";
  }

  /** @private */
  #clearSelectionState(): void {
    this._date = this._rangeStart = this._rangeEnd = undefined;
  }
}

interface M3eDatepickerElementEventMap extends HTMLElementEventMap {
  beforetoggle: ToggleEvent;
  toggle: ToggleEvent;
}

export interface M3eDatepickerElement {
  addEventListener<K extends keyof M3eDatepickerElementEventMap>(
    type: K,
    listener: (this: M3eDatepickerElement, ev: M3eDatepickerElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;

  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;

  removeEventListener<K extends keyof M3eDatepickerElementEventMap>(
    type: K,
    listener: (this: M3eDatepickerElement, ev: M3eDatepickerElementEventMap[K]) => void,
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
    "m3e-datepicker": M3eDatepickerElement;
  }
}
