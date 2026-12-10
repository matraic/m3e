/** Specifies how integer digits are grouped in a number field. */
export type NumberFieldGrouping = "none" | "auto" | "always";

/**
 * Determines whether a value is a `NumberFieldGrouping`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is a `NumberFieldGrouping`.
 */
export function isNumberFieldGrouping(value: unknown): value is NumberFieldGrouping {
  return value === "none" || value === "auto" || value === "always";
}
