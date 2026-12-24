import type { Page } from "@playwright/test";
import type { Translations, ValidationTranslations } from "@m3e/web/core/i18n";

export type TranslationWindow = typeof globalThis & {
  registerValidationTranslations: (locale: string, messages: Translations) => void;
};

export const validationTranslationsSetup = "globalThis.registerValidationTranslations = registerTranslations;";

export const frenchValidationMessages: ValidationTranslations = {
  valueMissing: "Champ obligatoire.",
  typeMismatch: "Format incorrect.",
  patternMismatch: "Motif incorrect.",
  tooLong: "Trop long.",
  tooShort: "Trop court.",
  rangeUnderflow: "Trop petit.",
  rangeOverflow: "Trop grand.",
  stepMismatch: "Pas incorrect.",
  badInput: "Entrée incorrecte.",
  customError: "Valeur incorrecte.",
  invalidValue: "Valeur invalide.",
};

export function registerFrenchTranslations(page: Page, messages: Translations): Promise<void> {
  return page.evaluate((value) => {
    (globalThis as TranslationWindow).registerValidationTranslations("fr", value);
  }, messages);
}
