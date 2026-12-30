/* eslint-disable @typescript-eslint/no-unsafe-declaration-merging */
import { css, CSSResultGroup, html, LitElement, nothing, PropertyValues } from "lit";
import { property, query } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";

import {
  AttachInternals,
  customElement,
  dateConverter,
  defaultValue,
  Disabled,
  FormAssociated,
  formValue,
  handleImplicitSubmission,
  ImplicitSubmissionBlocker,
  internals,
  timeConverter,
  TimeParts,
} from "@m3e/web/core";

import {
  defaultDateInputMessages,
  DateInputTimeFormat,
  DateInputType,
  isDateInputTimeFormat,
  isDateInputType,
  M3eDateInputElement,
} from "@m3e/web/date-input";

import { CalendarView, defaultCalendarMessages } from "@m3e/web/calendar";
import { LocaleController, TranslationController } from "@m3e/web/core/i18n";
import { DatepickerVariant, defaultDatepickerMessages, M3eDatepickerElement } from "@m3e/web/datepicker";
import { FormFieldPresentation } from "@m3e/web/form-field";
import { SecretField } from "@m3e/web/secret";
import {
  defaultTimepickerInputMessages,
  defaultTimepickerMessages,
  M3eTimepickerElement,
  TimepickerMode,
  TimepickerOrientation,
} from "@m3e/web/timepicker";

import "@m3e/web/date-input";
import "@m3e/web/form-field";
import "@m3e/web/icon-button";
import "@m3e/web/secret";
import "@m3e/web/timepicker";

import { defaultDateFieldMessages } from "./DateFieldMessages";

