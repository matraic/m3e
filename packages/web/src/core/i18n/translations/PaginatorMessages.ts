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

/** @internal */
export function hasPaginatorLabels(value: unknown): value is Omit<PaginatorMessages, "range"> {
  return (
    value !== null &&
    typeof value === "object" &&
    "itemsPerPage" in value &&
    typeof value.itemsPerPage === "string" &&
    "all" in value &&
    typeof value.all === "string" &&
    "firstPage" in value &&
    typeof value.firstPage === "string" &&
    "previousPage" in value &&
    typeof value.previousPage === "string" &&
    "nextPage" in value &&
    typeof value.nextPage === "string" &&
    "lastPage" in value &&
    typeof value.lastPage === "string"
  );
}

/**
 * Determines whether a value is `PaginatorMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `PaginatorMessages`.
 */
export function isPaginatorMessages(value: unknown): value is PaginatorMessages {
  return hasPaginatorLabels(value) && "range" in value && typeof value.range === "function";
}
