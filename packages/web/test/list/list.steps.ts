import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";

import { expect, test as componentTest } from "../fixtures";
import { ListHarness } from "./list.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ list: ListHarness }>({
  list: async ({ page, render }, use) => use(new ListHarness(page, render)),
});

const { Given, When, Then } = createBdd(test);
Given("list surfaces with different item and media families in {string}", async ({ list }, direction: string) => {
  await list.page.emulateMedia({ reducedMotion: "reduce" });
  list.html = `<div id="surfaces" dir="${direction}">
    <m3e-list>
      <m3e-list-item><img slot="leading" alt="" />Item<video slot="trailing"></video></m3e-list-item>
    </m3e-list>
    <m3e-list variant="segmented"><m3e-list-item>Segment</m3e-list-item></m3e-list>
    <m3e-action-list><m3e-list-action>Action</m3e-list-action></m3e-action-list>
    <m3e-selection-list><m3e-list-option selected>Option</m3e-list-option></m3e-selection-list>
    <m3e-action-list><m3e-expandable-list-item>Expand<div slot="items"></div></m3e-expandable-list-item></m3e-action-list>
  </div>`;
});
When("the list fixture renders", async ({ list }) => list.render());
Then("the default item and media surfaces use the expected shape families", async ({ page }) => {
  const bases = page.locator("m3e-list-item .base, m3e-list-item-button .base, m3e-list-option .base");
  await expect(bases).toHaveCount(5);
  for (const base of await bases.all()) {
    await expect(base).toHaveCSS("corner-shape", "superellipse(1)");
  }
  await expect(page.locator("m3e-list-option .base")).toHaveCSS("border-radius", "16px");
});
When("custom shape families are applied to the list surfaces", async ({ page }) => {
  await page.locator("#surfaces").evaluate((element) => {
    element.style.setProperty("--m3e-shape-family", "bevel");
    element.style.setProperty("--m3e-shape-family-start-end", "round");
  });
  const surfaces = page.locator(".state-layer, .focus-ring, .ripple, img, video, .toggle-container");
  for (const surface of await surfaces.all()) {
    for (const corner of ["start-start", "start-end", "end-start", "end-end"]) {
      await expect(surface).toHaveCSS(
        `corner-${corner}-shape`,
        corner === "start-end" ? "superellipse(1)" : "superellipse(0)",
      );
    }
  }
  await page.locator("#surfaces").evaluate((element) => {
    element.style.setProperty("--m3e-list-item-container-shape-family", "round");
    element.style.setProperty("--m3e-list-item-container-shape-family-end-start", "bevel");
    element.style.setProperty("--m3e-list-item-image-shape-family", "round");
    element.style.setProperty("--m3e-list-item-video-shape-family", "round");
    element.style.setProperty("--m3e-list-item-video-shape-family-end-end", "bevel");
  });
});
Then("each item and media surface uses its configured shape family", async ({ page }) => {
  const bases = page.locator("m3e-list-item .base, m3e-list-item-button .base, m3e-list-option .base");
  for (const base of await bases.all()) {
    await expect(base).toHaveCSS("corner-start-start-shape", "superellipse(1)");
    await expect(base).toHaveCSS("corner-end-start-shape", "superellipse(0)");
  }
  await expect(page.locator("img")).toHaveCSS("corner-shape", "superellipse(1)");
  await expect(page.locator("video")).toHaveCSS("corner-end-end-shape", "superellipse(0)");
  await expect(page.locator("video")).toHaveCSS("corner-end-start-shape", "superellipse(1)");
  await expect(page.locator(".toggle-container")).toHaveCSS("corner-end-start-shape", "superellipse(0)");
  await expect(page.locator("img")).toHaveCSS("border-radius", "0px");
});
Given("a segmented list with labelled rich items", ({ list }) => {
  list.html = `<m3e-list variant="segmented" aria-label="Settings">
    <m3e-list-item>
      <span slot="overline">Account</span>
      Profile
      <span slot="supporting-text">Manage your details</span>
      <span slot="trailing">Updated</span>
    </m3e-list-item>
    <m3e-list-item>Preferences</m3e-list-item>
  </m3e-list>`;
});
Then("the list exposes both items and their slotted content", async ({ page }) => {
  const list = page.getByRole("list", { name: "Settings" });
  const items = list.getByRole("listitem");
  await expect(items).toHaveCount(2);
  await expect(items.nth(0)).toContainText("Profile");
  await expect(items.nth(0)).toContainText("Account");
  await expect(items.nth(0)).toContainText("Manage your details");
  await expect(items.nth(0)).toContainText("Updated");
  await expect(list).toHaveAttribute("variant", "segmented");
});

