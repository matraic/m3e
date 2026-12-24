/** Messages used by the textarea. */
export interface TextareaMessages {
  /** The clear button label. */
  clear: string;
}

/**
 * Determines whether a value is `TextareaMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `TextareaMessages`.
 */
export function isTextareaMessages(value: unknown): value is TextareaMessages {
  return value !== null && typeof value === "object" && "clear" in value && typeof value.clear === "string";
}
