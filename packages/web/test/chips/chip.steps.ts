import { createBdd } from "playwright-bdd";

import { expect } from "../fixtures";
import { test } from "./chips.steps";

const { Given, When, Then } = createBdd(test);

Given("a chip labeled Design with leading and trailing icons", ({ chips }) => {
  chips.markup =
    '<m3e-chip><span slot="icon" aria-hidden="true">*</span><span>Design</span>' +
    '<span slot="trailing-icon" aria-hidden="true">&gt;</span></m3e-chip>';
});
When("the base chips render", async ({ chips }) => chips.show());
Then("the Design chip and both icons are visible", async ({ chips }) => {
  await expect(chips.chip).toBeVisible();
  await expect(chips.chip).toContainText("Design");
  await expect(chips.chip.locator('> [slot="icon"]')).toBeVisible();
  await expect(chips.chip.locator('> [slot="trailing-icon"]')).toBeVisible();
});
Then("the base chip value is {string}", async ({ chips }, value: string) =>
  expect.poll(() => chips.value()).toBe(value),
);

Given("base chips with elevated, outlined, and unknown variants", ({ chips }) => {
  chips.markup = `<m3e-chip variant="elevated">Elevated</m3e-chip>
    <m3e-chip variant="outlined">Outlined</m3e-chip><m3e-chip variant="unknown">Fallback</m3e-chip>`;
});
Then("the base chips use elevated, outlined, and outlined variants", async ({ chips }) => {
  await expect(chips.chip.nth(0)).toHaveAttribute("variant", "elevated");
  await expect(chips.chip.nth(1)).toHaveAttribute("variant", "outlined");
  await expect
    .poll(() => chips.chip.nth(2).evaluate((element: HTMLElementTagNameMap["m3e-chip"]) => element.variant))
    .toBe("outlined");
});

Given("a vertical base chip set", ({ chips }) => {
  chips.markup = `<m3e-chip-set vertical>
    <m3e-chip>Design</m3e-chip><m3e-chip>Accessibility</m3e-chip>
  </m3e-chip-set>`;
});
Then("the base chip set has two chips and vertical orientation", async ({ page }) => {
  await expect(page.locator("m3e-chip-set")).toHaveAttribute("vertical", "");
  await expect(page.locator("m3e-chip-set m3e-chip")).toHaveCount(2);
  await expect(page.locator("m3e-chip-set")).toHaveCSS("flex-direction", "column");
});

Given("base chips with explicit, derived, and empty values", ({ chips }) => {
  chips.markup = `<m3e-chip value="explicit">Label</m3e-chip>
    <m3e-chip><span>Derived</span></m3e-chip><m3e-chip></m3e-chip>`;
});
Then("each chip value is available after its value is ready", async ({ page }) => {
  const chips = await page.locator("m3e-chip").evaluateAll(async (elements) =>
    Promise.all(
      elements.map(async (element) => {
        const chip = element as HTMLElementTagNameMap["m3e-chip"];
        const readyIsPromise = chip.valueReady instanceof Promise;
        await chip.valueReady;
        return { readyIsPromise, value: chip.value };
      }),
    ),
  );
  expect(chips).toEqual([
    { readyIsPromise: true, value: "explicit" },
    { readyIsPromise: true, value: "Derived" },
    { readyIsPromise: true, value: "" },
  ]);
});

When("the application replaces the base chip label with {string}", async ({ chips }, label: string) =>
  chips.chip.locator("> span:not([slot])").evaluate((element, text) => {
    const replacement = document.createElement("span");
    replacement.textContent = text;
    element.replaceWith(replacement);
  }, label),
);
When("the application sets the base chip value to {string}", async ({ chips }, value: string) =>
  chips.setAttribute(chips.chip, "value", value),
);

