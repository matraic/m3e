import { LitElement } from "lit";

import { Constructor } from "./Constructor";

/** Defines a control that blocks implicit form submission when another blocking control is present. */
export interface ImplicitSubmissionBlockerMixin {
  /** Whether this control blocks implicit form submission. */
  readonly blocksImplicitSubmission: true;
}

/**
 * Determines whether a value is an implicit submission blocker.
 * @param {unknown} value The value to test.
 * @returns Whether `value` is an implicit submission blocker.
 */
export function isImplicitSubmissionBlockerMixin(value: unknown): value is ImplicitSubmissionBlockerMixin {
  return (
    typeof value === "object" &&
    value !== null &&
    "blocksImplicitSubmission" in value &&
    value.blocksImplicitSubmission === true
  );
}

/**
 * Marks a form-associated custom element as a control that blocks implicit submission.
 * @template T The type of the base class.
 * @param {T} base The base class.
 * @returns {Constructor<ImplicitSubmissionBlockerMixin> & T} A constructor that implements the blocker.
 */
export function ImplicitSubmissionBlocker<T extends Constructor<LitElement>>(
  base: T,
): Constructor<ImplicitSubmissionBlockerMixin> & T {
  abstract class _ImplicitSubmissionBlockerMixin extends base implements ImplicitSubmissionBlockerMixin {
    /** Whether this control blocks implicit form submission. */
    readonly blocksImplicitSubmission = true;
  }

  return _ImplicitSubmissionBlockerMixin;
}
