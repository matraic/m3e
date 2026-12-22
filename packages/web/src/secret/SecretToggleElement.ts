import { LitElement } from "lit";

import { ActionElementBase, customElement, HtmlFor, waitForUpdate } from "@m3e/web/core";
import { addAriaReferencedId, removeAriaReferencedId } from "@m3e/web/core/a11y";

import { M3eSecretElement } from "./SecretElement";

/**
 * An element, nested within a clickable element, used to toggle the revealed state of a secret.
 *
 * @example
 * ```html
 * <m3e-secret id="account-content">
 *   <span slot="placeholder">0000 0000</span><span>0000 1234</span>
 * </m3e-secret>
 * <m3e-button variant="tonal" toggle>
 *   Show account content
 *   <span slot="selected">Hide account content</span>
 *   <m3e-secret-toggle for="account-content"></m3e-secret-toggle>
 * </m3e-button>
 * ```
 *
 * @tag m3e-secret-toggle
 */
@customElement("m3e-secret-toggle")
export class M3eSecretToggleElement extends HtmlFor(ActionElementBase) {
  /** @private */ readonly #toggleHandler = (e: Event) => {
    if (e.target === this.control) this.#updateToggle();
  };
  /** @private */ #trigger?: HTMLElement;
  /** @private */ #controlledId?: string;

  /** @inheritdoc */
  override attach(control: HTMLElement): void {
    this.#trigger = this.parentElement ?? undefined;
    this.#controlledId = this.htmlFor ?? undefined;

    if (control instanceof M3eSecretElement) {
      control.addEventListener("revealed", this.#toggleHandler);
      control.addEventListener("concealed", this.#toggleHandler);
    }

    if (this.#trigger && this.#controlledId) {
      addAriaReferencedId(this.#trigger, "aria-controls", this.#controlledId);
    }

    super.attach(control);
    this.#updateToggle();
  }

  /** @inheritdoc */
  override detach(): void {
    this.control?.removeEventListener("revealed", this.#toggleHandler);
    this.control?.removeEventListener("concealed", this.#toggleHandler);

    if (this.#trigger) {
      if (this.#controlledId) {
        removeAriaReferencedId(this.#trigger, "aria-controls", this.#controlledId);
      }
      this.#trigger.ariaExpanded = null;
    }

    this.#trigger = undefined;
    this.#controlledId = undefined;
    super.detach();
  }

  /** @inheritdoc */
  override async _onClick(): Promise<void> {
    const control = this.control;
    if (!(control instanceof M3eSecretElement)) return;

    control.revealed = !control.revealed;
    await waitForUpdate(control);

    // A canceled reveal has no post-change event, so synchronize after the request settles.
    if (this.control === control) await this.#updateToggle();
  }

  /** @private */
  async #updateToggle(): Promise<void> {
    const trigger = this.#trigger;
    if (!trigger) return;

    const selected = this.control instanceof M3eSecretElement && this.control.revealed;
    trigger.ariaExpanded = `${selected}`;

    if (trigger.hasAttribute("toggle")) {
      trigger.toggleAttribute("selected", selected);
    }

    if (trigger instanceof LitElement) {
      // Expansion state replaces the button's pressed state.
      await trigger.updateComplete;
      if (this.#trigger === trigger) trigger.ariaPressed = null;
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "m3e-secret-toggle": M3eSecretToggleElement;
  }
}