/**
 * A segmented date and time field with integrated form-field presentation and picker support.
 *
 * @description
 * The `m3e-date-field` component combines `m3e-date-input` with `m3e-form-field`,
 * supports date and time entry with integrated pickers, and participates in form
 * submission and constraint validation.
 *
 * @example
 * Provide a label to create a date field with segmented entry and a calendar picker.
 *
 * ```html
 * <m3e-date-field label="Date"></m3e-date-field>
 * ```
 *
 * @example
 * Set `variant` to `outlined` or `filled`.
 *
 * ```html
 * <m3e-date-field label="Outlined"></m3e-date-field>
 * <m3e-date-field label="Filled" variant="filled"></m3e-date-field>
 * ```
 *
 * @example
 * Fields use the expressive appearance by default. Set `appearance="baseline"` to use the baseline treatment.
 *
 * ```html
 * <m3e-date-field label="Date" appearance="baseline"></m3e-date-field>
 * ```
 *
 * @example
 * Set an initial value using the `value` attribute.
 *
 * ```html
 * <m3e-date-field label="Date" value="2026-01-15"></m3e-date-field>
 * ```
 *
 * @example
 * Use `secret` to conceal sensitive content until it is revealed.
 *
 * ```html
 * <m3e-date-field label="Date of birth" value="1990-01-15" secret secret-variant="none"
 *   secret-placeholder="●●/●●/●●●●"></m3e-date-field>
 * ```
 *
 * @example
 * Generate a secret placeholder from the displayed segments.
 *
 * ```html
 * <m3e-date-field label="Date of birth" value="1990-01-15" secret secret-variant="none"
 *   secret-mask="full" secret-mask-preserve-formatting></m3e-date-field>
 * ```
 *
 * @example
 * Use `type` to choose date, time, or combined date and time entry.
 *
 * ```html
 * <m3e-date-field label="Date"></m3e-date-field>
 * <m3e-date-field label="Time" type="time"></m3e-date-field>
 * <m3e-date-field label="Appointment" type="datetime"></m3e-date-field>
 * ```
 *
 * @example
 * Choose a date or time with the integrated pickers.
 *
 * ```html
 * <m3e-date-field label="Appointment" type="datetime" value="2026-01-15T14:30:00"></m3e-date-field>
 * ```
 *
 * @example
 * Configure the integrated pickers.
 *
 * ```html
 * <m3e-date-field label="Date" datepicker-start-view="year" datepicker-start-at="2026-01-15"></m3e-date-field>
 * <m3e-date-field label="Time" type="time" timepicker-mode="input" timepicker-hide-mode-toggle></m3e-date-field>
 * ```
 *
 * @example
 * Set the variant, supporting text, and floating label.
 *
 * ```html
 * <m3e-date-field label="Outlined" hint-text="Choose a date" hide-subscript="never"></m3e-date-field>
 * <m3e-date-field label="Filled" variant="filled" float-label="always"></m3e-date-field>
 * ```
 *
 * @example
 * Use `hide-label` to visually hide a label while keeping it accessible.
 *
 * ```html
 * <m3e-date-field label="Appointment date" hide-label></m3e-date-field>
 * ```
 *
 * @example
 * Set `time-format` to `12`, `24`, or `auto`.
 *
 * ```html
 * <m3e-date-field label="Time" type="time" time-format="24" value="2026-01-15T14:30:00"></m3e-date-field>
 * ```
 *
 * @example
 * Use `show-seconds` to edit seconds.
 *
 * ```html
 * <m3e-date-field label="Time" type="time" show-seconds value="2026-01-15T14:30:45"></m3e-date-field>
 * ```
 *
 * @example
 * Use `min-date` and `max-date` to restrict dates.
 *
 * ```html
 * <m3e-date-field label="Date" value="2026-01-15" min-date="2026-01-01" max-date="2026-01-31">
 * </m3e-date-field>
 * ```
 *
 * @example
 * Set `blackoutDates` to identify unavailable dates.
 *
 * ```html
 * <m3e-date-field id="blackout-dates" label="Weekday" value="2026-01-15"></m3e-date-field>
 * ```
 *
 * ```js
 * document.querySelector("#blackout-dates").blackoutDates = (date) => date.getDay() === 0 || date.getDay() === 6;
 * ```
 *
 * @example
 * Set `specialDates` to identify dates to highlight and `specialDateLabel` to
 * provide date-specific accessible descriptions. Dates without a custom
 * description use the localized "Special date" fallback.
 *
 * ```html
 * <m3e-date-field id="special-dates" label="Date" datepicker-start-at="2026-01-15"></m3e-date-field>
 * ```
 *
 * ```js
 * const dateField = document.querySelector("#special-dates");
 * dateField.specialDates = (date) => date.getFullYear() === 2026 && date.getMonth() === 0 && date.getDate() === 20;
 * dateField.specialDateLabel = (date) =>
 *   date.getFullYear() === 2026 && date.getMonth() === 0 && date.getDate() === 20 ? "Public holiday" : null;
 * ```
 *
 * @example
 * Use `min-time` and `max-time` to restrict times.
 *
 * ```html
 * <m3e-date-field label="Time" type="time" time-format="24" value="2026-01-15T10:30:00"
 *   min-time="09:00" max-time="17:00"></m3e-date-field>
 * ```
 *
 * @example
 * Set `blackoutTimes` to identify unavailable times.
 *
 * ```html
 * <m3e-date-field id="blackout-times" label="Time" type="time" time-format="24" value="2026-01-15T10:30:00">
 * </m3e-date-field>
 * ```
 *
 * ```js
 * document.querySelector("#blackout-times").blackoutTimes = (time) => time.hour === 12;
 * ```
 *
 * @example
 * Use `required` for a required value or `error` to apply a custom validity error.
 *
 * ```html
 * <m3e-date-field label="Date" required error-text="Choose a date"></m3e-date-field>
 * <m3e-date-field label="Appointment" type="datetime" value="2026-01-15T14:30:00"
 *   error error-text="This appointment is unavailable"></m3e-date-field>
 * ```
 *
 * @example
 * Use `clearable` to provide a clear button.
 *
 * ```html
 * <m3e-date-field label="Date" value="2026-01-15" clearable clear-label="Clear date"></m3e-date-field>
 * ```
 *
 * @example
 * Use `prefix-text` and `suffix-text` for text adornments.
 *
 * ```html
 * <m3e-date-field label="Date" value="2026-01-15" prefix-text="From"></m3e-date-field>
 * ```
 *
 * @example
 * Use `readonly` to prevent editing or `disabled` to disable the field.
 *
 * ```html
 * <m3e-date-field label="Read-only date" value="2026-01-15" readonly></m3e-date-field>
 * <m3e-date-field label="Disabled date" value="2026-01-15" disabled></m3e-date-field>
 * ```
 *
 * @example
 * Use a date field in a form.
 *
 * ```html
 * <form>
 *   <m3e-date-field label="Appointment" name="appointment" type="datetime" required clearable
 *     error-text="Choose an appointment"></m3e-date-field>
 *   <m3e-button variant="filled" type="submit">Submit</m3e-button>
 *   <m3e-button type="reset">Reset</m3e-button>
 * </form>
 * ```
 *
 * @example
 * Set `--md-sys-density-scale` to adjust the field's density.
 *
 * ```html
 * <m3e-date-field label="Density -3" class="density-3"></m3e-date-field>
 * <!-- Additional fields omitted for brevity -->
 * ```
 *
 * ```css
 * .density-3 {
 *   --md-sys-density-scale: -3;
 * }
 * ```
 *
 * @example
 * Customize picker labels for localization.
 *
 * ```html
 * <m3e-date-field label="Appointment" type="datetime" calendar-label="Choose a date"
 *   timepicker-dial-label="Choose a time" confirm-label="Apply" dismiss-label="Back"></m3e-date-field>
 * ```
 *
 * @tag m3e-date-field
 *
 * @slot prefix - Content displayed before the input.
 * @slot suffix - Content displayed after the input.
 * @slot clear-icon - Overrides the clear button icon.
 * @slot datepicker-icon - Overrides the calendar button icon.
 * @slot timepicker-icon - Overrides the timepicker button icon.
 * @slot show-secret-icon - Overrides the icon used to reveal secret content.
 * @slot hide-secret-icon - Overrides the icon used to conceal secret content.
 * @slot secret-loading-indicator - Renders in the visibility button while secret content is loading.
 *
 * @attr label - The label of the field.
 * @attr name - The name used when submitting the associated form.
 * @attr value - The initial date and time as an ISO-style string.
 * @attr type - The input mode: date, time, or datetime.
 * @attr time-format - The time format: 12, 24, or auto.
 * @attr show-seconds - Whether seconds are editable.
 * @attr picker-variant - The presentation variant for both pickers.
 * @attr datepicker-start-view - The initial calendar view.
 * @attr datepicker-start-at - The initial calendar period.
 * @attr timepicker-orientation - The timepicker's layout orientation.
 * @attr timepicker-mode - The initial timepicker mode.
 * @attr timepicker-hide-mode-toggle - Whether the timepicker mode toggle is hidden.
 * @attr min-date - The minimum allowed date.
 * @attr max-date - The maximum allowed date.
 * @attr min-time - The minimum allowed time.
 * @attr max-time - The maximum allowed time.
 * @attr required - Whether a value is required.
 * @attr readonly - Whether the field is read-only.
 * @attr disabled - Whether the field is disabled.
 * @attr secret - Whether content is visually concealed until revealed.
 * @attr secret-variant - The appearance of concealed content.
 * @attr secret-placeholder - Safe replacement text displayed while concealed.
 * @attr secret-mask - The pattern used to generate a concealed placeholder.
 * @attr secret-mask-leading - The number of leading characters to show.
 * @attr secret-mask-trailing - The number of trailing characters to show.
 * @attr secret-mask-preserve-formatting - Whether non-letter, non-number, non-mark characters remain visible.
 * @attr secret-mask-fixed-length - The fixed length of a full mask, or zero to match the value.
 * @attr secret-revealed - Whether secret content is revealed.
 * @attr secret-conceal-on-blur - Whether to conceal secret content when focus leaves the field.
 * @attr secret-loading - Whether secret content is being loaded.
 * @attr show-secret-label - The accessible label for revealing secret content.
 * @attr hide-secret-label - The accessible label for concealing secret content.
 * @attr variant - The form-field appearance.
 * @attr appearance - The visual treatment of the field.
 * @attr float-label - Whether the label floats always or when needed.
 * @attr hide-label - Whether the label is visually hidden.
 * @attr hide-required-marker - Whether the required marker is hidden.
 * @attr hide-subscript - Whether hint and error content is hidden.
 * @attr hint-text - Supporting text displayed when valid.
 * @attr error-text - Text displayed when invalid.
 * @attr error - Whether to apply error-text as a custom validity error.
 * @attr prefix-text - Text displayed before the input.
 * @attr suffix-text - Text displayed after the input.
 * @attr clearable - Whether the field offers a clear button.
 * @attr clear-label - The accessible label of the clear button.
 * @attr month-label - The accessible label of the month segment.
 * @attr day-label - The accessible label of the day segment.
 * @attr year-label - The accessible label of the year segment.
 * @attr hour-label - The accessible label of the hour segment.
 * @attr minute-label - The accessible label of the minute segment.
 * @attr second-label - The accessible label of the second segment.
 * @attr period-label - The accessible label of the period segment.
 * @attr datepicker-label - The accessible label of the calendar button.
 * @attr timepicker-label - The accessible label of the timepicker button.
 * @attr confirm-label - The label of the picker confirmation buttons.
 * @attr dismiss-label - The label of the picker dismissal buttons.
 * @attr calendar-label - The calendar picker's header label.
 * @attr previous-month-label - The calendar's previous-month button label.
 * @attr previous-year-label - The calendar's previous-year button label.
 * @attr previous-multi-year-label - The calendar's previous multi-year button label.
 * @attr next-month-label - The calendar's next-month button label.
 * @attr next-year-label - The calendar's next-year button label.
 * @attr next-multi-year-label - The calendar's next multi-year button label.
 * @attr range-start-label - The calendar's range-start date description.
 * @attr range-end-label - The calendar's range-end date description.
 * @attr timepicker-dial-label - The timepicker's dial mode header.
 * @attr timepicker-input-label - The timepicker's input mode header.
 * @attr timepicker-mode-toggle-label - The timepicker's mode toggle label.
 * @attr timepicker-period-toggle-label - The timepicker's AM/PM toggle label.
 *
 * @property secretMaskFormatter - A pure function that formats a concealed placeholder.
 *
 * @fires beforeinput - Dispatched before an edit. Cancel the event to prevent a cancelable edit.
 * @fires input - Dispatched after an edit, including when the value is incomplete.
 * @fires change - Dispatched when the user commits a change.
 * @fires clear - Dispatched after the field is cleared.
 * @fires invalid - Dispatched when constraint validation fails.
 * @fires revealing - A cancelable Event before secret content is revealed.
 * @fires revealed - Dispatched after secret content is revealed.
 * @fires concealed - Dispatched after secret content is concealed.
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
 * @cssprop --m3e-form-field-outline-color - Outline color in the outlined variant.
 * @cssprop --m3e-form-field-container-color - Background color in the filled variant.
 * @cssprop --m3e-form-field-hover-container-color - Hover state layer color.
 * @cssprop --m3e-form-field-width - Width of the form field container.
 * @cssprop --m3e-form-field-icon-size - Size of prefix, suffix, and action icons.
 * @cssprop --m3e-form-field-prefix-text-trailing-space - Space between prefix text and the control.
 * @cssprop --m3e-form-field-suffix-text-leading-space - Space between the control and suffix text.
 * @cssprop --m3e-outlined-form-field-container-shape - Corner radius for the outlined container.
 * @cssprop --m3e-form-field-container-shape - Corner radius for the filled container.
 * @cssprop --m3e-form-field-hover-container-opacity - Hover state layer opacity.
 * @cssprop --m3e-form-field-disabled-color - Color for disabled text.
 * @cssprop --m3e-form-field-disabled-opacity - Opacity for disabled text.
 * @cssprop --m3e-form-field-disabled-container-color - Background color for the disabled container.
 * @cssprop --m3e-form-field-disabled-container-opacity - Opacity for the disabled container background.
 * @cssprop --m3e-date-input-color - Color of the date input text when enabled.
 * @cssprop --m3e-date-input-disabled-color - Color of the date input text when disabled.
 * @cssprop --m3e-date-input-disabled-opacity - Opacity applied to disabled date input text.
 * @cssprop --m3e-date-input-focused-container-color - Background color of the focused segment.
 * @cssprop --m3e-date-input-focused-color - Text color of the focused segment.
 * @cssprop --m3e-calendar-item-special-container-color - Background color of highlighted calendar dates.
 * @cssprop --m3e-calendar-item-special-color - Text color of highlighted calendar dates.
 * @cssprop --m3e-calendar-item-special-ripple-color - Ripple color of highlighted calendar dates.
 * @cssprop --m3e-calendar-item-special-hover-color - Hover state layer color of highlighted calendar dates.
 * @cssprop --m3e-calendar-item-special-focus-color - Focus state layer color of highlighted calendar dates.
 * @cssprop --m3e-icon-button-icon-color - Action button icon color.
 * @cssprop --m3e-icon-button-hover-icon-color - Action button icon color on hover.
 * @cssprop --m3e-icon-button-focus-icon-color - Action button icon color on focus.
 * @cssprop --m3e-icon-button-pressed-icon-color - Action button icon color when pressed.
 * @cssprop --m3e-secret-blackout-color - Color of the blackout overlay.
 * @cssprop --m3e-secret-blur-radius - Blur radius applied to concealed content.
 * @cssprop --m3e-secret-noise-color - Opaque background color beneath the static noise overlay.
 * @cssprop --m3e-secret-noise-texture-color - Color of the static noise texture.
 */
