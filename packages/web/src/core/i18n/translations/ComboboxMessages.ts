/** Messages used by the combobox. */
export interface ComboboxMessages {
  /** The clear button label. */
  clear: string;
}

/**
 * Determines whether a value is `ComboboxMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `ComboboxMessages`.
 */
export function isComboboxMessages(value: unknown): value is ComboboxMessages {
  return value !== null && typeof value === "object" && "clear" in value && typeof value.clear === "string";
}
