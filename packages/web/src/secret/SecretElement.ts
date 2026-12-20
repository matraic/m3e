/* eslint-disable @typescript-eslint/no-unsafe-declaration-merging */
import { css, CSSResultGroup, html, LitElement, nothing, PropertyValues } from "lit";
import { property } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";

import { customElement, DesignToken } from "@m3e/web/core";

import { isSecretVariant, SecretVariant } from "./SecretVariant";

/**
 * Obfuscates sensitive content until the application reveals it.
 *
 * @description
 * The `m3e-secret` is a security-aware component that obfuscates sensitive content until the application reveals it.
 * When concealed, it displays the optional placeholder slot or falls back to the default slot.
 * The masked presentation can be blurred, blacked out, covered with static noise, or shown without an effect.
 * With `variant="none"` and no placeholder, the default content remains visible.
 * Secrets with the same nonempty name in a document or shadow root form a group in which revealing one conceals
 * the others.
 * The component does not retrieve or protect content and applications must authorize access before supplying
 * protected values.
 *
 * @example
 * Display a safe masked value until content is shown.
 *
 * ```html
 * <m3e-secret id="account-content" class="account-value">
 *   <span slot="placeholder">0000 0000</span>
 *   <span>0000 1234</span>
 * </m3e-secret>
 * <m3e-button variant="tonal" id="account-toggle" toggle>
 *   Show account content
 *   <span slot="selected">Hide account content</span>
 *   <m3e-secret-toggle for="account-content"></m3e-secret-toggle>
 * </m3e-button>
 * ```
 * ```css
 * .account-value {
 *   font-variant-numeric: tabular-nums;
 * }
 * ```
 *
 * @example
 * Apply a blackout to content when no placeholder slot is provided.
 *
 * ```html
 * <m3e-secret variant="blackout">Example content</m3e-secret>
 * ```
 *
 * @example
 * Use static noise to conceal content.
 *
 * ```html
 * <m3e-secret variant="noise">Example content</m3e-secret>
 * ```
 *
 * @example
 * Conceal a paragraph using block layout.
 *
 * ```html
 * <m3e-secret id="private-note" class="paragraph-content" variant="blur">
 *   <p>
 *     This is an illustrative private note. It contains example text rather than protected information and
 *     wraps onto additional lines when the available space is narrow.
 *   </p>
 * </m3e-secret>
 * <m3e-button id="private-note-toggle" variant="tonal" toggle>
 *   Show private note
 *   <span slot="selected">Hide private note</span>
 *   <m3e-secret-toggle for="private-note"></m3e-secret-toggle>
 * </m3e-button>
 * ```
 * ```css
 * .paragraph-content {
 *   display: block;
 *   margin-bottom: 16px;
 * }
 * .paragraph-content p {
 *   margin: 0;
 * }
 * ```
 *
 * @example
 * Group secrets so revealing one conceals the others.
 *
 * ```html
 * <m3e-secret id="primary-account" name="account-details" variant="none">
 *   <span slot="placeholder">•••• 1234</span><span class="group-value"></span>
 * </m3e-secret>
 * <m3e-button id="primary-account-toggle" variant="tonal" toggle>
 *   Show primary account
 *   <span slot="selected">Hide primary account</span>
 *   <m3e-secret-toggle for="primary-account"></m3e-secret-toggle>
 * </m3e-button>
 * <!-- Additional items omitted for brevity -->
 * ```
 *
 * @tag m3e-secret
 *
 * @slot - Content displayed when revealed and used as a fallback when no placeholder content is supplied.
 * @slot placeholder - Safe content displayed while concealed.
 *
 * @attr variant - The appearance of content while concealed: `blackout`, `blur`, `noise`, or `none`.
 * @attr open - Whether the default slot is revealed.
 * @attr name - Groups secrets within the same document or shadow root so only one is revealed.
 * @attr concealed-label - Text exposed to assistive technology when fallback content is visually concealed.
 *
 * @fires beforetoggle - Dispatched before a presentation change after the initial render. Opening can be canceled.
 * @fires toggle - Dispatched after the initial render when the presentation changes, with oldState and newState.
 *
 * @cssprop --m3e-secret-blackout-color - Color of the blackout overlay.
 * @cssprop --m3e-secret-blur-radius - Blur radius applied to concealed content.
 * @cssprop --m3e-secret-noise-color - Opaque background color beneath the static noise overlay.
 * @cssprop --m3e-secret-noise-texture-color - Color of the static noise texture.
 */
