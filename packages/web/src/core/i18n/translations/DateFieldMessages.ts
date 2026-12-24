/** Messages used by the date field. */
export interface DateFieldMessages {
  /** The clear button label. */
  clear: string;

  /** The calendar button label. */
  datepicker: string;

  /** The timepicker button label. */
  timepicker: string;
}

/**
 * Determines whether a value is `DateFieldMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `DateFieldMessages`.
 */
export function isDateFieldMessages(value: unknown): value is DateFieldMessages {
  return (
    value !== null &&
    typeof value === "object" &&
    "clear" in value &&
    typeof value.clear === "string" &&
    "datepicker" in value &&
    typeof value.datepicker === "string" &&
    "timepicker" in value &&
    typeof value.timepicker === "string"
  );
}
