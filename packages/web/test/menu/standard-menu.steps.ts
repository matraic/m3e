import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";
import type { M3eMenuElement } from "@m3e/web/menu";

import { expect, test as componentTest } from "../fixtures";
import { MenuHarness } from "./menu.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ menu: MenuHarness }>({
  menu: async ({ page, render }, use) => use(new MenuHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("a standard menu with enabled and disabled actions", ({ menu }) => menu.standard());
When("the menu fixture renders", async ({ menu }) => menu.render());
Then("the trigger exposes collapsed menu semantics", async ({ menu }) => {
  await expect(menu.trigger).toHaveAttribute("aria-haspopup", "menu");
  await expect(menu.trigger).toHaveAttribute("aria-expanded", "false");
  await expect(menu.trigger).toHaveAttribute("aria-controls", "menu");
});
Then("the menu and its actions are hidden", async ({ page, menu }) => {
  await expect(page.getByRole("menu", { name: "Main menu" })).toBeHidden();
  await expect(menu.menu.getByRole("menuitem")).toHaveCount(0);
});
When("the user opens the menu", async ({ menu }) => {
  await menu.trigger.click();
  await expect(menu.menu.locator("m3e-menu-item").first()).toBeFocused();
});
Then("the menu is visible with all accessible actions", async ({ page, menu }) => {
  await expect(page.getByRole("menu", { name: "Main menu" })).toBeVisible();
  await expect(menu.menu.getByRole("menuitem")).toHaveCount(3);
  await expect(menu.action("Apricot")).toHaveAttribute("aria-disabled", "true");
});
When("the user closes the menu", async ({ menu }) => menu.trigger.click());
Then("the menu is hidden and the trigger is collapsed", async ({ page, menu }) => {
  await expect(page.getByRole("menu", { name: "Main menu" })).toBeHidden();
  await expect(menu.trigger).toHaveAttribute("aria-expanded", "false");
});
When("the user selects menu action {string}", async ({ menu }, name: string) => menu.action(name).click());
Then("the menu closes and focus returns to its trigger", async ({ page, menu }) => {
  await expect(page.getByRole("menu", { name: "Main menu" })).toBeHidden();
  await expect(menu.trigger).toHaveAttribute("aria-expanded", "false");
  await expect(menu.trigger).toBeFocused();
});
When("the user attempts to activate disabled menu action {string}", async ({ menu }, name: string) =>
  menu.action(name).dispatchEvent("click"),
);
Then("the disabled action remains unavailable and the menu stays open", async ({ menu }) => {
  await expect(menu.action("Apricot")).toHaveAttribute("aria-disabled", "true");
  await expect(menu.menu).toBeVisible();
});
When("the user focuses menu action {string}", async ({ menu }, name: string) => menu.action(name).focus());
When("the user presses {string} in the menu", async ({ page }, key: string) => page.keyboard.press(key));
Then("the menu is hidden", async ({ menu }) => expect(menu.menu).toBeHidden());
Then("focus moves past the menu", async ({ page }) => expect(page.locator("#after-menu")).toBeFocused());
Then("menu action {string} is focused", async ({ menu }, name: string) => expect(menu.action(name)).toBeFocused());
When("the user clicks outside the menu", async ({ page }) => page.mouse.click(0, 0));
When("the user right-clicks outside the menu", async ({ page }) => page.mouse.click(0, 0, { button: "right" }));

Given("a menu with an invalid variant", ({ menu }) => {
  menu.html = `<m3e-menu id="menu" variant="invalid"></m3e-menu>`;
});
Then("the menu uses the standard variant", async ({ menu }) =>
  expect(menu.menu).toHaveAttribute("variant", "standard"),
);

Given("an animated menu near the bottom of the viewport", async ({ menu, page }) => {
  await page.setViewportSize({ width: 1200, height: 739 });
  menu.html = `<style>html, body { height: 100%; margin: 0; }</style>
    <m3e-theme></m3e-theme>
    <button id="trigger" style="position: absolute; top: 408px; left: 100px; height: 40px">Open</button>
    <m3e-menu id="menu">${Array.from({ length: 8 }, (_, i) => `<m3e-menu-item>Action ${i}</m3e-menu-item>`).join("")}</m3e-menu>`;
});
When("the application opens the animated menu at the peak of its bounce", async ({ menu, page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await menu.menu.evaluate(async (element: M3eMenuElement) => {
    await element.show(document.querySelector<HTMLElement>("#trigger")!);
    const animation = element
      .getAnimations()
      .find((item) => item instanceof CSSAnimation && item.animationName === "bounce-open");
    if (!animation) throw new Error("Menu bounce animation did not start.");
    animation.pause();
    animation.currentTime = 140;
  });
});
Then("the bounce extends beyond the viewport without expanding the document", async ({ menu }) => {
  const result = await menu.menu.evaluate((element) => ({
    bottom: element.getBoundingClientRect().bottom,
    viewport: window.innerHeight,
    document: document.documentElement.scrollHeight,
  }));
  expect(result.bottom).toBeGreaterThan(result.viewport);
  expect(result.document).toBe(result.viewport);
});

Given("a tall menu in a short viewport", async ({ menu, page }) => {
  await page.setViewportSize({ width: 800, height: 180 });
  menu.html = `<button id="trigger" style="position: absolute; top: 70px; left: 100px; height: 40px">Open</button>
    <m3e-menu id="menu">${Array.from({ length: 8 }, (_, i) => `<m3e-menu-item>Action ${i}</m3e-menu-item>`).join("")}</m3e-menu>`;
});
When("the application opens the menu", async ({ menu }) =>
  menu.menu.evaluate((element: M3eMenuElement) => element.show(document.querySelector<HTMLElement>("#trigger")!)),
);
Then("the menu fits in the viewport and scrolls internally", async ({ menu }) => {
  await expect
    .poll(() =>
      menu.menu.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        return bounds.top >= 0 && bounds.bottom <= innerHeight && element.scrollHeight > element.clientHeight;
      }),
    )
    .toBe(true);
  await menu.action("Action 7").scrollIntoViewIfNeeded();
  await expect(menu.action("Action 7")).toBeInViewport();
});
When("the menu viewport shrinks to {int} pixels high", async ({ page }, height: number) =>
  page.setViewportSize({ width: 800, height }),
);
