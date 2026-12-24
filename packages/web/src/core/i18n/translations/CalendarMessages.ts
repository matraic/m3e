/** Messages used by the calendar. */
export interface CalendarMessages {
  /** The label for navigating to the previous month. */
  previousMonth: string;

  /** The label for navigating to the previous year. */
  previousYear: string;

  /** The label for navigating to the previous 24 years. */
  previousMultiYear: string;

  /** The label for navigating to the next month. */
  nextMonth: string;

  /** The label for navigating to the next year. */
  nextYear: string;

  /** The label for navigating to the next 24 years. */
  nextMultiYear: string;

  /** A description for the first date in a selected range. */
  rangeStart?: string;

  /** A description for the last date in a selected range. */
  rangeEnd?: string;

  /** A description for a special date without a custom description. */
  specialDate?: string;
}

/**
 * Determines whether a value is `CalendarMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `CalendarMessages`.
 */
export function isCalendarMessages(value: unknown): value is CalendarMessages {
  return (
    value !== null &&
    typeof value === "object" &&
    "previousMonth" in value &&
    typeof value.previousMonth === "string" &&
    "previousYear" in value &&
    typeof value.previousYear === "string" &&
    "previousMultiYear" in value &&
    typeof value.previousMultiYear === "string" &&
    "nextMonth" in value &&
    typeof value.nextMonth === "string" &&
    "nextYear" in value &&
    typeof value.nextYear === "string" &&
    "nextMultiYear" in value &&
    typeof value.nextMultiYear === "string" &&
    (!("rangeStart" in value) || typeof value.rangeStart === "string") &&
    (!("rangeEnd" in value) || typeof value.rangeEnd === "string") &&
    (!("specialDate" in value) || typeof value.specialDate === "string")
  );
}
