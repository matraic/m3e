/** Messages used by the dialog. */
export interface DialogMessages {
  /** The accessible label for the close button. */
  close: string;
}

/**
 * Determines whether a value is `DialogMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `DialogMessages`.
 */
export function isDialogMessages(value: unknown): value is DialogMessages {
  return value !== null && typeof value === "object" && "close" in value && typeof value.close === "string";
}
