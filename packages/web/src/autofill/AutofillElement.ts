/* eslint-disable @typescript-eslint/no-unsafe-declaration-merging */
import { css, CSSResultGroup, LitElement } from "lit";

import { customElement, HtmlFor, Role } from "@m3e/web/core";

import { AutofillController } from "./AutofillController";

/** Details of a change to an input's autofill state. */
export interface AutofillEventDetail {
  /** Whether the input is currently autofilled by the browser. */
  isAutofilled: boolean;
}

/**
 * A non-visual element that monitors a native input or textarea for browser autofill.
 *
 * @description
 * The `m3e-autofill` element monitors a native input or textarea for browser autofill state changes.
 * It detects changes through browser autofill selectors and CSS animations and emits an `autofill`
 * event when the state changes.
 *
 * @example
 * ```html
 * <label for="autofill-address">Street address</label>
 * <input id="autofill-address" name="address" type="text" autocomplete="street-address">
 * <m3e-autofill id="autofill-monitor" for="autofill-address"></m3e-autofill>
 * ```
 *
 * @tag m3e-autofill
 * @attr for - The identifier of the input or textarea to monitor.
 * @fires autofill - Emitted when the browser autofill state changes.
 */
@customElement("m3e-autofill")
export class M3eAutofillElement extends HtmlFor(Role(LitElement, "none")) {
  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
    :host {
      display: none;
    }
  `;

  /** @private */ #autofilled = false;
  /** @private */ readonly #controller = new AutofillController(this, (isAutofilled) =>
    this.#updateState(isAutofilled),
  );

  /** Whether the attached input is currently autofilled by the browser. */
  get isAutofilled(): boolean {
    return this.#autofilled;
  }

  /** @inheritdoc */
  override connectedCallback(): void {
    this.ariaHidden = "true";
    super.connectedCallback();
  }

  /** @inheritdoc */
  override attach(control: HTMLElement): void {
    if (!(control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement)) {
      throw new TypeError("The autofill target must be an input or textarea.");
    }

    const root = control.getRootNode();
    if (!(root instanceof Document || root instanceof ShadowRoot)) {
      throw new Error("The autofill target must belong to a document or shadow root.");
    }

    if (this.control && this.control !== control) {
      this.detach();
    }

    super.attach(control);
    this.#controller.observe(control);
  }

  /** @inheritdoc */
  override detach(): void {
    this.#controller.unobserve();
    this.#autofilled = false;
    super.detach();
  }

  /** @private */
  #updateState(isAutofilled: boolean): void {
    if (this.#autofilled === isAutofilled) return;
    this.#autofilled = isAutofilled;
    this.dispatchEvent(
      new CustomEvent<AutofillEventDetail>("autofill", {
        bubbles: true,
        composed: true,
        detail: { isAutofilled },
      }),
    );
  }
}

interface M3eAutofillElementEventMap extends HTMLElementEventMap {
  autofill: CustomEvent<AutofillEventDetail>;
}

export interface M3eAutofillElement {
  addEventListener<K extends keyof M3eAutofillElementEventMap>(
    type: K,
    listener: (this: M3eAutofillElement, e: M3eAutofillElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;

  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;

  removeEventListener<K extends keyof M3eAutofillElementEventMap>(
    type: K,
    listener: (this: M3eAutofillElement, e: M3eAutofillElementEventMap[K]) => void,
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
    "m3e-autofill": M3eAutofillElement;
  }
}
