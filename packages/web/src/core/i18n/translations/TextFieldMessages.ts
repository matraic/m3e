/** Messages used by the text field. */
export interface TextFieldMessages {
  /** The clear button label. */
  clear: string;

  /** The password reveal button label. */
  showPassword: string;

  /** The password conceal button label. */
  hidePassword: string;
}

/**
 * Determines whether a value is `TextFieldMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `TextFieldMessages`.
 */
export function isTextFieldMessages(value: unknown): value is TextFieldMessages {
  return (
    value !== null &&
    typeof value === "object" &&
    "clear" in value &&
    typeof value.clear === "string" &&
    "showPassword" in value &&
    typeof value.showPassword === "string" &&
    "hidePassword" in value &&
    typeof value.hidePassword === "string"
  );
}
