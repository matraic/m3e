import { html, LitElement, nothing, TemplateResult } from "lit";
import { property } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";

import type { Constructor } from "@m3e/web/core";
import { LocaleController, TranslationController } from "@m3e/web/core/i18n";

import { formatSecret, isSecretMask, SecretMask } from "./SecretMask";
import { defaultSecretFieldMessages } from "./SecretMessages";
import { isSecretVariant, SecretVariant } from "./SecretVariant";

/** @internal */
export interface SecretFieldMixin {
  /** Whether content is visually concealed until revealed. */
  secret: boolean;

  /** The appearance of concealed content. */
  secretVariant: SecretVariant;

  /** Safe replacement text displayed while concealed. */
  secretPlaceholder: string;

  /** The pattern used to generate a concealed placeholder. */
  secretMask: SecretMask;

  /** The number of leading characters to show. */
  secretMaskLeading: number;

  /** The number of trailing characters to show. */
  secretMaskTrailing: number;

  /** Whether non-letter, non-number, non-mark characters remain visible. */
  secretMaskPreserveFormatting: boolean;

  /** The fixed length of a full mask, or zero to match the value. */
  secretMaskFixedLength: number;

  /** Formats a concealed placeholder instead of using a built-in pattern. */
  secretMaskFormatter?: (value: string) => string;

  /** Whether the secret input is revealed. */
  secretRevealed: boolean;

  /** Whether to conceal secret content when focus leaves the field. */
  secretConcealOnBlur: boolean;

  /** Whether secret content is being loaded. */
  secretLoading: boolean;

  /** The accessible label for concealing the value. */
  hideSecretLabel: string;

  /** The accessible label for revealing the value. */
  showSecretLabel: string;

  /** @private */ readonly _secretEnabled: boolean;
  /** @private */ readonly _secretConcealed: boolean;
  /** @private */ _updateSecretState(): void;
  /** @private */ _renderSecretControl(control: TemplateResult, value: string): TemplateResult;
  /** @private */ _renderSecretToggle(): TemplateResult | typeof nothing;
  /** @private */ _renderVisibilityIcon(visible: boolean, showSlot: string, hideSlot: string): TemplateResult;
}

