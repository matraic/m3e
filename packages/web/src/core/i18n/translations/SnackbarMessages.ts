/** Messages used by the snackbar. */
export interface SnackbarMessages {
  /** The accessible label for the close button. */
  close: string;
}

/**
 * Determines whether a value is `SnackbarMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `SnackbarMessages`.
 */
export function isSnackbarMessages(value: unknown): value is SnackbarMessages {
  return value !== null && typeof value === "object" && "close" in value && typeof value.close === "string";
}
