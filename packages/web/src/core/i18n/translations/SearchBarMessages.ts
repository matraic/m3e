/** Messages used by the search bar. */
export interface SearchBarMessages {
  /** The clear button label. */
  clear: string;
}

/**
 * Determines whether a value is `SearchBarMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `SearchBarMessages`.
 */
export function isSearchBarMessages(value: unknown): value is SearchBarMessages {
  return value !== null && typeof value === "object" && "clear" in value && typeof value.clear === "string";
}
