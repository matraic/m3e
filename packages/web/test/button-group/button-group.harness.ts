import type { Page } from "@playwright/test";

type ArmedButton = HTMLElement & { widthTransition?: Promise<void> };

type InterruptedPress = {
  maxLabelOverflow: number;
  widthDeviation: number;
  retainedPressState: boolean;
};

type InterruptedButton = HTMLElement & {
  interruptedPress?: Promise<InterruptedPress>;
  startInterruptedPress?: () => void;
};

type MotionTimings = {
  spring: [string, string];
  buttons: [string, string][];
};

type NeighborMeasurements = {
  rest: { width: number; endPadding: number; textOverflow: string }[];
  held: { width: number; endPadding: number; textOverflow: string }[];
  released: { width: number; endPadding: number; textOverflow: string }[];
};

type AxisDrift = { right: number; left: number };
type ContentDrift = {
  icon: AxisDrift;
  label: AxisDrift;
  buttonCenter: AxisDrift;
};

function armWidthTransition(button: ArmedButton): void {
  button.widthTransition = new Promise((resolve) => {
    const listener = (event: TransitionEvent) => {
      if (event.propertyName !== "width") return;
      button.removeEventListener("transitionrun", listener);
      [button, button.shadowRoot!.querySelector(".wrapper")!].forEach((element) =>
        element.getAnimations().forEach((animation) => animation.pause()),
      );
      resolve();
    };
    button.addEventListener("transitionrun", listener);
  });
}

export class ButtonGroupHarness {
  markup = "";
  motion?: string;
  motionTimings?: MotionTimings;
  widthPeaks?: number[];
  labelOverflow?: number;
  neighborMeasurements?: NeighborMeasurements;
  middleContentDrift?: ContentDrift;
  connectedWidthChange?: number;
  quickPressDeviation?: number;
  reducedMotionResult?: { pressedWidth: number; restWidth: number; animations: number };
  interruptedPress?: InterruptedPress;
  unrelatedKeyResult?: { heldGrowth: number; widthDeviation: number };

  constructor(
    private readonly page: Page,
    private readonly renderFixture: (html: string) => Promise<void>,
  ) {}

  get group() {
    return this.page.locator("m3e-button-group");
  }

  button(name: string) {
    return this.page.locator("m3e-button").filter({ has: this.page.getByText(name, { exact: true }) });
  }

  radio(name: string) {
    return this.page.getByRole("radio", { name, exact: true });
  }

  async pressButton(name: string) {
    await this.button(name).hover();
    await this.page.mouse.down();
  }

  render() {
    return this.renderFixture(this.markup);
  }

  async renderWithReducedMotion() {
    await this.page.emulateMedia({ reducedMotion: "reduce" });
    await this.render();
  }

  async readMotionTimings(motion: string): Promise<MotionTimings> {
    await this.renderFixture(`
      <m3e-theme motion="${motion}">
        <div id="probe" style="transition: width var(--md-sys-motion-spring-fast-spatial)"></div>
        <m3e-button-group>
          <m3e-button>Save</m3e-button>
          <m3e-icon-button aria-label="Share"><m3e-icon name="share"></m3e-icon></m3e-icon-button>
        </m3e-button-group>
      </m3e-theme>
    `);
    return this.page.evaluate(() => {
      const timing = (element: Element): [string, string] => {
        const style = getComputedStyle(element);
        return [style.transitionDuration, style.transitionTimingFunction];
      };
      return {
        spring: timing(document.querySelector("#probe")!),
        buttons: [...document.querySelectorAll("m3e-button-group > *")].flatMap((element) => [
          timing(element),
          timing(element.shadowRoot!.querySelector(".wrapper")!),
        ]),
      };
    });
  }

  async pressMiddleButtonForWidthPeaks(): Promise<number[]> {
    await this.button("Two").hover();
    await this.page.mouse.down();
    await this.page.waitForFunction(() =>
      [...document.querySelectorAll("m3e-button")].every((button) =>
        button.getAnimations().some((animation) => (animation as CSSTransition).transitionProperty === "width"),
      ),
    );
    const peaks = await this.page.evaluate(() =>
      [...document.querySelectorAll("m3e-button")].map((button) => {
        const transition = button
          .getAnimations()
          .find((animation) => (animation as CSSTransition).transitionProperty === "width");
        if (!transition) throw new Error("Button width transition is missing.");
        transition.pause();
        let peak = 0;
        const duration = Number(transition.effect!.getComputedTiming().duration);
        for (let time = 0; time < duration; time++) {
          transition.currentTime = time;
          peak = Math.max(peak, transition.effect!.getComputedTiming().progress ?? 0);
        }
        return peak;
      }),
    );
    await this.page.mouse.up();
    return peaks;
  }

