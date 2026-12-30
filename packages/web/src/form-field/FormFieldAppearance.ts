/** Specifies the visual treatment of a form field. */
export type FormFieldAppearance = "baseline" | "expressive";

/**
 * Determines whether a value is a `FormFieldAppearance`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is a `FormFieldAppearance`.
 */
export function isFormFieldAppearance(value: unknown): value is FormFieldAppearance {
  return value === "baseline" || value === "expressive";
}
