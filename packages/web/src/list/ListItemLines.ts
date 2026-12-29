/** Specifies how a list item's line styles are determined. */
export type ListItemLines = "auto" | "1" | "2" | "3";

/**
 * Determines whether a value is a `ListItemLines`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is a `ListItemLines`.
 */
export function isListItemLines(value: unknown): value is ListItemLines {
  return value === "auto" || value === "1" || value === "2" || value === "3";
}
