/** Validation messages used by the masked field. */
export interface MaskedFieldValidationMessages {
  /** The incomplete mask message. */
  incomplete: string;

  /** The required value fallback. */
  required: string;
}

/**
 * Determines whether a value is `MaskedFieldValidationMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `MaskedFieldValidationMessages`.
 */
export function isMaskedFieldValidationMessages(value: unknown): value is MaskedFieldValidationMessages {
  return (
    value !== null &&
    typeof value === "object" &&
    "incomplete" in value &&
    typeof value.incomplete === "string" &&
    "required" in value &&
    typeof value.required === "string"
  );
}
