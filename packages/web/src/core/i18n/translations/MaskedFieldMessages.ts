/** Messages used by the masked field. */
export interface MaskedFieldMessages {
  /** The clear button label. */
  clear: string;
}

/**
 * Determines whether a value is `MaskedFieldMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `MaskedFieldMessages`.
 */
export function isMaskedFieldMessages(value: unknown): value is MaskedFieldMessages {
  return value !== null && typeof value === "object" && "clear" in value && typeof value.clear === "string";
}
