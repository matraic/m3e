/** Messages used by the select. */
export interface SelectMessages {
  /** The empty results message. */
  noData: string;
}

/**
 * Determines whether a value is `SelectMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `SelectMessages`.
 */
export function isSelectMessages(value: unknown): value is SelectMessages {
  return value !== null && typeof value === "object" && "noData" in value && typeof value.noData === "string";
}
