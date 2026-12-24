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
