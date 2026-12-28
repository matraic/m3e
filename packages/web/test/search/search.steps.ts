import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";

import { expect, test as componentTest } from "../fixtures";
import { SearchHarness } from "./search.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ search: SearchHarness }>({
  search: async ({ page, render }, use) => use(new SearchHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("a clearable search bar using French translations", ({ search }) => {
  search.prepareBar('lang="fr" clearable');
  search.term = "fruit";
});
When("the localized search renders", async ({ search }) =>
  search.render("globalThis.registerSearchTranslations = registerTranslations;"),
);
Then(
  "the search bar clear button is labelled {string} in language {string}",
  async ({ search }, label: string, lang: string) => {
    const button = search.host.locator("m3e-icon-button");
    await expect(button).toHaveAttribute("aria-label", label);
    await expect(button).toHaveAttribute("lang", lang);
  },
);
When("French search bar translations are registered", async ({ page }) =>
  page.evaluate(() => {
    const register = (
      globalThis as typeof globalThis & {
        registerSearchTranslations: (locale: string, messages: { searchBar: { clear: string } }) => void;
      }
    ).registerSearchTranslations;
    register("fr", { searchBar: { clear: "Effacer la barre" } });
  }),
);
When("the search bar clear label is overridden", async ({ search }) =>
  search.host.evaluate((host) => host.setAttribute("clear-label", "Autre")),
);
Then(
  "the search bar clear button is labelled {string} without an explicit language",
  async ({ search }, label: string) => {
    const button = search.host.locator("m3e-icon-button");
    await expect(button).toHaveAttribute("aria-label", label);
    await expect(button).not.toHaveAttribute("lang");
  },
);
When("the search bar clear label override is removed", async ({ search }) =>
  search.host.evaluate((host) => host.removeAttribute("clear-label")),
);

Given("a search view using language {string}", ({ search }, language: string) =>
  search.prepareView(`lang="${language}"`),
);
Then(
  /^the (leading|trailing) search button is labelled "([^"]*)" in language "([^"]*)"$/,
  async ({ search }, position: string, label: string, language: string) => {
    const button = position === "leading" ? search.leadingButton : search.trailingButton;
    await expect(button).toHaveAttribute("aria-label", label);
    await expect(button).toHaveAttribute("lang", language);
  },
);
When("French search view translations are registered", async ({ page }) =>
  page.evaluate(() => {
    const register = (
      globalThis as typeof globalThis & {
        registerSearchTranslations: (
          locale: string,
          messages: { searchView: { clear: string; close: string } },
        ) => void;
      }
    ).registerSearchTranslations;
    register("fr", { searchView: { clear: "Effacer", close: "Fermer" } });
  }),
);
When("the user focuses the search input", async ({ search }) => search.input.focus());
When("the user types {string} in the search input", async ({ search }, text: string) => search.input.fill(text));
When("the search view label {string} is set to {string}", async ({ search }, name: string, value: string) =>
  search.host.evaluate((host, label) => host.setAttribute(label.name, label.value), { name, value }),
);
Then(
  /^the (leading|trailing) search button is labelled "([^"]*)" without an explicit language$/,
  async ({ search }, position: string, label: string) => {
    const button = position === "leading" ? search.leadingButton : search.trailingButton;
    await expect(button).toHaveAttribute("aria-label", label);
    await expect(button).not.toHaveAttribute("lang");
  },
);
When("the search view label {string} is removed", async ({ search }, name: string) =>
  search.host.evaluate((host, attribute) => host.removeAttribute(attribute), name),
);
When("the search view language changes to {string}", async ({ search }, language: string) =>
  search.host.evaluate((host, value) => host.setAttribute("lang", value), language),
);

Given("a search bar", ({ search }) => search.prepareBar(""));
Given("a clearable search bar labelled {string}", ({ search }, label: string) =>
  search.prepareBar(`clearable clear-label="${label}"`),
);
When("the search renders", async ({ search }) => search.render());
Then("the search input is exposed as a searchbox named {string}", async ({ search }, name: string) =>
  expect(search.page.getByRole("searchbox", { name })).toBeVisible(),
);
Then("the search input has input mode {string}", async ({ search }, mode: string) =>
  expect(search.input).toHaveAttribute("inputmode", mode),
);

