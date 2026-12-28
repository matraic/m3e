import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";
import type { M3eCalendarElement } from "@m3e/web/calendar";
import type { Translations } from "@m3e/web/core/i18n";
import type { M3eDateFieldElement } from "@m3e/web/date-field";
import type { M3eDatepickerElement } from "@m3e/web/datepicker";
import type { M3eTimepickerElement } from "@m3e/web/timepicker";

import { expect, test as componentTest } from "../fixtures";
import { assertReadOnlyForcedError } from "../form-field/form-field.harness";
import { ImplicitSubmissionHarness } from "../implicit-submission.harness";
import { DateFieldHarness } from "./date-field.harness";

export const test = mergeTests(componentTest, bddTest).extend<{
  dateField: DateFieldHarness;
  implicit: ImplicitSubmissionHarness;
}>({
  dateField: async ({ page, render }, use) => use(new DateFieldHarness(page, render)),
  implicit: async ({ page, render }, use) => use(new ImplicitSubmissionHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("a date field using French", ({ dateField }) => {
  dateField.markup = '<m3e-date-field lang="fr-CA" label="Date" type="datetime" value="2026-01-15"></m3e-date-field>';
});
When("the localized date field renders", async ({ dateField }) =>
  dateField.render("globalThis.registerDateFieldTranslations = registerTranslations;"),
);
Then("the date field segment {string} is visible", async ({ dateField }, name: string) =>
  expect(dateField.input.getByRole("spinbutton", { name, exact: true })).toBeVisible(),
);
Then("the date field calendar action {string} is visible", async ({ dateField }, name: string) =>
  expect(dateField.field.locator("m3e-datepicker").getByRole("button", { name, exact: true })).toBeVisible(),
);
Then("the date field action {string} uses language {string}", async ({ dateField }, name: string, lang: string) =>
  expect(dateField.field.getByRole("button", { name, exact: true })).toHaveAttribute("lang", lang),
);
When("French date field child translations are registered", async ({ page }) =>
  page.evaluate(() => {
    const register = (
      globalThis as typeof globalThis & {
        registerDateFieldTranslations: (locale: string, messages: Translations) => void;
      }
    ).registerDateFieldTranslations;
    register("fr", {
      dateField: { clear: "Effacer", datepicker: "Ouvrir le calendrier", timepicker: "Ouvrir l'heure" },
      dateInput: {
        month: "Mois",
        day: "Jour",
        year: "Année",
        hour: "Heure",
        minute: "Minute",
        second: "Seconde",
        period: "Période",
      },
      calendar: {
        previousMonth: "Mois précédent",
        previousYear: "Année précédente",
        previousMultiYear: "24 années précédentes",
        nextMonth: "Mois suivant",
        nextYear: "Année suivante",
        nextMultiYear: "24 années suivantes",
      },
      datepicker: { clear: "Effacer", confirm: "Confirmer", dismiss: "Annuler", label: "Choisir une date" },
      timepicker: {
        confirm: "Valider l'heure",
        dismiss: "Annuler l'heure",
        dial: "Choisir l'heure",
        input: "Modifier l'heure",
        modeToggle: "Changer le mode",
      },
      timepickerInput: {
        hour: "Heure picker",
        minute: "Minute picker",
        second: "Seconde picker",
        periodToggle: "Matin ou après-midi",
      },
    });
  }),
);
When("date field labels are overridden", async ({ dateField }) =>
  dateField.field.evaluate((field: M3eDateFieldElement) => {
    field.monthLabel = "M";
    field.nextMonthLabel = "Forward";
  }),
);
When("the date field label overrides are removed", async ({ dateField }) =>
  dateField.field.evaluate((field: M3eDateFieldElement) => {
    field.monthLabel = null;
    field.nextMonthLabel = null;
  }),
);
When("the user closes the translated date field calendar", async ({ dateField }) =>
  dateField.field.locator("m3e-datepicker").getByRole("button", { name: "Annuler", exact: true }).click(),
);
When("the user opens the translated date field timepicker", async ({ dateField }) =>
  dateField.field.getByRole("button", { name: "Ouvrir l'heure", exact: true }).click(),
);
Then("the date field timepicker field {string} is visible", async ({ dateField }, name: string) =>
  expect(dateField.field.locator("m3e-timepicker").getByRole("spinbutton", { name, exact: true })).toBeVisible(),
);
Then("the date field timepicker action {string} is visible", async ({ dateField }, name: string) =>
  expect(dateField.field.locator("m3e-timepicker").getByRole("button", { name, exact: true })).toBeVisible(),
);
When("the date field hour label is overridden", async ({ dateField }) =>
  dateField.field.evaluate((field: M3eDateFieldElement) => {
    field.hourLabel = "H";
  }),
);
When("the date field hour label override is removed", async ({ dateField }) =>
  dateField.field.evaluate((field: M3eDateFieldElement) => {
    field.hourLabel = null;
  }),
);

Given("a date field in {string} mode", ({ dateField }, type: string) => {
  dateField.markup = `<m3e-date-field label="Appointment" type="${type}"></m3e-date-field>`;
});
When("the date field renders", async ({ dateField }) => dateField.render());
Then("the date field has {int} calendar buttons and {int} timepicker buttons", async ({ dateField }, date, time) => {
  await expect(dateField.field.getByRole("button", { name: "Open calendar" })).toHaveCount(date);
  await expect(dateField.field.getByRole("button", { name: "Open time picker" })).toHaveCount(time);
});
Then("the date field has {int} month segments and {int} hour segments", async ({ dateField }, date, time) => {
  await expect(dateField.input).toHaveAccessibleName("Appointment");
  await expect(dateField.input.getByRole("spinbutton", { name: "Month" })).toHaveCount(date);
  await expect(dateField.input.getByRole("spinbutton", { name: "Hour" })).toHaveCount(time);
});

Given("a datetime field with custom picker buttons", ({ dateField }) => {
  dateField.markup = `<m3e-date-field label="Appointment" type="datetime"
    datepicker-label="Choose a date" timepicker-label="Choose a time">
    <span slot="datepicker-icon">D</span><span slot="timepicker-icon">T</span>
    </m3e-date-field>`;
});
Then("both picker buttons display their custom labels and icons", async ({ dateField }) => {
  for (const [label, slot] of [
    ["Choose a date", "datepicker-icon"],
    ["Choose a time", "timepicker-icon"],
  ]) {
    const button = dateField.field.getByRole("button", { name: label, exact: true });
    await expect(button).toBeVisible();
    const icon = dateField.field.locator(`[slot="${slot}"]`);
    await expect(icon).toBeVisible();
    expect(await icon.evaluate((element) => element.assignedSlot?.closest("m3e-icon-button")?.ariaLabel)).toBe(label);
  }
});

Then("a newly connected date field focuses its first segment immediately", async ({ page }) => {
  const focused = await page.evaluate(() => {
    const field = document.createElement("m3e-date-field");
    field.focus();
    document.body.append(field);
    field.focus();
    const input = field.shadowRoot?.querySelector("m3e-date-input");
    const focused =
      document.activeElement === field && input?.shadowRoot?.activeElement?.getAttribute("role") === "spinbutton";
    field.remove();
    return focused;
  });
  expect(focused).toBe(true);
});

Given("a datetime field with localized picker labels", ({ dateField }) => {
  dateField.markup = `<m3e-date-field label="Appointment" type="datetime" show-seconds
    value="2026-01-15T14:30:45" confirm-label="Apply" dismiss-label="Discard"
    calendar-label="Choose date" range-start-label="Arrival date" range-end-label="Departure date"
    previous-month-label="Earlier month" next-month-label="Later month"
    previous-year-label="Earlier year" next-year-label="Later year"
    previous-multi-year-label="Earlier years" next-multi-year-label="Later years"
    timepicker-dial-label="Choose time" timepicker-input-label="Enter time"
    timepicker-mode-toggle-label="Change mode" timepicker-period-toggle-label="Choose period"
    hour-label="Hours" minute-label="Minutes" second-label="Seconds"></m3e-date-field>`;
});
When("the user opens the localized date field calendar", async ({ dateField }) => {
  await dateField.field.getByRole("button", { name: "Open calendar" }).click();
});
Then("the calendar displays its localized labels", async ({ dateField }) => {
  const picker = dateField.field.locator("m3e-datepicker");
  await expect(picker.getByRole("button", { name: "Apply", exact: true })).toBeVisible();
  await expect(picker.getByRole("button", { name: "Discard", exact: true })).toBeVisible();
  const calendar = picker.locator("m3e-calendar");
  await expect(calendar).toHaveAttribute("range-start-label", "Arrival date");
  await expect(calendar).toHaveAttribute("range-end-label", "Departure date");
  for (const [view, previous, next] of [
    ["month", "Earlier month", "Later month"],
    ["year", "Earlier year", "Later year"],
    ["multi-year", "Earlier years", "Later years"],
  ] as const) {
    await calendar.evaluate((element: M3eCalendarElement, value) => {
      element.startView = value;
    }, view);
    await expect(calendar.getByRole("button", { name: previous, exact: true })).toBeVisible();
    await expect(calendar.getByRole("button", { name: next, exact: true })).toBeVisible();
  }
  await expect(picker).toHaveAttribute("label", "Choose date");
  await picker.getByRole("button", { name: "Discard", exact: true }).click();
});
Given("a datetime field with special dates", ({ dateField }) => {
  dateField.markup = `<m3e-date-field label="Appointment" type="datetime" value="2026-01-15"
    datepicker-start-at="2026-01-15"></m3e-date-field>`;
});
When("the user opens the localized date field timepicker", async ({ dateField }) => {
  await dateField.field.getByRole("button", { name: "Open time picker" }).click();
});
Then("the timepicker displays its localized labels", async ({ dateField }) => {
  const picker = dateField.field.locator("m3e-timepicker");
  await expect(picker.getByText("Choose time", { exact: true })).toBeVisible();
  await expect(picker.getByRole("button", { name: "Apply", exact: true })).toBeVisible();
  await expect(picker.getByRole("button", { name: "Discard", exact: true })).toBeVisible();
  await expect(picker.locator("m3e-timepicker-input-period-toggle")).toHaveAttribute("aria-label", "Choose period");
  await picker.getByRole("button", { name: "Change mode", exact: true }).click();
  await expect(picker.getByText("Enter time", { exact: true })).toBeVisible();
  for (const name of ["Hours", "Minutes", "Seconds"]) {
    await expect(picker.getByRole("spinbutton", { name, exact: true })).toBeVisible();
  }
  await picker.evaluate((element: M3eTimepickerElement) => {
    element.orientation = "horizontal";
  });
  await expect(picker.locator("m3e-timepicker-input-period-toggle")).toHaveAttribute("aria-label", "Choose period");
});
When("the application updates a date field picker label", async ({ dateField }) => {
  await dateField.field.evaluate((field: M3eDateFieldElement) => {
    field.confirmLabel = "Save";
  });
});
Then("the timepicker displays the updated label", async ({ dateField }) => {
  await expect(dateField.field.locator("m3e-timepicker").getByRole("button", { name: "Save" })).toBeVisible();
});
When("the user opens the localized date field calendar on a narrow screen", async ({ dateField }) => {
  await dateField.page.setViewportSize({ width: 400, height: 800 });
  await dateField.field.getByRole("button", { name: "Open calendar" }).click();
});
Then("the modal calendar displays its localized header", async ({ dateField }) => {
  await expect(dateField.field.locator("m3e-datepicker").getByText("Choose date", { exact: true })).toBeVisible();
});

When(
  "the date field marks {string} as special with label {string}",
  async ({ dateField }, date: string, label: string) => {
    const [year, month, day] = date.split("-").map(Number);
    await dateField.field.evaluate(
      (field: M3eDateFieldElement, value) => {
        const matches = (candidate: Date) =>
          candidate.getFullYear() === value.year &&
          candidate.getMonth() === value.month - 1 &&
          candidate.getDate() === value.day;
        field.specialDates = matches;
        field.specialDateLabel = (candidate) => (matches(candidate) ? value.label : null);
      },
      { year, month, day, label },
    );
  },
);
When("the user opens the date field calendar", async ({ dateField }) =>
  dateField.field.getByRole("button", { name: "Open calendar" }).click(),
);
Then(
  "the date field calendar item {string} has description {string}",
  async ({ dateField }, name: string, description: string) =>
    expect(
      dateField.field.locator("m3e-datepicker m3e-calendar").getByRole("button", { name, exact: true }),
    ).toHaveAccessibleDescription(description),
);
Given("a datetime field with calendar configuration", ({ dateField }) => {
  dateField.markup = `<m3e-date-field label="Appointment" type="datetime" picker-variant="modal"
    datepicker-start-view="year" datepicker-start-at="2026-01-15"></m3e-date-field>`;
});
Then("the calendar opens in the configured year view", async ({ dateField }) => {
  const picker = dateField.field.locator("m3e-datepicker");
  await expect.poll(() => picker.evaluate((element: M3eDatepickerElement) => element.currentVariant)).toBe("modal");
  await expect(picker.locator("m3e-calendar").getByRole("button", { name: "January", exact: true })).toBeVisible();
  await expect(picker.locator("m3e-calendar").getByRole("button", { name: "2026", exact: true })).toBeVisible();
});
When("the application changes the date field calendar configuration", async ({ dateField }) => {
  await dateField.field.locator("m3e-datepicker").getByRole("button", { name: "Cancel", exact: true }).click();
  await dateField.field.evaluate(async (field: M3eDateFieldElement) => {
    field.datepickerStartView = "month";
    field.datepickerStartAt = new Date(2026, 1, 15);
    field.specialDates = (date) => date.getFullYear() === 2026 && date.getMonth() === 1 && date.getDate() === 20;
    await field.updateComplete;
  });
});
When("the user reopens the date field calendar", async ({ dateField }) => {
  await dateField.field.getByRole("button", { name: "Open calendar" }).click();
});
Then("the calendar highlights the configured date", async ({ dateField }) => {
  const date = dateField.field
    .locator("m3e-datepicker")
    .getByRole("button", { name: "February 20, 2026", exact: true });
  await expect(date.locator("..")).toHaveClass(/special/);
});
When("the date field calendar is recreated", async ({ dateField }) => {
  await dateField.field.locator("m3e-datepicker").getByRole("button", { name: "Cancel", exact: true }).click();
  await dateField.field.evaluate(async (field: M3eDateFieldElement) => {
    field.type = "time";
    await field.updateComplete;
    field.type = "datetime";
    await field.updateComplete;
  });
});

Given("a datetime field with timepicker configuration", ({ dateField }) => {
  dateField.markup = `<m3e-date-field label="Appointment" type="datetime" value="2026-01-15T14:30:00"
    picker-variant="modal" timepicker-orientation="horizontal"
    timepicker-mode="input" timepicker-hide-mode-toggle></m3e-date-field>`;
});
When("the user opens the date field timepicker", async ({ dateField }) =>
  dateField.field.getByRole("button", { name: "Open time picker" }).click(),
);
Then("the timepicker uses the configured presentation and input mode", async ({ dateField }) => {
  const picker = dateField.field.locator("m3e-timepicker");
  await expect.poll(() => picker.evaluate((element: M3eTimepickerElement) => element.currentVariant)).toBe("modal");
  await expect
    .poll(() => picker.evaluate((element: M3eTimepickerElement) => element.currentOrientation))
    .toBe("horizontal");
  await expect(picker.getByText("Edit time", { exact: true })).toBeVisible();
  await expect(picker.getByRole("spinbutton", { name: "Hour", exact: true })).toBeVisible();
  await expect(picker.getByRole("button", { name: "Toggle input picker" })).toHaveCount(0);
});

Given("a datetime field with a modal picker variant", ({ dateField }) => {
  dateField.markup = `<m3e-date-field label="Appointment" type="datetime" picker-variant="modal"></m3e-date-field>`;
});
Then("both date field pickers open as {word}", async ({ dateField }, variant: string) => {
  for (const [label, selector] of [
    ["Open calendar", "m3e-datepicker"],
    ["Open time picker", "m3e-timepicker"],
  ]) {
    await dateField.field.getByRole("button", { name: label, exact: true }).click();
    const picker = dateField.field.locator(selector);
    await expect
      .poll(() => picker.evaluate((element: M3eDatepickerElement | M3eTimepickerElement) => element.currentVariant))
      .toBe(variant);
    await picker.getByRole("button", { name: "Cancel", exact: true }).click();
  }
});
When("the application changes the date field picker variant to docked", async ({ dateField }) => {
  await dateField.field.evaluate(async (field: M3eDateFieldElement) => {
    field.pickerVariant = "docked";
    await field.updateComplete;
  });
});

Given("a required date field in a form", ({ dateField }) => {
  dateField.markup = `<form><m3e-date-field label="Date" name="date" required error-text="Choose a date">
    </m3e-date-field></form>`;
});
Then("programmatic date values preserve required feedback timing", async ({ dateField }) => {
  const error = dateField.field.locator("m3e-form-field .error");
  await expect(error).toBeHidden();

  const valid = await dateField.field.evaluate((field: M3eDateFieldElement) => field.reportValidity());
  expect(valid).toBe(false);
  await expect(error).toBeVisible();

  await dateField.field.evaluate(async (field: M3eDateFieldElement) => {
    field.value = new Date(2026, 0, 20);
    await field.updateComplete;
  });
  await expect(error).toBeHidden();

  await dateField.field.evaluate(async (field: M3eDateFieldElement) => {
    field.value = null;
    await field.updateComplete;
  });
  await expect(error).toBeVisible();
});
Then("the empty date field is invalid", async ({ dateField }) => {
  expect(await dateField.form.evaluate((form: HTMLFormElement) => form.checkValidity())).toBe(false);
  expect(await dateField.field.evaluate((field: M3eDateFieldElement) => field.validity.valueMissing)).toBe(true);
});
When("the application sets the date field value", async ({ dateField }) => {
  await dateField.field.evaluate(async (field: M3eDateFieldElement) => {
    field.value = new Date(2026, 0, 20, 14, 30);
    await field.updateComplete;
  });
});
Then("the date field and form contain the selected date", async ({ dateField }) => {
  expect(
    await dateField.form.evaluate((form: HTMLFormElement) => {
      const field = form.querySelector("m3e-date-field");
      return [field?.value?.toISOString(), new FormData(form).get("date"), form.checkValidity()];
    }),
  ).toEqual([new Date(2026, 0, 20, 14, 30).toISOString(), new Date(2026, 0, 20, 14, 30).toISOString(), true]);
});
When("the date field form is reset", async ({ dateField }) => {
  await dateField.form.evaluate((form: HTMLFormElement) => form.reset());
});
Then("the date field and form are empty", async ({ dateField }) => {
  await expect.poll(() => dateField.field.evaluate((field: M3eDateFieldElement) => field.value)).toBeNull();
  expect(await dateField.form.evaluate((form: HTMLFormElement) => new FormData(form).get("date"))).toBeNull();
});
When("the application reports the date field validity", async ({ dateField }) => {
  expect(await dateField.field.evaluate((field: M3eDateFieldElement) => field.reportValidity())).toBe(false);
});
Then("the first date segment is focused", async ({ dateField }) => {
  await expect(dateField.input.getByRole("spinbutton", { name: "Month" })).toBeFocused();
});
Then("the date field displays its validation error", async ({ dateField }) => {
  await expect(dateField.input).toHaveAccessibleDescription("Choose a date");
  await expect(dateField.field.locator('[slot="error"]')).toBeVisible();
});
Then("the date field hides its validation error", async ({ dateField }) => {
  await expect(dateField.field.locator('[slot="error"]')).toBeHidden();
});

Given("a date field with an initial date in a form", ({ dateField }) => {
  dateField.markup = `<form><m3e-date-field name="date" value="2026-01-15"></m3e-date-field></form>`;
});
When("the date field reconnects to its form", async ({ dateField }) => {
  await dateField.field.evaluate((field) => {
    const parent = field.parentElement;
    if (!parent) throw new Error("Date field parent is missing.");
    field.remove();
    parent.append(field);
  });
});
Then("the initial date field value is restored", async ({ dateField }) => {
  await expect.poll(() => dateField.field.evaluate((field: M3eDateFieldElement) => field.value?.getDate())).toBe(15);
});

Then("date field custom validity works before connection and can be cleared", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const field = document.createElement("m3e-date-field");
    field.setCustomValidity("Invalid date");
    const before = [field.checkValidity(), field.validationMessage];
    document.body.append(field);
    await field.updateComplete;
    const invalid = [field.checkValidity(), field.validationMessage];
    field.setCustomValidity("");
    const cleared = [field.checkValidity(), field.validationMessage];
    field.remove();
    return { before, invalid, cleared };
  });
  expect(result).toEqual({ before: [false, "Invalid date"], invalid: [false, "Invalid date"], cleared: [true, ""] });
});