When("the application changes the nested base chip text to {string}", async ({ chips }, text: string) =>
  chips.chip.locator("> span:not([slot])").evaluate((element, value) => {
    if (!(element.firstChild instanceof Text)) throw new Error("Missing chip text");
    element.firstChild.data = value;
  }, text),
);

Given("a base chip followed by a focusable button", ({ chips }) => {
  chips.markup = "<m3e-chip>Design</m3e-chip><button>Continue</button>";
});
Then("the base chip has no keyboard tab stop", async ({ chips }) => expect(chips.chip).not.toHaveAttribute("tabindex"));
When("the user tabs past the base chip", async ({ page }) => page.keyboard.press("Tab"));
Then("the following button has focus", async ({ page }) =>
  expect(page.getByRole("button", { name: "Continue" })).toBeFocused(),
);
When("the application moves the base chip set to a new parent", async ({ chips, page }) =>
  chips.moveToNewParent(page.locator("m3e-chip-set")),
);
Then("the base chip set is in the new parent", async ({ page }) =>
  expect(page.locator("#chip-parent-2 > m3e-chip-set")).toBeVisible(),
);
When("the application appends a base chip labeled {string}", async ({ page }, label: string) =>
  page.locator("m3e-chip-set").evaluate((set, text) => {
    const chip = document.createElement("m3e-chip");
    chip.textContent = text;
    set.append(chip);
  }, label),
);
Then("the base chip set contains three chips", async ({ page }) =>
  expect(page.locator("m3e-chip-set m3e-chip")).toHaveCount(3),
);

