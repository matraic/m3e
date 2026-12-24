/** Messages used by the timepicker. */
export interface TimepickerMessages {
  /** The confirmation action label. */
  confirm: string;

  /** The dismissal action label. */
  dismiss: string;

  /** The dial mode heading. */
  dial: string;

  /** The input mode heading. */
  input: string;

  /** The mode toggle label. */
  modeToggle: string;
}

/**
 * Determines whether a value is `TimepickerMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `TimepickerMessages`.
 */
export function isTimepickerMessages(value: unknown): value is TimepickerMessages {
  return (
    value !== null &&
    typeof value === "object" &&
    "confirm" in value &&
    typeof value.confirm === "string" &&
    "dismiss" in value &&
    typeof value.dismiss === "string" &&
    "dial" in value &&
    typeof value.dial === "string" &&
    "input" in value &&
    typeof value.input === "string" &&
    "modeToggle" in value &&
    typeof value.modeToggle === "string"
  );
}
