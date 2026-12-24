import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";
import type { M3eDateInputElement } from "@m3e/web/date-input";

import { expect, test as componentTest } from "../fixtures";
import { ImplicitSubmissionHarness } from "../implicit-submission.harness";
import {
  frenchValidationMessages,
  registerFrenchTranslations,
  validationTranslationsSetup,
} from "../validation-translations";
import { DateInputHarness } from "./date-input.harness";

export const test = mergeTests(componentTest, bddTest).extend<{
  dateInput: DateInputHarness;
  implicit: ImplicitSubmissionHarness;
}>({
  dateInput: async ({ page, render }, use) => use(new DateInputHarness(page, render)),
  implicit: async ({ page, render }, use) => use(new ImplicitSubmissionHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);
const preset = "2024-01-15T10:30:00.000Z";
const timeInput = (attributes = "") =>
  `<m3e-date-input type="time" time-format="24" show-seconds value="${preset}" ${attributes}></m3e-date-input>`;

Given("a required date input using French validation", async ({ render }) => {
  await render('<m3e-date-input lang="fr" required></m3e-date-input>', undefined, validationTranslationsSetup);
});
Then("the date input validation message is {string}", async ({ page }, message: string) =>
  expect(page.locator("m3e-date-input")).toHaveJSProperty("validationMessage", message),
);
When("French shared date input validation messages are registered", async ({ page }) =>
  registerFrenchTranslations(page, { validation: frenchValidationMessages }),
);

Given("a French date input with a date before its minimum", async ({ page, render }) => {
  await render(
    `<m3e-form-field lang="fr"><label slot="label" for="date">Date</label>
      <m3e-date-input id="date" min-date="2026-01-10" value="2026-01-01"></m3e-date-input>
    </m3e-form-field>`,
    undefined,
    validationTranslationsSetup,
  );
  await page.locator("m3e-date-input").evaluate((element: M3eDateInputElement) => element.checkValidity());
});
Then("the date input error is {string} in language {string}", async ({ page }, message: string, lang: string) => {
  const error = page.locator("m3e-form-field .error span");
  await expect(error).toHaveText(message);
  await expect(error).toHaveAttribute("lang", lang);
});
When("French date-specific validation messages are registered", async ({ page }) => {
  const messages = {
    typeMismatch: "Date incorrecte.",
    rangeUnderflow: "Date trop tôt.",
    rangeOverflow: "Date trop tard.",
    customError: "Date indisponible.",
  };
  await registerFrenchTranslations(page, {
    dateInputValidation: { date: messages, time: messages, datetime: messages },
  });
});
When("the date input range error is overridden by property", async ({ page }) => {
  await page.locator("m3e-date-input").evaluate((element: M3eDateInputElement) => {
    element.validationMessages = { ...element.validationMessages, rangeUnderflow: "Override" };
    element.requestUpdate();
  });
});
Then("the date input error is {string} without an explicit language", async ({ page }, message: string) => {
  const error = page.locator("m3e-form-field .error span");
  await expect(error).toHaveText(message);
  await expect(error).not.toHaveAttribute("lang");
});
When("the date input range error is overridden by attribute", async ({ page }) =>
  page
    .locator("m3e-date-input")
    .evaluate((element) => element.setAttribute("validationmessages", '{"rangeUnderflow":"Attribut"}')),
);
When("the date input range error attribute is removed", async ({ page }) =>
  page.locator("m3e-date-input").evaluate((element) => element.removeAttribute("validationmessages")),
);

Given("a date input using language {string} and a selected date", ({ dateInput }, language: string) => {
  dateInput.markup = `<m3e-date-input lang="${language}" value="2024-01-15"></m3e-date-input>`;
});
When("the localized date input renders", async ({ dateInput }) =>
  dateInput.show("globalThis.registerDateInputTranslations = registerTranslations;"),
);
Then("the {string} date segment label uses language {string}", async ({ dateInput }, name: string, lang: string) => {
  await expect(dateInput.segment(name)).toBeVisible();
  await expect(dateInput.input.locator("#month-label")).toHaveText(name);
  await expect(dateInput.input.locator("#month-label")).toHaveAttribute("lang", lang);
});
When("French date input translations are registered", async ({ page }) =>
  page.evaluate(() => {
    const register = (
      globalThis as typeof globalThis & {
        registerDateInputTranslations: (
          locale: string,
          messages: {
            dateInput: {
              month: string;
              day: string;
              year: string;
              hour: string;
              minute: string;
              second: string;
              period: string;
            };
          },
        ) => void;
      }
    ).registerDateInputTranslations;
    register("fr", {
      dateInput: {
        month: "Mois",
        day: "Jour",
        year: "Année",
        hour: "Heure",
        minute: "Minute",
        second: "Seconde",
        period: "Période",
      },
    });
  }),
);
Then("the {string} date segment label has no explicit language", async ({ dateInput }, name: string) => {
  await expect(dateInput.segment(name)).toBeVisible();
  await expect(dateInput.input.locator("#month-label")).not.toHaveAttribute("lang");
});
When("the date input language changes to {string}", async ({ dateInput }, language: string) =>
  dateInput.input.evaluate((element, value) => element.setAttribute("lang", value), language),
);

Given("date and automatic time inputs in an English language context", ({ dateInput }) => {
  dateInput.markup = `<div id="locale" lang="en-US"><m3e-date-input value="2024-01-15"></m3e-date-input>
    <m3e-date-input type="time" time-format="auto" value="2024-01-15T15:30:00"></m3e-date-input></div>`;
});
When("the date input renders", async ({ dateInput }) => dateInput.show());
Then("the date segments are ordered {string}", async ({ dateInput }, order: string) =>
  expect
    .poll(() =>
      dateInput.input
        .getByRole("spinbutton")
        .evaluateAll((segments) => segments.map((segment) => segment.getAttribute("aria-label")).join(",")),
    )
    .toBe(order),
);
Then("the automatic time input has a period segment", async ({ page }) =>
  expect(page.locator("m3e-date-input").nth(1).getByRole("spinbutton", { name: "Period" })).toHaveCount(1),
);
When("the date input language context changes to {string}", async ({ page }, locale: string) =>
  page.locator("#locale").evaluate((element, value) => element.setAttribute("lang", value), locale),
);
Then("the automatic time input has no period segment", async ({ page }) =>
  expect(page.locator("m3e-date-input").nth(1).getByRole("spinbutton", { name: "Period" })).toHaveCount(0),
);

When("the user focuses the automatic time period segment", async ({ page }) =>
  page.locator("m3e-date-input").nth(1).getByRole("spinbutton", { name: "Period" }).focus(),
);
Then("the automatic time hour segment has focus", async ({ page }) =>
  expect(page.locator("m3e-date-input").nth(1).getByRole("spinbutton", { name: "Hour" })).toBeFocused(),
);

Given("a date input with custom date segment labels", ({ dateInput }) => {
  dateInput.markup = `<m3e-date-input month-label="Month of year" day-label="Day of month"
    year-label="Calendar year"></m3e-date-input>`;
});
Then("the date input group is visible", async ({ page }) => expect(page.getByRole("group")).toBeVisible());
Then("the date segment {string} is visible", async ({ page }, name: string) =>
  expect(page.getByRole("spinbutton", { name, exact: true })).toBeVisible(),
);

Given("date, 24-hour time with seconds, and 24-hour datetime inputs", ({ dateInput }) => {
  dateInput.markup = `<m3e-date-input type="date"></m3e-date-input>
    <m3e-date-input type="time" time-format="24" show-seconds></m3e-date-input>
    <m3e-date-input type="datetime" time-format="24"></m3e-date-input>`;
});
Then("the number of {string} date segments is {int}", async ({ page }, name: string, count: number) =>
  expect(page.getByRole("spinbutton", { name, exact: true })).toHaveCount(count),
);

Given("a date input with an unsupported type", ({ dateInput }) => {
  dateInput.markup = '<m3e-date-input type="invalid"></m3e-date-input>';
});
Then("the effective date input type is {string}", async ({ dateInput }, type: string) =>
  expect.poll(() => dateInput.input.evaluate((input: M3eDateInputElement) => input.type)).toBe(type),
);

Given("a date input with local date {string}", ({ dateInput }, value: string) => {
  dateInput.markup = `<m3e-date-input value="${value}"></m3e-date-input>`;
});
Then(
  "date segment {string} exposes value {string} from {string} to {string}",
  async ({ dateInput }, name: string, value: string, min: string, max: string) => {
    const segment = dateInput.segment(name);
    await expect(segment).toHaveAttribute("aria-valuenow", value);
    await expect(segment).toHaveAttribute("aria-valuemin", min);
    await expect(segment).toHaveAttribute("aria-valuemax", max);
  },
);
Then("date segment {string} exposes value text {string}", async ({ dateInput }, name: string, value: string) =>
  expect(dateInput.segment(name)).toHaveAttribute("aria-valuetext", value),
);

Given("a 12-hour time input with a local afternoon value", ({ dateInput }) => {
  dateInput.markup = '<m3e-date-input type="time" time-format="12" value="2024-01-15T15:30:00"></m3e-date-input>';
});
When("the user focuses the {string} date segment", async ({ dateInput }, name: string) =>
  dateInput.segment(name).focus(),
);
When("the user touches the {string} date segment", async ({ dateInput }, name: string) =>
  dateInput.segment(name).evaluate((segment) => {
    segment.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        cancelable: true,
        pointerType: "touch",
      }),
    );
    segment.dispatchEvent(
      new MouseEvent("click", {
        bubbles: true,
        cancelable: true,
      }),
    );
  }),
);
When(
  "the application sets date input attribute {string} to {string}",
  async ({ dateInput }, name: string, value: string) =>
    dateInput.input.evaluate((input, attribute) => input.setAttribute(attribute.name, attribute.value), {
      name,
      value,
    }),
);
Then("the {string} date segment has focus", async ({ dateInput }, name: string) =>
  expect(dateInput.segment(name)).toBeFocused(),
);
When("the application removes date input attribute {string}", async ({ dateInput }, name: string) =>
  dateInput.input.evaluate((input, attribute) => input.removeAttribute(attribute), name),
);
Then("the date input value has not changed", async ({ dateInput }) =>
  expect.poll(() => dateInput.value()).toBe(dateInput.initialValue),
);