When("the user clicks the empty space of the search bar", async ({ search }) =>
  search.host.click({ position: { x: 150, y: 20 } }),
);
Then("the search input is focused", async ({ search }) => expect(search.input).toBeFocused());

When("the application replaces the search input", async ({ search }) => search.replaceInput());
Then("the {string} search button is visible", async ({ search }, name: string) =>
  expect(search.button(name)).toBeVisible(),
);

Then("the {string} search button is hidden", async ({ search }, name: string) =>
  expect(search.button(name)).toBeHidden(),
);
When("the user empties the search input", async ({ search }) => search.input.fill(""));

When("the search records the events {string}", async ({ search }, types: string) =>
  search.recordEvents(types.split(",")),
);
When("the application sets the search input value to {string}", async ({ search }, value: string) =>
  search.input.evaluate((input: HTMLInputElement, value) => (input.value = value), value),
);
Then("the search events are {string}", async ({ search }, events: string) =>
  expect.poll(() => search.events()).toBe(events),
);

When("the application moves the search input to another clearable bar", async ({ search, page }) => {
  await search.host.evaluate((bar) => {
    const other = document.createElement("m3e-search-bar");
    other.setAttribute("clearable", "");
    other.setAttribute("clear-label", "Other clear");
    bar.after(other);
    other.append(bar.querySelector("input")!);
  });
  await expect(page.locator("m3e-search-bar").nth(1).getByRole("searchbox")).toBeVisible();
});
When("the application sets the moved search input value to {string}", async ({ page }, value: string) =>
  page
    .locator("m3e-search-bar")
    .nth(1)
    .locator("input")
    .evaluate((input: HTMLInputElement, value) => (input.value = value), value),
);
When("the application adds a replacement input to the original search bar", async ({ page }) => {
  await page.locator("m3e-search-bar").first().evaluate((bar) => {
    const input = document.createElement("input");
    input.slot = "input";
    input.ariaLabel = "Replacement";
    bar.append(input);
  });
  await expect(page.getByRole("searchbox", { name: "Replacement" })).toBeVisible();
});

Then("the search has no buttons", async ({ search }) => expect(search.page.getByRole("button")).toHaveCount(0));

When("the user activates the {string} search button", async ({ search }, name: string) => search.button(name).click());
Then("the search input is empty", async ({ search }) => expect(search.input).toHaveValue(""));

When("the application clears the search", async ({ search }) => search.clear());

Given("a search view", ({ search }) => search.prepareView(""));
Then("the search input has popup {string}", async ({ search }, popup: string) =>
  expect(search.input).toHaveAttribute("aria-haspopup", popup),
);

Then("the search view is closed", async ({ search }) => expect(search.host).not.toHaveAttribute("open"));
Then("the search results are hidden", async ({ search }) => expect(search.results).toBeHidden());
Then("the search has no dialog", async ({ search }) => expect(search.dialog).toHaveCount(0));

Given("a search view that is open", ({ search }) => search.prepareView("open"));
Then("the search view has a dialog", async ({ search }) => expect(search.dialog).toBeVisible());
Then("the search results are visible", async ({ search }) => expect(search.results).toBeVisible());
Then("the content outside the search view is inert", async ({ search }) =>
  expect.poll(() => search.isOutsideInert()).toBe(true),
);

Then("the search text {string} is visible", async ({ search }, text: string) =>
  expect(search.page.getByText(text)).toBeVisible(),
);
Then("the search text {string} is hidden", async ({ search }, text: string) =>
  expect(search.page.getByText(text)).toBeHidden(),
);
Given("a search view that hides its search icon", ({ search }) => search.prepareView("hide-search-icon"));
Then("the search icon is hidden", async ({ search }) => expect(search.page.locator(".search-icon")).toHaveCount(0));

Then("the search view is open", async ({ search }) => expect(search.host).toHaveAttribute("open", ""));

When("the application dispatches an input event on the search input", async ({ search }) => search.dispatchInput());

When("the user presses {string} in the search view", async ({ search }, key: string) => search.press(key));
When("the user clicks the search input", async ({ search }) => search.input.click());

When("the user focuses the {string} search button", async ({ search }, name: string) =>
  search.button(name).first().focus(),
);

When("the user activates the leading search button", async ({ search }) => search.leadingButton.click());