Given("list items with text and tall inline controls", ({ list }) => {
  list.html = `<style>body { font: 16px/24px Arial; } m3e-list-item, m3e-list-action { width: 340px; }</style>
    <m3e-list>
      <m3e-list-item id="one"><span>One line of text</span><m3e-icon-button aria-label="Edit"><m3e-icon name="edit"></m3e-icon></m3e-icon-button></m3e-list-item>
      <m3e-list-item id="inline"><span>One </span><span>line of text</span></m3e-list-item>
      <m3e-list-item id="two"><span style="display: inline-block; vertical-align: middle">First<br>Second</span><m3e-icon-button aria-label="Edit"><m3e-icon name="edit"></m3e-icon></m3e-icon-button></m3e-list-item>
      <m3e-list-item id="named-two"><span>Headline</span><m3e-icon-button aria-label="Edit"><m3e-icon name="edit"></m3e-icon></m3e-icon-button><span slot="supporting-text">Supporting</span></m3e-list-item>
      <m3e-list-item id="three"><span slot="overline">Overline</span><span>Headline</span><m3e-icon-button aria-label="Edit"><m3e-icon name="edit"></m3e-icon></m3e-icon-button><span slot="supporting-text">Supporting</span></m3e-list-item>
      <m3e-list-item id="mixed"><span>Normal <small>small</small> <strong>bold</strong></span></m3e-list-item>
      <m3e-list-item id="blank-line"><span>First<br><br>Third</span></m3e-list-item>
      <m3e-list-item id="wrapped" style="width: 180px">A long headline that wraps into several lines of text</m3e-list-item>
      <m3e-list-item id="compact" style="width: 180px"><span style="font-size: 32px; line-height: 20px">Some long text that is on several lines</span></m3e-list-item>
      <m3e-list-item id="control-only"><m3e-icon-button aria-label="Edit"><m3e-icon name="edit"></m3e-icon></m3e-icon-button></m3e-list-item>
    </m3e-list>
    <m3e-action-list><m3e-list-action id="forwarded"><span>Action</span><span style="display: inline-block; width: 40px; height: 40px; vertical-align: middle"></span></m3e-list-action></m3e-action-list>`;
});
Then("the items use the styles for their rendered text lines", async ({ page }) => {
  for (const [selector, lines] of [
    ["#one", "one"],
    ["#inline", "one"],
    ["#two", "two"],
    ["#named-two", "two"],
    ["#three", "three"],
    ["#mixed", "one"],
    ["#blank-line", "three"],
    ["#wrapped", "three"],
    ["#compact", "three"],
    ["#control-only", "one"],
    ["#forwarded m3e-list-item-button", "one"],
  ]) {
    await expect(page.locator(`${selector}:state(--${lines}-line)`)).toHaveCount(1);
  }
  await expect(page.locator("#one m3e-icon-button")).toHaveCSS("height", "40px");
  await expect(page.locator("#one")).toHaveCSS("height", "56px");
});

Given("a list item with a tall inline control and editable text", ({ list }) => {
  list.html = `<style>body { font: 16px/24px Arial; }</style><m3e-list>
    <m3e-list-item id="dynamic" style="width: 340px"><span id="text">First</span><m3e-icon-button aria-label="Edit"><m3e-icon name="edit"></m3e-icon></m3e-icon-button></m3e-list-item>
  </m3e-list>`;
});
Then("the item uses one-line styling", async ({ page }) => {
  await expect(page.locator("#dynamic:state(--one-line)")).toHaveCount(1);
});
When("the text changes to two lines and the content grows", async ({ page }) => {
  const content = page.locator("#dynamic .content");
  const height = await content.evaluate((element) => element.getBoundingClientRect().height);
  await page.locator("#text").evaluate((element) => (element.innerHTML = "First<br>Second"));
  await expect
    .poll(() => content.evaluate((element) => element.getBoundingClientRect().height))
    .toBeGreaterThan(height);
});
Then("the item uses two-line styling", async ({ page }) => {
  await expect(page.locator("#dynamic:state(--two-line)")).toHaveCount(1);
});
When("the text changes back to one line and the content shrinks", async ({ page }) => {
  const content = page.locator("#dynamic .content");
  const height = await content.evaluate((element) => element.getBoundingClientRect().height);
  await page.locator("#text").evaluate((element) => (element.textContent = "First"));
  await expect.poll(() => content.evaluate((element) => element.getBoundingClientRect().height)).toBeLessThan(height);
});

Given("an empty list fixture", ({ list }) => {
  list.html = "";
});
Then("explicit line styles apply immediately without text measurement", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const original = Range.prototype.getClientRects;
    let measurements = 0;
    Range.prototype.getClientRects = function () {
      measurements++;
      return original.call(this);
    };
    const items: Array<{ element: HTMLElement & { lines: string; updateComplete: Promise<unknown> }; height: number }> =
      [];
    try {
      for (const tag of ["m3e-list-item", "m3e-list-option", "m3e-list-action", "m3e-expandable-list-item"]) {
        for (const lines of ["1", "2", "3"]) {
          const element = document.createElement(tag) as HTMLElement & {
            lines: string;
            updateComplete: Promise<unknown>;
          };
          element.textContent = "Label";
          document.body.append(element);
          element.lines = lines;
          items.push({ element, height: element.getBoundingClientRect().height });
        }
      }
      await Promise.all(items.map(({ element }) => element.updateComplete));
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      return {
        measurements,
        items: items.map(({ element, height }) => ({
          tag: element.localName,
          lines: element.lines,
          initial: height,
          final: element.getBoundingClientRect().height,
          forwarded: element.shadowRoot?.querySelector<HTMLElement & { lines: string }>("m3e-list-item-button")?.lines,
        })),
      };
    } finally {
      Range.prototype.getClientRects = original;
      items.forEach(({ element }) => element.remove());
    }
  });
  expect(result.measurements).toBe(0);
  for (const item of result.items) {
    const height = { "1": 56, "2": 72, "3": 88 }[item.lines];
    expect(item.initial, `${item.tag} lines=${item.lines}`).toBe(height);
    expect(item.final, `${item.tag} lines=${item.lines}`).toBe(height);
    if (item.tag === "m3e-list-action" || item.tag === "m3e-expandable-list-item") {
      expect(item.forwarded).toBe(item.lines);
    }
  }
});