Given("a datetime input with a local afternoon value", ({ dateInput }) => {
  dateInput.markup = '<m3e-date-input type="datetime" time-format="12" value="2024-01-15T15:30:00"></m3e-date-input>';
});

Given("a 24-hour time input with seconds and a preset value", ({ dateInput }) => {
  dateInput.markup = timeInput();
});
When("the application observes date input events", async ({ dateInput }) => dateInput.recordEvents());
When("the user presses {string} in the date input", async ({ page }, key: string) => page.keyboard.press(key));
Then("the hour segment has increased by one", async ({ dateInput }) =>
  expect(dateInput.segment("Hour")).toHaveAttribute("aria-valuenow", `${(dateInput.initialHour + 1) % 24}`),
);
When("the user leaves the date input", async ({ page }) => page.locator("body").click());
Then("the date input value has increased by one hour", async ({ dateInput }) =>
  expect.poll(() => dateInput.value()).toBe(dateInput.nextHourValue),
);
Then("the date input events are {string}", async ({ dateInput }, events: string) =>
  expect(dateInput.input).toHaveAttribute("data-events", events),
);

Given("a read-only 24-hour time input with seconds and a preset value", ({ dateInput }) => {
  dateInput.markup = timeInput("readonly");
});
Then("the {string} date segment is read-only", async ({ dateInput }, name: string) =>
  expect(dateInput.segment(name)).toHaveAttribute("aria-readonly", "true"),
);
Then("the hour segment has not changed", async ({ dateInput }) =>
  expect(dateInput.segment("Hour")).toHaveAttribute("aria-valuenow", `${dateInput.initialHour}`),
);
Then("the date input value is {string}", async ({ dateInput }, value: string) =>
  expect.poll(() => dateInput.value()).toBe(value),
);