Given("each chip type with an icon and distinct theme colors", async ({ chips, page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  chips.markup = `<style>body { --md-sys-color-primary: rgb(1, 2, 3); --md-sys-color-on-surface-variant: rgb(4, 5, 6); }</style>
    <m3e-chip><span slot="icon">*</span>Base</m3e-chip>
    <m3e-assist-chip><span slot="icon">*</span>Assist</m3e-assist-chip>
    <m3e-suggestion-chip><span slot="icon">*</span>Suggestion</m3e-suggestion-chip>
    <m3e-filter-chip><span slot="icon">*</span>Filter</m3e-filter-chip>
    <m3e-input-chip><span slot="icon">*</span>Input</m3e-input-chip>`;
});
Then("every chip uses expressive shape, spacing, and icon color", async ({ page }) => {
  const chips = page.locator("m3e-chip, m3e-assist-chip, m3e-suggestion-chip, m3e-filter-chip, m3e-input-chip");
  await expect(chips).toHaveCount(5);
  for (const chip of await chips.all()) {
    await expect(chip.locator(".base")).toHaveCSS("border-radius", "12px");
    await expect(chip.locator(".wrapper")).toHaveCSS("column-gap", "4px");
    await expect(chip.locator(".wrapper")).toHaveCSS("padding-inline-start", "8px");
    await expect(chip.locator('> [slot="icon"]')).toHaveCSS("color", "rgb(4, 5, 6)");
  }
});
When("the application changes every chip to the baseline appearance", async ({ page }) =>
  page
    .locator("m3e-chip, m3e-assist-chip, m3e-suggestion-chip, m3e-filter-chip, m3e-input-chip")
    .evaluateAll((chips) => chips.forEach((chip) => chip.setAttribute("appearance", "baseline"))),
);
Then("every chip uses baseline shape, spacing, and icon color", async ({ page }) => {
  const chips = page.locator("m3e-chip, m3e-assist-chip, m3e-suggestion-chip, m3e-filter-chip, m3e-input-chip");
  for (const chip of await chips.all()) {
    await expect(chip.locator(".base")).toHaveCSS("border-radius", "8px");
    await expect(chip.locator(".wrapper")).toHaveCSS("column-gap", "8px");
    await expect(chip.locator(".wrapper")).toHaveCSS("padding-inline-start", "8px");
    await expect(chip.locator('> [slot="icon"]')).toHaveCSS("color", "rgb(1, 2, 3)");
  }
});
When("the application assigns an invalid chip appearance", async ({ page }) =>
  page
    .locator("m3e-chip, m3e-assist-chip, m3e-suggestion-chip, m3e-filter-chip, m3e-input-chip")
    .evaluateAll((chips) => chips.forEach((chip) => chip.setAttribute("appearance", "invalid"))),
);
Then("every chip falls back to the expressive appearance", async ({ page }) => {
  const chips = page.locator("m3e-chip, m3e-assist-chip, m3e-suggestion-chip, m3e-filter-chip, m3e-input-chip");
  for (const chip of await chips.all()) {
    await expect(chip).toHaveJSProperty("appearance", "expressive");
    await expect(chip.locator(".base")).toHaveCSS("border-radius", "12px");
  }
});

Given("expressive filter and input chips", async ({ chips, page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  chips.markup = `<style>body { --md-sys-color-on-surface-variant: rgb(4, 5, 6);
      --md-sys-color-on-secondary-container: rgb(7, 8, 9); }</style>
    <m3e-filter-chip>Filter<span slot="trailing-icon">*</span></m3e-filter-chip><m3e-input-chip>Input</m3e-input-chip>`;
});
Then("the filter and input chips have unselected expressive shapes", async ({ page }) => {
  await expect(page.locator("m3e-filter-chip .base")).toHaveCSS("border-radius", "12px");
  await expect(page.locator("m3e-input-chip .base")).toHaveCSS("border-radius", "12px");
  await expect(page.locator("m3e-filter-chip .wrapper")).toHaveCSS("padding-inline-start", "16px");
  await expect(page.locator("m3e-input-chip .wrapper")).toHaveCSS("padding-inline-start", "12px");
  await expect(page.locator("m3e-filter-chip .base")).toHaveCSS("transition-property", "none");
  await expect(page.locator('m3e-filter-chip > [slot="trailing-icon"]')).toHaveCSS("color", "rgb(4, 5, 6)");
});
When("the filter chip is selected and an avatar is added to the input chip", async ({ page }) => {
  await page.locator("m3e-filter-chip").click();
  await page.locator("m3e-input-chip").evaluate((chip) => {
    const avatar = document.createElement("span");
    avatar.slot = "avatar";
    avatar.textContent = "A";
    chip.prepend(avatar);
  });
});
Then("the filter and input chips have fully rounded shapes", async ({ page }) => {
  await expect(page.locator("m3e-filter-chip .base")).toHaveCSS("border-radius", "16px");
  await expect(page.locator("m3e-input-chip .base")).toHaveCSS("border-radius", "16px");
  await expect(page.locator('m3e-filter-chip > [slot="trailing-icon"]')).toHaveCSS("color", "rgb(7, 8, 9)");
});
When("the application customizes their container shape", async ({ page }) =>
  page
    .locator("m3e-filter-chip, m3e-input-chip")
    .evaluateAll((chips) =>
      chips.forEach((chip) => (chip as HTMLElement).style.setProperty("--m3e-chip-container-shape", "3px")),
    ),
);
Then("both chips use the custom shape", async ({ page }) => {
  await expect(page.locator("m3e-filter-chip .base")).toHaveCSS("border-radius", "3px");
  await expect(page.locator("m3e-input-chip .base")).toHaveCSS("border-radius", "3px");
});
When("the application customizes their selected, avatar, and pressed shapes", async ({ page }) => {
  await page.locator("m3e-filter-chip").evaluate((chip: HTMLElement) => {
    chip.style.setProperty("--m3e-chip-selected-container-shape", "6px");
    chip.style.setProperty("--m3e-chip-pressed-container-shape", "5px");
  });
  await page.locator("m3e-input-chip").evaluate((chip: HTMLElement) => {
    chip.style.setProperty("--m3e-chip-avatar-container-shape", "7px");
    chip.style.setProperty("--m3e-chip-pressed-container-shape", "5px");
  });
});
Then("state-specific shapes override the container shape", async ({ page }) => {
  const filter = page.locator("m3e-filter-chip");
  const input = page.locator("m3e-input-chip");
  await expect(filter.locator(".base")).toHaveCSS("border-radius", "6px");
  await expect(input.locator(".base")).toHaveCSS("border-radius", "7px");
  for (const chip of [filter, input]) {
    await chip.hover();
    await page.mouse.down();
    await expect(chip.locator(".base")).toHaveCSS("border-radius", "5px");
    await page.mouse.up();
  }
});
When("the application switches them to baseline", async ({ page }) =>
  page
    .locator("m3e-filter-chip, m3e-input-chip")
    .evaluateAll((chips) => chips.forEach((chip) => chip.setAttribute("appearance", "baseline"))),
);
Then("both chips retain the custom shape", async ({ page }) => {
  await expect(page.locator("m3e-filter-chip .base")).toHaveCSS("border-radius", "3px");
  await expect(page.locator("m3e-input-chip .base")).toHaveCSS("border-radius", "3px");
});

Given("an expressive filter chip with a linear shape transition", ({ chips }) => {
  chips.markup = `<m3e-filter-chip style="--md-sys-motion-spring-fast-effects: 1s linear">Filter</m3e-filter-chip>`;
});
Then("selecting, deselecting, and pressing the filter chip morphs its shape", async ({ page }) => {
  const radii = await page
    .locator("m3e-filter-chip")
    .evaluate(async (chip: HTMLElementTagNameMap["m3e-filter-chip"]) => {
      const base = chip.shadowRoot?.querySelector<HTMLElement>(".base");
      if (!base) throw new Error("Missing chip container");
      const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      await frame();
      await frame();
      const middle = async (selected: boolean) => {
        chip.selected = selected;
        await chip.updateComplete;
        await frame();
        await frame();
        const transitions = base
          .getAnimations()
          .filter(
            (animation): animation is CSSTransition =>
              animation instanceof CSSTransition && animation.transitionProperty.startsWith("border-"),
          );
        if (!transitions.length) throw new Error("Missing border-radius transition");
        for (const transition of transitions) {
          transition.pause();
          transition.currentTime = 500;
        }
        const radius = getComputedStyle(base).borderTopLeftRadius;
        for (const transition of transitions) transition.finish();
        await frame();
        return radius;
      };
      return [await middle(true), await middle(false)];
    });
  expect(radii).toEqual(["14px", "14px"]);
  const chip = page.locator("m3e-filter-chip");
  await chip.hover();
  await page.mouse.down();
  const pressedRadius = await chip.evaluate(async (element) => {
    const base = element.shadowRoot?.querySelector<HTMLElement>(".base");
    if (!base) throw new Error("Missing chip container");
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    const transitions = base
      .getAnimations()
      .filter(
        (animation): animation is CSSTransition =>
          animation instanceof CSSTransition && animation.transitionProperty.startsWith("border-"),
      );
    if (!transitions.length) throw new Error("Missing pressed border-radius transition");
    for (const transition of transitions) {
      transition.pause();
      transition.currentTime = 500;
    }
    return getComputedStyle(base).borderTopLeftRadius;
  });
  await page.mouse.up();
  expect(pressedRadius).toBe("10px");
});

Given("expressive and baseline interactive chips", async ({ chips, page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  chips.markup = `<m3e-filter-chip>Filter</m3e-filter-chip>
    <m3e-assist-chip>Assist</m3e-assist-chip>
    <m3e-input-chip>Input</m3e-input-chip>
    <m3e-suggestion-chip appearance="baseline">Baseline</m3e-suggestion-chip>
    <m3e-assist-chip disabled-interactive>Disabled</m3e-assist-chip>`;
});
Then("pointer and keyboard presses change only enabled expressive chip shapes", async ({ page }) => {
  const filter = page.locator("m3e-filter-chip");
  await filter.hover();
  await page.mouse.down();
  await expect(filter.locator(".base")).toHaveCSS("border-radius", "8px");
  await page.mouse.up();
  await expect(filter.locator(".base")).toHaveCSS("border-radius", "16px");
  await filter.focus();
  await page.keyboard.down("Space");
  await expect(filter.locator(".base")).toHaveCSS("border-radius", "8px");
  await page.keyboard.up("Space");
  await expect(filter.locator(".base")).toHaveCSS("border-radius", "12px");

  for (const selector of ["m3e-assist-chip:not([disabled-interactive])", "m3e-input-chip"]) {
    const chip = page.locator(selector);
    await chip.hover();
    await page.mouse.down();
    await expect(chip.locator(".base")).toHaveCSS("border-radius", "8px");
    await page.mouse.up();
    await expect(chip.locator(".base")).toHaveCSS("border-radius", "12px");
  }
  const disabled = page.locator("m3e-assist-chip[disabled-interactive]");
  await disabled.hover();
  await page.mouse.down();
  await expect(disabled.locator(".base")).toHaveCSS("border-radius", "12px");
  await page.mouse.up();
  const baseline = page.locator("m3e-suggestion-chip");
  await baseline.hover();
  await page.mouse.down();
  await expect(baseline.locator(".base")).toHaveCSS("border-radius", "8px");
  await page.mouse.up();
});

Given("filter chips with and without icons and an input chip with an avatar and an icon", async ({ chips, page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  chips.markup = `<m3e-filter-chip id="plain">Plain</m3e-filter-chip>
    <m3e-filter-chip id="selected" selected><span slot="icon">*</span>Selected</m3e-filter-chip>
    <m3e-input-chip id="person"><span slot="avatar">A</span><span slot="icon">*</span>Person</m3e-input-chip>`;
});
Then("leading icons and selection indicators use icon padding and avatars use avatar padding", async ({ page }) => {
  await expect(page.locator("#selected .wrapper")).toHaveCSS("padding-inline-start", "8px");
  await expect(page.locator("#person .wrapper")).toHaveCSS("padding-inline-start", "4px");
  await expect(page.locator('#person > [slot="icon"]')).toBeHidden();
  await expect
    .poll(() =>
      page.locator("#plain").evaluate((chip) => {
        const wrapper = chip.shadowRoot?.querySelector(".wrapper");
        const label = chip.shadowRoot?.querySelector(".label");
        if (!wrapper || !label) throw new Error("Missing chip content");
        return label.getBoundingClientRect().left - wrapper.getBoundingClientRect().left;
      }),
    )
    .toBe(16);
});
When("the application customizes chip spacing and padding", async ({ page }) =>
  page.locator("#plain, #selected, #person").evaluateAll((chips) =>
    chips.forEach((chip) => {
      if (!(chip instanceof HTMLElement)) throw new Error("Expected an HTML chip");
      chip.style.setProperty("--m3e-chip-spacing", "11px");
      chip.style.setProperty("--m3e-chip-with-icon-padding-start", "13px");
      chip.style.setProperty("--m3e-chip-with-avatar-padding-start", "3px");
    }),
  ),
);
Then("custom spacing and padding preserve label alignment and avatar precedence", async ({ page }) => {
  await expect(page.locator("#selected .wrapper")).toHaveCSS("padding-inline-start", "13px");
  await expect(page.locator("#person .wrapper")).toHaveCSS("padding-inline-start", "3px");
  await expect
    .poll(() =>
      page.locator("#plain").evaluate((chip) => {
        const wrapper = chip.shadowRoot?.querySelector(".wrapper");
        const label = chip.shadowRoot?.querySelector(".label");
        if (!wrapper || !label) throw new Error("Missing chip content");
        return label.getBoundingClientRect().left - wrapper.getBoundingClientRect().left;
      }),
    )
    .toBe(16);
});