/** @internal */
export function SecretField<T extends Constructor<LitElement & { disabled: boolean }>>(
  base: T,
): Constructor<SecretFieldMixin> & T {
  abstract class _SecretField extends base implements SecretFieldMixin {
    /** @private */ readonly #translation = new TranslationController(this, new LocaleController(this), "secretField", {
      language: "en",
      messages: defaultSecretFieldMessages,
    });
    /**
     * Whether content is visually concealed until revealed.
     * @default false
     */
    @property({ type: Boolean, reflect: true }) secret = false;

    /**
     * The appearance of concealed content.
     * @default "blackout"
     */
    @property({ attribute: "secret-variant", reflect: true, useDefault: true })
    secretVariant: SecretVariant = "blackout";

    /**
     * Safe replacement text displayed while concealed.
     * @default ""
     */
    @property({ attribute: "secret-placeholder", useDefault: true }) secretPlaceholder = "";

    /**
     * The pattern used to generate a concealed placeholder.
     * @default "none"
     */
    @property({ attribute: "secret-mask", reflect: true, useDefault: true }) secretMask: SecretMask = "none";

    /**
     * The number of leading characters to show.
     * @default 2
     */
    @property({ attribute: "secret-mask-leading", type: Number, useDefault: true }) secretMaskLeading = 2;

    /**
     * The number of trailing characters to show.
     * @default 4
     */
    @property({ attribute: "secret-mask-trailing", type: Number, useDefault: true }) secretMaskTrailing = 4;

    /**
     * Whether non-letter, non-number, non-mark characters remain visible.
     * @default false
     */
    @property({ attribute: "secret-mask-preserve-formatting", type: Boolean, reflect: true })
    secretMaskPreserveFormatting = false;

    /**
     * The fixed length of a full mask, or zero to match the value.
     * @default 0
     */
    @property({ attribute: "secret-mask-fixed-length", type: Number, useDefault: true }) secretMaskFixedLength = 0;

    /**
     * A pure function that formats a concealed placeholder instead of using a built-in pattern.
     * An explicit nonempty `secretPlaceholder` takes precedence.
     */
    @property({ attribute: false }) secretMaskFormatter?: (value: string) => string;

    /**
     * Whether secret content is revealed.
     * @default false
     */
    @property({ attribute: "secret-revealed", type: Boolean, reflect: true }) secretRevealed = false;

    /**
     * Whether to conceal secret content when focus leaves the field.
     * @default false
     */
    @property({ attribute: "secret-conceal-on-blur", type: Boolean, reflect: true })
    secretConcealOnBlur = false;

    /**
     * Whether secret content is being loaded.
     * @default false
     */
    @property({ attribute: "secret-loading", type: Boolean, reflect: true }) secretLoading = false;

    /**
     * The accessible label for concealing the value.
     * @default "Hide secret"
     */
    @property({ attribute: "hide-secret-label" })
    get hideSecretLabel(): string {
      return this.#translation.message("hide");
    }
    set hideSecretLabel(value: string | null) {
      this.#translation.setOverride("hide", value);
    }

    /**
     * The accessible label for revealing the value.
     * @default "Show secret"
     */
    @property({ attribute: "show-secret-label" })
    get showSecretLabel(): string {
      return this.#translation.message("show");
    }
    set showSecretLabel(value: string | null) {
      this.#translation.setOverride("show", value);
    }

    #concealAfterBlur = false;

    /** @inheritdoc */
    override connectedCallback(): void {
      super.connectedCallback();
      this.addEventListener("focusin", this.#handleFocusIn);
      this.addEventListener("focusout", this.#handleFocusOut);
    }

    /** @inheritdoc */
    override disconnectedCallback(): void {
      this.removeEventListener("focusin", this.#handleFocusIn);
      this.removeEventListener("focusout", this.#handleFocusOut);
      super.disconnectedCallback();
    }

    #handleFocusIn = (): void => {
      this.#concealAfterBlur = false;
    };

    #handleFocusOut = (e: FocusEvent): void => {
      if (!this._secretEnabled || !this.secretConcealOnBlur) return;
      if (e.relatedTarget instanceof Node && this.contains(e.relatedTarget)) return;

      if (this.secretLoading) this.#concealAfterBlur = true;
      if (this.secretRevealed) this.secretRevealed = false;
    };

    /** @private */
    get _secretEnabled(): boolean {
      return this.secret;
    }

    /** @private */
    get _secretConcealed(): boolean {
      return this._secretEnabled && !this.secretRevealed;
    }

    /** @private */
    _updateSecretState(): void {
      if (!isSecretVariant(this.secretVariant)) this.secretVariant = "blackout";
      if (!isSecretMask(this.secretMask)) this.secretMask = "full";
      if (!Number.isSafeInteger(this.secretMaskLeading) || this.secretMaskLeading < 0) this.secretMaskLeading = 2;
      if (!Number.isSafeInteger(this.secretMaskTrailing) || this.secretMaskTrailing < 0) this.secretMaskTrailing = 4;
      if (!Number.isSafeInteger(this.secretMaskFixedLength) || this.secretMaskFixedLength < 0) {
        this.secretMaskFixedLength = 0;
      }
      if (!this._secretEnabled || this.disabled) this.secretRevealed = false;
    }

    /** @private */
    _renderSecretControl(control: TemplateResult, value: string): TemplateResult {
      let placeholder = this.secretPlaceholder;
      let hasPlaceholder = !!placeholder;

      if (this._secretEnabled && !hasPlaceholder) {
        if (this.secretMaskFormatter !== undefined) {
          if (typeof this.secretMaskFormatter !== "function") {
            throw new TypeError("secretMaskFormatter must be a function.");
          }
          placeholder = this.secretMaskFormatter(value);
          if (typeof placeholder !== "string") throw new TypeError("secretMaskFormatter must return a string.");
          hasPlaceholder = true;
        } else if (this.secretMask !== "none") {
          placeholder = formatSecret(value, {
            mask: this.secretMask,
            leading: this.secretMaskLeading,
            trailing: this.secretMaskTrailing,
            preserveFormatting: this.secretMaskPreserveFormatting,
            fixedLength:
              this.secretMask === "full" && this.secretMaskFixedLength > 0 ? this.secretMaskFixedLength : undefined,
          });
          hasPlaceholder = true;
        }
      }

      // Keep the control mounted when secret mode changes to preserve its value, selection, and validity.
      return html`<m3e-secret
        id="secret"
        class="secret"
        .variant=${this._secretEnabled ? this.secretVariant : "none"}
        .revealed=${!this._secretEnabled || this.secretRevealed}
        @revealing=${this.#handleSecretRevealing}
        @revealed=${this.#handleSecretChange}
        @concealed=${this.#handleSecretChange}
      >
        ${this._secretEnabled && hasPlaceholder ? html`<span slot="placeholder">${placeholder}</span>` : nothing}
        ${control}
      </m3e-secret>`;
    }

    /** @private */
    _renderSecretToggle(): TemplateResult | typeof nothing {
      if (!this._secretEnabled || this.disabled) return nothing;

      return html`<m3e-icon-button
        id="secret-toggle"
        slot="suffix"
        toggle
        tabindex="0"
        aria-label="${this.secretRevealed ? this.hideSecretLabel : this.showSecretLabel}"
        lang="${ifDefined(this.#translation.language(this.secretRevealed ? "hide" : "show"))}"
        ?loading="${this.secretLoading}"
      >
        ${this._renderVisibilityIcon(this.secretRevealed, "show-secret-icon", "hide-secret-icon")}
        <slot name="secret-loading-indicator" slot="loading-indicator"></slot>
        <m3e-secret-toggle for="secret"></m3e-secret-toggle>
      </m3e-icon-button>`;
    }

    /** @private */
    _renderVisibilityIcon(visible: boolean, showSlot: string, hideSlot: string): TemplateResult {
      return visible
        ? html`<slot name="${hideSlot}">
            <svg class="action-icon" viewBox="0 0 24 24" fill="currentColor">
              <path
                d="M16.1,13.3l-1.45-1.45q0.22-1.18-0.67-2.2q-0.9-1.02-2.33-0.8L10.2,7.4q0.42-0.2 0.86-0.3T12,7q1.88,0 3.19,1.31T16.5,11.5q0,0.5-0.1,0.94T16.1,13.3Zm3.2,3.15l-1.45-1.4q0.95-0.72 1.69-1.59T20.8,11.5q-1.25-2.53-3.59-4.01T12,6q-0.72,0-1.42,0.1T9.2,6.4L7.65,4.85q1.03-0.43 2.1-0.64T12,4q3.78,0 6.73,2.09T23,11.5q-0.57,1.47-1.51,2.74T19.3,16.45Zm0.5,6.15l-4.2-4.15q-0.88,0.28-1.76,0.41T12,19q-3.78,0-6.73-2.09T1,11.5q0.53-1.33 1.33-2.46T4.15,7L1.4,4.2L2.8,2.8L21.2,21.2l-1.4,1.4ZM5.55,8.4Q4.83,9.05 4.23,9.82T3.2,11.5q1.25,2.52 3.59,4.01T12,17q0.5,0 0.98-0.06t0.97-0.14l-0.9-0.95q-0.28,0.07-0.53,0.11T12,16q-1.88,0-3.19-1.31T7.5,11.5q0-0.28 0.04-0.53t0.11-0.53L5.55,8.4Zm7.98,2.33ZM9.75,12.6Z"
              />
            </svg>
          </slot>`
        : html`<slot name="${showSlot}">
            <svg class="action-icon" viewBox="0 0 24 24" fill="currentColor">
              <path
                d="M15.19,14.69q1.31-1.31 1.31-3.19T15.19,8.31T12,7T8.81,8.31T7.5,11.5t1.31,3.19T12,16t3.19-1.31Zm-5.1-1.28Q9.3,12.63 9.3,11.5t0.79-1.91T12,8.8t1.91,0.79q0.79,0.79 0.79,1.91t-0.79,1.91T12,14.2t-1.91-0.79ZM5.35,16.96Q2.35,14.93 1,11.5Q2.35,8.07 5.35,6.04T12,4t6.65,2.04T23,11.5q-1.35,3.42-4.35,5.46T12,19T5.35,16.96ZM12,11.5Zm5.19,4.01q2.36-1.49 3.61-4.01q-1.25-2.53-3.61-4.01T12,6Q9.18,6 6.81,7.49T3.2,11.5q1.25,2.52 3.61,4.01T12,17t5.19-1.49Z"
              />
            </svg>
          </slot>`;
    }

    /** @private */
    #handleSecretRevealing(e: Event): void {
      e.stopPropagation();
      if (!this._secretEnabled) return;
      if (this.secretConcealOnBlur && this.#concealAfterBlur) {
        this.secretRevealed = false;
        e.preventDefault();
        return;
      }

      const accepted = this.dispatchEvent(
        new Event("revealing", {
          bubbles: true,
          composed: true,
          cancelable: true,
        }),
      );
      if (!accepted) {
        e.preventDefault();
        this.secretRevealed = false;
      }
    }

    /** @private */
    async #handleSecretChange(e: Event): Promise<void> {
      e.stopPropagation();
      if (!this._secretEnabled) return;
      this.secretRevealed = e.type === "revealed";
      await this.updateComplete;
      this.dispatchEvent(new Event(e.type, { bubbles: true, composed: true }));
    }
  }

  return _SecretField;
}