@customElement("m3e-secret")
export class M3eSecretElement extends LitElement {
  /** @private */ private static __nextId = 0;

  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
    :host {
      display: inline-block;
      max-width: 100%;
      vertical-align: baseline;
    }
    :host([hidden]),
    [hidden] {
      display: none;
    }

    .content {
      border-radius: inherit;
      /* Preserve the content baseline when clipped in WebKit. */
      display: inline-flex;
      align-items: baseline;
      width: inherit;
      max-width: 100%;
      position: relative;
    }
    .content[hidden] {
      display: none;
    }

    .content.fade-in-revealed {
      animation: fade-in-revealed ${DesignToken.motion.duration.short4} ${DesignToken.motion.easing.standard};
    }
    .content.fade-in-concealed {
      animation: fade-in-concealed ${DesignToken.motion.duration.short4} ${DesignToken.motion.easing.standard};
    }

    /* Different names restart the fade when both presentations use the default slot. */
    @keyframes fade-in-revealed {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }
    @keyframes fade-in-concealed {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }

    .surface {
      border-radius: inherit;
      display: inline-block;
      width: inherit;
      max-width: 100%;
      position: relative;
      z-index: 0;
    }

    .content.blur {
      filter: blur(var(--m3e-secret-blur-radius, 6px));
    }

    .content.blur,
    .content.blackout,
    .content.noise {
      overflow: clip;
    }

    .content.blackout::after,
    .content.noise::after {
      content: "";
      position: absolute;
      inset: 0;
      z-index: 1;
      background: var(--m3e-secret-blackout-color, ${DesignToken.color.onSurface});
      border-radius: inherit;
      pointer-events: none;
    }

    .content.noise::after {
      background-color: var(--m3e-secret-noise-color, ${DesignToken.color.surfaceContainerHighest});
    }

