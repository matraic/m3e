import type { CDPSession, Page } from "@playwright/test";

export class AutofillHarness {
  markup = "";
  #session?: CDPSession;

  constructor(
    readonly page: Page,
    private readonly renderFixture: (html: string) => Promise<void>,
  ) {}

  async render() {
    if (!this.markup) throw new Error("Autofill markup is missing.");
    await this.page.emulateMedia({ reducedMotion: "reduce" });
    await this.renderFixture(this.markup);
  }

  async observe() {
    await this.page.locator("m3e-autofill").evaluateAll((monitors) => {
      for (const monitor of monitors) {
        monitor.addEventListener("autofill", (e) => {
          if (!(e instanceof CustomEvent)) throw new Error("Expected an autofill custom event.");
          const events = JSON.parse(monitor.getAttribute("data-events") ?? "[]") as boolean[];
          events.push(e.detail.isAutofilled);
          monitor.setAttribute("data-events", JSON.stringify(events));
        });
      }
    });
  }

  async forceAutofill(expression: string, value: string, autofilled: boolean) {
    if (!this.#session) {
      this.#session = await this.page.context().newCDPSession(this.page);
      await this.#session.send("DOM.enable");
      await this.#session.send("CSS.enable");
      await this.#session.send("DOM.getDocument", { depth: -1, pierce: true });
    }
    const result = await this.#session.send("Runtime.evaluate", { expression });
    if (!result.result.objectId) throw new Error("Autofill input was not found.");
    const { nodeId } = await this.#session.send("DOM.requestNode", { objectId: result.result.objectId });
    await this.#session.send("Runtime.callFunctionOn", {
      objectId: result.result.objectId,
      functionDeclaration:
        "function(value) { const prototype = this instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(prototype, 'value').set.call(this, value); }",
      arguments: [{ value }],
    });
    await this.#session.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: autofilled ? ["autofill"] : [] });
  }
}
