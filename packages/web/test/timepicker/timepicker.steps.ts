import { mergeTests, type Page } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";
import type { Translations } from "@m3e/web/core/i18n";
import type { M3eDateInputElement } from "@m3e/web/date-input";
import type { M3eTimepickerElement } from "@m3e/web/timepicker";

import { expect, test as componentTest } from "../fixtures";
import { setSurroundingDirection } from "../directionality";
import { TimepickerHarness } from "./timepicker.harness";

export const test = mergeTests(componentTest, bddTest).extend<{
  timepicker: TimepickerHarness;
}>({
  timepicker: async ({ page, render }, use) => use(new TimepickerHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);
const field = (page: Page, name: string) =>
  page.getByRole("dialog", { name: "Choose a time" }).getByRole("spinbutton", { name, exact: true });

Given("a timepicker using French", ({ timepicker }) => {
  timepicker.attributes = 'lang="fr-CA" date="2026-01-15T14:30:00" format="12" mode="input"';
});
When("the localized timepicker renders", async ({ timepicker }) =>
  timepicker.render("globalThis.registerTimepickerTranslations = registerTranslations;"),
);
Then("the timepicker field {string} label uses language {string}", async ({ page, timepicker }, name, lang) => {
  await expect(field(page, name)).toBeVisible();
  await expect(timepicker.picker.locator("m3e-timepicker-input #hour-label")).toHaveText(name);
  await expect(timepicker.picker.locator("m3e-timepicker-input #hour-label")).toHaveAttribute("lang", lang);
});
Then("the timepicker action {string} uses language {string}", async ({ page }, name: string, lang: string) =>
  expect(page.getByRole("button", { name, exact: true })).toHaveAttribute("lang", lang),
);
When("French timepicker translations are registered", async ({ page }) =>
  page.evaluate(() => {
    const register = (
      globalThis as typeof globalThis & {
        registerTimepickerTranslations: (locale: string, messages: Translations) => void;
      }
    ).registerTimepickerTranslations;
    register("fr", {
      timepicker: {
        confirm: "Confirmer",
        dismiss: "Annuler",
        dial: "Choisir l’heure",
        input: "Modifier l’heure",
        modeToggle: "Changer le mode",
      },
      timepickerInput: { hour: "Heure", minute: "Minute", second: "Seconde", periodToggle: "Matin ou après-midi" },
    });
  }),
);
When("the timepicker hour label is overridden", async ({ timepicker }) =>
  timepicker.picker.evaluate((picker) => picker.setAttribute("hour-label", "H")),
);
Then("the timepicker field {string} label has no explicit language", async ({ page, timepicker }, name: string) => {
  await expect(field(page, name)).toBeVisible();
  await expect(timepicker.picker.locator("m3e-timepicker-input #hour-label")).not.toHaveAttribute("lang");
});
When("the timepicker hour label override is removed", async ({ timepicker }) =>
  timepicker.picker.evaluate((picker) => picker.removeAttribute("hour-label")),
);

Given("an automatic timepicker with an English language", ({ timepicker }) => {
  timepicker.attributes = 'lang="en-US" date="2026-01-15T14:30:00" format="auto" mode="input"';
});
When("the timepicker renders", async ({ timepicker }) => timepicker.render());
When("the application opens the timepicker", async ({ timepicker }) => timepicker.open());
Then("timepicker field {string} has value {string}", async ({ page }, name: string, value: string) =>
  expect(field(page, name)).toHaveValue(value),
);
Then("the timepicker period group is named {string}", async ({ page }, name: string) =>
  expect(page.getByRole("radiogroup", { name, exact: true })).toBeVisible(),
);
When("the timepicker language changes to {string}", async ({ timepicker }, locale: string) =>
  timepicker.picker.evaluate((element, value) => element.setAttribute("lang", value), locale),
);
Then("the timepicker has no period control", async ({ page }) => expect(page.getByRole("radiogroup")).toHaveCount(0));

Given("an automatic dial timepicker with an English language", ({ timepicker }) => {
  timepicker.attributes = 'lang="en-US" date="2026-01-15T14:30:00" format="auto" mode="dial"';
});
Then("the timepicker hand is on the outer hour ring", async ({ timepicker }) =>
  expect(timepicker.dial.locator(".handle")).not.toHaveClass(/\binner\b/),
);
Then("the timepicker hand is on the inner hour ring", async ({ timepicker }) =>
  expect(timepicker.dial.locator(".handle")).toHaveClass(/\binner\b/),
);

Given("a standard timepicker", ({ timepicker }) => {
  timepicker.attributes = 'date="2026-01-15T14:30:00" format="24" mode="input"';
});
Then("the timepicker trigger is expanded", async ({ timepicker }) =>
  expect(timepicker.trigger).toHaveAttribute("aria-expanded", "true"),
);
Then("the timepicker dialog is named {string}", async ({ page }, name: string) =>
  expect(page.getByRole("dialog", { name, exact: true })).toBeVisible(),
);
Then("timepicker action {string} is visible", async ({ page }, name: string) =>
  expect(page.getByRole("button", { name, exact: true })).toBeVisible(),
);
Then("the timepicker header is {string}", async ({ page }, text: string) =>
  expect(page.getByText(text, { exact: true })).toBeVisible(),
);
When("the timepicker trigger is centered for positioning", async ({ timepicker }) =>
  timepicker.trigger.evaluate((trigger) => {
    trigger.style.cssText = "position: fixed; left: 500px; top: 100px; width: 120px";
  }),
);
When("the timepicker's surrounding direction is {string}", async ({ timepicker }, direction: string) =>
  setSurroundingDirection(timepicker.picker, direction),
);
Then("the timepicker aligns with the {string} edge of its trigger", async ({ timepicker }, edge: string) => {
  if (edge !== "left" && edge !== "right") throw new Error(`Unknown edge: ${edge}`);
  await expect
    .poll(async () => {
      const picker = await timepicker.picker.boundingBox();
      const trigger = await timepicker.trigger.boundingBox();
      if (!picker || !trigger) throw new Error("Timepicker or trigger is missing.");
      return Math.abs(
        (edge === "left" ? picker.x : picker.x + picker.width) -
          (edge === "left" ? trigger.x : trigger.x + trigger.width),
      );
    })
    .toBeLessThan(3);
});
When("the timepicker uses left-to-right CSS direction", async ({ timepicker }) =>
  timepicker.picker.evaluate((element) => {
    element.style.direction = "ltr";
  }),
);
Then("the timepicker retains its left-to-right CSS direction", async ({ timepicker }) =>
  expect.poll(() => timepicker.picker.evaluate((element) => element.style.direction)).toBe("ltr"),
);
Then(
  "timepicker field {string} has spinbutton range {string} to {string}",
  async ({ page }, name: string, min: string, max: string) => {
    const input = field(page, name);
    await expect(input).toHaveAttribute("aria-valuemin", min);
    await expect(input).toHaveAttribute("aria-valuemax", max);
  },
);
Given("a 12-hour timepicker", ({ timepicker }) => {
  timepicker.attributes = 'date="2026-01-15T14:30:00" format="12" mode="input"';
});
Then("the timepicker radio {string} is checked", async ({ page }, name: string) =>
  expect(page.getByRole("radio", { name, exact: true })).toHaveAttribute("aria-checked", "true"),
);
Then("the timepicker radio {string} is not checked", async ({ page }, name: string) =>
  expect(page.getByRole("radio", { name, exact: true })).toHaveAttribute("aria-checked", "false"),
);

Given("a 12-hour timepicker with {string} orientation and a custom period label", ({ timepicker }, orientation) => {
  timepicker.attributes = `date="2026-01-15T14:30:00" format="12" mode="input"
    orientation="${orientation}" period-toggle-label="Choose period"`;
});
When("the application changes the timepicker period label", async ({ timepicker }) => {
  await timepicker.picker.evaluate((element: M3eTimepickerElement) => {
    element.periodToggleLabel = "Day period";
  });
});
When("the user focuses timepicker radio {string}", async ({ page }, name: string) =>
  page.getByRole("radio", { name, exact: true }).focus(),
);
When("the user presses {string} in the timepicker", async ({ page }, key: string) => page.keyboard.press(key));

Given("a timepicker with seconds", ({ timepicker }) => {
  timepicker.attributes = 'date="2026-01-15T14:30:00" format="24" mode="input" show-seconds';
});
Given("a timepicker with custom labels", ({ timepicker }) => {
  timepicker.attributes =
    'date="2026-01-15T14:30:00" format="24" mode="input" confirm-label="Apply" dismiss-label="Close" input-label="Type time" hour-label="HH" minute-label="MM"';
});
Then("timepicker field {string} is visible", async ({ page }, name: string) => expect(field(page, name)).toBeVisible());
Given("a dial timepicker", ({ timepicker }) => {
  timepicker.attributes = 'date="2026-01-15T14:30:00" format="24" mode="dial"';
});
Given("a dial timepicker with seconds", ({ timepicker }) => {
  timepicker.attributes = 'date="2026-01-15T14:30:00" format="24" mode="dial" show-seconds';
});
Then("the timepicker mode toggle controls the dial", async ({ page, timepicker }) => {
  const toggle = page.getByRole("button", { name: "Toggle input picker" });
  await expect(toggle).toHaveAttribute("aria-controls", "dial");
  await expect(timepicker.dial).toHaveAttribute("id", "dial");
});
Then("the timepicker mode toggle has expanded state {string}", async ({ page }, value: string) =>
  expect(page.getByRole("button", { name: "Toggle input picker" })).toHaveAttribute("aria-expanded", value),
);
When("the user toggles the timepicker mode", async ({ page }) =>
  page.getByRole("button", { name: "Toggle input picker" }).click(),
);
Given("a timepicker with the mode toggle hidden", ({ timepicker }) => {
  timepicker.attributes = 'date="2026-01-15T14:30:00" format="24" mode="input" hide-mode-toggle';
});
Then("the timepicker mode toggle is absent", async ({ page }) =>
  expect(page.getByRole("button", { name: "Toggle input picker" })).toHaveCount(0),
);

When("the application observes timepicker changes", async ({ timepicker }) => timepicker.observeChanges());
When("the user presses {string} in timepicker field {string}", async ({ page }, key: string, name: string) =>
  field(page, name).press(key),
);
Then("the timepicker time is {string}", async ({ timepicker }, time: string) =>
  expect.poll(() => timepicker.time()).toBe(time),
);
When("the user activates timepicker action {string}", async ({ page }, name: string) =>
  page.getByRole("button", { name, exact: true }).click(),
);
Then("the timepicker trigger is collapsed", async ({ timepicker }) =>
  expect(timepicker.trigger).toHaveAttribute("aria-expanded", "false"),
);
Then("the timepicker dispatches {int} change event", async ({ timepicker }, count: number) =>
  expect(timepicker.picker).toHaveAttribute("data-changes", String(count)),
);
Then("the timepicker dispatches {int} change events", async ({ timepicker }, count: number) =>
  expect(timepicker.picker).toHaveAttribute("data-changes", String(count)),
);
When("the user clears timepicker field {string}", async ({ page }, name: string) =>
  field(page, name).press("Backspace"),
);
When("the user types {string} into timepicker field {string}", async ({ page }, value: string, name: string) =>
  field(page, name).pressSequentially(value),
);
When("the user fills timepicker field {string} with {string}", async ({ page }, name: string, value: string) =>
  field(page, name).fill(value),
);
When("the user activates timepicker radio {string}", async ({ page }, name: string) =>
  page.getByRole("radio", { name, exact: true }).click(),
);
Then("the timepicker confirm action is disabled", async ({ page }) =>
  expect(page.getByRole("button", { name: "OK", exact: true })).toBeDisabled(),
);
Then("the timepicker confirm action is enabled", async ({ page }) =>
  expect(page.getByRole("button", { name: "OK", exact: true })).toBeEnabled(),
);
Given("a timepicker with minimum time {string}", ({ timepicker }, min: string) => {
  timepicker.attributes = `date="2026-01-15T14:30:00" format="24" mode="input" min-time="${min}"`;
});
When("the user replaces timepicker field {string} with {string}", async ({ page }, name: string, value: string) => {
  const input = field(page, name);
  await input.press("Backspace");
  await input.pressSequentially(value);
});
Given("a timepicker with maximum time {string}", ({ timepicker }, max: string) => {
  timepicker.attributes = `date="2026-01-15T14:30:00" format="24" mode="input" max-time="${max}"`;
});
When("the application blacks out timepicker hour {string}", async ({ timepicker }, hour: string) => {
  await timepicker.picker.evaluate((element, blackoutHour) => {
    (element as M3eTimepickerElement).blackoutTimes = (time) => time.hour === Number(blackoutHour);
  }, hour);
});
When("the user selects hour {string} on the timepicker dial", async ({ timepicker }, hour: string) =>
  timepicker.selectDialHour(Number(hour)),
);
Then("the timepicker dial is on the {string} view", async ({ timepicker }, view: string) =>
  expect.poll(() => timepicker.dialView()).toBe(view),
);
When("the user selects minute {string} on the timepicker dial", async ({ timepicker }, minute: string) =>
  timepicker.selectDialMinute(Number(minute)),
);
When("the user selects second {string} on the timepicker dial", async ({ timepicker }, second: string) =>
  timepicker.selectDialSecond(Number(second)),
);

When("the application toggles the timepicker", async ({ timepicker }) =>
  timepicker.picker.evaluate(async (element) => {
    const trigger = document.querySelector<HTMLElement>("#trigger");
    if (!trigger) throw new Error("Timepicker trigger is missing.");
    await (element as HTMLElement & { toggle(trigger: HTMLElement): Promise<void> }).toggle(trigger);
  }),
);
Given("a timepicker with a toggle", ({ timepicker }) => {
  timepicker.withToggle = true;
});
Then("the timepicker trigger has a dialog popup", async ({ timepicker }) =>
  expect(timepicker.trigger).toHaveAttribute("aria-haspopup", "dialog"),
);
When("the user clicks the timepicker trigger", async ({ timepicker }) => timepicker.trigger.click());

Given(
  "a timepicker associated with an empty {string} input in {string} format",
  ({ timepicker }, type: string, format: string) => {
    timepicker.withTimeInput = true;
    timepicker.inputAttributes = `type="${type}" time-format="${format}"`;
    timepicker.attributes = 'mode="input"';
  },
);
When("the user completes the timepicker's date input with arrow keys", async ({ page, timepicker }) => {
  const type = await timepicker.timeInput.getAttribute("type");
  const format = await timepicker.timeInput.getAttribute("time-format");
  const segments = [...(type === "datetime" ? ["Month", "Day", "Year"] : []), "Hour", "Minute"];
  if (format === "12") segments.push("Period");
  await timepicker.timeInput.getByRole("spinbutton", { name: segments[0], exact: true }).focus();
  for (const [index] of segments.entries()) {
    if (index) await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowUp");
  }
});
Then("the timepicker displays the associated date input's time", async ({ page, timepicker }) => {
  const expected = await timepicker.timeInput.evaluate((input: M3eDateInputElement) => {
    if (!input.value) throw new Error("The date input is incomplete.");
    const hour = input.value.getHours();
    return {
      hour: String(input.timeFormat === "12" ? hour % 12 || 12 : hour).padStart(2, "0"),
      minute: String(input.value.getMinutes()).padStart(2, "0"),
      period: hour >= 12 ? "PM" : "AM",
      format: input.timeFormat,
    };
  });
  await expect(field(page, "Hour")).toHaveValue(expected.hour);
  await expect(field(page, "Minute")).toHaveValue(expected.minute);
  if (expected.format === "12") {
    await expect(page.getByRole("radio", { name: expected.period, exact: true })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  }
});

When(
  "the user enters date segments {string} in the timepicker's datetime input",
  async ({ page, timepicker }, date: string) => {
    const [year, month, day] = date.split("-");
    for (const [name, value] of [
      ["Month", month],
      ["Day", day],
      ["Year", year],
    ]) {
      if (value) {
        await timepicker.timeInput.getByRole("spinbutton", { name, exact: true }).focus();
        await page.keyboard.type(value);
      }
    }
  },
);
When("the application observes timepicker and date input changes", async ({ timepicker }) =>
  timepicker.observeChanges(true),
);
Then(
  "the timepicker's datetime input has date segments {string} and time {string}",
  async ({ timepicker }, date: string, time: string) => {
    const [year, month, day] = date.split("-").map(Number);
    const [hour, minute] = time.split(":").map(Number);
    for (const [name, value] of [
      ["Year", year],
      ["Month", month],
      ["Day", day],
      ["Hour", hour],
      ["Minute", minute],
    ] as const) {
      const segment = timepicker.timeInput.getByRole("spinbutton", { name, exact: true });
      if (value === undefined) await expect(segment).not.toHaveAttribute("aria-valuenow");
      else await expect(segment).toHaveAttribute("aria-valuenow", String(value));
    }
    await expect
      .poll(() =>
        timepicker.timeInput.evaluate((input: M3eDateInputElement) => {
          const value = input.value;
          return (
            value && [value.getFullYear(), value.getMonth() + 1, value.getDate(), value.getHours(), value.getMinutes()]
          );
        }),
      )
      .toEqual(day === undefined ? null : [year, month, day, hour, minute]);
  },
);
Then("the timepicker's datetime input is {string}", async ({ timepicker }, state: string) => {
  await expect.poll(() => timepicker.inputTime()).toBe(state === "complete" ? "14:30:00" : null);
});
Then("the timepicker's date input dispatches {int} change event", async ({ timepicker }, count: number) =>
  expect(timepicker.timeInput).toHaveAttribute("data-changes", String(count)),
);

When(
  "the user enters {string} in the {string} timepicker datetime segment",
  async ({ page, timepicker }, value: string, segment: string) => {
    await timepicker.timeInput.getByRole("spinbutton", { name: segment, exact: true }).focus();
    await page.keyboard.type(value);
  },
);
Then("the timepicker's datetime period is {string}", async ({ timepicker }, period: string) => {
  await expect(timepicker.timeInput.getByRole("spinbutton", { name: "Period", exact: true })).toHaveText(period);
});

Given("the timepicker datetime input shows seconds", ({ timepicker }) => {
  timepicker.inputAttributes += " show-seconds";
});
Then(
  "the timepicker datetime segment {string} has value {string}",
  async ({ timepicker }, name: string, value: string) =>
    expect(timepicker.timeInput.getByRole("spinbutton", { name, exact: true })).toHaveAttribute("aria-valuenow", value),
);
Then("the timepicker datetime has local time {string}", async ({ timepicker }, time: string) =>
  expect.poll(() => timepicker.inputTime()).toBe(time),
);
Then("the timepicker's date input dispatches {int} change events", async ({ timepicker }, count: number) =>
  expect(timepicker.timeInput).toHaveAttribute("data-changes", String(count)),
);

Given("a timepicker associated with a time-enabled date input", ({ timepicker }) => {
  timepicker.withTimeInput = true;
});
Then("the associated date input time is {string}", async ({ timepicker }, value: string) =>
  expect.poll(() => timepicker.inputTime()).toBe(value),
);

Given("a modal timepicker", ({ timepicker }) => {
  timepicker.attributes = 'date="2026-01-15T14:30:00" format="24" mode="input" variant="modal"';
});
Then("the timepicker is exposed as a modal dialog", async ({ timepicker }) => {
  await expect(timepicker.picker).toHaveRole("dialog");
  await expect(timepicker.picker).toHaveAttribute("aria-modal", "true");
  await expect(timepicker.picker).toHaveAccessibleName("Choose a time");
});
Then("the timepicker trigger has focus", async ({ timepicker }) => expect(timepicker.trigger).toBeFocused());
When("the user tabs through the timepicker in both directions", async ({ page, timepicker }) => {
  const confirm = timepicker.picker.getByRole("button", {
    name: "OK",
    exact: true,
  });
  await confirm.focus();
  await page.keyboard.press("Tab");
  await expect.poll(() => timepicker.picker.evaluate((picker) => document.activeElement === picker)).toBe(true);
  await expect(confirm).not.toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(confirm).toBeFocused();
});
Then("focus remains inside the timepicker", async ({ timepicker }) =>
  expect.poll(() => timepicker.picker.evaluate((picker) => document.activeElement === picker)).toBe(true),
);
When("the application hides the timepicker and restores focus", async ({ timepicker }) =>
  timepicker.picker.evaluate((element) => (element as HTMLElement & { hide(restoreFocus: boolean): void }).hide(true)),
);
Then("the timepicker is closed", async ({ timepicker }) => expect.poll(() => timepicker.isOpen()).toBe(false));
When("the user clicks outside the timepicker", async ({ page }) => page.locator("#outside").click());
Given("an automatic timepicker", ({ timepicker }) => {
  timepicker.attributes = 'date="2026-01-15T14:30:00" format="24" mode="input" variant="auto" orientation="auto"';
});
When("the timepicker viewport changes to {int} pixels wide", async ({ page }, width: number) =>
  page.setViewportSize({ width, height: 800 }),
);
Then("the timepicker uses the {string} variant", async ({ timepicker }, variant: string) =>
  expect.poll(() => timepicker.currentVariant()).toBe(variant),
);
Then("the timepicker uses the {string} orientation", async ({ timepicker }, orientation: string) =>
  expect.poll(() => timepicker.currentOrientation()).toBe(orientation),
);
Then("the timepicker is not modal", async ({ timepicker }) =>
  expect(timepicker.picker).not.toHaveAttribute("aria-modal"),
);
Given("a timepicker with invalid options", ({ timepicker }) => {
  timepicker.attributes = 'variant="x" orientation="x" format="x" mode="x"';
});
Then("the timepicker options are {string}", async ({ timepicker }, options: string) =>
  expect.poll(() => timepicker.options()).toEqual(options.split(",")),
);

Given("a narrow automatic timepicker in {string} format", async ({ page, timepicker }, format: string) => {
  await page.setViewportSize({ width: 320, height: 400 });
  timepicker.attributes = `date="2026-01-15T14:30:00" format="${format}" mode="input" variant="auto" orientation="auto" show-seconds dismiss-label="Abbrechen" confirm-label="Übernehmen"`;
});
When("the timepicker text size is {int} pixels", async ({ page }, size: number) =>
  page.evaluate((value) => {
    document.documentElement.style.fontSize = `${value}px`;
  }, size),
);
Then("the modal timepicker fits the viewport", async ({ timepicker }) => {
  const box = await timepicker.picker.boundingBox();
  if (!box) throw new Error("Timepicker is not visible.");
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  expect(box.y + box.height).toBeLessThanOrEqual(400);
});
Then("the timepicker fields are readable and reachable", async ({ timepicker }) => {
  for (const name of ["Hour", "Minute", "Second"]) {
    const input = timepicker.picker.getByRole("spinbutton", { name, exact: true });
    await input.scrollIntoViewIfNeeded();
    expect(await input.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
    const box = await input.boundingBox();
    const picker = await timepicker.picker.boundingBox();
    if (!box || !picker) throw new Error("Timepicker field is not visible.");
    expect(box.x).toBeGreaterThanOrEqual(picker.x - 1);
    expect(box.y).toBeGreaterThanOrEqual(picker.y - 1);
    expect(box.x + box.width).toBeLessThanOrEqual(picker.x + picker.width + 1);
    expect(box.y + box.height).toBeLessThanOrEqual(picker.y + picker.height + 1);
  }
});

Given("a narrow automatic dial timepicker in {string} format", async ({ page, timepicker }, format: string) => {
  await page.setViewportSize({ width: 320, height: 400 });
  timepicker.attributes = `date="2026-01-15T14:30:00" format="${format}" mode="dial" variant="auto" orientation="auto" show-seconds dismiss-label="Abbrechen" confirm-label="Übernehmen"`;
});
Then("the entire timepicker dial is reachable", async ({ timepicker }) => {
  await timepicker.dial.scrollIntoViewIfNeeded();
  const dial = await timepicker.dial.boundingBox();
  const picker = await timepicker.picker.boundingBox();
  if (!dial || !picker) throw new Error("Timepicker dial is not visible.");
  expect(dial.x).toBeGreaterThanOrEqual(picker.x - 1);
  expect(dial.y).toBeGreaterThanOrEqual(picker.y - 1);
  expect(dial.x + dial.width).toBeLessThanOrEqual(picker.x + picker.width + 1);
  expect(dial.y + dial.height).toBeLessThanOrEqual(picker.y + picker.height + 1);
});

Given("a narrow horizontal dial timepicker", async ({ page, timepicker }) => {
  await page.setViewportSize({ width: 320, height: 400 });
  timepicker.attributes =
    'date="2026-01-15T14:30:00" format="24" mode="dial" variant="modal" orientation="horizontal" show-seconds dismiss-label="Abbrechen" confirm-label="Übernehmen"';
});
