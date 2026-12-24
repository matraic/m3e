/** Messages used by the datepicker. */
export interface DatepickerMessages {
  /** The label for clearing the selection. */
  clear: string;

  /** The label for confirming the selection. */
  confirm: string;

  /** The label for dismissing the picker. */
  dismiss: string;

  /** The picker heading. */
  label: string;
}

/**
 * Determines whether a value is `DatepickerMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `DatepickerMessages`.
 */
export function isDatepickerMessages(value: unknown): value is DatepickerMessages {
  return (
    value !== null &&
    typeof value === "object" &&
    "clear" in value &&
    typeof value.clear === "string" &&
    "confirm" in value &&
    typeof value.confirm === "string" &&
    "dismiss" in value &&
    typeof value.dismiss === "string" &&
    "label" in value &&
    typeof value.label === "string"
  );
}
