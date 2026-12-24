/** Messages used by the date input. */
export interface DateInputMessages {
  /** The month segment label. */
  month: string;

  /** The day segment label. */
  day: string;

  /** The year segment label. */
  year: string;

  /** The hour segment label. */
  hour: string;

  /** The minute segment label. */
  minute: string;

  /** The second segment label. */
  second: string;

  /** The period segment label. */
  period: string;
}

/**
 * Determines whether a value is `DateInputMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `DateInputMessages`.
 */
export function isDateInputMessages(value: unknown): value is DateInputMessages {
  return (
    value !== null &&
    typeof value === "object" &&
    "month" in value &&
    typeof value.month === "string" &&
    "day" in value &&
    typeof value.day === "string" &&
    "year" in value &&
    typeof value.year === "string" &&
    "hour" in value &&
    typeof value.hour === "string" &&
    "minute" in value &&
    typeof value.minute === "string" &&
    "second" in value &&
    typeof value.second === "string" &&
    "period" in value &&
    typeof value.period === "string"
  );
}
