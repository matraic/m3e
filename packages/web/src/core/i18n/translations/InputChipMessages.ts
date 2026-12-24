/** Messages used by the input chip. */
export interface InputChipMessages {
  /** The remove button label. */
  remove: string;
}

/**
 * Determines whether a value is `InputChipMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `InputChipMessages`.
 */
export function isInputChipMessages(value: unknown): value is InputChipMessages {
  return value !== null && typeof value === "object" && "remove" in value && typeof value.remove === "string";
}
