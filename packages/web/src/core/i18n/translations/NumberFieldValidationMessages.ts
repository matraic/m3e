/** Validation messages used by the number field. */
export interface NumberFieldValidationMessages {
  /** The invalid number fallback. */
  badInput: string;

  /**
   * Formats the fractional precision error.
   * @param {number} precision The maximum number of fractional digits.
   * @param {string} locale The requested locale.
   * @returns {string} The validation message.
   */
  precision: (precision: number, locale: string) => string;
}

/**
 * Determines whether a value is `NumberFieldValidationMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `NumberFieldValidationMessages`.
 */
export function isNumberFieldValidationMessages(value: unknown): value is NumberFieldValidationMessages {
  return (
    value !== null &&
    typeof value === "object" &&
    "badInput" in value &&
    typeof value.badInput === "string" &&
    "precision" in value &&
    typeof value.precision === "function"
  );
}
