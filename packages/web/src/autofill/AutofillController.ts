import { css, ReactiveController, ReactiveControllerHost } from "lit";

import { registerStyleSheet } from "@m3e/web/core";

/** @private */ const roots = new WeakMap<Document | ShadowRoot, { sheet: CSSStyleSheet; count: number }>();
/** @private */ const targets = new WeakMap<
  HTMLElement,
  { root: Document | ShadowRoot; count: number; hadClass: boolean }
>();

/** @private */
const autofillStyles = css`
  @keyframes m3e-autofill-start {
    from {
    }
    to {
    }
  }
  @keyframes m3e-autofill-end {
    from {
    }
    to {
    }
  }
  .m3e-autofill-monitored:is(:autofill, :-webkit-autofill) {
    animation: m3e-autofill-start 0s 1ms;
  }
  .m3e-autofill-monitored:not(:is(:autofill, :-webkit-autofill)) {
    animation: m3e-autofill-end 0s 1ms;
  }
`;

/** @private */
function monitor(target: HTMLElement): void {
  const existing = targets.get(target);
  if (existing) {
    existing.count++;
    return;
  }

  const root = target.getRootNode();
  if (!(root instanceof Document || root instanceof ShadowRoot)) {
    throw new Error("The autofill target must belong to a document or shadow root.");
  }

  let styles = roots.get(root);
  if (!styles) {
    const sheet = registerStyleSheet(autofillStyles, root);
    if (!sheet) throw new Error("Cannot register autofill styles outside the browser.");
    styles = { sheet, count: 0 };
    roots.set(root, styles);
  }

  styles.count++;
  const hadClass = target.classList.contains("m3e-autofill-monitored");
  targets.set(target, { root, count: 1, hadClass });
  target.classList.add("m3e-autofill-monitored");
}

/** @private */
function unmonitor(target: HTMLElement): void {
  const entry = targets.get(target);
  if (!entry || --entry.count > 0) return;

  if (!entry.hadClass) target.classList.remove("m3e-autofill-monitored");
  targets.delete(target);

  const styles = roots.get(entry.root);
  if (styles && --styles.count === 0) {
    entry.root.adoptedStyleSheets = entry.root.adoptedStyleSheets.filter((sheet) => sheet !== styles.sheet);
    roots.delete(entry.root);
  }
}

/** @internal */
export class AutofillController implements ReactiveController {
  /** @private */ readonly #callback: (isAutofilled: boolean) => void;
  /** @private */ #target?: HTMLElement;
  /** @private */ #autofilled = false;
  /** @private */ readonly #animationHandler = (e: Event) => {
    if (e instanceof AnimationEvent) this.#handleAnimation(e);
  };

  constructor(host: ReactiveControllerHost & HTMLElement, callback: (isAutofilled: boolean) => void) {
    host.addController(this);
    this.#callback = callback;
  }

  /** Starts monitoring an input. */
  observe(target: HTMLElement): void {
    if (this.#target === target) return;
    this.unobserve();
    monitor(target);
    this.#target = target;
    target.addEventListener("animationstart", this.#animationHandler);
    this.#updateState(target);
  }

  /** Stops monitoring the current input. */
  unobserve(): void {
    const target = this.#target;
    if (!target) return;
    target.removeEventListener("animationstart", this.#animationHandler);
    unmonitor(target);
    this.#target = undefined;
    this.#autofilled = false;
  }

  /** @inheritdoc */
  hostDisconnected(): void {
    this.unobserve();
  }

  /** @private */
  #handleAnimation(e: AnimationEvent): void {
    const target = e.currentTarget;
    if (!(target instanceof HTMLElement) || e.target !== target) return;
    if (e.animationName !== "m3e-autofill-start" && e.animationName !== "m3e-autofill-end") return;
    this.#updateState(target);
  }

  /** @private */
  #updateState(target: HTMLElement): void {
    const isAutofilled = target.matches(":is(:autofill, :-webkit-autofill)");
    if (this.#autofilled === isAutofilled) return;
    this.#autofilled = isAutofilled;
    this.#callback(isAutofilled);
  }
}
