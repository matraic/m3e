import type { M3eMenuElement } from "@m3e/web/menu";
import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";

import { expect, test as componentTest } from "../fixtures";
import { MenuHarness } from "./menu.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ menu: MenuHarness }>({
  menu: async ({ page, render }, use) => use(new MenuHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("a menu with a gap between actions", ({ menu }) => {
  menu.standard(`<m3e-menu-item>Apple</m3e-menu-item>
    <m3e-menu-gap></m3e-menu-gap>
    <m3e-menu-item>Avocado</m3e-menu-item>`);
});
When("the gap menu renders and opens", async ({ menu }) => {
  await menu.render();
  await menu.trigger.click();
  await expect(menu.action("Apple")).toBeFocused();
});
Then("the gap separates two menu surfaces", async ({ page, menu }) => {
  await expect(menu.menu.getByRole("separator")).toHaveCount(1);
  await expect
    .poll(() =>
      menu.menu.evaluate((element) => {
        const gap = element.querySelector("m3e-menu-gap");
        const surfaces = [...(element.shadowRoot?.querySelectorAll<HTMLElement>(".surface") ?? [])];
        if (!gap || surfaces.length !== 2) return false;
        const gapRect = gap.getBoundingClientRect();
        const first = surfaces[0].getBoundingClientRect();
        const second = surfaces[1].getBoundingClientRect();
        return (
          getComputedStyle(element).backgroundColor === "rgba(0, 0, 0, 0)" &&
          first.bottom < second.top &&
          first.bottom > gapRect.top &&
          second.top < gapRect.bottom &&
          getComputedStyle(gap, "::before").display === "none"
        );
      }),
    )
    .toBe(true);

  const clips = await menu.menu.evaluate((element) => {
    const surfaces = [...element.shadowRoot!.querySelectorAll<HTMLElement>(".surface")];
    const first = surfaces[0].getBoundingClientRect();
    const second = surfaces[1].getBoundingClientRect();
    const x = Math.floor(first.left + first.width / 2);
    return {
      gap: { x, y: Math.floor((first.bottom + second.top) / 2), width: 1, height: 1 },
      surface: { x: Math.floor(first.left + 5), y: Math.floor(first.top + 10), width: 1, height: 1 },
    };
  });
  await page.evaluate(() => (document.body.style.backgroundColor = "red"));
  const redGap = await page.screenshot({ clip: clips.gap });
  const redSurface = await page.screenshot({ clip: clips.surface });
  await page.evaluate(() => (document.body.style.backgroundColor = "blue"));
  expect(await page.screenshot({ clip: clips.gap })).not.toEqual(redGap);
  expect(await page.screenshot({ clip: clips.surface })).toEqual(redSurface);
});
Then("the actions next to the gap have menu-edge shapes", async ({ menu }) => {
  await expect
    .poll(() =>
      menu.menu.evaluate((element) => {
        const items = [...element.querySelectorAll("m3e-menu-item")];
        const first = items[0].shadowRoot?.querySelector<HTMLElement>(".base");
        const last = items[1].shadowRoot?.querySelector<HTMLElement>(".base");
        if (!first || !last) return false;
        const firstStyle = getComputedStyle(first);
        const lastStyle = getComputedStyle(last);
        return (
          firstStyle.borderBottomLeftRadius === firstStyle.borderTopLeftRadius &&
          lastStyle.borderTopLeftRadius === lastStyle.borderBottomLeftRadius
        );
      }),
    )
    .toBe(true);
});
When("the user presses ArrowDown in the gap menu", async ({ page }) => page.keyboard.press("ArrowDown"));
Then("the next gap menu action is focused", async ({ menu }) => expect(menu.action("Avocado")).toBeFocused());
When("the menu height is limited to {int} pixels", async ({ menu }, height: number) => {
  await menu.menu.evaluate((element, value) => {
    (element as HTMLElement).style.setProperty("--m3e-menu-container-max-height", `${value}px`);
  }, height);
});
Then("the gap appears as a divider in a scrolling menu", async ({ menu }) => {
  await expect(menu.menu.getByRole("separator")).toHaveCount(1);
  await expect
    .poll(() =>
      menu.menu.evaluate((element) => {
        const gap = element.querySelector("m3e-menu-gap");
        return (
          gap !== null &&
          element.scrollHeight > element.clientHeight &&
          getComputedStyle(gap, "::before").display === "block" &&
          element.shadowRoot?.querySelectorAll(".surface").length === 0
        );
      }),
    )
    .toBe(true);
});
Then("the actions next to the divider have ordinary interior shapes", async ({ menu }) => {
  await expect
    .poll(() =>
      menu.menu.evaluate((element) => {
        const items = [...element.querySelectorAll("m3e-menu-item")];
        const first = items[0].shadowRoot?.querySelector<HTMLElement>(".base");
        const last = items[1].shadowRoot?.querySelector<HTMLElement>(".base");
        if (!first || !last) return false;
        const firstStyle = getComputedStyle(first);
        const lastStyle = getComputedStyle(last);
        return (
          firstStyle.borderBottomLeftRadius !== firstStyle.borderTopLeftRadius &&
          lastStyle.borderTopLeftRadius !== lastStyle.borderBottomLeftRadius
        );
      }),
    )
    .toBe(true);
});

When("the gap is enlarged and the height is limited just below its preferred height", async ({ menu }) => {
  await menu.menu.evaluate((element) => {
    const host = element as HTMLElement;
    host.style.setProperty("--m3e-menu-group-gap", "40px");
  });
  await expect
    .poll(() => menu.menu.locator("m3e-menu-gap").evaluate((gap) => gap.getBoundingClientRect().height))
    .toBeGreaterThan(40);
  await menu.menu.evaluate((element) => {
    const host = element as HTMLElement;
    host.style.setProperty("--m3e-menu-container-max-height", `${host.clientHeight - 1}px`);
  });
});
Then("the divider remains visible even though its layout fits", async ({ menu }) => {
  await expect
    .poll(() =>
      menu.menu.evaluate((element) => {
        const gap = element.querySelector("m3e-menu-gap");
        return (
          gap !== null &&
          element.scrollHeight <= element.clientHeight &&
          getComputedStyle(gap, "::before").display === "block"
        );
      }),
    )
    .toBe(true);
  await expect
    .poll(() =>
      menu.menu.evaluate(
        (element) =>
          new Promise<boolean>((resolve) => {
            let frames = 0;
            const check = () => {
              const gap = element.querySelector("m3e-menu-gap");
              if (!gap || getComputedStyle(gap, "::before").display !== "block") {
                resolve(false);
              } else if (++frames === 10) {
                resolve(true);
              } else {
                requestAnimationFrame(check);
              }
            };
            requestAnimationFrame(check);
          }),
      ),
    )
    .toBe(true);
});

Given("a vibrant menu with grouped actions and two gaps", ({ menu }) => {
  menu.standard(`<m3e-menu-item-group><m3e-menu-item>Apple</m3e-menu-item></m3e-menu-item-group>
    <m3e-menu-gap></m3e-menu-gap>
    <m3e-menu-item-group><m3e-menu-item>Avocado</m3e-menu-item></m3e-menu-item-group>
    <m3e-menu-gap></m3e-menu-gap>
    <m3e-menu-item>Grapes</m3e-menu-item>`);
  menu.html = menu.html.replace(
    '<m3e-menu id="menu"',
    '<m3e-menu id="menu" variant="vibrant" style="--m3e-vibrant-menu-container-color: rgb(10, 20, 30)"',
  );
});
Then("the menu has three vibrant surfaces", async ({ menu }) => {
  await expect
    .poll(() =>
      menu.menu.evaluate((element) => {
        const surfaces = [...(element.shadowRoot?.querySelectorAll<HTMLElement>(".surface") ?? [])];
        return (
          surfaces.length === 3 &&
          surfaces.every((surface) => getComputedStyle(surface).backgroundColor === "rgb(10, 20, 30)")
        );
      }),
    )
    .toBe(true);
});
When("the first gap is hidden", async ({ menu }) => {
  await menu.menu
    .locator("m3e-menu-gap")
    .first()
    .evaluate((element) => ((element as HTMLElement).hidden = true));
});
Then("the menu has two vibrant surfaces with the remaining gap's edge shapes", async ({ menu }) => {
  await expect
    .poll(() =>
      menu.menu.evaluate((element) => {
        const surfaces = [...(element.shadowRoot?.querySelectorAll<HTMLElement>(".surface") ?? [])];
        const items = [...element.querySelectorAll("m3e-menu-item")];
        const bases = items.map((item) => item.shadowRoot?.querySelector<HTMLElement>(".base"));
        if (surfaces.length !== 2 || bases.some((base) => !base)) return false;
        const styles = bases.map((base) => getComputedStyle(base!));
        return (
          surfaces.every((surface) => getComputedStyle(surface).backgroundColor === "rgb(10, 20, 30)") &&
          styles[0].borderBottomLeftRadius !== styles[0].borderTopLeftRadius &&
          styles[1].borderTopLeftRadius !== styles[1].borderBottomLeftRadius &&
          styles[2].borderTopLeftRadius === styles[2].borderBottomLeftRadius
        );
      }),
    )
    .toBe(true);
});

When("another menu becomes active", async ({ page }) => {
  await page.evaluate(async () => {
    const other: M3eMenuElement = document.createElement("m3e-menu");
    document.body.append(other);
    await other.updateComplete;
    other.dispatchEvent(new MouseEvent("mouseenter"));
  });
});
Then("the gap-edge shapes use the inactive menu shape", async ({ menu }) => {
  await expect
    .poll(() =>
      menu.menu.evaluate((element) => {
        const items = [...element.querySelectorAll("m3e-menu-item")];
        const first = items[0].shadowRoot?.querySelector<HTMLElement>(".base");
        const last = items[1].shadowRoot?.querySelector<HTMLElement>(".base");
        if (!first || !last) return false;
        const firstStyle = getComputedStyle(first);
        const lastStyle = getComputedStyle(last);
        return (
          !element.matches(":state(--active)") &&
          firstStyle.borderBottomLeftRadius === firstStyle.borderTopLeftRadius &&
          lastStyle.borderTopLeftRadius === lastStyle.borderBottomLeftRadius &&
          firstStyle.borderBottomLeftRadius === firstStyle.borderBottomRightRadius &&
          parseFloat(firstStyle.borderBottomLeftRadius) < 12
        );
      }),
    )
    .toBe(true);
});

When("an action is added to the second group", async ({ menu }) => {
  await menu.menu
    .locator("m3e-menu-item-group")
    .nth(1)
    .evaluate((group) => {
      const item = document.createElement("m3e-menu-item");
      item.textContent = "Banana";
      group.append(item);
    });
  await expect(menu.action("Banana")).toBeVisible();
});
When("the user presses ArrowDown twice in the gap menu", async ({ page }) => {
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
});
Then("the added gap menu action is focused", async ({ menu }) => expect(menu.action("Banana")).toBeFocused());

When("the closed gap menu is moved and reopened", async ({ page, menu }) => {
  await menu.trigger.click();
  await menu.menu.evaluate((element) => document.querySelector("#menu-destination")?.append(element));
  await menu.trigger.click();
  await expect(page.getByRole("menuitem", { name: "Apple" })).toBeFocused();
});
When("the only gap is hidden", async ({ menu }) => {
  await menu.menu.locator("m3e-menu-gap").evaluate((element) => ((element as HTMLElement).hidden = true));
});
Then("the menu returns to a single surface", async ({ menu }) => {
  await expect
    .poll(() =>
      menu.menu.evaluate((element) => {
        const gap = element.querySelector("m3e-menu-gap");
        return (
          gap !== null &&
          getComputedStyle(gap).display === "none" &&
          getComputedStyle(gap, "::before").display === "none" &&
          getComputedStyle(element).backgroundColor !== "rgba(0, 0, 0, 0)" &&
          element.shadowRoot?.querySelectorAll(".surface").length === 0
        );
      }),
    )
    .toBe(true);
});
