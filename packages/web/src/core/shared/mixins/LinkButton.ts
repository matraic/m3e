import { html, LitElement, nothing, PropertyValues } from "lit";
import { property } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";

import { Constructor } from "./Constructor";
import { isInteractionDisabled } from "./DisabledInteractive";
import { isDisabledMixin } from "./Disabled";
import { hasKeys } from "./hasKeys";

/** @internal A symbol through which to access a function used to render a pseudo link. */
export const renderPseudoLink = Symbol("renderPseudoLink");

/** @internal A symbol through which to invoke link activation for a click. */
export const handleLinkClick = Symbol("handleLinkClick");

/** Specifies the possible targets for a link. */
export type LinkTarget = "_self" | "_blank" | "_parent" | "_top" | (string & {});

/** Defines functionality for an interactive element that functions as a link. */
export interface LinkButtonMixin {
  /**
   * The URL to which the link button points.
   * @default ""
   */
  href: string;

  /**
   * The target of the link button.
   * @default ""
   */
  target: LinkTarget;

  /**
   * The relationship between the `target` of the link button and the document.
   * @default ""
   */
  rel: string;

  /**
   * Whether the `target` of the link button will be downloaded,
   * optionally specifying the new name of the file.
   * @default null
   */
  download: string | null;

  /** Function used to render a pseudo link. */
  [renderPseudoLink](): unknown;

  /** Function used to handle link activation. */
  [handleLinkClick](event: Event): void;
}

/**
 * Determines whether a value is a `LinkButtonMixin`.
 * @param {unknown} value The value to test.
 * @returns {value is LinkButtonMixin} Whether `value` is a `LinkButtonMixin`.
 */
export function isLinkButtonMixin(value: unknown): value is LinkButtonMixin {
  return hasKeys<LinkButtonMixin>(value, "download", "href", "rel", "target");
}

/** @internal Determines whether a click originated within a nested link. */
export function isNestedLinkClick(e: Event, host: HTMLElement): boolean {
  for (const node of e.composedPath()) {
    if (node === host) break;
    if (node instanceof HTMLAnchorElement && node.getRootNode() === host.shadowRoot) continue;
    if (isLinkButtonMixin(node) && node.href) return true;
  }
  return false;
}

/**
 * Mixin to augment an element with behavior that supports functioning as a link.
 * @template T The type of the base class.
 * @param {T} base The base class.
 * @param {boolean} [disableClick=false] Whether to disable the default click handler.
 * @returns {Constructor<LinkButtonMixin>} A constructor that implements `LinkButtonMixin`.
 */
export function LinkButton<T extends Constructor<LitElement>>(
  base: T,
  disableClick: boolean = false,
): Constructor<LinkButtonMixin> & T {
  abstract class _LinkButtonMixin extends base implements LinkButtonMixin {
    /** @private */ #usesAutomaticLinkRole = false;
    /** @internal */ readonly [handleLinkClick] = async (e: Event) => {
      if (isInteractionDisabled(this)) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      if (isNestedLinkClick(e, this)) return;

      const origin = e.composedPath()[0];
      if (origin instanceof HTMLAnchorElement && origin.getRootNode() === this.shadowRoot) {
        // Let the browser handle native activation, including modifier keys and downloads.
        return;
      }

      // Wait until click propagation finishes so application listeners can cancel navigation.
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      if (e.defaultPrevented) return;

      if (this.href) {
        const link = document.createElement("a");
        link.href = this.href;
        link.rel = this.rel;
        link.target = this.target;
        if (this.download != null) {
          link.download = this.download;
        }

        link.addEventListener("click", async () => {
          await new Promise<void>((resolve) => resolve());
          link.remove();
        });

        document.body.appendChild(link);
        link.click();
      }
    };

    /**
     * The URL to which the link button points.
     * @default ""
     */
    @property() href = "";

    /**
     * The target of the link button.
     * @default ""
     */
    @property() target: LinkTarget = "";

    /**
     * The relationship between the `target` of the link button and the document.
     * @default ""
     */
    @property() rel = "";

    /**
     * Whether the `target` of the link button will be downloaded,
     * optionally specifying the new name of the file.
     * @default null
     */
    @property({ reflect: false }) get download(): string | null {
      return this.getAttribute("download");
    }
    set download(value: string | null) {
      const old = this.download;
      if (old !== value) {
        if (value !== null) {
          this.setAttribute("download", value);
        } else {
          this.removeAttribute("download");
        }
        this.requestUpdate("download", old);
      }
    }

    /** @inheritdoc */
    override connectedCallback(): void {
      super.connectedCallback();
      if (!disableClick) {
        this.addEventListener("click", this[handleLinkClick]);
      }
      this.#syncRoleWithHref();
    }

    /** @inheritdoc */
    protected override willUpdate(changedProperties: PropertyValues<this>): void {
      super.willUpdate(changedProperties);
      if (changedProperties.has("href")) {
        this.#syncRoleWithHref();
      }
    }

    /** @inheritdoc */
    override disconnectedCallback(): void {
      super.disconnectedCallback();
      if (!disableClick) {
        this.removeEventListener("click", this[handleLinkClick]);
      }
    }

    /** @internal */
    [renderPseudoLink](): unknown {
      const disabled = isDisabledMixin(this) && this.disabled;
      const disabledInteractive = isInteractionDisabled(this);

      return !disabled && !disabledInteractive && this.href
        ? html`<a
            href="${this.href}"
            target="${ifDefined(this.target || undefined)}"
            rel="${ifDefined(this.rel || undefined)}"
            download="${ifDefined(this.download ?? undefined)}"
            tabindex="-1"
            aria-hidden="true"
            @pointerdown=${this.#handleLinkPointerDown}
            @focus=${this.#handleLinkFocus}
            @blur=${this.#handleLinkBlur}
          ></a>`
        : nothing;
    }

    /** @private */
    #handleLinkPointerDown(e: PointerEvent): void {
      if (e.button !== 2) {
        // Keep focus off the internal link without canceling its click.
        e.preventDefault();
      } else {
        (e.target as HTMLLinkElement).removeAttribute("aria-hidden");
      }
    }

    /** @private */
    #handleLinkFocus(e: Event): void {
      (e.target as HTMLLinkElement).blur();
      this.focus();
    }

    /** @private */
    #handleLinkBlur(e: Event): void {
      (e.target as HTMLLinkElement).setAttribute("aria-hidden", "true");
    }

    /** @private */
    #syncRoleWithHref(): void {
      if (this.href && this.role === "button") {
        this.role = "link";
        this.#usesAutomaticLinkRole = true;
      } else if (!this.href && this.#usesAutomaticLinkRole) {
        if (this.role === "link") {
          this.role = "button";
        }
        this.#usesAutomaticLinkRole = false;
      }
    }
  }

  return _LinkButtonMixin;
}
