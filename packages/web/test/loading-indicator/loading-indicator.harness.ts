import type { Page } from "@playwright/test";
import type { M3eLoadingIndicatorElement } from "@m3e/web/loading-indicator";

import { expect } from "../fixtures";

const tokens = [
  "--m3e-loading-indicator-active-indicator-size: 30px",
  "--m3e-loading-indicator-container-size: 60px",
  "--m3e-loading-indicator-active-indicator-color: rgb(0, 0, 255)",
  "--m3e-loading-indicator-contained-active-indicator-color: rgb(0, 128, 0)",
  "--m3e-loading-indicator-contained-container-color: rgb(255, 0, 0)",
].join("; ");

export class LoadingIndicatorHarness {
  html = "";

  constructor(
    readonly page: Page,
    private readonly renderFixture: (html: string) => Promise<void>,
  ) {}

  get indicator() {
    return this.page.locator("m3e-loading-indicator");
  }

  get progressbar() {
    return this.page.getByRole("progressbar");
  }

  prepare(attributes = "") {
    this.html = `<div id="host"><m3e-loading-indicator ${attributes} style="${tokens}"></m3e-loading-indicator></div>`;
  }

  preparePullTarget() {
    this.html = `<div id="pull-target" style="width: 200px; height: 300px; touch-action: none">
      <m3e-loading-indicator aria-label="Refreshing" variant="contained" style="${tokens}"></m3e-loading-indicator>
    </div>
    <m3e-pan-gesture for="pull-target" lock-axis="y"></m3e-pan-gesture>`;
  }

  trackPanGesture() {
    return this.page.evaluate(() => {
      const indicator = document.querySelector<M3eLoadingIndicatorElement>("m3e-loading-indicator")!;
      document.querySelector("m3e-pan-gesture")!.addEventListener("gesture", (e) => {
        const { phase, totalDeltaY } = (e as CustomEvent<{ phase: string; totalDeltaY: number }>).detail;
        if (phase === "start") indicator.pullProgress = 0;
        else if (phase === "update") indicator.pullProgress = Math.max(0, totalDeltaY / 120);
        else indicator.pullProgress = null;
      });
    });
  }

