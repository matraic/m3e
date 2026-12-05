/** Specifies the various appearance variants of a seekbar. */
export type SeekbarVariant = "flat" | "wavy";

/**
 * Determines whether a value is a `SeekbarVariant`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is a `SeekbarVariant`.
 */
export function isSeekbarVariant(value: unknown): value is SeekbarVariant {
  return value === "flat" || value === "wavy";
}
