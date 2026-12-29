import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";
import type { M3eCalendarElement } from "@m3e/web/calendar";
import type { M3eDateInputElement } from "@m3e/web/date-input";
import type { M3eDatepickerElement } from "@m3e/web/datepicker";

import { expect, test as componentTest } from "../fixtures";
import { setSurroundingDirection } from "../directionality";
import { DatepickerHarness } from "./datepicker.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ datepicker: DatepickerHarness }>({
  datepicker: async ({ page, render }, use) => use(new DatepickerHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("a datepicker using language {string}", ({ datepicker }, language: string) => {
  datepicker.attributes = `lang="${language}" start-at="2026-01-15"`;
});
When("the localized datepicker renders", async ({ datepicker }) =>
  datepicker.show("globalThis.registerPickerTranslations = registerTranslations;"),
);
Then("the datepicker action {string} uses language {string}", async ({ page }, label: string, language: string) =>
  expect(page.getByRole("button", { name: label, exact: true })).toHaveAttribute("lang", language),
);
When("French datepicker and calendar translations are registered", async ({ page }) =>
  page.evaluate(() => {
    const register = (
      globalThis as typeof globalThis & {
        registerPickerTranslations: (
          locale: string,
          messages: {
            calendar: {
              previousMonth: string;
              previousYear: string;
              previousMultiYear: string;
              nextMonth: string;
              nextYear: string;
              nextMultiYear: string;
            };
            datepicker: { clear: string; confirm: string; dismiss: string; label: string };
          },
        ) => void;
      }
    ).registerPickerTranslations;
    register("fr", {
      calendar: {
        previousMonth: "Mois précédent",
        previousYear: "Année précédente",
        previousMultiYear: "24 années précédentes",
        nextMonth: "Mois suivant",
        nextYear: "Année suivante",
        nextMultiYear: "24 années suivantes",
      },
      datepicker: { clear: "Effacer", confirm: "Confirmer", dismiss: "Annuler", label: "Choisir une date" },
    });
  }),
);
When("the datepicker next month label is set to {string}", async ({ datepicker }, label: string) =>
  datepicker.picker.evaluate((picker, value) => picker.setAttribute("next-month-label", value), label),
);
Then("the datepicker action {string} has no explicit language", async ({ page }, label: string) =>
  expect(page.getByRole("button", { name: label, exact: true })).not.toHaveAttribute("lang"),
);
When("the datepicker next month label is removed", async ({ datepicker }) =>
  datepicker.picker.evaluate((picker) => picker.removeAttribute("next-month-label")),
);

Given("a clearable modal datepicker using language {string}", ({ datepicker }, language: string) => {
  datepicker.attributes = `variant="modal" clearable lang="${language}" start-at="2026-01-15"`;
});
Then(
  "the datepicker heading {string} uses language {string}",
  async ({ datepicker }, text: string, language: string) => {
    const heading = datepicker.picker.locator(".supporting-text");
    await expect(heading).toHaveText(text);
    await expect(heading).toHaveAttribute("lang", language);
  },
);
When("the datepicker label {string} is set to {string}", async ({ datepicker }, name: string, value: string) =>
  datepicker.picker.evaluate((picker, label) => picker.setAttribute(label.name, label.value), { name, value }),
);
Then("the datepicker heading {string} has no explicit language", async ({ datepicker }, text: string) => {
  const heading = datepicker.picker.locator(".supporting-text");
  await expect(heading).toHaveText(text);
  await expect(heading).not.toHaveAttribute("lang");
});
When("the datepicker label {string} is removed", async ({ datepicker }, name: string) =>
  datepicker.picker.evaluate((picker, attribute) => picker.removeAttribute(attribute), name),
);

Given("a modal datepicker with an English language and selected date", ({ datepicker }) => {
  datepicker.attributes = 'variant="modal" lang="en-US" date="2026-01-15" start-at="2026-01-15"';
});
When("the datepicker renders", async ({ datepicker }) => datepicker.show());
When("the application opens the datepicker", async ({ datepicker }) => datepicker.open());
Then("the datepicker headline uses {string}", async ({ page, datepicker }, locale: string) => {
  const headline = await page.evaluate(
    (language) =>
      new Intl.DateTimeFormat(language, {
        calendar: "gregory",
        weekday: "short",
        month: "short",
        day: "numeric",
      }).format(new Date(2026, 0, 15)),
    locale,
  );
  await expect(datepicker.picker.locator(".headline")).toHaveText(headline);
});
When("the datepicker language changes to {string}", async ({ datepicker }, locale: string) =>
  datepicker.picker.evaluate((element, value) => element.setAttribute("lang", value), locale),
);

Given("a datepicker starting at {string}", ({ datepicker }, date: string) => {
  datepicker.attributes = `start-at="${date}"`;
});
Then("the datepicker trigger is expanded", async ({ datepicker }) =>
  expect(datepicker.trigger).toHaveAttribute("aria-expanded", "true"),
);
Then("the datepicker shows the period {string}", async ({ page }, period: string) =>
  expect(page.getByRole("button", { name: period, exact: true })).toBeVisible(),
);
Then("the datepicker action {string} is visible", async ({ page }, name: string) =>
  expect(page.getByRole("button", { name, exact: true })).toBeVisible(),
);
When("the datepicker trigger is centered for positioning", async ({ datepicker }) =>
  datepicker.trigger.evaluate((trigger) => {
    trigger.style.cssText = "position: fixed; left: 500px; top: 100px; width: 120px";
  }),
);
When("the datepicker's surrounding direction is {string}", async ({ datepicker }, direction: string) =>
  setSurroundingDirection(datepicker.picker, direction),
);
Then("the datepicker aligns with the {string} edge of its trigger", async ({ datepicker }, edge: string) => {
  if (edge !== "left" && edge !== "right") throw new Error(`Unknown edge: ${edge}`);
  await expect
    .poll(async () => {
      const picker = await datepicker.picker.boundingBox();
      const trigger = await datepicker.trigger.boundingBox();
      if (!picker || !trigger) throw new Error("Datepicker or trigger is missing.");
      return Math.abs(
        (edge === "left" ? picker.x : picker.x + picker.width) -
          (edge === "left" ? trigger.x : trigger.x + trigger.width),
      );
    })
    .toBeLessThan(3);
});
When("the datepicker uses left-to-right CSS direction", async ({ datepicker }) =>
  datepicker.picker.evaluate((element) => {
    element.style.direction = "ltr";
  }),
);
Then("the datepicker retains its left-to-right CSS direction", async ({ datepicker }) =>
  expect.poll(() => datepicker.picker.evaluate((element) => element.style.direction)).toBe("ltr"),
);

Given("a left-to-right modal datepicker on a right-to-left page", async ({ render }) =>
  render('<m3e-datepicker dir="ltr" variant="modal" start-at="2026-01-15"></m3e-datepicker>', "rtl"),
);
Then("the datepicker uses {string} CSS direction", async ({ datepicker }, direction: string) =>
  expect(datepicker.picker).toHaveCSS("direction", direction),
);

Given("a datepicker with date {string} starting at {string}", ({ datepicker }, date: string, start: string) => {
  datepicker.attributes = `date="${date}" start-at="${start}"`;
});
When("the application observes datepicker changes", async ({ datepicker }) => datepicker.observeChanges());
When("the user selects the date five days after the active date in the datepicker", async ({ datepicker }) =>
  datepicker.selectFiveDaysLater(),
);
Then("the datepicker date is {string}", async ({ datepicker }, date: string) =>
  expect.poll(async () => (await datepicker.dates()).date).toBe(date),
);
When("the user activates the datepicker action {string}", async ({ page }, name: string) =>
  page.getByRole("button", { name, exact: true }).click(),
);
Then("the datepicker trigger is collapsed", async ({ datepicker }) =>
  expect(datepicker.trigger).toHaveAttribute("aria-expanded", "false"),
);
Then("the datepicker dispatches {int} change event", async ({ datepicker }, count: number) =>
  expect(datepicker.picker).toHaveAttribute("data-changes", String(count)),
);

Given("a clearable datepicker with date {string}", ({ datepicker }, date: string) => {
  datepicker.attributes = `clearable date="${date}" start-at="${date}"`;
});
Then("the datepicker has no date", async ({ datepicker }) =>
  expect.poll(async () => (await datepicker.dates()).date).toBeNull(),
);

Given("a modal datepicker starting at {string}", ({ datepicker }, date: string) => {
  datepicker.attributes = `variant="modal" start-at="${date}"`;
});
Then("the datepicker is exposed as a modal dialog", async ({ datepicker }) => {
  await expect(datepicker.picker).toHaveRole("dialog");
  await expect(datepicker.picker).toHaveAttribute("aria-modal", "true");
  await expect(datepicker.picker).toHaveAccessibleName("Choose a date");
});
When("the user presses {string} in the datepicker", async ({ page }, key: string) => page.keyboard.press(key));
Then("the datepicker trigger has focus", async ({ datepicker }) => expect(datepicker.trigger).toBeFocused());

Given("a datepicker with a toggle", ({ datepicker }) => {
  datepicker.withToggle = true;
});
Then("the datepicker trigger has a dialog popup", async ({ datepicker }) =>
  expect(datepicker.trigger).toHaveAttribute("aria-haspopup", "dialog"),
);
When("the user clicks the datepicker trigger", async ({ datepicker }) => datepicker.trigger.click());
Then("the datepicker dialog named {string} is visible", async ({ page }, name: string) =>
  expect(page.getByRole("dialog", { name, exact: true })).toBeVisible(),
);
Then("the datepicker calendar grid is visible", async ({ datepicker }) =>
  expect(datepicker.picker.getByRole("grid")).toBeVisible(),
);
Then(
  "the datepicker grid item {string} has description {string}",
  async ({ datepicker }, name: string, description: string) =>
    expect(datepicker.picker.getByRole("grid").getByRole("button", { name, exact: true })).toHaveAccessibleDescription(
      description,
    ),
);
Given("a datepicker with custom labels", ({ datepicker }) => {
  datepicker.attributes = `start-at="2026-01-15" clearable confirm-label="Apply date" dismiss-label="Discard date"
    clear-label="Remove date" previous-month-label="Earlier month" next-month-label="Later month"
    range-start="2026-01-10" range-end="2026-01-15" range-start-label="Arrival date" range-end-label="Departure date"`;
});
When(
  "the application marks {string} as special with label {string}",
  async ({ datepicker }, date: string, label: string) => {
    const [year, month, day] = date.split("-").map(Number);
    await datepicker.picker.evaluate(
      (picker: M3eDatepickerElement, value) => {
        const matches = (candidate: Date) =>
          candidate.getFullYear() === value.year &&
          candidate.getMonth() === value.month - 1 &&
          candidate.getDate() === value.day;
        picker.specialDates = matches;
        picker.specialDateLabel = (candidate) => (matches(candidate) ? value.label : null);
      },
      { year, month, day, label },
    );
  },
);

Given("a datepicker with custom navigation labels in {string} view", ({ datepicker }, view: string) => {
  datepicker.attributes = `start-at="2026-01-15" start-view="${view}"
    previous-year-label="Earlier year" next-year-label="Later year"
    previous-multi-year-label="Earlier years" next-multi-year-label="Later years"`;
});

Given("a datepicker starting at {string} in {string} view", ({ datepicker }, date: string, view: string) => {
  datepicker.attributes = `start-at="${date}" start-view="${view}"`;
});

Given("a datepicker with date limits and a blackout date", ({ datepicker }) => {
  datepicker.attributes = 'start-at="2026-01-15" min-date="2026-01-10" max-date="2026-01-20"';
});
When("the application blacks out January 15 in the datepicker", async ({ datepicker }) =>
  datepicker.picker.evaluate((picker: M3eDatepickerElement) => {
    picker.blackoutDates = (date) => date.getMonth() === 0 && date.getDate() === 15;
  }),
);
Then("datepicker date {string} is disabled", async ({ datepicker }, name: string) =>
  expect(datepicker.picker.getByRole("grid").getByRole("button", { name, exact: true })).toHaveAttribute(
    "aria-disabled",
    "true",
  ),
);
Then("datepicker date {string} is enabled", async ({ datepicker }, name: string) =>
  expect(datepicker.picker.getByRole("grid").getByRole("button", { name, exact: true })).not.toHaveAttribute(
    "aria-disabled",
    "true",
  ),
);

Given("a datepicker with range start {string}", ({ datepicker }, start: string) => {
  datepicker.attributes = `range-start="${start}" start-at="${start}"`;
});
When("the user selects {string} in the datepicker", async ({ datepicker }, name: string) =>
  datepicker.picker.getByRole("grid").getByRole("button", { name, exact: true }).click(),
);
Then("the datepicker range is {string} through {string}", async ({ datepicker }, start: string, end: string) =>
  expect
    .poll(async () => {
      const dates = await datepicker.dates();
      return [dates.start, dates.end];
    })
    .toEqual([start, end]),
);

Given("a clearable datepicker with range {string} through {string}", ({ datepicker }, start: string, end: string) => {
  datepicker.attributes = `clearable range-start="${start}" range-end="${end}" start-at="${start}"`;
});
Then("the datepicker range is empty", async ({ datepicker }) =>
  expect
    .poll(async () => {
      const dates = await datepicker.dates();
      return [dates.start, dates.end];
    })
    .toEqual([null, null]),
);

Given("a datepicker associated with an empty {string} input", ({ datepicker }, type: string) => {
  datepicker.withInput = true;
  datepicker.inputAttributes = `type="${type}" time-format="24"`;
  datepicker.attributes = "";
});
When("the user completes the datepicker's date input with arrow keys", async ({ page, datepicker }) => {
  const type = await datepicker.input.getAttribute("type");
  const segments = type === "datetime" ? ["Month", "Day", "Year", "Hour", "Minute"] : ["Month", "Day", "Year"];
  await datepicker.input.getByRole("spinbutton", { name: segments[0], exact: true }).focus();
  for (const [index] of segments.entries()) {
    if (index) await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowUp");
  }
});
Then("the datepicker selects the associated date input's date", async ({ datepicker }) => {
  const label = await datepicker.input.evaluate((input: M3eDateInputElement) => {
    if (!input.value) throw new Error("The date input is incomplete.");
    return new Intl.DateTimeFormat(navigator.language, { year: "numeric", month: "long", day: "numeric" }).format(
      input.value,
    );
  });
  await expect(datepicker.picker.getByRole("grid").getByRole("button", { name: label, exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

Given("a datepicker associated with an empty datetime input", ({ datepicker }) => {
  datepicker.withInput = true;
  datepicker.inputAttributes = 'type="datetime" time-format="24"';
  datepicker.attributes = 'start-at="2026-01-15"';
});
When("the user enters {string} in the datepicker's datetime input", async ({ page, datepicker }, time: string) => {
  const [hour, minute] = time.split(":");
  await datepicker.input.getByRole("spinbutton", { name: "Hour", exact: true }).focus();
  await page.keyboard.type(hour);
  if (minute) {
    await datepicker.input.getByRole("spinbutton", { name: "Minute", exact: true }).focus();
    await page.keyboard.type(minute);
  }
});
When("the application observes datepicker and date input changes", async ({ datepicker }) =>
  datepicker.observeChanges(true),
);
Then(
  "the datetime input has date {string} and time segments {string}",
  async ({ datepicker }, date: string, time: string) => {
    const [year, month, day] = date.split("-").map(Number);
    const [hour, minute] = time.split(":").map(Number);
    for (const [name, value] of [
      ["Year", year],
      ["Month", month],
      ["Day", day],
      ["Hour", hour],
      ["Minute", minute],
    ] as const) {
      const segment = datepicker.input.getByRole("spinbutton", { name, exact: true });
      if (value === undefined) await expect(segment).not.toHaveAttribute("aria-valuenow");
      else await expect(segment).toHaveAttribute("aria-valuenow", String(value));
    }
    await expect
      .poll(() =>
        datepicker.input.evaluate((input: M3eDateInputElement) => {
          const value = input.value;
          return (
            value && [value.getFullYear(), value.getMonth() + 1, value.getDate(), value.getHours(), value.getMinutes()]
          );
        }),
      )
      .toEqual(minute === undefined ? null : [year, month, day, hour, minute]);
  },
);
Then("the datetime input is {string}", async ({ datepicker }, state: string) => {
  await expect.poll(() => datepicker.inputDate()).toBe(state === "complete" ? "2026-01-20" : null);
});
Then("the associated date input dispatches {int} change event", async ({ datepicker }, count: number) =>
  expect(datepicker.input).toHaveAttribute("data-changes", String(count)),
);

When(
  "the user enters {string} in the {string} datepicker datetime segment",
  async ({ page, datepicker }, value: string, segment: string) => {
    await datepicker.input.getByRole("spinbutton", { name: segment, exact: true }).focus();
    await page.keyboard.type(value);
  },
);

Given("the datepicker datetime input shows seconds", ({ datepicker }) => {
  datepicker.inputAttributes += " show-seconds";
});
Then("the datepicker datetime segment {string} is empty", async ({ datepicker }, name: string) => {
  await expect(datepicker.input.getByRole("spinbutton", { name, exact: true })).not.toHaveAttribute("aria-valuenow");
});

Given("a datepicker associated with a date input", ({ datepicker }) => {
  datepicker.withInput = true;
});
Then("the associated date input date is {string}", async ({ datepicker }, date: string) =>
  expect.poll(() => datepicker.inputDate()).toBe(date),
);

Given("a clearable datepicker associated with a date input", ({ datepicker }) => {
  datepicker.withInput = true;
  datepicker.attributes = 'clearable start-at="2026-01-15"';
});
Then("the associated date input has no date", async ({ datepicker }) =>
  expect.poll(() => datepicker.inputDate()).toBeNull(),
);

Given("a datepicker with a toggle and a selected date", ({ datepicker }) => {
  datepicker.withToggle = true;
  datepicker.attributes = 'date="2026-01-15" start-at="2026-01-15"';
});
When("the application moves the datepicker to a new DOM parent", async ({ datepicker }) =>
  datepicker.picker.evaluate((picker) => {
    const parent = document.createElement("div");
    parent.id = "datepicker-new-parent";
    document.body.append(parent);
    parent.append(picker);
  }),
);
Then("the datepicker is in the new DOM parent", async ({ page }) =>
  expect(page.locator("#datepicker-new-parent > m3e-datepicker")).toHaveCount(1),
);
When("the application moves the datepicker toggle to a new trigger", async ({ page }) =>
  page.locator("m3e-datepicker-toggle").evaluate((toggle) => {
    const trigger = document.querySelector("#other-trigger");
    if (!trigger) throw new Error("New datepicker trigger is missing.");
    trigger.append(toggle);
  }),
);
Then("the original datepicker trigger has no popup", async ({ datepicker }) =>
  expect(datepicker.trigger).not.toHaveAttribute("aria-haspopup"),
);
Then("the new datepicker trigger has a dialog popup", async ({ page }) =>
  expect(page.locator("#other-trigger")).toHaveAttribute("aria-haspopup", "dialog"),
);
Then("the datepicker is closed", async ({ datepicker }) => {
  await expect.poll(() => datepicker.picker.evaluate((picker: M3eDatepickerElement) => picker.isOpen)).toBe(false);
  await expect.poll(() => datepicker.picker.evaluate((picker) => picker.matches(":popover-open"))).toBe(false);
});
When("the user clicks the new datepicker trigger", async ({ page }) => page.locator("#other-trigger").click());
Then("the new datepicker trigger is expanded", async ({ page }) =>
  expect(page.locator("#other-trigger")).toHaveAttribute("aria-expanded", "true"),
);
Then("the modal background is interactive again", async ({ page, datepicker }) => {
  await expect(datepicker.trigger).not.toHaveAttribute("inert");
  await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
});

Given("a {string} datepicker with date {string}", ({ datepicker }, variant: string, date: string) => {
  datepicker.attributes = `variant="${variant}" date="${date}" start-at="${date}"`;
});
When("the user dismisses the datepicker using {string}", async ({ page }, method: string) => {
  switch (method) {
    case "Cancel":
      await page.getByRole("button", { name: "Cancel", exact: true }).click();
      break;
    case "outside":
      await page.locator("#other-trigger").click();
      break;
    case "Escape":
      await page.keyboard.press("Escape");
      break;
    default:
      throw new Error(`Unknown datepicker dismissal method: ${method}`);
  }
});
Then("datepicker date {string} is selected", async ({ datepicker }, name: string) =>
  expect(datepicker.picker.getByRole("grid").getByRole("button", { name, exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  ),
);
Then("datepicker date {string} is not selected", async ({ datepicker }, name: string) =>
  expect(datepicker.picker.getByRole("grid").getByRole("button", { name, exact: true })).toHaveAttribute(
    "aria-pressed",
    "false",
  ),
);

Given("an automatic datepicker starting at {string}", ({ datepicker }, date: string) => {
  datepicker.attributes = `variant="auto" start-at="${date}"`;
});
When("the viewport is {int} pixels wide", async ({ page }, width: number) =>
  page.setViewportSize({ width, height: 800 }),
);
Then("the datepicker uses the {string} variant", async ({ datepicker }, variant: string) =>
  expect.poll(() => datepicker.picker.evaluate((picker: M3eDatepickerElement) => picker.currentVariant)).toBe(variant),
);
Then("the modal background is inert and scrolling is locked", async ({ page, datepicker }) => {
  await expect(datepicker.trigger).toHaveAttribute("inert");
  await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
});
Then("the datepicker is no longer modal", async ({ datepicker }) =>
  expect(datepicker.picker).not.toHaveAttribute("aria-modal"),
);
When("the user tabs through the datepicker in both directions", async ({ page, datepicker }) => {
  const confirm = datepicker.picker.getByRole("button", { name: "OK", exact: true });
  await confirm.focus();
  await page.keyboard.press("Tab");
  await expect.poll(() => datepicker.picker.evaluate((picker) => document.activeElement === picker)).toBe(true);
  await expect(confirm).not.toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(confirm).toBeFocused();
});
Then("focus remains inside the datepicker", async ({ datepicker }) =>
  expect.poll(() => datepicker.picker.evaluate((picker) => document.activeElement === picker)).toBe(true),
);
When("the user clicks the other datepicker trigger", async ({ page }) => page.locator("#other-trigger").click());
Then("the other datepicker trigger has focus", async ({ page }) =>
  expect(page.locator("#other-trigger")).toBeFocused(),
);

Given("an empty range datepicker starting at {string}", ({ datepicker }, date: string) => {
  datepicker.attributes = `range start-at="${date}"`;
});
When(
  "the application begins opening and {string} the datepicker {string}",
  async ({ datepicker }, movement: string, stage: string) =>
    datepicker.picker.evaluate(
      async (picker: M3eDatepickerElement, { action, phase }) => {
        const trigger = document.querySelector<HTMLElement>("#trigger");
        if (!trigger || !picker.parentElement) throw new Error("Datepicker fixture is incomplete.");
        const parent = picker.parentElement;
        const opening = picker.show(trigger);
        if (phase === "after calendar render" || phase === "after calendar update") {
          await picker.updateComplete;
          const calendar = picker.shadowRoot?.querySelector<M3eCalendarElement>("m3e-calendar");
          if (!calendar || picker.isOpen) {
            throw new Error("Datepicker is not in the expected opening phase.");
          }
          if (phase === "after calendar update") {
            await calendar.updateComplete;
            for (let i = 0; i < 100 && !picker.isOpen; i++) await Promise.resolve();
            if (!picker.isOpen || picker.matches(":popover-open")) {
              throw new Error("Datepicker is not in the expected positioning phase.");
            }
          }
        } else if (phase !== "before calendar render") {
          throw new Error(`Unknown datepicker opening phase: ${phase}`);
        }
        if (action === "moves") {
          const newParent = document.createElement("div");
          document.body.append(newParent);
          newParent.append(picker);
        } else if (action === "removes") {
          picker.remove();
        } else {
          throw new Error(`Unknown datepicker movement: ${action}`);
        }
        await opening;
        if (action === "removes") parent.append(picker);
      },
      { action: movement, phase: stage },
    ),
);
Then("the datepicker trigger is not expanded", async ({ datepicker }) =>
  expect(datepicker.trigger).not.toHaveAttribute("aria-expanded", "true"),
);
Then("the disconnected datepicker has no active anchoring", async ({ page, datepicker }) => {
  await datepicker.trigger.evaluate((trigger) => {
    trigger.style.marginLeft = "40px";
  });
  await page.evaluate(async () => {
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  });
  await expect
    .poll(() => datepicker.picker.evaluate((picker) => [picker.style.left, picker.style.right, picker.style.top]))
    .toEqual(["", "", ""]);
});
When("the application moves the datepicker during opening and immediately opens it again", async ({ datepicker }) =>
  datepicker.picker.evaluate(async (picker: M3eDatepickerElement) => {
    const trigger = document.querySelector<HTMLElement>("#trigger");
    if (!trigger) throw new Error("Datepicker trigger is missing.");
    const first = picker.show(trigger);
    const parent = document.createElement("div");
    document.body.append(parent);
    parent.append(picker);
    await Promise.all([first, picker.show(trigger)]);
  }),
);

Given("a clearable modal datepicker with a selected date and longer action labels", ({ datepicker }) => {
  datepicker.attributes =
    'variant="modal" clearable date="2026-01-15" start-at="2026-01-15" clear-label="Zurücksetzen" dismiss-label="Abbrechen" confirm-label="Übernehmen"';
});
When(
  "the viewport is {int} by {int} pixels with {int} pixel root text",
  async ({ page }, width: number, height: number, fontSize: number) => {
    await page.setViewportSize({ width, height });
    await page.evaluate((size) => (document.documentElement.style.fontSize = `${size}px`), fontSize);
  },
);
Then("the modal datepicker fits within the viewport", async ({ datepicker, page }) => {
  const viewport = page.viewportSize();
  const bounds = await datepicker.picker.boundingBox();
  if (!viewport || !bounds) throw new Error("Viewport or datepicker bounds are missing.");
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.y).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(viewport.width);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(viewport.height);
});
Then("the datepicker calendar fits with {int} pixel day targets", async ({ datepicker }, size: number) => {
  const result = await datepicker.picker.evaluate((picker) => {
    const calendar = picker.shadowRoot?.querySelector("m3e-calendar");
    const view = calendar?.shadowRoot?.querySelector("m3e-month-view.active")?.shadowRoot;
    if (!calendar || !view) throw new Error("Datepicker calendar is missing.");
    const pickerBounds = picker.getBoundingClientRect();
    const calendarBounds = calendar.getBoundingClientRect();
    const targets = Array.from(view.querySelectorAll(".touch"), (target) => {
      const bounds = target.getBoundingClientRect();
      return [bounds.width, bounds.height];
    });
    return {
      fits: calendarBounds.left >= pickerBounds.left && calendarBounds.right <= pickerBounds.right,
      targets,
    };
  });
  expect(result.fits).toBe(true);
  expect(result.targets.length).toBeGreaterThan(0);
  for (const [width, height] of result.targets) {
    expect(width).toBeCloseTo(size, 1);
    expect(height).toBeCloseTo(size, 1);
  }
});
Then("the datepicker actions fit without truncated labels", async ({ datepicker }) => {
  const result = await datepicker.picker.evaluate((picker) => {
    const actions = picker.shadowRoot?.querySelector(".actions");
    if (!actions) throw new Error("Datepicker actions are missing.");
    const bounds = actions.getBoundingClientRect();
    return Array.from(actions.querySelectorAll("m3e-button"), (button) => {
      const buttonBounds = button.getBoundingClientRect();
      const label = button.shadowRoot?.querySelector<HTMLElement>(".label");
      if (!label) throw new Error("Button label is missing.");
      return (
        buttonBounds.left >= bounds.left && buttonBounds.right <= bounds.right && label.scrollWidth <= label.clientWidth
      );
    });
  });
  expect(result).toHaveLength(3);
  expect(result.every(Boolean)).toBe(true);
});
When("the user focuses the datepicker action {string}", async ({ page }, name: string) =>
  page.getByRole("button", { name, exact: true }).focus(),
);
Then("the datepicker action {string} is within the viewport", async ({ page }, name: string) => {
  const viewport = page.viewportSize();
  const bounds = await page.getByRole("button", { name, exact: true }).boundingBox();
  if (!viewport || !bounds) throw new Error("Viewport or button bounds are missing.");
  expect(bounds.y).toBeGreaterThanOrEqual(0);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(viewport.height);
});

Given(
  "a clearable modal datepicker with range {string} through {string}",
  ({ datepicker }, start: string, end: string) => {
    datepicker.attributes = `variant="modal" clearable range-start="${start}" range-end="${end}" start-at="${start}"`;
  },
);