Given("a disabled 24-hour time input with seconds and a preset value", ({ dateInput }) => {
  dateInput.markup = `${timeInput("disabled")}<button>Continue</button>`;
});
Then("the {string} date segment is disabled and not keyboard focusable", async ({ dateInput }, name: string) => {
  await expect(dateInput.segment(name)).toHaveAttribute("aria-disabled", "true");
  await expect(dateInput.segment(name)).not.toHaveAttribute("tabindex");
  await expect(dateInput.segment(name)).not.toHaveAttribute("contenteditable");
});
When("the user tabs past the date input", async ({ page }) => page.keyboard.press("Tab"));
Then("the control after the date input has focus", async ({ page }) =>
  expect(page.getByRole("button", { name: "Continue" })).toBeFocused(),
);

Given("a 24-hour time input with a local afternoon value", ({ dateInput }) => {
  dateInput.markup = '<m3e-date-input type="time" time-format="24" value="2024-01-15T15:30:00"></m3e-date-input>';
});

Given("a 12-hour time input with a local morning value", ({ dateInput }) => {
  dateInput.markup = '<m3e-date-input type="time" time-format="12" value="2024-01-15T10:30:00"></m3e-date-input>';
});
Then("the date input local hour is {int}", async ({ dateInput }, hour: number) =>
  expect.poll(() => dateInput.input.evaluate((input: M3eDateInputElement) => input.value?.getHours())).toBe(hour),
);
When("the application cancels date input beforeinput", async ({ dateInput }) => dateInput.recordEvents(true));