  async releaseLabelOverflow(name: string): Promise<number> {
    const button = this.button(name);
    const waitForWidthTransition = () => button.evaluate((element: ArmedButton) => element.widthTransition);

    await button.hover();
    await button.evaluate(armWidthTransition);
    await this.page.mouse.down();
    await waitForWidthTransition();
    await button.evaluate((element) =>
      [element, element.shadowRoot!.querySelector(".wrapper")!].forEach((item) =>
        item.getAnimations().forEach((animation) => animation.finish()),
      ),
    );
    await button.evaluate(armWidthTransition);
    await this.page.mouse.up();
    await waitForWidthTransition();

    return button.evaluate((element) => {
      const transitions = [element, element.shadowRoot!.querySelector(".wrapper")!].flatMap((item) =>
        item.getAnimations(),
      );
      const label = element.shadowRoot!.querySelector(".label");
      if (!label) throw new Error("Button label is missing.");
      const text = document.createRange();
      text.selectNodeContents(element);
      const end = Math.max(...transitions.map((animation) => Number(animation.effect!.getComputedTiming().endTime)));
      let maxOverflow = 0;
      for (let time = 0; time <= end; time++) {
        transitions.forEach((animation) => (animation.currentTime = time));
        maxOverflow = Math.max(maxOverflow, text.getBoundingClientRect().width - label.getBoundingClientRect().width);
      }
      return maxOverflow;
    });
  }

  async holdFirstButton(): Promise<NeighborMeasurements> {
    const measure = () =>
      this.page.evaluate(() =>
        [...document.querySelectorAll("m3e-button")].map((button) => {
          const wrapper = button.shadowRoot?.querySelector(".wrapper");
          if (!wrapper) throw new Error("Button wrapper is missing.");
          const label = button.shadowRoot?.querySelector(".label");
          if (!label) throw new Error("Button label is missing.");
          return {
            width: button.getBoundingClientRect().width,
            endPadding: parseFloat(getComputedStyle(wrapper).paddingInlineEnd),
            textOverflow: getComputedStyle(label).textOverflow,
          };
        }),
      );
    const rest = await measure();
    const day = this.button("Day");
    await this.button("Start turn-by-turn navigation").hover();
    await day.evaluate(armWidthTransition);
    await this.page.mouse.down();
    await day.evaluate((element: ArmedButton) => element.widthTransition);
    await this.page.evaluate(() =>
      document.querySelectorAll("m3e-button").forEach((button) => button.getAnimations().forEach((x) => x.finish())),
    );
    const held = await measure();
    const pressedButton = this.button("Start turn-by-turn navigation");
    await pressedButton.evaluate(armWidthTransition);
    await this.page.mouse.up();
    await pressedButton.evaluate((element: ArmedButton) => element.widthTransition);
    const released = await measure();
    await this.page.evaluate(() =>
      document.querySelectorAll("m3e-button").forEach((button) => button.getAnimations().forEach((x) => x.finish())),
    );
    return { rest, held, released };
  }

