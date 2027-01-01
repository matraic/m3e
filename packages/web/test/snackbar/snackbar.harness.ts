import type { Page } from "@playwright/test";

type SnackbarService = {
  open(...args: unknown[]): void;
  dismiss(): void;
};

export class SnackbarHarness {
  html = "";
  reducedMotion: "reduce" | "no-preference" = "no-preference";
  direction?: "ltr" | "rtl";

  constructor(
    readonly page: Page,
    private readonly renderFixture: (html: string, direction?: "ltr" | "rtl", setupScript?: string) => Promise<void>,
  ) {}

  get snackbar() {
    return this.page.locator("m3e-snackbar");
  }

  async render(setupScript?: string) {
    await this.page.emulateMedia({ reducedMotion: this.reducedMotion });
    await this.renderFixture(this.html, this.direction, setupScript);
  }

  setOpen(selector = "m3e-snackbar", open = true) {
    return this.page.locator(selector).evaluate((element, open) => {
      (element as HTMLElement & { open: boolean }).open = open;
    }, open);
  }

  recordToggleEvents() {
    return this.snackbar.evaluate((element) => {
      const state = window as typeof window & { snackbarToggleStates: string[] };
      state.snackbarToggleStates = [];
      element.addEventListener("toggle", (event) => state.snackbarToggleStates.push((event as ToggleEvent).newState));
    });
  }

  toggleEvents() {
    return this.page.evaluate(
      () => (window as typeof window & { snackbarToggleStates: string[] }).snackbarToggleStates,
    );
  }

  actionTaken() {
    return this.snackbar.evaluate((element) => (element as HTMLElement & { isActionTaken: boolean }).isActionTaken);
  }

  horizontalBounds() {
    return this.snackbar.evaluate((element) => {
      const { left, right } = element.getBoundingClientRect();
      return { left, right };
    });
  }

  actionEndInset() {
    return this.snackbar.evaluate((element) => {
      const action = element.shadowRoot?.querySelector("m3e-button");
      if (!action) throw new Error("Snackbar action is missing");
      return element.getBoundingClientRect().right - action.getBoundingClientRect().right;
    });
  }

  layout() {
    return this.snackbar.evaluate((element) => {
      const root = element.shadowRoot;
      const message = root?.querySelector<HTMLElement>(".supporting-text");
      const action = root?.querySelector<HTMLElement>("m3e-button");
      const close = root?.querySelector<HTMLElement>("m3e-icon-button");
      const label = action?.shadowRoot?.querySelector<HTMLElement>(".label");
      if (!message || !action || !close || !label) throw new Error("Snackbar layout is incomplete");

      const hostRect = element.getBoundingClientRect();
      const messageRect = message.getBoundingClientRect();
      const actionRect = action.getBoundingClientRect();
      const closeRect = close.getBoundingClientRect();
      const withinHost = (rect: DOMRect) =>
        rect.left >= hostRect.left - 0.5 &&
        rect.right <= hostRect.right + 0.5 &&
        rect.top >= hostRect.top - 0.5 &&
        rect.bottom <= hostRect.bottom + 0.5;

      return {
        fitsViewport: hostRect.left >= 23.5 && hostRect.right <= innerWidth - 23.5,
        anchored: Math.abs(innerHeight - hostRect.bottom - 16) < 0.5,
        messageFits: message.scrollHeight <= message.clientHeight && message.scrollWidth <= message.clientWidth,
        controlsFit: withinHost(actionRect) && withinHost(closeRect),
        actionLabelFits: label.scrollHeight <= label.clientHeight && label.scrollWidth <= label.clientWidth,
        actionBelow: actionRect.top >= messageRect.bottom,
      };
    });
  }

  stackedLayout() {
    return this.snackbar.evaluate((element) => {
      const message = element.shadowRoot?.querySelector<HTMLElement>(".supporting-text");
      const action = element.shadowRoot?.querySelector<HTMLElement>("m3e-button");
      if (!message || !action) throw new Error("Snackbar layout is incomplete");

      const hostRect = element.getBoundingClientRect();
      const messageRect = message.getBoundingClientRect();
      const actionRect = action.getBoundingClientRect();
      const style = getComputedStyle(message);
      return {
        height: hostRect.height,
        messageTop: messageRect.top - hostRect.top,
        messageHeight: messageRect.height,
        actionBottom: hostRect.bottom - actionRect.bottom,
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        lineHeight: style.lineHeight,
        letterSpacing: style.letterSpacing,
      };
    });
  }

  openViaService(...args: unknown[]) {
    return this.page.evaluate((args) => {
      (window as typeof window & { M3eSnackbar: SnackbarService }).M3eSnackbar.open(...args);
    }, args);
  }

  openViaServiceWithCallback(dismissible = false) {
    return this.page.evaluate((dismissible) => {
      const state = window as typeof window & { M3eSnackbar: SnackbarService; snackbarCallbackCount: number };
      state.snackbarCallbackCount = 0;
      const options = {
        duration: 0,
        actionCallback: () => state.snackbarCallbackCount++,
      };
      if (dismissible) {
        state.M3eSnackbar.open("File deleted", "Undo", true, options);
      } else {
        state.M3eSnackbar.open("File deleted", "Undo", options);
      }
    }, dismissible);
  }

  callbackCount() {
    return this.page.evaluate(
      () => (window as typeof window & { snackbarCallbackCount: number }).snackbarCallbackCount,
    );
  }

  dismissViaService() {
    return this.page.evaluate(() => (window as typeof window & { M3eSnackbar: SnackbarService }).M3eSnackbar.dismiss());
  }
}