Given("a 24-hour time input with local morning value and seconds", ({ dateInput }) => {
  dateInput.markup = `<m3e-date-input type="time" time-format="24" show-seconds
    value="2024-01-15T10:30:00"></m3e-date-input>`;
});
When("the user types {string} in the date input", async ({ page }, value: string) => page.keyboard.type(value));

Given("a date input named {string} with a preset value in a form", ({ dateInput }, name: string) => {
  dateInput.markup = `<form id="schedule"><m3e-date-input name="${name}" value="${preset}"></m3e-date-input>
    <button type="reset">Reset</button></form>`;
});
Then("the schedule form includes {string} with value {string}", async ({ dateInput }, name: string, value: string) =>
  expect.poll(() => dateInput.formValues()).toEqual([[name, value]]),
);
Then("the schedule form has no values", async ({ dateInput }) => expect.poll(() => dateInput.formValues()).toEqual([]));
When("the application sets the date input value to {string}", async ({ dateInput }, value: string) =>
  dateInput.input.evaluate((input, date) => input.setAttribute("value", date), value),
);
When("the user resets the schedule form", async ({ page }) => page.getByRole("button", { name: "Reset" }).click());

Given("a required empty date input in a form", ({ dateInput }) => {
  dateInput.markup = '<form id="schedule"><m3e-date-input name="start" required></m3e-date-input></form>';
});
Then("the date input reports a missing value", async ({ dateInput }) =>
  expect.poll(async () => (await dateInput.validity()).valueMissing).toBe(true),
);
Then("the date input is valid", async ({ dateInput }) =>
  expect.poll(async () => (await dateInput.validity()).valid).toBe(true),
);

Given("a date input with date limits in a form", ({ dateInput }) => {
  dateInput.markup = `<form id="schedule"><m3e-date-input name="start" value="2024-01-15"
    min-date="2024-02-01" max-date="2024-03-31"></m3e-date-input></form>`;
});
Then("the date input reports a range underflow", async ({ dateInput }) =>
  expect.poll(async () => (await dateInput.validity()).rangeUnderflow).toBe(true),
);
Then("the date input reports a range overflow", async ({ dateInput }) =>
  expect.poll(async () => (await dateInput.validity()).rangeOverflow).toBe(true),
);
When("the application moves the date input to a new DOM parent", async ({ dateInput }) => dateInput.moveToNewParent());
Then("the date input is in the new DOM parent", async ({ page }) =>
  expect(page.locator("#date-input-parent-2 > m3e-date-input")).toBeVisible(),
);

Given("a date input named {string} with a destination form", ({ dateInput }, name: string) => {
  dateInput.markup = `<form id="schedule"><m3e-date-input name="${name}" value="${preset}"></m3e-date-input></form>
    <form id="destination"></form>`;
});
When("the application moves the date input to the destination form", async ({ dateInput }) =>
  dateInput.moveToDestinationForm(),
);
Then("the destination form includes {string} with value {string}", async ({ dateInput }, name: string, value: string) =>
  expect.poll(() => dateInput.formValues("destination")).toEqual([[name, value]]),
);

Given("a date input with fractional seconds", ({ dateInput }) => {
  dateInput.markup = '<m3e-date-input value="2024-01-15T10:30:45.123Z"></m3e-date-input>';
});

Given("a required date input with local date {string} in a form", ({ dateInput }, value: string) => {
  dateInput.markup = `<form id="schedule"><m3e-date-input name="start" required value="${value}"></m3e-date-input></form>`;
});
Then("the {string} date segment has no value", async ({ dateInput }, name: string) =>
  expect(dateInput.segment(name)).not.toHaveAttribute("aria-valuenow"),
);
Then("the date input has no value", async ({ dateInput }) => expect.poll(() => dateInput.value()).toBeNull());
Then("the date input reports an incomplete value", async ({ dateInput }) =>
  expect.poll(async () => (await dateInput.validity()).typeMismatch).toBe(true),
);
Then("the date input local date is {string}", async ({ dateInput }, expected: string) =>
  expect
    .poll(() =>
      dateInput.input.evaluate((input: M3eDateInputElement) => {
        if (!input.value) return null;
        const date = input.value;
        return [
          date.getFullYear(),
          `${date.getMonth() + 1}`.padStart(2, "0"),
          `${date.getDate()}`.padStart(2, "0"),
        ].join("-");
      }),
    )
    .toBe(expected),
);