Given("a date field with a manual error", ({ dateField }) => {
  dateField.markup = `<m3e-date-field label="Date" value="2026-01-15" error error-text="Unavailable">
    </m3e-date-field>`;
});
Then("the date field reports its manual error", async ({ dateField }) => {
  await expect
    .poll(() => dateField.field.evaluate((field: M3eDateFieldElement) => field.validationMessage))
    .toBe("Unavailable");
});
When("the application clears the date field error", async ({ dateField }) => {
  await dateField.field.evaluate(async (field: M3eDateFieldElement) => {
    field.error = false;
    await field.updateComplete;
    await field.shadowRoot?.querySelector("m3e-form-field")?.updateComplete;
  });
});
Then("the date field is valid", async ({ dateField }) => {
  expect(await dateField.field.evaluate((field: M3eDateFieldElement) => field.checkValidity())).toBe(true);
});

Given("a read-only date field with a forced error", ({ dateField }) => {
  dateField.markup = `<form><m3e-date-field label="Date" readonly error error-text="Unavailable"></m3e-date-field></form>`;
});
Then("the read-only date field presents and clears its forced error", async ({ dateField }) =>
  assertReadOnlyForcedError(dateField.field, dateField.input),
);

Given("a clearable date field with a selected date", ({ dateField }) => {
  dateField.markup = `<form><m3e-date-field label="Date" name="date" value="2026-01-15" clearable>
    </m3e-date-field></form>`;
});
When("the user clears the date field", async ({ dateField }) => {
  await dateField.field.evaluate((field) => {
    field.addEventListener("input", () => field.setAttribute("data-events", "input"));
    field.addEventListener("clear", () =>
      field.setAttribute("data-events", `${field.getAttribute("data-events")},clear`),
    );
  });
  await dateField.field.getByRole("button", { name: "Clear" }).click();
});
Then("the date field is empty and dispatches input followed by clear", async ({ dateField }) => {
  await expect(dateField.field).toHaveAttribute("data-events", "input,clear");
  expect(await dateField.field.evaluate((field: M3eDateFieldElement) => field.value)).toBeNull();
  expect(await dateField.form.evaluate((form: HTMLFormElement) => new FormData(form).get("date"))).toBeNull();
});

