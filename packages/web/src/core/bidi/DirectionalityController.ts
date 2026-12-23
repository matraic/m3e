import { isServer, ReactiveController, ReactiveControllerHost } from "lit";

import { Direction, isRtlLanguage } from "./Directionality";

/**
 * A reactive host whose inherited direction can be observed.
 * @private
 */
type DirectionalityHost = ReactiveControllerHost & HTMLElement;

/** Observers shared by hosts in the same document. @private */
const observers = new WeakMap<Document, DirectionalityObserver>();

/**
 * Gets the parent used for direction inheritance.
 * @param {Node} node The node whose parent is needed.
 * @returns {Node | null} The composed parent, if any.
 * @private
 */
function composedParent(node: Node): Node | null {
  if (node.nodeType === 1 || node.nodeType === 3) {
    const slot = (node as Element | Text).assignedSlot;
    if (slot) return slot;
  }
  if (node.nodeType === 11 && "host" in node) return (node as ShadowRoot).host;
  return node.parentNode;
}

/**
 * Shares directionality observation between hosts in the same document.
 * @private
 */
class DirectionalityObserver {
  /** @private */ readonly #controllers = new Set<DirectionalityController>();
  /** @private */ readonly #roots = new Map<Node, Set<DirectionalityController>>();
  /** @private */ readonly #paths = new Map<DirectionalityController, Set<Node>>();
  /** @private */ readonly #observer: MutationObserver;
  /** @private */ #refreshScheduled = false;

  /**
   * Initializes observation for a document.
   * @param {Document} document The document containing the direction-aware hosts.
   * @param {typeof MutationObserver} mutationObserver The document's observer constructor.
   */
  constructor(
    private readonly document: Document,
    mutationObserver: typeof MutationObserver,
  ) {
    this.#observer = new mutationObserver((records) => this.#handleMutations(records));
  }

  /**
   * Registers a controller.
   * @param {DirectionalityController} controller The controller to register.
   */
  add(controller: DirectionalityController): void {
    if (!this.#controllers.size) {
      this.document.defaultView?.addEventListener("languagechange", this.#handleLanguageChange);
    }
    this.#controllers.add(controller);
    controller.refresh();
  }

  /**
   * Unregisters a controller and releases its observed roots.
   * @param {DirectionalityController} controller The controller to unregister.
   */
  remove(controller: DirectionalityController): void {
    this.#controllers.delete(controller);
    this.updateRoots(controller, []);
    if (!this.#controllers.size) {
      this.document.defaultView?.removeEventListener("languagechange", this.#handleLanguageChange);
    }
  }

  /**
   * Updates the document and shadow roots containing a host's composed ancestry.
   * @param {DirectionalityController} controller The controller whose roots changed.
   * @param {Node[]} roots The roots to observe.
   */
  updateRoots(controller: DirectionalityController, roots: Node[]): void {
    const next = new Set(roots);
    for (const root of this.#paths.get(controller) ?? []) {
      if (next.has(root)) continue;

      const controllers = this.#roots.get(root);
      controllers?.delete(controller);
      if (controllers && !controllers.size) {
        this.#roots.delete(root);
        root.removeEventListener("slotchange", this.#handleSlotChange);
        this.#scheduleRefresh();
      }
    }

    if (next.size) {
      this.#paths.set(controller, next);
    } else {
      this.#paths.delete(controller);
    }

    for (const root of next) {
      let controllers = this.#roots.get(root);
      if (!controllers) {
        controllers = new Set();
        this.#roots.set(root, controllers);
        root.addEventListener("slotchange", this.#handleSlotChange);
        this.#observeRoot(root);
      }
      controllers.add(controller);
    }
  }

  /**
   * Observes a document or shadow root.
   * @param {Node} root The root to observe.
   * @private
   */
  #observeRoot(root: Node): void {
    this.#observer.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["dir", "lang", "slot", "name"],
    });
  }

  /**
   * Refreshes controllers affected by mutations in their ancestry.
   * @param {MutationRecord[]} records The observed changes.
   * @private
   */
  #handleMutations(records: MutationRecord[]): void {
    for (const controller of this.#controllers) {
      if (records.some((record) => controller.isAffectedBy(record))) {
        controller.refresh();
      }
    }
  }

