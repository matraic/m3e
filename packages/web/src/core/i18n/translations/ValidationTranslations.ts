/** Default constraint validation messages. */
export interface ValidationTranslations {
  /** The required value message. */
  valueMissing: string;

  /** The value format message. */
  typeMismatch: string;

  /** The pattern mismatch message. */
  patternMismatch: string;

  /** The maximum length message. */
  tooLong: string;

  /** The minimum length message. */
  tooShort: string;

  /** The minimum value message. */
  rangeUnderflow: string;

  /** The maximum value message. */
  rangeOverflow: string;

  /** The invalid step message. */
  stepMismatch: string;

  /** The invalid input message. */
  badInput: string;

  /** The custom error fallback. */
  customError: string;

  /** The generic error text used by fields in an explicit error state. */
  invalidValue: string;
}

/**
 * Determines whether a value is `ValidationTranslations`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `ValidationTranslations`.
 */
export function isValidationTranslations(value: unknown): value is ValidationTranslations {
  return (
    value !== null &&
    typeof value === "object" &&
    "valueMissing" in value &&
    typeof value.valueMissing === "string" &&
    "typeMismatch" in value &&
    typeof value.typeMismatch === "string" &&
    "patternMismatch" in value &&
    typeof value.patternMismatch === "string" &&
    "tooLong" in value &&
    typeof value.tooLong === "string" &&
    "tooShort" in value &&
    typeof value.tooShort === "string" &&
    "rangeUnderflow" in value &&
    typeof value.rangeUnderflow === "string" &&
    "rangeOverflow" in value &&
    typeof value.rangeOverflow === "string" &&
    "stepMismatch" in value &&
    typeof value.stepMismatch === "string" &&
    "badInput" in value &&
    typeof value.badInput === "string" &&
    "customError" in value &&
    typeof value.customError === "string" &&
    "invalidValue" in value &&
    typeof value.invalidValue === "string"
  );
}
