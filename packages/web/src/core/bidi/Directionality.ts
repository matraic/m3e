/**
 * Adapted from Angular Material CDK Directionality
 * Source: https://github.com/angular/components/blob/main/src/cdk/bidi/directionality.ts
 *
 * @license MIT
 * Copyright (c) 2025 Google LLC
 * See LICENSE file in the project root for full license text.
 */

/** Taken from `goog.i18n.bidi.isRtlLanguage`. */
const RTL_LOCALES =
  /^(ar|ckb|dv|he|iw|fa|nqo|ps|sd|ug|ur|yi|.*[-_](Adlm|Arab|Hebr|Nkoo|Rohg|Thaa))(?!.*[-_](Latn|Cyrl)($|-|_))($|-|_)/i;

/**
 * Whether a language commonly uses a right-to-left script.
 * @param {string} language The language tag to check.
 * @returns {boolean} Whether the language uses a right-to-left script.
 * @internal
 */
export function isRtlLanguage(language: string): boolean {
  return RTL_LOCALES.test(language);
}

/** Specifies the directionalities for a document. */
export type Direction = "ltr" | "rtl";

/** Utility used to determine the directionality of the current document. */
export class M3eDirectionality {
  /** @private */ static #current: Direction = "ltr";
  /** @private */ static readonly #observers = Array<() => void>();

  static {
    if (typeof window !== "undefined") {
      this.#updateDirection();

      if (MutationObserver) {
        const init: MutationObserverInit = { attributeFilter: ["dir"] };
        const observer = new MutationObserver(() => this.#handleChange());
        if (document.body) {
          observer.observe(document.body, init);
        }
        if (document.documentElement) {
          observer.observe(document.documentElement, init);
        }
      }

      window.addEventListener("languagechange", () => this.#handleChange());
    }
  }

  /** The directionality of the current document. */
  static get current(): Direction {
    return this.#current;
  }

  /**
   * Observes changes to directionality.
   * @param {()=>void} callback Function invoked when directionality changes.
   * @returns {()=>void} A function used to unobserve changes.
   */
  static observe(callback: () => void): () => void {
    this.#observers.push(callback);
    return () => {
      const index = this.#observers.indexOf(callback);
      if (index >= 0) {
        this.#observers.splice(index, 1);
      }
    };
  }

  /** @private */
  static #updateDirection() {
    const _dir = (document.body?.dir || document.documentElement?.dir)?.toLowerCase() || "auto";
    this.#current =
      _dir === "auto" && navigator?.language
        ? isRtlLanguage(navigator.language)
          ? "rtl"
          : "ltr"
        : _dir === "rtl"
          ? "rtl"
          : "ltr";
  }

  /** @private */
  static #handleChange(): void {
    const previous = this.#current;
    this.#updateDirection();
    // Attribute and language changes can resolve to the same direction.
    if (this.#current === previous) return;
    this.#observers.forEach((x) => x());
  }
}

// This is the class type, as opposed to an instance of the class.
type M3eDirectionalityClass = typeof M3eDirectionality;

declare global {
  /** Utility used to determine the directionality of the current document. */
  var M3eDirectionality: M3eDirectionalityClass;
}

globalThis.M3eDirectionality = M3eDirectionality;
