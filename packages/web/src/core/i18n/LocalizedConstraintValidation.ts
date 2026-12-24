import { LitElement } from "lit";

import {
  Constructor,
  ConstraintValidationMixin,
  defaultValidationMessageLanguage,
  defaultValidationMessages,
  defaultValidationMessageValues,
  ValidationMessages,
} from "@m3e/web/core";

import { LocaleController } from "./LocaleController";
import { TranslationController } from "./TranslationController";

/** @internal */
export const defaultInvalidValueMessage = Symbol("defaultInvalidValueMessage");

/** @private */
const defaultInvalidValueText = "Invalid value.";

// A symbol permits fallback while controllers initialize during a connected element's upgrade.
const _validationTranslation = Symbol("_validationTranslation");

/** Defines constraint validation with localized default messages. */
export interface LocalizedConstraintValidationMixin extends ConstraintValidationMixin {
  /** @internal */
  readonly [defaultInvalidValueMessage]: string;
}

/**
 * Adds localized default messages to an element with constraint validation.
 *
 * Apply this mixin immediately after `ConstraintValidation`, before overriding default messages in a component.
 * The base mixin alone uses English defaults.
 *
 * @template T The type of the base class.
 * @param {T} base The base class.
 * @returns {Constructor<LocalizedConstraintValidationMixin> & T} A constructor with localized validation messages.
 */
export function LocalizedConstraintValidation<T extends Constructor<LitElement & ConstraintValidationMixin>>(
  base: T,
): Constructor<LocalizedConstraintValidationMixin> & T {
  abstract class _LocalizedConstraintValidation extends base implements LocalizedConstraintValidationMixin {
    /** @private */
    private readonly [_validationTranslation] = new TranslationController(
      this,
      new LocaleController(this),
      "validation",
      {
        language: "en",
        messages: { ...defaultValidationMessageValues, invalidValue: defaultInvalidValueText },
      },
    );

    /** @inheritdoc */
    override get [defaultValidationMessages](): Readonly<ValidationMessages> {
      const translations = this[_validationTranslation]?.value.messages;
      if (!translations) return super[defaultValidationMessages];

      const {
        valueMissing,
        typeMismatch,
        patternMismatch,
        tooLong,
        tooShort,
        rangeUnderflow,
        rangeOverflow,
        stepMismatch,
        badInput,
        customError,
      } = translations;
      return {
        valueMissing,
        typeMismatch,
        patternMismatch,
        tooLong,
        tooShort,
        rangeUnderflow,
        rangeOverflow,
        stepMismatch,
        badInput,
        customError,
      };
    }

    /** @internal */
    override [defaultValidationMessageLanguage](key: keyof ValidationMessages): string | undefined {
      const translations = this[_validationTranslation]?.value;
      return translations && key in translations.messages
        ? translations.language
        : super[defaultValidationMessageLanguage](key);
    }

    /** @internal */
    get [defaultInvalidValueMessage](): string {
      return this[_validationTranslation]?.message("invalidValue") ?? defaultInvalidValueText;
    }
  }

  return _LocalizedConstraintValidation;
}
