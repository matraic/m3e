import { LitElement, PropertyValues } from "lit";
import { property } from "lit/decorators.js";

import { AttachInternals, timeConverter, TimeParts } from "@m3e/web/core";
import { LocaleController } from "@m3e/web/core/i18n";

import { isTimepickerFormat, TimepickerFormat } from "./TimepickerFormat";
import { isTimepickerView, TimepickerView } from "./TimepickerView";
import { isTimepickerPeriod, TimepickerPeriod } from "./TimepickerPeriod";

/** A base implementation for an element used to input time. This class must be inherited. */
export class TimepickerInputElementBase extends AttachInternals(LitElement) {
  /** @private */ #hour: number | null = null;
  /** @private */ #minute: number | null = null;
  /** @private */ #second: number | null = null;
  /** @private */ #format: Exclude<TimepickerFormat, "auto"> = "12";
  /** @private */ #formatLocale = "";
  /** @internal */ protected readonly _locale = new LocaleController(this);

  /**
   * The hour, in 24-hour time, from 0..23.
   * @default null
   */
  @property({ type: Number }) get hour(): number | null {
    return this.#hour;
  }
  set hour(value: number | null) {
    this.#hour = value === null ? null : Math.max(0, Math.min(value, 23));
  }

  /**
   * The minute, from 0..59.
   * @default null
   */
  @property({ type: Number }) get minute(): number | null {
    return this.#minute;
  }
  set minute(value: number | null) {
    this.#minute = value === null ? null : Math.max(0, Math.min(value, 59));
  }

  /**
   * The second, from 0..59.
   * @default null
   */
  @property({ type: Number }) get second(): number | null {
    return this.#second;
  }
  set second(value: number | null) {
    this.#second = value === null ? null : Math.max(0, Math.min(value, 59));
  }

  /**
   * Whether to use a 12‑hour or 24‑hour clock.
   * @default "12"
   */
  @property() format: TimepickerFormat = "12";

  /**
   * The view used to input time.
   * @default "hour"
   */
  @property() view: TimepickerView = "hour";

  /**
   * The 12-hour time period.
   * @default "am"
   */
  @property() period: TimepickerPeriod = "am";

  /**
   * Whether to show seconds.
   * @default false
   */
  @property({ attribute: "show-seconds", type: Boolean }) showSeconds = false;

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

  /** The hour in 12‑hour time from 1..12. */
  get hourOfPeriod(): number | null {
    if (this.hour === null) return null;
    const h = this.hour % 12;
    return h === 0 ? 12 : h;
  }
  set hourOfPeriod(value: number | null) {
    if (value === null) {
      this.hour = null;
    } else {
      const h = Math.max(1, Math.min(value, 12));
      this.hour = this.period === "am" ? (h === 12 ? 0 : h) : h === 12 ? 12 : h + 12;
    }
  }

  /** The current time format. */
  get currentFormat(): Exclude<TimepickerFormat, "auto"> {
    return this.#format;
  }

  /** @inheritdoc */
  protected override willUpdate(_changedProperties: PropertyValues<this>): void {
    super.willUpdate(_changedProperties);

    if (_changedProperties.has("period") && !isTimepickerPeriod(this.period)) {
      this.period = "am";
    }

    if (_changedProperties.has("view") && !isTimepickerView(this.view)) {
      this.view = "hour";
    }

    const localeChanged = this.#formatLocale !== this._locale.locale;
    this.#formatLocale = this._locale.locale;
    if (_changedProperties.has("format") || localeChanged) {
      if (!isTimepickerFormat(this.format)) {
        this.format = "12";
      }
      this.#format =
        this.format !== "auto"
          ? this.format
          : new Intl.DateTimeFormat(this._locale.locale, { hour: "numeric" }).resolvedOptions().hour12
            ? "12"
            : "24";
    }

    // If the hour changes, ensure the correct period; otherwise, if period changes, adjust hour.
    if (_changedProperties.has("hour")) {
      this.period = this.hour !== null && this.hour >= 12 ? "pm" : "am";
    } else if (_changedProperties.has("period")) {
      if (this.hour !== null) {
        const h = this.hour % 12 || 12;
        this.hour = this.period === "am" ? (h === 12 ? 0 : h) : h === 12 ? 12 : h + 12;
      }
    }
  }

  /**
   * Determines whether the given hour is disabled.
   * @param {number} hour The hour to test.
   * @returns {boolean} Whether `hour` is disabled.
   */
  isHourDisabled(hour: number): boolean {
    for (let m = 0; m < 60; m++) {
      for (let s = 0; s < 60; s++) {
        if (!this.isSecondDisabled(hour, m, s)) {
          return false;
        }
      }
    }
    return true;
  }

  /**
   * Determines whether the given minute of an hour is disabled.
   * @param {number} hour The hour to test.
   * @param {number} minute The minute to test.
   * @returns {boolean} Whether `minute` is disabled for `hour`.
   */
  isMinuteDisabled(hour: number, minute: number): boolean {
    for (let s = 0; s < 60; s++) {
      if (!this.isSecondDisabled(hour, minute, s)) {
        return false;
      }
    }
    return true;
  }

  /**
   * Determines whether a given hour, minute, and second is disabled.
   * @param {number} hour The hour to test.
   * @param {number} minute The minute to test.
   * @param {number} second The second to test.
   * @returns {boolean} Whether `hour`, `minute`, and `second` is disabled.
   */
  isSecondDisabled(hour: number, minute: number, second: number): boolean {
    if (this.minTime) {
      const { hour: mh, minute: mm = 0, second: ms = 0 } = this.minTime;
      if (hour < mh || (hour === mh && minute < mm) || (hour === mh && minute === mm && second < ms)) {
        return true;
      }
    }

    if (this.maxTime) {
      const { hour: Mh, minute: Mm = 59, second: Ms = 59 } = this.maxTime;
      if (hour > Mh || (hour === Mh && minute > Mm) || (hour === Mh && minute === Mm && second > Ms)) {
        return true;
      }
    }

    if (this.blackoutTimes?.({ hour, minute, second })) {
      return true;
    }

    return false;
  }
}