  async holdButtonAndMeasureContentDrift(index: number): Promise<ContentDrift> {
    const button = this.page.locator("m3e-button").nth(index);
    const rest = await button.evaluate((element) => {
      const positions = () => {
        const icon = element.querySelector<HTMLElement>('[slot="icon"]');
        const text = [...element.childNodes].find(
          (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
        );
        if (!icon || !text) throw new Error("Button icon or label is missing.");
        const range = document.createRange();
        range.selectNodeContents(text);
        const iconRect = icon.getBoundingClientRect();
        const labelRect = range.getBoundingClientRect();
        const buttonRect = element.getBoundingClientRect();
        const buttonCenter = (buttonRect.left + buttonRect.right) / 2;
        return {
          icon: (iconRect.left + iconRect.right) / 2 - buttonCenter,
          label: (labelRect.left + labelRect.right) / 2 - buttonCenter,
          buttonCenter,
        };
      };
      return positions();
    });

    const tracking = button.evaluate(
      (element, restPositions) =>
        new Promise<ContentDrift>((resolve) => {
          const positions = () => {
            const icon = element.querySelector<HTMLElement>('[slot="icon"]');
            const text = [...element.childNodes].find(
              (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
            );
            if (!icon || !text) throw new Error("Button icon or label is missing.");
            const range = document.createRange();
            range.selectNodeContents(text);
            const iconRect = icon.getBoundingClientRect();
            const labelRect = range.getBoundingClientRect();
            const buttonRect = element.getBoundingClientRect();
            const buttonCenter = (buttonRect.left + buttonRect.right) / 2;
            return {
              icon: (iconRect.left + iconRect.right) / 2 - buttonCenter,
              label: (labelRect.left + labelRect.right) / 2 - buttonCenter,
              buttonCenter,
            };
          };
          const drift: ContentDrift = {
            icon: { right: 0, left: 0 },
            label: { right: 0, left: 0 },
            buttonCenter: { right: 0, left: 0 },
          };

          element.addEventListener(
            "pointerdown",
            () => {
              let start: number | undefined;
              const sample = (time: number) => {
                start ??= time;
                const current = positions();
                for (const part of ["icon", "label", "buttonCenter"] as const) {
                  const difference = current[part] - restPositions[part];
                  drift[part].right = Math.max(drift[part].right, difference);
                  drift[part].left = Math.max(drift[part].left, -difference);
                }
                if (time - start < 500) requestAnimationFrame(sample);
                else resolve(drift);
              };
              requestAnimationFrame(sample);
            },
            { once: true },
          );
        }),
      rest,
    );

    const bounds = await button.boundingBox();
    if (!bounds) throw new Error("Button has no bounding box.");
    const pointer = {
      pointerId: 1,
      pointerType: "touch",
      isPrimary: true,
      button: 0,
      clientX: bounds.x + bounds.width / 2,
      clientY: bounds.y + bounds.height / 2,
      bubbles: true,
      composed: true,
    };
    await button.dispatchEvent("pointerdown", pointer);
    const drift = await tracking;
    await button.dispatchEvent("pointerup", pointer);
    return drift;
  }

  async pressConnectedButton(name: string): Promise<number> {
    const measure = () =>
      this.page.evaluate(() =>
        [...document.querySelectorAll("m3e-button")].map((button) => button.getBoundingClientRect().width),
      );
    const rest = await measure();
    await this.button(name).hover();
    await this.page.mouse.down();
    await this.page.waitForTimeout(100);
    const held = await measure();
    await this.page.mouse.up();
    return Math.max(...held.map((width, index) => Math.abs(width - rest[index])));
  }

  async quickSuccessivePressDeviation(): Promise<number> {
    const rest = await this.page.evaluate(() =>
      [...document.querySelectorAll("m3e-button")].map((button) => button.getBoundingClientRect().width),
    );

    for (const name of ["Start turn-by-turn navigation", "Day", "Day", "Week"]) {
      await this.button(name).hover();
      await this.page.mouse.down();
      await this.page.waitForTimeout(50);
      await this.page.mouse.up();
      await this.page.waitForTimeout(50);
    }

    await this.page.waitForFunction(
      (restWidths) =>
        [...document.querySelectorAll("m3e-button")].every(
          (button, index) => Math.abs(button.getBoundingClientRect().width - restWidths[index]) < 0.5,
        ),
      rest,
    );
    return this.page.evaluate(
      (restWidths) =>
        Math.max(
          ...[...document.querySelectorAll("m3e-button")].map((button, index) =>
            Math.abs(button.getBoundingClientRect().width - restWidths[index]),
          ),
        ),
      rest,
    );
  }

  async measureInterruptedPress(state: string, duration: number, activation: string): Promise<InterruptedPress> {
    if (!["disabled", "disabled-interactive", "loading"].includes(state)) {
      throw new Error(`Unknown interruption state: ${state}`);
    }
    if (!["pointer", "keyboard", "held-pointer", "held-keyboard", "held-keyboard-long"].includes(activation)) {
      throw new Error(`Unknown activation: ${activation}`);
    }

    await this.page.waitForFunction(() =>
      [
        ...document.querySelectorAll<HTMLElement>("m3e-button-group > m3e-button, m3e-button-group > m3e-icon-button"),
      ].every((button) => button.style.getPropertyValue("--_button-width")),
    );
    const action = this.page.locator("#action");
    await action.evaluate(
      (button: InterruptedButton, { state, duration, activation }) => {
        const buttons = [
          ...document.querySelectorAll<HTMLElement>(
            "m3e-button-group > m3e-button, m3e-button-group > m3e-icon-button",
          ),
        ];
        const restWidths = buttons.map((item) => item.getBoundingClientRect().width);
        button.interruptedPress = new Promise((resolve) => {
          const interrupt = () => {
            button.setAttribute(state, "");
            setTimeout(() => button.removeAttribute(state), duration);
            let start: number | undefined;
            let maxLabelOverflow = 0;
            const sample = (time: number) => {
              start ??= time;
              for (const item of buttons) {
                const label = item.shadowRoot?.querySelector<HTMLElement>(".label");
                if (label) maxLabelOverflow = Math.max(maxLabelOverflow, label.scrollWidth - label.clientWidth);
              }
              if (time - start < 1800) {
                requestAnimationFrame(sample);
              } else {
                resolve({
                  maxLabelOverflow,
                  widthDeviation: Math.max(
                    ...buttons.map((item, index) => Math.abs(item.getBoundingClientRect().width - restWidths[index])),
                  ),
                  retainedPressState:
                    buttons.some((item) =>
                      item.matches(
                        ":state(--pressed), :state(--group-pressed), :state(--adjacent-pressed), :state(--no-resize)",
                      ),
                    ) || !!document.querySelector("m3e-button-group")?.shadowRoot?.querySelector(".base.pressed"),
                });
              }
            };
            requestAnimationFrame(sample);
          };
          if (activation.startsWith("held-")) {
            button.startInterruptedPress = interrupt;
          } else {
            button.addEventListener("click", interrupt, { once: true });
          }
        });
      },
      { state, duration, activation },
    );

    if (activation === "pointer") {
      await action.click();
    } else if (activation === "keyboard") {
      await action.focus();
      await this.page.keyboard.press("Space");
    } else {
      if (activation === "held-pointer") {
        await action.hover();
        await this.page.mouse.down();
      } else {
        await action.focus();
        await this.page.keyboard.down("Space");
      }
      await action.evaluate((button: InterruptedButton) => {
        if (!button.startInterruptedPress) throw new Error("Interrupted press was not armed.");
        button.startInterruptedPress();
      });
      await this.page.waitForTimeout(activation === "held-keyboard-long" ? 350 : 100);
      if (activation === "held-pointer") await this.page.mouse.up();
      else await this.page.keyboard.up("Space");
    }
    const result = await action.evaluate((button: InterruptedButton) => button.interruptedPress);
    if (!result) throw new Error("Interrupted press was not recorded.");
    return result;
  }

  async measureUnrelatedKeyRelease(): Promise<{ heldGrowth: number; widthDeviation: number }> {
    await this.page.waitForFunction(() =>
      [...document.querySelectorAll<HTMLElement>("m3e-button-group > m3e-button")].every((button) =>
        button.style.getPropertyValue("--_button-width"),
      ),
    );
    const buttons = this.page.locator("m3e-button-group > m3e-button");
    const rest = await buttons.evaluateAll((items) => items.map((item) => item.getBoundingClientRect().width));
    const save = this.button("Save");
    await save.focus();
    await this.page.keyboard.down("Space");
    await this.page.waitForTimeout(300);
    await this.page.keyboard.press("a");
    await this.page.waitForTimeout(400);
    const heldGrowth = (await save.boundingBox())!.width - rest[0];
    await this.page.keyboard.up("Space");
    await this.page.waitForTimeout(1200);
    const widthDeviation = await buttons.evaluateAll(
      (items, restWidths) =>
        Math.max(...items.map((item, index) => Math.abs(item.getBoundingClientRect().width - restWidths[index]))),
      rest,
    );
    return { heldGrowth, widthDeviation };
  }

  async pressWithReducedMotion(): Promise<{ pressedWidth: number; restWidth: number; animations: number }> {
    const button = this.button("Two");
    const restWidth = (await button.boundingBox())!.width;
    await button.hover();
    await this.page.mouse.down();
    const handle = await this.page.waitForFunction(
      ({ tag, name, width }) => {
        const element = [...document.querySelectorAll(tag)].find((x) => x.textContent?.trim() === name);
        return element && element.getBoundingClientRect().width > width ? element.getBoundingClientRect().width : false;
      },
      { tag: "m3e-button", name: "Two", width: restWidth },
    );
    const pressedWidth = await handle.jsonValue();
    if (typeof pressedWidth !== "number") throw new Error("Pressed button width did not increase.");
    const animations = await button.evaluate((element) => element.getAnimations().length);
    await this.page.mouse.up();
    return { pressedWidth, restWidth, animations };
  }
}
