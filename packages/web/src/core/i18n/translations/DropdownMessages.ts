/** Messages used by the dropdown. */
export interface DropdownMessages {
  /** The clear button label. */
  clear: string;
}

/**
 * Determines whether a value is `DropdownMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `DropdownMessages`.
 */
export function isDropdownMessages(value: unknown): value is DropdownMessages {
  return value !== null && typeof value === "object" && "clear" in value && typeof value.clear === "string";
}
