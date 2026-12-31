import type { M3eSliderElement, M3eSliderThumbElement, SliderSize } from "@m3e/web/slider";
import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";

import { expect, test as componentTest } from "../fixtures";
import { SliderHarness } from "./slider.harness";

export const test = mergeTests(componentTest, bddTest).extend<{
  slider: SliderHarness;
}>({
  slider: async ({ page, render }, use) => use(new SliderHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("a single slider", ({ slider }) => slider.single());
When("the slider renders", async ({ slider }) => slider.render());
Then(
  "slider thumb {string} exposes minimum {int}, maximum {int}, and value {int}",
  async ({ slider }, name: string, min: number, max: number, value: number) => {
    await expect(slider.thumb(name)).toHaveAttribute("aria-valuemin", String(min));
    await expect(slider.thumb(name)).toHaveAttribute("aria-valuemax", String(max));
    await expect(slider.thumb(name)).toHaveAttribute("aria-valuenow", String(value));
  },
);
Then("slider thumb {string} exposes orientation {string}", async ({ slider }, name: string, orientation: string) =>
  expect(slider.thumb(name)).toHaveAttribute("aria-orientation", orientation),
);

Given("a single slider with attributes {string} and value {int}", ({ slider }, attributes: string, value: number) =>
  slider.single(attributes, value),
);

Given("a range slider", ({ slider }) => slider.range());

Given(
  "a centered slider with orientation {string} and direction {string}",
  ({ slider }, orientation: string, direction: "ltr" | "rtl") => {
    slider.direction = direction;
    slider.html = `<m3e-slider id="slider" centered min="-100" max="100" orientation="${orientation}"
      style="--m3e-slider-min-width: 300px">
      <m3e-slider-thumb value="-50" aria-label="Volume"></m3e-slider-thumb>
    </m3e-slider>`;
  },
);

Then(
  "the active slider track spans {int} to {int} pixels from the minimum end",
  async ({ slider }, start: number, end: number) => {
    await expect
      .poll(async () => {
        const extent = await slider.trackExtent(".track-active");
        return extent !== null && Math.abs(extent[0] - start) <= 1 && Math.abs(extent[1] - end) <= 1;
      })
      .toBe(true);
  },
);

Then("the active slider track is not visible", async ({ slider }) =>
  expect.poll(() => slider.trackExtent(".track-active")).toBeNull(),
);

Then(
  "the inactive slider track at the {word} spans {int} to {int} pixels from the minimum end",
  async ({ slider }, side: string, start: number, end: number) =>
    expect.poll(() => slider.trackExtent(`.track-inactive.${side}`)).toEqual([start, end]),
);

When("the application disables centered mode", async ({ slider }) =>
  slider.slider.evaluate((element: M3eSliderElement) => (element.centered = false)),
);

When("the application centers the slider with a linear animation starting at 25", async ({ slider }) => {
  await slider.slider.evaluate((element: M3eSliderElement) => {
    element.centered = true;
    element.thumb!.value = 25;
    element.style.setProperty("--md-sys-motion-spring-fast-effects", "10s linear");
  });
});

When("the slider animation is paused halfway", async ({ slider }) => {
  await slider.slider.evaluate(async (element: M3eSliderElement) => {
    const animations = [...element.shadowRoot!.getAnimations(), ...element.thumb!.getAnimations()];
    await Promise.all(animations.map((animation) => animation.ready));
    for (const animation of animations) {
      animation.pause();
      animation.currentTime = Number(animation.effect!.getTiming().duration) / 2;
    }
  });
});

Then("the slider has {int} tick marks", async ({ slider }, count: number) =>
  expect(slider.slider.locator(".tick")).toHaveCount(count),
);

Then("only slider tick {int} uses the active color", async ({ slider }, position: number) => {
  await expect(slider.slider.locator(".tick").nth(position - 1)).toHaveClass("tick active");
  await expect(slider.slider.locator(".tick.active")).toHaveCount(1);
});

When("the application sets the slider minimum size to {int} pixels", async ({ slider }, size: number) => {
  await slider.slider.evaluate(
    (element: HTMLElement, size) => element.style.setProperty("--m3e-slider-min-width", `${size}px`),
    size,
  );
  await expect
    .poll(async () => {
      const box = await slider.slider.locator(".track").boundingBox();
      return (await slider.slider.getAttribute("orientation")) === "vertical" ? box?.height : box?.width;
    })
    .toBe(size);
});
Then("dragging on each side keeps the centered track midpoint stable", async ({ slider, page }) => {
  const box = await slider.slider.locator(".track").boundingBox();
  if (!box) throw new Error("Missing slider track bounds");
  const clip = {
    x: Math.floor(box.x + box.width / 2 - 6),
    y: Math.floor(box.y + box.height / 2 - 6),
    width: 12,
    height: 12,
  };
  const snapshots: Buffer[] = [];
  for (const [start, end, increment] of [
    [-80, -40, 2],
    [80, 40, -2],
  ]) {
    await slider.setValue("Volume", start);
    await expect(slider.thumb()).toHaveAttribute("aria-valuenow", String(start));
    await slider.startDrag("Volume");
    const midpoint = await page.screenshot({ clip });
    snapshots.push(midpoint);
    for (let value = start + increment; value !== end + increment; value += increment) {
      const point = await slider.point(value);
      await page.mouse.move(point.x, point.y);
      await expect(slider.thumb()).toHaveAttribute("aria-valuenow", String(value));
      expect(await page.screenshot({ clip }), `midpoint at value ${value}`).toEqual(midpoint);
    }
    await page.mouse.up();
  }
  expect(snapshots[0]).not.toEqual(snapshots[1]);
});

Given(
  "a customized {word} slider with orientation {string} and direction {string}",
  ({ slider }, kind: string, orientation: string, direction: "ltr" | "rtl") => {
    slider.single(`${kind === "centered" ? "centered" : ""} orientation="${orientation}"`, 25);
    slider.direction = direction;
  },
);
When("the application customizes slider thumb {string} dimensions", async ({ slider }, name: string) =>
  slider.thumb(name).evaluate((thumb: HTMLElement) => {
    thumb.style.setProperty("--m3e-slider-thumb-width", "12px");
    thumb.style.setProperty("--m3e-slider-thumb-pressed-width", "2px");
    thumb.style.setProperty("--m3e-slider-thumb-padding", "8px");
  }),
);
Then(
  "slider thumb {string} has a {int} pixel handle and {int} pixel track gaps",
  async ({ slider }, name: string, size: number, gap: number) => {
    await expect
      .poll(async () => {
        const geometry = await slider.thumb(name).evaluate((thumb: M3eSliderThumbElement) => {
          const slider = thumb.closest("m3e-slider")!;
          const handle = thumb.shadowRoot!.querySelector(".handle")!.getBoundingClientRect();
          const track = slider.shadowRoot!.querySelector(".track")!.getBoundingClientRect();
          const vertical = slider.orientation === "vertical";
          const reverse = vertical || getComputedStyle(slider).direction === "rtl";
          const start = vertical
            ? track.bottom - handle.bottom
            : reverse
              ? track.right - handle.right
              : handle.left - track.left;
          const end = vertical
            ? track.bottom - handle.top
            : reverse
              ? track.right - handle.left
              : handle.right - track.left;
          const beforeMidpoint =
            !slider.isRange && slider.centered && (thumb.value ?? slider.min) < (slider.min + slider.max) / 2;
          const before = slider.isRange || beforeMidpoint ? ".track-inactive.start" : ".track-active";
          return {
            start,
            end,
            size: vertical ? handle.height : handle.width,
            before: slider.upperThumb === thumb ? ".track-active" : before,
            after:
              (slider.isRange && slider.lowerThumb === thumb) || beforeMidpoint
                ? ".track-active"
                : ".track-inactive.end",
          };
        });
        const before = await slider.trackExtent(geometry.before);
        const after = await slider.trackExtent(geometry.after);
        return [
          Math.round(geometry.size),
          before && Math.abs(geometry.start - before[1] - gap) <= 1.1,
          after && Math.abs(after[0] - geometry.end - gap) <= 1.1,
        ];
      })
      .toEqual([size, true, true]);
  },
);
When("the user moves the slider drag to value {int}", async ({ slider, page }, value: number) => {
  const point = await slider.point(value);
  await page.mouse.move(point.x, point.y);
  await expect(slider.thumb()).toHaveAttribute("aria-valuenow", String(value));
});
Then("the slider has no track beyond the thumb at the {word}", async ({ slider }, end: string) => {
  const centered = await slider.slider.evaluate((element: M3eSliderElement) => element.centered);
  const selector = end === "minimum" ? (centered ? ".track-inactive.start" : ".track-active") : ".track-inactive.end";
  await expect
    .poll(async () => {
      const extent = await slider.trackExtent(selector);
      return extent ? extent[1] - extent[0] : 0;
    })
    .toBeCloseTo(0, 1);
});
When("the user releases the slider drag", async ({ page }) => page.mouse.up());

When(
  "the application sets slider thumb {string} width to {int} pixels",
  async ({ slider }, name: string, width: number) =>
    slider
      .thumb(name)
      .evaluate(
        (thumb: HTMLElement, width) => thumb.style.setProperty("--m3e-slider-thumb-width", `${width}px`),
        width,
      ),
);
When("the application sets the slider track length to {int} pixels", async ({ slider }, length: number) => {
  await slider.slider.evaluate((element: M3eSliderElement, length) => {
    element.style.setProperty("--m3e-slider-min-width", `${length}px`);
    element.style.setProperty(element.orientation === "vertical" ? "height" : "width", `${length}px`);
  }, length);
  await expect
    .poll(async () => {
      const box = await slider.slider.locator(".track").boundingBox();
      return (await slider.slider.getAttribute("orientation")) === "vertical" ? box?.height : box?.width;
    })
    .toBe(length);
});
Then("pressing and dragging the minimum thumb keeps the maximum track gap stable", async ({ slider, page }) => {
  const track = await slider.slider.locator(".track").boundingBox();
  const upper = await slider.thumb("Maximum").locator(".handle").boundingBox();
  if (!track || !upper) throw new Error("Missing range slider bounds");
  const vertical = (await slider.slider.getAttribute("orientation")) === "vertical";
  const clip = vertical
    ? {
        x: Math.floor(track.x + 2),
        y: Math.floor(upper.y + upper.height / 2 - 15),
        width: 12,
        height: 30,
      }
    : {
        x: Math.floor(upper.x + upper.width / 2 - 15),
        y: Math.floor(track.y + 2),
        width: 30,
        height: 12,
      };
  const original = await page.screenshot({ clip });
  await slider.startDrag("Minimum");
  await expect(slider.thumb("Minimum").locator(".handle")).toHaveCSS(vertical ? "height" : "width", "2px");
  expect(await page.screenshot({ clip }), "pressing the minimum thumb").toEqual(original);
  for (const value of [20, 15, 10, 5]) {
    const point = await slider.point(value, "Minimum");
    await page.mouse.move(point.x, point.y);
    await expect(slider.thumb("Minimum")).toHaveAttribute("aria-valuenow", String(value));
    expect(await page.screenshot({ clip }), `dragging to ${value}`).toEqual(original);
  }
  await page.mouse.up();
});
When("the application slows the slider handle transition", async ({ slider }) =>
  slider
    .thumb()
    .locator(".handle")
    .evaluate((handle: HTMLElement) => (handle.style.transition = "width 1s linear")),
);
Then("the slider track gaps follow the narrowing handle", async ({ slider }) => {
  const samples = await slider.sampleSingleTrackGaps(15);
  expect(samples.some((sample) => sample.width > 2.5 && sample.width < 11.5)).toBe(true);
  for (const sample of samples) {
    expect(Math.abs(sample.before - 8)).toBeLessThan(0.75);
    expect(Math.abs(sample.after - 8)).toBeLessThan(0.75);
  }
});

Given("an animated single slider at value {int}", ({ slider }, value: number) => {
  slider.single("", value);
  slider.reducedMotion = "no-preference";
});
Then("clicking the slider track keeps the gaps aligned throughout the jump", async ({ slider }) => {
  await slider.slider.evaluate((element: M3eSliderElement) =>
    element.style.setProperty("--md-sys-motion-spring-fast-effects", "1s linear"),
  );
  await expect(slider.thumb().locator(".handle")).toHaveCSS("width", "12px");
  await slider.click(80);
  const samples = await slider.sampleSingleTrackGaps(30);
  expect(samples[samples.length - 1].position - samples[0].position).toBeGreaterThan(10);
  for (const sample of samples) {
    expect(Math.abs(sample.before - 8)).toBeLessThan(0.75);
    expect(Math.abs(sample.after - 8)).toBeLessThan(0.75);
  }
});
Then("interrupting a track click with a drag keeps the gaps aligned", async ({ slider, page }) => {
  await slider.click(100);
  await expect
    .poll(async () => {
      const bounds = await slider.slider.boundingBox();
      const thumb = await slider.thumb().boundingBox();
      return bounds && thumb ? Math.abs(bounds.x + bounds.width - thumb.x - thumb.width) : Infinity;
    })
    .toBeLessThan(0.5);
  await slider.slider.evaluate((element: M3eSliderElement) =>
    element.style.setProperty("--md-sys-motion-spring-fast-effects", "1s linear"),
  );
  const clickPoint = await slider.point(25);
  await page.mouse.move(clickPoint.x, clickPoint.y);
  await page.mouse.down();
  await page.waitForTimeout(50);
  expect(
    await slider.slider.evaluate((element: M3eSliderElement) =>
      element
        .shadowRoot!.querySelector(".track")!
        .getAnimations()
        .some(
          (animation) =>
            animation instanceof CSSTransition && animation.transitionProperty === "--_slider-lower-position",
        ),
    ),
  ).toBe(true);
  const dragPoint = await slider.point(10);
  await page.mouse.move(dragPoint.x, dragPoint.y);
  await expect(slider.thumb()).toHaveAttribute("aria-valuenow", "10");
  const gaps = await slider.slider.evaluate((element: M3eSliderElement) => {
    const handle = element.thumb!.shadowRoot!.querySelector(".handle")!.getBoundingClientRect();
    const active = element.shadowRoot!.querySelector(".track-active")!.getBoundingClientRect();
    const inactive = element.shadowRoot!.querySelector(".track-inactive.end")!.getBoundingClientRect();
    return [handle.left - active.right, inactive.left - handle.right];
  });
  expect(gaps[0]).toBeCloseTo(8, 0);
  expect(gaps[1]).toBeCloseTo(8, 0);
  await page.mouse.up();
  await slider.click(85);
  await page.waitForTimeout(100);
  const bounds = await slider.slider.boundingBox();
  const thumb = await slider.thumb().boundingBox();
  if (!bounds || !thumb) throw new Error("Missing slider bounds");
  expect(thumb.x - bounds.x).toBeLessThan((bounds.width - thumb.width) * 0.75);
});
Given("an animated range slider", ({ slider }) => {
  slider.range();
  slider.reducedMotion = "no-preference";
});
Then("interrupting an upper-thumb track click keeps the track aligned", async ({ slider, page }) => {
  await slider.click(100, "Maximum");
  await expect
    .poll(async () => {
      const bounds = await slider.slider.boundingBox();
      const thumb = await slider.thumb("Maximum").boundingBox();
      return bounds && thumb ? Math.abs(bounds.x + bounds.width - thumb.x - thumb.width) : Infinity;
    })
    .toBeLessThan(0.5);
  await slider.slider.evaluate((element: M3eSliderElement) =>
    element.style.setProperty("--md-sys-motion-spring-fast-effects", "1s linear"),
  );
  const clickPoint = await slider.point(70, "Maximum");
  await page.mouse.move(clickPoint.x, clickPoint.y);
  await page.mouse.down();
  await page.waitForTimeout(50);
  expect(
    await slider.slider.evaluate((element: M3eSliderElement) =>
      element
        .shadowRoot!.querySelector(".track")!
        .getAnimations()
        .some(
          (animation) =>
            animation instanceof CSSTransition && animation.transitionProperty === "--_slider-upper-position",
        ),
    ),
  ).toBe(true);
  const dragPoint = await slider.point(95, "Maximum");
  await page.mouse.move(dragPoint.x, dragPoint.y);
  await expect(slider.thumb("Maximum")).toHaveAttribute("aria-valuenow", "95");
  const positions = await slider.slider.evaluate((element: M3eSliderElement) => {
    const track = element.shadowRoot!.querySelector(".track")!;
    return [
      Number.parseFloat(getComputedStyle(track).getPropertyValue("--_slider-upper-position")),
      new DOMMatrix(getComputedStyle(element.upperThumb!).transform).m41,
    ];
  });
  expect(positions[0]).toBeCloseTo(positions[1], 0);
  await page.mouse.up();
});
Then("removing an animating upper thumb stops its motion", async ({ slider }) => {
  await slider.slider.evaluate((element: M3eSliderElement) =>
    element.style.setProperty("--md-sys-motion-spring-fast-effects", "2s linear"),
  );
  await slider.click(95, "Maximum");
  await expect
    .poll(() =>
      slider.slider.evaluate((element: M3eSliderElement) =>
        element
          .shadowRoot!.querySelector(".track")!
          .getAnimations()
          .some(
            (animation) =>
              animation instanceof CSSTransition && animation.transitionProperty === "--_slider-upper-position",
          ),
      ),
    )
    .toBe(true);
  const removed = await slider.thumb("Maximum").evaluateHandle((thumb: M3eSliderThumbElement) => thumb);
  await removed.evaluate((thumb) => thumb.remove());
  await expect.poll(() => slider.thumbIds()).toEqual(["minimum"]);
  await expect.poll(() => removed.evaluate((thumb) => thumb.style.transition)).toBe("");
  await expect
    .poll(() =>
      slider.slider.evaluate(
        (element: M3eSliderElement) => element.shadowRoot!.querySelector(".track")!.getAnimations().length,
      ),
    )
    .toBe(0);
  await removed.dispose();
});
When("the application disables the slider", async ({ slider }) =>
  slider.slider.evaluate((element: M3eSliderElement) => (element.disabled = true)),
);

Given("a slider labelled by external text with an accessible value description", ({ slider }) => {
  slider.html = `<span id="volume-label">Playback volume</span><m3e-slider id="slider" style="width: 300px">
    <m3e-slider-thumb value="50" aria-labelledby="volume-label" aria-valuetext="Half volume"></m3e-slider-thumb>
  </m3e-slider>`;
});
Then("slider thumb {string} exposes value text {string}", async ({ slider }, name: string, text: string) =>
  expect(slider.thumb(name)).toHaveAttribute("aria-valuetext", text),
);

When("the user focuses the control before the slider", async ({ page }) => page.locator("#before").focus());
When("the user presses slider key {string}", async ({ page }, key: string) => page.keyboard.press(key));
Then("slider thumb {string} is focused", async ({ slider }, name: string) => expect(slider.thumb(name)).toBeFocused());
Then("focus moves past the slider", async ({ page }) => expect(page.locator("#after")).toBeFocused());

Then("slider thumb {string} is exposed as disabled", async ({ slider }, name: string) =>
  expect(slider.thumb(name)).toHaveAttribute("aria-disabled", "true"),
);

Then("slider thumb {string} has a visible focus ring", async ({ slider }, name: string) =>
  expect(slider.thumb(name).locator("m3e-focus-ring .outline")).toHaveClass(/visible/),
);
When("the user clicks slider value {int} beside thumb {string}", async ({ slider }, value: number, name: string) =>
  slider.click(value, name),
);
Then("slider thumb {string} has no visible focus ring", async ({ slider }, name: string) =>
  expect(slider.thumb(name).locator("m3e-focus-ring .outline")).not.toHaveClass(/visible/),
);

Given("forced colors are active for sliders", async ({ page }) => page.emulateMedia({ forcedColors: "active" }));

When("the application enables the slider", async ({ slider }) =>
  slider.slider.evaluate((element: M3eSliderElement) => (element.disabled = false)),
);
Then("slider thumb {string} has value {int}", async ({ slider }, name: string, value: number) =>
  expect(slider.thumb(name)).toHaveAttribute("aria-valuenow", String(value)),
);

Given("a single slider without a thumb value and minimum {int}", ({ slider }, minimum: number) => {
  slider.html = `<m3e-slider id="slider" min="${minimum}" style="width: 300px">
    <m3e-slider-thumb aria-label="Volume"></m3e-slider-thumb>
  </m3e-slider>`;
});
When("the user focuses slider thumb {string}", async ({ slider }, name: string) => slider.thumb(name).focus());

Given("a range slider without an upper thumb value", ({ slider }) => {
  slider.range();
  slider.html = slider.html.replace('value="75"', "");
});

Given("a slider with step {int} and direction {string}", ({ slider }, step: number, direction: "ltr" | "rtl") => {
  slider.single(`step="${step}"`);
  slider.direction = direction;
});

Given("a single slider on a scrollable page", ({ slider }) => {
  slider.single();
  slider.html += '<div style="height: 2000px"></div>';
});
When("the application observes slider events", async ({ slider }) => slider.recordEvents());
When("the application observes Space scrolling", async ({ slider, page }) => {
  await slider.slider.evaluate((element) => element.setAttribute("data-scroll-start", String(window.scrollY)));
  await page.evaluate(() =>
    document.addEventListener("keydown", (event) => {
      if (event.key === " ") {
        document.getElementById("slider")?.setAttribute("data-space-prevented", String(event.defaultPrevented));
      }
    }),
  );
});
Then("the slider events are {string}", async ({ slider }, events: string) =>
  expect(slider.slider).toHaveAttribute("data-events", events),
);
Then("Space scrolling was prevented", async ({ slider }) => {
  await expect(slider.slider).toHaveAttribute("data-space-prevented", "true");
  expect(
    await slider.slider.evaluate((element) => window.scrollY - Number(element.getAttribute("data-scroll-start"))),
  ).toBe(0);
});

Given(
  "a single slider with orientation {string} and direction {string}",
  ({ slider }, orientation: string, direction: "ltr" | "rtl") => {
    slider.single(`orientation="${orientation}"`);
    slider.direction = direction;
  },
);

When("the user holds slider key {string}", async ({ page }, key: string) => page.keyboard.down(key));
When("the user releases slider key {string}", async ({ page }, key: string) => page.keyboard.up(key));

When("the application cancels slider beforeinput", async ({ slider }) => slider.recordEvents(true));

Given(
  "a range slider with orientation {string} and direction {string}",
  ({ slider }, orientation: string, direction: "ltr" | "rtl") => {
    slider.range(`orientation="${orientation}"`);
    slider.direction = direction;
  },
);
Then("slider thumb {string} has transform {string}", async ({ slider }, name: string, transform: string) =>
  expect(slider.thumb(name)).toHaveCSS("transform", transform),
);

Given("a range slider with a disabled upper thumb", ({ slider }) => slider.range("", "disabled"));

When(
  "the user starts a touch gesture on slider thumb {string} and moves vertically",
  async ({ slider }, name: string) => {
    const box = await slider.thumb(name).boundingBox();
    if (!box) throw new Error("Missing slider thumb bounds");
    await slider.touchGesture(
      { x: box.x + box.width / 2, y: box.y + box.height / 2 },
      { x: box.x + box.width / 2, y: box.y + box.height / 2 + 40 },
    );
  },
);

When("the touch gesture is canceled", async ({ slider }) => {
  const box = await slider.thumb().boundingBox();
  if (!box) throw new Error("Missing slider thumb bounds");
  await slider.touchGesture(
    { x: box.x + box.width / 2, y: box.y + box.height / 2 },
    { x: box.x + box.width / 2, y: box.y + box.height / 2 + 40 },
    true,
  );
});

When("the user taps slider value {int} beside thumb {string}", async ({ slider }, value: number, name: string) => {
  const point = await slider.point(value, name);
  await slider.touchGesture(point, point, false, name);
});

When("the user touch drags slider thumb {string} to value {int}", async ({ slider }, name: string, value: number) => {
  const box = await slider.thumb(name).boundingBox();
  const point = await slider.point(value, name);
  if (!box) throw new Error("Missing slider thumb bounds");
  await slider.touchGesture({ x: box.x + box.width / 2, y: box.y + box.height / 2 }, point, false, name);
});

When("the user drags slider thumb {string} to value {int}", async ({ slider }, name: string, value: number) => {
  const box = await slider.thumb(name).boundingBox();
  if (!box) throw new Error("Missing slider thumb bounds");
  const point = await slider.point(value, name);
  await slider.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await slider.page.mouse.down();
  await slider.page.mouse.move(point.x, point.y, { steps: 5 });
  await slider.page.mouse.up();
});

Then("the slider zero tick is visible and inactive", async ({ slider }) => {
  await expect(slider.slider.locator(".tick")).toHaveCount(3);
  await expect(slider.slider.locator(".tick").nth(1)).toHaveCSS("transform", "matrix(1, 0, 0, 1, 142, 0)");
  await expect(slider.slider.locator(".tick").nth(1)).toHaveClass("tick inactive");
});
Then("the slider zero tick is visible and active", async ({ slider }) =>
  expect(slider.slider.locator(".tick").nth(1)).toHaveClass("tick active"),
);
Then("the slider zero tick is hidden by the thumb", async ({ slider }) =>
  expect(slider.slider.locator(".tick").nth(1)).toHaveClass(/hidden/),
);

Given("an animated stepped slider", async ({ slider, page }) => {
  await page.route("https://m3e.test/slider", (route) =>
    route.fulfill({ contentType: "text/html", body: "<!doctype html><html><body></body></html>" }),
  );
  await page.goto("https://m3e.test/slider");
  slider.single('step="5"');
  slider.reducedMotion = "no-preference";
});
When("the application observes slider transform transitions", async ({ slider }) =>
  slider.thumb().evaluate((thumb: HTMLElement) => {
    thumb.setAttribute("data-transform-starts", "0");
    thumb.setAttribute("data-transform-ends", "0");
    for (const type of ["transitionrun", "transitionend"] as const) {
      thumb.addEventListener(type, (event) => {
        if (event.target !== thumb || event.propertyName !== "transform") return;
        const attribute = type === "transitionrun" ? "data-transform-starts" : "data-transform-ends";
        thumb.setAttribute(attribute, String(Number(thumb.getAttribute(attribute)) + 1));
      });
    }
  }),
);
When("the user starts dragging slider thumb {string}", async ({ slider }, name: string) => slider.startDrag(name));
When("the pointer delivers a slow movement to slider value {int}", async ({ slider }, value: number) =>
  slider.deliverMovement(value, 120),
);
When("the user releases the slider pointer", async ({ page }) => page.mouse.up());
Then("the slider transform animation completes", async ({ slider }) => {
  await expect.poll(() => slider.thumb().getAttribute("data-transform-starts")).not.toBe("0");
  await expect.poll(() => slider.thumb().getAttribute("data-transform-ends")).not.toBe("0");
  await expect.poll(() => slider.thumb().evaluate((thumb: HTMLElement) => thumb.style.transition)).toBe("");
  await expect(slider.thumb()).toHaveCSS("transform", "matrix(1, 0, 0, 1, 227.2, 0)");
});

Then("slider thumb {string} has an active transform transition", async ({ slider }, name: string) =>
  expect.poll(() => slider.thumb(name).evaluate((thumb: HTMLElement) => thumb.style.transition)).toContain("transform"),
);
When("the pointer delivers a fast movement to slider value {int}", async ({ slider }, value: number) =>
  slider.deliverMovement(value, 16),
);
Then("slider thumb {string} has no transform transition", async ({ slider }, name: string) =>
  expect.poll(() => slider.thumb(name).evaluate((thumb: HTMLElement) => thumb.style.transition)).toBe(""),
);

Given("an animated slider with stop indicators", ({ slider }) => {
  slider.single('discrete step="10"');
  slider.reducedMotion = "no-preference";
});
When("the application customizes slider spring motion", async ({ slider }) =>
  slider.slider.evaluate((element: M3eSliderElement) => {
    element.style.setProperty("--md-sys-motion-spring-default-spatial", "2s cubic-bezier(0.27, 1.06, 0.18, 1)");
    element.style.setProperty("--md-sys-motion-spring-fast-effects", "3s linear");
  }),
);
Then("slider thumb {string} immediately stops its transform transition", async ({ slider }, name: string) =>
  expect(await slider.thumb(name).evaluate((thumb: HTMLElement) => thumb.style.transition)).toBe(""),
);
Then("the slider track immediately stops its position transition", async ({ slider }) => {
  const animating = await slider.slider.evaluate((element: M3eSliderElement) =>
    element
      .shadowRoot!.querySelector(".track")!
      .getAnimations()
      .some(
        (animation) =>
          animation instanceof CSSTransition && animation.transitionProperty === "--_slider-lower-position",
      ),
  );
  expect(animating).toBe(false);
});
Then("slider thumb {string} and its track use the spatial spring", async ({ slider }, name: string) => {
  await expect
    .poll(() =>
      slider.slider.evaluate((element: M3eSliderElement, name) => {
        const track = element.shadowRoot!.querySelector(".track")!;
        const thumb = element.thumbs.find((item) => item.getAttribute("aria-label") === name)!;
        const position = thumb === element.upperThumb ? "--_slider-upper-position" : "--_slider-lower-position";
        const transition = (target: Element, property: string) =>
          target
            .getAnimations()
            .find((animation) => animation instanceof CSSTransition && animation.transitionProperty === property);
        const thumbAnimation = transition(thumb, "transform");
        const trackAnimation = transition(track, position);
        if (!thumbAnimation || !trackAnimation) return null;
        const thumbTiming = thumbAnimation.effect!.getTiming();
        const trackTiming = trackAnimation.effect!.getTiming();
        const thumbPosition = new DOMMatrix(getComputedStyle(thumb).transform).m41;
        const trackPosition = Number.parseFloat(getComputedStyle(track).getPropertyValue(position));
        return {
          thumbDuration: thumbTiming.duration,
          trackDuration: trackTiming.duration,
          thumbEasing: thumbTiming.easing,
          trackEasing: trackTiming.easing,
          aligned: Math.abs(thumbPosition - trackPosition) < 0.5,
        };
      }, name),
    )
    .toEqual({
      thumbDuration: 2000,
      trackDuration: 2000,
      thumbEasing: "cubic-bezier(0.27, 1.06, 0.18, 1)",
      trackEasing: "cubic-bezier(0.27, 1.06, 0.18, 1)",
      aligned: true,
    });
});
When("the application sets an overshooting slider spring", async ({ slider }) =>
  slider.slider.evaluate((element: M3eSliderElement) =>
    element.style.setProperty("--md-sys-motion-spring-default-spatial", "2s linear(0, 1.1 40%, 0.99 80%, 1)"),
  ),
);
When("slider thumb {string} reaches its spring overshoot", async ({ slider }, name: string) => {
  await expect
    .poll(() =>
      slider.slider.evaluate((element: M3eSliderElement, name) => {
        const track = element.shadowRoot!.querySelector(".track")!;
        const thumb = element.thumbs.find((item) => item.getAttribute("aria-label") === name)!;
        const position = thumb === element.upperThumb ? "--_slider-upper-position" : "--_slider-lower-position";
        return (
          thumb.getAnimations().some((animation) => animation instanceof CSSTransition) &&
          track
            .getAnimations()
            .some((animation) => animation instanceof CSSTransition && animation.transitionProperty === position)
        );
      }, name),
    )
    .toBe(true);
  await slider.slider.evaluate((element: M3eSliderElement, name) => {
    const track = element.shadowRoot!.querySelector(".track")!;
    const thumb = element.thumbs.find((item) => item.getAttribute("aria-label") === name)!;
    for (const animation of [...thumb.getAnimations(), ...track.getAnimations()]) {
      if (animation instanceof CSSTransition) {
        animation.pause();
        animation.currentTime = 800;
      }
    }
  }, name);
});
Then("the slider track stays clear of the thumb at endpoint {int}", async ({ slider }, value: number) => {
  const geometry = await slider.slider.evaluate((element: M3eSliderElement) => {
    const track = element.shadowRoot!.querySelector<HTMLElement>(".track")!;
    const thumb = element.thumb!;
    const bounds = track.getBoundingClientRect();
    const inset = Number.parseFloat(track.style.getPropertyValue("--_slider-lower-inset")) || 0;
    return {
      position: new DOMMatrix(getComputedStyle(thumb).transform).m41,
      travel: bounds.width - thumb.clientWidth,
      activeEnd: track.querySelector(".track-active")!.getBoundingClientRect().right - bounds.left,
      inactiveStart: track.querySelector(".track-inactive.end")!.getBoundingClientRect().left - bounds.left,
      thumbSize: thumb.clientWidth,
      inset,
    };
  });
  if (value === 0) {
    expect(geometry.position).toBeLessThan(0);
    expect(geometry.inactiveStart).toBeGreaterThanOrEqual(geometry.thumbSize - geometry.inset - 0.1);
  } else {
    expect(geometry.position).toBeGreaterThan(geometry.travel);
    expect(geometry.activeEnd).toBeLessThanOrEqual(geometry.travel + geometry.inset + 0.1);
  }
});
When("slider thumb {string} reaches its inward rebound", async ({ slider }, name: string) => {
  await slider.slider.evaluate(async (element: M3eSliderElement, name) => {
    // Let the outward overshoot paint before advancing the paused spring.
    await new Promise(requestAnimationFrame);
    const track = element.shadowRoot!.querySelector(".track")!;
    const thumb = element.thumbs.find((item) => item.getAttribute("aria-label") === name)!;
    for (const animation of [...thumb.getAnimations(), ...track.getAnimations()]) {
      if (animation instanceof CSSTransition) animation.currentTime = 1600;
    }
    await new Promise(requestAnimationFrame);
  }, name);
});
Then(
  "no terminal track reappears beyond slider thumb {string} at endpoint {int}",
  async ({ slider }, name: string, value: number) => {
    const geometry = await slider.slider.evaluate(
      (element: M3eSliderElement, { name, value }) => {
        const track = element.shadowRoot!.querySelector(".track")!;
        const thumb = element.thumbs.find((item) => item.getAttribute("aria-label") === name)!;
        const position = thumb === element.upperThumb ? "--_slider-upper-position" : "--_slider-lower-position";
        const before = element.isRange || element.centered ? ".track-inactive.start" : ".track-active";
        const terminal = track.querySelector(value === element.min ? before : ".track-inactive.end")!;
        return {
          position: new DOMMatrix(getComputedStyle(thumb).transform).m41,
          trackPosition: Number.parseFloat(getComputedStyle(track).getPropertyValue(position)),
          travel: track.clientWidth - thumb.clientWidth,
          terminalWidth: terminal.getBoundingClientRect().width,
        };
      },
      { name, value },
    );
    expect(geometry.position).toBeGreaterThan(0);
    expect(geometry.position).toBeLessThan(geometry.travel);
    expect(geometry.trackPosition).toBeCloseTo(geometry.position, 1);
    expect(geometry.terminalWidth).toBeLessThan(0.1);
  },
);

Given("an animated range slider with stop indicators", ({ slider }) => {
  slider.range('discrete step="10"');
  slider.reducedMotion = "no-preference";
});
Then(
  "the range track stays clear of slider thumb {string} at endpoint {int}",
  async ({ slider }, name: string, value: number) => {
    const geometry = await slider.slider.evaluate((element: M3eSliderElement, name) => {
      const track = element.shadowRoot!.querySelector<HTMLElement>(".track")!;
      const thumb = element.thumbs.find((item) => item.getAttribute("aria-label") === name)!;
      const position = thumb === element.upperThumb ? "upper" : "lower";
      const inset = Number.parseFloat(track.style.getPropertyValue(`--_slider-${position}-inset`)) || 0;
      return {
        position: new DOMMatrix(getComputedStyle(thumb).transform).m41,
        travel: track.clientWidth - thumb.clientWidth,
        thumbSize: thumb.clientWidth,
        inset,
      };
    }, name);
    const extent = await slider.trackExtent(".track-active");
    if (!extent) throw new Error("Missing range track");
    if (value === 0) {
      expect(geometry.position).toBeLessThan(0);
      expect(extent[0]).toBeGreaterThanOrEqual(geometry.thumbSize - geometry.inset - 1);
    } else {
      expect(geometry.position).toBeGreaterThan(geometry.travel);
      expect(extent[1]).toBeLessThanOrEqual(geometry.travel + geometry.inset + 1);
    }
  },
);
When("slider thumb {string} completes its spring", async ({ slider }, name: string) => {
  await slider.slider.evaluate(async (element: M3eSliderElement, name) => {
    const track = element.shadowRoot!.querySelector(".track")!;
    const thumb = element.thumbs.find((item) => item.getAttribute("aria-label") === name)!;
    for (const animation of [...thumb.getAnimations(), ...track.getAnimations()]) {
      if (animation instanceof CSSTransition) animation.finish();
    }
    await new Promise(requestAnimationFrame);
  }, name);
});
When("the user presses the slider track at value {int}", async ({ slider, page }, value: number) => {
  const point = await slider.point(value);
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
});
When("the user moves the held slider pointer to value {int}", async ({ slider, page }, value: number) => {
  const point = await slider.point(value);
  await page.mouse.move(point.x, point.y);
});
Then("slider thumb {string} immediately snaps to value {int}", async ({ slider }, name: string, value: number) => {
  const positions = await slider.slider.evaluate(
    (element: M3eSliderElement, { name, value }) => {
      const thumb = element.thumbs.find((item) => item.getAttribute("aria-label") === name)!;
      const track = element.shadowRoot!.querySelector(".track")!;
      return {
        expected: (track.clientWidth - thumb.clientWidth) * ((value - element.min) / (element.max - element.min)),
        thumb: new DOMMatrix(getComputedStyle(thumb).transform).m41,
        track: Number.parseFloat(getComputedStyle(track).getPropertyValue("--_slider-lower-position")),
      };
    },
    { name, value },
  );
  expect(positions.thumb).toBeCloseTo(positions.expected, 1);
  expect(positions.track).toBeCloseTo(positions.expected, 1);
});
When("the application changes slider direction to {string}", async ({ slider, page }, direction: "ltr" | "rtl") => {
  slider.direction = direction;
  await page.locator("body").evaluate((body, direction) => body.setAttribute("dir", direction), direction);
});

Given("a hidden slider with measurement monitoring", async ({ slider }) => {
  slider.single();
  slider.html = `<div id="hidden-slider" hidden>${slider.html}</div>`;
  await slider.monitorMeasurements();
});
When("the application reveals the slider", async ({ page }) =>
  page.locator("#hidden-slider").evaluate((element) => element.removeAttribute("hidden")),
);
When("the application sets slider thumb {string} to value {int}", async ({ slider }, name: string, value: number) =>
  slider.setValue(name, value),
);
When("the application makes the slider vertical with height {int}", async ({ slider }, height: number) =>
  slider.slider.evaluate((element: M3eSliderElement, height) => {
    element.style.height = `${height}px`;
    element.orientation = "vertical";
  }, height),
);
Then("the slider did not synchronously measure its layout", async ({ page }) =>
  expect(await page.evaluate(() => Object.getOwnPropertyDescriptor(window, "sliderMeasurementReads")?.value)).toEqual(
    [],
  ),
);

When("the application sets slider thumb width to {int}", async ({ slider }, width: number) =>
  slider
    .thumb()
    .evaluate(
      (element: HTMLElement, width) => element.style.setProperty("--m3e-slider-thumb-width", `${width}px`),
      width,
    ),
);
When("the application sets slider width to {int}", async ({ slider }, width: number) =>
  slider.slider.evaluate((element: HTMLElement, width) => (element.style.width = `${width}px`), width),
);
When("the application moves the slider to another container", async ({ slider }) => slider.moveSlider());

When("the application moves and scales the slider", async ({ slider }) =>
  slider.slider.evaluate((element: HTMLElement) => {
    element.style.marginLeft = "150px";
    element.style.transform = "scale(0.75)";
  }),
);

Given("two sliders with different bounds and orientations", ({ slider }) => {
  slider.single();
  slider.html +=
    '<m3e-slider id="second" min="10" max="90" step="5" orientation="vertical" style="height: 300px"></m3e-slider>';
});
When("the application moves the volume thumb to the second slider", async ({ slider }) =>
  slider.thumb().evaluate((thumb) => {
    const second = document.getElementById("second");
    if (!second) throw new Error("Missing second slider");
    second.appendChild(thumb);
  }),
);
Then("the first slider tracks no thumbs", async ({ slider }) => expect.poll(() => slider.thumbIds()).toEqual([]));
Then("the empty slider has no visible track or tick marks", async ({ slider }) => {
  await expect(slider.slider.locator(".track")).toBeHidden();
  await expect(slider.slider.locator(".tick")).toHaveCount(0);
});
Then("the second slider tracks the volume thumb", async ({ slider }) =>
  expect.poll(() => slider.thumbIds("#second")).toEqual(["volume"]),
);
When("the application observes events on both sliders", async ({ slider }) => {
  await slider.recordEvents();
  await slider.recordEvents(false, "#second");
});
Then("the first slider has no input events", async ({ slider }) =>
  expect(slider.slider).toHaveAttribute("data-events", ""),
);
Then("the second slider events are {string}", async ({ page }, events: string) =>
  expect(page.locator("#second")).toHaveAttribute("data-events", events),
);

When("the application removes slider thumb {string}", async ({ slider }, name: string) =>
  slider.thumb(name).evaluate((thumb) => thumb.remove()),
);

When("the application adds a maximum thumb with value {int}", async ({ slider }, value: number) =>
  slider.slider.evaluate((element, value) => {
    const thumb = document.createElement("m3e-slider-thumb");
    thumb.setAttribute("aria-label", "Maximum");
    thumb.value = value;
    element.appendChild(thumb);
  }, value),
);

Given("a labelled range slider", ({ slider }) => slider.range("labelled"));
Then("slider thumb {string} hides its value label", async ({ slider }, name: string) =>
  expect(slider.thumb(name).locator(".label")).toBeHidden(),
);
When(
  "the user hovers the slider track at value {int} beside thumb {string}",
  async ({ slider, page }, value: number, name: string) => {
    const point = await slider.point(value, name);
    await page.mouse.move(point.x, point.y);
  },
);
When("the user hovers slider thumb {string}", async ({ slider }, name: string) => slider.thumb(name).hover());
Then("slider thumb {string} shows its value label", async ({ slider }, name: string) => {
  await expect(slider.thumb(name).locator(".label")).toBeVisible();
  await expect(slider.thumb(name).locator(".label")).toHaveCSS("opacity", "1");
});
When("the user moves the pointer away from the slider", async ({ page }) =>
  page.getByRole("button", { name: "Before", exact: true }).hover(),
);
When("the user moves the held pointer outside the slider", async ({ slider, page }) => {
  const bounds = await slider.slider.boundingBox();
  if (!bounds) throw new Error("Missing slider bounds");
  await page.mouse.move(bounds.x + bounds.width + 40, bounds.y + bounds.height + 80);
});

Given("a labelled range slider with a disabled maximum thumb", ({ slider }) => slider.range("labelled", "disabled"));
When("the application enables slider labels", async ({ slider }) =>
  slider.slider.evaluate((element: M3eSliderElement) => (element.labelled = true)),
);
When("the application disables slider labels", async ({ slider }) =>
  slider.slider.evaluate((element: M3eSliderElement) => (element.labelled = false)),
);

When("the application formats slider values as percentages", async ({ slider }) =>
  slider.slider.evaluate((element: M3eSliderElement) => (element.displayWith = (value) => `${value}%`)),
);
Then("the slider floating label is {string}", async ({ slider }, text: string) =>
  expect(slider.thumb().locator(".label")).toHaveText(text),
);

Given("a slider in a form with value {int}", ({ slider }, value: number) => {
  slider.single("", value, 'name="volume"');
  slider.html = `<form id="first-form">${slider.html}</form><form id="second-form"></form>`;
});
Then("the slider form value is {string}", async ({ page }, value: string) =>
  expect(await page.locator("#first-form").evaluate((form: HTMLFormElement) => new FormData(form).get("volume"))).toBe(
    value,
  ),
);

When("the application moves the slider into the second form", async ({ slider }) =>
  slider.slider.evaluate((element) => {
    const form = document.getElementById("second-form");
    if (!form) throw new Error("Missing second form");
    form.appendChild(element);
  }),
);
Then("the original form has no slider value", async ({ page }) =>
  expect(
    await page.locator("#first-form").evaluate((form: HTMLFormElement) => new FormData(form).get("volume")),
  ).toBeNull(),
);
Then("the second form slider value is {string}", async ({ page }, value: string) =>
  expect(await page.locator("#second-form").evaluate((form: HTMLFormElement) => new FormData(form).get("volume"))).toBe(
    value,
  ),
);

Given("a range slider in a form", ({ slider }) => {
  slider.range("", 'name="maximum"', 'name="minimum"');
  slider.html = `<form id="range-form">${slider.html}<button type="reset">Reset range</button></form>`;
});
Then(
  "the range form contains minimum {string} and maximum {string}",
  async ({ page }, minimum: string, maximum: string) =>
    expect
      .poll(() => page.locator("#range-form").evaluate((form: HTMLFormElement) => [...new FormData(form).entries()]))
      .toEqual([
        ["minimum", minimum],
        ["maximum", maximum],
      ]),
);
When("the user resets the range form", async ({ page }) =>
  page.getByRole("button", { name: "Reset range", exact: true }).click(),
);
When("the application reconnects the range slider", async ({ slider }) =>
  slider.slider.evaluate((element) => {
    const parent = element.parentElement;
    if (!parent) throw new Error("Slider parent is missing.");
    element.remove();
    parent.append(element);
  }),
);

Then("the slider size is {string}", async ({ slider }, size: string) =>
  expect(slider.slider).toHaveAttribute("size", size),
);

Then("the active track corner radii are {string}", async ({ slider }, radii: string) =>
  expect(slider.slider.locator(".track-active")).toHaveCSS("border-radius", radii),
);

Then(
  "the start and end inactive track corner radii are {string} and {string}",
  async ({ slider }, start: string, end: string) => {
    await expect(slider.slider.locator(".track-inactive.start")).toHaveCSS("border-radius", start);
    await expect(slider.slider.locator(".track-inactive.end")).toHaveCSS("border-radius", end);
  },
);

When("the application sets a 5px inside radius and a custom active track shape", async ({ slider }) =>
  slider.slider.evaluate((element: M3eSliderElement) => {
    element.style.setProperty("--m3e-slider-track-inside-corner-size", "5px");
    element.style.setProperty("--m3e-slider-small-active-track-shape", "7px 1px 3px 9px");
  }),
);

When("the application sets the slider inside radius to {int} pixels", async ({ slider }, radius: number) =>
  slider.slider.evaluate(
    (element: M3eSliderElement, radius) =>
      element.style.setProperty("--m3e-slider-track-inside-corner-size", `${radius}px`),
    radius,
  ),
);
Then("both ends of the centered active track are {string}", async ({ slider }, shape: string) => {
  for (const [value, start, end] of [
    [-50, 87, 148],
    [50, 152, 213],
  ]) {
    await slider.setValue("Volume", value);
    await expect(slider.thumb()).toHaveAttribute("aria-valuenow", String(value));
    const corners = await slider.slider.evaluate(
      (element: M3eSliderElement, { start, end }) => {
        const root = element.shadowRoot!;
        const track = root.querySelector(".track")!.getBoundingClientRect();
        const active = root.querySelector(".track-active");
        const vertical = element.orientation === "vertical";
        const reverse = vertical || getComputedStyle(element).direction === "rtl";
        return [start + 2, end - 2].flatMap((offset) =>
          [1, (vertical ? track.width : track.height) - 1].map((cross) => {
            const x = vertical ? track.left + cross : reverse ? track.right - offset : track.left + offset;
            const y = vertical ? track.bottom - offset : track.top + cross;
            return root.elementFromPoint(x, y) === active;
          }),
        );
      },
      { start, end },
    );
    expect(corners, `track corners at value ${value}`).toEqual(Array(4).fill(shape === "square"));
  }
});

Given(
  "an inset icon slider with orientation {string} and direction {string}",
  ({ slider }, orientation: string, direction: "ltr" | "rtl") => {
    slider.direction = direction;
    slider.single(`size="medium" orientation="${orientation}"`, 50);
    if (orientation === "vertical") {
      slider.html = slider.html.replace('style="width: 300px"', 'style="height: 300px"');
    }
    slider.html = slider.html.replace(
      "</m3e-slider>",
      `<span slot="leading-icon" role="img" aria-label="Leading">L</span>
       <span slot="trailing-icon" role="img" aria-label="Trailing">T</span>
       <span slot="leading-inactive-icon" role="img" aria-label="Inactive leading">l</span>
       <span slot="trailing-inactive-icon" role="img" aria-label="Inactive trailing">t</span>
       </m3e-slider>`,
    );
  },
);
When("the inset icon slider renders", async ({ slider }) => slider.render());
When("the application records the inset icon positions", async ({ slider }) =>
  slider.slider.evaluate((element) => {
    const positions = Array.from(element.shadowRoot!.querySelectorAll(".inset-icon"), (icon) => {
      const { x, y, width, height } = icon.getBoundingClientRect();
      return { x, y, width, height };
    });
    element.setAttribute("data-icon-positions", JSON.stringify(positions));
  }),
);
Then(
  "the {string} inset icon shows {string} on {string} track",
  async ({ slider }, position: string, content: string, state: string) => {
    const icon = slider.slider.locator(`.inset-icon.${position}`);
    await expect(icon).toBeVisible();
    await expect.poll(() => icon.evaluate((element) => element.classList.contains("active"))).toBe(state === "active");
    const text: Record<string, string> = {
      leading: "L",
      trailing: "T",
      "leading-inactive": "l",
      "trailing-inactive": "t",
      updated: "Updated",
    };
    await expect
      .poll(() =>
        icon.evaluate((element) =>
          element
            .querySelector<HTMLSlotElement>(
              getComputedStyle(element.querySelector("slot")!).display === "none"
                ? 'slot[name$="-inactive-icon"]'
                : 'slot:not([name$="-inactive-icon"])',
            )!
            .assignedElements({ flatten: true })
            .map((node) => node.textContent)
            .join(""),
        ),
      )
      .toBe(text[content]);
  },
);
Then("the inset icons are upright and padded {int} pixels from the track ends", async ({ slider }, padding: number) => {
  const geometry = await slider.slider.evaluate((element: M3eSliderElement) => {
    const vertical = element.orientation === "vertical";
    const reverse = getComputedStyle(element).direction === "rtl";
    const region = element.shadowRoot!.querySelector(".track")!.getBoundingClientRect();
    return Array.from(element.shadowRoot!.querySelectorAll(".inset-icon"), (icon) => {
      const slot = Array.from(icon.querySelectorAll("slot")).find((slot) => getComputedStyle(slot).display !== "none")!;
      const bounds = slot.assignedElements()[0].getBoundingClientRect();
      const leading = icon.classList.contains("leading");
      const transform = new DOMMatrix(getComputedStyle(icon).transform);
      return {
        padding: vertical
          ? leading
            ? region.bottom - bounds.bottom
            : bounds.top - region.top
          : leading !== reverse
            ? bounds.left - region.left
            : region.right - bounds.right,
        rotation: [transform.a, transform.b, transform.c, transform.d],
        size: [bounds.width, bounds.height],
      };
    });
  });
  expect(geometry).toEqual(
    Array.from({ length: 2 }, () => ({
      padding,
      rotation: [1, 0, 0, 1],
      size: [20, 20],
    })),
  );
});
Then("the inset icons do not add accessible images", async ({ page }) => {
  // Playwright's role locator does not follow aria-hidden through assigned slots.
  const session = await page.context().newCDPSession(page);
  try {
    const { nodes } = await session.send("Accessibility.getFullAXTree");
    expect(nodes.filter((node) => !node.ignored && ["image", "img"].includes(node.role?.value))).toEqual([]);
  } finally {
    await session.detach();
  }
});
When("the inset icon slider value becomes {int}", async ({ slider }, value: number) =>
  slider.setValue("Volume", value),
);
Then("the {string} inset icon is hidden", async ({ slider }, position: string) =>
  expect(slider.slider.locator(`.inset-icon.${position}`)).toBeHidden(),
);
Then("the {string} inset icon reserves its endpoint thumb footprint", async ({ slider }, position: string) => {
  await expect
    .poll(() =>
      slider.slider.evaluate((element: M3eSliderElement, position) => {
        const vertical = element.orientation === "vertical";
        const reverse = getComputedStyle(element).direction === "rtl";
        const leading = position === "leading";
        const icon = element.shadowRoot!.querySelector(`.inset-icon.${position}`)!;
        const slot = Array.from(icon.querySelectorAll("slot")).find(
          (slot) => getComputedStyle(slot).display !== "none",
        )!;
        const bounds = slot.assignedElements()[0].getBoundingClientRect();
        const track = element.shadowRoot!.querySelector(".track")!.getBoundingClientRect();
        const thumb = (
          leading ? element.lowerThumb! : (element.upperThumb ?? element.lowerThumb)!
        ).getBoundingClientRect();
        const inset = vertical
          ? leading
            ? track.bottom - bounds.bottom
            : bounds.top - track.top
          : leading !== reverse
            ? bounds.left - track.left
            : track.right - bounds.right;
        return Math.abs(inset - 10 - (vertical ? thumb.height : thumb.width));
      }, position),
    )
    .toBeLessThan(0.01);
});
Then("the inset icons remain at their recorded positions", async ({ slider }) => {
  const positions = await slider.slider.evaluate((element) => ({
    before: JSON.parse(element.getAttribute("data-icon-positions")!),
    after: Array.from(element.shadowRoot!.querySelectorAll(".inset-icon"), (icon) => {
      const { x, y, width, height } = icon.getBoundingClientRect();
      return { x, y, width, height };
    }),
  }));
  expect(positions.after).toEqual(positions.before);
});
When("the application removes the {string} inactive icon", async ({ slider }, position: string) =>
  slider.slider.locator(`:scope > [slot="${position}-inactive-icon"]`).evaluate((element) => element.remove()),
);
When("the application adds the trailing inactive icon", async ({ slider }) => {
  await slider.slider.evaluate((element) => {
    const icon = document.createElement("span");
    icon.slot = "trailing-inactive-icon";
    icon.textContent = "t";
    element.appendChild(icon);
  });
});
When("the application sets the inset icon slider length to {int} pixels", async ({ slider }, length: number) => {
  await slider.slider.evaluate((element: M3eSliderElement, length) => {
    const vertical = element.orientation === "vertical";
    element.style.setProperty(vertical ? "min-height" : "min-width", "0px");
    element.style.setProperty(vertical ? "height" : "width", `${length}px`);
  }, length);
});
When(
  "the application sets the inset icon {word} to {int} pixels",
  async ({ slider }, dimension: string, value: number) =>
    slider.slider.evaluate(
      (element: HTMLElement, { dimension, value }) =>
        element.style.setProperty(`--m3e-slider-icon-${dimension}`, `${value}px`),
      { dimension, value },
    ),
);
When("the application sets the inset icon slider size to {string}", async ({ slider }, size: SliderSize) =>
  slider.slider.evaluate((element: M3eSliderElement, size) => (element.size = size), size),
);

Given("the inset icon slider uses {string} mode", ({ slider }, mode: string) => {
  if (mode === "range") {
    slider.html = slider.html
      .replace("width: 300px", "width: 500px")
      .replace('value="50"', 'value="25"')
      .replace("</m3e-slider>", '<m3e-slider-thumb value="75" aria-label="Maximum"></m3e-slider-thumb></m3e-slider>');
  } else {
    slider.html = slider.html.replace('id="slider"', 'id="slider" centered');
  }
});
Then("the inset icon colors match the {word} tick colors", async ({ slider }, state: string) => {
  await slider.slider.evaluate((element: HTMLElement) => {
    element.style.setProperty("--m3e-slider-tick-active-color", "rgb(1, 2, 3)");
    element.style.setProperty("--m3e-slider-tick-inactive-color", "rgb(4, 5, 6)");
    element.style.setProperty("--m3e-slider-disabled-tick-active-color", "rgb(7, 8, 9)");
    element.style.setProperty("--m3e-slider-disabled-tick-inactive-color", "rgb(10, 11, 12)");
  });
  await expect(slider.slider.locator(':scope > [slot="leading-icon"]')).toHaveCSS(
    "color",
    state === "enabled" ? "rgb(1, 2, 3)" : "rgb(7, 8, 9)",
  );
  await expect(slider.slider.locator(':scope > [slot="trailing-inactive-icon"]')).toHaveCSS(
    "color",
    state === "enabled" ? "rgb(4, 5, 6)" : "rgb(10, 11, 12)",
  );
});
When("the application disables the inset icon slider", async ({ slider }) =>
  slider.slider.evaluate((element: M3eSliderElement) => (element.disabled = true)),
);
When("the application reconnects the inset icon slider", async ({ slider }) => slider.moveSlider());
When("the inset icon slider starts an animated click to the maximum", async ({ slider, page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await slider.slider.evaluate((element: HTMLElement) => {
    element.style.setProperty("--md-sys-motion-spring-fast-effects", "2s linear");
  });
  await slider.click(100);
  await slider.slider.evaluate(async (element: M3eSliderElement) => {
    const animations = [...element.shadowRoot!.getAnimations(), ...element.thumb!.getAnimations()];
    await Promise.all(animations.map((animation) => animation.ready));
    for (const animation of animations) {
      animation.pause();
      animation.currentTime = 1800;
    }
  });
});
When("the inset icon animation finishes", async ({ slider }) => {
  await slider.slider.evaluate((element: M3eSliderElement) => {
    for (const animation of [...element.shadowRoot!.getAnimations(), ...element.thumb!.getAnimations()])
      animation.finish();
  });
});
When("the application changes the default trailing icon", async ({ slider }) =>
  slider.slider.locator(':scope > [slot="trailing-icon"]').evaluate((icon) => {
    icon.textContent = "Updated";
  }),
);

Given("the inset icon slider has attributes {string}", ({ slider }, attributes: string) => {
  slider.html = slider.html.replace('id="slider"', `id="slider" ${attributes}`);
});
Then("all inset slider stop indicators are hidden", async ({ slider }) =>
  expect(slider.slider.locator(".ticks")).toBeHidden(),
);
When("the application removes all inset icons", async ({ slider }) =>
  slider.slider.evaluate((element) => element.querySelectorAll("[slot]").forEach((icon) => icon.remove())),
);
Then("the inset slider stop indicators return", async ({ slider }) => {
  await expect(slider.slider.locator(".ticks")).toBeVisible();
  await expect(slider.slider.locator(".tick.inactive:not(.hidden)").last()).toBeVisible();
});
When("the application sets the slider spacing token to {int} pixels", async ({ slider }, value: number) =>
  slider.slider.evaluate(
    (element: HTMLElement, value) => element.style.setProperty("--md-sys-measurement-space125", `${value}px`),
    value,
  ),
);

Given("two sliders in opposite direction scopes", async ({ render }) => {
  await render(`
    <div id="left-scope" dir="ltr">
      <m3e-slider id="left-slider"><m3e-slider-thumb value="50" aria-label="Left"></m3e-slider-thumb></m3e-slider>
    </div>
    <div id="right-scope" dir="rtl">
      <m3e-slider id="right-slider"><m3e-slider-thumb value="50" aria-label="Right"></m3e-slider-thumb></m3e-slider>
    </div>
  `);
});
When("the user presses {string} on the {string} scoped slider", async ({ page }, key: string, name: string) => {
  await page.getByRole("slider", { name, exact: true }).focus();
  await page.keyboard.press(key);
});
Then("the {string} scoped slider value is {int}", async ({ page }, name: string, value: number) =>
  expect(page.getByRole("slider", { name, exact: true })).toHaveAttribute("aria-valuenow", String(value)),
);
When("the {string} slider scope changes to {string}", async ({ page }, name: string, direction: string) =>
  page
    .locator(`#${name.toLowerCase()}-scope`)
    .evaluate((element, value) => element.setAttribute("dir", value), direction),
);
Then("the {string} scoped slider direction is {string}", async ({ page }, name: string, direction: string) =>
  expect
    .poll(() => page.locator(`#${name.toLowerCase()}-slider`).evaluate((element) => element.matches(":state(--rtl)")))
    .toBe(direction === "rtl"),
);

Given("a slider in an automatic {string} direction scope", ({ slider }, tag: string) => {
  if (tag !== "div" && tag !== "bdi") throw new Error(`Unknown automatic direction element: ${tag}`);
  slider.single();
  slider.html = `<div dir="rtl" lang="en"><${tag} id="slider-direction-scope" ${tag === "div" ? 'dir="auto"' : ""}><span id="direction-text">English</span>${slider.html}</${tag}></div>`;
});
Then("the scoped slider direction is {string}", async ({ slider }, direction: string) =>
  expect.poll(() => slider.slider.evaluate((element) => element.matches(":state(--rtl)"))).toBe(direction === "rtl"),
);
When("the automatic slider direction text changes to {string}", async ({ page }, language: string) => {
  if (language !== "Arabic" && language !== "English") throw new Error(`Unknown text language: ${language}`);
  await page.locator("#direction-text").evaluate((element, value) => {
    element.textContent = value === "Arabic" ? "\u05e9\u05dc\u05d5\u05dd" : "English";
  }, language);
});
When("the slider scope's language changes to {string}", async ({ page }, language: string) =>
  page.locator("#slider-direction-scope").evaluate((element, value) => element.setAttribute("lang", value), language),
);
When("the slider scope's direction attribute changes to {string}", async ({ page }, direction: string) =>
  page.locator("#slider-direction-scope").evaluate((element, value) => element.setAttribute("dir", value), direction),
);
When("the browser language changes to {string}", async ({ page }, language: string) =>
  page.evaluate((value) => {
    Object.defineProperty(navigator, "language", { configurable: true, value });
    window.dispatchEvent(new Event("languagechange"));
  }, language),
);

Given("a slider in an Arabic-language direction scope", ({ slider }) => {
  slider.single();
  slider.html = `<div id="slider-direction-scope" lang="ar">${slider.html}</div>`;
});
When("the document direction is removed", async ({ page }) =>
  page.evaluate(() => {
    document.documentElement.removeAttribute("dir");
    document.body.removeAttribute("dir");
  }),
);
When("the slider reconnects", async ({ slider }) =>
  slider.slider.evaluate((element) => {
    const parent = element.parentNode;
    if (!parent) throw new Error("Slider has no parent.");
    element.remove();
    parent.appendChild(element);
  }),
);
When("the slider scope's direction attribute is removed", async ({ page }) =>
  page.locator("#slider-direction-scope").evaluate((element) => element.removeAttribute("dir")),
);
When("the slider scope's CSS direction changes to {string}", async ({ page }, direction: string) =>
  page.locator("#slider-direction-scope").evaluate((element: HTMLElement, value) => {
    element.style.direction = value;
  }, direction),
);

Given("a slider with an invalid direction inside a right-to-left scope", ({ slider }) => {
  slider.single();
  slider.html = `<div dir="rtl"><div id="slider-direction-scope" dir="invalid">${slider.html}</div></div>`;
});

When("the slider moves to a right-to-left scope", async ({ slider }) =>
  slider.slider.evaluate((element) => {
    const parent = document.createElement("div");
    parent.dir = "rtl";
    document.body.append(parent);
    parent.append(element);
  }),
);

Given("a slider in a shadow slot", ({ slider }) => {
  slider.single();
  slider.html = `<div id="slider-shadow-host">${slider.html}</div>`;
});
When("the application creates the slider shadow slot", async ({ page }) =>
  page.locator("#slider-shadow-host").evaluate((element) => {
    const parent = element.parentNode;
    if (!parent) throw new Error("Slider shadow host has no parent.");
    element.remove();
    const root = element.attachShadow({ mode: "open" });
    root.innerHTML = '<div id="direction-scope" dir="rtl"><slot></slot></div>';
    parent.append(element);
  }),
);
When("the slider shadow slot direction changes to {string}", async ({ page }, direction: string) =>
  page.locator("#slider-shadow-host").evaluate((element, value) => {
    const scope = element.shadowRoot?.querySelector("#direction-scope");
    if (!scope) throw new Error("Slider shadow direction scope is missing.");
    scope.setAttribute("dir", value);
  }, direction),
);
