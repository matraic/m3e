/** Specifies the position of a button's loading indicator. */
export type ButtonLoadingPosition = "auto" | "leading" | "center" | "trailing";

/**
 * Determines whether a value is a `ButtonLoadingPosition`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is a `ButtonLoadingPosition`.
 */
export function isButtonLoadingPosition(value: unknown): value is ButtonLoadingPosition {
  return value === "auto" || value === "leading" || value === "center" || value === "trailing";
}
