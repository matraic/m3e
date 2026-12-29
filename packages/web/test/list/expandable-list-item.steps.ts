import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";

import type { M3eExpandableListItemElement } from "@m3e/web/list";

import { expect, test as componentTest } from "../fixtures";
import { ListHarness } from "./list.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ list: ListHarness }>({
  hasTouch: async ({ $tags }, use) => use($tags.includes("@expandable-touch")),
  list: async ({ page, render }, use) => use(new ListHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("a segmented action list with an expandable group in {string}", async ({ list }, direction: string) => {
  await list.page.emulateMedia({ reducedMotion: "reduce" });
  list.html = `<m3e-action-list variant="segmented" dir="${direction}" style="
    --m3e-list-item-container-shape-family: bevel;
    --m3e-segmented-list-container-shape-family: round;
    --m3e-expandable-list-item-toggle-icon-container-shape-family: round">
    <m3e-list-action id="first">First</m3e-list-action>
    <m3e-expandable-list-item>
      Expand
      <div slot="items">
        <m3e-list-action id="nested-first">Nested first</m3e-list-action>
        <m3e-list-action id="nested-last">Nested last</m3e-list-action>
      </div>
    </m3e-expandable-list-item>
    <m3e-list-action id="last">Last</m3e-list-action>
  </m3e-action-list>`;
});
When("the expandable list fixture renders", async ({ list }) => list.render());
Then("the collapsed group has no outer corners", async ({ page }) => {
  const header = page.locator("m3e-expandable-list-item m3e-list-item-button.header .base");
  await expect(header).toHaveCSS("corner-shape", "superellipse(0)");
});
When("the group expands", async ({ page }) => {
  await page.locator("m3e-expandable-list-item m3e-list-item-button.header").click();
  await page.mouse.move(0, 0);
});
Then("the header and nested items use the expanded outer corners", async ({ page }) => {
  const header = page.locator("m3e-expandable-list-item m3e-list-item-button.header");
  const headerBase = header.locator(".base");
  await expect(header).toHaveAttribute("aria-expanded", "true");
  await expect(headerBase).toHaveCSS("corner-start-start-shape", "superellipse(1)");
  await expect(headerBase).toHaveCSS("corner-end-start-shape", "superellipse(0)");
  await expect(page.locator("#nested-first .base")).toHaveCSS("corner-shape", "superellipse(0)");
  await expect(page.locator("#nested-last .base")).toHaveCSS("corner-start-start-shape", "superellipse(0)");
  await expect(page.locator("#nested-last .base")).toHaveCSS("corner-end-start-shape", "superellipse(1)");
  await expect(headerBase).toHaveCSS("border-top-left-radius", "16px");
  await expect(page.locator("#nested-last .base")).toHaveCSS("border-bottom-left-radius", "16px");
  await expect(page.locator(".toggle-container")).toHaveCSS("corner-shape", "superellipse(1)");
});
When("the application changes segmented outer corner families", async ({ page }) => {
  await page.locator("m3e-action-list").evaluate((element) => {
    element.style.setProperty("--m3e-segmented-list-container-shape-family-start-start", "bevel");
    element.style.setProperty("--m3e-segmented-list-container-shape-family-end-end", "bevel");
  });
});
Then("the expanded group follows the custom corner families", async ({ page }) => {
  await expect(page.locator("m3e-expandable-list-item m3e-list-item-button.header .base")).toHaveCSS(
    "corner-start-start-shape",
    "superellipse(0)",
  );
  await expect(page.locator("#nested-last .base")).toHaveCSS("corner-end-end-shape", "superellipse(0)");
  await expect(page.locator("#nested-last .base")).toHaveCSS("corner-end-start-shape", "superellipse(1)");
});
When("the group collapses", async ({ page }) => {
  await page.locator("m3e-expandable-list-item m3e-list-item-button.header").click();
});
Then("the header returns to the collapsed shape", async ({ page }) => {
  await expect(page.locator("m3e-expandable-list-item m3e-list-item-button.header")).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await expect(page.locator("m3e-expandable-list-item m3e-list-item-button.header .base")).toHaveCSS(
    "corner-shape",
    "superellipse(0)",
  );
});

Given("an expanded segmented group with an empty items container", async ({ list }) => {
  await list.page.emulateMedia({ reducedMotion: "reduce" });
  list.html = `<m3e-action-list variant="segmented">
    <m3e-expandable-list-item open>
      Release
      <div slot="items"></div>
    </m3e-expandable-list-item>
  </m3e-action-list>
  <div id="removed"></div>`;
});
When("nested actions are added to the group", async ({ page }) => {
  await page.locator('[slot="items"]').evaluate((container) => {
    container.innerHTML =
      '<m3e-list-action id="first">First</m3e-list-action><m3e-list-action id="second">Second</m3e-list-action>';
  });
});
Then("the last nested action has the outer bottom corners", async ({ page }) => {
  await expect(page.locator("#first .base")).toHaveCSS("border-bottom-left-radius", "4px");
  await expect(page.locator("#second .base")).toHaveCSS("border-bottom-left-radius", "16px");
  await expect(page.locator("#second .base")).toHaveCSS("border-bottom-right-radius", "16px");
  await expect
    .poll(() =>
      page.locator("m3e-expandable-list-item").evaluate((item: M3eExpandableListItemElement) => item.items.length),
    )
    .toBe(2);
});
When("another nested action is added", async ({ page }) => {
  await page.locator('[slot="items"]').evaluate((container) => {
    container.insertAdjacentHTML("beforeend", '<m3e-list-action id="third">Third</m3e-list-action>');
  });
});
Then("the new last nested action has the outer bottom corners", async ({ page }) => {
  await expect(page.locator("#second .base")).toHaveCSS("border-bottom-left-radius", "4px");
  await expect(page.locator("#third .base")).toHaveCSS("border-bottom-left-radius", "16px");
  await expect
    .poll(() =>
      page.locator("m3e-expandable-list-item").evaluate((item: M3eExpandableListItemElement) => item.items.length),
    )
    .toBe(3);
});
When("the last nested action is removed from the group", async ({ page }) => {
  await page.locator("#third").evaluate((item) => document.querySelector("#removed")?.append(item));
});
Then("the previous nested action regains the outer bottom corners", async ({ page }) => {
  await expect(page.locator("#second .base")).toHaveCSS("border-bottom-left-radius", "16px");
  await expect
    .poll(() =>
      page.locator("m3e-expandable-list-item").evaluate((item: M3eExpandableListItemElement) => item.items.length),
    )
    .toBe(2);
});
Then("the removed action no longer has the group's corner styling", async ({ page }) => {
  await expect(page.locator("#third")).not.toHaveAttribute("style", /--_list-item-bottom-container-shape/);
});
When("the items container is replaced", async ({ page }) => {
  await page.locator('[slot="items"]').evaluate((container) => {
    const replacement = document.createElement("div");
    replacement.slot = "items";
    replacement.innerHTML = '<m3e-list-action id="replacement">Replacement</m3e-list-action>';
    container.replaceWith(replacement);
  });
});
Then("the replacement action has the outer bottom corners", async ({ page }) => {
  await expect(page.locator("#replacement .base")).toHaveCSS("border-bottom-left-radius", "16px");
});
When("the group is reconnected after its items change", async ({ page }) => {
  await page.locator("m3e-expandable-list-item").evaluate((item) => {
    const parent = item.parentElement!;
    item.remove();
    item
      .querySelector('[slot="items"]')!
      .insertAdjacentHTML("beforeend", '<m3e-list-action id="reconnected">Reconnected</m3e-list-action>');
    parent.append(item);
  });
  await page.locator('[slot="items"]').evaluate((container) => {
    container.insertAdjacentHTML(
      "beforeend",
      '<m3e-list-action id="after-reconnect">After reconnect</m3e-list-action>',
    );
  });
});
Then("the reconnected group tracks and rounds its last action", async ({ page }) => {
  await expect(page.locator("#replacement .base")).toHaveCSS("border-bottom-left-radius", "4px");
  await expect(page.locator("#reconnected .base")).toHaveCSS("border-bottom-left-radius", "4px");
  await expect(page.locator("#after-reconnect .base")).toHaveCSS("border-bottom-left-radius", "16px");
  await expect
    .poll(() =>
      page.locator("m3e-expandable-list-item").evaluate((item: M3eExpandableListItemElement) => item.items.length),
    )
    .toBe(3);
});

Given("an expandable item with nested fruit", ({ list }) => {
  list.html = `<m3e-list>
    <m3e-expandable-list-item>
      Fruits
      <div slot="items">
        <m3e-list-item>Apples</m3e-list-item>
        <m3e-list-item>Oranges</m3e-list-item>
      </div>
    </m3e-expandable-list-item>
  </m3e-list>`;
});
Then("the fruit group is collapsed and its nested list is hidden", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Fruits" })).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("m3e-expandable-list-item m3e-collapsible")).toBeHidden();
});
Then("the fruit group controls its labelled nested list", async ({ page }) => {
  const toggle = page.getByRole("button", { name: "Fruits" });
  const nestedList = page.locator("m3e-expandable-list-item m3e-collapsible");
  await expect(toggle).toHaveAttribute("aria-controls", (await nestedList.getAttribute("id")) ?? "");
  await expect(nestedList).toHaveAttribute("aria-labelledby", (await toggle.getAttribute("id")) ?? "");
});
When("the user expands the fruit group", async ({ page }) => page.getByRole("button", { name: "Fruits" }).click());
Then("the fruit group is expanded and its nested list is visible", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Fruits" })).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("list", { name: "Fruits" })).toBeVisible();
  await expect(page.locator("m3e-list-item").filter({ hasText: "Apples" })).toBeVisible();
});
When("the user collapses the fruit group", async ({ page }) => page.getByRole("button", { name: "Fruits" }).click());

