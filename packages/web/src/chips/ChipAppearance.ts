/** Specifies the visual treatment of a chip. */
export type ChipAppearance = "baseline" | "expressive";

/**
 * Determines whether a value is a `ChipAppearance`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is a `ChipAppearance`.
 */
export function isChipAppearance(value: unknown): value is ChipAppearance {
  return value === "baseline" || value === "expressive";
}