  async dragDown(distance: number) {
    const box = (await this.page.locator("#pull-target").boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + 20;
    await this.page.mouse.move(x, y);
    await this.page.mouse.down();
    await this.page.mouse.move(x, y + distance, { steps: 12 });
  }

  cancelPull() {
    return this.page.locator("#pull-target").dispatchEvent("pointercancel", { pointerId: 1, pointerType: "mouse" });
  }

  async render() {
    await this.renderFixture(this.html);
  }

  async setVisibility(visibility: string) {
    if (!["offscreen", "hidden ancestor", "visible"].includes(visibility)) {
      throw new Error(`Unknown visibility: ${visibility}`);
    }
    await this.indicator.evaluate((element, value) => {
      element.removeAttribute("hidden");
      element.style.transform = value === "offscreen" ? "translateY(200vh)" : "";
      element.parentElement!.hidden = value === "hidden ancestor";
    }, visibility);
  }

  async expectAnimationState(state: "running" | "paused") {
    await expect(this.indicator.locator(".active-indicator")).toHaveCSS(
      "animation-play-state",
      new RegExp(`^${state}(, ${state})*$`),
    );
    await expect(this.indicator.locator(".active-indicator-wrapper")).toHaveCSS("animation-play-state", state);
    if (state === "paused") {
      await this.indicator.evaluate((element) =>
        Promise.all(element.shadowRoot!.getAnimations().map((animation) => animation.ready)),
      );
      const times = () =>
        this.indicator.evaluate((element) =>
          element.shadowRoot!.getAnimations().map((animation) => animation.currentTime),
        );
      const before = await times();
      await this.page.waitForTimeout(100);
      expect(await times()).toEqual(before);
    }
  }

  animationCount() {
    return this.indicator.evaluate((element) => element.shadowRoot!.getAnimations().length);
  }

  async expectAnimating(animating: boolean) {
    if (animating) {
      await expect.poll(() => this.animationCount()).toBeGreaterThan(0);
    } else {
      await expect.poll(() => this.animationCount()).toBe(0);
    }
  }

  /**
   * Reads the CSS animation that animates `property` on the shadow element with class `target`: its duration, keyframe
   * offsets, keyframe transforms, and the timing function the component sets on that element.
   */
  async animation(property: string, target: string) {
    await this.expectAnimating(true);
    return this.indicator.evaluate(
      (element, [p, t]) => {
        const matches = element.shadowRoot!.getAnimations().filter((animation) => {
          const effect = animation.effect as KeyframeEffect;
          return (
            animation instanceof CSSAnimation &&
            (effect.target as Element).classList.contains(t) &&
            effect.getKeyframes().some((keyframe) => p in keyframe)
          );
        });
        if (matches.length !== 1) {
          throw new Error(`Expected one animation of ${p} on .${t}, found ${matches.length}`);
        }
        const effect = matches[0].effect as KeyframeEffect;
        const keyframes = effect.getKeyframes();
        return {
          duration: Number(effect.getTiming().duration),
          offsets: keyframes.map((keyframe) => keyframe.computedOffset),
          transforms: keyframes.map((keyframe) => String(keyframe.transform ?? "")),
          easing: getComputedStyle(effect.target as Element).animationTimingFunction,
        };
      },
      [property, target],
    );
  }

  /**
   * Parses the `linear()` timing function of the morph into stops of output value and input position (percent).
   * Returns an empty list for any other timing function.
   */
  morphEasingStops() {
    return this.indicator.locator(".active-indicator").evaluate((element) => {
      const match = /^linear\((.*)\)$/.exec(getComputedStyle(element).animationTimingFunction);
      if (!match) return [];
      const stops: { value: number; input: number | null }[] = [];
      for (const part of match[1].split(",")) {
        const [value, ...inputs] = part.trim().split(/\s+/);
        if (inputs.length === 0) stops.push({ value: Number(value), input: null });
        for (const input of inputs) stops.push({ value: Number(value), input: parseFloat(input) });
      }
      stops[0].input ??= 0;
      stops[stops.length - 1].input ??= 100;
      // A stop without a position sits evenly between its positioned neighbours.
      for (let i = 1; i < stops.length - 1; i++) {
        if (stops[i].input !== null) continue;
        let next = i + 1;
        while (stops[next].input === null) next++;
        const from = stops[i - 1].input!;
        stops[i].input = from + (stops[next].input! - from) / (next - i + 1);
      }
      return stops as { value: number; input: number }[];
    });
  }

  setAttribute(name: string, value: string) {
    return this.indicator.evaluate((element, [n, v]) => element.setAttribute(n, v), [name, value]);
  }

  async expectPaintedMorphSettled() {
    await this.indicator.evaluate((element) => {
      element.style.setProperty("--m3e-loading-indicator-active-indicator-size", "200px");
      for (const animation of element.shadowRoot!.getAnimations()) {
        animation.pause();
        animation.currentTime = animation instanceof CSSAnimation && animation.animationName === "morph" ? 1000 : 0;
      }
    });
    const target = await this.indicator.screenshot();
    await this.indicator.evaluate((element) => {
      const morph = element
        .shadowRoot!.getAnimations()
        .find((animation) => animation instanceof CSSAnimation && animation.animationName === "morph");
      if (!morph) throw new Error("Expected a morph animation");
      morph.currentTime = 650;
      morph.play();
    });
    await expect
      .poll(
        () =>
          this.indicator.evaluate((element) => {
            const morph = element
              .shadowRoot!.getAnimations()
              .find((animation) => animation instanceof CSSAnimation && animation.animationName === "morph");
            if (!morph || typeof morph.currentTime !== "number") throw new Error("Expected a running morph animation");
            return morph.currentTime;
          }),
        { intervals: [20] },
      )
      .toBeGreaterThan(1050);
    expect((await this.indicator.screenshot()).equals(target)).toBe(true);
  }

  async polygonBoundsAt(times: number[]) {
    await this.expectAnimating(true);
    return this.indicator.evaluate((element, samples) => {
      const animations = element.shadowRoot!.getAnimations();
      animations.forEach((animation) => animation.pause());
      const indicator = element.shadowRoot!.querySelector(".active-indicator")!;
      return samples.map((time) => {
        animations.forEach((animation) => (animation.currentTime = time));
        const style = getComputedStyle(indicator);
        const match = /^polygon\((.*)\)(?: padding-box)?$/.exec(style.clipPath);
        if (!match) throw new Error(`Expected a polygon using the border or padding box, got ${style.clipPath}`);
        const points = match[1].split(",").map((point) => point.trim().split(/\s+/).map(parseFloat));
        const width = parseFloat(style.width);
        const height = parseFloat(style.height);
        const xs = points.map(([x]) => (x / 100) * width);
        const ys = points.map(([, y]) => (y / 100) * height);
        return {
          width,
          height,
          minX: Math.min(...xs),
          maxX: Math.max(...xs),
          minY: Math.min(...ys),
          maxY: Math.max(...ys),
        };
      });
    }, times);
  }

  async paintsOutsideHost() {
    await this.indicator.evaluate(async (element: M3eLoadingIndicatorElement) => {
      element.style.setProperty("--m3e-loading-indicator-active-indicator-size", "200px");
      const parent = element.parentElement!;
      parent.style.cssText = "width: max-content; padding: 20px; background: white";
      element.shadowRoot!.getAnimations().forEach((animation) => {
        animation.pause();
        animation.currentTime = 7425;
      });
    });
    const parent = this.page.locator("#host");
    const hostBox = (await this.indicator.boundingBox())!;
    const parentBox = (await parent.boundingBox())!;
    const image = (await parent.screenshot()).toString("base64");
    return this.page.evaluate(
      async ({ image, right, top, bottom }) => {
        const img = new Image();
        img.src = `data:image/png;base64,${image}`;
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const context = canvas.getContext("2d")!;
        context.drawImage(img, 0, 0);
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
        for (let y = Math.floor(top); y < Math.ceil(bottom); y++) {
          for (let x = Math.ceil(right); x < canvas.width; x++) {
            const index = (y * canvas.width + x) * 4;
            if (pixels[index] < 50 && pixels[index + 1] < 50 && pixels[index + 2] > 200) return true;
          }
        }
        return false;
      },
      {
        image,
        right: hostBox.x + hostBox.width - parentBox.x,
        top: hostBox.y - parentBox.y,
        bottom: hostBox.y + hostBox.height - parentBox.y,
      },
    );
  }

  async addSynchronizationPeer(synchronized: boolean) {
    await expect
      .poll(() =>
        this.page
          .locator("#first")
          .evaluate((element) =>
            element.shadowRoot!.getAnimations().some((animation) => animation.playState === "running"),
          ),
      )
      .toBe(true);
    await this.page.waitForTimeout(300);
    await this.page.evaluate((sync) => {
      const peer = document.createElement("m3e-loading-indicator");
      peer.id = "second";
      peer.synchronized = sync;
      document.querySelector("#host")!.append(peer);
    }, synchronized);
  }

  async expectSynchronization(synchronized: boolean) {
    const distance = () =>
      this.page.evaluate(() => {
        const indicators = ["first", "second"].map((id) => document.getElementById(id));
        if (indicators.some((element) => !element?.shadowRoot)) return null;
        const animations = indicators.map((element) =>
          element!
            .shadowRoot!.getAnimations()
            .filter((animation): animation is CSSAnimation => animation instanceof CSSAnimation)
            .sort((a, b) => a.animationName.localeCompare(b.animationName)),
        );
        if (
          animations.some((group) => group.length !== 3 || group.some((animation) => animation.playState !== "running"))
        ) {
          return null;
        }
        const times = animations.map((group) => group.map((animation) => animation.currentTime));
        if (times.some((group) => group.some((time) => typeof time !== "number"))) return null;
        return Math.max(...times.flat().map((time) => Math.abs(Number(time) - Number(times[0][0]))));
      });
    if (synchronized) await expect.poll(distance).toBeLessThan(20);
    else await expect.poll(distance).toBeGreaterThan(200);
  }

  async setPeerSynchronized(synchronized: boolean) {
    await this.page.locator("#second").evaluate((element: M3eLoadingIndicatorElement, value) => {
      element.synchronized = value;
    }, synchronized);
    if (synchronized) await expect(this.page.locator("#second")).toHaveAttribute("synchronized", "");
    else await expect(this.page.locator("#second")).not.toHaveAttribute("synchronized");
  }

  async hideAndShowPeer(offscreen = false) {
    const peer = this.page.locator("#second");
    await peer.evaluate((element, outside) => {
      if (outside) element.style.transform = "translateY(200vh)";
      else element.setAttribute("hidden", "");
    }, offscreen);
    await expect(peer.locator(".active-indicator")).toHaveCSS("animation-play-state", /^paused/);
    await this.page.waitForTimeout(300);
    await peer.evaluate((element) => {
      element.removeAttribute("hidden");
      element.style.transform = "";
    });
  }

  async pullAndReleasePeer() {
    const peer = this.page.locator("#second");
    await peer.evaluate((element: M3eLoadingIndicatorElement) => (element.pullProgress = 0.5));
    await expect.poll(() => peer.evaluate((element) => element.shadowRoot!.getAnimations().length)).toBe(0);
    await peer.evaluate((element: M3eLoadingIndicatorElement) => (element.pullProgress = null));
  }

  async reconnectPeer() {
    await this.page.locator("#second").evaluate((element) => {
      const parent = element.parentElement!;
      element.remove();
      parent.append(element);
    });
  }

  setPullProgress(value: number | null) {
    return this.indicator.evaluate((element: M3eLoadingIndicatorElement, v) => (element.pullProgress = v), value);
  }

  reconnect() {
    return this.indicator.evaluate((element) => {
      const parent = element.parentElement!;
      element.remove();
      parent.append(element);
    });
  }

  /** The visual rotation of the indicator in degrees, normalized to [0, 360). */
  rotation() {
    return this.indicator.locator(".active-indicator-wrapper").evaluate((element) => {
      const matrix = new DOMMatrixReadOnly(getComputedStyle(element).transform);
      return Math.round(((Math.atan2(matrix.b, matrix.a) * 180) / Math.PI + 360) % 360);
    });
  }

  forcedActiveIndicatorUsesCanvasText() {
    return this.indicator.evaluate((element) => {
      const probe = document.createElement("span");
      probe.style.color = "CanvasText";
      document.body.append(probe);
      const expected = getComputedStyle(probe).color;
      probe.remove();
      const indicator = element.shadowRoot!.querySelector(".active-indicator")!;
      return getComputedStyle(indicator).backgroundColor === expected;
    });
  }
}
