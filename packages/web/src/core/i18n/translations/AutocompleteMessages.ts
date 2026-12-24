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
