/** Specifies the appearance of content while concealed. */
export type SecretVariant = "blackout" | "blur" | "noise" | "none";

/**
 * Determines whether a value is a `SecretVariant`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is a `SecretVariant`.
 */
export function isSecretVariant(value: unknown): value is SecretVariant {
  return value === "blackout" || value === "blur" || value === "noise" || value === "none";
}
