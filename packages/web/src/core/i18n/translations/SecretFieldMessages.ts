/** Messages used by field secret toggles. */
export interface SecretFieldMessages {
  /** The label for hiding a secret. */
  hide: string;

  /** The label for showing a secret. */
  show: string;
}

/**
 * Determines whether a value is `SecretFieldMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `SecretFieldMessages`.
 */
export function isSecretFieldMessages(value: unknown): value is SecretFieldMessages {
  return (
    value !== null &&
    typeof value === "object" &&
    "hide" in value &&
    typeof value.hide === "string" &&
    "show" in value &&
    typeof value.show === "string"
  );
}
