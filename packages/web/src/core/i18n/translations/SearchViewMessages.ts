/** Messages used by the search view. */
export interface SearchViewMessages {
  /** The clear button label. */
  clear: string;

  /** The close button label. */
  close: string;
}

/**
 * Determines whether a value is `SearchViewMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `SearchViewMessages`.
 */
export function isSearchViewMessages(value: unknown): value is SearchViewMessages {
  return (
    value !== null &&
    typeof value === "object" &&
    "clear" in value &&
    typeof value.clear === "string" &&
    "close" in value &&
    typeof value.close === "string"
  );
}