Given("disabled and read-only datetime fields", ({ dateField }) => {
  dateField.markup = `<m3e-date-field label="Disabled" type="datetime" disabled></m3e-date-field>
    <m3e-date-field label="Read-only" type="datetime" readonly></m3e-date-field>`;
});
Then("their date and timepicker buttons are disabled", async ({ page }) => {
  const buttons = page.locator("m3e-date-field").getByRole("button");
  await expect(buttons).toHaveCount(4);
  for (const button of await buttons.all()) await expect(button).toBeDisabled();
});

Given("a date field in a disabled fieldset", ({ dateField }) => {
  dateField.markup = `<form><fieldset disabled><m3e-date-field label="Date" name="date" value="2026-01-15">
    </m3e-date-field></fieldset></form>`;
});
Then("the date field is disabled and excluded from form submission", async ({ dateField }) => {
  await expect(dateField.field.getByRole("button", { name: "Open calendar" })).toBeDisabled();
  expect(await dateField.form.evaluate((form: HTMLFormElement) => new FormData(form).get("date"))).toBeNull();
});

Given("a datetime field with a selected date and time", ({ dateField }) => {
  dateField.markup = `<form><m3e-date-field label="Appointment" name="date" type="datetime"
    time-format="24" value="2026-01-15T14:30:00"></m3e-date-field></form>`;
});
When("the application restricts the date field", async ({ dateField }) => {
  await dateField.field.evaluate(async (field: M3eDateFieldElement) => {
    field.minDate = new Date(2026, 0, 16);
    field.maxDate = new Date(2026, 0, 22);
    field.blackoutDates = (date) => date.getDate() === 20;
    await field.updateComplete;
  });
});
Then("the date field reports its date constraint", async ({ dateField }) => {
  expect(await dateField.field.evaluate((field: M3eDateFieldElement) => field.validity.rangeUnderflow)).toBe(true);
});
Then("unavailable dates are disabled in the date field calendar", async ({ dateField }) => {
  const calendar = dateField.field.locator("m3e-datepicker").getByRole("grid");
  await expect(calendar.getByRole("button", { name: "January 15, 2026", exact: true })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await expect(calendar.getByRole("button", { name: "January 20, 2026", exact: true })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
});

When("the user partially enters a date", async ({ dateField }) => {
  await dateField.input.getByRole("spinbutton", { name: "Month" }).focus();
  await dateField.page.keyboard.press("ArrowUp");
});
Then("the date field's date segments are empty", async ({ dateField }) => {
  await expect(dateField.input.getByRole("spinbutton", { name: "Month" })).not.toHaveAttribute("aria-valuenow");
});

When("the application cancels date field beforeinput", async ({ dateField }) => {
  await dateField.field.evaluate((field) => field.addEventListener("beforeinput", (e) => e.preventDefault()));
});
When("the user increments the date field hour", async ({ dateField }) => {
  await dateField.input.getByRole("spinbutton", { name: "Hour" }).focus();
  await dateField.page.keyboard.press("ArrowUp");
});
Then("the date field contains January {int}, 2026 at {int}:{int}", async ({ dateField }, day, hour, minute) => {
  await expect
    .poll(() =>
      dateField.field.evaluate((field: M3eDateFieldElement) =>
        field.value
          ? [
              field.value.getFullYear(),
              field.value.getMonth(),
              field.value.getDate(),
              field.value.getHours(),
              field.value.getMinutes(),
            ]
          : null,
      ),
    )
    .toEqual([2026, 0, day, hour, minute]);
});
When("the user selects January 20, 2026 in the date field calendar", async ({ dateField }) =>
  dateField.field.locator("m3e-datepicker").getByRole("button", { name: "January 20, 2026", exact: true }).click(),
);
When("the user confirms the date field calendar", async ({ dateField }) =>
  dateField.field.locator("m3e-datepicker").getByRole("button", { name: "OK", exact: true }).click(),
);
When("the user changes the date field timepicker hour to 15", async ({ dateField }) => {
  const picker = dateField.field.locator("m3e-timepicker");
  await picker.getByRole("button", { name: "Toggle input picker" }).click();
  await picker.getByRole("spinbutton", { name: "Hour", exact: true }).fill("15");
});
When("the user confirms the date field timepicker", async ({ dateField }) =>
  dateField.field.locator("m3e-timepicker").getByRole("button", { name: "OK", exact: true }).click(),
);

Given("an empty 24-hour datetime field in a form", ({ dateField }) => {
  dateField.markup = `<form><m3e-date-field label="Appointment" name="date" type="datetime" time-format="24"
    datepicker-start-at="2026-01-15" timepicker-mode="input" required></m3e-date-field></form>`;
});
When("the user types {string} in the {string} date field segment", async ({ dateField }, value, segment) => {
  await dateField.input.getByRole("spinbutton", { name: segment, exact: true }).focus();
  await dateField.page.keyboard.type(value);
});
When("the application observes date field editing events", async ({ dateField }) => {
  await dateField.form.evaluate((form) => {
    const field = form.querySelector("m3e-date-field");
    if (!field) throw new Error("Date field is missing from the form.");
    const events: { type: string; target: boolean; bubbles: boolean; composed: boolean }[] = [];
    field.setAttribute("data-events", JSON.stringify(events));
    for (const type of ["beforeinput", "input", "change", "clear"]) {
      form.addEventListener(type, (e) => {
        events.push({ type: e.type, target: e.target === field, bubbles: e.bubbles, composed: e.composed });
        field.setAttribute("data-events", JSON.stringify(events));
      });
    }
  });
});
Then("the {string} date field segment has value {string}", async ({ dateField }, segment: string, value: string) => {
  await expect(dateField.input.getByRole("spinbutton", { name: segment, exact: true })).toHaveAttribute(
    "aria-valuenow",
    value,
  );
});
Then("the {string} date field segment is empty", async ({ dateField }, segment: string) => {
  await expect(dateField.input.getByRole("spinbutton", { name: segment, exact: true })).not.toHaveAttribute(
    "aria-valuenow",
  );
});
Then("the date field and form have an incomplete datetime", async ({ dateField }) => {
  await expect
    .poll(() =>
      dateField.field.evaluate((field: M3eDateFieldElement) => {
        if (!field.form) throw new Error("Date field form is missing.");
        return [field.value, field.validity.valid, new FormData(field.form).get("date")];
      }),
    )
    .toEqual([null, false, null]);
});
Then("the date field editing events are {string}", async ({ dateField }, expected: string) => {
  const events = (expected ? expected.split(", ") : []).map((type) => ({
    type,
    target: true,
    bubbles: true,
    composed: true,
  }));
  await expect(dateField.field).toHaveAttribute("data-events", JSON.stringify(events));
});
Then("the date field and form contain local datetime {string}", async ({ dateField }, expected: string) => {
  await expect
    .poll(() =>
      dateField.field.evaluate((field: M3eDateFieldElement) => {
        if (!field.form) throw new Error("Date field form is missing.");
        return [field.value?.getTime(), field.validity.valid, new FormData(field.form).get("date")];
      }),
    )
    .toEqual([new Date(expected).getTime(), true, new Date(expected).toISOString()]);
});

When(
  "the user fills date field timepicker {string} with {string}",
  async ({ dateField }, name: string, value: string) =>
    dateField.field.locator("m3e-timepicker").getByRole("spinbutton", { name, exact: true }).fill(value),
);
When("the user cancels the date field timepicker", async ({ dateField }) =>
  dateField.field.locator("m3e-timepicker").getByRole("button", { name: "Cancel", exact: true }).click(),
);

Then("the date field timepicker hour is {string}", async ({ dateField }, value: string) =>
  expect(dateField.field.locator("m3e-timepicker").getByRole("spinbutton", { name: "Hour", exact: true })).toHaveValue(
    value,
  ),
);

Given("an empty required 24-hour time field in a form", ({ dateField }) => {
  dateField.markup = `<form><m3e-date-field label="Time" name="time" type="time" time-format="24" required>
    </m3e-date-field><button type="button">Continue</button></form>`;
});
When("the user enters 14:30 in the time field", async ({ dateField }) => {
  await dateField.input.getByRole("spinbutton", { name: "Hour", exact: true }).focus();
  await dateField.page.keyboard.type("14");
  await dateField.input.getByRole("spinbutton", { name: "Minute", exact: true }).focus();
  await dateField.page.keyboard.type("30");
});
When("the user leaves the date field", async ({ dateField }) => {
  await dateField.page.getByRole("button", { name: "Continue", exact: true }).click();
});
Then("the date field and form contain 14:30", async ({ dateField }) => {
  await expect
    .poll(() =>
      dateField.field.evaluate((field: M3eDateFieldElement) => {
        const value = field.value;
        if (!value || !field.form) return null;
        return [
          value.getHours(),
          value.getMinutes(),
          new FormData(field.form).get("time") === value.toISOString(),
          field.checkValidity(),
          field.form.checkValidity(),
        ];
      }),
    )
    .toEqual([14, 30, true, true, true]);
});
Given("an empty clearable {string} field in a form", ({ dateField }, type: string) => {
  dateField.markup = `<form><m3e-date-field label="Date" name="date" type="${type}" time-format="24"
    required clearable></m3e-date-field></form>`;
});
Then("the date field clear button is visible", async ({ dateField }) => {
  await expect(dateField.field.getByRole("button", { name: "Clear", exact: true })).toBeVisible();
});
When("the user clicks the date field clear button", async ({ dateField }) => {
  await dateField.field.getByRole("button", { name: "Clear", exact: true }).click();
});
Then("the required date field has empty segments and a missing value", async ({ dateField }) => {
  await expect
    .poll(() =>
      dateField.field.evaluate((field: M3eDateFieldElement) => {
        const segments = field.shadowRoot
          ?.querySelector("m3e-date-input")
          ?.shadowRoot?.querySelectorAll('[role="spinbutton"]');
        if (!segments || !field.form) throw new Error("Date field segments or form are missing.");
        return [
          [...segments].every((segment) => !segment.hasAttribute("aria-valuenow")),
          field.value,
          field.validity.valueMissing,
          new FormData(field.form).get("date"),
        ];
      }),
    )
    .toEqual([true, null, true, null]);
});
Then("the date field clear button is hidden", async ({ dateField }) => {
  await expect(dateField.field.getByRole("button", { name: "Clear", exact: true })).toBeHidden();
});

When("the application clears the date field", async ({ dateField }) => {
  await dateField.field.evaluate((field: M3eDateFieldElement) => field.clear());
});
When("the user deletes the current date field segment", async ({ dateField }) => {
  await dateField.page.keyboard.press("Delete");
});

Given("a {string} date field in a form for implicit submission", ({ dateField }, type: string) => {
  dateField.markup = `<form><m3e-date-field label="Date" name="date" type="${type}"
    value="2026-01-15T14:30:00"></m3e-date-field><button type="submit">Submit</button></form>`;
});
Then("Enter submits the date field form once without editing the segment", async ({ dateField }) => {
  await dateField.form.evaluate((form: HTMLFormElement) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      form.dataset.submissions = String(Number(form.dataset.submissions ?? 0) + 1);
      form.dataset.value = String(new FormData(form).get("date"));
    });
  });
  const value = await dateField.field.evaluate((field: M3eDateFieldElement) => field.value?.toISOString());
  const segment = dateField.input.getByRole("spinbutton").first();
  const content = await segment.innerHTML();
  await segment.focus();
  await segment.press("Enter");
  await expect(dateField.form).toHaveAttribute("data-submissions", "1");
  await expect(dateField.form).toHaveAttribute("data-value", value!);
  expect(await segment.innerHTML()).toBe(content);
});
Then("another blocking control prevents date field submission", async ({ dateField }) => {
  await dateField.form.evaluate((form: HTMLFormElement) => {
    form.querySelector("button")!.remove();
    form.append(document.createElement("m3e-text-field"));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      form.dataset.submitted = "yes";
    });
  });
  const segment = dateField.input.getByRole("spinbutton", { name: "Month" });
  await segment.focus();
  await segment.press("Enter");
  await dateField.page.waitForTimeout(100);
  await expect(dateField.form).not.toHaveAttribute("data-submitted");
  await dateField.form.locator("m3e-text-field").evaluate((field) => field.remove());
  await segment.press("Enter");
  await expect(dateField.form).toHaveAttribute("data-submitted", "yes");
});
Then(
  "cancellation and a disabled button prevent date field submission, but read-only does not",
  async ({ dateField }) => {
    await dateField.form.evaluate((form: HTMLFormElement) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        form.dataset.submitted = "yes";
      });
      form.querySelector("m3e-date-field")!.addEventListener("keydown", (e) => e.preventDefault(), { once: true });
    });
    const segment = dateField.input.getByRole("spinbutton", { name: "Month" });
    await segment.focus();
    await segment.press("Enter");
    await dateField.page.waitForTimeout(100);
    await expect(dateField.form).not.toHaveAttribute("data-submitted");
    await dateField.form.locator("button").evaluate((button: HTMLButtonElement) => (button.disabled = true));
    await segment.press("Enter");
    await dateField.page.waitForTimeout(100);
    await expect(dateField.form).not.toHaveAttribute("data-submitted");
    await dateField.form.locator("button").evaluate((button: HTMLButtonElement) => (button.disabled = false));
    await dateField.field.evaluate((field: M3eDateFieldElement) => (field.readonly = true));
    await segment.press("Enter");
    await expect(dateField.form).toHaveAttribute("data-submitted", "yes");
  },
);
Then("Enter confirms the date field {string} without submitting", async ({ dateField }, picker: string) => {
  await dateField.form.evaluate((form: HTMLFormElement) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      form.dataset.submitted = "yes";
    });
  });
  const isCalendar = picker === "calendar";
  await dateField.field.getByRole("button", { name: isCalendar ? "Open calendar" : "Open time picker" }).click();
  const panel = dateField.field.locator(isCalendar ? "m3e-datepicker" : "m3e-timepicker");
  const segment = dateField.input.getByRole("spinbutton", { name: "Month" });
  await segment.focus();
  await segment.press("Enter");
  await dateField.page.waitForTimeout(100);
  await expect(dateField.form).not.toHaveAttribute("data-submitted");
  if (!isCalendar) {
    await panel.getByRole("button", { name: "Toggle input picker" }).click();
    await panel.getByRole("spinbutton", { name: "Hour", exact: true }).fill("03");
  }
  const confirm = panel.getByRole("button", { name: "OK", exact: true });
  await expect(confirm).toBeEnabled();
  await confirm.focus();
  await confirm.press("Enter");
  await expect
    .poll(() => panel.evaluate((element: M3eDatepickerElement | M3eTimepickerElement) => element.isOpen))
    .toBe(false);
  await dateField.page.waitForTimeout(100);
  await expect(dateField.form).not.toHaveAttribute("data-submitted");
});

