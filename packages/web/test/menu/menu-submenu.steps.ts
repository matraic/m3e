import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";
import type { M3eMenuElement } from "@m3e/web/menu";

import { expect, test as componentTest } from "../fixtures";
import { setSurroundingDirection } from "../directionality";
import { MenuHarness } from "./menu.harness";

export const test = mergeTests(componentTest, bddTest).extend<{
  menu: MenuHarness;
}>({
  menu: async ({ page, render }, use) => use(new MenuHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("a menu with a Fruits submenu", ({ menu }) => menu.submenuMenu());
Given("a narrow menu with a long Fruits submenu", async ({ menu, page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  menu.html = `<div style="position: absolute; left: 150px; top: 40px">
      <m3e-button id="trigger"><m3e-menu-trigger for="menu">Open</m3e-menu-trigger></m3e-button>
    </div>
    <m3e-menu id="menu" aria-label="Main menu">
      <m3e-menu-item><m3e-menu-trigger for="submenu">A fairly long menu item label</m3e-menu-trigger></m3e-menu-item>
    </m3e-menu>
    <m3e-menu id="submenu" aria-label="Fruits">
      <m3e-menu-item>A fairly long submenu item label</m3e-menu-item>
    </m3e-menu>`;
});
When("the submenu fixture renders", async ({ menu }) => menu.render());
Then("the submenu action exposes collapsed popup semantics", async ({ page }) => {
  const fruits = page.locator("#menu m3e-menu-item").first();
  await expect(fruits).toHaveAttribute("aria-haspopup", "menu");
  await expect(fruits).toHaveAttribute("aria-expanded", "false");
  await expect(fruits).toHaveAttribute("aria-controls", "submenu");
});
Then("the submenu is hidden from the accessibility tree", async ({ page }) => {
  await expect(page.getByRole("menu", { name: "Fruits" })).toBeHidden();
  await expect(page.getByRole("menuitem", { name: "Apricot" })).toHaveCount(0);
});
When("the user opens the root menu", async ({ menu }) => {
  await menu.trigger.click();
  await expect(menu.menu.locator("m3e-menu-item").first()).toBeFocused();
});
When("the user activates submenu action {string}", async ({ page }, name: string) =>
  page.getByRole("menuitem", { name }).click(),
);
Then("the submenu is visible and announced as expanded", async ({ page }) => {
  await expect(page.getByRole("menu", { name: "Fruits" })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "Fruits" })).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("menuitem", { name: "Apricot" })).toBeVisible();
});
When("the user selects submenu action {string}", async ({ page }, name: string) =>
  page.getByRole("menuitem", { name }).click(),
);
Then("the menu hierarchy is closed and focus returns to the root trigger", async ({ menu }) => {
  await expect(menu.menu).toBeHidden();
  await expect(menu.submenu).toBeHidden();
  await expect(menu.trigger).toHaveAttribute("aria-expanded", "false");
  await expect(menu.trigger).toBeFocused();
});
When("the user focuses submenu action {string}", async ({ page }, name: string) =>
  page.getByRole("menuitem", { name }).focus(),
);
When("the user presses {string} in the submenu parent", async ({ page }, key: string) => page.keyboard.press(key));
Then("the submenu is visible", async ({ menu }) => expect(menu.submenu).toBeVisible());
When("the user presses {string} in the submenu", async ({ page }, key: string) => page.keyboard.press(key));
Then("the submenu stays inside the viewport", async ({ menu, page }) => {
  await expect(menu.submenu).toBeVisible();
  const viewport = page.viewportSize();
  if (!viewport) throw new Error("The viewport must have a size.");
  await expect
    .poll(async () => {
      const bounds = await menu.submenu.boundingBox();
      return bounds ? bounds.x >= 0 && bounds.x + bounds.width <= viewport.width : false;
    })
    .toBe(true);
});
Then("the submenu is hidden and focus returns to {string}", async ({ page, menu }, name: string) => {
  await expect(menu.submenu).toBeHidden();
  await expect(page.getByRole("menuitem", { name })).toBeFocused();
});
Then("the root menu remains visible", async ({ menu }) => expect(menu.menu).toBeVisible());
When(
  "the user opens the hovered submenu with {string} and closes it with Escape",
  async ({ page, menu }, action: string) => {
    await page.clock.install();
    await page.clock.pauseAt(Date.now() + 1000);
    const item = menu.action("Fruits");
    const bounds = await item.boundingBox();
    if (!bounds) throw new Error("Submenu action is missing.");
    const x = bounds.x + bounds.width / 2;
    const y = bounds.y + bounds.height / 2;
    await page.mouse.move(x, y);
    if (action === "click") {
      await page.mouse.click(x, y);
    } else if (action === "keyboard") {
      await item.focus();
      await page.keyboard.press("ArrowRight");
    } else {
      throw new Error(`Unknown submenu action: ${action}`);
    }
    await expect(menu.submenu).toBeVisible();
    await menu.action("Apricot").focus();
    await page.keyboard.press("Escape");
    await expect(menu.submenu).toBeHidden();
  },
);
Then("the submenu stays closed after the hover delay", async ({ page, menu }) => {
  await page.clock.runFor(600);
  await expect(menu.submenu).toBeHidden();
  await expect(menu.action("Fruits")).toHaveAttribute("aria-expanded", "false");
});
When("the menu hierarchy's surrounding direction is {string}", async ({ menu }, direction: string) => {
  await setSurroundingDirection(menu.menu, direction);
  await setSurroundingDirection(menu.submenu, direction);
});
When("the root menu trigger is centered for positioning", async ({ menu }) =>
  menu.trigger.evaluate((trigger) => {
    trigger.style.cssText = "position: fixed; left: 500px; top: 100px; width: 120px";
  }),
);
Then("the root menu aligns with the {string} edge of its trigger", async ({ menu }, edge: string) => {
  if (edge !== "left" && edge !== "right") throw new Error(`Unknown edge: ${edge}`);
  await expect
    .poll(async () => {
      const surface = await menu.menu.boundingBox();
      const trigger = await menu.trigger.boundingBox();
      if (!surface || !trigger) throw new Error("Menu or trigger is missing.");
      return Math.abs(
        (edge === "left" ? surface.x : surface.x + surface.width) -
          (edge === "left" ? trigger.x : trigger.x + trigger.width),
      );
    })
    .toBeLessThan(3);
});
When("the root menu uses left-to-right CSS direction", async ({ menu }) =>
  menu.menu.evaluate((element) => {
    element.style.direction = "ltr";
  }),
);
Then("the root menu retains its left-to-right CSS direction", async ({ menu }) =>
  expect.poll(() => menu.menu.evaluate((element) => element.style.direction)).toBe("ltr"),
);
When("the application changes the menu direction to {string} while opening it", async ({ menu }, direction: string) =>
  menu.menu.evaluate(async (element: M3eMenuElement, direction) => {
    const trigger = document.querySelector<HTMLElement>("#trigger")!;
    const opening = element.show(trigger);
    element.dir = direction;
    await opening;
  }, direction),
);
When("the application interrupts the opening menu by {string}", async ({ menu }, action: string) =>
  menu.menu.evaluate(async (element: M3eMenuElement, action) => {
    const trigger = document.querySelector<HTMLElement>("#trigger")!;
    const opening = element.show(trigger);
    if (action === "hiding") element.hide();
    else if (action === "disconnecting") element.remove();
    else throw new Error(`Unknown interruption: ${action}`);
    await opening;
    document.body.append(element);
  }, action),
);
Then("the interrupted menu stays closed", async ({ menu }) => {
  await expect(menu.menu).toBeHidden();
  await expect(menu.trigger).toHaveAttribute("aria-expanded", "false");
});

Given("a scrollable menu with a submenu", ({ menu }) => menu.scrollingMenu());
When("the scrollable menu fixture renders", async ({ menu }) => menu.render());
When("the user opens submenu {string}", async ({ page }, name: string) => page.getByRole("menuitem", { name }).click());
Then("both open menus follow their scrolling ancestors", async ({ page, menu }) => {
  const rootBefore = await menu.menu.boundingBox();
  const submenuBefore = await menu.submenu.boundingBox();
  if (!rootBefore || !submenuBefore) throw new Error("Open menus must have bounds before scrolling.");

  await page.mouse.move(0, 0);
  await page.locator("#scroller").evaluate((element) => (element.scrollTop = 40));
  await expect.poll(() => page.locator("#scroller").evaluate((element) => element.scrollTop)).toBe(40);
  await expect
    .poll(async () => {
      const bounds = await menu.menu.boundingBox();
      return bounds ? Math.round(rootBefore.y - bounds.y) : null;
    })
    .toBe(40);
  await expect
    .poll(async () => {
      const bounds = await menu.submenu.boundingBox();
      return bounds ? Math.abs(submenuBefore.y - bounds.y - 40) : null;
    })
    .toBeLessThanOrEqual(8);

  const submenuAfterAncestorScroll = await menu.submenu.boundingBox();
  if (!submenuAfterAncestorScroll) throw new Error("The open submenu must have bounds after scrolling.");
  await menu.menu.evaluate((element) => (element.scrollTop = 25));
  await expect.poll(() => menu.menu.evaluate((element) => element.scrollTop)).toBe(25);
  await expect
    .poll(async () => {
      const bounds = await menu.submenu.boundingBox();
      return bounds ? Math.abs(submenuAfterAncestorScroll.y - bounds.y - 25) : null;
    })
    .toBeLessThanOrEqual(8);
  await expect(menu.menu).toBeVisible();
  await expect(menu.submenu).toBeVisible();
});

Given("a menu with a Fruits submenu on a scrolled page", ({ menu }) => {
  menu.submenuMenu();
  menu.html += `<style>body { height: 2000px; } #trigger { position: absolute; top: 900px; left: 100px; }</style>`;
});
When("the user scrolls the page to the menu trigger", async ({ page }) => {
  await page.evaluate(() => window.scrollTo(0, 600));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(600);
});

Given("a gapped menu with a Fruits submenu", ({ menu }) => {
  menu.submenuMenu();
  menu.html = menu.html
    .replace(
      "<m3e-menu-item>Grapes</m3e-menu-item>",
      "<m3e-menu-gap></m3e-menu-gap><m3e-menu-item>Grapes</m3e-menu-item>",
    )
    .replace(
      "<m3e-menu-item>Avocado</m3e-menu-item>",
      "<m3e-menu-gap></m3e-menu-gap><m3e-menu-item>Avocado</m3e-menu-item>",
    );
});
When("the user hovers over submenu action {string}", async ({ page }, name: string) =>
  page.getByRole("menuitem", { name, exact: true }).hover(),
);
Then(
  "the submenu surface aligns with submenu action {string} and its items are inset",
  async ({ page, menu }, name: string) => {
    await expect(menu.submenu).toBeVisible();
    await expect
      .poll(async () => {
        const parent = await page.getByRole("menuitem", { name, exact: true }).boundingBox();
        const surface = await menu.submenu.boundingBox();
        const child = await menu.submenu.locator("m3e-menu-item").first().boundingBox();
        const padding = await menu.submenu.evaluate((element) => {
          const base = element.shadowRoot?.querySelector<HTMLElement>(".base");
          return base ? parseFloat(getComputedStyle(base).paddingTop) : 0;
        });
        return (
          parent !== null &&
          surface !== null &&
          child !== null &&
          padding > 0 &&
          Math.abs(parent.y - surface.y) <= 1 &&
          Math.abs(child.y - parent.y - padding) <= 1
        );
      })
      .toBe(true);
  },
);
When("the user hovers over submenu action {string} again", async ({ page }, name: string) => {
  await page.getByRole("menuitem", { name, exact: true }).hover();
  await page.waitForTimeout(650);
});

Given("a three-level menu with gaps", ({ menu }) => {
  menu.html = `<m3e-button id="trigger"><m3e-menu-trigger for="menu">Open</m3e-menu-trigger></m3e-button>
    <m3e-menu id="menu" aria-label="Main menu">
      <m3e-menu-item><m3e-menu-trigger for="submenu">Fruits</m3e-menu-trigger></m3e-menu-item>
      <m3e-menu-gap></m3e-menu-gap>
      <m3e-menu-item>Grapes</m3e-menu-item>
    </m3e-menu>
    <m3e-menu id="submenu" aria-label="Fruits">
      <m3e-menu-item><m3e-menu-trigger for="nested">Apples</m3e-menu-trigger></m3e-menu-item>
      <m3e-menu-gap></m3e-menu-gap>
      <m3e-menu-item>Avocado</m3e-menu-item>
    </m3e-menu>
    <m3e-menu id="nested" aria-label="Apples">
      <m3e-menu-item>Fuji</m3e-menu-item>
      <m3e-menu-gap></m3e-menu-gap>
      <m3e-menu-item>Gala</m3e-menu-item>
    </m3e-menu>`;
});
When("the animated submenu fixture renders", async ({ menu, page }) => {
  await menu.render();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => document.documentElement.style.setProperty("--md-sys-motion-duration-short-2", "1000ms"));
});
Then("selecting the final action fades the menu surfaces without moving them", async ({ page }) => {
  const menus = page.locator("#menu, #submenu, #nested");
  await expect(menus).toHaveCount(3);
  for (const id of ["menu", "submenu", "nested"]) {
    await expect(page.locator(`#${id} .surface`)).toHaveCount(2);
  }
  await page.waitForFunction(() => {
    const menus = document.querySelectorAll("#menu, #submenu, #nested");
    return [...menus].every((element) =>
      element.getAnimations().every((animation) => animation.playState !== "running"),
    );
  });
  const measure = () =>
    menus.evaluateAll((elements) =>
      elements.flatMap((element) =>
        [...(element.shadowRoot?.querySelectorAll(".surface") ?? [])].map((surface) => {
          const rect = surface.getBoundingClientRect();
          return { y: rect.y, height: rect.height };
        }),
      ),
    );
  const before = await measure();
  await page.getByRole("menuitem", { name: "Fuji", exact: true }).click();
  await page.waitForFunction(() => {
    const menu = document.getElementById("menu");
    const opacity = menu ? Number(getComputedStyle(menu).opacity) : 0;
    return menu && !menu.matches(":popover-open") && opacity > 0.1 && opacity < 0.8;
  });
  const during = await measure();
  const opacities = await menus.evaluateAll((elements) =>
    elements.map((element) => Number(getComputedStyle(element).opacity)),
  );
  for (const opacity of opacities) {
    expect(opacity).toBeGreaterThan(0);
    expect(opacity).toBeLessThan(1);
  }
  expect(during).toHaveLength(before.length);
  for (let i = 0; i < before.length; i++) {
    expect(Math.abs(during[i].y - before[i].y)).toBeLessThanOrEqual(1);
    expect(Math.abs(during[i].height - before[i].height)).toBeLessThanOrEqual(1);
  }
});

