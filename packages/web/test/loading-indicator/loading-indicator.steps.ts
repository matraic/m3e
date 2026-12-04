import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";

import { expect, test as componentTest } from "../fixtures";
import { LoadingIndicatorHarness } from "./loading-indicator.harness";

export const test = mergeTests(componentTest, bddTest).extend<{
  loadingIndicator: LoadingIndicatorHarness;
}>({
  loadingIndicator: async ({ page, render }, use) => use(new LoadingIndicatorHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("a loading indicator with attributes {string}", ({ loadingIndicator }, attributes: string) =>
  loadingIndicator.prepare(attributes),
);
When("the loading indicator renders", async ({ loadingIndicator }) => loadingIndicator.render());
Then("the loading indicator is a progressbar named {string}", async ({ loadingIndicator }, name: string) =>
  expect(loadingIndicator.page.getByRole("progressbar", { name, exact: true })).toBeVisible(),
);
Then(
  "the loading indicator has minimum {int} and maximum {int}",
  async ({ loadingIndicator }, minimum: number, maximum: number) => {
    await expect(loadingIndicator.progressbar).toHaveAttribute("aria-valuemin", String(minimum));
    await expect(loadingIndicator.progressbar).toHaveAttribute("aria-valuemax", String(maximum));
  },
);
Then("the loading indicator has no current value", async ({ loadingIndicator }) =>
  expect(loadingIndicator.progressbar).not.toHaveAttribute("aria-valuenow"),
);
Then("the visual indicator is hidden from assistive technology", async ({ loadingIndicator }) =>
  expect(loadingIndicator.indicator.locator(".container")).toHaveAttribute("aria-hidden", "true"),
);
Then("the loading indicator is not displayed", async ({ loadingIndicator }) =>
  expect(loadingIndicator.indicator).toHaveCSS("display", "none"),
);
Then("the variant is {string}", async ({ loadingIndicator }, variant: string) =>
  expect
    .poll(() => loadingIndicator.indicator.evaluate((element, v) => element.matches(`:state(--${v})`), variant))
    .toBe(true),
);
Then("the loading indicator is {int}px wide", async ({ loadingIndicator }, width: number) =>
  expect(loadingIndicator.indicator).toHaveCSS("width", `${width}px`),
);
Then("the container background is {string}", async ({ loadingIndicator }, color: string) =>
  expect(loadingIndicator.indicator.locator(".container")).toHaveCSS("background-color", color),
);
Then("the active indicator color is {string}", async ({ loadingIndicator }, color: string) =>
  expect(loadingIndicator.indicator.locator(".active-indicator")).toHaveCSS("background-color", color),
);
Then("the variant attribute is not {string}", async ({ loadingIndicator }, variant: string) =>
  expect(loadingIndicator.indicator).not.toHaveAttribute("variant", variant),
);

Given("a loading indicator", ({ loadingIndicator }) => loadingIndicator.prepare());
When("the application sets the variant to {string}", async ({ loadingIndicator }, variant: string) =>
  loadingIndicator.setAttribute("variant", variant),
);

Given("the user has forced colors enabled", async ({ page }) => page.emulateMedia({ forcedColors: "active" }));
Then("the active indicator uses the system text color", async ({ loadingIndicator }) =>
  expect.poll(() => loadingIndicator.forcedActiveIndicatorUsesCanvasText()).toBe(true),
);

Then("the loading indicator is animating", async ({ loadingIndicator }) => loadingIndicator.expectAnimating(true));
Then("the loading indicator is not animating", async ({ loadingIndicator }) => loadingIndicator.expectAnimating(false));
When("the application sets the pull progress to {float}", async ({ loadingIndicator }, progress: number) =>
  loadingIndicator.setPullProgress(progress),
);
When("the application removes the pull progress", async ({ loadingIndicator }) =>
  loadingIndicator.indicator.evaluate((element) => element.removeAttribute("pull-progress")),
);
When("the application clears the pull progress property", async ({ loadingIndicator }) =>
  loadingIndicator.setPullProgress(null),
);
Then("the indicator is rotated {int} degrees", async ({ loadingIndicator }, degrees: number) =>
  expect.poll(() => loadingIndicator.rotation()).toBe(degrees),
);
When("the application sets the pull progress attribute to {string}", async ({ loadingIndicator }, value: string) =>
  loadingIndicator.setAttribute("pull-progress", value),
);
When("the application sets the pull progress to infinity", async ({ loadingIndicator }) =>
  loadingIndicator.setPullProgress(Infinity),
);
Then("the pull progress attribute is {string}", async ({ loadingIndicator }, value: string) =>
  expect(loadingIndicator.indicator).toHaveAttribute("pull-progress", value),
);
Then("the loading indicator has no pull progress attribute", async ({ loadingIndicator }) =>
  expect(loadingIndicator.indicator).not.toHaveAttribute("pull-progress"),
);

Given("the loading indicator user prefers reduced motion", async ({ page }) =>
  page.emulateMedia({ reducedMotion: "reduce" }),
);
Then(
  "the indicator morphs through {int} shapes over {int} ms",
  async ({ loadingIndicator }, shapes: number, duration: number) => {
    const morph = await loadingIndicator.animation("clipPath", "active-indicator");
    expect(morph.duration).toBe(duration);
    expect(morph.offsets).toHaveLength(shapes + 1);
    morph.offsets.forEach((offset, i) => expect(offset).toBeCloseTo(i / shapes, 4));
  },
);
Then("the indicator turns a quarter turn every {int} ms", async ({ loadingIndicator }, step: number) => {
  const rotation = await loadingIndicator.animation("transform", "active-indicator");
  expect(rotation.duration).toBe(step * 4);
  expect(rotation.transforms).toEqual([
    "rotate(0deg)",
    "rotate(90deg)",
    "rotate(180deg)",
    "rotate(270deg)",
    "rotate(360deg)",
  ]);
  rotation.offsets.forEach((offset, i) => expect(offset).toBeCloseTo(i / 4, 4));
});
Then("the indicator spins once every {int} ms at a constant speed", async ({ loadingIndicator }, duration: number) => {
  const spin = await loadingIndicator.animation("transform", "active-indicator-wrapper");
  expect(spin.duration).toBe(duration);
  expect(spin.transforms).toEqual(["rotate(0deg)", "rotate(360deg)"]);
  expect(spin.easing).toBe("linear");
});
Then("each morph step peaks at about {float} of its distance", async ({ loadingIndicator }, peak: number) => {
  const stops = await loadingIndicator.morphEasingStops();
  expect(stops.length).toBeGreaterThan(2);
  expect(Math.max(...stops.map((stop) => stop.value))).toBeCloseTo(peak, 3);
});
Then(
  "each morph step jumps to its target at {int} of {int} ms",
  async ({ loadingIndicator }, at: number, step: number) => {
    const stops = await loadingIndicator.morphEasingStops();
    const jump = stops.findIndex(
      (stop, i) => i > 0 && stop.value === 1 && stops[i - 1].value > 1 && stop.input === stops[i - 1].input,
    );
    expect(jump).toBeGreaterThan(0);
    expect(stops[jump].input).toBeCloseTo((at / step) * 100, 1);
    expect(stops.slice(jump).every((stop) => stop.value === 1)).toBe(true);
  },
);
Then("the painted shape reaches its target before the next morph", async ({ loadingIndicator }) =>
  loadingIndicator.expectPaintedMorphSettled(),
);
Then("the indicator preserves its resting shape size with room for overshoot", async ({ loadingIndicator }) => {
  const resting = await loadingIndicator.polygonBoundsAt(Array.from({ length: 7 }, (_, step) => step * 650));
  resting.forEach((bounds) =>
    expect(Math.max(bounds.maxX - bounds.minX, bounds.maxY - bounds.minY)).toBeCloseTo(30 * 0.842, 1),
  );
  const overshooting = await loadingIndicator.polygonBoundsAt(Array.from({ length: 7 }, (_, step) => step * 650 + 278));
  expect(
    overshooting.some((bounds) => {
      const insetX = (bounds.width - 30 * 0.842) / 2;
      const insetY = (bounds.height - 30 * 0.842) / 2;
      return (
        bounds.minX < insetX ||
        bounds.minY < insetY ||
        bounds.maxX > bounds.width - insetX ||
        bounds.maxY > bounds.height - insetY
      );
    }),
  ).toBe(true);
  overshooting.forEach((bounds) => {
    expect(bounds.minX).toBeGreaterThanOrEqual(0);
    expect(bounds.minY).toBeGreaterThanOrEqual(0);
    expect(bounds.maxX).toBeLessThanOrEqual(bounds.width);
    expect(bounds.maxY).toBeLessThanOrEqual(bounds.height);
  });
});
Then("the uncontained indicator paints its overshoot beyond the host", async ({ loadingIndicator }) =>
  expect(await loadingIndicator.paintsOutsideHost()).toBe(true),
);
Then("each morph step eases with {string}", async ({ loadingIndicator }, easing: string) =>
  expect(loadingIndicator.indicator.locator(".active-indicator")).toHaveCSS("animation-timing-function", easing),
);

Given("a synchronized loading indicator", ({ loadingIndicator }) =>
  loadingIndicator.prepare('id="first" synchronized'),
);
When("another loading indicator is added later", async ({ loadingIndicator }) =>
  loadingIndicator.addSynchronizationPeer(false),
);
Then("the indicators animate independently", async ({ loadingIndicator }) =>
  loadingIndicator.expectSynchronization(false),
);
When("synchronization is enabled on the other indicator", async ({ loadingIndicator }) =>
  loadingIndicator.setPeerSynchronized(true),
);
Then("the indicators animate in sync", async ({ loadingIndicator }) => loadingIndicator.expectSynchronization(true));
When("synchronization is disabled on the other indicator", async ({ loadingIndicator }) =>
  loadingIndicator.setPeerSynchronized(false),
);
When("the other indicator is hidden and shown again", async ({ loadingIndicator }) =>
  loadingIndicator.hideAndShowPeer(),
);

When("another synchronized loading indicator is added later", async ({ loadingIndicator }) =>
  loadingIndicator.addSynchronizationPeer(true),
);
When("the other indicator moves offscreen and back", async ({ loadingIndicator }) =>
  loadingIndicator.hideAndShowPeer(true),
);
When("the other indicator enters and exits pull-to-refresh", async ({ loadingIndicator }) =>
  loadingIndicator.pullAndReleasePeer(),
);
When("the other indicator is reconnected", async ({ loadingIndicator }) => loadingIndicator.reconnectPeer());

Given("a loading indicator in a pull target with a vertical pan gesture", ({ loadingIndicator }) =>
  loadingIndicator.preparePullTarget(),
);
When("the application tracks the pan gesture as pull progress", async ({ loadingIndicator }) =>
  loadingIndicator.trackPanGesture(),
);
When("the user drags down {int}px on the pull target", async ({ loadingIndicator }, distance: number) =>
  loadingIndicator.dragDown(distance),
);
Then("the pull progress is about {float}", async ({ loadingIndicator }, progress: number) =>
  expect
    .poll(async () => Number(await loadingIndicator.indicator.getAttribute("pull-progress")))
    .toBeCloseTo(progress, 1),
);
When("the user releases the pull target", async ({ page }) => page.mouse.up());
When("the pull gesture is canceled", async ({ loadingIndicator }) => loadingIndicator.cancelPull());

When("the application moves the loading indicator", async ({ loadingIndicator }) => loadingIndicator.reconnect());

Then("the loading indicator animations are paused", async ({ loadingIndicator }) =>
  loadingIndicator.expectAnimationState("paused"),
);
When("the loading indicator visibility becomes {string}", async ({ loadingIndicator }, visibility: string) =>
  loadingIndicator.setVisibility(visibility),
);
Then("the loading indicator animations are running", async ({ loadingIndicator }) =>
  loadingIndicator.expectAnimationState("running"),
);