    .noise-texture {
      border-radius: inherit;
      color: var(--m3e-secret-noise-texture-color, ${DesignToken.color.onSurface});
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 2;
      pointer-events: none;
    }

    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
      border: 0;
    }

    @media (forced-colors: active) {
      .noise-texture {
        display: none;
      }

      .content.blackout::after,
      .content.noise::after {
        forced-color-adjust: none;
        background: CanvasText;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .content.fade-in-revealed,
      .content.fade-in-concealed {
        animation: none;
      }
    }
  `;

  /** @private */ #hasChangedPresentation = false;
  /** @private */ readonly #noiseFilterId = `m3e-secret-noise-${M3eSecretElement.__nextId++}`;

  /**
   * The appearance of the content while concealed.
   * @default "blackout"
   */
  @property({ reflect: true, useDefault: true }) variant: SecretVariant = "blackout";

  /**
   * Whether the default slot is revealed.
   * @default false
   */
  @property({ type: Boolean, reflect: true }) open = false;

  /**
   * Groups secrets within the same document or shadow root so only one is revealed.
   * An empty name leaves the secret independent.
   * @default ""
   */
  @property({ reflect: true }) name = "";

  /**
   * Text exposed to assistive technology when fallback content is visually concealed.
   * @default "Content hidden"
   */
  @property({ attribute: "concealed-label" }) concealedLabel = "Content hidden";

  /** Reveals the default slot. */
  show(): void {
    this.open = true;
  }

  /** Restores the concealed presentation. */
  hide(): void {
    this.open = false;
  }

  /** @internal */
  ensureRendered(): void {
    if (this.isUpdatePending) this.performUpdate();
  }

  /** @inheritdoc */
  override connectedCallback(): void {
    super.connectedCallback();

    // Reconcile an existing revealed secret when it reconnects or moves between roots.
    if (this.hasUpdated) this.#hideGroupPeers();
  }

  /** @inheritdoc */
  protected override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);

    if (changedProperties.has("variant") && !isSecretVariant(this.variant)) {
      this.variant = "blackout";
    }

    const previous = changedProperties.get("open");
    if (previous === undefined || previous === this.open) return;

    const accepted = this.dispatchEvent(
      new ToggleEvent("beforetoggle", {
        oldState: previous ? "open" : "closed",
        newState: this.open ? "open" : "closed",
        bubbles: true,
        composed: true,
        cancelable: this.open,
      }),
    );

    if (!accepted) {
      // Reject the change before rendering, emitting toggle, or concealing group peers.
      this.open = previous;
      changedProperties.delete("open");
      return;
    }

    if (previous !== this.open) this.#hasChangedPresentation = true;
  }

  /** @inheritdoc */
  protected override updated(changedProperties: PropertyValues<this>): void {
    super.updated(changedProperties);

    if (changedProperties.has("open") || changedProperties.has("name")) this.#hideGroupPeers();

    const previous = changedProperties.get("open");
    if (previous === undefined || previous === this.open) return;

    this.dispatchEvent(
      new ToggleEvent("toggle", {
        oldState: previous ? "open" : "closed",
        newState: this.open ? "open" : "closed",
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** @inheritdoc */
  protected override render(): unknown {
    const hasPlaceholderContent = [...this.childNodes].some(
      (node) => node instanceof Element && node.getAttribute("slot") === "placeholder",
    );
    const showPlaceholder = !this.open && hasPlaceholderContent;
    const concealedFallback = !this.open && !hasPlaceholderContent && this.variant !== "none";
    const maskedVariant = this.open ? "" : this.variant;
    const contentVariant = hasPlaceholderContent ? "" : maskedVariant;

    let fade = "";
    if (this.#hasChangedPresentation && (hasPlaceholderContent || this.variant !== "none")) {
      fade = this.open ? "fade-in-revealed" : "fade-in-concealed";
    }

    return html`
      <span class="content ${maskedVariant} ${fade}" ?hidden=${!showPlaceholder}>
        <span class="surface"><slot name="placeholder" @slotchange=${this.#handleSlotChange}></slot></span>
        ${this.#renderNoise(showPlaceholder && this.variant === "noise")}
      </span>
      <span
        class="content ${contentVariant} ${fade}"
        ?hidden=${showPlaceholder}
        ?inert=${concealedFallback}
        aria-hidden=${ifDefined(concealedFallback ? "true" : undefined)}
      >
        <span class="surface"><slot></slot></span>
        ${this.#renderNoise(contentVariant === "noise")}
      </span>
      ${concealedFallback ? html`<span class="visually-hidden">${this.concealedLabel}</span>` : nothing}
    `;
  }

  /** @private */
  #renderNoise(visible: boolean): unknown {
    if (!visible) return nothing;

    // Inline SVG avoids image-source CSP requirements and keeps filter references unique.
    return html`
      <svg class="noise-texture" aria-hidden="true" focusable="false">
        <defs>
          <filter id=${this.#noiseFilterId}>
            <feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="3" stitchTiles="stitch"></feTurbulence>
            <feColorMatrix type="luminanceToAlpha" result="noise"></feColorMatrix>
            <feFlood flood-color="currentColor"></feFlood>
            <feComposite in2="noise" operator="in"></feComposite>
          </filter>
        </defs>
        <rect width="100%" height="100%" filter=${`url(#${this.#noiseFilterId})`} opacity=".75"></rect>
      </svg>
    `;
  }

  /** @private */
  #handleSlotChange(): void {
    this.requestUpdate();
  }

  /** @private */
  #hideGroupPeers(): void {
    if (!this.isConnected || !this.open || !this.name) return;

    const root = this.getRootNode();
    if (!(root instanceof Document || root instanceof ShadowRoot)) return;

    // Compare names directly so group names do not need selector escaping.
    for (const secret of root.querySelectorAll("m3e-secret")) {
      if (secret !== this && secret.name === this.name && secret.open) secret.hide();
    }
  }
}

interface M3eSecretElementEventMap extends HTMLElementEventMap {
  beforetoggle: ToggleEvent;
  toggle: ToggleEvent;
}

export interface M3eSecretElement {
  addEventListener<K extends keyof M3eSecretElementEventMap>(
    type: K,
    listener: (this: M3eSecretElement, ev: M3eSecretElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;

  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;

  removeEventListener<K extends keyof M3eSecretElementEventMap>(
    type: K,
    listener: (this: M3eSecretElement, ev: M3eSecretElementEventMap[K]) => void,
    options?: boolean | EventListenerOptions,
  ): void;

  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ): void;
}

declare global {
  interface HTMLElementTagNameMap {
    "m3e-secret": M3eSecretElement;
  }
}