Given("a required date field with a {string} implicit submitter", ({ implicit }, submitter: string) => {
  implicit.configure("date-field", submitter);
});
When("the date field implicit submission form renders", async ({ implicit }) => implicit.render());
Then("Enter reports the invalid date field and submits when valid", async ({ implicit }) =>
  implicit.expectInvalidThenValid(),
);
Then("Enter submits the invalid date field without validation", async ({ implicit }) =>
  implicit.expectValidationBypassed(),
);
Then("another invalid control prevents date field submission", async ({ implicit }) =>
  implicit.expectOtherInvalidControl(),
);
Then(
  "canceled and modified Enter and disabled or canceled buttons do not submit the date field form",
  async ({ implicit }) => implicit.expectCanceledSubmission(),
);
Then("custom validity prevents date field submission until cleared", async ({ implicit }) =>
  implicit.expectCustomInvalidity(),
);
Then("a partially entered date field prevents submission until complete", async ({ implicit }) => {
  await implicit.editor.focus();
  await implicit.editor.pressSequentially("1");
  await implicit.press();
  await expect(implicit.field).toHaveAttribute("data-invalid", "1");
  await implicit.expectNotSubmitted();
  expect(await implicit.field.evaluate((field: M3eDateFieldElement) => field.validity.typeMismatch)).toBe(true);
  await implicit.setValid();
  await implicit.press();
  await expect(implicit.form).toHaveAttribute("data-submissions", "1");
});

Given("a required date field with an external {string} implicit submitter", ({ implicit }, submitter: string) => {
  implicit.configure("date-field", submitter, true);
});
Then("Enter submits the date field form using the external submitter", async ({ implicit }) =>
  implicit.expectExternalSubmitter(),
);
