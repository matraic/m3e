/** Messages used by the autocomplete. */
export interface AutocompleteMessages {
  /** The loading message. */
  loading: string;

  /** The empty results message. */
  noData: string;

  /**
   * Formats the number of matching options.
   * @param {number} count The number of matching options.
   * @param {string} locale The requested locale.
   * @returns {string} The results announcement.
   */
  results: (count: number, locale: string) => string;
}

/**
 * Determines whether a value is `AutocompleteMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `AutocompleteMessages`.
 */
export function isAutocompleteMessages(value: unknown): value is AutocompleteMessages {
  return (
    value !== null &&
    typeof value === "object" &&
    "loading" in value &&
    typeof value.loading === "string" &&
    "noData" in value &&
    typeof value.noData === "string" &&
    "results" in value &&
    typeof value.results === "function"
  );
}
