/** Messages used by the split pane. */
export interface SplitPaneMessages {
  /** The resize handle label. */
  resize: string;

  /** The equally sized panes message. */
  equal: string;

  /** The left pane collapsed message. */
  leftCollapsed: string;

  /** The right pane collapsed message. */
  rightCollapsed: string;

  /** The top pane collapsed message. */
  topCollapsed: string;

  /** The bottom pane collapsed message. */
  bottomCollapsed: string;

  /**
   * Formats the sizes of horizontal panes.
   * @param {number} left The left pane percentage.
   * @param {number} right The right pane percentage.
   * @param {string} locale The requested locale.
   * @returns {string} The formatted value.
   */
  horizontal: (left: number, right: number, locale: string) => string;

  /**
   * Formats the sizes of vertical panes.
   * @param {number} top The top pane percentage.
   * @param {number} bottom The bottom pane percentage.
   * @param {string} locale The requested locale.
   * @returns {string} The formatted value.
   */
  vertical: (top: number, bottom: number, locale: string) => string;
}

/**
 * Determines whether a value is `SplitPaneMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `SplitPaneMessages`.
 */
export function isSplitPaneMessages(value: unknown): value is SplitPaneMessages {
  return (
    value !== null &&
    typeof value === "object" &&
    "resize" in value &&
    typeof value.resize === "string" &&
    "equal" in value &&
    typeof value.equal === "string" &&
    "leftCollapsed" in value &&
    typeof value.leftCollapsed === "string" &&
    "rightCollapsed" in value &&
    typeof value.rightCollapsed === "string" &&
    "topCollapsed" in value &&
    typeof value.topCollapsed === "string" &&
    "bottomCollapsed" in value &&
    typeof value.bottomCollapsed === "string" &&
    "horizontal" in value &&
    typeof value.horizontal === "function" &&
    "vertical" in value &&
    typeof value.vertical === "function"
  );
}
