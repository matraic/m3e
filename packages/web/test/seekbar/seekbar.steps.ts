import type { M3eLinearProgressIndicatorElement } from "@m3e/web/progress-indicator";
import type { M3eSeekbarElement } from "@m3e/web/seekbar";
import type { M3eThemeElement } from "@m3e/web/theme";
import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";

import { expect, test as componentTest } from "../fixtures";
import { setSurroundingDirection } from "../directionality";
import { SeekbarHarness } from "./seekbar.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ seekbar: SeekbarHarness }>({
  seekbar: async ({ page, render }, use) => use(new SeekbarHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("a seekbar with attributes {string}", ({ seekbar }, attributes: string) => {
  seekbar.attributes = attributes;
});
When("the seekbar renders", ({ seekbar }) => seekbar.render());
When("the seekbar's surrounding direction is {string}", async ({ seekbar }, direction: string) =>
  setSurroundingDirection(seekbar.seekbar, direction),
);
Then(
  "the seekbar exposes minimum {int}, maximum {int}, and value {int}",
  async ({ seekbar }, min: number, max: number, value: number) => {
    await expect(seekbar.page.getByRole("slider", { name: "Playback position" })).toHaveCount(1);
    await expect(seekbar.seekbar).toHaveAttribute("aria-valuemin", String(min));
    await expect(seekbar.seekbar).toHaveAttribute("aria-valuemax", String(max));
    await expect(seekbar.seekbar).toHaveAttribute("aria-valuenow", String(value));
  },
);
Then(
  "the seekbar tracks align with played position {int} and buffered position {int}",
  async ({ seekbar }, value: number, buffer: number) => {
    await expect
      .poll(() =>
        seekbar.seekbar.evaluate(
          (element, { value, buffer }) => {
            const track = element.shadowRoot!.querySelector(".track")!.getBoundingClientRect();
            const handle = element.shadowRoot!.querySelector(".handle")!.getBoundingClientRect();
            const active = element.shadowRoot!.querySelector(".active")!.getBoundingClientRect();
            const buffered = element.shadowRoot!.querySelector(".buffer")!.getBoundingClientRect();
            const remaining = element.shadowRoot!.querySelector(".remaining")!.getBoundingClientRect();
            return (
              Math.abs(handle.x + handle.width / 2 - track.x - (track.width * value) / 100) < 0.5 &&
              Math.abs(active.right + 4 - handle.left) < 0.5 &&
              Math.abs(buffered.left - handle.right - 4) < 0.5 &&
              Math.abs(buffered.right - track.x - (track.width * buffer) / 100) < 0.5 &&
              Math.abs(remaining.right - track.right) < 0.5
            );
          },
          { value, buffer },
        ),
      )
      .toBe(true);
  },
);

When("the seekbar uses the {string} color scheme", async ({ seekbar }, scheme: string) => {
  if (scheme === "fallback") return;
  await seekbar.seekbar.evaluate(async (element, scheme) => {
    const theme = document.createElement("m3e-theme");
    theme.setAttribute("scheme", scheme);
    theme.setAttribute("color", "#6750A4");
    element.before(theme);
    theme.append(element);
    await (theme as M3eThemeElement).updateComplete;
  }, scheme);
});
Then("the buffered track contrasts with the active and remaining tracks", async ({ seekbar }) => {
  const ratios = await seekbar.seekbar.evaluate((element) => {
    const root = element.shadowRoot!;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d")!;
    const luminance = (color: string) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      const channels = [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map((value) => {
        const channel = value / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
    };
    const buffer = luminance(getComputedStyle(root.querySelector(".buffer")!).backgroundColor);
    return [
      getComputedStyle(root.querySelector(".active")!).color,
      getComputedStyle(root.querySelector(".remaining")!).backgroundColor,
    ].map((color) => {
      const other = luminance(color);
      return (Math.max(buffer, other) + 0.05) / (Math.min(buffer, other) + 0.05);
    });
  });
  expect(ratios[0]).toBeGreaterThan(1.5);
  expect(ratios[1]).toBeGreaterThan(1.5);
});
Then("the remaining track matches the progress indicator track", async ({ seekbar }) => {
  const colors = await seekbar.seekbar.evaluate(async (element) => {
    const indicator = document.createElement("m3e-linear-progress-indicator") as M3eLinearProgressIndicatorElement;
    indicator.value = 28;
    element.after(indicator);
    await indicator.updateComplete;
    const remaining = getComputedStyle(element.shadowRoot!.querySelector(".remaining")!).backgroundColor;
    const track = getComputedStyle(indicator.shadowRoot!.querySelector(".secondary")!).backgroundColor;
    indicator.remove();
    return { remaining, track };
  });
  expect(colors.remaining).toBe(colors.track);
});
When("the application sets the buffered track color to {string}", ({ seekbar }, color: string) =>
  seekbar.seekbar.evaluate((element, value) => element.style.setProperty("--m3e-seekbar-buffer-color", value), color),
);
Then("the buffered track color is {string}", ({ seekbar }, color: string) =>
  expect(seekbar.seekbar.locator(".buffer")).toHaveCSS("background-color", color),
);

Then("the disabled seekbar colors match the slider with the {word} buffer", async ({ seekbar }, buffer: string) => {
  const colors = await seekbar.seekbar.evaluate(async (element, buffer) => {
    const slider = document.createElement("m3e-slider");
    slider.setAttribute("disabled", "");
    element.after(slider);
    await slider.updateComplete;

    const root = element.shadowRoot!;
    const sliderRoot = slider.shadowRoot!;
    const active = getComputedStyle(root.querySelector(".active")!).color;
    const handle = getComputedStyle(root.querySelector(".handle")!).backgroundColor;
    const remaining = getComputedStyle(root.querySelector(".remaining")!).backgroundColor;
    const buffered = getComputedStyle(root.querySelector(".buffer")!).backgroundColor;
    const sliderActive = getComputedStyle(sliderRoot.querySelector(".track-active")!).backgroundColor;
    const sliderInactive = getComputedStyle(sliderRoot.querySelector(".track-inactive.end")!).backgroundColor;
    const opacity = [
      getComputedStyle(root.querySelector(".segments")!).opacity,
      getComputedStyle(root.querySelector(".handle")!).opacity,
    ];
    slider.remove();

    const context = document.createElement("canvas").getContext("2d")!;
    const composite = (background: string, layers: [string, number][]) => {
      context.clearRect(0, 0, 1, 1);
      context.globalAlpha = 1;
      context.fillStyle = background;
      context.fillRect(0, 0, 1, 1);
      for (const [color, alpha] of layers) {
        context.globalAlpha = alpha;
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
      }
      return [...context.getImageData(0, 0, 1, 1).data];
    };

    return {
      opacity,
      comparisons: ["white", "black"].flatMap((background) => [
        [composite(background, [[active, 1]]), composite(background, [[sliderActive, 1]])],
        [composite(background, [[handle, 1]]), composite(background, [[sliderActive, 1]])],
        [composite(background, [[remaining, 1]]), composite(background, [[sliderInactive, 1]])],
        [
          composite(background, [
            [remaining, 1],
            [buffered, 1],
          ]),
          composite(background, [
            [sliderInactive, 1],
            buffer === "custom" ? ["rgb(12, 34, 56)", 0.38] : [sliderActive, 0.5],
          ]),
        ],
      ]),
    };
  }, buffer);
  expect(colors.opacity).toEqual(["1", "1"]);
  for (const [actual, expected] of colors.comparisons) {
    for (let i = 0; i < actual.length; i++) {
      expect(Math.abs(actual[i] - expected[i])).toBeLessThanOrEqual(2);
    }
  }
});

When("the seekbar is enabled", ({ seekbar }) =>
  seekbar.seekbar.evaluate((element: M3eSeekbarElement) => (element.disabled = false)),
);

When("the application customizes the seekbar's disabled colors and opacities", ({ seekbar }) =>
  seekbar.seekbar.evaluate((element) => {
    for (const [property, value] of Object.entries({
      "--m3e-seekbar-disabled-active-color": "rgb(200, 20, 30)",
      "--m3e-seekbar-disabled-active-opacity": "60%",
      "--m3e-seekbar-disabled-track-color": "rgb(20, 200, 30)",
      "--m3e-seekbar-disabled-track-opacity": "20%",
      "--m3e-seekbar-disabled-buffer-color": "rgb(20, 30, 200)",
      "--m3e-seekbar-disabled-buffer-opacity": "70%",
      "--m3e-seekbar-active-color": "rgb(40, 50, 60)",
      "--m3e-seekbar-track-color": "rgb(60, 70, 80)",
      "--m3e-seekbar-buffer-color": "rgb(12, 34, 56)",
    })) {
      element.style.setProperty(property, value);
    }
  }),
);
Then("the seekbar uses the custom disabled colors and opacities", async ({ seekbar }) => {
  const colors = await seekbar.seekbar.evaluate((element) => {
    const root = element.shadowRoot!;
    const probe = document.createElement("span");
    root.append(probe);
    const expected = (color: string, opacity: string) => {
      probe.style.color = `color-mix(in srgb, ${color} ${opacity}, transparent)`;
      return getComputedStyle(probe).color;
    };
    const result = {
      active: getComputedStyle(root.querySelector(".active")!).color,
      handle: getComputedStyle(root.querySelector(".handle")!).backgroundColor,
      track: getComputedStyle(root.querySelector(".remaining")!).backgroundColor,
      buffer: getComputedStyle(root.querySelector(".buffer")!).backgroundColor,
      expectedActive: expected("rgb(200, 20, 30)", "60%"),
      expectedTrack: expected("rgb(20, 200, 30)", "20%"),
      expectedBuffer: expected("rgb(20, 30, 200)", "70%"),
    };
    probe.remove();
    return result;
  });
  expect(colors.active).toBe(colors.expectedActive);
  expect(colors.handle).toBe(colors.expectedActive);
  expect(colors.track).toBe(colors.expectedTrack);
  expect(colors.buffer).toBe(colors.expectedBuffer);
});
Then("the seekbar uses its enabled colors", async ({ seekbar }) => {
  await expect(seekbar.seekbar.locator(".active")).toHaveCSS("color", "rgb(40, 50, 60)");
  await expect(seekbar.seekbar.locator(".handle")).toHaveCSS("background-color", "rgb(40, 50, 60)");
  await expect(seekbar.seekbar.locator(".remaining")).toHaveCSS("background-color", "rgb(60, 70, 80)");
  await expect(seekbar.seekbar.locator(".buffer")).toHaveCSS("background-color", "rgb(12, 34, 56)");
});

When("the application sets the disabled active color to {string}", ({ seekbar }, color: string) =>
  seekbar.seekbar.evaluate(
    (element, value) => element.style.setProperty("--m3e-seekbar-disabled-active-color", value),
    color,
  ),
);
Then("the disabled buffer is {string} at 19% opacity", async ({ seekbar }, color: string) => {
  const colors = await seekbar.seekbar.evaluate((element, color) => {
    const probe = document.createElement("span");
    element.shadowRoot!.append(probe);
    probe.style.color = `color-mix(in srgb, ${color} 19%, transparent)`;
    const expected = getComputedStyle(probe).color;
    const actual = getComputedStyle(element.shadowRoot!.querySelector(".buffer")!).backgroundColor;
    probe.remove();
    return { actual, expected };
  }, color);
  expect(colors.actual).toBe(colors.expected);
});

When("the application sets the seekbar width to {int} pixels", ({ seekbar }, width: number) =>
  seekbar.seekbar.evaluate((element, width) => (element.style.width = `${width}px`), width),
);
Then("the seekbar is {int} pixels wide", ({ seekbar }, width: number) =>
  expect.poll(() => seekbar.seekbar.evaluate((element) => element.getBoundingClientRect().width)).toBe(width),
);
When("the application sets the minimum seekbar width to {int} pixels", ({ seekbar }, width: number) =>
  seekbar.seekbar.evaluate(
    (element, width) => element.style.setProperty("--m3e-seekbar-min-width", `${width}px`),
    width,
  ),
);
When("the application clears the minimum seekbar width", ({ seekbar }) =>
  seekbar.seekbar.evaluate((element) => element.style.removeProperty("--m3e-seekbar-min-width")),
);

Then("the played track thickness is {int} pixels", ({ seekbar }, thickness: number) =>
  expect(seekbar.seekbar.locator(".active path")).toHaveAttribute("stroke-width", String(thickness)),
);
When("the application sets the track thickness to {int} pixels", ({ seekbar }, thickness: number) =>
  seekbar.seekbar.evaluate(
    (element, thickness) => element.style.setProperty("--m3e-seekbar-track-height", `${thickness}px`),
    thickness,
  ),
);
When("the application sets the handle gap to {int} pixels", ({ seekbar }, gap: number) =>
  seekbar.seekbar.evaluate((element, gap) => element.style.setProperty("--m3e-seekbar-handle-gap", `${gap}px`), gap),
);
Then("the played track ends {int} pixels before the handle", ({ seekbar }, gap: number) =>
  expect
    .poll(() =>
      seekbar.seekbar.evaluate((element) => {
        const active = element.shadowRoot!.querySelector(".active")!.getBoundingClientRect();
        const handle = element.shadowRoot!.querySelector(".handle")!.getBoundingClientRect();
        return handle.left - active.right;
      }),
    )
    .toBeCloseTo(gap, 1),
);

When("the user seeks to {float}", ({ seekbar }, value: number) => seekbar.seek(value));
Then("the seekbar value is {float}", async ({ seekbar }, value: number) =>
  expect.poll(() => seekbar.seekbar.evaluate((element: M3eSeekbarElement) => element.value)).toBeCloseTo(value, 5),
);
Then("the seekbar events are {string}", ({ seekbar }, events: string) =>
  expect(seekbar.seekbar).toHaveAttribute("data-events", events),
);

When("the user starts seeking to {float}", ({ seekbar }, value: number) => seekbar.startSeek(value));
When("the application updates the seekbar value to {int}", ({ seekbar }, value: number) =>
  seekbar.seekbar.evaluate((element: M3eSeekbarElement, value) => (element.value = value), value),
);
When("the user finishes seeking", ({ seekbar }) => seekbar.page.mouse.up());

When("seekbar value changes are prevented", ({ seekbar }) =>
  seekbar.seekbar.evaluate((element) => element.addEventListener("beforeinput", (e) => e.preventDefault())),
);

When("the user presses seekbar key {string}", async ({ seekbar }, key: string) => {
  await seekbar.seekbar.focus();
  await seekbar.seekbar.press(key);
});

Then("the seekbar accessible value is {string}", ({ seekbar }, value: string) =>
  expect(seekbar.seekbar).toHaveAttribute("aria-valuenow", value),
);

When("the user holds seekbar key {string}", async ({ seekbar }, key: string) => {
  await seekbar.seekbar.focus();
  await seekbar.page.keyboard.down(key);
});
When("the user releases seekbar key {string}", ({ seekbar }, key: string) => seekbar.page.keyboard.up(key));
Then("the seekbar is seeking", ({ seekbar }) =>
  expect.poll(() => seekbar.seekbar.evaluate((element: M3eSeekbarElement) => element.seeking)).toBe(true),
);
Then("the seekbar is not seeking", ({ seekbar }) =>
  expect.poll(() => seekbar.seekbar.evaluate((element: M3eSeekbarElement) => element.seeking)).toBe(false),
);

When("the seekbar loses focus", ({ seekbar }) => seekbar.seekbar.blur());

Given("the seekbar direction is right-to-left", ({ seekbar }) => {
  seekbar.direction = "rtl";
});

Then("the seekbar is disabled and not in the tab order", async ({ seekbar }) => {
  await expect(seekbar.seekbar).toHaveAttribute("aria-disabled", "true");
  await expect(seekbar.seekbar).not.toHaveAttribute("tabindex");
});

Then("the seekbar active track is wavy", ({ seekbar }) => expect.poll(() => seekbar.wave()).toContain("Q"));
Then("the seekbar wave does not move", async ({ seekbar }) => {
  const transform = await seekbar.waveTransform();
  await seekbar.page.waitForTimeout(100);
  expect(await seekbar.waveTransform()).toBe(transform);
});
When("the application pauses the seekbar", ({ seekbar }) =>
  seekbar.seekbar.evaluate((element: M3eSeekbarElement) => (element.playing = false)),
);
Then("the seekbar active track is flat", ({ seekbar }) => expect.poll(() => seekbar.wave()).toContain("H"));

Given("the seekbar allows motion", ({ seekbar }) => {
  seekbar.reducedMotion = "no-preference";
});
Then("the seekbar wave moves", async ({ seekbar }) => {
  await expect.poll(() => seekbar.wave()).toContain("Q");
  const transform = await seekbar.waveTransform();
  await expect.poll(() => seekbar.waveTransform()).not.toBe(transform);
});

When("the seekbar moves offscreen", async ({ seekbar }) => {
  await seekbar.seekbar.evaluate((element) => (element.style.transform = "translateY(200vh)"));
  await expect.poll(() => seekbar.seekbar.evaluate((element) => element.matches(":state(--offscreen)"))).toBe(true);
});
When("the seekbar returns onscreen", async ({ seekbar }) => {
  await seekbar.seekbar.evaluate((element) => (element.style.transform = ""));
  await expect.poll(() => seekbar.seekbar.evaluate((element) => element.matches(":state(--offscreen)"))).toBe(false);
});

When("the pointer seek is canceled", async ({ seekbar }) => {
  await seekbar.seekbar.evaluate((element: M3eSeekbarElement) =>
    element.dispatchEvent(new PointerEvent("pointercancel", { pointerId: 1 })),
  );
  await seekbar.page.mouse.up();
});

When("the user moves the seek to {float}", async ({ seekbar }, value: number) => {
  const point = await seekbar.point(value);
  await seekbar.page.mouse.move(point.x, point.y);
});

When("the seekbar is removed and reconnected", ({ seekbar }) =>
  seekbar.seekbar.evaluate(async (element: M3eSeekbarElement) => {
    const parent = element.parentElement!;
    element.remove();
    parent.append(element);
    await element.updateComplete;
  }),
);

Given("the seekbar animation clock is paused", async ({ page }) => {
  const start = new Date("2026-01-01T00:00:00Z");
  await page.clock.install({ time: start });
  await page.clock.pauseAt(start);
});
When("playback is interrupted by {word}", async ({ seekbar }, action: string) => {
  await seekbar.page.clock.runFor(32);
  seekbar.initialWaveDepth = await seekbar.waveDepth();
  seekbar.initialHeight = await seekbar.seekbar.evaluate((element) => element.getBoundingClientRect().height);
  if (action === "pausing") {
    await seekbar.seekbar.evaluate((element: M3eSeekbarElement) => (element.playing = false));
  } else if (action === "seeking") {
    await seekbar.startSeek(60);
  } else {
    throw new Error(`Unknown playback interruption: ${action}`);
  }
});
Then("the seekbar wave flattens promptly", async ({ seekbar }) => {
  expect(seekbar.initialWaveDepth).toBeGreaterThan(0);
  expect(await seekbar.waveDepth()).toBeCloseTo(seekbar.initialWaveDepth, 2);
  await seekbar.page.clock.runFor(48);
  const shrinking = await seekbar.waveDepth();
  expect(shrinking).toBeGreaterThan(0);
  expect(shrinking).toBeLessThan(seekbar.initialWaveDepth * 0.7);
  await seekbar.page.clock.runFor(160);
  expect(await seekbar.waveDepth()).toBeLessThan(0.002);
  expect(await seekbar.seekbar.evaluate((element) => element.getBoundingClientRect().height)).toBe(
    seekbar.initialHeight,
  );
});

Given("a seekbar bound to {word}", ({ seekbar }, kind: string) => {
  if (kind !== "audio" && kind !== "video") throw new Error(`Unknown media kind: ${kind}`);
  seekbar.bound(kind);
});
Then("the seekbar buffer value is {int}", ({ seekbar }, value: number) =>
  expect.poll(() => seekbar.seekbar.evaluate((element: M3eSeekbarElement) => element.bufferValue)).toBe(value),
);
Then("the seekbar accessible time is {string}", ({ seekbar }, value: string) =>
  expect(seekbar.seekbar).toHaveAttribute("aria-valuetext", value),
);
Then("the seekbar is attached to media {string}", ({ seekbar }, id: string) =>
  expect.poll(() => seekbar.seekbar.evaluate((element: M3eSeekbarElement) => element.control?.id)).toBe(id),
);
When("a new seekbar attaches media with unknown duration before its first update", ({ seekbar }) =>
  seekbar.seekbar.evaluate(async (previous) => {
    const media = document.querySelector<HTMLMediaElement>("#media");
    if (!media) throw new Error("Missing media");
    Object.defineProperty(media, "duration", { value: NaN });
    const element = document.createElement("m3e-seekbar");
    element.id = "seekbar";
    element.setAttribute("aria-label", "Playback position");
    previous.replaceWith(element);
    element.attach(media);
    await element.updateComplete;
  }),
);
When("the bound media duration becomes {int}", ({ page }, duration: number) =>
  page.locator("#media").evaluate((media, duration) => {
    Object.defineProperty(media, "duration", { value: duration });
    media.dispatchEvent(new Event("durationchange"));
  }, duration),
);
Then("the seekbar tab index is {string}", async ({ seekbar }, value: string) => {
  if (value) await expect(seekbar.seekbar).toHaveAttribute("tabindex", value);
  else await expect(seekbar.seekbar).not.toHaveAttribute("tabindex");
});
When("the bound media starts playing", async ({ page }) => {
  await page.locator("#media").evaluate((media) => {
    Object.defineProperties(media, {
      paused: { value: false },
      ended: { value: false },
      readyState: { value: 4 },
    });
    media.dispatchEvent(new Event("playing"));
  });
});
Then("the seekbar playing state is {word}", ({ seekbar }, value: string) =>
  expect.poll(() => seekbar.seekbar.evaluate((element: M3eSeekbarElement) => element.playing)).toBe(value === "true"),
);
When("the bound media waits for data", ({ page }) =>
  page.locator("#media").evaluate((media) => {
    Object.defineProperty(media, "readyState", { value: 2 });
    media.dispatchEvent(new Event("waiting"));
  }),
);
When("the bound media advances to {int}", ({ page }, value: number) =>
  page.locator("#media").evaluate((media: HTMLMediaElement, value) => {
    media.currentTime = value;
    media.dispatchEvent(new Event("timeupdate"));
  }, value),
);
When("the bound media ends", ({ page }) =>
  page.locator("#media").evaluate((media: HTMLMediaElement) => {
    Object.defineProperty(media, "ended", { value: true });
    media.currentTime = media.duration;
    media.dispatchEvent(new Event("ended"));
  }),
);
When("the bound media has buffered ranges from 0 to 30 and 40 to 80", ({ page }) =>
  page.locator("#media").evaluate((media) => {
    const ranges = [
      [0, 30],
      [40, 80],
    ];
    Object.defineProperty(media, "buffered", {
      value: {
        length: ranges.length,
        start: (index: number) => ranges[index][0],
        end: (index: number) => ranges[index][1],
      },
    });
    media.dispatchEvent(new Event("progress"));
  }),
);
Then("media {string} has playback position {int}", ({ page }, id: string, value: number) =>
  expect.poll(() => page.locator(`#${id}`).evaluate((media: HTMLMediaElement) => media.currentTime)).toBe(value),
);

When("the user repeats seekbar key {string}", ({ seekbar }, key: string) => seekbar.page.keyboard.down(key));

Given("a seekbar bound to {word} with attributes {string}", ({ seekbar }, kind: string, attributes: string) => {
  if (kind !== "audio" && kind !== "video") throw new Error(`Unknown media kind: ${kind}`);
  seekbar.bound(kind, attributes);
});
When("the bound media duration becomes unknown", ({ page }) =>
  page.locator("#media").evaluate((media) => {
    Object.defineProperty(media, "duration", { value: NaN });
    media.dispatchEvent(new Event("durationchange"));
  }),
);
When("the bound media duration becomes live", ({ page }) =>
  page.locator("#media").evaluate((media) => {
    Object.defineProperty(media, "duration", { value: Infinity });
    media.dispatchEvent(new Event("durationchange"));
  }),
);
Then("the seekbar author disabled state is {word}", ({ seekbar }, value: string) =>
  expect.poll(() => seekbar.seekbar.evaluate((element: M3eSeekbarElement) => element.disabled)).toBe(value === "true"),
);
When("the seekbar target becomes {string}", ({ seekbar }, id: string) =>
  seekbar.seekbar.evaluate((element: M3eSeekbarElement, id) => (element.htmlFor = id), id),
);
When("media {string} advances to {int}", ({ page }, id: string, value: number) =>
  page.locator(`#${id}`).evaluate((media: HTMLMediaElement, value) => {
    media.currentTime = value;
    media.dispatchEvent(new Event("timeupdate"));
  }, value),
);
When("the seekbar target is cleared", ({ seekbar }) =>
  seekbar.seekbar.evaluate((element: M3eSeekbarElement) => (element.htmlFor = null)),
);
Then("the seekbar has no generated accessible time", ({ seekbar }) =>
  expect(seekbar.seekbar).not.toHaveAttribute("aria-valuetext"),
);
When("the media-bound seekbar is removed", async ({ seekbar }) => {
  const element = await seekbar.page.$("m3e-seekbar");
  if (!element) throw new Error("Missing seekbar");
  seekbar.removedSeekbar = element;
  await element.evaluate((element) => element.remove());
});
Then("the removed seekbar value is {int}", async ({ seekbar }, value: number) => {
  const element = seekbar.removedSeekbar;
  if (!element) throw new Error("Missing removed seekbar");
  await expect.poll(() => element.evaluate((element) => element.value)).toBe(value);
});
When("the media-bound seekbar is reconnected", async ({ seekbar }) => {
  if (!seekbar.removedSeekbar) throw new Error("Missing removed seekbar");
  await seekbar.removedSeekbar.evaluate((element) => document.body.append(element));
});
When("the seekbar target is cleared during attachment", ({ seekbar }) =>
  seekbar.seekbar.evaluate(async (element: M3eSeekbarElement) => {
    await element.updateComplete;
    element.htmlFor = "second";
    await Promise.resolve();
    if (element.control !== null) throw new Error("Target resolution did not start before clearing");
    element.htmlFor = null;
    await element.updateComplete;
  }),
);
Then("the seekbar has no attached media", ({ seekbar }) =>
  expect.poll(() => seekbar.seekbar.evaluate((element: M3eSeekbarElement) => element.control)).toBeNull(),
);
When("the bound media encounters a network error", ({ page }) =>
  page.locator("#media").evaluate((media) => {
    Object.defineProperty(media, "error", { value: { code: 2, message: "Network error" } });
    media.dispatchEvent(new Event("error"));
  }),
);
When("the bound media recovers from its error", ({ page }) =>
  page.locator("#media").evaluate((media) => {
    Object.defineProperty(media, "error", { value: null });
    media.dispatchEvent(new Event("loadedmetadata"));
  }),
);

Then("the seekbar handle is {int} pixels wide", ({ seekbar }, width: number) =>
  expect(seekbar.seekbar.locator(".handle")).toHaveCSS("width", `${width}px`),
);
Then("the seekbar tracks maintain a {int} pixel gap around the handle", ({ seekbar }, gap: number) =>
  expect
    .poll(() =>
      seekbar.seekbar.evaluate(
        (element, { gap, direction }) => {
          const handle = element.shadowRoot!.querySelector(".handle")!.getBoundingClientRect();
          const active = element.shadowRoot!.querySelector(".active")!.getBoundingClientRect();
          const buffered = element.shadowRoot!.querySelector(".buffer")!.getBoundingClientRect();
          const remaining = element.shadowRoot!.querySelector(".remaining")!.getBoundingClientRect();
          const before = direction === "rtl" ? active.left - handle.right : handle.left - active.right;
          const after = direction === "rtl" ? handle.left - buffered.right : buffered.left - handle.right;
          const remainingAfter = direction === "rtl" ? handle.left - remaining.right : remaining.left - handle.right;
          return Math.max(Math.abs(before - gap), Math.abs(after - gap), Math.abs(remainingAfter - gap));
        },
        { gap, direction: seekbar.direction },
      ),
    )
    .toBeLessThan(0.1),
);
When("the user moves the pointer away from the seekbar", ({ page }) => page.mouse.move(0, 0));
When("the application customizes the seekbar handle widths", ({ seekbar }) =>
  seekbar.seekbar.evaluate((element) => {
    element.style.setProperty("--m3e-seekbar-handle-width", "8px");
    element.style.setProperty("--m3e-seekbar-handle-pressed-width", "3px");
  }),
);

When("the user tabs to the seekbar", ({ page }) => page.keyboard.press("Tab"));
When("the application disables the seekbar", ({ seekbar }) =>
  seekbar.seekbar.evaluate((element: M3eSeekbarElement) => (element.disabled = true)),
);

Then("the seekbar shows its focus indicator", ({ seekbar }) =>
  expect(seekbar.seekbar.locator("m3e-focus-ring .outline")).toHaveCSS("outline-style", "solid"),
);
Then("the seekbar retains pointer focus", ({ seekbar }) => expect(seekbar.seekbar).toBeFocused());
Then("the seekbar hides its focus indicator", ({ seekbar }) =>
  expect
    .poll(() =>
      seekbar.seekbar.locator("m3e-focus-ring").evaluate((ring) => {
        const outline = ring.shadowRoot!.querySelector(".outline")!;
        return getComputedStyle(ring).display === "none" || getComputedStyle(outline).outlineStyle === "none";
      }),
    )
    .toBe(true),
);

Then("the seekbar focus indicator is {int} pixels wide", ({ seekbar }, width: number) =>
  expect(seekbar.seekbar.locator("m3e-focus-ring")).toHaveCSS("width", `${width}px`),
);
When("the application sets the pressed handle width to {int} pixels", ({ seekbar }, width: number) =>
  seekbar.seekbar.evaluate(
    (element, width) => element.style.setProperty("--m3e-seekbar-handle-pressed-width", `${width}px`),
    width,
  ),
);
When("the application customizes the seekbar focus ring", ({ seekbar }) =>
  seekbar.seekbar.evaluate((element) => {
    element.style.setProperty("--m3e-focus-ring-color", "rgb(12, 34, 56)");
    element.style.setProperty("--m3e-focus-ring-thickness", "5px");
    element.style.setProperty("--m3e-focus-ring-outward-offset", "7px");
  }),
);
Then("the seekbar focus ring uses the custom tokens", async ({ seekbar }) => {
  const outline = seekbar.seekbar.locator("m3e-focus-ring .outline");
  await expect(outline).toHaveCSS("outline-color", "rgb(12, 34, 56)");
  await expect(outline).toHaveCSS("outline-width", "5px");
  await expect(outline).toHaveCSS("outline-offset", "7px");
});
When("the application hides strong focus indicators", ({ seekbar }) =>
  seekbar.seekbar.evaluate((element) => element.style.setProperty("--m3e-focus-ring-visibility", "hidden")),
);
Then("the seekbar focus ring is not visible", ({ seekbar }) =>
  expect(seekbar.seekbar.locator("m3e-focus-ring .outline")).toHaveCSS("visibility", "hidden"),
);

Given("forced colors are active", ({ page }) => page.emulateMedia({ forcedColors: "active" }));
Then("the seekbar focus ring uses the system highlight color", async ({ seekbar }) => {
  const highlight = await seekbar.page.evaluate(() => {
    const probe = document.createElement("div");
    probe.style.color = "Highlight";
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  });
  await expect(seekbar.seekbar.locator("m3e-focus-ring .outline")).toHaveCSS("outline-color", highlight);
});

Given("a linear progress indicator with variant {string}", ({ seekbar }, variant: string) => {
  seekbar.mediaMarkup = `<m3e-linear-progress-indicator id="progress" variant="${variant}"
    mode="buffer" value="28" buffer-value="70"></m3e-linear-progress-indicator>`;
});
Then("the seekbar played track and handle match the progress indicator", async ({ seekbar, page }) => {
  const progress = page.locator("#progress");
  const variant = await progress.getAttribute("variant");
  const active = variant === "wavy" ? progress.locator(".wave-path") : progress.locator(".primary");
  const property = variant === "wavy" ? "stroke" : "background-color";
  await expect(active).toBeAttached();
  const color = await active.evaluate(
    (element, property) => getComputedStyle(element).getPropertyValue(property),
    property,
  );
  await expect(seekbar.seekbar.locator(".active path")).toHaveCSS("stroke", color);
  await expect(seekbar.seekbar.locator(".handle")).toHaveCSS("background-color", color);
});
Then("the seekbar buffer and remaining tracks match the progress indicator", async ({ seekbar, page }) => {
  const progress = page.locator("#progress");
  const buffered = progress.locator(".secondary");
  const remaining = progress.locator(".buffer");
  const color = await buffered.evaluate((element) => getComputedStyle(element).backgroundColor);
  const mask = await remaining.evaluate((element) => getComputedStyle(element).maskImage);
  const maskSize = await remaining.evaluate((element) => getComputedStyle(element).maskSize);
  await expect(seekbar.seekbar.locator(".buffer")).toHaveCSS("background-color", color);
  await expect(seekbar.seekbar.locator(".buffer")).toHaveCSS("mask-image", "none");
  await expect(seekbar.seekbar.locator(".remaining")).toHaveCSS("background-color", color);
  await expect(seekbar.seekbar.locator(".remaining")).toHaveCSS("mask-image", mask);
  await expect(seekbar.seekbar.locator(".remaining")).toHaveCSS("mask-size", maskSize);
});
Then("the disabled seekbar tracks use system colors", async ({ seekbar }) => {
  const colors = await seekbar.seekbar.evaluate((element) => {
    const root = element.shadowRoot!;
    const probe = document.createElement("span");
    root.append(probe);
    probe.style.color = "GrayText";
    const gray = getComputedStyle(probe).color;
    probe.remove();
    return gray;
  });
  await expect(seekbar.seekbar.locator(".active path")).toHaveCSS("stroke", colors);
  await expect(seekbar.seekbar.locator(".handle")).toHaveCSS("background-color", colors);
  await expect(seekbar.seekbar.locator(".buffer")).toHaveCSS("background-color", colors);
  await expect(seekbar.seekbar.locator(".remaining")).toHaveCSS("background-color", colors);
});

When("the page is scrollable", ({ page }) =>
  page.evaluate(() => {
    document.body.style.minHeight = "3000px";
    window.scrollTo(0, 500);
    document.addEventListener("keydown", (e) => {
      document.body.dataset.keyDefaultPrevented = String(e.defaultPrevented);
    });
  }),
);
When("the user presses seekbar activation key {string}", ({ page }, key: string) => page.keyboard.press(key));
Then("the activation key default action is prevented", ({ page }) =>
  expect(page.locator("body")).toHaveAttribute("data-key-default-prevented", "true"),
);
Then("the page has not scrolled", async ({ page }) => {
  await page.waitForTimeout(150);
  expect(await page.evaluate(() => window.scrollY)).toBe(500);
});

When("the seekbar handle transition is slowed", ({ seekbar }) =>
  seekbar.seekbar.locator(".handle").evaluate((handle: HTMLElement) => (handle.style.transitionDuration = "2s")),
);
When("the seekbar handle transition is paused halfway", async ({ seekbar }) => {
  const handle = seekbar.seekbar.locator(".handle");
  await expect.poll(() => handle.evaluate((element) => element.getAnimations().length)).toBeGreaterThan(0);
  await handle.evaluate((element) => {
    const transition = element.getAnimations().find((animation) => animation instanceof CSSTransition);
    if (!transition) throw new Error("Missing handle width transition");
    transition.pause();
    transition.currentTime = 1000;
  });
});
Then("the seekbar handle is transitioning between {int} and {int} pixels", async ({ seekbar }, min, max) => {
  const width = await seekbar.seekbar.locator(".handle").evaluate((element) => element.getBoundingClientRect().width);
  expect(width).toBeGreaterThan(min);
  expect(width).toBeLessThan(max);
});

When("the user hovers the seekbar handle", ({ seekbar }) => seekbar.seekbar.locator(".thumb").hover());
Then("the seekbar hides its value label", ({ seekbar }) => expect(seekbar.label).toBeHidden());
When("the application enables seekbar labels", ({ seekbar }) =>
  seekbar.seekbar.evaluate((element: M3eSeekbarElement) => (element.labelled = true)),
);
Then("the seekbar shows its value label", ({ seekbar }) => expect(seekbar.label).toBeVisible());
When("the seekbar label appearance is recorded", async ({ seekbar }) => {
  seekbar.labelAppearance = await seekbar.valueLabelAppearance();
});
Then("the seekbar label retains its enabled appearance", async ({ seekbar }) => {
  expect(seekbar.labelAppearance).toBeDefined();
  expect(await seekbar.valueLabelAppearance()).toEqual(seekbar.labelAppearance);
});
Then("the seekbar value label is {string}", ({ seekbar }, text: string) => expect(seekbar.label).toHaveText(text));
When("the user hovers the seekbar track at {int}", async ({ seekbar }, value: number) => {
  const point = await seekbar.point(value);
  await seekbar.page.mouse.move(point.x, point.y);
});
Then("the seekbar label is centered above the handle", async ({ seekbar }) => {
  const label = await seekbar.label.boundingBox();
  const handle = await seekbar.seekbar.locator(".handle").boundingBox();
  if (!label || !handle) throw new Error("Missing label or handle bounds");
  expect(label.x + label.width / 2).toBeCloseTo(handle.x + handle.width / 2, 1);
  expect(handle.y - label.y - label.height).toBeCloseTo(4, 1);
});
When("the application disables seekbar labels", ({ seekbar }) =>
  seekbar.seekbar.evaluate((element: M3eSeekbarElement) => (element.labelled = false)),
);
Then("the disabled seekbar uses forced colors without dimming", async ({ seekbar }) => {
  const appearance = await seekbar.valueLabelAppearance();
  expect(appearance.opacity).toBe(1);
  expect(appearance.color).not.toBe(appearance.background);
  await expect(seekbar.seekbar.locator(".segments")).toHaveCSS("opacity", "1");
  await expect(seekbar.seekbar.locator(".handle")).toHaveCSS("opacity", "1");
});

Then("the seekbar value label fits its text", async ({ seekbar }) => {
  await expect(seekbar.label).toBeVisible();
  expect(await seekbar.label.evaluate((label) => label.scrollWidth <= label.clientWidth)).toBe(true);
});
When("the application formats seekbar labels as percentages", ({ seekbar }) =>
  seekbar.seekbar.evaluate((element: M3eSeekbarElement) => (element.displayWith = (value) => `${value}%`)),
);
When("the application clears the seekbar label formatter", ({ seekbar }) =>
  seekbar.seekbar.evaluate((element: M3eSeekbarElement) => (element.displayWith = null)),
);
