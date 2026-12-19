/** Specifies the value format submitted by a masked field. */
export type MaskedFieldValueFormat = "raw" | "masked";

/**
 * Determines whether a value is a `MaskedFieldValueFormat`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is a `MaskedFieldValueFormat`.
 */
export function isMaskedFieldValueFormat(value: unknown): value is MaskedFieldValueFormat {
  return value === "raw" || value === "masked";
}