Given("an expandable item with a focus hint", ({ list }) => {
  list.html = `<style>
    m3e-expandable-list-item::part(button):focus-visible { --hint-opacity: 1; }
    .hint { opacity: var(--hint-opacity, 0); }
  </style>
  <button id="before">Before</button>
  <m3e-list>
    <m3e-expandable-list-item id="item">
      Expand<span class="hint" aria-hidden="true">Hint</span>
      <div slot="items"><m3e-list-item>Nested</m3e-list-item></div>
    </m3e-expandable-list-item>
  </m3e-list>
  <button id="after">After</button>`;
});
When("the user clicks the expandable item", async ({ page }) => page.locator("#item").click());
Then("the expandable item focus hint is hidden", async ({ page }) =>
  expect(page.locator("#item .hint")).toHaveCSS("opacity", "0"),
);
When("the user tabs to the expandable item", async ({ page }) => {
  await page.locator("#before").click();
  await page.keyboard.press("Tab");
});
Then("the expandable item focus hint is visible", async ({ page }) =>
  expect(page.locator("#item .hint")).toHaveCSS("opacity", "1"),
);
When("the user moves focus away from the expandable item", async ({ page }) => page.locator("#after").click());

Given("an expandable list in a vertically scrollable touch area", ({ list }) => {
  list.html = `<div id="touch-area" style="touch-action: pan-y; overflow-y: auto; height: 300px; width: 400px">
    <m3e-action-list>
      <m3e-list-action id="plain">Plain row</m3e-list-action>
      <m3e-expandable-list-item>
        Expandable row
        <div slot="items"><m3e-list-action id="nested">Nested row</m3e-list-action></div>
      </m3e-expandable-list-item>
    </m3e-action-list>
    <div style="height: 800px"></div>
  </div>`;
});
When("the application observes touch area pointer events", async ({ page }) =>
  page.locator("#touch-area").evaluate((area) => {
    for (const type of ["pointerdown", "pointerup", "pointercancel"]) {
      area.addEventListener(type, (e) => {
        area.dataset.pointerEvents = [area.dataset.pointerEvents, e.type].filter(Boolean).join(",");
      });
    }
  }),
);
When("the user swipes {word} on the {string} list item", async ({ page }, direction: string, item: string) => {
  const selectors: Record<string, string> = {
    plain: "#plain",
    header: "m3e-expandable-list-item .header",
    nested: "#nested",
  };
  const selector = selectors[item];
  if (!selector || !["horizontally", "vertically"].includes(direction)) {
    throw new Error(`Unknown swipe target or direction: ${item}, ${direction}`);
  }
  const target = page.locator(selector);
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  if (!box) throw new Error(`Missing bounds for ${item}`);
  await page.locator("#touch-area").evaluate((area) => (area.dataset.pointerEvents = ""));
  const x = box.x + box.width * 0.75;
  const y = box.y + box.height / 2;
  const cdp = await page.context().newCDPSession(page);
  try {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let i = 1; i <= 5; i++) {
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [
          {
            x: x - (direction === "horizontally" ? i * 35 : 0),
            y: y - (direction === "vertically" ? i * 15 : 0),
          },
        ],
      });
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  } finally {
    await cdp.detach();
  }
});
Then("the touch area receives {string}", async ({ page }, events: string) =>
  expect(page.locator("#touch-area")).toHaveAttribute("data-pointer-events", events),
);
When("the application expands the touch list group", async ({ page }) =>
  page.locator("m3e-expandable-list-item").evaluate((item: M3eExpandableListItemElement) => (item.open = true)),
);
When("the touch list group finishes opening", async ({ page }) =>
  expect
    .poll(() =>
      page
        .locator("m3e-expandable-list-item m3e-collapsible")
        .evaluate((element) => element.matches(":state(--opening)")),
    )
    .toBe(false),
);
Then("the touch area scrolls vertically", async ({ page }) =>
  expect.poll(() => page.locator("#touch-area").evaluate((area) => area.scrollTop)).toBeGreaterThan(0),
);

