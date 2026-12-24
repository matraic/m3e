import { validationMessageChanged } from "@m3e/web/core";

/** @private */
const nativeMessageLanguages = new WeakMap<HTMLInputElement, { message: string; language: string }>();

/** @internal */
export function setNativeValidationMessageLanguage(input: HTMLInputElement, language: string | undefined): void {
  const previous = nativeMessageLanguages.get(input);
  const message = input.validationMessage;
  if (previous?.message === message && previous.language === language) return;
  if (language === undefined || !message) {
    nativeMessageLanguages.delete(input);
    if (!previous) return;
  } else {
    nativeMessageLanguages.set(input, { message, language });
  }
  input.dispatchEvent(new Event(validationMessageChanged));
}

/** @internal */
export function getNativeValidationMessageLanguage(input: HTMLInputElement): string | undefined {
  const context = nativeMessageLanguages.get(input);
  return context?.message === input.validationMessage ? context.language : undefined;
}
