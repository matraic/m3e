import { ReactiveController, ReactiveControllerHost } from "lit";

import { AttachInternalsMixin, setCustomState } from "../mixins";
import { IntersectionController } from "./IntersectionController";

/** Encapsulates options used to configure an `OffscreenController`. */
export interface OffscreenControllerOptions {
  /** The callback invoked when the offscreen state changes. */
  callback?: (offscreen: boolean) => void;
}

/**
 * A `ReactiveController` that maintains the host's `--offscreen` custom state using viewport intersection.
 *
 * The host is considered offscreen until its first intersection observation and whenever it is disconnected.
 * This detects `display: none`, including on ancestors, but not `visibility: hidden`, opacity, or occlusion.
 * The controller does not pause animations itself.
 *
 * @example
 * ```ts
 * new OffscreenController(this, {
 *   callback: (offscreen) => {
 *     if (offscreen) this.animationLoop.stop();
 *     else this.animationLoop.start();
 *   },
 * });
 * ```
 */
export class OffscreenController implements ReactiveController {
  /** @private */ readonly #host: ReactiveControllerHost & HTMLElement & AttachInternalsMixin;
  /** @private */ readonly #callback?: (offscreen: boolean) => void;
  /** @private */ #offscreen = true;

  /**
   * Initializes a new instance of the `OffscreenController` class.
   * @param {ReactiveControllerHost & HTMLElement & AttachInternalsMixin} host The host element to monitor.
   * @param {OffscreenControllerOptions} options Options used to configure this controller.
   */
  constructor(
    host: ReactiveControllerHost & HTMLElement & AttachInternalsMixin,
    options: OffscreenControllerOptions = {},
  ) {
    this.#host = host;
    this.#callback = options.callback;
    host.addController(this);

    new IntersectionController(host, {
      skipInitial: true,
      callback: (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry || !host.isConnected) return;

        this.#setOffscreen(!entry.isIntersecting);
      },
    });
  }

  /** Whether the host is outside the viewport or awaiting intersection observation. */
  get offscreen(): boolean {
    return this.#offscreen;
  }

  /** @inheritdoc */
  hostConnected(): void {
    this.#setOffscreen(true);
  }

  /** @inheritdoc */
  hostDisconnected(): void {
    this.#setOffscreen(true);
  }

  /** @private */
  #setOffscreen(offscreen: boolean): void {
    const changed = this.#offscreen !== offscreen;
    this.#offscreen = offscreen;
    setCustomState(this.#host, "--offscreen", offscreen);
    if (changed) this.#callback?.(offscreen);
  }
}
