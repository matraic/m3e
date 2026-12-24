/** Messages used by the paginator. */
export interface PaginatorMessages {
  /** The page-size selector label. */
  itemsPerPage: string;

  /** The label for the option that selects all items. */
  all: string;

  /** The first-page button label. */
  firstPage: string;

  /** The previous-page button label. */
  previousPage: string;

  /** The next-page button label. */
  nextPage: string;

  /** The last-page button label. */
  lastPage: string;

  /**
   * Formats the displayed range.
   * @param {number} start The one-based index of the first displayed item, or zero when there is no range.
   * @param {number} end The one-based index of the last displayed item, or zero when there is no range.
   * @param {number} length The non-negative number of items.
   * @param {string} locale The requested locale.
   * @returns {string} The range label.
   */
  range: (start: number, end: number, length: number, locale: string) => string;
}
