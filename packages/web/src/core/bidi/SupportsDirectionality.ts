import { LitElement } from "lit";

import { AttachInternalsMixin, Constructor, deleteCustomState, setCustomState } from "@m3e/web/core";

import { DirectionalityController } from "./DirectionalityController";

/**
 * A symbol through which to access an element's directionality controller.
 * @internal
 */
export const directionality = Symbol("directionality");

/**
 * Provides access to an element's directionality controller.
 * @internal
 */
export interface SupportsDirectionalityMixin {
  /** The controller that tracks the element's direction. */
  readonly [directionality]: DirectionalityController;
}

/**
 * Mixin to augment an element with behavior that supports styling based on directionality, avoiding the need to use :dir.
 * @template T The type of the base class.
 * @param {T} base The base class.
 * @returns {Constructor<SupportsDirectionalityMixin> & T} A class with directionality support.
 */
export function SupportsDirectionality<T extends Constructor<LitElement & AttachInternalsMixin>>(
  base: T,
): Constructor<SupportsDirectionalityMixin> & T {
  abstract class _SupportsDirectionalityMixin extends base implements SupportsDirectionalityMixin {
    /** @internal */ readonly [directionality] = new DirectionalityController(this);
    /** @private */ #directionalitySubscription?: () => void;

    /** @inheritdoc */
    override connectedCallback(): void {
      super.connectedCallback();
      this.#directionalitySubscription?.();
      this.#directionalitySubscription = this[directionality].observe(() =>
        setCustomState(this, "--rtl", this[directionality].direction === "rtl"),
      );
      setCustomState(this, "--rtl", this[directionality].direction === "rtl");
    }

    /** @inheritdoc */
    override disconnectedCallback(): void {
      super.disconnectedCallback();
      this.#directionalitySubscription?.();
      deleteCustomState(this, "--rtl");
    }
  }

  return _SupportsDirectionalityMixin;
}
