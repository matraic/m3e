import { css, CSSResultGroup, html, LitElement, nothing, PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { LocaleController, LocalizedConstraintValidation, TranslationController } from "@m3e/web/core/i18n";

import {
  addCustomState,
  AttachInternals,
  ConstraintValidation,
  customElement,
  dateConverter,
  defaultValidationMessageLanguage,
  defaultValidationMessages,
  deleteCustomState,
  DesignToken,
  Dirty,
  Disabled,
  FormAssociated,
  formValue,
  hasCustomState,
  handleImplicitSubmission,
  ImplicitSubmissionBlocker,
  isDisabledMixin,
  ReadOnly,
  Required,
  Role,
  setCustomState,
  timeConverter,
  TimeParts,
  Touched,
  validate,
  ValidationMessages,
  waitForUpdate,
} from "@m3e/web/core";

import type { FormFieldControl } from "@m3e/web/form-field";

import { DateInputType, isDateInputType } from "./DateInputType";
import { DateInputTimeFormat, isDateInputTimeFormat } from "./DateInputTimeFormat";
import { defaultDateInputMessages } from "./DateInputMessages";

/** Identifies which segment of the date input is being edited. */
type DateInputFieldSegment = "month" | "day" | "year" | "hour" | "minute" | "second" | "period";

/** An input buffer for date parts. */
type DateInputBuffer<T> = {
  year?: T;
  month?: T;
  day?: T;
  hour?: T;
  minute?: T;
  second?: T;
  period?: T;
};

/**
 * A segmented input for entering date and/or time values using a keyboard.
 *
 * @description
 * The `m3e-date-input` component provides a segmented input for editing
 * date and/or time values. It supports date-only, time-only, and combined date/time entry,
 * and integrates with `m3e-form-field`, `m3e-datepicker`, and `m3e-timepicker`. Each segment
 * is independently editable for precise, accessible, form-friendly interaction.
 *
 * Date string handling: date attributes accept ISO-style strings. `yyyy-MM-dd` is
 * interpreted as a local date, and `yyyy-MM-ddTHH:mm:ss` as local date and time.
 * A timestamp ending in `Z` or an offset such as `+05:30` represents an instant;
 * its local date may differ from the date in the string. Timestamps may include
 * three fractional-second digits. Unrecognized string formats convert to `null`.
 * Date properties are `Date` objects or `null`.
 *
 * @example
 * Place the date input in an outlined form field and match the label's `for` to the input's `id`.
 *
 * ```html
 * <m3e-form-field variant="outlined">
 *   <label slot="label" for="field">Date Field</label>
 *   <m3e-date-input id="field"></m3e-date-input>
 *   <span slot="hint">MM/DD/YYYY</span>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Set `value` to an ISO date string to prefill the date field.
 *
 * ```html
 * <m3e-form-field variant="outlined">
 *   <label slot="label" for="field">Date Field</label>
 *   <m3e-date-input id="field" value="2026-01-01"></m3e-date-input>
 *   <span slot="hint">MM/DD/YYYY</span>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Set `type="time"` to show time segments or `type="datetime"` to show both date and time segments.
 *
 * ```html
 * <m3e-form-field variant="outlined">
 *   <label slot="label" for="field1">Time Field</label>
 *   <m3e-date-input id="field1" type="time" value="2026-01-01T23:30:00Z"></m3e-date-input>
 *   <span slot="hint">HH:MM</span>
 * </m3e-form-field>
 *
 * <m3e-form-field variant="outlined">
 *   <label slot="label" for="field2">Date-time Field</label>
 *   <m3e-date-input id="field2" type="datetime" value="2026-01-01T23:30:00Z"></m3e-date-input>
 *   <span slot="hint">MM/DD/YYYY HH:MM</span>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Set each picker's `for` to the id of the date input it updates. Set each toggle's `for` to the id of the picker it opens.
 *
 * ```html
 * <m3e-form-field variant="outlined">
 *   <label slot="label" for="field1">Date Picker</label>
 *   <m3e-date-input id="field1"></m3e-date-input>
 *   <m3e-icon-button aria-label="Open calendar" slot="suffix">
 *     <m3e-icon name="calendar_today"></m3e-icon>
 *     <m3e-datepicker-toggle for="datepicker1"></m3e-datepicker-toggle>
 *   </m3e-icon-button>
 *   <span slot="hint">MM/DD/YYYY</span>
 * </m3e-form-field>
 * <m3e-datepicker id="datepicker1" for="field1"></m3e-datepicker>
 *
 * <m3e-form-field variant="outlined">
 *   <label slot="label" for="field2">Time Picker</label>
 *   <m3e-date-input id="field2" type="time"></m3e-date-input>
 *   <m3e-icon-button aria-label="Open time picker" slot="suffix">
 *     <m3e-icon name="schedule"></m3e-icon>
 *     <m3e-timepicker-toggle for="timepicker1"></m3e-timepicker-toggle>
 *   </m3e-icon-button>
 *   <span slot="hint">HH:MM</span>
 * </m3e-form-field>
 * <m3e-timepicker id="timepicker1" for="field2"></m3e-timepicker>
 *
 * <m3e-form-field variant="outlined">
 *   <label slot="label" for="field3">Datetime Picker</label>
 *   <m3e-date-input id="field3" type="datetime"></m3e-date-input>
 *   <m3e-icon-button aria-label="Open calendar" slot="suffix">
 *     <m3e-icon name="calendar_today"></m3e-icon>
 *     <m3e-datepicker-toggle for="datepicker2"></m3e-datepicker-toggle>
 *   </m3e-icon-button>
 *   <m3e-icon-button aria-label="Open time picker" slot="suffix">
 *     <m3e-icon name="schedule"></m3e-icon>
 *     <m3e-timepicker-toggle for="timepicker2"></m3e-timepicker-toggle>
 *   </m3e-icon-button>
 *   <span slot="hint">MM/DD/YYYY HH:MM</span>
 * </m3e-form-field>
 * <m3e-datepicker id="datepicker2" for="field3"></m3e-datepicker>
 * <m3e-timepicker id="timepicker2" for="field3"></m3e-timepicker>
 * ```
 *
 * @example
 * Set `time-format="24"` on time and date-time fields to use a 24-hour clock.
 *
 * ```html
 * <m3e-form-field variant="outlined">
 *   <label slot="label" for="field1">Time Field</label>
 *   <m3e-date-input id="field1" type="time" time-format="24" value="2026-01-01T23:30:00Z">
 *   </m3e-date-input>
 *   <span slot="hint">HH:MM</span>
 * </m3e-form-field>
 *
 * <m3e-form-field variant="outlined">
 *   <label slot="label" for="field2">Date-time Field</label>
 *   <m3e-date-input id="field2" type="datetime" time-format="24" value="2026-01-01T23:30:00Z">
 *   </m3e-date-input>
 *   <span slot="hint">MM/DD/YYYY HH:MM</span>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Add `show-seconds` to time and date-time fields to make seconds editable.
 *
 * ```html
 * <m3e-form-field variant="outlined">
 *   <label slot="label" for="field1">Time Field</label>
 *   <m3e-date-input id="field1" type="time" show-seconds value="2026-01-01T23:30:00Z">
 *   </m3e-date-input>
 *   <span slot="hint">HH:MM:SS</span>
 * </m3e-form-field>
 *
 * <m3e-form-field variant="outlined">
 *   <label slot="label" for="field2">Date-time Field</label>
 *   <m3e-date-input id="field2" type="datetime" show-seconds value="2026-01-01T23:30:00Z">
 *   </m3e-date-input>
 *   <span slot="hint">MM/DD/YYYY HH:MM:SS</span>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Add `disabled` to display the preset date without allowing interaction.
 *
 * ```html
 * <m3e-form-field variant="outlined">
 *   <label slot="label" for="field">Date Field</label>
 *   <m3e-date-input id="field" value="2026-01-01" disabled></m3e-date-input>
 *   <span slot="hint">MM/DD/YYYY</span>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Add `readonly` to prevent editing while keeping the field focusable and its segments navigable.
 *
 * ```html
 * <m3e-form-field variant="outlined">
 *   <label slot="label" for="field">Date Field</label>
 *   <m3e-date-input id="field" value="2026-01-01" readonly></m3e-date-input>
 *   <span slot="hint">MM/DD/YYYY</span>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Add `required` to make the date field invalid when empty.
 *
 * ```html
 * <m3e-form-field variant="outlined">
 *   <label slot="label" for="field">Date Field</label>
 *   <m3e-date-input id="field" required></m3e-date-input>
 *   <span slot="hint">MM/DD/YYYY</span>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Use `min-date` and `max-date` to validate the date against a permitted range.
 *
 * ```html
 * <m3e-form-field variant="outlined">
 *   <label slot="label" for="field">Date Field</label>
 *   <m3e-date-input id="field" value="2026-01-01" min-date="2026-01-01" max-date="2026-04-30">
 *   </m3e-date-input>
 *   <span slot="hint">MM/DD/YYYY</span>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Set `blackoutDates` to a predicate that marks dates invalid. Provide an input with id `blackout-dates` and an `isWeekend(date)` function that returns a boolean. Run the script after the element is available and upgraded.
 *
 * ```js
 * document.querySelector("#blackout-dates").blackoutDates = (date) => isWeekend(date);
 * ```
 *
 * @example
 * Use `min-time` and `max-time` to validate the time against a permitted range.
 *
 * ```html
 * <m3e-form-field variant="outlined">
 *   <label slot="label" for="field">Time Field</label>
 *   <m3e-date-input
 *     id="field"
 *     type="time"
 *     value="2026-01-01T13:15:00Z"
 *     min-time="8:15 AM"
 *     max-time="5:30 PM"
 *   ></m3e-date-input>
 *   <span slot="hint">HH:MM</span>
 * </m3e-form-field>
 * ```
 *
 * @example
 * Set `blackoutTimes` to a predicate that marks times invalid. Provide an input with id `blackout-times`. Run the script after the element is available and upgraded.
 *
 * ```js
 * document.querySelector("#blackout-times").blackoutTimes = (t) => t.hour < 8 || t.hour > 18;
 * ```
 *
 * @tag m3e-date-input
 *
 * @attr value - The value of the input.
 * @attr type - The interaction mode for editing date and/or time values.
 * @attr show-seconds - Whether to show seconds.
 * @attr time-format - Format used when editing time values.
 * @attr min-date - The minimum date that can be selected.
 * @attr max-date - The maximum date that can be selected.
 * @attr min-time - The minimum time that can be selected.
 * @attr max-time - The maximum time that can be selected.
 * @attr month-label - The accessible label given to the month segment.
 * @attr day-label - The accessible label given to the day segment.
 * @attr year-label - The accessible label given to the year segment.
 * @attr hour-label - The accessible label given to the hour segment.
 * @attr minute-label - The accessible label given to the minute segment.
 * @attr second-label - The accessible label given to the second segment.
 * @attr period-label - The accessible label given to the period segment (AM/PM).
 * @attr disabled - Whether the element is disabled.
 * @attr readonly - Whether the element is read-only.
 * @attr required - Whether a value is required for the element.
 * @attr name - The name that identifies the element when submitting the associated form.
 *
 * @fires beforeinput - Dispatched before a segment edit; canceling it prevents the edit.
 * @fires input - Dispatched after a segment edit, including when the value remains incomplete.
 * @fires change - Dispatched when focus leaves after a segment edit.
 * @fires invalid - Dispatched when a form is submitted and the element fails constraint validation.
 *
 * @cssprop --m3e-date-input-color - Color of the date input text when enabled.
 * @cssprop --m3e-date-input-disabled-color - Color of the date input text when disabled.
 * @cssprop --m3e-date-input-disabled-opacity - Opacity applied to the disabled date input text.
 * @cssprop --m3e-date-input-focused-container-color - Background color of the selected date input segment when focused.
 * @cssprop --m3e-date-input-focused-color - Text color of the selected date input segment when focused.
 */
@customElement("m3e-date-input")
export class M3eDateInputElement
  extends ImplicitSubmissionBlocker(
    Dirty(
      Touched(
        Required(
          LocalizedConstraintValidation(
            ConstraintValidation(FormAssociated(ReadOnly(Disabled(AttachInternals(Role(LitElement, "group")))))),
          ),
          false,
        ),
      ),
    ),
  )
  implements FormFieldControl
{
  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
    :host {
      display: inline-block;
      text-align: start;
    }
    :host([hidden]) {
      display: none;
    }
    .base {
      display: inline-flex;
      width: 100%;
      align-items: center;
      flex-wrap: nowrap;
      overflow: hidden;
      vertical-align: baseline;
      user-select: none;
    }
    :host(:not([aria-disabled="true"])) .base {
      color: var(--m3e-date-input-color, ${DesignToken.color.onSurface});
    }
    :host([aria-disabled="true"]) .base {
      color: color-mix(
        in srgb,
        var(--m3e-date-input-disabled-color, ${DesignToken.color.onSurface}) var(--m3e-date-input-disabled-opacity, 38%),
        transparent
      );
    }
    .segment {
      flex: none;
    }
    .field {
      caret-color: transparent;
      outline: none;
    }
    .literal {
      white-space: pre;
    }
    .base,
    .segment {
      direction: ltr;
    }
    :host(:not(:is(:state(--focus), :--focus)):is(:state(--empty), :--empty)) .segment {
      opacity: 0;
    }
    :host(:not([aria-disabled="true"])) .base,
    :host(:not([aria-disabled="true"])) .segment {
      cursor: text;
    }
    :host(:not([aria-disabled="true"])) .segment {
      user-select: none;
    }
    :host([aria-disabled="true"]) .segment {
      user-select: text;
    }
    :host(:not([aria-disabled="true"])) .segment:focus,
    :host(:not([aria-disabled="true"])) .segment::selection {
      background-color: var(--m3e-date-input-focused-container-color, Highlight);
      color: var(--m3e-date-input-focused-color, HighlightText);
    }
  `;

  /** @private */ _val: Date | null = null;

  /** @private */ #format: Intl.DateTimeFormatPart[] = [];
  /** @private */ readonly #locale = new LocaleController(this);
  /** @private */ readonly #translation = new TranslationController(this, this.#locale, "dateInput", {
    language: "en",
    messages: defaultDateInputMessages,
  });
  /** @private */ readonly #validationTranslation = new TranslationController(
    this,
    this.#locale,
    "dateInputValidation",
    {
      language: "en",
      messages: {
        date: {
          typeMismatch: "Enter a valid date.",
          rangeUnderflow: "Date is too early.",
          rangeOverflow: "Date is too late.",
          customError: "Date is within a disabled range.",
        },
        time: {
          typeMismatch: "Enter a valid time.",
          rangeUnderflow: "Time is too early.",
          rangeOverflow: "Time is too late.",
          customError: "Time is within a disabled range.",
        },
        datetime: {
          typeMismatch: "Enter a valid date and time.",
          rangeUnderflow: "Date and time are too early.",
          rangeOverflow: "Date and time are too late.",
          customError: "Date and time are within a disabled range.",
        },
      },
    },
  );
  /** @private */ #formatLocale = "";
  /** @private */ #localeFocus?: DateInputFieldSegment;
  /** @private */ #timeFormat: Exclude<DateInputTimeFormat, "auto"> = "12";
  /** @private */ #changed = false;
  /** @private */ #pendingFocus?: () => void;
  /** @private */ #ignoreValueUpdate = false;
  // Keep other segments intact while a typed value is still provisional.
  /** @private */ #bufferedValue?: Date;

  /** @private */ @state() private _activeField: DateInputFieldSegment = "month";
  /** @private */ @state() private _value: DateInputBuffer<number> = {};
  /** @private */ @state() private _buffer: DateInputBuffer<string> = {};

  /**
   * The value of the input.
   * @default null
   */
  @property({ converter: dateConverter }) get value(): Date | null {
    return this._val;
  }
  set value(value: Date | null) {
    if (value && Number.isNaN(value.getTime())) {
      console.error("[m3e-date-input] Invalid date assigned to value");
      return;
    }
    this._val = value;
  }

  /** The interaction mode for editing date and/or time values. */
  @property() type: DateInputType = "date";

  /**
   * Whether to show seconds.
   * @default false
   */
  @property({ attribute: "show-seconds", type: Boolean }) showSeconds = false;

  /**
   * Format used when editing time values.
   * @default "12"
   */
  @property({ attribute: "time-format" }) timeFormat: DateInputTimeFormat = "12";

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
   * A function used to determine whether a date cannot be selected.
   * @default null
   */
  @property({ attribute: false }) blackoutDates: ((date: Date) => boolean) | null = null;

  /**
   * The minimum time that can be selected.
   * @default null
   */
  @property({ attribute: "min-time", converter: timeConverter }) minTime: TimeParts | null = null;

  /**
   * The maximum time that can be selected.
   * @default null
   */
  @property({ attribute: "max-time", converter: timeConverter }) maxTime: TimeParts | null = null;

  /** A function used to determine whether a time cannot be selected. */
  @property({ attribute: false }) blackoutTimes?: (time: TimeParts) => boolean;

  /**
   * The accessible label given to the month segment.
   * @default "Month"
   */
  @property({ attribute: "month-label" })
  get monthLabel(): string {
    return this.#translation.message("month");
  }
  set monthLabel(value: string | null) {
    this.#translation.setOverride("month", value);
  }

  /**
   * The accessible label given to the day segment.
   * @default "Day"
   */
  @property({ attribute: "day-label" })
  get dayLabel(): string {
    return this.#translation.message("day");
  }
  set dayLabel(value: string | null) {
    this.#translation.setOverride("day", value);
  }

  /**
   * The accessible label given to the year segment.
   * @default "Year"
   */
  @property({ attribute: "year-label" })
  get yearLabel(): string {
    return this.#translation.message("year");
  }
  set yearLabel(value: string | null) {
    this.#translation.setOverride("year", value);
  }

  /**
   * The accessible label given to the hour segment.
   * @default "Hour"
   */
  @property({ attribute: "hour-label" })
  get hourLabel(): string {
    return this.#translation.message("hour");
  }
  set hourLabel(value: string | null) {
    this.#translation.setOverride("hour", value);
  }

  /**
   * The accessible label given to the minute segment.
   * @default "Minute"
   */
  @property({ attribute: "minute-label" })
  get minuteLabel(): string {
    return this.#translation.message("minute");
  }
  set minuteLabel(value: string | null) {
    this.#translation.setOverride("minute", value);
  }

  /**
   * The accessible label given to the second segment.
   * @default "Second"
   */
  @property({ attribute: "second-label" })
  get secondLabel(): string {
    return this.#translation.message("second");
  }
  set secondLabel(value: string | null) {
    this.#translation.setOverride("second", value);
  }

  /**
   * The accessible label given to the period segment (AM/PM).
   * @default "Period"
   */
  @property({ attribute: "period-label" })
  get periodLabel(): string {
    return this.#translation.message("period");
  }
  set periodLabel(value: string | null) {
    this.#translation.setOverride("period", value);
  }

  /** @inheritdoc @private */
  override get [formValue](): string | File | FormData | null {
    return !this.disabled ? (this.value?.toISOString() ?? null) : null;
  }

  /** @inheritdoc */
  get shouldLabelFloat(): boolean {
    return hasCustomState(this, "--focus") || !this.isEmpty;
  }

  /**
   * Whether all segments in the current editing mode are empty.
   * A partial entry is not empty, even when `value` is `null`.
   */
  get isEmpty(): boolean {
    if (this.value) return false;

    switch (this.type) {
      case "date":
        return this._value.year === undefined && this._value.month === undefined && this._value.day === undefined;

      case "time":
        return (
          this._value.hour === undefined &&
          this._value.minute === undefined &&
          (!this.showSeconds || this._value.second === undefined) &&
          (this.#timeFormat === "24" || this._value.period === undefined)
        );

      case "datetime":
        return (
          this._value.year === undefined &&
          this._value.month === undefined &&
          this._value.day === undefined &&
          this._value.hour === undefined &&
          this._value.minute === undefined &&
          (!this.showSeconds || this._value.second === undefined) &&
          (this.#timeFormat === "24" || this._value.period === undefined)
        );
    }
  }

  /** @private */
  private get _isPartiallyEmpty(): boolean {
    if (this.type === "date") {
      const any = this._value.year !== undefined || this._value.month !== undefined || this._value.day !== undefined;
      const all = this._value.year !== undefined && this._value.month !== undefined && this._value.day !== undefined;
      return any && !all;
    }

    if (this.type === "time") {
      const any =
        this._value.hour !== undefined ||
        this._value.minute !== undefined ||
        (this.showSeconds && this._value.second !== undefined) ||
        (this.#timeFormat === "12" && this._value.period !== undefined);
      const all =
        this._value.hour !== undefined &&
        this._value.minute !== undefined &&
        (!this.showSeconds || this._value.second !== undefined) &&
        (this.#timeFormat === "24" || this._value.period !== undefined);
      return any && !all;
    }

    const any =
      this._value.year !== undefined ||
      this._value.month !== undefined ||
      this._value.day !== undefined ||
      this._value.hour !== undefined ||
      this._value.minute !== undefined ||
      (this.showSeconds && this._value.second !== undefined) ||
      (this.#timeFormat === "12" && this._value.period !== undefined);

    const all =
      this._value.year !== undefined &&
      this._value.month !== undefined &&
      this._value.day !== undefined &&
      this._value.hour !== undefined &&
      this._value.minute !== undefined &&
      (!this.showSeconds || this._value.second !== undefined) &&
      (this.#timeFormat === "24" || this._value.period !== undefined);

    return any && !all;
  }

  /** @inheritdoc */
  override get [defaultValidationMessages](): Readonly<ValidationMessages> {
    return { ...super[defaultValidationMessages], ...this.#validationTranslation.value.messages[this.type] };
  }

  /** @internal */
  override [defaultValidationMessageLanguage](key: keyof ValidationMessages): string | undefined {
    if (key === "typeMismatch" || key === "rangeUnderflow" || key === "rangeOverflow" || key === "customError") {
      return this.#validationTranslation.value.language;
    }
    return super[defaultValidationMessageLanguage](key);
  }

  /** @internal */
  override [validate](): ValidityStateFlags | undefined {
    const validity = super[validate]();
    if (!validity && this._value && !this.readOnly) {
      // Value is missing when required and empty
      if (this.required && this.isEmpty) {
        return { valueMissing: true };
      }

      // Type mismatch if partially populated
      if (this._isPartiallyEmpty) {
        return { typeMismatch: true };
      }

      if (this.value) {
        const validateDate = (date: Date): ValidityStateFlags | undefined => {
          if (this.minDate && date < this.minDate) return { rangeUnderflow: true };
          if (this.maxDate && date > this.maxDate) return { rangeOverflow: true };
          if (this.blackoutDates?.(date)) return { customError: true };
          return undefined;
        };

        const validateTime = (date: Date): ValidityStateFlags | undefined => {
          const parts = { hour: date.getHours(), minute: date.getMinutes(), second: date.getSeconds() };
          const mins = parts.hour * 60 + parts.minute + (parts.second ? parts.second / 60 : 0);

          if (this.minTime) {
            const min =
              this.minTime.hour * 60 + this.minTime.minute + (this.minTime.second ? this.minTime.second / 60 : 0);
            if (mins < min) return { rangeUnderflow: true };
          }

          if (this.maxTime) {
            const max =
              this.maxTime.hour * 60 + this.maxTime.minute + (this.maxTime.second ? this.maxTime.second / 60 : 0);
            if (mins > max) return { rangeOverflow: true };
          }

          if (this.blackoutTimes?.(parts)) return { customError: true };
          return undefined;
        };

        switch (this.type) {
          case "date":
            return validateDate(this.value);
          case "time":
            return validateTime(this.value);
          case "datetime":
            return validateDate(this.value) ?? validateTime(this.value);
        }
      }
    }
    return validity;
  }

  /** @inheritdoc */
  override focus(options?: FocusOptions): void {
    this.validationAnchor?.focus(options);
  }

  /** @internal */
  get validationAnchor(): HTMLSpanElement | null {
    return this.shadowRoot?.querySelector<HTMLSpanElement>("[tabindex='0']") ?? null;
  }

  /** @internal */
  ensureRendered(): void {
    if (this.isUpdatePending) this.performUpdate();
  }

  /** @internal */
  get displayValue(): string {
    this.ensureRendered();
    if (this.isEmpty) return "";
    return [...(this.shadowRoot?.querySelectorAll(".base > .segment") ?? [])]
      .map((segment) => segment.textContent ?? "")
      .join("");
  }

  /** @internal */
  clearValue(): void {
    this.value = null;
    this._buffer = {};
    this.#updateValueBuffer();
  }

  /** @internal */
  resetValue(value: Date | null): void {
    this.value = value;
    this.#changed = false;
    this._buffer = {};
    this.#updateValueBuffer();
    this.markAsPristine();
    this.markAsUntouched();
  }

  /** @inheritdoc */
  override blur(): void {
    this.validationAnchor?.blur();
  }

  /** @internal */
  async applyPickerValue(date: Date | null, part: "date" | "time"): Promise<boolean> {
    if (this.type === "datetime" && !this.value && date) {
      const { year, month, day, hour, minute, second, period } = this._value;
      const hasDate = year !== undefined || month !== undefined || day !== undefined;
      const hasTime =
        hour !== undefined ||
        minute !== undefined ||
        (this.showSeconds && second !== undefined) ||
        (this.#timeFormat === "12" && period !== undefined);

      if (part === "date" && hasTime) {
        const nextYear = date.getFullYear();
        const nextMonth = date.getMonth() + 1;
        const nextDay = date.getDate();
        if (year === nextYear && month === nextMonth && day === nextDay) return false;
        this._value = { ...this._value, year: nextYear, month: nextMonth, day: nextDay };
        this._buffer = { ...this._buffer, year: undefined, month: undefined, day: undefined };
        await this.#updateValue();
        return true;
      }

      if (part === "time" && hasDate) {
        const nextHour = date.getHours();
        const nextMinute = date.getMinutes();
        const nextSecond = this.showSeconds ? date.getSeconds() : second;
        const nextPeriod = nextHour >= 12 ? 1 : 0;
        if (
          hour === nextHour &&
          minute === nextMinute &&
          (!this.showSeconds || second === nextSecond) &&
          (this.#timeFormat === "24" || period === nextPeriod)
        ) {
          return false;
        }
        this._value = { ...this._value, hour: nextHour, minute: nextMinute, second: nextSecond, period: nextPeriod };
        this._buffer = { ...this._buffer, hour: undefined, minute: undefined, second: undefined, period: undefined };
        await this.#updateValue();
        return true;
      }
    }

    if (this.value?.getTime() === date?.getTime()) return false;
    this.value = date;
    await waitForUpdate(this);
    return true;
  }

  /** @inheritdoc */
  protected override willUpdate(_changedProperties: PropertyValues<this>): void {
    super.willUpdate(_changedProperties);

    const localeChanged = this.#formatLocale !== this.#locale.locale;
    this.#formatLocale = this.#locale.locale;

    if (localeChanged && this.shadowRoot?.activeElement?.classList.contains("field")) {
      this.#localeFocus = this._activeField;
    }

    if (_changedProperties.has("timeFormat") || localeChanged) {
      if (!isDateInputTimeFormat(this.timeFormat)) {
        this.timeFormat = "12";
      }
      this.#timeFormat =
        this.timeFormat !== "auto"
          ? this.timeFormat
          : new Intl.DateTimeFormat(this.#locale.locale, { hour: "numeric" }).resolvedOptions().hour12
            ? "12"
            : "24";
    }

    if (
      _changedProperties.has("type") ||
      _changedProperties.has("timeFormat") ||
      _changedProperties.has("showSeconds") ||
      localeChanged
    ) {
      if (!isDateInputType(this.type)) {
        this.type = "date";
      }
      switch (this.type) {
        case "date":
          this.#format = new Intl.DateTimeFormat(this.#locale.locale, {
            calendar: "gregory",
            year: "numeric",
            month: "numeric",
            day: "numeric",
          }).formatToParts();
          break;

        case "time":
          this.#format = new Intl.DateTimeFormat(this.#locale.locale, {
            hour: "numeric",
            minute: "numeric",
            hour12: this.#timeFormat === "12",
            ...(this.showSeconds ? { second: "numeric" } : {}),
          }).formatToParts();
          break;

        case "datetime":
          this.#format = new Intl.DateTimeFormat(this.#locale.locale, {
            calendar: "gregory",
            year: "numeric",
            month: "numeric",
            day: "numeric",
            hour: "numeric",
            minute: "numeric",
            hour12: this.#timeFormat === "12",
            ...(this.showSeconds ? { second: "numeric" } : {}),
          }).formatToParts();
          break;
      }

      if (
        _changedProperties.has("type") ||
        !this.#format.some((part) => (part.type === "dayPeriod" ? "period" : part.type) === this._activeField)
      ) {
        this._activeField = <DateInputFieldSegment>(
          this.#format.filter((x) => ["month", "day", "year", "hour", "minute", "second"].includes(x.type))[0].type
        );
      }
    }

    if (_changedProperties.has("value")) {
      if (!this.#ignoreValueUpdate && this.value !== this.#bufferedValue) {
        this.#updateValueBuffer();
      }
      this.#bufferedValue = undefined;
    }

    if (_changedProperties.has("value") || _changedProperties.has(<keyof M3eDateInputElement>"_value")) {
      setCustomState(this, "--empty", this.isEmpty);
    }

    if (this.id && (_changedProperties.has("disabled") || _changedProperties.has("readOnly"))) {
      // When disabled or readonly and attached to a picker, automatically disable the picker's toggle button.
      const root = this.getRootNode() as ParentNode;
      if (root) {
        // There could be a datepicker and timepicker associated with the input.
        const datepicker = root.querySelector(`m3e-datepicker[for="${this.id}"]`);
        if (datepicker?.id) {
          const toggle = root.querySelector(`m3e-datepicker-toggle[for="${datepicker.id}"]`);
          if (toggle && isDisabledMixin(toggle.parentElement)) {
            toggle.parentElement.disabled = this.disabled || this.readOnly || this.inert;
          }
        }

        const timepicker = root.querySelector(`m3e-timepicker[for="${this.id}"]`);
        if (timepicker?.id) {
          const toggle = root.querySelector(`m3e-timepicker-toggle[for="${timepicker.id}"]`);
          if (toggle && isDisabledMixin(toggle.parentElement)) {
            toggle.parentElement.disabled = this.disabled || this.readOnly || this.inert;
          }
        }
      }
    }
  }

  /** @inheritdoc */
  protected override updated(changedProperties: PropertyValues<this>): void {
    super.updated(changedProperties);

    if (this.#localeFocus) {
      const field =
        this.shadowRoot?.getElementById(this.#localeFocus) ?? this.shadowRoot?.getElementById(this._activeField);
      field?.focus();
      this.#localeFocus = undefined;
    }
  }

  /** @inheritdoc */
  protected override render(): unknown {
    // Intl is used to determine the order to present segments.
    return html` <div
      class="base"
      tabindex="-1"
      @pointerdown=${this.#handlePointerDown}
      @click=${this.#handleClick}
      @focusout=${this.#handleFocusOut}
    >
      ${this.#format.map((part) => {
        switch (part.type) {
          case "month": {
            // Use the long month name for ARIA value text.
            const valueText =
              this._value.month !== undefined
                ? new Intl.DateTimeFormat(this.#locale.locale, { calendar: "gregory", month: "long" }).format(
                    new Date(2000, this._value.month - 1, 1),
                  )
                : undefined;
            return this.#renderField(
              part.type,
              this._buffer.month ?? this._value.month,
              2,
              "mm",
              1,
              12,
              this.monthLabel,
              valueText,
            );
          }

          case "day": {
            // To get max day: if year is undefined, use 2000; if month is undefined, use January
            const max = new Date(this._value.year ?? 2000, this._value.month ?? 1, 0).getDate();
            return this.#renderField(part.type, this._buffer.day ?? this._value.day, 2, "dd", 1, max, this.dayLabel);
          }

          case "year":
            return this.#renderField(
              part.type,
              this._buffer.year ?? this._value.year,
              4,
              "yyyy",
              1,
              9999,
              this.yearLabel,
            );

          case "hour": {
            const numeric = this._buffer.hour ?? this._value.hour;

            let displayValue = numeric;
            if (this.#timeFormat === "12" && numeric !== undefined) {
              displayValue = Number(numeric) % 12 || 12;
            }

            return this.#renderField(
              "hour",
              this._buffer.hour ?? this._value.hour,
              2,
              "––",
              0,
              23,
              this.hourLabel,
              displayValue ? String(displayValue) : undefined,
              displayValue ? String(displayValue)?.padStart(2, "0") : undefined,
            );
          }

          case "minute":
            return this.#renderField(
              "minute",
              this._buffer.minute ?? this._value.minute,
              2,
              "––",
              0,
              59,
              this.minuteLabel,
            );

          case "second":
            return this.#renderField(
              "second",
              this._buffer.second ?? this._value.second,
              2,
              "––",
              0,
              59,
              this.secondLabel,
            );

          // Treat AM/PM as a spinbutton with numeric values 0/1.
          case "dayPeriod": {
            const raw = this._buffer.period ?? this._value.period;
            const numeric = typeof raw === "string" ? Number(raw) : raw;

            // Locale-specific AM/PM text
            const valueText =
              new Intl.DateTimeFormat(this.#locale.locale, { hour: "numeric", hour12: true })
                .formatToParts(new Date(2000, 0, 1, numeric === 1 ? 13 : 1))
                .find((x) => x.type === "dayPeriod")?.value ?? (numeric === 1 ? "PM" : "AM");

            const displayValue = numeric !== undefined ? valueText : undefined;

            return this.#renderField("period", numeric, 2, "––", 0, 1, this.periodLabel, valueText, displayValue);
          }

          case "literal":
            return html`<span class="segment literal" aria-hidden="true" @pointerdown=${this.#handleLiteralPointerDown}
              >${part.value}</span
            >`;

          default:
            return nothing;
        }
      })}
    </div>`;
  }

  /** @private */
  #renderField(
    id: DateInputFieldSegment,
    value: number | string | undefined,
    maxLength: number,
    placeholder: string,
    minValue: number,
    maxValue: number,
    label: string,
    valueText?: string,
    displayValue?: string,
  ): unknown {
    if (!valueText && value !== undefined) {
      valueText = String(value).padStart(maxLength, "0");
    }
    return html`<span id="${id}-label" lang="${ifDefined(this.#translation.language(id))}" hidden>${label}</span
      ><span
        id="${id}"
        class="segment field"
        role="spinbutton"
        aria-label="${label}"
        aria-labelledby="${id}-label"
        aria-valuemin="${minValue}"
        aria-valuemax="${maxValue}"
        aria-valuenow="${ifDefined(value)}"
        aria-valuetext="${ifDefined(valueText)}"
        aria-disabled="${this.disabled}"
        aria-readonly="${this.readOnly}"
        contenteditable="${ifDefined(this.disabled ? undefined : true)}"
        spellcheck="false"
        autocapitalize="none"
        autocorrect="off"
        inputmode="${ifDefined(id !== "period" ? "numeric" : undefined)}"
        tabindex="${ifDefined(this.disabled ? undefined : id === this._activeField ? 0 : -1)}"
        @focus=${this.#handleFieldFocus}
        @keydown=${this.#handleFieldKeyDown}
        @wheel=${this.#handleFieldWheel}
        @pointerdown=${this.#handleFieldPointerDown}
        @drop=${this.#handleFieldPreventDefault}
        @paste=${this.#handleFieldPreventDefault}
        @beforeinput=${this.#handleFieldBeforeInput}
        @input=${this.#handleFieldPreventDefaultReadonly}
        >${displayValue ?? (value !== undefined ? String(value).padStart(maxLength, "0") : placeholder)}</span
      >`;
  }

  /** @private */
  #handlePointerDown(e: PointerEvent): void {
    if (this.disabled) return;
    if (!e.defaultPrevented) {
      this.#pendingFocus = undefined;
      e.preventDefault();
      this.#focusAfterPointer(e, () => this.focus());
    }
  }

  /** @private */
  #handleClick(): void {
    const focus = this.#pendingFocus;
    this.#pendingFocus = undefined;
    focus?.();
  }

  /**
   * Focuses on pointer down, except for touch. Focusing at touch start makes the form field move its label, so the
   * compatibility `mousedown` iOS dispatches afterward lands on a different, unfocusable element and blurs the input.
   * Touch focus is deferred to `click`, which has no such side effect.
   * @private
   */
  #focusAfterPointer(e: PointerEvent, focus: () => void): void {
    if (e.pointerType === "touch") {
      this.#pendingFocus = focus;
    } else {
      queueMicrotask(focus);
    }
  }

  /** @private */
  #handleFocusOut(e: FocusEvent): void {
    if (this.#localeFocus) return;
    if (this._buffer[this._activeField] !== undefined && this.value) this.#updateValueBuffer();
    if (
      e.relatedTarget instanceof HTMLSpanElement &&
      e.relatedTarget.classList.contains("field") &&
      this.shadowRoot?.contains(e.relatedTarget)
    ) {
      this._buffer = { ...this._buffer, [this._activeField]: undefined };
      return;
    }

    // Always clear buffer and deselect all when leaving input
    this._buffer = {};
    this.#deselectAll();

    // Reset the active field to the first field segment when leaving input.
    this._activeField = <DateInputFieldSegment>(
      this.#format.filter((x) => ["month", "day", "year", "hour", "minute", "second"].includes(x.type))[0].type
    );

    deleteCustomState(this, "--focus");

    if (this.#changed) {
      this.#changed = false;
      this.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  /** @private */
  #applyBufferedSegment(id: DateInputFieldSegment): void {
    const buffered = this._buffer[id];
    if (buffered === undefined) return;
    const next = Number(buffered);
    if (next === this._value[id]) return;
    this._value = { ...this._value, [id]: next };
    if (id === "period") this.#updateHourFromPeriod();

    const { month, day, year, hour, minute, second, period } = this._value;

    let newDate: Date | null = null;

    switch (this.type) {
      case "date": {
        if (year !== undefined && month !== undefined && day !== undefined) {
          // Use existing time if set; otherwise, these default to 0 (midnight).
          newDate = this.#createDate(
            year,
            month,
            this.#clampDay(day, month, year),
            this.#adjustHourForPeriod(hour, period) ?? 0,
            minute ?? 0,
            second ?? 0,
          );
        }
        break;
      }

      case "time": {
        if (
          hour !== undefined &&
          minute !== undefined &&
          (!this.showSeconds || second !== undefined) &&
          (this.#timeFormat === "24" || this._value.period !== undefined)
        ) {
          // Use existing date if set; otherwise, use current date.
          const current =
            year !== undefined && month !== undefined && day !== undefined ? { month, day, year } : this.#getCurrent();

          newDate = this.#createDate(
            current.year,
            current.month,
            current.day,
            this.#adjustHourForPeriod(hour, period) ?? 0,
            minute,
            second ?? 0,
          );
        }
        break;
      }

      case "datetime": {
        if (
          year !== undefined &&
          month !== undefined &&
          day !== undefined &&
          hour !== undefined &&
          minute !== undefined &&
          (!this.showSeconds || second !== undefined) &&
          (this.#timeFormat === "24" || this._value.period !== undefined)
        ) {
          newDate = this.#createDate(
            year,
            month,
            this.#clampDay(day, month, year),
            this.#adjustHourForPeriod(hour, period) ?? 0,
            minute,
            second ?? 0,
          );
        }
        break;
      }
    }

    if (newDate && (!this.value || this.value.getTime() !== newDate.getTime())) {
      this.#bufferedValue = newDate;
      this.value = newDate;
    }
  }

  /** @private */
  #performEdit(update: () => void): boolean {
    if (!this.dispatchEvent(new Event("beforeinput", { bubbles: true, cancelable: true }))) return false;
    update();
    this.#changed = true;
    this.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }

  /** @private */
  #setSegment(id: DateInputFieldSegment, value: number | undefined): void {
    if (this._value[id] === value && this._buffer[id] === undefined) return;
    this.#performEdit(() => {
      this._value = { ...this._value, [id]: value };
      this._buffer = { ...this._buffer, [id]: undefined };
      if (id === "hour") this.#updatePeriodFromHour();
      else if (id === "period") this.#updateHourFromPeriod();
      this.#updateValue();
    });
  }

  /** @private */
  #typeSegment(id: DateInputFieldSegment, value: string): boolean {
    if (
      this._buffer[id] === value ||
      (id === "period" && this._buffer[id] === undefined && this._value.period === Number(value))
    ) {
      return false;
    }
    return this.#performEdit(() => {
      this._buffer = { ...this._buffer, [id]: value };
      this.#applyBufferedSegment(id);
    });
  }

  /** @private */
  #handleFieldFocus(e: FocusEvent): void {
    const field = <HTMLSpanElement>e.target;
    this._activeField = <DateInputFieldSegment>field.id;
    this.#selectAll(field);
    addCustomState(this, "--focus");
  }

  /** @private */
  #handleFieldKeyDown(e: KeyboardEvent): void {
    if (this.disabled) return;
    const field = <HTMLSpanElement>e.target;
    const id = <DateInputFieldSegment>field.id;

    switch (e.key) {
      case "Backspace":
      case "Delete":
        e.preventDefault();
        if (!this.readOnly) {
          if (this._value[id] !== undefined || this._buffer[id] !== undefined) {
            this.#setSegment(id, undefined);
          } else {
            const fields = [...(this.shadowRoot?.querySelectorAll<HTMLSpanElement>(".field") ?? [])];
            const index = fields.indexOf(field);
            fields[index - 1]?.focus();
          }
        }
        break;

      case "ArrowLeft":
      case "Left":
        {
          e.preventDefault();
          const fields = [...(this.shadowRoot?.querySelectorAll<HTMLSpanElement>(".field") ?? [])];
          const index = fields.indexOf(field);
          fields[index - 1]?.focus();
        }
        break;

      case "ArrowRight":
      case "Right":
        {
          e.preventDefault();
          const fields = [...(this.shadowRoot?.querySelectorAll<HTMLSpanElement>(".field") ?? [])];
          const index = fields.indexOf(field);
          fields[index + 1]?.focus();
        }
        break;

      case "ArrowUp":
      case "Up":
        e.preventDefault();
        if (!this.readOnly) {
          const now = Number(field.ariaValueNow);
          const min = Number(field.ariaValueMin);
          const max = Number(field.ariaValueMax);

          this.#setSegment(id, !field.ariaValueNow ? this.#getCurrent()[id] : now >= max ? min : now + 1);
        }
        break;

      case "ArrowDown":
      case "Down":
        e.preventDefault();
        if (!this.readOnly) {
          const now = Number(field.ariaValueNow);
          const min = Number(field.ariaValueMin);
          const max = Number(field.ariaValueMax);

          this.#setSegment(id, !field.ariaValueNow ? this.#getCurrent()[id] : now <= min ? max : now - 1);
        }
        break;

      case "Home":
        e.preventDefault();
        if (!this.readOnly) {
          this.#setSegment(id, Number(field.ariaValueMin));
        }

        break;

      case "End":
        e.preventDefault();
        if (!this.readOnly) {
          this.#setSegment(id, Number(field.ariaValueMax));
        }

        break;

      case "PageUp":
        e.preventDefault();
        if (!this.readOnly) {
          const now = Number(field.ariaValueNow);
          const min = Number(field.ariaValueMin);
          const max = Number(field.ariaValueMax);

          if (!field.ariaValueNow) {
            this.#setSegment(id, this.#getCurrent()[id]);
          } else {
            const next = now + 5;
            this.#setSegment(id, next > max ? min + ((next - min) % (max - min + 1)) : next);
          }
        }
        break;

      case "PageDown":
        e.preventDefault();
        if (!this.readOnly) {
          const now = Number(field.ariaValueNow);
          const min = Number(field.ariaValueMin);
          const max = Number(field.ariaValueMax);

          if (!field.ariaValueNow) {
            this.#setSegment(id, this.#getCurrent()[id]);
          } else {
            const next = now - 5;
            const range = max - min + 1;
            this.#setSegment(id, next < min ? min + ((((next - min) % range) + range) % range) : next);
          }
        }
        break;

      case "Enter":
        handleImplicitSubmission(e, this);
        break;

      case "Tab":
        break;

      default: {
        if (this.readOnly) {
          e.preventDefault();
          return;
        }

        // Special handling for period (AM/PM)
        if (id === "period") {
          if (e.key.toLowerCase() === "a") {
            this.#typeSegment(id, "0");
          } else if (e.key.toLowerCase() === "p") {
            this.#typeSegment(id, "1");
          }

          e.preventDefault();
          break;
        }

        // Block ctrl/meta combos and non‑digits
        if (this.readOnly || e.ctrlKey || e.metaKey || !/^\d$/.test(e.key)) {
          e.preventDefault();
          break;
        }

        const prev = this._buffer[id] ?? "";
        let min = Number(field.ariaValueMin);
        let max = Number(field.ariaValueMax);

        // Special handling for 12-hour clock typing.
        if (id === "hour" && this.#timeFormat === "12") {
          min = 1;
          max = 12;
        }

        // Build candidate buffer
        let next = prev + e.key;
        let num = Number(next);

        // If candidate exceeds max, try overwrite with single digit
        if (num > max) {
          const single = Number(e.key);
          if (single < min || single > max) {
            // Digit alone is invalid, reject
            e.preventDefault();
            break;
          }

          next = e.key;
          num = single;
        }

        if (num < min || num > max) {
          e.preventDefault();
          break;
        }

        // Auto‑advance if no more digits possible
        if (this.#typeSegment(id, next) && num * 10 > max) {
          const fields = [...(this.shadowRoot?.querySelectorAll<HTMLSpanElement>(".field") ?? [])];
          const index = fields.indexOf(field);
          fields[index + 1]?.focus();
        }

        e.preventDefault();
        break;
      }
    }
  }

  /** @private */
  #handleFieldWheel(e: WheelEvent): void {
    if (this.disabled) return;
    const field = <HTMLSpanElement>e.target;
    const id = <DateInputFieldSegment>field.id;

    e.preventDefault();

    if (!this.readOnly) {
      const now = Number(field.ariaValueNow);
      const min = Number(field.ariaValueMin);
      const max = Number(field.ariaValueMax);
      const delta = Math.sign(e.deltaY);

      if (delta > 0) {
        this.#setSegment(id, !field.ariaValueNow ? this.#getCurrent()[id] : now <= min ? max : now - 1);
      } else if (delta < 0) {
        this.#setSegment(id, !field.ariaValueNow ? this.#getCurrent()[id] : now >= max ? min : now + 1);
      }
    }
  }

  /** @private */
  #handleFieldPointerDown(e: PointerEvent): void {
    if (this.disabled) return;
    e.preventDefault();
    const field = <HTMLSpanElement>e.target;
    this.#focusAfterPointer(e, () => field.focus());
  }

  /** @private */
  #handleFieldPreventDefault(e: Event): void {
    e.preventDefault();
  }

  /** @private */
  #handleFieldBeforeInput(e: InputEvent): void {
    if (e.inputType === "insertParagraph" || e.inputType === "insertLineBreak") {
      e.preventDefault();
      e.stopPropagation();
    } else if (this.readOnly) {
      e.preventDefault();
    }
  }

  /** @private */
  #handleFieldPreventDefaultReadonly(e: Event): void {
    if (this.readOnly) {
      e.preventDefault();
    }
  }

  /** @private */
  #handleLiteralPointerDown(e: PointerEvent): void {
    if (this.disabled) return;
    e.preventDefault();

    // Focus previous or next field
    let element: Element | null = <Element>e.target;
    while (element) {
      if (element.classList.contains("field")) {
        const field = <HTMLElement>element;
        this.#focusAfterPointer(e, () => field.focus());
        return;
      }
      element = element.previousElementSibling;
    }

    element = <Element>e.target;
    while (element) {
      if (element.classList.contains("field")) {
        const field = <HTMLElement>element;
        this.#focusAfterPointer(e, () => field.focus());
        return;
      }
      element = element.nextElementSibling;
    }
  }

  /** @private */
  #getCurrent(): {
    month: number;
    day: number;
    year: number;
    hour: number;
    minute: number;
    second: number;
    period: number;
  } {
    const current = new Date();

    return {
      month: current.getMonth() + 1,
      day: current.getDate(),
      year: current.getFullYear(),
      hour: current.getHours(),
      minute: current.getMinutes(),
      second: current.getSeconds(),
      period: current.getHours() >= 12 ? 1 : 0,
    };
  }

  /** @private */
  #updatePeriodFromHour(): void {
    if (this.#timeFormat === "12" && this._value.hour !== undefined && this._value.period !== undefined) {
      if (this._value.hour === 0) this._value.period = 0;
      else if (this._value.hour === 12) this._value.period = 1;
      else this._value.period = this._value.hour >= 12 ? 1 : 0;
    }
  }

  /** @private */
  #updateHourFromPeriod() {
    if (this._value.hour === undefined || this._value.period === undefined) return;
    this._value.hour = (this._value.hour % 12) + (this._value.period === 1 ? 12 : 0);
  }

  /** @private */
  async #updateValue(): Promise<void> {
    this.#ignoreValueUpdate = true;
    try {
      const oldValue = this.value;
      let base = oldValue ?? new Date();

      switch (this.type) {
        case "date":
          {
            const { year, month, day } = this._value;
            if (year === undefined || month === undefined || day === undefined) {
              this.value = null;
              if (year === undefined && month === undefined && day === undefined) {
                // Reset time to midnight when clearing date.
                this._value = { ...this._value, hour: 0, minute: 0, second: 0, period: 0 };
              }
            } else {
              if (!oldValue) {
                // Use midnight when creating a new date.
                base = new Date(base.getFullYear(), base.getMonth(), base.getDate());
              }

              const clampedDay = this.#clampDay(day, month, year);
              this._value = { ...this._value, day: clampedDay };
              this.value = this.#createDate(
                year,
                month,
                clampedDay,
                base.getHours(),
                base.getMinutes(),
                base.getSeconds(),
              );
            }
          }
          break;

        case "time":
          {
            const { hour, minute, second, period } = this._value;
            if (
              hour === undefined ||
              minute === undefined ||
              (this.showSeconds && second === undefined) ||
              (this.#timeFormat === "12" && period === undefined)
            ) {
              this.value = null;
              if (hour === undefined && minute === undefined && (!this.showSeconds || second === undefined)) {
                // Reset date to current date when clearing time.
                const { month, day, year } = this.#getCurrent();
                this._value = { ...this._value, month, day, year };
              }
            } else {
              this.value = this.#createDate(
                base.getFullYear(),
                base.getMonth() + 1,
                base.getDate(),
                this.#adjustHourForPeriod(hour, period) ?? 0,
                minute,
                second ?? 0,
              );
            }
          }
          break;

        case "datetime":
          {
            const { year, month, day, hour, minute, second, period } = this._value;

            if (
              year === undefined ||
              month === undefined ||
              day === undefined ||
              hour === undefined ||
              minute === undefined ||
              (this.showSeconds && second === undefined) ||
              (this.#timeFormat === "12" && period === undefined)
            ) {
              this.value = null;
            } else {
              const clampedDay = this.#clampDay(day, month, year);
              this._value = { ...this._value, day: clampedDay };
              this.value = this.#createDate(
                year,
                month,
                clampedDay,
                this.#adjustHourForPeriod(hour, period) ?? 0,
                minute,
                second ?? 0,
              );
            }
          }
          break;
      }

      await waitForUpdate(this);
    } finally {
      this.#ignoreValueUpdate = false;
    }
  }

  /** @private */
  #updateValueBuffer(): void {
    this._value = this.value
      ? {
          year: this.value.getFullYear(),
          month: this.value.getMonth() + 1,
          day: this.value.getDate(),
          hour: this.value.getHours(),
          minute: this.value.getMinutes(),
          second: this.value.getSeconds(),
          period: this.value.getHours() >= 12 ? 1 : 0,
        }
      : {};
  }

  /** @private */
  #adjustHourForPeriod(hour: number | undefined, period: number | undefined): number | undefined {
    if (hour !== undefined && this.#timeFormat === "12") {
      if (period === 1 && hour < 12) hour += 12;
      if (period === 0 && hour === 12) hour = 0;
    }
    return hour;
  }

  /** @private */
  #createDate(year: number, month: number, day: number, hour: number, minute: number, second: number): Date {
    const date = new Date(year, month - 1, day, hour, minute, second);
    if (year < 100) date.setFullYear(year);
    return date;
  }

  /** @private */
  #clampDay(day: number, month: number, year: number): number {
    return Math.min(day, new Date(year, month, 0).getDate());
  }

  /** @private */
  #selectAll(field: HTMLSpanElement): void {
    const range = document.createRange();
    range.selectNodeContents(field);

    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  }

  /** @private */
  #deselectAll(): void {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || !this.shadowRoot) return;
    const range = selection.getRangeAt(0);
    if (this.shadowRoot.contains(range.startContainer) || this.shadowRoot.contains(range.endContainer)) {
      selection.removeAllRanges();
    }
  }
}
