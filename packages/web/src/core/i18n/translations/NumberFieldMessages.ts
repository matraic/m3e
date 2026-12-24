/** Messages used by the number field. */
export interface NumberFieldMessages {
  /** The clear button label. */
  clear: string;

  /** The decrement button label. */
  decrement: string;

  /** The increment button label. */
  increment: string;
}

/**
 * Determines whether a value is `NumberFieldMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `NumberFieldMessages`.
 */
export function isNumberFieldMessages(value: unknown): value is NumberFieldMessages {
  return (
    value !== null &&
    typeof value === "object" &&
    "clear" in value &&
    typeof value.clear === "string" &&
    "decrement" in value &&
    typeof value.decrement === "string" &&
    "increment" in value &&
    typeof value.increment === "string"
  );
}
