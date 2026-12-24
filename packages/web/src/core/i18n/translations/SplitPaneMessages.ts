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
