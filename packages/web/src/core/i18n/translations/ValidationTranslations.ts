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