Given("a list item with an explicit two-line style", ({ list }) => {
  list.html = `<m3e-list><m3e-list-item id="line-mode" lines="2">Label</m3e-list-item></m3e-list>`;
});
Then("the explicit two-line style is retained", async ({ page }) => {
  const item = page.locator("#line-mode");
  await expect(item).toHaveCSS("height", "72px");
  await expect(item.locator(":scope:state(--two-line)")).toHaveCount(1);
});
When("the list item line style is changed to {string}", async ({ page }, lines: string) => {
  await page.locator("#line-mode").evaluate((element, value) => element.setAttribute("lines", value), lines);
});
Then("the explicit three-line style applies immediately", async ({ page }) => {
  const item = page.locator("#line-mode");
  await expect(item).toHaveCSS("height", "88px");
  await expect(item.locator(":scope:state(--three-line)")).toHaveCount(1);
});
Then("the actual one-line style is detected", async ({ page }) => {
  const item = page.locator("#line-mode");
  await expect(item).toHaveJSProperty("lines", "auto");
  await expect(item.locator(":scope:state(--one-line)")).toHaveCount(1);
  await expect(item).toHaveCSS("height", "56px");
});

Given("list items with explicit line styles and tall content", ({ list }) => {
  list.html = `<style>.tall { display: block; height: 120px; }</style>
    <m3e-list-item lines="1"><span class="tall">Item</span></m3e-list-item>
    <m3e-list-option lines="1"><span class="tall">Option</span></m3e-list-option>
    <m3e-list-action lines="1"><span class="tall">Action</span></m3e-list-action>
    <m3e-expandable-list-item lines="1"><span class="tall">Expandable</span></m3e-expandable-list-item>`;
});
Then("the content is not clipped by the explicit line styles", async ({ page }) => {
  for (const tag of ["m3e-list-item", "m3e-list-option", "m3e-list-action", "m3e-expandable-list-item"]) {
    const item = page.locator(tag).first();
    await expect(item).toHaveJSProperty("lines", "1");
    const bounds = await item.evaluate((element) => {
      const itemRect = element.getBoundingClientRect();
      const contentRect = element.querySelector(".tall")!.getBoundingClientRect();
      return {
        itemTop: itemRect.top,
        itemBottom: itemRect.bottom,
        contentTop: contentRect.top,
        contentBottom: contentRect.bottom,
      };
    });
    expect(bounds.contentTop).toBeGreaterThanOrEqual(bounds.itemTop);
    expect(bounds.contentBottom).toBeLessThanOrEqual(bounds.itemBottom);
  }
});
When("the items are reconnected", async ({ page }) => {
  await page.evaluate(() => {
    for (const element of document.querySelectorAll(
      "body > m3e-list-item, body > m3e-list-option, body > m3e-list-action, body > m3e-expandable-list-item",
    )) {
      element.remove();
      document.body.append(element);
    }
  });
});

Then("switching to an explicit style during automatic measurement retains that style", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const element = document.createElement("m3e-list-item") as HTMLElement & {
      lines: string;
      updateComplete: Promise<unknown>;
    };
    element.textContent = "A label long enough to wrap";
    document.body.append(element);
    await element.updateComplete;
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

    const original = Range.prototype.getClientRects;
    let measured = false;
    let switchStyle: () => void = () => {};
    const switched = new Promise<void>((resolve) => (switchStyle = resolve));
    Range.prototype.getClientRects = function () {
      if (!measured) {
        measured = true;
        queueMicrotask(() => {
          element.lines = "2";
          switchStyle();
        });
      }
      return original.call(this);
    };
    try {
      element.style.width = "120px";
      await switched;
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      return { measured, lines: element.lines, twoLine: element.matches(":state(--two-line)") };
    } finally {
      Range.prototype.getClientRects = original;
      element.remove();
    }
  });
  expect(result).toEqual({ measured: true, lines: "2", twoLine: true });
});

When("the dynamic list item is reconnected", async ({ page }) => {
  await page.locator("#dynamic").evaluate((element) => {
    const parent = element.parentElement!;
    element.remove();
    parent.append(element);
  });
});
