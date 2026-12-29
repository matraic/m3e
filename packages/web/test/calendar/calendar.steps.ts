import { mergeTests, type Page } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";
import type { M3eCalendarElement } from "@m3e/web/calendar";

import { expect, test as componentTest } from "../fixtures";
import { setSurroundingDirection } from "../directionality";
import { CalendarHarness } from "./calendar.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ calendar: CalendarHarness }>({
  calendar: async ({ page, render }, use) => use(new CalendarHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

async function expectPeriod(page: Page, locale: string, index: number): Promise<void> {
  const period = await page.evaluate(
    (language) =>
      new Intl.DateTimeFormat(language, { calendar: "gregory", month: "short", year: "numeric" }).format(
        new Date(2026, 0, 15),
      ),
    locale,
  );
  await expect(
    page.locator("m3e-calendar").nth(index).getByRole("button", { name: period, exact: true }),
  ).toBeVisible();
}

Given("a calendar using language {string}", ({ calendar }, language: string) => {
  calendar.options.lang = language;
});
When("the localized calendar renders", async ({ calendar }) =>
  calendar.show("globalThis.registerCalendarTranslations = registerTranslations;"),
);
Then(
  "the calendar navigation label {string} uses language {string}",
  async ({ page }, label: string, language: string) =>
    expect(page.getByRole("button", { name: label, exact: true })).toHaveAttribute("lang", language),
);
When("French calendar translations are registered", async ({ page }) =>
  page.evaluate(() => {
    const register = (
      globalThis as typeof globalThis & {
        registerCalendarTranslations: (
          locale: string,
          messages: {
            calendar: {
              previousMonth: string;
              previousYear: string;
              previousMultiYear: string;
              nextMonth: string;
              nextYear: string;
              nextMultiYear: string;
              rangeStart?: string;
              rangeEnd?: string;
              specialDate?: string;
            };
          },
        ) => void;
      }
    ).registerCalendarTranslations;
    register("fr", {
      calendar: {
        previousMonth: "Mois précédent",
        previousYear: "Année précédente",
        previousMultiYear: "24 années précédentes",
        nextMonth: "Mois suivant",
        nextYear: "Année suivante",
        nextMultiYear: "24 années suivantes",
        rangeStart: "Début de la plage",
        rangeEnd: "Fin de la plage",
        specialDate: "Date spéciale",
      },
    });
  }),
);
When("the calendar next-month label is set to {string}", async ({ calendar }, label: string) =>
  calendar.setAttribute("next-month-label", label),
);
Then("the calendar navigation label {string} has no language override", async ({ page }, label: string) =>
  expect(page.getByRole("button", { name: label, exact: true })).not.toHaveAttribute("lang"),
);
When("the calendar next-month label is removed", async ({ calendar }) =>
  calendar.calendar.evaluate((element) => element.removeAttribute("next-month-label")),
);
When("the calendar language changes to {string}", async ({ calendar }, language: string) =>
  calendar.setAttribute("lang", language),
);

Given("a calendar starting at {string} with selected date {string}", ({ calendar }, startAt: string, date: string) => {
  calendar.options.startAt = startAt;
  calendar.options.date = date;
});
When("the calendar renders", async ({ calendar }) => calendar.show());
When("the application observes calendar changes", async ({ calendar }) => calendar.observeChanges());
When("the user selects the date five days after the active date", async ({ calendar }) =>
  calendar.selectFiveDaysLater(),
);
Then("the calendar dispatches {int} change event", async ({ calendar }, count: number) =>
  expect(calendar.calendar).toHaveAttribute("data-change-count", String(count)),
);
Then("the selected date is {string}", async ({ calendar }, date: string) =>
  expect.poll(async () => (await calendar.readDates()).date).toBe(date),
);
Then("exactly {int} date is marked as pressed", async ({ page }, count: number) =>
  expect(page.getByRole("grid").locator('[role="button"][aria-pressed="true"]')).toHaveCount(count),
);

Given(
  "a calendar starting at {string} with dates limited to {string} through {string}",
  ({ calendar }, startAt: string, minDate: string, maxDate: string) => {
    calendar.options = { startAt, minDate, maxDate };
  },
);
Then("the calendar shows the period {string}", async ({ page }, period: string) =>
  expect(page.getByRole("button", { name: period, exact: true })).toBeVisible(),
);
Then("{int} dates are disabled", async ({ calendar }, count: number) =>
  expect(calendar.disabledDates).toHaveCount(count),
);
Then("the {string} navigation button is disabled", async ({ page }, name: string) =>
  expect(page.getByRole("button", { name, exact: true })).toHaveAttribute("aria-disabled", "true"),
);

Given("a calendar starting at {string}", ({ calendar }, startAt: string) => {
  calendar.options.startAt = startAt;
});
When("the user activates the {string} navigation button", async ({ page }, name: string) =>
  page.getByRole("button", { name, exact: true }).click(),
);

Given(
  "a calendar starting at {string} with range start {string}",
  ({ calendar }, startAt: string, rangeStart: string) => {
    calendar.options = { startAt, rangeStart };
  },
);
Then("the selected range is {string} through {string}", async ({ calendar }, start: string, end: string) =>
  expect
    .poll(async () => {
      const { rangeStart, rangeEnd } = await calendar.readDates();
      return [rangeStart, rangeEnd];
    })
    .toEqual([start, end]),
);
When("the application blacks out the {int}th day of the month", async ({ calendar }, day: number) =>
  calendar.blackoutDay(day),
);
Then("{int} date is disabled", async ({ calendar }, count: number) =>
  expect(calendar.disabledDates).toHaveCount(count),
);
Then("no date is selected", async ({ calendar }) =>
  expect.poll(async () => (await calendar.readDates()).date).toBeNull(),
);
When("the user selects the date five days before the active date", async ({ calendar }) =>
  calendar.selectFiveDays("ArrowLeft"),
);
Then("the range starts at {string} with no end", async ({ calendar }, start: string) =>
  expect
    .poll(async () => {
      const { rangeStart, rangeEnd } = await calendar.readDates();
      return [rangeStart, rangeEnd];
    })
    .toEqual([start, null]),
);

Given("a calendar with range {string} through {string}", ({ calendar }, rangeStart: string, rangeEnd: string) => {
  calendar.options = { rangeStart, rangeEnd };
});
When("the user selects {string} in the calendar grid", async ({ calendar }, name: string) =>
  calendar.gridItem(name).click(),
);
Then(
  "every date from {string} through {string} is marked as pressed",
  async ({ calendar }, start: string, end: string) => {
    const date = new Date(`${start}T00:00:00Z`);
    const lastDate = new Date(`${end}T00:00:00Z`);
    const formatter = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

    for (; date <= lastDate; date.setUTCDate(date.getUTCDate() + 1)) {
      await expect(calendar.gridItem(formatter.format(date))).toHaveAttribute("aria-pressed", "true");
    }
  },
);
Then("the calendar grid item {string} is not pressed", async ({ calendar }, name: string) =>
  expect(calendar.gridItem(name)).toHaveAttribute("aria-pressed", "false"),
);
Then(
  "the calendar grid item {string} has description {string}",
  async ({ calendar }, name: string, description: string) =>
    expect(calendar.gridItem(name)).toHaveAccessibleDescription(description),
);
Then("the calendar grid item {string} has no description", async ({ calendar }, name: string) =>
  expect(calendar.gridItem(name)).not.toHaveAttribute("aria-describedby"),
);
When("the application marks {string} as special", async ({ calendar }, date: string) => {
  const [year, month, day] = date.split("-").map(Number);
  await calendar.calendar.evaluate(
    (element: M3eCalendarElement, value) => {
      element.specialDates = (candidate) =>
        candidate.getFullYear() === value.year &&
        candidate.getMonth() === value.month - 1 &&
        candidate.getDate() === value.day;
    },
    { year, month, day },
  );
});
When("the application provides a label for {string} as {string}", async ({ calendar }, date: string, label: string) => {
  const [year, month, day] = date.split("-").map(Number);
  await calendar.calendar.evaluate(
    (element: M3eCalendarElement, value) => {
      element.specialDateLabel = (candidate) =>
        candidate.getFullYear() === value.year &&
        candidate.getMonth() === value.month - 1 &&
        candidate.getDate() === value.day
          ? value.label
          : null;
    },
    { year, month, day, label },
  );
});
Given(
  "a calendar with range {string} through {string} and labels {string} and {string}",
  ({ calendar }, rangeStart: string, rangeEnd: string, rangeStartLabel: string, rangeEndLabel: string) => {
    calendar.options = { rangeStart, rangeEnd, rangeStartLabel, rangeEndLabel };
  },
);
When("the user focuses the active date", async ({ calendar }) => calendar.focusActiveDate());
When("the user presses {string} in the calendar", async ({ page }, key: string) => page.keyboard.press(key));
Then("the calendar grid focuses {string}", async ({ calendar }, name: string) =>
  expect(calendar.gridItem(name)).toBeFocused(),
);
When("the calendar's surrounding direction is {string}", async ({ calendar }, direction: string) =>
  setSurroundingDirection(calendar.calendar, direction),
);

When("the application moves the calendar between opposite direction scopes", async ({ calendar }) =>
  calendar.calendar.evaluate((element) => {
    const ltr = document.createElement("div");
    const rtl = document.createElement("div");
    ltr.dir = "ltr";
    rtl.dir = "rtl";
    document.body.append(ltr, rtl);
    ltr.append(element);
    rtl.append(element);
  }),
);

Given(
  "a calendar starting at {string} with start view {string}",
  ({ calendar }, startAt: string, startView: string) => {
    calendar.options = { startAt, startView };
  },
);
Then("the start view is {string}", async ({ calendar }, view: string) =>
  expect(calendar.calendar).toHaveAttribute("start-view", view),
);
Then("the {string} navigation button is visible", async ({ page }, name: string) =>
  expect(page.getByRole("button", { name, exact: true })).toBeVisible(),
);
Then("the active year is {int}", async ({ calendar }, year: number) =>
  expect.poll(() => calendar.readActiveYear()).toBe(year),
);

Given(
  "a calendar starting at {string} with month navigation labels {string} and {string}",
  ({ calendar }, startAt: string, previousMonthLabel: string, nextMonthLabel: string) => {
    calendar.options = { startAt, previousMonthLabel, nextMonthLabel };
  },
);
When("the application blacks out weekends", async ({ calendar }) => calendar.blackoutWeekends());
Then("at least {int} dates are disabled", async ({ calendar }, count: number) => {
  await expect(calendar.disabledDates.first()).toBeVisible();
  await expect.poll(() => calendar.disabledDates.count()).toBeGreaterThanOrEqual(count);
});
When("the application clears blackout dates", async ({ calendar }) => calendar.clearBlackoutDates());

Given("normal calendar motion is enabled", ({ calendar }) => {
  calendar.reducedMotion = false;
});
Then("the calendar has finished sliding", async ({ calendar }) =>
  expect.poll(() => calendar.readSlideState()).toEqual({ overflow: "", animations: 0 }),
);

Given("the calendar starts in {string} view", ({ calendar }, view: string) => {
  calendar.options.startView = view;
});
Then("the calendar grid item {string} is disabled", async ({ calendar }, name: string) =>
  expect(calendar.gridItem(name)).toHaveAttribute("aria-disabled", "true"),
);
When(
  "the application sets the calendar attribute {string} to {string}",
  async ({ calendar }, name: string, value: string) => calendar.setAttribute(name, value),
);

Given("today's date is {string}", async ({ page }, date: string) =>
  page.clock.setFixedTime(new Date(`${date}T12:00:00`)),
);
Then("the calendar marks {string} as today", async ({ calendar }, name: string) =>
  expect(calendar.gridItem(name)).toHaveAttribute("aria-current", "date"),
);
When("the application refreshes today's date to {string}", async ({ page, calendar }, date: string) => {
  await page.clock.setFixedTime(new Date(`${date}T12:00:00`));
  await calendar.refreshToday();
});

Given("the browser locale is {string}", async ({ page }, locale: string) => {
  await page.evaluate((value) => Object.defineProperty(navigator, "language", { configurable: true, value }), locale);
});
Then(
  "the calendar week starts on day {int} with {int} empty cells before January 1",
  async ({ calendar }, first: number, offset: number) => {
    const { weekdays, weeks } = await calendar.readWeekLayout();
    expect(weekdays).toEqual(Array.from({ length: 7 }, (_, i) => (first + i) % 7));
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(weeks[0].slice(0, offset)).toEqual(Array(offset).fill(null));
    expect(weeks.flat().filter((day) => day !== null)).toEqual(Array.from({ length: 31 }, (_, i) => i + 1));
  },
);

Given("the browser provides legacy week information starting on Monday", async ({ page }) => {
  await page.evaluate(() => {
    Object.defineProperty(Intl.Locale.prototype, "getWeekInfo", { configurable: true, value: undefined });
    Object.defineProperty(Intl.Locale.prototype, "weekInfo", { configurable: true, value: { firstDay: 1 } });
  });
});

Given("the browser does not provide locale week information", async ({ page }) => {
  await page.evaluate(() => {
    Object.defineProperty(Intl.Locale.prototype, "getWeekInfo", { configurable: true, value: undefined });
    Object.defineProperty(Intl.Locale.prototype, "weekInfo", { configurable: true, value: undefined });
  });
});

Given("a calendar has an empty language ancestor", async ({ render }) => {
  await render('<div id="locale" lang=""><m3e-calendar start-at="2026-01-15"></m3e-calendar></div>');
});
When("the shared calendar language becomes {string}", async ({ page }, locale: string) =>
  page.locator("#locale").evaluate((element, value) => element.setAttribute("lang", value), locale),
);
Then("the first calendar shows its period in {string}", async ({ page }, locale: string) =>
  expectPeriod(page, locale, 0),
);

Given("two calendars share an English language ancestor", async ({ render }) => {
  await render(`<div id="locale" lang="en-US"><div id="near">
    <m3e-calendar start-at="2026-01-15"></m3e-calendar></div>
    <m3e-calendar start-at="2026-01-15"></m3e-calendar></div>`);
});
Then("both calendars show their period in {string}", async ({ page }, locale: string) => {
  for (let i = 0; i < 2; i++) {
    await expectPeriod(page, locale, i);
  }
});
When("the first calendar's parent language becomes {string}", async ({ page }, locale: string) =>
  page.locator("#near").evaluate((element, value) => element.setAttribute("lang", value), locale),
);
Then("the second calendar shows its period in {string}", async ({ page }, locale: string) =>
  expectPeriod(page, locale, 1),
);
When("the first calendar's parent language is removed", async ({ page }) =>
  page.locator("#near").evaluate((element) => element.removeAttribute("lang")),
);

When("the shared calendar language becomes French and the first calendar disconnects", async ({ page }) =>
  page.evaluate(() => {
    document.querySelector("#locale")!.setAttribute("lang", "fr-FR");
    document.querySelector("#near m3e-calendar")!.remove();
  }),
);

Given("a calendar inside a shadow root with an English ancestor", async ({ render, page }) => {
  await render('<div id="locale" lang="en-US"><div id="host"></div></div><div id="destination" lang="fr-FR"></div>');
  await page.locator("#host").evaluate((host) => {
    host.attachShadow({ mode: "open" }).innerHTML = '<m3e-calendar start-at="2026-01-15"></m3e-calendar>';
  });
});
When("the calendar's shadow host moves to a French ancestor", async ({ page }) =>
  page.locator("#host").evaluate((host) => document.querySelector("#destination")!.append(host)),
);

When("the browser locale changes to {string}", async ({ page }, locale: string) => {
  await page.evaluate((value) => {
    Object.defineProperty(navigator, "language", { configurable: true, value });
    window.dispatchEvent(new Event("languagechange"));
  }, locale);
});

Then("the calendar is {int} pixels wide", async ({ calendar }, width: number) =>
  expect.poll(async () => (await calendar.calendar.boundingBox())?.width).toBe(width),
);
Then("the calendar grid fits without overlapping date touch targets", async ({ calendar }) => {
  const result = await calendar.calendar.evaluate((element) => {
    const view = element.shadowRoot?.querySelector("m3e-month-view.active")?.shadowRoot;
    if (!view) throw new Error("Active month view is missing.");
    return Array.from(view.querySelectorAll("td:has(.touch)"), (cell) => {
      const bounds = cell.getBoundingClientRect();
      const touch = cell.querySelector(".touch")!.getBoundingClientRect();
      return (
        touch.left >= bounds.left - 0.1 &&
        touch.right <= bounds.right + 0.1 &&
        Math.abs(bounds.width - bounds.height) < 0.1 &&
        Math.abs(touch.width - bounds.width) < 0.1 &&
        Math.abs(touch.height - bounds.height) < 0.1
      );
    });
  });
  expect(result.length).toBeGreaterThan(0);
  expect(result.every(Boolean)).toBe(true);
});
When("the calendar is limited to {int} pixels", async ({ calendar }, width: number) =>
  calendar.calendar.evaluate((element, value) => (element.style.maxWidth = `${value}px`), width),
);
When("the user selects the edge of {string} in the calendar grid", async ({ calendar }, name: string) => {
  const touch = calendar.gridItem(name).locator(".touch");
  const bounds = await touch.boundingBox();
  if (!bounds) throw new Error("Calendar touch target is missing.");
  await touch.click({ position: { x: 1, y: bounds.height / 2 } });
});
Then("the calendar grid fits within the calendar", async ({ calendar }) => {
  await expect
    .poll(() =>
      calendar.calendar.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        const view = element.shadowRoot?.querySelector(".view.active");
        const table = view?.shadowRoot?.querySelector("table");
        if (!table) throw new Error("Active calendar table is missing.");
        const grid = table.getBoundingClientRect();
        return grid.left >= bounds.left && grid.right <= bounds.right;
      }),
    )
    .toBe(true);
});
When(
  "the calendar uses a preferred day cell size of {int} pixels without a width limit",
  async ({ calendar }, width: number) =>
    calendar.calendar.evaluate((element, value) => {
      element.style.removeProperty("max-width");
      element.style.setProperty("--m3e-calendar-day-cell-size", `${value}px`);
    }, width),
);

