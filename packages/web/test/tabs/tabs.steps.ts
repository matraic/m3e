import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";
import type { M3eTabsElement } from "@m3e/web/tabs";

import { expect, test as componentTest } from "../fixtures";
import { TabsHarness } from "./tabs.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ tabs: TabsHarness }>({
  tabs: async ({ page, render }, use) => use(new TabsHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("overflowing tabs using French", ({ tabs }) => {
  tabs.attributes.set("lang", "fr-CA");
  tabs.width = 200;
  tabs.count = 10;
});
When("the localized tabs render", async ({ tabs }) =>
  tabs.render("globalThis.registerSlideGroupTranslations = registerTranslations;"),
);
Then("the tabs paging button {string} uses language {string}", async ({ tabs }, name: string, lang: string) =>
  expect(tabs.group.getByRole("button", { name, exact: true })).toHaveAttribute("lang", lang),
);
When("French slide group translations are registered", async ({ page }) =>
  page.evaluate(() => {
    const register = (
      globalThis as typeof globalThis & {
        registerSlideGroupTranslations: (
          locale: string,
          messages: { slideGroup: { previousPage: string; nextPage: string } },
        ) => void;
      }
    ).registerSlideGroupTranslations;
    register("fr", { slideGroup: { previousPage: "Page précédente", nextPage: "Page suivante" } });
  }),
);
When("the tabs next page label is set to {string}", async ({ tabs }, name: string) =>
  tabs.setAttribute("next-page-label", name),
);
Then("the tabs paging button {string} has no explicit language", async ({ tabs }, name: string) =>
  expect(tabs.group.getByRole("button", { name, exact: true })).not.toHaveAttribute("lang"),
);
When("the tabs next page label is removed", async ({ tabs }) =>
  tabs.group.evaluate((element) => element.removeAttribute("next-page-label")),
);

Given("tabs with {string} initially selected", ({ tabs }, name: string) => {
  tabs.selected = ["Videos", "Photos", "Audio"].indexOf(name);
});
Given("the tabs attribute {string} is {string}", ({ tabs }, name: string, value: string) => {
  tabs.attributes.set(name, value);
});
When("the tabs component renders", async ({ tabs }) => tabs.render());
When("the application sets the tabs shape families", async ({ tabs }) =>
  tabs.group.evaluate((group) => {
    group.style.setProperty("--m3e-tabs-primary-active-indicator-shape-family", "bevel");
    group.style.setProperty("--m3e-tab-focus-ring-shape-family", "round");
  }),
);
Then("the primary tabs indicator has {string} corners", async ({ tabs }, radius: string) => {
  await expect(tabs.indicator).toHaveCSS("corner-shape", "superellipse(0)");
  await expect(tabs.indicator).toHaveCSS("border-radius", radius);
});
When("the application sets tabs {string} to {string}", async ({ tabs }, name: string, value: string) =>
  tabs.setAttribute(name, value),
);
Then("tab focus rings and state layers keep their own shapes", async ({ tabs }) => {
  for (const ring of await tabs.group.locator("m3e-tab .focus-ring").all()) {
    await expect(ring).toHaveCSS("corner-shape", "superellipse(1)");
    await expect(ring).toHaveCSS("border-radius", "16px");
  }
  await expect(tabs.group.locator("m3e-tab .state-layer").first()).toHaveCSS("border-radius", "0px");
});
Then("the secondary tabs indicator has square round-family corners", async ({ tabs }) => {
  await expect(tabs.indicator).toHaveCSS("corner-shape", "superellipse(1)");
  await expect(tabs.indicator).toHaveCSS("border-radius", "0px");
});

Given("a tabs component", ({ tabs }) => {
  tabs.selected = -1;
});
Then("the tabs expose a tablist and three tabs with panel relationships", async ({ tabs }) => {
  await expect(tabs.group.getByRole("tablist")).toBeVisible();
  await expect(tabs.tabs).toHaveCount(3);
  await expect(tabs.tab("Photos")).toHaveAttribute("aria-controls", "p2");
  await expect(tabs.panels.first()).toHaveAttribute("role", "tabpanel");
});

Then("the selected tab index is {int}", async ({ tabs }, index: number) => expect.poll(() => tabs.index()).toBe(index));
Then("only the tab named {string} is selected", async ({ tabs }, name: string) => {
  await expect(tabs.tab(name)).toHaveAttribute("aria-selected", "true");
  await expect(tabs.group.locator('m3e-tab[aria-selected="true"]')).toHaveCount(1);
  await expect(tabs.group.locator('m3e-tab[aria-selected="false"]')).toHaveCount((await tabs.tabs.count()) - 1);
});
When("the application records tab selection events", async ({ tabs }) => tabs.recordEvents());
When("the user clicks the tab named {string}", async ({ tabs }, name: string) => tabs.tab(name).click());
Then("only the panel named {string} is visible", async ({ tabs }, name: string) => {
  const id = await tabs.tab(name).getAttribute("aria-controls");
  for (const panel of await tabs.panels.all()) {
    if ((await panel.getAttribute("id")) === id) {
      await expect(panel).toBeVisible();
      await expect(panel).not.toHaveAttribute("inert");
    } else {
      await expect(panel).toBeHidden();
      await expect(panel).toHaveAttribute("inert", "");
    }
  }
});
Then("the tabs emit beforeinput, input, and change in order", async ({ tabs }) =>
  expect.poll(() => tabs.events()).toEqual(["beforeinput", "input", "change"]),
);

When("the application cancels activation of the tab named {string}", async ({ tabs }, name: string) =>
  tabs.tab(name).evaluate((tab) => tab.addEventListener("beforeinput", (event) => event.preventDefault())),
);
Then("the tabs emit only beforeinput", async ({ tabs }) => expect(await tabs.events()).toEqual(["beforeinput"]));
When("the application selects tab index {int}", async ({ tabs }, index: number) => tabs.setIndex(index));
Then("no tab is selected and all panels are hidden", async ({ tabs }) => {
  await expect(tabs.group.locator("m3e-tab[selected]")).toHaveCount(0);
  for (const panel of await tabs.panels.all()) {
    await expect(panel).toBeHidden();
    await expect(panel).toHaveAttribute("inert", "");
  }
});

When("the user focuses the tab named {string}", async ({ tabs }, name: string) => tabs.tab(name).focus());
When("the user presses {string} in the tabs", async ({ tabs }, key: string) => tabs.page.keyboard.press(key));
Then("the tab named {string} has focus", async ({ tabs }, name: string) => expect(tabs.tab(name)).toBeFocused());

Given("the tab named {string} is disabled", ({ tabs }, name: string) => {
  tabs.disabled.add(["Videos", "Photos", "Audio"].indexOf(name));
});
Then("the tab named {string} is unavailable", async ({ tabs }, name: string) =>
  expect(tabs.tab(name)).toHaveAttribute("aria-disabled", "true"),
);
When("a click is dispatched to the tab named {string}", async ({ tabs }, name: string) =>
  tabs.tab(name).dispatchEvent("click"),
);

Then("the tabs variant is {string}", async ({ tabs }, value: string) =>
  expect.poll(() => tabs.group.evaluate((group) => (group as M3eTabsElement).variant)).toBe(value),
);
Then("the tabs attribute {string} equals {string}", async ({ tabs }, name: string, value: string) =>
  expect(tabs.group).toHaveAttribute(name, value),
);
Then("the tablist is below the selected panel", async ({ tabs }) => {
  const list = (await tabs.group.getByRole("tablist").boundingBox())!;
  const panel = (await tabs.panels.nth(await tabs.index()).boundingBox())!;
  expect(list.y).toBeGreaterThan(panel.y);
});
Then("the tabs fill their header width", async ({ tabs }) => {
  const widths = await tabs.tabs.evaluateAll((elements) => elements.map((tab) => tab.getBoundingClientRect().width));
  expect(widths.reduce((sum, width) => sum + width, 0)).toBeGreaterThanOrEqual(tabs.width - 5);
});

Then("tabs pagination is enabled", async ({ tabs }) =>
  expect.poll(() => tabs.group.evaluate((group) => (group as M3eTabsElement).disablePagination)).toBe(false),
);
When("the application sets tabs pagination mode to {string}", async ({ tabs }, mode: string) =>
  tabs.group.evaluate((group, mode) => {
    (group as M3eTabsElement).disablePagination = mode === "auto" ? "auto" : mode === "disabled";
  }, mode),
);
Then("tabs pagination mode is automatic", async ({ tabs }) =>
  expect.poll(() => tabs.group.evaluate((group) => (group as M3eTabsElement).disablePagination)).toBe("auto"),
);
Then("the tabs have no disable-pagination attribute", async ({ tabs }) =>
  expect(tabs.group).not.toHaveAttribute("disable-pagination"),
);

Given("overflowing tabs", ({ tabs }) => {
  tabs.count = 10;
  tabs.width = 300;
});
Then("the tabs paging buttons are named {string} and {string}", async ({ tabs }, previous: string, next: string) => {
  await expect(tabs.group.getByRole("button", { name: previous, exact: true })).toBeVisible();
  await expect(tabs.group.getByRole("button", { name: next, exact: true })).toBeVisible();
});
When("the application adds an unselected tab", async ({ tabs }) => tabs.addTab());
Then("the tabs track {int} tabs", async ({ tabs }, count: number) =>
  expect.poll(() => tabs.group.evaluate((group) => (group as M3eTabsElement).tabs.length)).toBe(count),
);

Then("the selected tab identifies its panel and the panel is named by its tab", async ({ tabs }) => {
  const tab = tabs.tabs.nth(await tabs.index());
  const panel = tabs.group.locator(`#${await tab.getAttribute("aria-controls")}`);
  await expect(panel).toHaveAccessibleName((await tab.textContent())!.trim());
});
Given("the tabs have decorative icons", ({ tabs }) => {
  tabs.icons = true;
});
Then("the tab names exclude decorative icons", async ({ tabs }) => {
  for (let i = 0; i < 3; i++) await expect(tabs.tabs.nth(i)).toHaveAccessibleName(tabs.name(i));
});
Then("only the tab named {string} is in the tab order", async ({ tabs }, name: string) => {
  await expect(tabs.tab(name)).toHaveAttribute("tabindex", "0");
  await expect(tabs.group.locator('m3e-tab[tabindex="0"]')).toHaveCount(1);
});
Then("the tabs emit no selection events", async ({ tabs }) => expect(await tabs.events()).toEqual([]));

Given("the tab panels contain buttons", ({ tabs }) => {
  tabs.interactivePanels = true;
});
When("the user tabs into the tabs component", async ({ tabs }) => {
  await tabs.page.locator("#before").focus();
  await tabs.page.keyboard.press("Tab");
});
Then("the selected panel action has focus", async ({ tabs }) => {
  await expect(
    tabs.group.getByRole("button", { name: `${tabs.name(await tabs.index())} action`, exact: true }),
  ).toBeFocused();
});
Then("focus is after the tabs component", async ({ tabs }) => expect(tabs.page.locator("#after")).toBeFocused());
When("the application selects the tab named {string}", async ({ tabs }, name: string) => tabs.select(name, true));
When("the application deselects the tab named {string}", async ({ tabs }, name: string) => tabs.select(name, false));
Then("the tabs indicator has no width", async ({ tabs }) => expect(tabs.indicator).toHaveCSS("width", "0px"));

Given("the tabs document reads right to left", ({ tabs }) => {
  tabs.direction = "rtl";
});
When("the tabs document changes to right to left", async ({ tabs }) =>
  tabs.page.locator("body").evaluate((body) => body.setAttribute("dir", "rtl")),
);

When("the application disables the tab named {string}", async ({ tabs }, name: string) =>
  tabs.tab(name).evaluate((tab) => tab.setAttribute("disabled", "")),
);
When("the application enables the tab named {string}", async ({ tabs }, name: string) =>
  tabs.tab(name).evaluate((tab) => tab.removeAttribute("disabled")),
);
Then("the tab named {string} is available", async ({ tabs }, name: string) =>
  expect(tabs.tab(name)).not.toHaveAttribute("aria-disabled", "true"),
);
Then("no tab is in the tab order", async ({ tabs }) =>
  expect(tabs.group.locator('m3e-tab[tabindex="0"]')).toHaveCount(0),
);

When("the application adds a selected tab", async ({ tabs }) => tabs.addTab(true));
When("the application removes the tab named {string}", async ({ tabs }, name: string) =>
  tabs.tab(name).evaluate((tab) => tab.remove()),
);
Then("the tabs panel {string} has no tab label references", async ({ tabs }, id: string) => {
  await expect(tabs.group.locator(`#${id}`)).not.toHaveAttribute("aria-labelledby");
});
When("the application reconnects the tab named {string}", async ({ tabs }, name: string) =>
  tabs.tab(name).evaluate((tab) => {
    const next = tab.nextSibling;
    const parent = tab.parentNode!;
    tab.remove();
    parent.insertBefore(tab, next);
  }),
);
Then("the tab named {string} controls only panel {string}", async ({ tabs }, name: string, id: string) =>
  expect(tabs.tab(name)).toHaveAttribute("aria-controls", id),
);
When("the application moves the tabs component twice", async ({ tabs }) => {
  await tabs.move();
  await tabs.move();
});
When(
  "the application links the tab named {string} to the {string} panel",
  async ({ tabs }, name: string, panel: string) => {
    const id = await tabs.tab(panel).getAttribute("aria-controls");
    await tabs.tab(name).evaluate((tab, id) => tab.setAttribute("for", id!), id);
  },
);
Then(
  "the tabs panel {string} is labelled by tabs {string} and {string}",
  async ({ tabs }, id: string, first: string, second: string) => {
    const firstId = await tabs.tab(first).getAttribute("id");
    const secondId = await tabs.tab(second).getAttribute("id");
    await expect(tabs.group.locator(`#${id}`)).toHaveAttribute("aria-labelledby", `${firstId} ${secondId}`);
  },
);

Then("the selected tab is fully within the tabs scroll viewport", async ({ tabs }) => {
  await expect
    .poll(async () => {
      const tab = (await tabs.tabs.nth(await tabs.index()).boundingBox())!;
      const viewport = (await tabs.scroller.boundingBox())!;
      return tab.x >= viewport.x - 1 && tab.x + tab.width <= viewport.x + viewport.width + 1;
    })
    .toBe(true);
});

Given("overflowing stretched tabs in {string}", ({ tabs }, direction: "ltr" | "rtl") => {
  tabs.attributes.set("stretch", "");
  tabs.direction = direction;
  tabs.icons = true;
  tabs.count = 5;
  tabs.selected = 0;
  tabs.width = 300;
});
Then("the tabs indicator is fully within the ink bar", async ({ tabs }) => {
  await expect
    .poll(async () => {
      const indicator = await tabs.indicator.boundingBox();
      const inkBar = await tabs.group.locator(".ink-bar").boundingBox();
      if (!indicator || !inkBar || indicator.width <= 0) return false;
      return indicator.x >= inkBar.x - 1 && indicator.x + indicator.width <= inkBar.x + inkBar.width + 1;
    })
    .toBe(true);
});

Then("the tabs have no paging controls", async ({ tabs }) =>
  expect(tabs.group.locator("m3e-slide-group .prev-button, m3e-slide-group .next-button")).toHaveCount(0),
);
Given("the tabs have custom paging icons", ({ tabs }) => {
  tabs.customPagingIcons = true;
});
Then("the custom tabs paging icons are visible", async ({ tabs }) => {
  await expect(tabs.group.getByText("Back icon")).toBeVisible();
  await expect(tabs.group.getByText("Forward icon")).toBeVisible();
});

Given("an empty tabs component", ({ tabs }) => {
  tabs.empty = true;
});

When("the user swipes the selected tab panel {string}", async ({ tabs }, direction: "left" | "right") =>
  tabs.swipe(direction),
);
When("the user cancels a left swipe on the selected tab panel", async ({ tabs }) => tabs.swipe("left", "touchCancel"));
Then("tab panels have no lingering swipe offsets", async ({ tabs }) => {
  await expect(tabs.slide).not.toHaveClass(/sliding/);
  for (const panel of await tabs.panels.all()) {
    expect(await panel.evaluate((panel) => panel.style.getPropertyValue("--_tabs-slide-offset-x"))).toBe("");
    expect(await panel.evaluate((panel) => panel.style.getPropertyValue("--_tabs-slide-visibility"))).toBe("");
  }
});
Then(
  "swipe selection events describe a change from index {int} to {int} on tab {string}",
  async ({ tabs }, previous: number, selected: number, name: string) => {
    const target = await tabs.tab(name).getAttribute("id");
    const details = await tabs.group.evaluate((group) => JSON.parse(group.dataset.eventDetails!));
    expect(details).toEqual([
      { type: "beforeinput", index: previous, target, cancelable: true },
      { type: "input", index: selected, target, cancelable: false },
      { type: "change", index: selected, target: "", cancelable: false },
    ]);
  },
);
When("the user swipes left on the selected panel button", async ({ tabs }) => tabs.swipe("left", "touchEnd", true));

Given("the tabs allow motion", ({ tabs }) => {
  tabs.reducedMotion = false;
});
Then("the tabs indicator aligns with the selected tab", async ({ tabs }) => {
  await expect
    .poll(async () => {
      const indicator = (await tabs.indicator.boundingBox())!;
      const tab = tabs.tabs.nth(await tabs.index());
      const label = (await tab.locator(".label").boundingBox())!;
      return Math.abs(indicator.x + indicator.width / 2 - label.x - label.width / 2);
    })
    .toBeLessThan(3);
});
When("the application changes the selected tab font size to {int}px", async ({ tabs }, size: number) =>
  tabs.setSelectedTabFontSize(size),
);
Then("the tabs indicator matches the selected tab width", async ({ tabs }) => {
  await expect
    .poll(async () => {
      const indicator = (await tabs.indicator.boundingBox())!;
      const tab = (await tabs.tabs.nth(await tabs.index()).boundingBox())!;
      return Math.abs(indicator.width - tab.width);
    })
    .toBeLessThan(2);
});
When(
  "the application fixes the selected tab at {int} by {int} pixels",
  async ({ tabs }, width: number, height: number) => {
    await tabs.group.evaluate((group: HTMLElement) => {
      group.style.height = "160px";
    });
    await tabs.tabs.nth(await tabs.index()).evaluate(
      (tab: HTMLElement, size) => {
        tab.style.width = `${size.width}px`;
        tab.style.height = `${size.height}px`;
        tab.style.flex = "none";
      },
      { width, height },
    );
  },
);
When("the application removes the primary indicator inset", async ({ tabs }) =>
  tabs.group.evaluate((group: HTMLElement) => {
    group.style.setProperty("--m3e-tabs-primary-active-indicator-inset", "0px");
  }),
);
Then("the tabs indicator matches the selected label", async ({ tabs }) => {
  await expect
    .poll(async () => {
      const indicator = await tabs.indicator.boundingBox();
      const label = await tabs.tabs
        .nth(await tabs.index())
        .locator(".label")
        .boundingBox();
      if (!indicator || !label) throw new Error("Missing indicator or selected label bounds.");
      return Math.max(Math.abs(indicator.x - label.x), Math.abs(indicator.width - label.width));
    })
    .toBeLessThan(3);
});
Then("the tabs indicator matches the selected tab bounds", async ({ tabs }) => {
  await expect
    .poll(async () => {
      const indicator = await tabs.indicator.boundingBox();
      const tab = await tabs.tabs.nth(await tabs.index()).boundingBox();
      if (!indicator || !tab) throw new Error("Missing indicator or selected tab bounds.");
      return Math.max(Math.abs(indicator.x - tab.x), Math.abs(indicator.width - tab.width));
    })
    .toBeLessThan(3);
});
When("the application changes tab {string} font size to {int}px", async ({ tabs }, name: string, size: number) =>
  tabs.tab(name).evaluate((tab: HTMLElement, size) => tab.style.setProperty("--m3e-tab-font-size", `${size}px`), size),
);
When(
  "the application fixes tab {string} content width to {int} pixels",
  async ({ tabs }, name: string, width: number) =>
    tabs.tab(name).evaluate((tab: HTMLElement, width) => {
      tab.style.boxSizing = "content-box";
      tab.style.width = `${width}px`;
      tab.style.flex = "none";
    }, width),
);
When("the application adds {int} pixels of padding to tab {string}", async ({ tabs }, padding: number, name: string) =>
  tabs.tab(name).evaluate((tab: HTMLElement, padding) => {
    tab.style.paddingInlineStart = `${padding}px`;
  }, padding),
);
Then("the tabs indicator has no transition", async ({ tabs }) =>
  expect(tabs.indicator).toHaveCSS("transition-duration", "0s"),
);

Given("two tab groups in opposite direction scopes", async ({ render }) => {
  await render(`
    <div dir="ltr">
      <m3e-tabs>
        <m3e-tab>Left first</m3e-tab><m3e-tab selected>Left second</m3e-tab><m3e-tab>Left third</m3e-tab>
      </m3e-tabs>
    </div>
    <div id="right-tabs-scope" dir="rtl">
      <m3e-tabs id="right-tabs">
        <m3e-tab>Right first</m3e-tab><m3e-tab selected>Right second</m3e-tab><m3e-tab>Right third</m3e-tab>
      </m3e-tabs>
    </div>
  `);
});
When("the user presses {string} on the {string} scoped tabs", async ({ page }, key: string, name: string) => {
  await page.getByRole("tab", { name: `${name} second`, exact: true }).focus();
  await page.keyboard.press(key);
});
Then("the {string} scoped tab has focus", async ({ page }, name: string) =>
  expect(page.getByRole("tab", { name, exact: true })).toBeFocused(),
);
When("the user presses {string} on the focused scoped tab", async ({ page }, key: string) => page.keyboard.press(key));
When("the right tabs scope changes to {string}", async ({ page }, direction: string) => {
  await page.locator("#right-tabs-scope").evaluate((element, value) => element.setAttribute("dir", value), direction);
  await expect
    .poll(() => page.locator("#right-tabs").evaluate((element) => element.matches(":state(--rtl)")))
    .toBe(direction === "rtl");
});