Given("a 12-hour time input set to local noon", ({ dateInput }) => {
  dateInput.markup = '<m3e-date-input type="time" time-format="12" value="2024-01-15T12:45:00"></m3e-date-input>';
});

Given("a 24-hour time input set to local 22:30", ({ dateInput }) => {
  dateInput.markup = '<m3e-date-input type="time" time-format="24" value="2024-01-15T22:30:00"></m3e-date-input>';
});
When("the user scrolls down over the {string} date segment", async ({ dateInput, page }, name: string) => {
  await dateInput.segment(name).hover();
  await page.mouse.wheel(0, 100);
});
When("the user scrolls up over the {string} date segment", async ({ dateInput, page }, name: string) => {
  await dateInput.segment(name).hover();
  await page.mouse.wheel(0, -100);
});

Given("a 24-hour time input with time limits in a form", ({ dateInput }) => {
  dateInput.markup = `<form id="schedule"><m3e-date-input type="time" time-format="24"
    value="2024-01-15T08:14:00" min-time="8:15 AM" max-time="5:30 PM"></m3e-date-input></form>`;
});

Given("a date input with a blackout date in a form", ({ dateInput }) => {
  dateInput.markup = '<form id="schedule"><m3e-date-input value="2024-02-29"></m3e-date-input></form>';
});
When("the application installs the blackout date predicate", async ({ dateInput }) =>
  dateInput.input.evaluate((input: M3eDateInputElement) => {
    input.blackoutDates = (date) => date.getMonth() === 1 && date.getDate() === 29;
  }),
);
Then("the date input reports a blackout error", async ({ dateInput }) =>
  expect.poll(async () => (await dateInput.validity()).customError).toBe(true),
);

Given("a 24-hour time input with a blackout time in a form", ({ dateInput }) => {
  dateInput.markup = `<form id="schedule"><m3e-date-input type="time" time-format="24"
    value="2024-01-15T07:30:00"></m3e-date-input></form>`;
});
When("the application installs the blackout time predicate", async ({ dateInput }) =>
  dateInput.input.evaluate((input: M3eDateInputElement) => {
    input.blackoutTimes = (time) => time.hour < 8;
  }),
);

Given("a datetime input with blackout constraints in a form", ({ dateInput }) => {
  dateInput.markup = `<form id="schedule"><m3e-date-input type="datetime" time-format="24"
    value="2024-02-29T10:30:00"></m3e-date-input></form>`;
});

Given("a required empty date input with a submit button", ({ dateInput }) => {
  dateInput.markup = `<form id="schedule"><m3e-date-input name="start" required></m3e-date-input>
    <button type="submit">Submit</button></form>`;
});
Then("the empty date input is invalid while untouched", async ({ dateInput }) => {
  const state = await dateInput.input.evaluate((input: M3eDateInputElement) => ({
    invalid: input.matches(":invalid"),
    untouched: input.untouched,
  }));
  expect(state).toEqual({ invalid: true, untouched: true });
});
When("the application observes schedule form submissions and invalid events", async ({ dateInput, page }) => {
  await dateInput.input.evaluate((input) => {
    input.setAttribute("data-invalid-count", "0");
    input.addEventListener("invalid", () => {
      input.setAttribute("data-invalid-count", String(Number(input.getAttribute("data-invalid-count")) + 1));
    });
  });
  await page.locator("#schedule").evaluate((form: HTMLFormElement) => {
    form.setAttribute("data-submit-count", "0");
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      form.setAttribute("data-submit-count", String(Number(form.getAttribute("data-submit-count")) + 1));
      form.setAttribute("data-submitted-values", JSON.stringify(Array.from(new FormData(form).entries())));
    });
  });
});
When("the user submits the schedule form", async ({ page }) => page.getByRole("button", { name: "Submit" }).click());
Then("the schedule form has {int} submissions", async ({ page }, count: number) =>
  expect(page.locator("#schedule")).toHaveAttribute("data-submit-count", String(count)),
);
Then("the date input has {int} invalid event", async ({ dateInput }, count: number) =>
  expect(dateInput.input).toHaveAttribute("data-invalid-count", String(count)),
);
Then(
  "the submitted schedule form contains the date input value as {string}",
  async ({ dateInput, page }, name: string) => {
    const value = await dateInput.value();
    expect(value).not.toBeNull();
    await expect(page.locator("#schedule")).toHaveAttribute("data-submitted-values", JSON.stringify([[name, value]]));
  },
);

