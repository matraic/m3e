/** Specifies how a secret value is masked. */
export type SecretMask = "none" | "full" | "show-first" | "show-last" | "show-first-last";

/** Options for formatting a secret value. Counts refer to Unicode code points. */
export interface SecretMaskOptions {
  /** The masking pattern. Defaults to `full`. */
  mask?: Exclude<SecretMask, "none">;

  /** The number of leading characters to show. Defaults to 2. */
  leading?: number;

  /** The number of trailing characters to show. Defaults to 4. */
  trailing?: number;

  /** Whether to leave non-letter, non-number, non-mark characters visible. */
  preserveFormatting?: boolean;

  /** A fixed number of mask characters for a full mask. */
  fixedLength?: number;
}

/**
 * Determines whether a value is a `SecretMask`.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is a `SecretMask`.
 */
export function isSecretMask(value: unknown): value is SecretMask {
  return (
    value === "none" ||
    value === "full" ||
    value === "show-first" ||
    value === "show-last" ||
    value === "show-first-last"
  );
}

/**
 * Formats a value for concealed presentation.
 *
 * When the requested visible characters would reveal the whole value, all maskable characters are concealed.
 * Preserving formatting leaves every character other than a Unicode letter, number, or mark visible, unless the
 * value contains no letters, numbers, or marks.
 * This function is presentation only and does not protect the supplied value.
 *
 * @param {string} value The value to mask.
 * @param {SecretMaskOptions} options The masking options.
 * @returns The masked presentation.
 */
export function formatSecret(value: string, options: SecretMaskOptions = {}): string {
  const mask: unknown = options.mask === undefined ? "full" : options.mask;
  const { leading = 2, trailing = 4, preserveFormatting = false, fixedLength } = options;

  if (!isSecretMask(mask) || mask === "none") throw new TypeError("A valid secret masking pattern is required.");
  if (!Number.isSafeInteger(leading) || leading < 0 || !Number.isSafeInteger(trailing) || trailing < 0) {
    throw new RangeError("Secret mask counts must be non-negative safe integers.");
  }
  if (fixedLength !== undefined) {
    if (!Number.isSafeInteger(fixedLength) || fixedLength < 0) {
      throw new RangeError("The fixed secret mask length must be a non-negative safe integer.");
    }
    if (mask !== "full") throw new TypeError("A fixed secret mask length requires a full mask.");
    return "•".repeat(fixedLength);
  }

  const characters = Array.from(value);
  const isMaskable = (character: string) => !preserveFormatting || /[\p{L}\p{N}\p{M}]/u.test(character);
  const maskableCount = characters.filter(isMaskable).length;
  const visibleLeading = mask === "show-first" || mask === "show-first-last" ? leading : 0;
  const visibleTrailing = mask === "show-last" || mask === "show-first-last" ? trailing : 0;
  const reveal = visibleLeading + visibleTrailing < maskableCount;
  let position = 0;

  return characters
    .map((character) => {
      if (maskableCount > 0 && !isMaskable(character)) return character;

      const visible = reveal && (position < visibleLeading || position >= maskableCount - visibleTrailing);
      position++;
      return visible ? character : "•";
    })
    .join("");
}
