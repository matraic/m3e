import { ReactiveController, ReactiveControllerHost } from "lit";

import { LocaleController } from "./LocaleController";
import { observeTranslations, resolveTranslations } from "./Translations";
import type { Translations } from "./translations/Translations";

/** @private */
function getMessage<M, P extends keyof M>(messages: M, key: P): M[P] {
  return messages[key];
}

/**
 * Resolves component translations using an existing locale controller.
 * @template K The component's translation key.
 */
export class TranslationController<K extends keyof Translations> implements ReactiveController {
  /** @private */ #unsubscribe?: () => void;
  /** @private */ readonly #overrides: Partial<NonNullable<Translations[K]>> = {};

  /**
   * Initializes a new instance of the `TranslationController` class.
   * @param {ReactiveControllerHost} host The host element.
   * @param {LocaleController} locale The host's locale controller.
   * @param {K} component The component's translation key.
   * @param {{ language: string; messages: NonNullable<Translations[K]> }} fallback The fallback translations.
   */
  constructor(
    private readonly host: ReactiveControllerHost,
    private readonly locale: LocaleController,
    private readonly component: K,
    private readonly fallback: { language: string; messages: NonNullable<Translations[K]> },
  ) {
    host.addController(this);
  }

  /** The resolved translations and the language of their messages. */
  get value(): { language: string; messages: NonNullable<Translations[K]> } {
    return resolveTranslations(this.locale.locale, this.component) ?? this.fallback;
  }

  /**
   * Resolves a message, preferring an explicit override.
   * @param {P} key The message key.
   * @returns The overridden or translated message.
   */
  message<P extends keyof NonNullable<Translations[K]>>(key: P): NonNullable<Translations[K]>[P] {
    return this.#overrides[key] ?? getMessage<NonNullable<Translations[K]>, P>(this.value.messages, key);
  }

  /**
   * Sets an explicit message override.
   * @param {P} key The message key.
   * @param {NonNullable<Translations[K]>[P] | null} value The override, or null to restore the translation.
   */
  setOverride<P extends keyof NonNullable<Translations[K]>>(
    key: P,
    value: NonNullable<Translations[K]>[P] | null,
  ): void {
    if (value == null) {
      delete this.#overrides[key];
    } else {
      this.#overrides[key] = value;
    }
    this.host.requestUpdate();
  }

  /**
   * Gets the language of a translated message, or undefined for an explicit override.
   * @param {P} key The message key.
   * @returns {string | undefined} The message language.
   */
  language<P extends keyof NonNullable<Translations[K]>>(key: P): string | undefined {
    return this.#overrides[key] === undefined ? this.value.language : undefined;
  }

  /**
   * Gets an explicit message override.
   * @param {P} key The message key.
   * @returns The override, or undefined when no override is present.
   */
  override<P extends keyof NonNullable<Translations[K]>>(key: P): NonNullable<Translations[K]>[P] | undefined {
    return this.#overrides[key];
  }

  /** @inheritdoc */
  hostConnected(): void {
    this.#unsubscribe?.();
    this.#unsubscribe = observeTranslations(() => this.host.requestUpdate());
    this.host.requestUpdate();
  }

  /** @inheritdoc */
  hostDisconnected(): void {
    this.#unsubscribe?.();
    this.#unsubscribe = undefined;
  }
}