Given("a date input with a preset value inside a disabled fieldset", ({ dateInput }) => {
  dateInput.markup = `<form id="schedule"><fieldset disabled>
    <m3e-date-input name="start" value="${preset}"></m3e-date-input></fieldset></form>`;
});
When("the application enables the date input fieldset", async ({ page }) =>
  page.locator("#schedule fieldset").evaluate((fieldset: HTMLFieldSetElement) => {
    fieldset.disabled = false;
  }),
);
Then("the {string} date segment is keyboard focusable", async ({ dateInput }, name: string) =>
  expect(dateInput.segment(name)).toHaveAttribute("tabindex", "0"),
);
Then("the date input value has changed", async ({ dateInput }) =>
  expect.poll(() => dateInput.value()).not.toBe(dateInput.initialValue),
);

Given("a required date input with a local date and a reset button", ({ dateInput }) => {
  dateInput.markup = `<form id="schedule"><m3e-date-input name="start" required value="2024-02-29"></m3e-date-input>
    <button type="reset">Reset</button></form>`;
});
Then("the schedule form contains the date input value as {string}", async ({ dateInput }, name: string) =>
  expect.poll(async () => dateInput.formValues()).toEqual([[name, dateInput.initialValue]]),
);
Then("the date input is valid and untouched", async ({ dateInput }) => {
  await expect.poll(() => dateInput.input.evaluate((input: M3eDateInputElement) => input.untouched)).toBe(true);
  await expect.poll(async () => (await dateInput.validity()).valid).toBe(true);
});
When("the application reconnects the date input within its form", async ({ dateInput }) =>
  dateInput.input.evaluate((input) => {
    const parent = input.parentElement;
    if (!parent) throw new Error("Date input parent is missing.");
    input.remove();
    parent.append(input);
  }),
);

Given("a read-only date input with a preset value in a form", ({ dateInput }) => {
  dateInput.markup = `<form id="schedule"><m3e-date-input name="start" value="${preset}" readonly></m3e-date-input></form>`;
});

Given("a date input associated with an external schedule form", ({ dateInput }) => {
  dateInput.markup = `<form id="schedule"></form>
    <m3e-date-input form="schedule" name="start" value="${preset}"></m3e-date-input>`;
});
Then("the date input belongs to the schedule form", async ({ dateInput }) =>
  expect.poll(() => dateInput.input.evaluate((input: M3eDateInputElement) => input.form?.id)).toBe("schedule"),
);

Given("a required date input in a labeled form field with a hint and error", ({ dateInput }) => {
  dateInput.markup = `<m3e-form-field hide-subscript="never">
    <label slot="label" for="appointment">Appointment date</label>
    <m3e-date-input id="appointment" required></m3e-date-input>
    <span slot="hint">Enter a date</span>
    <span slot="error">A date is required</span>
  </m3e-form-field>`;
});
Then("the date input has accessible name {string}", async ({ dateInput }, name: string) =>
  expect.poll(() => dateInput.nativeAccessibleName()).toBe(name),
);
Then("the date input is described by {string}", async ({ dateInput }, description: string) =>
  expect(dateInput.input).toHaveAccessibleDescription(new RegExp(description)),
);
Then("the date input is exposed as invalid", async ({ dateInput }) =>
  expect(dateInput.input).toHaveAttribute("aria-invalid", "true"),
);
Then("the date input form field shows the error", async ({ page }) =>
  expect(page.locator('m3e-form-field [slot="error"]')).toBeVisible(),
);

Given("a datetime input with date string {string}", ({ dateInput }, value: string) => {
  dateInput.markup = `<m3e-date-input type="datetime" time-format="24" show-seconds value="${value}"></m3e-date-input>`;
});
Then("the date input local time is {string}", async ({ dateInput }, expected: string) =>
  expect
    .poll(() =>
      dateInput.input.evaluate((input: M3eDateInputElement) => {
        if (!input.value) return null;
        const date = input.value;
        const clock = [date.getHours(), date.getMinutes(), date.getSeconds()]
          .map((part) => String(part).padStart(2, "0"))
          .join(":");
        return `${clock}.${String(date.getMilliseconds()).padStart(3, "0")}`;
      }),
    )
    .toBe(expected),
);

