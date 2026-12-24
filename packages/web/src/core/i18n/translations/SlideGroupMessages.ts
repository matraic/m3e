/** Messages used by the slide group. */
export interface SlideGroupMessages {
  /** The previous-page button label. */
  previousPage: string;

  /** The next-page button label. */
  nextPage: string;
}

/**
 * Determines whether a value is `SlideGroupMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `SlideGroupMessages`.
 */
export function isSlideGroupMessages(value: unknown): value is SlideGroupMessages {
  return (
    value !== null &&
    typeof value === "object" &&
    "previousPage" in value &&
    typeof value.previousPage === "string" &&
    "nextPage" in value &&
    typeof value.nextPage === "string"
  );
}