When("the application pauses the touch list group while opening", async ({ page }) => {
  await page.locator("m3e-expandable-list-item").evaluate(async (item: M3eExpandableListItemElement) => {
    item.style.setProperty("--_expandable-list-item-animation", "4s linear");
    item.open = true;
    await item.updateComplete;
  });
  const collapsible = page.locator("m3e-expandable-list-item m3e-collapsible");
  await expect.poll(() => collapsible.evaluate((element) => element.matches(":state(--opening)"))).toBe(true);
  await expect.poll(() => collapsible.evaluate((element) => element.getAnimations().length)).toBeGreaterThan(0);
  await collapsible.evaluate((element) => {
    for (const animation of element.getAnimations()) {
      animation.pause();
      animation.currentTime = 3000;
    }
  });
});

Given("an expanded list in the first tab panel", async ({ list }) => {
  await list.page.emulateMedia({ reducedMotion: "reduce" });
  list.html = `<m3e-tabs style="width: 400px">
    <m3e-tab for="first-panel" selected>First</m3e-tab>
    <m3e-tab for="second-panel">Second</m3e-tab>
    <m3e-tab-panel id="first-panel">
      <div id="touch-area" style="touch-action: pan-y">
        <m3e-action-list>
          <m3e-expandable-list-item open>
            Expandable row
            <div slot="items"><m3e-list-action id="nested">Nested row</m3e-list-action></div>
          </m3e-expandable-list-item>
        </m3e-action-list>
      </div>
    </m3e-tab-panel>
    <m3e-tab-panel id="second-panel">Second panel</m3e-tab-panel>
  </m3e-tabs>`;
});
Then("the second tab is selected", async ({ page }) =>
  expect(page.locator("m3e-tabs")).toHaveJSProperty("selectedIndex", 1),
);