When(
  "the calendar {word} items are sized {int} by {int} pixels",
  async ({ calendar }, kind: string, width: number, height: number) =>
    calendar.calendar.evaluate(
      (element, options) => {
        element.style.setProperty(`--m3e-calendar-${options.kind}-item-width`, `${options.width}px`);
        element.style.setProperty(`--m3e-calendar-${options.kind}-item-height`, `${options.height}px`);
      },
      { kind, width, height },
    ),
);
Then(
  "the calendar {word} items are {int} by {int} pixels",
  async ({ calendar }, kind: string, width: number, height: number) => {
    const view = kind === "month" ? "m3e-year-view" : "m3e-multi-year-view";
    await expect
      .poll(() =>
        calendar.calendar.evaluate((element, selector) => {
          const item = element.shadowRoot?.querySelector(`${selector}.active`)?.shadowRoot?.querySelector(".item");
          if (!item) throw new Error("Active calendar item is missing.");
          const bounds = item.getBoundingClientRect();
          return [bounds.width, bounds.height];
        }, view),
      )
      .toEqual([width, height]);
  },
);
Then("the calendar grid fits within its body", async ({ calendar }) => {
  await expect
    .poll(() =>
      calendar.calendar.evaluate((element) => {
        const body = element.shadowRoot?.querySelector(".body");
        const table = element.shadowRoot?.querySelector(".view.active")?.shadowRoot?.querySelector("table");
        if (!body || !table) throw new Error("Calendar body or active table is missing.");
        return table.getBoundingClientRect().bottom <= body.getBoundingClientRect().bottom + 0.1;
      }),
    )
    .toBe(true);
});

When(
  "the calendar is limited to {int} pixels with {int} pixel root text",
  async ({ calendar, page }, width: number, size: number) => {
    await calendar.calendar.evaluate((element, value) => (element.style.maxWidth = `${value}px`), width);
    await page.evaluate((value) => (document.documentElement.style.fontSize = `${value}px`), size);
  },
);
