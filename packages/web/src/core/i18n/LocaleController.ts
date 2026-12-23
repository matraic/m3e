import { isServer, ReactiveController, ReactiveControllerHost } from "lit";

/**
 * A reactive host that can inherit a language.
 * @private
 */
type LocaleHost = ReactiveControllerHost & HTMLElement;

/**
 * Observers shared by hosts in the same document.
 * @private
 */
const observers = new WeakMap<Document, LocaleObserver>();

/**
 * Whether a node is a shadow root.
 * @param {Node} node The node to check.
 * @returns {boolean} Whether the node is a shadow root.
 * @private
 */
function isShadowRoot(node: Node): node is ShadowRoot {
  return node.nodeType === 11 && "host" in node;
}

/**
 * Shares language attribute observation across controllers in a document.
 * @private
 */
class LocaleObserver {
  /** @private */ readonly #controllers = new Set<LocaleController>();
  /** @private */ readonly #targets = new Map<Node, Set<LocaleController>>();
  /** @private */ readonly #paths = new Map<LocaleController, Set<Element>>();
  /** @private */ readonly #observer: MutationObserver;
  /** @private */ #refreshScheduled = false;

  /**
   * Initializes observation for a document.
   * @param {Document} document The document containing the locale-aware hosts.
   * @param {typeof MutationObserver} mutationObserver The document's observer constructor.
   */
  constructor(
    private readonly document: Document,
    mutationObserver: typeof MutationObserver,
  ) {
    this.#observer = new mutationObserver((records) => this.#handleMutations(records));
  }

  /**
   * Registers a controller and resolves its initial locale.
   * @param {LocaleController} controller The controller to register.
   */
  add(controller: LocaleController): void {
    if (!this.#controllers.size) {
      this.document.defaultView?.addEventListener("languagechange", this.#handleLanguageChange);
    }
    this.#controllers.add(controller);
    controller.refresh();
  }

  /**
   * Unregisters a controller and releases its observed ancestors.
   * @param {LocaleController} controller The controller to unregister.
   */
  remove(controller: LocaleController): void {
    this.#controllers.delete(controller);
    this.updateTargets(controller, []);

    if (!this.#controllers.size) {
      this.document.defaultView?.removeEventListener("languagechange", this.#handleLanguageChange);
    }
  }

  /**
   * Updates the controller's observed ancestor path.
   * @param {LocaleController} controller The controller whose path changed.
   * @param {Element[]} targets The ancestors to observe.
   */
  updateTargets(controller: LocaleController, targets: Element[]): void {
    const next = new Set(targets);
    for (const target of this.#paths.get(controller) ?? []) {
      if (next.has(target)) continue;

      const controllers = this.#targets.get(target);
      controllers?.delete(controller);

      if (controllers && !controllers.size) {
        this.#targets.delete(target);
        this.#scheduleRefresh();
      }
    }

    if (next.size) {
      this.#paths.set(controller, next);
    } else {
      this.#paths.delete(controller);
    }

    for (const target of next) {
      let controllers = this.#targets.get(target);
      if (!controllers) {
        controllers = new Set();
        this.#targets.set(target, controllers);
        this.#observer.observe(target, { attributes: true, attributeFilter: ["lang"] });
      }

      controllers.add(controller);
    }
  }

  /**
   * Refreshes controllers affected by language attribute changes.
   * @param {MutationRecord[]} records The observed changes.
   * @private
   */
  #handleMutations(records: MutationRecord[]): void {
    const affected = new Set<LocaleController>();
    for (const record of records) {
      for (const controller of this.#targets.get(record.target) ?? []) {
        affected.add(controller);
      }
    }

    for (const controller of affected) {
      controller.refresh();
    }
  }

  /**
   * Refreshes controllers when the browser language changes.
   * @private
   */
  #handleLanguageChange = (): void => {
    for (const controller of this.#controllers) {
      controller.refresh();
    }
  };

