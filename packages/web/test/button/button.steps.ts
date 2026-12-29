import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";

import type { M3eButtonElement } from "@m3e/web/button";

import { expect, test as componentTest } from "../fixtures";
import { ButtonHarness } from "./button.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ button: ButtonHarness }>({
  button: async ({ page, render }, use) => use(new ButtonHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

When("a button with loading content renders", async ({ render }) => {
  await render(`<m3e-button toggle>
    <span slot="icon">Leading</span>
    <span slot="trailing-icon">Trailing</span>
    <span slot="loading-indicator">Indicator</span>
    <span slot="loading-label">Saving</span>
    Save
  </m3e-button>`);
});
Then("its loading state preserves focus and prevents activation", async ({ page }) => {
  const button = page.locator("m3e-button");
  await expect(button).toHaveAccessibleName("Save");
  await expect(button.locator('[slot="loading-indicator"]')).toBeHidden();
  await button.focus();
  await button.evaluate(async (element: M3eButtonElement) => {
    element.addEventListener("click", () => element.setAttribute("data-clicked", ""));
    element.loading = true;
    await element.updateComplete;
  });
  await expect(button).toBeFocused();
  await expect(button).toHaveAttribute("aria-disabled", "true");
  await expect(button).toHaveAttribute("aria-busy", "true");
  await expect(button).toHaveAccessibleName("Saving");
  await expect(button.locator('[slot="icon"]')).toBeHidden();
  await expect(button.locator('[slot="trailing-icon"]')).toBeVisible();
  await expect(button.locator('[slot="loading-indicator"]')).toBeVisible();
  await page.emulateMedia({ forcedColors: "active" });
  const colors = await button.evaluate((element) => {
    const base = element.shadowRoot?.querySelector(".base");
    if (!base) throw new Error("Button base is missing.");
    const reference = document.createElement("span");
    reference.style.color = "GrayText";
    document.body.append(reference);
    const result = { outline: getComputedStyle(base).outlineColor, disabled: getComputedStyle(reference).color };
    reference.remove();
    return result;
  });
  expect(colors.outline).toBe(colors.disabled);
  await page.emulateMedia({ forcedColors: "none" });
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  await button.evaluate((element: M3eButtonElement) => element.click());
  const box = await button.boundingBox();
  if (!box) throw new Error("Loading button is missing.");
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(button).not.toHaveAttribute("data-clicked");
  await expect(button).not.toHaveAttribute("selected");
  await expect(button).toBeFocused();
  await button.evaluate(async (element: M3eButtonElement) => {
    element.loading = false;
    await element.updateComplete;
  });
  await expect(button).toHaveAccessibleName("Save");
  await expect(button.locator('[slot="icon"]')).toBeVisible();
  await expect(button.locator('[slot="loading-indicator"]')).toBeHidden();
  await expect(button).not.toHaveAttribute("aria-busy");
  await expect(button).not.toHaveAttribute("aria-disabled");
  await page.keyboard.press("Enter");
  await expect(button).toHaveAttribute("selected", "");
});

When("a button with a trailing loading indicator renders", async ({ render }) => {
  await render(`<m3e-button loading-position="trailing" toggle selected>
    <span slot="icon">Leading</span>
    <span slot="selected-icon">Selected icon</span>
    <span slot="trailing-icon">Trailing</span>
    <span slot="loading-indicator">Indicator</span>
    Save
  </m3e-button>`);
});
Then("loading replaces its trailing icon and retains the leading icon", async ({ page }) => {
  const button = page.locator("m3e-button");
  await button.evaluate(async (element: M3eButtonElement) => {
    element.loading = true;
    await element.updateComplete;
  });
  const selected = button.locator('[slot="selected-icon"]');
  const indicator = button.locator('[slot="loading-indicator"]');
  const label = button.locator(".label");
  await expect(selected).toBeVisible();
  await expect(button.locator('[slot="icon"]')).toBeHidden();
  await expect(button.locator('[slot="trailing-icon"]')).toBeHidden();
  await expect(indicator).toBeVisible();
  await expect(button).toHaveAccessibleName("Save");
  const labelBox = await label.boundingBox();
  const indicatorBox = await indicator.boundingBox();
  if (!labelBox || !indicatorBox) throw new Error("Loading label or indicator is missing.");
  expect(indicatorBox.x).toBeGreaterThan(labelBox.x + labelBox.width);
  await button.evaluate(async (element: M3eButtonElement) => {
    element.loadingPosition = "leading";
    await element.updateComplete;
  });
  await expect(selected).toBeHidden();
  await expect(button.locator('[slot="trailing-icon"]')).toBeVisible();
  await expect(indicator).toBeVisible();
});

When("a selected button with a centered loading indicator renders", async ({ render }) => {
  await render(`<m3e-button loading-position="center" toggle selected>
    <span slot="icon">Leading</span>
    <span slot="selected-icon">Selected icon</span>
    <span slot="trailing-icon">Trailing</span>
    <m3e-loading-indicator slot="loading-indicator"></m3e-loading-indicator>
    <span slot="selected">A longer selected label</span>
    <span slot="loading-label">Saving</span>
    Save
  </m3e-button>`);
});
Then("the centered indicator preserves its width, icons, and accessible loading label", async ({ page }) => {
  const button = page.locator("m3e-button");
  const indicator = button.locator('[slot="loading-indicator"]');
  const label = button.locator(".label");
  await expect(button).toHaveAccessibleName("A longer selected label");
  const before = await button.boundingBox();
  if (!before) throw new Error("Button is missing.");
  await button.focus();
  await button.evaluate(async (element: M3eButtonElement) => {
    element.loading = true;
    await element.updateComplete;
  });
  await expect(button).toHaveAccessibleName("Saving");
  await expect(button).toBeFocused();
  await expect(label).toHaveCSS("opacity", "0");
  await expect(indicator).toBeVisible();
  await expect(button.locator('[slot="selected-icon"]')).toBeVisible();
  await expect(button.locator('[slot="trailing-icon"]')).toBeVisible();
  const after = await button.boundingBox();
  const indicatorBox = await indicator.boundingBox();
  if (!after || !indicatorBox) throw new Error("Button or indicator is missing.");
  expect(after.width).toBeCloseTo(before.width, 1);
  expect(indicatorBox.x + indicatorBox.width / 2).toBeCloseTo(after.x + after.width / 2, 1);
  await button.locator('[slot="loading-label"]').evaluate((element) => element.remove());
  await expect(button).toHaveAccessibleName("A longer selected label");
  await indicator.evaluate((element) => element.remove());
  await expect(label).toHaveCSS("opacity", "1");
  await expect(button).toHaveAccessibleName("A longer selected label");
  await expect(button.locator('[slot="selected-icon"]')).toBeVisible();
  await expect(button.locator('[slot="trailing-icon"]')).toBeVisible();
});

When("a toggle button with an automatic loading indicator renders", async ({ render }) => {
  await render(`<m3e-button toggle loading>
    <span slot="selected-icon">Selected icon</span>
    <span slot="trailing-icon">Trailing</span>
    <m3e-loading-indicator slot="loading-indicator"></m3e-loading-indicator>
    Save
  </m3e-button>`);
});
Then("its loading indicator follows changes to the displayed icons", async ({ page }) => {
  const button = page.locator("m3e-button");
  const base = button.locator(".base");
  const indicator = button.locator('[slot="loading-indicator"]');
  await expect.poll(() => button.evaluate((element: M3eButtonElement) => element.loadingPosition)).toBe("auto");
  await expect(base).toHaveAttribute("data-loading-position", "trailing");
  await expect(button.locator('[slot="selected-icon"]')).toBeHidden();
  await expect(button.locator('[slot="trailing-icon"]')).toBeHidden();
  await expect(indicator).toBeVisible();
  await button.evaluate(async (element: M3eButtonElement) => {
    element.selected = true;
    await element.updateComplete;
  });
  await expect(base).toHaveAttribute("data-loading-position", "leading");
  await expect(button.locator('[slot="selected-icon"]')).toBeHidden();
  await expect(button.locator('[slot="trailing-icon"]')).toBeVisible();
  await button.locator('[slot="selected-icon"]').evaluate((element) => element.remove());
  await expect(base).toHaveAttribute("data-loading-position", "trailing");
  await expect(button.locator('[slot="trailing-icon"]')).toBeHidden();
  await button.locator('[slot="trailing-icon"]').evaluate((element) => element.remove());
  await expect(base).toHaveAttribute("data-loading-position", "center");
  await expect(button.locator(".label")).toHaveCSS("opacity", "0");
  await expect(button).toHaveAccessibleName("Save");
  await button.evaluate((element) => {
    const icon = document.createElement("span");
    icon.slot = "icon";
    icon.textContent = "Leading";
    element.append(icon);
  });
  await expect(base).toHaveAttribute("data-loading-position", "leading");
  await expect(button.locator('[slot="icon"]')).toBeHidden();
  await expect(button.locator(".label")).toHaveCSS("opacity", "1");
  await indicator.evaluate((element) => element.remove());
  await expect(button.locator('[slot="icon"]')).toBeVisible();
  await expect(button).toHaveAccessibleName("Save");
});

When("a button with an invalid loading position renders", async ({ render }) => {
  await render('<m3e-button loading-position="invalid">Save</m3e-button>');
});
Then("its loading position is auto", async ({ page }) => {
  const button = page.locator("m3e-button");
  await expect.poll(() => button.evaluate((element: M3eButtonElement) => element.loadingPosition)).toBe("auto");
  await expect(button).toHaveAttribute("loading-position", "auto");
});

When("a selected button without loading content renders", async ({ render }) => {
  await render(`<m3e-button toggle selected disabled-interactive aria-busy="false" href="#destination">
    <span slot="icon">Leading</span>
    <span slot="selected-icon">Selected icon</span>
    <span slot="selected">Stop</span>
    Start
  </m3e-button>`);
});
Then("its loading state preserves its selected label and existing disabled state", async ({ page }) => {
  const button = page.locator("m3e-button");
  await button.evaluate(async (element: M3eButtonElement) => {
    element.loading = true;
    await element.updateComplete;
  });
  await expect(button).toHaveAccessibleName("Stop");
  await expect(button.locator('[slot="selected-icon"]')).toBeVisible();
  await expect(button).toHaveAttribute("aria-busy", "true");
  await expect(button.locator("a")).toHaveCount(0);
  await button.evaluate(async (element: M3eButtonElement) => {
    element.loading = false;
    await element.updateComplete;
  });
  await expect(button).toHaveAttribute("aria-busy", "false");
  await expect(button).toHaveAttribute("aria-disabled", "true");
  await expect(button).toHaveAttribute("disabled-interactive", "");
  await expect(button).toHaveAccessibleName("Stop");
});

When("loading submit and link buttons render", async ({ render }) => {
  await render(`<form id="loading-form">
    <m3e-text-field label="Name" name="name"></m3e-text-field>
    <m3e-button id="loading-submit" type="submit" loading>Submit</m3e-button>
  </form>
  <m3e-button id="loading-link" href="#destination" loading>Open</m3e-button>`);
});
Then("neither the form nor the link is activated", async ({ page }) => {
  const form = page.locator("#loading-form");
  await form.evaluate((element) => {
    element.addEventListener("submit", (e) => {
      e.preventDefault();
      element.setAttribute("data-submitted", "");
    });
  });
  const submit = page.locator("#loading-submit");
  const link = page.locator("#loading-link");
  await expect(submit).toHaveAttribute("aria-disabled", "true");
  await expect(link).toHaveAttribute("aria-disabled", "true");
  await expect(link.locator("a")).toHaveCount(0);
  await submit.evaluate((element: M3eButtonElement) => element.click());
  await link.evaluate((element: M3eButtonElement) => element.click());
  await page.locator("m3e-text-field input").press("Enter");
  await page.waitForTimeout(100);
  await expect(form).not.toHaveAttribute("data-submitted");
  expect(new URL(page.url()).hash).toBe("");
});

When("buttons with loading and circular progress indicators render", async ({ render }) => {
  const indicators = [
    '<m3e-loading-indicator aria-hidden="true"></m3e-loading-indicator>',
    '<m3e-loading-indicator variant="contained" aria-hidden="true"></m3e-loading-indicator>',
    '<m3e-circular-progress-indicator indeterminate aria-hidden="true"></m3e-circular-progress-indicator>',
    '<m3e-circular-progress-indicator variant="wavy" indeterminate aria-hidden="true"></m3e-circular-progress-indicator>',
  ];
  await render(
    ["icon", "selected-icon", "trailing-icon"]
      .flatMap((slot) =>
        indicators.map(
          (indicator) =>
            `<m3e-button toggle ${slot === "selected-icon" ? "selected" : ""}
              style="--m3e-button-icon-size: 28px">${indicator.replace(" ", ` slot="${slot}" `)}Save</m3e-button>`,
        ),
      )
      .join(""),
  );
});
Then("the button indicators fit their icon slots", async ({ page }) => {
  const indicators = page.locator("m3e-button m3e-loading-indicator, m3e-button m3e-circular-progress-indicator");
  await expect(indicators).toHaveCount(12);
  for (const indicator of await indicators.all()) {
    await expect(indicator).toBeVisible();
    await expect(indicator).toHaveCSS("width", "28px");
    await expect(indicator).toHaveCSS("height", "28px");
    if ((await indicator.getAttribute("variant")) === "contained") {
      const activeWidth = await indicator
        .locator(".active-indicator")
        .evaluate((el) => parseFloat(getComputedStyle(el).width));
      expect(activeWidth).toBeLessThan(28);
    }
  }
  const spinners = page.locator("m3e-button m3e-circular-progress-indicator");
  const wavy = page.locator('m3e-button m3e-circular-progress-indicator[variant="wavy"]');
  for (const spinner of await wavy.all()) {
    await expect(spinner.locator(".amplitude-and-wavelength")).toHaveCSS("height", "8.75px");
  }
  for (const spinner of await spinners.all()) {
    const stroke = spinner.locator("path.active-track").first();
    await expect.poll(async () => Number(await stroke.getAttribute("stroke-width"))).toBeCloseTo(2.8, 1);
  }
  await page.locator("m3e-button").evaluateAll((buttons) => {
    for (const button of buttons) button.style.setProperty("--m3e-button-icon-size", "40px");
  });
  for (const spinner of await spinners.all()) {
    await expect(spinner).toHaveCSS("width", "40px");
    const stroke = spinner.locator("path.active-track").first();
    await expect.poll(async () => Number(await stroke.getAttribute("stroke-width"))).toBeCloseTo(4, 1);
  }
  for (const spinner of await wavy.all()) {
    await expect(spinner.locator(".amplitude-and-wavelength")).toHaveCSS("height", "12.5px");
  }
  await page.locator("m3e-button").evaluateAll((buttons) => {
    for (const button of buttons) {
      button.style.setProperty("--m3e-circular-progress-indicator-thickness", "3.5px");
      button.style.setProperty("--m3e-circular-wavy-progress-indicator-wavelength", "9px");
    }
  });
  for (const spinner of await spinners.all()) {
    const stroke = spinner.locator("path.active-track").first();
    await expect.poll(async () => Number(await stroke.getAttribute("stroke-width"))).toBeCloseTo(3.5, 1);
  }
  for (const spinner of await wavy.all()) {
    await expect(spinner.locator(".amplitude-and-wavelength")).toHaveCSS("height", "9px");
  }
  await page.locator("m3e-button").evaluateAll((buttons) => {
    for (const button of buttons) {
      button.setAttribute(
        "style",
        "--m3e-button-icon-size: 28px; --m3e-loading-indicator-active-indicator-size: 22px; " +
          "--m3e-loading-indicator-container-size: 22px; --m3e-circular-flat-progress-indicator-diameter: 22px; " +
          "--m3e-circular-wavy-progress-indicator-diameter: 22px",
      );
    }
  });
  for (const indicator of await indicators.all()) await expect(indicator).toHaveCSS("width", "22px");
});

Given("a filled button labeled {string}", ({ button }, label: string) => {
  button.options = { label, variant: "filled" };
});
When("the button renders", async ({ button }) => button.show());
Then("a button named {string} is visible", async ({ page }, label: string) =>
  expect(page.getByRole("button", { name: label })).toBeVisible(),
);
When("keyboard focus moves to the button", async ({ page }) => page.keyboard.press("Tab"));
Then("the button is focused", async ({ button }) => expect(button.button).toBeFocused());

Given("a toggle button labeled {string}", ({ button }, label: string) => {
  button.options = { label, toggle: true };
});
When("the application records button input events", async ({ button }) => button.recordInputEvents());
When("the user clicks the button", async ({ button }) => button.click());
Then("its pressed state is {string}", async ({ button }, state: string) =>
  expect(button.button).toHaveAttribute("aria-pressed", state),
);
Then("its selected attribute is present", async ({ button }) => expect(button.button).toHaveAttribute("selected", ""));
Then("the input events are {string}", async ({ button }, events: string) =>
  expect(await button.readInputEvents()).toEqual(events.split(", ")),
);
When("the user presses {string} on the button", async ({ page }, key: string) => page.keyboard.press(key));
When("the application records button input events and cancels beforeinput", async ({ button }) =>
  button.recordInputEvents(true),
);
When(/^the application sets selected to (true|false)$/, async ({ button }, value: string) =>
  button.setState("selected", value === "true"),
);
When(/^the application sets toggle to (true|false)$/, async ({ button }, value: string) =>
  button.setState("toggle", value === "true"),
);
Then("it has no pressed state", async ({ button }) => expect(button.button).not.toHaveAttribute("aria-pressed"));
When(/^the application sets disabled to (true|false)$/, async ({ button }, value: string) =>
  button.setState("disabled", value === "true"),
);
Then("it has aria-disabled set to {string}", async ({ button }, value: string) =>
  expect(button.button).toHaveAttribute("aria-disabled", value),
);
When("the application clicks the button programmatically", async ({ button }) => button.clickProgrammatically());
Then("it no longer has aria-disabled", async ({ button }) =>
  expect(button.button).not.toHaveAttribute("aria-disabled"),
);

Given("a disabled toggle button labeled {string}", ({ button }, label: string) => {
  button.options = { label, toggle: true, disabled: true };
});
Then("it has no tabindex", async ({ button }) => expect(button.button).not.toHaveAttribute("tabindex"));

Given("a disabled-interactive toggle button labeled {string}", ({ button }, label: string) => {
  button.options = { label, toggle: true, disabledInteractive: true };
});

Given(
  "a toggle button labeled {string} with selected label {string}",
  ({ button }, label: string, selectedLabel: string) => {
    button.options = { label, selectedLabel, toggle: true };
  },
);

Given("a button labeled {string} with leading and trailing icons", ({ button }, label: string) => {
  button.options = { label, leadingIcon: "send", trailingIcon: "open_in_new_window" };
});
Then("its leading and trailing icons are visible", async ({ button }) => {
  await expect(button.leadingIcon).toBeVisible();
  await expect(button.trailingIcon).toBeVisible();
});
Then("no icon is exposed as an image", async ({ page }) => expect(page.getByRole("img")).toHaveCount(0));

Given(
  "a toggle button labeled {string} with selected label {string}, leading icon {string}, and selected icon {string}",
  ({ button }, label: string, selectedLabel: string, leadingIcon: string, selectedIcon: string) => {
    button.options = { label, selectedLabel, leadingIcon, selectedIcon, toggle: true };
  },
);

Then("the leading icon is visible", async ({ button }) => expect(button.leadingIcon).toBeVisible());
Then("the selected icon is hidden", async ({ button }) => expect(button.selectedIcon).toBeHidden());
Then("the leading icon is hidden", async ({ button }) => expect(button.leadingIcon).toBeHidden());
Then("the selected icon is visible and filled", async ({ button }) => {
  await expect(button.selectedIcon).toBeVisible();
  await expect(button.selectedIcon).toHaveAttribute("filled", "");
});
Then("the selected icon is hidden and not filled", async ({ button }) => {
  await expect(button.selectedIcon).toBeHidden();
  await expect(button.selectedIcon).not.toHaveAttribute("filled");
});

Given(
  "a selected toggle button labeled {string} with selected label {string}",
  ({ button }, label: string, selectedLabel: string) => {
    button.options = { label, selected: true, selectedLabel, toggle: true };
  },
);

Given("a reset form with a text field and a button", ({ button }) => {
  button.options = { formType: "reset", label: "Reset" };
});
When("the form renders", async ({ button }) => button.show());
When("the user changes the text field to {string}", async ({ page }, value: string) =>
  page.locator("#name").fill(value),
);
Then("the text field value is {string}", async ({ page }, value: string) =>
  expect(page.locator("#name")).toHaveValue(value),
);

Given("a disabled reset button with a text field in a form", ({ button }) => {
  button.options = { disabled: true, formType: "reset", label: "Reset" };
});

Given("a form with a submit button named {string} and value {string}", ({ button }, name: string, value: string) => {
  button.options = { formType: "submit", label: "Save", name, value };
});
When("the application records form submission", async ({ button }) => button.recordFormSubmission());
Then("the form submission includes the button and its value", async ({ button }) =>
  expect
    .poll(() => button.readFormSubmission())
    .toEqual({
      submitter: "m3e-button",
      values: [["action", "save"]],
    }),
);
When("the application sets the submitter name to {string}", async ({ button }, value: string) =>
  button.setSubmitterName(value),
);
When("the application sets the submitter value to {string}", async ({ button }, value: string) =>
  button.setSubmitterValue(value),
);
Then("the submitter name attribute is {string}", async ({ button }, value: string) =>
  expect(button.button).toHaveAttribute("name", value),
);
Then("the submitter value attribute is {string}", async ({ button }, value: string) =>
  expect(button.button).toHaveAttribute("value", value),
);
Then("the submitter has no name attribute", async ({ button }) => expect(button.button).not.toHaveAttribute("name"));
When("the application clears the submitter value", async ({ button }) => button.setSubmitterValue(null));
Then("the submitter has no value attribute", async ({ button }) => expect(button.button).not.toHaveAttribute("value"));

Given("a disabled submit button in a form", ({ button }) => {
  button.options = { disabled: true, formType: "submit", label: "Save" };
});
Then("no form submission occurs", async ({ button }) => expect(button.readFormSubmission()).resolves.toBeUndefined());
When("the application cancels button clicks", async ({ button }) => button.cancelClicks());
When("deferred button actions have completed", async ({ button }) => button.waitForDeferredActions());

Given("a default-type button inside a form", ({ button }) => {
  button.options = { formType: "button", label: "Continue" };
});
Then("its effective type is {string}", async ({ button }, type: string) =>
  expect(button.readType()).resolves.toBe(type),
);

Given("a link button labeled {string}", ({ button }, label: string) => {
  button.options = { label, href: "#destination" };
});
Then("a link named {string} is visible", async ({ page }, label: string) =>
  expect(page.getByRole("link", { name: label })).toBeVisible(),
);
Then("the browser navigates to {string}", async ({ page }, hash: string) =>
  expect.poll(() => page.evaluate(() => window.location.hash)).toBe(hash),
);

Given("a form with a submit link button", ({ button }) => {
  button.options = { formType: "submit", href: "#destination", label: "Navigate" };
});

Given("a form with a reset link button", ({ button }) => {
  button.options = { formType: "reset", href: "#destination", label: "Navigate" };
});

Given("a button labeled {string} without a destination", ({ button }, label: string) => {
  button.options = { label };
});

When("the application sets the destination to {string}", async ({ button }, href: string) => button.setHref(href));
When("the application removes the destination", async ({ button }) => button.setHref(null));
Then("no link named {string} is exposed", async ({ page }, label: string) =>
  expect(page.getByRole("link", { name: label })).toHaveCount(0),
);
When("the application changes the browser fragment to {string}", async ({ page }, hash: string) => {
  await page.evaluate((value) => {
    window.location.hash = value;
  }, hash);
  await expect.poll(() => page.evaluate(() => window.location.hash)).toBe(hash);
});
Then("the browser remains at {string}", async ({ page }, hash: string) =>
  expect(page.evaluate(() => window.location.hash)).resolves.toBe(hash),
);

Given("a button labeled {string} with the custom role {string}", ({ button }, label: string, role: string) => {
  button.options = { label, role };
});
Then("the button retains the role {string}", async ({ button }, role: string) =>
  expect(button.button).toHaveAttribute("role", role),
);

Given("a {string} link button labeled {string}", ({ button }, state: string, label: string) => {
  if (state !== "disabled" && state !== "disabled-interactive") throw new Error(`Unknown disabled state: ${state}`);
  button.options = {
    label,
    href: "#destination",
    disabled: state === "disabled",
    disabledInteractive: state === "disabled-interactive",
  };
});

Given("a link button targeting a new page", ({ button }) => {
  button.options = { label: "Open", href: "about:blank#destination", target: "_blank" };
});
When("the user opens the link button", async ({ button }) => button.openPopup());
Then("the new page has the destination {string}", async ({ button }, hash: string) =>
  expect.poll(() => button.popupUrl()).toBe(`about:blank${hash}`),
);

Given("a link button for a file named {string}", ({ button }, download: string) => {
  button.options = { label: "Download", href: "data:text/plain,Button%20download", download };
});
When("the user downloads the link button's destination", async ({ button }) => button.downloadDestination());
Then("the downloaded file is named {string} and contains {string}", async ({ button }, name: string, content: string) =>
  expect(await button.readDownload()).toEqual({ name, content }),
);

Given(
  "a link button with target {string}, rel {string}, and download name {string}",
  ({ button }, target: string, rel: string, download: string) => {
    button.options = { label: "Download", href: "#destination", target, rel, download };
  },
);
Then(
  "its internal link has target {string}, rel {string}, and download name {string}",
  async ({ button }, target: string, rel: string, download: string) =>
    expect(await button.readLinkAttributes()).toMatchObject({ target, rel, download }),
);
Then("its internal link is hidden from assistive technology", async ({ button }) =>
  expect((await button.readLinkAttributes()).ariaHidden).toBe("true"),
);
When("the application moves the button to a new DOM parent", async ({ button }) => button.moveToNewParent());

Given("a button with variant {string}", ({ button }, variant: string) => {
  button.options = { variant };
});
Then("it reflects variant {string}", async ({ button }, variant: string) =>
  expect(button.button).toHaveAttribute("variant", variant),
);

Given("a disabled outlined button", ({ button }) => {
  button.options = {
    disabled: true,
    label: "Disabled",
    style: "--m3e-outlined-button-disabled-outline-color: rgb(1, 2, 3)",
    variant: "outlined",
  };
});
Then("the button's outline is solid and uses its disabled outline color", async ({ button }) => {
  expect(await button.readBaseOutline()).toEqual({
    style: "solid",
    color: "rgb(1, 2, 3)",
  });
});

Given("a button with default appearance", ({ button }) => {
  button.options = {};
});
Then("its effective button size is {string}", async ({ button }, size: string) =>
  expect(button.readSize()).resolves.toBe(size),
);
Then("its effective button shape is {string}", async ({ button }, shape: string) =>
  expect(button.readShape()).resolves.toBe(shape),
);

Given("a button with size {string}", ({ button }, size: string) => {
  button.options = { size };
});
Then("it reflects size {string}", async ({ button }, size: string) =>
  expect(button.button).toHaveAttribute("size", size),
);

Given("a button with shape {string}", ({ button }, shape: string) => {
  button.options = { shape };
});
Then("it reflects shape {string}", async ({ button }, shape: string) =>
  expect(button.button).toHaveAttribute("shape", shape),
);

Given("buttons in every supported size", ({ button }) => {
  button.options = {};
});
When("the buttons render", async ({ button }) => button.showAllSizes());
Then("each button is taller than the previous size", async ({ button }) => {
  const heights = await button.readHeights();
  for (let index = 1; index < heights.length; index++) {
    expect(heights[index]).toBeGreaterThan(heights[index - 1]);
  }
});

Given("rounded and square filled buttons", ({ button }) => {
  button.options = {};
});
When("the buttons render for shape comparison", async ({ button }) => button.showShapeComparison());
Then("their corner radii are different", async ({ button }) =>
  expect(await button.readCornerRadius("rounded")).not.toBe(await button.readCornerRadius("square")),
);

Given("a rounded filled button", ({ button }) => {
  button.options = { shape: "rounded", variant: "filled" };
});
Then("its corner radius is at least half its height", async ({ button }) => {
  expect(await button.readCornerRadius()).toBeGreaterThanOrEqual((await button.readHeight()) / 2 - 1);
});

Given("buttons at every density for size {string}", ({ button }, size: string) => {
  button.options = { size };
});
When("the buttons render at every density", async ({ button }) => button.showDensity(button.options.size ?? "small"));
Then("each density step increases visual height", async ({ button }) => {
  const measurements = await button.readDensityMeasurements();
  for (let index = 1; index < measurements.length; index++) {
    expect(measurements[index].visualHeight).toBeGreaterThan(measurements[index - 1].visualHeight);
  }
});
Then("every density button keeps a 48 by 48 pixel touch target", async ({ button }) => {
  for (const measurement of await button.readDensityMeasurements()) {
    expect(measurement.touchWidth).toBeGreaterThanOrEqual(48);
    expect(measurement.touchHeight).toBeGreaterThanOrEqual(48);
  }
});