Given(
  "a required {string} input with seconds in {string} format in a form",
  ({ dateInput }, type: string, format: string) => {
    dateInput.markup = `<form id="schedule"><m3e-date-input name="start" required type="${type}"
    time-format="${format}" show-seconds value="2024-01-15T10:30:45"></m3e-date-input></form>`;
  },
);
Then("the date input events are ordered for clearing and {int} typed edits", async ({ dateInput }, count: number) => {
  const events = ["beforeinput", "input", "change"];
  for (let i = 0; i < count; i++) events.push("beforeinput", "input");
  events.push("change");
  await expect(dateInput.input).toHaveAttribute("data-events", events.join(", "));
});

Given("a 24-hour time input with second-level limits in a form", ({ dateInput }) => {
  dateInput.markup = `<form id="schedule"><m3e-date-input type="time" time-format="24" show-seconds
    value="2024-01-15T08:15:29" min-time="08:15:30" max-time="17:30:45"></m3e-date-input></form>`;
});

Given("an empty required 24-hour time input in a form", ({ dateInput }) => {
  dateInput.markup = `<form id="schedule"><m3e-date-input name="start" type="time" time-format="24"
    required></m3e-date-input></form>`;
});
Then("the schedule form contains the current date input value as {string}", async ({ dateInput }, name: string) => {
  const value = await dateInput.value();
  expect(value).not.toBeNull();
  await expect.poll(() => dateInput.formValues()).toEqual([[name, value]]);
});

Given("an empty required 24-hour time input with seconds in a form", ({ dateInput }) => {
  dateInput.markup = `<form id="schedule"><m3e-date-input name="start" type="time" time-format="24"
    show-seconds required></m3e-date-input></form>`;
});

Given("an empty required 12-hour time input in a form", ({ dateInput }) => {
  dateInput.markup = `<form id="schedule"><m3e-date-input name="start" type="time" time-format="12"
    required></m3e-date-input></form>`;
});

Given(
  "an empty {string} date input in {string} format with seconds {string}",
  ({ dateInput }, type: string, format: string, seconds: string) => {
    dateInput.markup = `<m3e-date-input type="${type}" time-format="${format}" ${
      seconds === "true" ? "show-seconds" : ""
    }></m3e-date-input>`;
  },
);
Then("the date input emptiness is {string}", async ({ dateInput }, value: string) =>
  expect.poll(() => dateInput.input.evaluate((input: M3eDateInputElement) => input.isEmpty)).toBe(value === "true"),
);
When("the application observes date input emptiness during input", async ({ dateInput }) => {
  await dateInput.input.evaluate((input: M3eDateInputElement) => {
    const values: boolean[] = [];
    input.addEventListener("input", () => {
      values.push(input.isEmpty);
      input.setAttribute("data-emptiness", values.join(", "));
    });
  });
});
Then("the observed date input emptiness is {string}", async ({ dateInput }, values: string) =>
  expect(dateInput.input).toHaveAttribute("data-emptiness", values),
);

Given("an empty 24-hour time input", ({ dateInput }) => {
  dateInput.markup = '<m3e-date-input type="time" time-format="24"></m3e-date-input>';
});
When("the application cancels the next date input edit", async ({ dateInput }) => {
  await dateInput.input.evaluate((input) =>
    input.addEventListener("beforeinput", (e) => e.preventDefault(), { once: true }),
  );
});
When("the application observes values at date input editing events", async ({ dateInput }) => {
  await dateInput.input.evaluate((input: M3eDateInputElement) => {
    const values: string[] = [];
    for (const type of ["beforeinput", "input"]) {
      input.addEventListener(type, (e) => {
        const value = input.value;
        const time = value
          ? [value.getHours(), value.getMinutes()].map((part) => String(part).padStart(2, "0")).join(":")
          : "null";
        values.push(`${e.type}=${time}`);
        input.setAttribute("data-event-values", values.join(", "));
      });
    }
  });
});
Then("the date input event values are {string}", async ({ dateInput }, values: string) => {
  await expect(dateInput.input).toHaveAttribute("data-event-values", values);
});
When("the application observes years at date input events", async ({ dateInput }) => {
  await dateInput.input.evaluate((input: M3eDateInputElement) => {
    const years: number[] = [];
    input.addEventListener("input", () => {
      if (!input.value) throw new Error("Date input has no value.");
      years.push(input.value.getFullYear());
      input.setAttribute("data-event-years", years.join(", "));
    });
  });
});
Then("the date input event years are {string}", async ({ dateInput }, years: string) => {
  await expect(dateInput.input).toHaveAttribute("data-event-years", years);
});

