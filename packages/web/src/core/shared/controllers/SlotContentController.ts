import { ReactiveController, ReactiveControllerHost } from "lit";

import { MutationController } from "./MutationController";

/** Encapsulates options used to configure a `SlotContentController`. */
export interface SlotContentControllerOptions {
  /** Resolves the slot to monitor after the host renders or reconnects. */
  slot: () => HTMLSlotElement | null | undefined;

  /** Invoked with the current slot, or `null` if it is unavailable, when its content needs to be synchronized. */
  callback: (slot: HTMLSlotElement | null) => void;

  /** The configuration for mutations within assigned nodes. Defaults to direct child changes. */
  config?: MutationObserverInit;
}

/**
 * Monitors a slot's assignments and mutations within its assigned nodes,
 * synchronizing the host after rendering and reconnection. Configure `subtree`
 * and `characterData` to track changes to nested content and text.
 *
 * @example
 * ```ts
 * new SlotContentController(this, {
 *   slot: () => this.shadowRoot?.querySelector("slot[name='label']"),
 *   config: { childList: true, subtree: true, characterData: true },
 *   callback: (slot) => this.updateLabel(slot),
 * });
 * ```
 */
export class SlotContentController implements ReactiveController {
  /** @private */ readonly #host: ReactiveControllerHost & HTMLElement;
  /** @private */ readonly #resolveSlot: SlotContentControllerOptions["slot"];
  /** @private */ readonly #callback: SlotContentControllerOptions["callback"];
  /** @private */ readonly #mutationController: MutationController;
  /** @private */ #slot: HTMLSlotElement | null = null;
  /** @private */ #initialized = false;

  /**
   * Initializes a new instance of the `SlotContentController` class.
   * @param {ReactiveControllerHost & HTMLElement} host The host element to which this controller will be added.
   * @param {SlotContentControllerOptions} options Options used to configure this controller.
   */
  constructor(host: ReactiveControllerHost & HTMLElement, options: SlotContentControllerOptions) {
    this.#host = host;
    this.#resolveSlot = options.slot;
    this.#callback = options.callback;
    this.#mutationController = new MutationController(host, {
      target: null,
      skipInitial: true,
      config: options.config ?? { childList: true },
      callback: () => this.#callback(this.#slot),
    });
    host.addController(this);
  }

  /** @inheritdoc */
  hostConnected(): void {
    if (this.#initialized) {
      this.#syncSlot(true);
    } else {
      this.#host.requestUpdate();
    }
  }

  /** @inheritdoc */
  hostDisconnected(): void {
    this.#slot = null;
  }

  /** @inheritdoc */
  hostUpdated(): void {
    if (this.#host.isConnected) {
      this.#syncSlot(!this.#initialized);
      this.#initialized = true;
    }
  }

  /** @private */
  #syncSlot(notify: boolean): void {
    const slot = this.#resolveSlot() ?? null;
    if (slot !== this.#slot) {
      if (this.#slot) {
        this.#mutationController.unobserve(this.#slot);
      }
      this.#slot = slot;
      if (slot) {
        this.#mutationController.observe(slot);
      }
      notify = true;
    }
    if (notify) {
      this.#callback(slot);
    }
  }
}
