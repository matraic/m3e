/** Specifies the types of text field. */
export type TextFieldType = "text" | "email" | "password" | "search" | "tel" | "url";

/**
 * Determines whether a value is a `TextFieldType`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is a `TextFieldType`.
 */
export function isTextFieldType(value: unknown): value is TextFieldType {
  return (
    value === "text" ||
    value === "email" ||
    value === "password" ||
    value === "search" ||
    value === "tel" ||
    value === "url"
  );
}