Given("a {string} date input in a form for implicit submission", ({ dateInput }, type: string) => {
  dateInput.markup = `<form><m3e-date-input name="date" type="${type}" value="2026-01-15T14:30:00"></m3e-date-input>
    <button type="submit">Submit</button></form>`;
});
Then("Enter submits the date input form once without editing the segment", async ({ page, dateInput }) => {
  await page.evaluate(() => {
    const form = document.querySelector("form")!;
    const input = document.querySelector<M3eDateInputElement>("m3e-date-input")!;
    input.dataset.edits = "";
    for (const type of ["beforeinput", "input"]) {
      input.addEventListener(type, (e) => {
        input.dataset.edits += e.type;
      });
    }
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      form.dataset.submissions = String(Number(form.dataset.submissions ?? 0) + 1);
      form.dataset.value = String(new FormData(form).get("date"));
    });
  });
  const segment = dateInput.input.getByRole("spinbutton").first();
  const content = await segment.innerHTML();
  await segment.focus();
  await segment.press("Enter");
  await expect(page.locator("form")).toHaveAttribute("data-submissions", "1");
  await expect(page.locator("form")).toHaveAttribute("data-value", dateInput.initialValue);
  await expect(dateInput.input).toHaveAttribute("data-edits", "");
  expect(await segment.innerHTML()).toBe(content);
});
Then("another blocking control and a canceled Enter prevent date input submission", async ({ page, dateInput }) => {
  await page.evaluate(() => {
    const form = document.querySelector("form")!;
    form.querySelector("button")!.remove();
    form.append(document.createElement("m3e-text-field"));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      form.dataset.submitted = "yes";
    });
  });
  const segment = dateInput.segment("Month");
  await segment.focus();
  await segment.press("Enter");
  await page.waitForTimeout(100);
  await expect(page.locator("form")).not.toHaveAttribute("data-submitted");
  await page.evaluate(() => {
    document.querySelector("m3e-text-field")!.remove();
    document.querySelector("m3e-date-input")!.addEventListener("keydown", (e) => e.preventDefault(), { once: true });
  });
  await segment.press("Enter");
  await page.waitForTimeout(100);
  await expect(page.locator("form")).not.toHaveAttribute("data-submitted");
  await segment.press("Enter");
  await expect(page.locator("form")).toHaveAttribute("data-submitted", "yes");
});

Given("a required date input with a {string} implicit submitter", ({ implicit }, submitter: string) => {
  implicit.configure("date-input", submitter);
});
When("the date input implicit submission form renders", async ({ implicit }) => implicit.render());
Then("Enter reports the invalid date input and submits when valid", async ({ implicit }) =>
  implicit.expectInvalidThenValid(),
);
Then("Enter submits the invalid date input without validation", async ({ implicit }) =>
  implicit.expectValidationBypassed(),
);
Then("another invalid control prevents date input submission", async ({ implicit }) =>
  implicit.expectOtherInvalidControl(),
);
Then(
  "canceled and modified Enter and disabled or canceled buttons do not submit the date input form",
  async ({ implicit }) => implicit.expectCanceledSubmission(),
);
Then("custom validity prevents date input submission until cleared", async ({ implicit }) =>
  implicit.expectCustomInvalidity(),
);
Then("a partially entered date input prevents submission until complete", async ({ implicit }) => {
  await implicit.editor.focus();
  await implicit.editor.pressSequentially("1");
  await implicit.press();
  await expect(implicit.field).toHaveAttribute("data-invalid", "1");
  await implicit.expectNotSubmitted();
  expect(await implicit.field.evaluate((field: M3eDateInputElement) => field.validity.typeMismatch)).toBe(true);
  await implicit.setValid();
  await implicit.press();
  await expect(implicit.form).toHaveAttribute("data-submissions", "1");
});

Given("a required date input with an external {string} implicit submitter", ({ implicit }, submitter: string) => {
  implicit.configure("date-input", submitter, true);
});
Then("Enter submits the date input form using the external submitter", async ({ implicit }) =>
  implicit.expectExternalSubmitter(),
);