  /**
   * Refreshes direction after slot assignment changes.
   * @param {Event} e The slot change event.
   * @private
   */
  #handleSlotChange = (e: Event): void => {
    for (const controller of this.#roots.get(e.currentTarget as Node) ?? []) {
      controller.refresh();
    }
  };

  /** @private */
  #handleLanguageChange = (): void => {
    for (const controller of this.#controllers) {
      controller.refresh();
    }
  };

  /**
   * Rebuilds registrations because MutationObserver cannot unobserve one root.
   * @private
   */
  #scheduleRefresh(): void {
    if (this.#refreshScheduled) return;
    this.#refreshScheduled = true;

    queueMicrotask(() => {
      this.#refreshScheduled = false;
      const records = this.#observer.takeRecords();
      this.#observer.disconnect();

      for (const root of this.#roots.keys()) {
        this.#observeRoot(root);
      }
      this.#handleMutations(records);
    });
  }
}

/**
 * Resolves a host's direction from inherited attributes and requests an update when it changes.
 */
export class DirectionalityController implements ReactiveController {
  /** @private */ readonly #host: DirectionalityHost;
  /** @private */ readonly #callbacks = new Set<() => void>();
  /** @private */ #observer?: DirectionalityObserver;
  /** @private */ #ancestors = new Set<Node>();
  /** @private */ #direction: Direction = "ltr";

  /**
   * Initializes a new instance of the `DirectionalityController` class.
   * @param {ReactiveControllerHost & HTMLElement} host The host element.
   */
  constructor(host: DirectionalityHost) {
    this.#host = host;
    host.addController(this);
  }

  /** The host's most recently resolved direction. */
  get direction(): Direction {
    return this.#direction;
  }

  /**
   * Observes changes to the host's direction.
   * @param {()=>void} callback Function invoked when direction changes.
   * @returns {()=>void} A function used to stop observing changes.
   */
  observe(callback: () => void): () => void {
    this.#callbacks.add(callback);
    return () => this.#callbacks.delete(callback);
  }

  /** @inheritdoc */
  hostConnected(): void {
    const view = this.#host.ownerDocument?.defaultView;
    if (isServer || !view) {
      this.refresh();
      return;
    }
    if (!view.MutationObserver) {
      console.warn("DirectionalityController: the browser does not support MutationObserver.");
      this.refresh();
      return;
    }

    let observer = observers.get(this.#host.ownerDocument);
    if (!observer) {
      observer = new DirectionalityObserver(this.#host.ownerDocument, view.MutationObserver);
      observers.set(this.#host.ownerDocument, observer);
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
   * Whether a mutation can affect this host's direction or slot assignment.
   * @param {MutationRecord} record The mutation to inspect.
   * @returns {boolean} Whether the mutation can affect the direction.
   * @internal
   */
  isAffectedBy(record: MutationRecord): boolean {
    return this.#ancestors.has(record.target);
  }

  /**
   * Resolves direction and updates the observed composed ancestry.
   * @internal
   */
  refresh(): void {
    const ancestors = new Set<Node>();
    const roots = new Set<Node>();
    let direction: Direction | "auto" | undefined;
    let language: string | null = null;
    let node: Node | null = this.#host;

    while (node) {
      ancestors.add(node);
      if (node.nodeType === 1) {
        const element = node as Element;
        const dir = element.getAttribute("dir");
        if (language === null && element.hasAttribute("lang")) {
          language = element.getAttribute("lang");
        }
        if (!direction) {
          const value = dir?.toLowerCase();
          if (value === "ltr" || value === "rtl") {
            direction = value;
          } else if (value === "auto" || (dir === null && element.localName === "bdi")) {
            direction = "auto";
          }
        }
        const root = element.getRootNode();
        if (root.nodeType === 9 || (root.nodeType === 11 && "host" in root)) roots.add(root);
      }
      node = composedParent(node);
    }

    this.#ancestors = ancestors;
    this.#observer?.updateRoots(this, [...roots]);
    const browserLanguage = this.#host.ownerDocument?.defaultView?.navigator.language || "";
    const resolved =
      direction === "ltr" || direction === "rtl"
        ? direction
        : isRtlLanguage((direction === "auto" && language) || browserLanguage)
          ? "rtl"
          : "ltr";
    if (resolved !== this.#direction) {
      this.#direction = resolved;
      this.#host.requestUpdate();
      this.#callbacks.forEach((callback) => callback());
    }
  }
}