  /**
   * Rebuilds registrations because MutationObserver cannot unobserve one target.
   * @private
   */
  #scheduleRefresh(): void {
    if (this.#refreshScheduled) return;
    this.#refreshScheduled = true;

    queueMicrotask(() => {
      this.#refreshScheduled = false;
      const records = this.#observer.takeRecords();
      this.#observer.disconnect();

      for (const target of this.#targets.keys()) {
        this.#observer.observe(target, { attributes: true, attributeFilter: ["lang"] });
      }

      this.#handleMutations(records);
    });
  }
}

/**
 * Resolves the locale from the host's nearest `lang` attribute and requests an
 * update when it changes. An empty, missing, or invalid language uses the browser locale.
 */
export class LocaleController implements ReactiveController {
  /** @private */ readonly #host: LocaleHost;
  /** @private */ readonly #callbacks = new Set<() => void>();
  /** @private */ #observer?: LocaleObserver;
  /** @private */ #locale = "";
  /** @private */ #language: string | null = null;

  /**
   * Initializes a new instance of the `LocaleController` class.
   * @param {ReactiveControllerHost & HTMLElement} host The host element.
   */
  constructor(host: LocaleHost) {
    this.#host = host;
    host.addController(this);
  }

  /** The current locale. */
  get locale(): string {
    return this.#locale || this.#browserLocale;
  }

  /** The nearest language attribute, including an empty value, or `null` when none exists. */
  get language(): string | null {
    return this.#language;
  }

  /**
   * Observes changes to the inherited language or resolved locale.
   * @param {()=>void} callback Function invoked when language or locale changes.
   * @returns {()=>void} A function used to stop observing changes.
   */
  observe(callback: () => void): () => void {
    this.#callbacks.add(callback);
    return () => this.#callbacks.delete(callback);
  }

  /** @inheritdoc */
  hostConnected(): void {
    if (isServer) {
      this.refresh();
      return;
    }

    const document = this.#host.ownerDocument;
    const view = document?.defaultView;
    if (!view) {
      this.refresh();
      return;
    }

    if (!view.MutationObserver) {
      console.warn("LocaleController: the browser does not support MutationObserver.");
      this.refresh();
      return;
    }

    let observer = observers.get(document);
    if (!observer) {
      observer = new LocaleObserver(document, view.MutationObserver);
      observers.set(document, observer);
    }

    this.#observer = observer;
    observer.add(this);
  }

  /** @inheritdoc */
  hostDisconnected(): void {
    this.#observer?.remove(this);
    this.#observer = undefined;
  }

  /**
   * Resolves the locale and updates the observed ancestor path.
   * @internal
   */
  refresh(): void {
    const targets: Element[] = [];
    let element: Element | null = this.#host;
    let language: string | null = null;

    while (element) {
      targets.push(element);
      if (element.hasAttribute("lang")) {
        language = element.getAttribute("lang");
        break;
      }

      const root = element.getRootNode?.();
      element = element.parentElement ?? (root && isShadowRoot(root) ? root.host : null);
    }

    this.#observer?.updateTargets(this, targets);

    let locale = this.#browserLocale;
    if (language) {
      try {
        locale = Intl.getCanonicalLocales(language)[0];
      } catch (e) {
        if (!(e instanceof RangeError)) throw e;
        console.warn(`LocaleController: invalid language "${language}"; using the browser locale.`);
      }
    }
    if (locale !== this.#locale || language !== this.#language) {
      this.#locale = locale;
      this.#language = language;
      this.#host.requestUpdate();
      this.#callbacks.forEach((callback) => callback());
    }
  }

  /**
   * The browser locale, or a default when no browser is available.
   * @returns {string} The fallback locale.
   * @private
   */
  get #browserLocale(): string {
    return this.#host.ownerDocument?.defaultView?.navigator.language || "en-US";
  }
}
