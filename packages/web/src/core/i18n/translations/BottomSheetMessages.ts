/** Messages used by the bottom sheet. */
export interface BottomSheetMessages {
  /** The accessible label for the drag handle. */
  handle: string;
}

/**
 * Determines whether a value is `BottomSheetMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `BottomSheetMessages`.
 */
export function isBottomSheetMessages(value: unknown): value is BottomSheetMessages {
  return value !== null && typeof value === "object" && "handle" in value && typeof value.handle === "string";
}
