/** Specifies the horizontal placement of a snackbar. */
export type SnackbarPlacement = "center" | "start" | "fill";

/**
 * Determines whether a value is a `SnackbarPlacement`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is a `SnackbarPlacement`.
 */
export function isSnackbarPlacement(value: unknown): value is SnackbarPlacement {
  return value === "center" || value === "start" || value === "fill";
}
