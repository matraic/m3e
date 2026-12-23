import type { M3eToolbarElement } from "@m3e/web/toolbar";
import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";

import { expect, test as componentTest } from "../fixtures";
import { setSurroundingDirection } from "../directionality";
import { floatingToolbarFixture, ToolbarEdge, ToolbarHarness, toolbarFixture } from "./toolbar.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ toolbar: ToolbarHarness }>({
  toolbar: async ({ page, render }, use) => use(new ToolbarHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("a toolbar with three actions", ({ toolbar }) => {
  toolbar.markup = toolbarFixture();
});
When("the toolbar renders", async ({ toolbar }) => toolbar.show());
Then("the toolbar is visible with role {string}", async ({ page, toolbar }, role: string) => {
  expect(role).toBe("toolbar");
  await expect(page.getByRole("toolbar")).toBeVisible();
  await expect(toolbar.toolbar).toHaveAttribute("role", role);
});
Then("the toolbar defaults to standard, square, and not elevated", async ({ toolbar }) =>
  expect(
    await toolbar.toolbar.evaluate((element: M3eToolbarElement) => [element.variant, element.shape, element.elevated]),
  ).toEqual(["standard", "square", false]),
);
When("the application sets the toolbar vertical", async ({ toolbar }) => toolbar.setVertical(true));
Then("the toolbar exposes vertical orientation", async ({ toolbar }) => {
  await expect(toolbar.toolbar).toHaveAttribute("aria-orientation", "vertical");
  await expect(toolbar.toolbar).toHaveAttribute("vertical", "");
});
When("the application sets the toolbar horizontal", async ({ toolbar }) => toolbar.setVertical(false));
Then("the toolbar does not expose vertical orientation", async ({ toolbar }) =>
  expect(toolbar.toolbar).not.toHaveAttribute("aria-orientation", "vertical"),
);

Given("a toolbar with attributes {string}", ({ toolbar }, attrs: string) => {
  toolbar.markup = toolbarFixture(attrs);
});
Then("the toolbar reflects its vibrant rounded elevated appearance", async ({ toolbar }) => {
  await expect(toolbar.toolbar).toHaveAttribute("variant", "vibrant");
  await expect(toolbar.toolbar).toHaveAttribute("shape", "rounded");
  await expect(toolbar.toolbar).toHaveAttribute("elevated", "");
  expect(await toolbar.toolbar.evaluate((element) => element.matches(":state(--vibrant):state(--rounded)"))).toBe(true);
});
Then("the toolbar elevation level is {string}", async ({ toolbar }, level: string) =>
  expect(toolbar.toolbar.locator("m3e-elevation").first()).toHaveAttribute("level", level),
);
When("the application elevates the toolbar", async ({ toolbar }) =>
  toolbar.toolbar.evaluate((element: M3eToolbarElement) => {
    element.elevated = true;
  }),
);
Then("the toolbar reflects its default variant and shape", async ({ toolbar }) => {
  await expect(toolbar.toolbar).toHaveAttribute("variant", "standard");
  await expect(toolbar.toolbar).toHaveAttribute("shape", "square");
});

Given("a toolbar named {string} with three actions", ({ toolbar }, name: string) => {
  toolbar.markup = toolbarFixture(`aria-label="${name}"`);
});
Then("the toolbar is named {string}", async ({ page }, name: string) =>
  expect(page.getByRole("toolbar", { name, exact: true })).toBeVisible(),
);
Then("the toolbar exposes the actions {string}", async ({ toolbar }, names: string) => {
  for (const name of names.split(", ")) await expect(toolbar.action(name)).toBeVisible();
});

Then("toolbar action tab indexes are {string}", async ({ toolbar }, indexes: string) =>
  expect
    .poll(() => toolbar.actions.evaluateAll((items) => items.map((item) => item.getAttribute("tabindex"))))
    .toEqual(indexes.split(", ")),
);
When("the user focuses toolbar action {string}", async ({ toolbar }, name: string) => toolbar.action(name).focus());
When("the user presses {string} in the toolbar", async ({ page }, key: string) => page.keyboard.press(key));
Then("toolbar action {string} is focused", async ({ toolbar }, name: string) =>
  expect(toolbar.action(name)).toBeFocused(),
);

Given("a vertical toolbar with direction {string}", ({ toolbar }, direction: string) => {
  toolbar.markup = toolbarFixture("vertical");
  toolbar.direction = direction;
});
Given("a toolbar with direction {string}", ({ toolbar }, direction: string) => {
  toolbar.markup = toolbarFixture();
  toolbar.direction = direction;
});
When("the surrounding toolbar direction changes to {string}", async ({ toolbar }, direction: string) =>
  setSurroundingDirection(toolbar.toolbar, direction),
);
When("the user clicks toolbar action {string}", async ({ toolbar }, name: string) => toolbar.action(name).click());

Given("a toolbar with its first action disabled", ({ toolbar }) => {
  toolbar.markup = toolbarFixture("", "One");
});
Then("toolbar action {string} is a tab stop", async ({ toolbar }, name: string) =>
  expect(toolbar.action(name)).toHaveAttribute("tabindex", "0"),
);
Then("toolbar action {string} is disabled", async ({ toolbar }, name: string) =>
  expect(toolbar.action(name)).toBeDisabled(),
);
Given("a toolbar with its second action disabled", ({ toolbar }) => {
  toolbar.markup = toolbarFixture("", "Two");
});

When("the application adds toolbar action {string}", async ({ toolbar }, name: string) =>
  toolbar.toolbar.evaluate((element, label) => {
    const action = document.createElement("m3e-icon-button");
    action.setAttribute("aria-label", label);
    element.append(action);
  }, name),
);

When("the application reconnects the toolbar", async ({ toolbar }) =>
  toolbar.toolbar.evaluate((element) => {
    const parent = element.parentElement;
    if (!parent) throw new Error("Toolbar parent is missing.");
    element.remove();
    parent.append(element);
  }),
);
When("the application changes toolbar direction to {string}", async ({ page }, direction: string) =>
  page.evaluate((value) => {
    document.documentElement.dir = value;
  }, direction),
);

Given("a floating toolbar attached to a scroll container without a scroll behavior", async ({ toolbar }) => {
  toolbar.markup = floatingToolbarFixture();
});
Given("a floating toolbar in {string} mode", async ({ toolbar }, mode: string) => {
  toolbar.markup = floatingToolbarFixture(`scroll-behavior="${mode}"`);
});
Given(
  "a floating toolbar in {string} mode exiting toward {string} in a {string} document",
  async ({ toolbar }, mode: string, direction: string, dir: string) => {
    toolbar.markup = floatingToolbarFixture(`scroll-behavior="${mode}" exit-direction="${direction}"`);
    toolbar.direction = dir;
  },
);
Given("a floating toolbar with attributes {string}", async ({ toolbar }, attrs: string) => {
  toolbar.markup = floatingToolbarFixture(attrs);
});
Given(
  'a floating toolbar in {string} mode in a browser that supports "scrollend"',
  async ({ toolbar }, mode: string) => {
    test.skip(!(await toolbar.supportsScrollEnd()), "scrollend is not supported");
    toolbar.markup = floatingToolbarFixture(`scroll-behavior="${mode}"`);
  },
);
Given("the user prefers {word} {word} while using the toolbar", async ({ page }, first: string, second: string) => {
  const preference = `${first} ${second}`;
  if (preference === "reduced motion") await page.emulateMedia({ reducedMotion: "reduce" });
  else if (preference === "forced colors") await page.emulateMedia({ forcedColors: "active" });
  else throw new Error(`Unknown preference: ${preference}`);
});

When("the floating toolbar renders", async ({ toolbar }) => toolbar.showAttached());
When(
  "the user scrolls the toolbar's container {word} by {int} pixels without the scroll ending",
  async ({ toolbar }, direction: string, pixels: number) => {
    await toolbar.suppressScrollEnd();
    await toolbar.scrollBy(direction === "up" ? -pixels : pixels);
  },
);
When(
  "the user scrolls the toolbar's container down by {int}% of its exit distance and scrolling ends",
  async ({ toolbar }, percent: number) =>
    toolbar.scrollBy(Math.round(((await toolbar.exitDistance("bottom")) * percent) / 100), true),
);
When(
  "the user scrolls the toolbar's container down by {int}% of its exit distance and the settle is paused at its start",
  async ({ toolbar }, percent: number) =>
    toolbar.scrollAndPauseSettle(Math.round(((await toolbar.exitDistance("bottom")) * percent) / 100), 0),
);
When(
  "the user scrolls the toolbar's container down by {int}% of its exit distance and the settle is paused half way",
  async ({ toolbar }, percent: number) =>
    toolbar.scrollAndPauseSettle(Math.round(((await toolbar.exitDistance("bottom")) * percent) / 100)),
);
When("the application sets the toolbar scroll behavior to {string}", async ({ toolbar }, value: string) =>
  toolbar.toolbar.evaluate(async (element: M3eToolbarElement, value) => {
    element.scrollBehavior = value as M3eToolbarElement["scrollBehavior"];
    await element.updateComplete;
  }, value),
);
When("the application makes the toolbar inert", async ({ toolbar }) =>
  toolbar.toolbar.evaluate((element: M3eToolbarElement) => {
    element.inert = true;
  }),
);

Then("the toolbar has moved {int} pixels toward the {string} edge", async ({ toolbar }, pixels: number, edge: string) =>
  expect(await toolbar.offsetToward(edge as ToolbarEdge)).toBeCloseTo(pixels, 0),
);
Then(
  "the toolbar has moved {int}% of its exit distance toward the {string} edge",
  async ({ toolbar }, percent: number, edge: string) =>
    expect(await toolbar.offsetToward(edge as ToolbarEdge)).toBeCloseTo(
      Math.round(((await toolbar.exitDistance(edge as ToolbarEdge)) * percent) / 100),
      0,
    ),
);
Then(
  "the toolbar is {int} pixels short of its exit distance toward the {string} edge",
  async ({ toolbar }, pixels: number, edge: string) =>
    expect(await toolbar.offsetToward(edge as ToolbarEdge)).toBeCloseTo(
      (await toolbar.exitDistance(edge as ToolbarEdge)) - pixels,
      0,
    ),
);
Then("the toolbar is fully outside its container past the {string} edge", async ({ toolbar }, edge: string) =>
  expect(await toolbar.offsetToward(edge as ToolbarEdge)).toBeCloseTo(
    await toolbar.exitDistance(edge as ToolbarEdge),
    0,
  ),
);
Then(
  "the toolbar is fully outside its container past the {string} edge without an animation",
  async ({ toolbar }, edge: string) => {
    expect(await toolbar.toolbar.evaluate((element) => element.getAnimations().length)).toBe(0);
    expect(await toolbar.offsetToward(edge as ToolbarEdge)).toBeCloseTo(
      await toolbar.exitDistance(edge as ToolbarEdge),
      0,
    );
  },
);
Then("the toolbar has no {string} attribute", async ({ toolbar }, name: string) =>
  expect(toolbar.toolbar).not.toHaveAttribute(name),
);
Then("the toolbar is inert", async ({ toolbar }) =>
  expect(await toolbar.toolbar.evaluate((element: HTMLElement) => element.inert)).toBe(true),
);
Then("the toolbar is not inert", async ({ toolbar }) =>
  expect(await toolbar.toolbar.evaluate((element: HTMLElement) => element.inert)).toBe(false),
);
Then(
  "the toolbar scroll behavior is {string} and its exit direction is {string}",
  async ({ toolbar }, behavior: string, direction: string) =>
    expect(
      await toolbar.toolbar.evaluate((element: M3eToolbarElement) => [element.scrollBehavior, element.exitDirection]),
    ).toEqual([behavior, direction]),
);
Then(
  "the toolbar is {int} pixels closer to its resting place than where the settle was paused",
  async ({ toolbar }, pixels: number) => {
    expect(toolbar.pausedOffset).toBeGreaterThan(0);
    expect(await toolbar.offsetToward("bottom")).toBeCloseTo(toolbar.pausedOffset - pixels, 0);
  },
);
Then("the toolbar settles in its resting place", async ({ toolbar }) =>
  expect.poll(() => toolbar.offsetToward("bottom")).toBeCloseTo(0, 0),
);
Then("the toolbar settles fully outside its container", async ({ toolbar }) => {
  const distance = await toolbar.exitDistance("bottom");
  await expect.poll(() => toolbar.offsetToward("bottom")).toBeCloseTo(distance, 0);
});
Then("the toolbar settles using the {string} token", async ({ toolbar }, token: string) => {
  const [actual, expected] = await toolbar.toolbar.evaluate((element, token) => {
    const probe = document.createElement("div");
    probe.style.transition = `translate var(${token})`;
    document.body.append(probe);
    const read = (target: Element) => {
      const style = getComputedStyle(target);
      return [style.transitionProperty, style.transitionDuration, style.transitionTimingFunction];
    };
    const result = [read(element), read(probe)];
    probe.remove();
    return result;
  }, token);
  expect(expected[1]).not.toBe("0s");
  expect(actual).toEqual(expected);
});
