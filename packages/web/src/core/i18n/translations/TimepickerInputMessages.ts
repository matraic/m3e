/** Messages used by the timepicker input. */
export interface TimepickerInputMessages {
  /** The hour field label. */
  hour: string;

  /** The minute field label. */
  minute: string;

  /** The second field label. */
  second: string;

  /** The period toggle label. */
  periodToggle: string;
}

/**
 * Determines whether a value is `TimepickerInputMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `TimepickerInputMessages`.
 */
export function isTimepickerInputMessages(value: unknown): value is TimepickerInputMessages {
  return (
    value !== null &&
    typeof value === "object" &&
    "hour" in value &&
    typeof value.hour === "string" &&
    "minute" in value &&
    typeof value.minute === "string" &&
    "second" in value &&
    typeof value.second === "string" &&
    "periodToggle" in value &&
    typeof value.periodToggle === "string"
  );
}
