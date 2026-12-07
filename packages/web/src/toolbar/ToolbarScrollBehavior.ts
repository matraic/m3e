/** Specifies a scroll-driven behavior applied to a toolbar. */
export type ToolbarScrollBehavior = "none" | "exit-always";

/**
 * Determines whether a value is a `ToolbarScrollBehavior`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is a `ToolbarScrollBehavior`.
 */
export function isToolbarScrollBehavior(value: unknown): value is ToolbarScrollBehavior {
  return value === "none" || value === "exit-always";
}
