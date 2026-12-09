/** Specifies the edge toward which a toolbar exits when hidden by a scroll behavior. */
export type ToolbarExitDirection = "bottom" | "top" | "start" | "end";

/**
 * Determines whether a value is a `ToolbarExitDirection`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is a `ToolbarExitDirection`.
 */
export function isToolbarExitDirection(value: unknown): value is ToolbarExitDirection {
  return value === "bottom" || value === "top" || value === "start" || value === "end";
}
