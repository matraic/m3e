import type { M3eToolbarElement } from "@m3e/web/toolbar";
import { expect, type Page } from "@playwright/test";

export function toolbarFixture(attrs = "", disabled = "") {
  return `<m3e-toolbar ${attrs}>
    ${["One", "Two", "Three"].map((name) => `<m3e-icon-button aria-label="${name}" ${name === disabled ? "disabled" : ""}></m3e-icon-button>`).join("")}
  </m3e-toolbar>`;
}

/** A floating toolbar centered near the bottom of a frame that clips it, attached to a scroll container. */
export function floatingToolbarFixture(attrs = "") {
  return `<m3e-theme></m3e-theme>
  <div id="frame" style="position: relative; overflow: clip; width: 480px; height: 320px">
    <div id="scroller" style="overflow-y: auto; height: 100%"><div style="height: 2000px"></div></div>
    ${toolbarFixture(`for="scroller" ${attrs} style="position: absolute; bottom: 16px; left: 50%; transform: translateX(-50%)"`)}
  </div>`;
}

/** A physical edge of the scroll container. */
export type ToolbarEdge = "top" | "bottom" | "left" | "right";

interface Box {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export class ToolbarHarness {
  markup = "";
  direction = "ltr";
  /** The toolbar's box when it is not moved by its scroll behavior, read once the scroll container is attached. */
  rest?: Box;
  /** How far the toolbar had moved toward the bottom edge when its settle was paused. */
  pausedOffset = 0;
  constructor(
    readonly page: Page,
    private readonly renderFixture: (html: string) => Promise<void>,
  ) {}
  get toolbar() {
    return this.page.locator("m3e-toolbar");
  }
  get actions() {
    return this.toolbar.locator("m3e-icon-button");
  }
  action(name: string) {
    return this.toolbar.getByRole("button", { name, exact: true });
  }
  async show() {
    await this.renderFixture(this.markup);
    await this.page.evaluate((direction) => {
      document.documentElement.dir = direction;
    }, this.direction);
  }
  setVertical(vertical: boolean) {
    return this.toolbar.evaluate((element: M3eToolbarElement, value) => {
      element.vertical = value;
    }, vertical);
  }

  get scroller() {
    return this.page.locator("#scroller");
  }

  async showAttached() {
    await this.show();
    await expect
      .poll(() => this.toolbar.evaluate((element: M3eToolbarElement) => element.control?.id))
      .toBe("scroller");
    this.rest = await this.readBox();
  }

  readBox(locator = this.toolbar): Promise<Box> {
    return locator.evaluate((element) => {
      const { top, bottom, left, right } = element.getBoundingClientRect();
      return { top, bottom, left, right };
    });
  }

  /** How far the toolbar has moved from its resting place toward `edge`. */
  async offsetToward(edge: ToolbarEdge) {
    const box = await this.readBox();
    const rest = this.rest!;
    switch (edge) {
      case "bottom":
        return box.top - rest.top;
      case "top":
        return rest.top - box.top;
      case "left":
        return rest.left - box.left;
      case "right":
        return box.left - rest.left;
    }
  }

  /** The distance the toolbar travels from its resting place to just past the edge of the scroll container. */
  async exitDistance(edge: ToolbarEdge) {
    const container = await this.readBox(this.scroller);
    const rest = this.rest!;
    switch (edge) {
      case "bottom":
        return container.bottom - rest.top;
      case "top":
        return rest.bottom - container.top;
      case "left":
        return rest.right - container.left;
      case "right":
        return container.right - rest.left;
    }
  }

  /** Stops `scrollend` from reaching the scroll container, so the toolbar is not settled. */
  suppressScrollEnd() {
    return this.scroller.evaluate((el) => {
      window.addEventListener(
        "scrollend",
        (event) => {
          if (event.target === el) event.stopImmediatePropagation();
        },
        true,
      );
    });
  }

  supportsScrollEnd() {
    return this.page.evaluate(() => "onscrollend" in window);
  }

  /** Scrolls the container by `delta` pixels, waits for `scrollend` and pauses the settle at `at` of its duration. */
  async scrollAndPauseSettle(delta: number, at = 0.5) {
    await this.page.evaluate(
      async ({ delta, at }) => {
        const scroller = document.querySelector("#scroller")!;
        const toolbar = document.querySelector("m3e-toolbar")!;
        const ended = new Promise<void>((resolve) =>
          scroller.addEventListener("scrollend", () => resolve(), { once: true }),
        );
        scroller.scrollTop += delta;
        await ended;
        const [settle] = toolbar.getAnimations();
        if (!settle) throw new Error("The toolbar did not start settling.");
        settle.pause();
        const duration = settle.effect?.getComputedTiming().duration;
        settle.currentTime = (typeof duration === "number" ? duration : 0) * at;
      },
      { delta, at },
    );
    this.pausedOffset = await this.offsetToward("bottom");
  }

  /** Scrolls the container by `delta` pixels and waits for the scroll event, or for `scrollend` when `end` is set. */
  scrollBy(delta: number, end = false) {
    return this.scroller.evaluate(
      async (el, { delta, end }) => {
        const done = new Promise<void>((resolve) =>
          el.addEventListener(end ? "scrollend" : "scroll", () => resolve(), { once: true }),
        );
        el.scrollTop += delta;
        await done;
      },
      { delta, end },
    );
  }
}
