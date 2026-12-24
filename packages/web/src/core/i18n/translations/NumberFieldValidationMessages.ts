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
