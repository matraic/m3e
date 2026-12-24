import type { M3eSecretElement } from "@m3e/web/secret";
import type { Page } from "@playwright/test";

type PresentationTransition = {
  duration: number;
  startOpacity: number;
  middleOpacity: number;
  maskHidden: boolean;
  contentHidden: boolean;
  contentInert: boolean;
  contentAriaHidden: string | null;
};

export class SecretHarness {
  html = "";
  lineHeight = 0;
  transition?: PresentationTransition;

  constructor(
    private readonly page: Page,
    private readonly renderFixture: (html: string, direction?: "ltr" | "rtl", setupScript?: string) => Promise<void>,
  ) {}

  get element() {
    return this.page.locator("m3e-secret");
  }

  get mask() {
    return this.element.locator('[slot="placeholder"]');
  }

  get content() {
    return this.element.locator('a[href="#details"]');
  }

  render(setupScript?: string) {
    return this.renderFixture(`${this.html}<button id="outside">Outside</button>`, undefined, setupScript);
  }

  async reveal() {
    await this.element.evaluate(async (element: M3eSecretElement) => {
      element.reveal();
      await element.updateComplete;
    });
  }

  async conceal() {
    await this.element.evaluate(async (element: M3eSecretElement) => {
      element.conceal();
      await element.updateComplete;
    });
  }

  async observeTransition(revealed: boolean, interruptReveal = false) {
    this.transition = await this.element.evaluate(
      async (element: M3eSecretElement, options) => {
        if (options.interruptReveal) {
          element.reveal();
          await element.updateComplete;
          const content = element.shadowRoot?.querySelector<HTMLElement>(".content:not([hidden])");
          if (!content || getComputedStyle(content).animationName === "none") {
            throw new Error("Reveal animation is missing.");
          }
          const animation = content.getAnimations()[0];
          const duration = animation?.effect?.getTiming().duration;
          if (!animation || typeof duration !== "number") throw new Error("Reveal animation is missing.");
          animation.pause();
          animation.currentTime = duration / 2;
        }

        if (options.revealed) {
          element.reveal();
        } else {
          element.conceal();
        }
        await element.updateComplete;

        const presentations = element.shadowRoot?.querySelectorAll<HTMLElement>(".content");
        if (!presentations || presentations.length !== 2) throw new Error("Secret presentations are missing.");
        const [mask, content] = presentations;
        const active = mask.hidden ? content : mask;
        const animation = getComputedStyle(active).animationName === "none" ? undefined : active.getAnimations()[0];
        const timing = animation?.effect?.getTiming().duration;
        const duration = typeof timing === "number" ? timing : 0;
        if (animation) {
          animation.pause();
          animation.currentTime = 0;
        }
        const startOpacity = Number.parseFloat(getComputedStyle(active).opacity);
        if (animation) animation.currentTime = duration / 2;
        const middleOpacity = Number.parseFloat(getComputedStyle(active).opacity);
        animation?.finish();

        return {
          duration,
          startOpacity,
          middleOpacity,
          maskHidden: mask.hidden,
          contentHidden: content.hidden,
          contentInert: content.inert,
          contentAriaHidden: content.getAttribute("aria-hidden"),
        };
      },
      { revealed, interruptReveal },
    );
  }

  presentation() {
    return this.element.evaluate((element: M3eSecretElement) => {
      const content = element.shadowRoot?.querySelector<HTMLElement>(".content:not([hidden])");
      if (!content) throw new Error("Visible presentation is missing.");
      const overlay = getComputedStyle(content, "::after");
      return {
        variant: element.variant,
        filter: getComputedStyle(content).filter,
        blackout: overlay.content !== "none" && overlay.content !== "normal",
        inert: content.inert,
      };
    });
  }

  async accessibleContentNames() {
    const session = await this.page.context().newCDPSession(this.page);
    try {
      const { nodes } = await session.send("Accessibility.getFullAXTree");
      return nodes.filter((node) => !node.ignored).map((node) => node.name?.value);
    } finally {
      await session.detach();
    }
  }

  async addMask() {
    await this.element.evaluate(async (element: M3eSecretElement) => {
      const mask = document.createElement("span");
      mask.slot = "placeholder";
      mask.textContent = "Ending 1234";
      element.append(mask);
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      await element.updateComplete;
    });
  }

  async removeMask() {
    await this.mask.evaluate(async (mask) => {
      const element = mask.parentElement as M3eSecretElement;
      mask.remove();
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      await element.updateComplete;
    });
  }
}
