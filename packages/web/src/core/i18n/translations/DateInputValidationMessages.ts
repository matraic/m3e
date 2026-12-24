/** Date input messages for one input type. */
export interface DateInputValidationMessages {
  /** The invalid value message. */
  typeMismatch: string;

  /** The minimum value message. */
  rangeUnderflow: string;

  /** The maximum value message. */
  rangeOverflow: string;

  /** The disabled range message. */
  customError: string;
}

/**
 * Determines whether a value is `DateInputValidationMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `DateInputValidationMessages`.
 */
export function isDateInputValidationMessages(value: unknown): value is DateInputValidationMessages {
  return (
    value !== null &&
    typeof value === "object" &&
    "typeMismatch" in value &&
    typeof value.typeMismatch === "string" &&
    "rangeUnderflow" in value &&
    typeof value.rangeUnderflow === "string" &&
    "rangeOverflow" in value &&
    typeof value.rangeOverflow === "string" &&
    "customError" in value &&
    typeof value.customError === "string"
  );
}
