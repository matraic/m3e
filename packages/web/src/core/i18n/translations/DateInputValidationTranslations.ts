import { isDateInputValidationMessages, type DateInputValidationMessages } from "./DateInputValidationMessages";

/** Date input constraint validation messages. */
export interface DateInputValidationTranslations {
  /** Messages for date input. */
  date: DateInputValidationMessages;

  /** Messages for time input. */
  time: DateInputValidationMessages;

  /** Messages for date and time input. */
  datetime: DateInputValidationMessages;
}

/**
 * Determines whether a value is `DateInputValidationTranslations`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `DateInputValidationTranslations`.
 */
export function isDateInputValidationTranslations(value: unknown): value is DateInputValidationTranslations {
  return (
    value !== null &&
    typeof value === "object" &&
    "date" in value &&
    isDateInputValidationMessages(value.date) &&
    "time" in value &&
    isDateInputValidationMessages(value.time) &&
    "datetime" in value &&
    isDateInputValidationMessages(value.datetime)
  );
}
