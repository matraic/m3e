import type { PaginatorMessages } from "@m3e/web/core/i18n";

/**
 * Default paginator translations.
 * @internal
 */
export const defaultPaginatorMessages: PaginatorMessages = {
  itemsPerPage: "Items per page:",
  all: "All",
  firstPage: "First page",
  previousPage: "Previous page",
  nextPage: "Next page",
  lastPage: "Last page",
  range: (start, end, length) => (start === 0 && end === 0 ? `0 of ${length}` : `${start} - ${end} of ${length}`),
};