@customElement("m3e-date-field")
export class M3eDateFieldElement extends ImplicitSubmissionBlocker(
  SecretField(FormFieldPresentation(FormAssociated(Disabled(AttachInternals(LitElement))))),
) {
  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
    :host {
      display: inline-block;
      min-width: 0;
      vertical-align: middle;
      width: var(--m3e-form-field-width, 270px);
    }
    :host([hidden]) {
      display: none;
    }
    .field {
      min-width: 0;
      width: 100%;
    }
    .secret {
      flex: 1 1 auto;
      min-width: 0;
      width: 100%;
    }
    .secret [slot="placeholder"] {
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .action-icon,
    ::slotted([slot="clear-icon"]),
    ::slotted([slot="datepicker-icon"]),
    ::slotted([slot="timepicker-icon"]),
    ::slotted([slot="show-secret-icon"]),
    ::slotted([slot="hide-secret-icon"]) {
      width: 1em;
      font-size: var(--m3e-form-field-icon-size, 24px);
    }
    slot[name="clear-icon"],
    slot[name="datepicker-icon"],
    slot[name="timepicker-icon"],
    slot[name="show-secret-icon"],
    slot[name="hide-secret-icon"] {
      --m3e-icon-size: var(--m3e-form-field-icon-size, 24px);
    }
    #secret-toggle {
      --m3e-icon-button-disabled-container-color: transparent;
    }
  `;

  /** @private */ @query("m3e-date-input", true) private _input?: M3eDateInputElement;
  /** @private */ @query("m3e-datepicker") private _datepicker?: M3eDatepickerElement;
  /** @private */ @query("m3e-timepicker") private _timepicker?: M3eTimepickerElement;
  /** @private */ private _value?: Date | null;
  /** @private */ readonly #locale = new LocaleController(this);
  /** @private */ readonly #translation = new TranslationController(this, this.#locale, "dateField", {
    language: "en",
    messages: defaultDateFieldMessages,
  });
  /** @private */ readonly #dateInputTranslation = new TranslationController(this, this.#locale, "dateInput", {
    language: "en",
    messages: defaultDateInputMessages,
  });
  /** @private */ readonly #datepickerTranslation = new TranslationController(this, this.#locale, "datepicker", {
    language: "en",
    messages: defaultDatepickerMessages,
  });
  /** @private */ readonly #calendarTranslation = new TranslationController(this, this.#locale, "calendar", {
    language: "en",
    messages: defaultCalendarMessages,
  });
  /** @private */ readonly #timepickerTranslation = new TranslationController(this, this.#locale, "timepicker", {
    language: "en",
    messages: defaultTimepickerMessages,
  });
  /** @private */ readonly #timepickerInputTranslation = new TranslationController(
    this,
    this.#locale,
    "timepickerInput",
    {
      language: "en",
      messages: defaultTimepickerInputMessages,
    },
  );
  /** @private */ #customValidity = "";
  /** @private */ #secretDisplayValue = "";

  constructor() {
    super();
    this.addEventListener("invalid", () => this._input?.checkValidity());
  }

  /**
   * The selected date and time.
   * @default null
   */
  @property({ converter: dateConverter })
  get value(): Date | null {
    return this._value ?? null;
  }
  set value(value: Date | null) {
    if (value && Number.isNaN(value.getTime())) {
      console.error("[m3e-date-field] Invalid date assigned to value");
      return;
    }
    this._value = value;
  }

  /**
   * The interaction mode for date and time entry.
   * @default "date"
   */
  @property({ useDefault: true }) type: DateInputType = "date";

  /**
   * The time format used by the input and timepicker.
   * @default "12"
   */
  @property({ attribute: "time-format", useDefault: true }) timeFormat: DateInputTimeFormat = "12";

  /**
   * Whether seconds are editable.
   * @default false
   */
  @property({ attribute: "show-seconds", type: Boolean }) showSeconds = false;

  /**
   * The presentation variant for both pickers.
   * @default "auto"
   */
  @property({ attribute: "picker-variant" }) pickerVariant: DatepickerVariant = "auto";

  /**
   * The initial calendar view.
   * @default "month"
   */
  @property({ attribute: "datepicker-start-view" }) datepickerStartView: CalendarView = "month";

  /**
   * The initial calendar period.
   * @default null
   */
  @property({ attribute: "datepicker-start-at", converter: dateConverter }) datepickerStartAt: Date | null = null;

  /**
   * A predicate identifying dates to highlight in the calendar.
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
   * The timepicker's layout orientation.
   * @default "vertical"
   */
  @property({ attribute: "timepicker-orientation" }) timepickerOrientation: TimepickerOrientation = "vertical";

  /**
   * The initial timepicker mode.
   * @default "dial"
   */
  @property({ attribute: "timepicker-mode" }) timepickerMode: TimepickerMode = "dial";

  /**
   * Whether the timepicker mode toggle is hidden.
   * @default false
   */
  @property({ attribute: "timepicker-hide-mode-toggle", type: Boolean }) timepickerHideModeToggle = false;

  /**
   * The earliest permitted date.
   * @default null
   */
  @property({ attribute: "min-date", converter: dateConverter }) minDate: Date | null = null;

  /**
   * The latest permitted date.
   * @default null
   */
  @property({ attribute: "max-date", converter: dateConverter }) maxDate: Date | null = null;

  /**
   * The earliest permitted time.
   * @default null
   */
  @property({ attribute: "min-time", converter: timeConverter }) minTime: TimeParts | null = null;

  /**
   * The latest permitted time.
   * @default null
   */
  @property({ attribute: "max-time", converter: timeConverter }) maxTime: TimeParts | null = null;

  /**
   * A predicate identifying dates that cannot be selected.
   * @default null
   */
  @property({ attribute: false }) blackoutDates: ((date: Date) => boolean) | null = null;

  /**
   * A predicate identifying times that cannot be selected.
   * @default undefined
   */
  @property({ attribute: false }) blackoutTimes?: (time: TimeParts) => boolean;

  /**
   * Whether a value is required.
   * @default false
   */
  @property({ type: Boolean, useDefault: true }) required = false;

  /**
   * Whether editing is disabled while the field remains focusable.
   * @default false
   */
  @property({ type: Boolean, reflect: true, useDefault: true }) readonly = false;

  /**
   * Whether the field offers a clear button.
   * @default false
   */
  @property({ type: Boolean, reflect: true }) clearable = false;

  /**
   * The accessible label of the clear button.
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
   * The accessible label of the month segment.
   * @default "Month"
   */
  @property({ attribute: "month-label" })
  get monthLabel(): string {
    return this.#dateInputTranslation.message("month");
  }
  set monthLabel(value: string | null) {
    this.#dateInputTranslation.setOverride("month", value);
  }

  /**
   * The accessible label of the day segment.
   * @default "Day"
   */
  @property({ attribute: "day-label" })
  get dayLabel(): string {
    return this.#dateInputTranslation.message("day");
  }
  set dayLabel(value: string | null) {
    this.#dateInputTranslation.setOverride("day", value);
  }

  /**
   * The accessible label of the year segment.
   * @default "Year"
   */
  @property({ attribute: "year-label" })
  get yearLabel(): string {
    return this.#dateInputTranslation.message("year");
  }
  set yearLabel(value: string | null) {
    this.#dateInputTranslation.setOverride("year", value);
  }

  /**
   * The accessible label of the hour segment.
   * @default "Hour"
   */
  @property({ attribute: "hour-label" })
  get hourLabel(): string {
    return this.#dateInputTranslation.message("hour");
  }
  set hourLabel(value: string | null) {
    this.#dateInputTranslation.setOverride("hour", value);
  }

  /**
   * The accessible label of the minute segment.
   * @default "Minute"
   */
  @property({ attribute: "minute-label" })
  get minuteLabel(): string {
    return this.#dateInputTranslation.message("minute");
  }
  set minuteLabel(value: string | null) {
    this.#dateInputTranslation.setOverride("minute", value);
  }

  /**
   * The accessible label of the second segment.
   * @default "Second"
   */
  @property({ attribute: "second-label" })
  get secondLabel(): string {
    return this.#dateInputTranslation.message("second");
  }
  set secondLabel(value: string | null) {
    this.#dateInputTranslation.setOverride("second", value);
  }

  /**
   * The accessible label of the period segment.
   * @default "Period"
   */
  @property({ attribute: "period-label" })
  get periodLabel(): string {
    return this.#dateInputTranslation.message("period");
  }
  set periodLabel(value: string | null) {
    this.#dateInputTranslation.setOverride("period", value);
  }

  /**
   * The accessible label of the calendar button.
   * @default "Open calendar"
   */
  @property({ attribute: "datepicker-label" })
  get datepickerLabel(): string {
    return this.#translation.message("datepicker");
  }
  set datepickerLabel(value: string | null) {
    this.#translation.setOverride("datepicker", value);
  }

  /**
   * The accessible label of the timepicker button.
   * @default "Open time picker"
   */
  @property({ attribute: "timepicker-label" })
  get timepickerLabel(): string {
    return this.#translation.message("timepicker");
  }
  set timepickerLabel(value: string | null) {
    this.#translation.setOverride("timepicker", value);
  }

  /**
   * The label of the picker confirmation buttons.
   * @default "OK"
   */
  @property({ attribute: "confirm-label" })
  get confirmLabel(): string {
    return this.type === "time"
      ? this.#timepickerTranslation.message("confirm")
      : this.#datepickerTranslation.message("confirm");
  }
  set confirmLabel(value: string | null) {
    this.#datepickerTranslation.setOverride("confirm", value);
    this.#timepickerTranslation.setOverride("confirm", value);
  }

  /**
   * The label of the picker dismissal buttons.
   * @default "Cancel"
   */
  @property({ attribute: "dismiss-label" })
  get dismissLabel(): string {
    return this.type === "time"
      ? this.#timepickerTranslation.message("dismiss")
      : this.#datepickerTranslation.message("dismiss");
  }
  set dismissLabel(value: string | null) {
    this.#datepickerTranslation.setOverride("dismiss", value);
    this.#timepickerTranslation.setOverride("dismiss", value);
  }

  /**
   * The calendar picker's header label.
   * @default "Select date"
   */
  @property({ attribute: "calendar-label" })
  get calendarLabel(): string {
    return this.#datepickerTranslation.message("label");
  }
  set calendarLabel(value: string | null) {
    this.#datepickerTranslation.setOverride("label", value);
  }

  /**
   * The accessible label of the calendar's previous-month button.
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
   * The accessible label of the calendar's previous-year button.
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
   * The accessible label of the calendar's previous multi-year button.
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
   * The accessible label of the calendar's next-month button.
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
   * Accessible description for the first date in a selected calendar range.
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
   * Accessible description for the last date in a selected calendar range.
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
   * The accessible label of the calendar's next-year button.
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
   * The accessible label of the calendar's next multi-year button.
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
   * The timepicker's dial mode header.
   * @default "Select time"
   */
  @property({ attribute: "timepicker-dial-label" })
  get timepickerDialLabel(): string {
    return this.#timepickerTranslation.message("dial");
  }
  set timepickerDialLabel(value: string | null) {
    this.#timepickerTranslation.setOverride("dial", value);
  }

  /**
   * The timepicker's input mode header.
   * @default "Edit time"
   */
  @property({ attribute: "timepicker-input-label" })
  get timepickerInputLabel(): string {
    return this.#timepickerTranslation.message("input");
  }
  set timepickerInputLabel(value: string | null) {
    this.#timepickerTranslation.setOverride("input", value);
  }

  /**
   * The accessible label of the timepicker's mode toggle.
   * @default "Toggle input picker"
   */
  @property({ attribute: "timepicker-mode-toggle-label" })
  get timepickerModeToggleLabel(): string {
    return this.#timepickerTranslation.message("modeToggle");
  }
  set timepickerModeToggleLabel(value: string | null) {
    this.#timepickerTranslation.setOverride("modeToggle", value);
  }

  /**
   * The accessible label of the timepicker's AM/PM toggle.
   * @default "AM or PM"
   */
  @property({ attribute: "timepicker-period-toggle-label" })
  get timepickerPeriodToggleLabel(): string {
    return this.#timepickerInputTranslation.message("periodToggle");
  }
  set timepickerPeriodToggleLabel(value: string | null) {
    this.#timepickerInputTranslation.setOverride("periodToggle", value);
  }

  /** Whether the field is a candidate for constraint validation. */
  get willValidate(): boolean {
    return this[internals].willValidate;
  }

  /** The validity state of the field. */
  get validity(): ValidityState {
    this.#syncPendingValidity();
    return this[internals].validity;
  }

  /** The validation message, or an empty string when valid. */
  get validationMessage(): string {
    this.#syncPendingValidity();
    return this[internals].validationMessage;
  }

  /** @internal */
  override get [formValue](): string | File | FormData | null {
    return this.value?.toISOString() ?? null;
  }

  /** @private */
  get #input(): M3eDateInputElement {
    if (this.isUpdatePending) this.performUpdate();
    if (!this._input) throw new Error("The date field input is unavailable.");
    return this._input;
  }

  /** @inheritdoc */
  override focus(options?: FocusOptions): void {
    if (!this.isConnected) return;
    const input = this.#input;
    this.renderRoot.querySelector("m3e-secret")?.ensureRendered();
    this.renderRoot.querySelector("m3e-form-field")?.ensureRendered();
    input.ensureRendered();
    if (this._secretConcealed) {
      this.renderRoot.querySelector<HTMLElement>("#secret-toggle")?.focus(options);
    } else {
      input.focus(options);
    }
  }

  /** @inheritdoc */
  override blur(): void {
    this._input?.blur();
    this.renderRoot.querySelector<HTMLElement>("#secret-toggle")?.blur();
  }

  /** Clears an editable field, including partial entries, and dispatches input followed by clear. */
  clear(): void {
    if (this.disabled || this.readonly || (!this.value && (!this._input || this._input.isEmpty))) return;
    const input = this.#input;
    input.clearValue();
    this.value = null;
    this.requestUpdate();
    this.#syncValidity();
    this.focus();
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    this.dispatchEvent(new Event("clear", { bubbles: true, composed: true }));
  }

  /** Checks the field's validity and dispatches invalid when necessary. */
  checkValidity(): boolean {
    this.#syncPendingValidity();
    return this[internals].checkValidity();
  }

  /** Reports the field's validity and focuses the invalid control unless canceled. */
  reportValidity(): boolean {
    if (this.isUpdatePending) this.performUpdate();
    if (this.isConnected) {
      this.renderRoot.querySelector("m3e-secret")?.ensureRendered();
      this.renderRoot.querySelector("m3e-form-field")?.ensureRendered();
    }
    this.#syncPendingValidity();
    return this[internals].reportValidity();
  }

  /** Sets a custom validity message. Pass an empty string to clear it. */
  setCustomValidity(error: string): void {
    this.#customValidity = error;
    this.#input.setCustomValidity(error);
    this.#syncValidity();
  }

  /** Called when the associated form is reset. */
  formResetCallback(): void {
    const value = this[defaultValue] as Date | null;
    this.value = value;
    this._input?.resetValue(value);
    this.#syncValidity();
    this.renderRoot.querySelector("m3e-form-field")?.resetControlState();
  }

  /** @inheritdoc */
  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    if (changed.has("type") && !isDateInputType(this.type)) this.type = "date";
    if (changed.has("timeFormat") && !isDateInputTimeFormat(this.timeFormat)) this.timeFormat = "12";
    this._updateSecretState();
    if (this._secretConcealed) {
      this._datepicker?.hide();
      this._timepicker?.hide();
      if (!this.disabled && this._input?.matches(":focus-within")) {
        this.renderRoot.querySelector<HTMLElement>("#secret-toggle")?.focus();
      }
    }
  }

  /** @inheritdoc */
  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (this._input) {
      this._input.blackoutDates = this.blackoutDates;
      this._input.blackoutTimes = this.blackoutTimes;
      this._input.minTime = this.minTime;
      this._input.maxTime = this.maxTime;
    }
    if (this._datepicker) {
      this._datepicker.specialDates = this.specialDates;
      this._datepicker.specialDateLabel = this.specialDateLabel;
    }
    this.#syncValidity();
    if (this._secretEnabled && this._input) {
      const input = this._input;
      input.updateComplete.then(() => {
        if (!this.isConnected || this._input !== input) return;
        const displayValue = input.displayValue;
        if (displayValue !== this.#secretDisplayValue) {
          this.#secretDisplayValue = displayValue;
          this.requestUpdate();
        }
      });
    }
  }

  /** @inheritdoc */
  protected override render(): unknown {
    return html`
      <m3e-form-field
        class="field"
        variant="${this.variant}"
        appearance="${this.appearance}"
        float-label="${this.floatLabel}"
        ?hide-label="${this.hideLabel}"
        ?hide-required-marker="${this.hideRequiredMarker}"
        hide-subscript="${this.hideSubscript}"
        ?error="${this.error}"
      >
        ${this.label ? html`<label slot="label" for="input">${this.label}</label>` : nothing}
        <slot name="prefix" slot="prefix"></slot>
        ${this.prefixText ? html`<span slot="prefix-text">${this.prefixText}</span>` : nothing}
        ${this._renderSecretControl(
          html`<m3e-date-input
            id="input"
            aria-label="${ifDefined(this.label || undefined)}"
            type="${this.type}"
            time-format="${this.timeFormat}"
            ?show-seconds="${this.showSeconds}"
            min-date="${ifDefined(this.minDate?.toISOString())}"
            max-date="${ifDefined(this.maxDate?.toISOString())}"
            month-label="${ifDefined(this.#dateInputTranslation.override("month"))}"
            day-label="${ifDefined(this.#dateInputTranslation.override("day"))}"
            year-label="${ifDefined(this.#dateInputTranslation.override("year"))}"
            hour-label="${ifDefined(this.#dateInputTranslation.override("hour"))}"
            minute-label="${ifDefined(this.#dateInputTranslation.override("minute"))}"
            second-label="${ifDefined(this.#dateInputTranslation.override("second"))}"
            period-label="${ifDefined(this.#dateInputTranslation.override("period"))}"
            ?required="${this.required}"
            ?readonly="${this.readonly}"
            ?disabled="${this.disabled}"
            ?inert="${this._secretConcealed}"
            .value="${live(this.value)}"
            @beforeinput=${this.#handleBeforeInput}
            @keydown=${this.#handleInputKeyDown}
            @input=${this.#handleInput}
            @change=${this.#handleChange}
            @focusout=${this.#handleFocusOut}
          ></m3e-date-input>`,
          this.#secretDisplayValue,
        )}
        ${this.suffixText ? html`<span slot="suffix-text">${this.suffixText}</span>` : nothing}
        ${this.#renderClearButton()} ${this.type !== "time" ? this.#renderDateButton() : nothing}
        ${this.type !== "date" ? this.#renderTimeButton() : nothing} ${this._renderSecretToggle()}
        <slot name="suffix" slot="suffix"></slot>
        ${this.hintText ? html`<span slot="hint">${this.hintText}</span>` : nothing}
        ${this.errorText ? html`<span slot="error">${this.errorText}</span>` : nothing}
      </m3e-form-field>
      ${this.type !== "time"
        ? html`<m3e-datepicker
            id="datepicker"
            for="input"
            variant="${this.pickerVariant}"
            start-view="${this.datepickerStartView}"
            start-at="${ifDefined(this.datepickerStartAt?.toISOString())}"
            label="${ifDefined(this.#datepickerTranslation.override("label"))}"
            confirm-label="${ifDefined(this.#datepickerTranslation.override("confirm"))}"
            dismiss-label="${ifDefined(this.#datepickerTranslation.override("dismiss"))}"
            previous-month-label="${ifDefined(this.#calendarTranslation.override("previousMonth"))}"
            previous-year-label="${ifDefined(this.#calendarTranslation.override("previousYear"))}"
            previous-multi-year-label="${ifDefined(this.#calendarTranslation.override("previousMultiYear"))}"
            next-month-label="${ifDefined(this.#calendarTranslation.override("nextMonth"))}"
            next-year-label="${ifDefined(this.#calendarTranslation.override("nextYear"))}"
            next-multi-year-label="${ifDefined(this.#calendarTranslation.override("nextMultiYear"))}"
            range-start-label="${ifDefined(this.#calendarTranslation.override("rangeStart"))}"
            range-end-label="${ifDefined(this.#calendarTranslation.override("rangeEnd"))}"
            @change=${this.#handleDatepickerChange}
          >
          </m3e-datepicker>`
        : nothing}
      ${this.type !== "date"
        ? html`<m3e-timepicker
            id="timepicker"
            for="input"
            variant="${this.pickerVariant}"
            orientation="${this.timepickerOrientation}"
            mode="${this.timepickerMode}"
            ?hide-mode-toggle="${this.timepickerHideModeToggle}"
            confirm-label="${ifDefined(this.#timepickerTranslation.override("confirm"))}"
            dismiss-label="${ifDefined(this.#timepickerTranslation.override("dismiss"))}"
            dial-label="${ifDefined(this.#timepickerTranslation.override("dial"))}"
            input-label="${ifDefined(this.#timepickerTranslation.override("input"))}"
            hour-label="${ifDefined(this.#dateInputTranslation.override("hour"))}"
            minute-label="${ifDefined(this.#dateInputTranslation.override("minute"))}"
            second-label="${ifDefined(this.#dateInputTranslation.override("second"))}"
            mode-toggle-label="${ifDefined(this.#timepickerTranslation.override("modeToggle"))}"
            period-toggle-label="${ifDefined(this.#timepickerInputTranslation.override("periodToggle"))}"
            @beforeinput=${this.#stopPickerEvent}
            @input=${this.#stopPickerEvent}
            @change=${this.#stopPickerEvent}
          >
          </m3e-timepicker>`
        : nothing}
    `;
  }

  /** @private */
  #renderClearButton(): unknown {
    if (
      !this.clearable ||
      this.disabled ||
      this.readonly ||
      this._secretConcealed ||
      (!this.value && (!this._input || this._input.isEmpty))
    ) {
      return nothing;
    }
    return html`<m3e-icon-button
      slot="suffix"
      aria-label="${this.clearLabel}"
      lang="${ifDefined(this.#translation.language("clear"))}"
      @click=${this.clear}
    >
      <slot name="clear-icon">
        <svg
          class="action-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <path d="M5 5l14 14M19 5L5 19"></path>
        </svg>
      </slot>
    </m3e-icon-button>`;
  }

  /** @private */
  #renderDateButton(): unknown {
    return html`<m3e-icon-button
      slot="suffix"
      aria-label="${this.datepickerLabel}"
      lang="${ifDefined(this.#translation.language("datepicker"))}"
      ?disabled="${this.disabled || this.readonly || this._secretConcealed}"
    >
      <slot name="datepicker-icon">
        <svg
          class="action-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="18" height="16" rx="2"></rect>
          <path d="M7 3v4m10-4v4M3 10h18"></path>
        </svg>
      </slot>
      <m3e-datepicker-toggle for="datepicker"></m3e-datepicker-toggle>
    </m3e-icon-button>`;
  }

  /** @private */
  #renderTimeButton(): unknown {
    return html`<m3e-icon-button
      slot="suffix"
      aria-label="${this.timepickerLabel}"
      lang="${ifDefined(this.#translation.language("timepicker"))}"
      ?disabled="${this.disabled || this.readonly || this._secretConcealed}"
    >
      <slot name="timepicker-icon">
        <svg
          class="action-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9"></circle>
          <path d="M12 6v6l4 2"></path>
        </svg>
      </slot>
      <m3e-timepicker-toggle for="timepicker"></m3e-timepicker-toggle>
    </m3e-icon-button>`;
  }

  /** @private */
  #handleInputKeyDown(e: KeyboardEvent): void {
    if (this._datepicker?.isOpen || this._timepicker?.isOpen) return;
    handleImplicitSubmission(e, this);
  }

  /** @private */
  #handleBeforeInput(e: Event): void {
    e.stopPropagation();
    if (!this.dispatchEvent(new Event("beforeinput", { bubbles: true, composed: true, cancelable: e.cancelable }))) {
      e.preventDefault();
    }
  }

  /** @private */
  #handleInput(e: Event): void {
    e.stopPropagation();
    this.value = this.#input.value;
    this.requestUpdate();
    this.#syncValidity();
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  }

  /** @private */
  #handleChange(e: Event): void {
    e.stopPropagation();
    this.value = this.#input.value;
    this.#syncValidity();
    this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
  }

  /** @private */
  #handleFocusOut(): void {
    this.#syncValidity();
  }

  /** @private */
  #handleDatepickerChange(e: Event): void {
    e.stopPropagation();
    const picker = e.currentTarget;
    if (picker instanceof M3eDatepickerElement && this.type === "datetime" && this.value) {
      if (picker.date) {
        const date = new Date(picker.date);
        date.setHours(
          this.value.getHours(),
          this.value.getMinutes(),
          this.value.getSeconds(),
          this.value.getMilliseconds(),
        );
        picker.date = date;
      }
    }
  }

  /** @private */
  #stopPickerEvent(e: Event): void {
    e.stopPropagation();
  }

  /** @private */
  #syncPendingValidity(): void {
    if (this.isUpdatePending) this.performUpdate();
    this.#syncValidity();
  }

  /** @private */
  #syncValidity(): void {
    if (!this.isConnected) {
      this[internals].setValidity(this.#customValidity ? { customError: true } : {}, this.#customValidity);
      return;
    }
    if (!this._input) return;
    this._input.ensureRendered();
    this._input.markAsTouched();
    const validity = this._input.validity;
    const anchor = this._secretConcealed
      ? (this.renderRoot.querySelector<HTMLElement>("#secret-toggle") ?? this._input)
      : (this._input.validationAnchor ?? this._input);
    this[internals].setValidity(
      this._input.willValidate ? validity : {},
      this._input.willValidate ? this._input.validationMessage : "",
      anchor,
    );
  }
}

interface M3eDateFieldElementEventMap extends HTMLElementEventMap {
  revealing: Event;
  revealed: Event;
  concealed: Event;
}

export interface M3eDateFieldElement {
  addEventListener<K extends keyof M3eDateFieldElementEventMap>(
    type: K,
    listener: (this: M3eDateFieldElement, e: M3eDateFieldElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener<K extends keyof M3eDateFieldElementEventMap>(
    type: K,
    listener: (this: M3eDateFieldElement, e: M3eDateFieldElementEventMap[K]) => void,
    options?: boolean | EventListenerOptions,
  ): void;
}

declare global {
  interface HTMLElementTagNameMap {
    "m3e-date-field": M3eDateFieldElement;
  }
}
