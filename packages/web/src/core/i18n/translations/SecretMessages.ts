/** Messages used by the secret component. */
export interface SecretMessages {
  /** Text exposed when content is concealed. */
  concealed: string;
}

/**
 * Determines whether a value is `SecretMessages`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is `SecretMessages`.
 */
export function isSecretMessages(value: unknown): value is SecretMessages {
  return value !== null && typeof value === "object" && "concealed" in value && typeof value.concealed === "string";
}