Then("the content outside the search view is not inert", async ({ search }) =>
  expect.poll(() => search.isOutsideInert()).toBe(false),
);
Then("the page scrolling is not locked", async ({ search }) => expect.poll(() => search.readOverflow()).toBe(""));

When("the application sets the search mode to {string}", async ({ search }, mode: string) => search.setMode(mode));

When("the search view finishes opening", async ({ search }) => expect(search.results).toBeVisible());

When("the application cancels the search toggle to {string}", async ({ search }, state: string) =>
  search.cancelToggleTo(state),
);

When("the user types {string} one key at a time in the search input", async ({ search }, text: string) =>
  search.input.pressSequentially(text),
);

Given("a search view whose input starts with {string}", ({ search }, term: string) => {
  search.prepareView("");
  search.term = term;
});

Then("the trailing search button is named {string}", async ({ search }, name: string) =>
  expect(search.trailingButton).toHaveAttribute("aria-label", name),
);
When("the user activates the trailing search button", async ({ search }) => search.trailingButton.click());

Given(
  "a search view with the clear label {string} and the close label {string}",
  ({ search }, clear: string, close: string) => search.prepareView(`clear-label="${clear}" close-label="${close}"`),
);

Given(/^(normal|reduced) motion for the search$/, async ({ search }, motion: string) =>
  search.page.emulateMedia({ reducedMotion: motion === "reduced" ? "reduce" : "no-preference" }),
);
When("the search transitions settle", async ({ search }) => search.page.waitForTimeout(600));
When("the application closes and immediately reopens the search view", async ({ search }) =>
  search.setOpenSequence([false, true]),
);
When("the application closes the search view", async ({ search }) => search.setOpenSequence([false]));
Then("the search view popover is closed", async ({ search }) =>
  expect(search.host.locator(".view:popover-open")).toHaveCount(0),
);

When("the application opens and immediately closes the search view", async ({ search }) =>
  search.setOpenSequence([true, false]),
);

When(
  /^the application closes the search view and reopens it in (docked|fullscreen) mode$/,
  async ({ search }, mode: "docked" | "fullscreen") => search.reopenInMode(mode),
);
Then("the search view reports the current mode {string}", async ({ search }, mode: string) =>
  expect.poll(() => search.currentMode()).toBe(mode),
);
Then("the search results panel fills the viewport", async ({ search }) => {
  await expect.poll(async () => Math.abs((await search.readPanelSize()).width)).toBeLessThanOrEqual(2);
  await expect.poll(async () => Math.abs((await search.readPanelSize()).height)).toBeLessThanOrEqual(2);
});

When("focus leaves the search view", async ({ search }) => search.blurFocus());

Given(/^the page reads (left to right|right to left)$/, ({ search }, direction: string) => {
  search.direction = direction === "left to right" ? "ltr" : "rtl";
});
Then("the search results panel is aligned with the bar", async ({ search }) => {
  await expect.poll(async () => (await search.readPanelAlignment()).start).toBeLessThanOrEqual(2);
  await expect.poll(async () => (await search.readPanelAlignment()).end).toBeLessThanOrEqual(2);
});
Given("a search view that is open in local right-to-left direction", ({ search }) =>
  search.prepareView('open dir="rtl"'),
);
When("the search view direction changes to {string}", async ({ search }, direction: string) =>
  search.host.evaluate((host, value) => host.setAttribute("dir", value), direction),
);

Then("the page scrolling is locked", async ({ search }) => expect.poll(() => search.readOverflow()).toBe("hidden"));

Given("a fullscreen search view", ({ search }) => search.prepareView('mode="fullscreen"'));

Given("a fullscreen search view that is open", ({ search }) => search.prepareView('mode="fullscreen" open'));
When("the application closes, reopens, and closes the search view", async ({ search }) =>
  search.setOpenSequence([false, true, false]),
);

Given("a search view with mode {string}", ({ search }, mode: string) => search.prepareView(`mode="${mode}"`));

Given("a viewport {int} pixels wide", async ({ search }, width: number) =>
  search.page.setViewportSize({ width, height: 720 }),
);

Given("a search view with mode {string} that is open", ({ search }, mode: string) =>
  search.prepareView(`mode="${mode}" open`),
);
When("the search viewport becomes {int} pixels wide", async ({ search }, width: number) =>
  search.page.setViewportSize({ width, height: 720 }),
);

When("the application moves the search view", async ({ search }) => search.moveAway());
