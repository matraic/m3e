import type { M3eSeekbarElement } from "@m3e/web/seekbar";
import type { ElementHandle, Page } from "@playwright/test";

export class SeekbarHarness {
  attributes = "";
  direction: "ltr" | "rtl" = "ltr";
  reducedMotion: "reduce" | "no-preference" = "reduce";
  initialWaveDepth = 0;
  initialHeight = 0;
  labelAppearance?: { color: string; background: string; opacity: number };
  mediaMarkup = "";
  mediaSetup?: string;
  removedSeekbar?: ElementHandle<M3eSeekbarElement>;

  constructor(
    readonly page: Page,
    private readonly renderFixture: (html: string, direction?: "ltr" | "rtl", setupScript?: string) => Promise<void>,
  ) {}

  get seekbar() {
    return this.page.locator("#seekbar");
  }

  get label() {
    return this.seekbar.locator(".label");
  }

  async valueLabelAppearance() {
    return this.label.evaluate((label) => {
      const style = getComputedStyle(label);
      let opacity = 1;
      let current: Element | null = label;
      while (current) {
        opacity *= Number(getComputedStyle(current).opacity);
        const root = current.getRootNode();
        current = current.parentElement ?? (root instanceof ShadowRoot ? root.host : null);
      }
      return { color: style.color, background: style.backgroundColor, opacity };
    });
  }

  async render() {
    await this.page.emulateMedia({ reducedMotion: this.reducedMotion });
    await this.renderFixture(
      `${this.mediaMarkup}<m3e-seekbar id="seekbar" ${this.attributes} aria-label="Playback position"
        style="width: 404px"></m3e-seekbar>`,
      this.direction,
      this.mediaSetup,
    );
    await this.seekbar.evaluate((element) => {
      element.setAttribute("data-events", "");
      for (const type of ["beforeinput", "input", "change"]) {
        element.addEventListener(type, () => {
          const previous = element.getAttribute("data-events");
          element.setAttribute("data-events", previous ? `${previous},${type}` : type);
        });
      }
    });
  }

  async point(value: number) {
    const bounds = await this.seekbar.locator(".track").boundingBox();
    if (!bounds) throw new Error("Missing seekbar bounds");
    const { min, max } = await this.seekbar.evaluate((element: M3eSeekbarElement) => ({
      min: element.min,
      max: element.max,
    }));
    const fraction = max > min ? (value - min) / (max - min) : 0.8;
    return {
      x: bounds.x + bounds.width * (this.direction === "rtl" ? 1 - fraction : fraction),
      y: bounds.y + bounds.height / 2,
    };
  }

  async startSeek(value: number) {
    const point = await this.point(value);
    await this.page.mouse.move(point.x, point.y);
    await this.page.mouse.down();
  }

  async seek(value: number) {
    await this.startSeek(value);
    await this.page.mouse.up();
  }

  async wave() {
    return this.seekbar.locator(".active path").getAttribute("d");
  }

  async waveTransform() {
    return this.seekbar.locator(".active path").getAttribute("transform");
  }

  async waveDepth() {
    return this.seekbar.locator(".active path").evaluate((path: SVGPathElement) => path.getBBox().height);
  }

  bound(kind: "audio" | "video", attributes = "") {
    this.attributes = `for="media" ${attributes}`;
    this.mediaMarkup = `<${kind} id="media"></${kind}><${kind} id="second"></${kind}><div id="wrong"></div>`;
    this.mediaSetup = `
      for (const [id, duration, currentTime, bufferedEnd] of [["media", 100, 20, 70], ["second", 200, 40, 150]]) {
        Object.defineProperties(document.getElementById(id), {
          duration: { value: duration, writable: true, configurable: true },
          currentTime: { value: currentTime, writable: true, configurable: true },
          paused: { value: true, writable: true, configurable: true },
          ended: { value: false, writable: true, configurable: true },
          seeking: { value: false, writable: true, configurable: true },
          readyState: { value: 4, writable: true, configurable: true },
          error: { value: null, writable: true, configurable: true },
          buffered: { value: { length: 1, start: () => 0, end: () => bufferedEnd }, configurable: true },
        });
      }
    `;
  }
}