Given("a standalone menu with a gap", ({ menu }) => {
  menu.standard(`<m3e-menu-item>Apple</m3e-menu-item>
    <m3e-menu-gap></m3e-menu-gap>
    <m3e-menu-item>Avocado</m3e-menu-item>`);
});
Then("selecting standalone action {string} scales the menu while it fades", async ({ page }, name: string) => {
  await page.waitForFunction(() => {
    const menu = document.getElementById("menu");
    return menu && menu.getAnimations().every((animation) => animation.playState !== "running");
  });
  await page.getByRole("menuitem", { name, exact: true }).click();
  await page.waitForFunction(() => {
    const menu = document.getElementById("menu");
    const opacity = menu ? Number(getComputedStyle(menu).opacity) : 0;
    return menu && !menu.matches(":popover-open") && opacity > 0.1 && opacity < 0.8;
  });
  const scale = await page
    .locator("#menu")
    .evaluate((element) => new DOMMatrix(getComputedStyle(element).transform).m22);
  expect(scale).toBeLessThan(0.99);
});

Given("a movable menu with enabled and disabled actions", ({ menu }) => menu.standard());
When("the menu movement fixture renders", async ({ menu }) => menu.render());
When("the application moves the closed menu to another parent", async ({ menu }) =>
  menu.menu.evaluate((element) => {
    const destination = document.querySelector("#menu-destination");
    if (!destination) throw new Error("Menu destination is missing.");
    destination.append(element);
  }),
);
Then("the trigger still controls the menu", async ({ menu }) => {
  await expect(menu.trigger).toHaveAttribute("aria-haspopup", "menu");
  await expect(menu.trigger).toHaveAttribute("aria-controls", "menu");
  await expect(menu.trigger).toHaveAttribute("aria-expanded", "false");
});
When("the user opens the moved menu", async ({ menu }) => menu.trigger.click());
Then("the moved menu is visible with all accessible actions", async ({ menu }) => {
  await expect(menu.menu).toBeVisible();
  await expect(menu.menu.getByRole("menuitem")).toHaveCount(3);
});
Given("a menu with two trigger buttons", ({ menu }) => menu.twoTriggerMenu());
When("the user opens the first root menu", async ({ menu, page }) => {
  await page.locator("#first-trigger").click();
  await expect(menu.menu.locator("m3e-menu-item").first()).toBeFocused();
});
Then("the root menu is visible", async ({ menu }) => expect(menu.menu).toBeVisible());
When("the application moves the menu trigger to the second button", async ({ page }) =>
  page.locator("#first-trigger m3e-menu-trigger").evaluate((element) => {
    const destination = document.querySelector("#second-trigger");
    if (!destination) throw new Error("Second menu trigger button is missing.");
    destination.append(element);
  }),
);
Then("the first button no longer announces a menu", async ({ page }) => {
  await expect(page.locator("#first-trigger")).not.toHaveAttribute("aria-haspopup");
  await expect(page.locator("#first-trigger")).not.toHaveAttribute("aria-expanded");
  await expect(page.locator("#first-trigger")).not.toHaveAttribute("aria-controls");
});
Then("the second button announces a collapsed menu", async ({ page }) => {
  await expect(page.locator("#second-trigger")).toHaveAttribute("aria-haspopup", "menu");
  await expect(page.locator("#second-trigger")).toHaveAttribute("aria-controls", "menu");
  await expect(page.locator("#second-trigger")).toHaveAttribute("aria-expanded", "false");
});
Then("the root menu is hidden", async ({ menu }) => expect(menu.menu).toBeHidden());
When("the user opens the root menu from the second button", async ({ menu, page }) => {
  await page.locator("#second-trigger").click();
  await expect(menu.menu.locator("m3e-menu-item").first()).toBeFocused();
});
Then("the second button announces an expanded menu", async ({ page }) =>
  expect(page.locator("#second-trigger")).toHaveAttribute("aria-expanded", "true"),
);
