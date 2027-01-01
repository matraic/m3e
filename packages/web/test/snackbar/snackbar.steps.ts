import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";

import { expect, test as componentTest } from "../fixtures";
import { SnackbarHarness } from "./snackbar.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ snackbar: SnackbarHarness }>({
  snackbar: async ({ page, render }, use) => use(new SnackbarHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("a French dismissible snackbar", ({ snackbar }) => {
  snackbar.html = '<m3e-snackbar lang="fr-CA" open dismissible duration="0">Message</m3e-snackbar>';
});
When("the localized snackbar renders", async ({ snackbar }) =>
  snackbar.render("globalThis.registerSnackbarTranslations = registerTranslations;"),
);
Then("the snackbar close button {string} uses language {string}", async ({ snackbar }, name: string, lang: string) =>
  expect(snackbar.snackbar.getByRole("button", { name, exact: true })).toHaveAttribute("lang", lang),
);
When("French snackbar translations are registered", async ({ page }) =>
  page.evaluate(() => {
    const register = (globalThis as typeof globalThis & {
      registerSnackbarTranslations: (locale: string, messages: { snackbar: { close: string } }) => void;
    }).registerSnackbarTranslations;
    register("fr", { snackbar: { close: "Fermer" } });
  }),
);
When("the snackbar close label is overridden", async ({ snackbar }) =>
  snackbar.snackbar.evaluate((element) => element.setAttribute("close-label", "Dismiss")),
);
Then("the snackbar close button {string} has no explicit language", async ({ snackbar }, name: string) =>
  expect(snackbar.snackbar.getByRole("button", { name, exact: true })).not.toHaveAttribute("lang"),
);
When("the snackbar close label override is removed", async ({ snackbar }) =>
  snackbar.snackbar.evaluate((element) => element.removeAttribute("close-label")),
);

Given("a closed snackbar", ({ snackbar }) => {
  snackbar.html = "<m3e-snackbar>File deleted</m3e-snackbar>";
});
When("the snackbar renders", async ({ snackbar }) => snackbar.render());
Then("the snackbar is hidden", async ({ snackbar }) => expect(snackbar.snackbar).toBeHidden());

Given("an open snackbar with no timeout", ({ snackbar }) => {
  snackbar.html = '<m3e-snackbar open duration="0">File deleted</m3e-snackbar>';
});
Then("the snackbar is visible and announced politely", async ({ snackbar }) => {
  await expect(snackbar.snackbar).toBeVisible();
  await expect(snackbar.snackbar).toHaveAttribute("aria-live", "polite");
  await expect(snackbar.snackbar).toHaveAttribute("popover", "manual");
  await expect(snackbar.page.getByText("File deleted")).toBeVisible();
});
When("the application removes the snackbar open attribute", async ({ snackbar }) =>
  snackbar.snackbar.evaluate((element) => element.removeAttribute("open")),
);

Given("an open snackbar with a {int} millisecond duration", ({ snackbar }, duration: number) => {
  snackbar.html = `<m3e-snackbar open duration="${duration}">File deleted</m3e-snackbar>`;
});
Then("the snackbar is hidden and no longer open", async ({ snackbar }) => {
  await expect(snackbar.snackbar).toBeHidden();
  await expect(snackbar.snackbar).not.toHaveAttribute("open");
});
When("{int} milliseconds pass", async ({ page }, milliseconds: number) => page.waitForTimeout(milliseconds));
Then("the snackbar is visible", async ({ snackbar }) => expect(snackbar.snackbar).toBeVisible());

Given("a closed snackbar with no timeout", ({ snackbar }) => {
  snackbar.html = '<m3e-snackbar duration="0">File deleted</m3e-snackbar>';
});
When("the snackbar renders and records toggle events", async ({ snackbar }) => {
  await snackbar.render();
  await snackbar.recordToggleEvents();
});
When("the application opens and closes the snackbar", async ({ snackbar }) => {
  await snackbar.setOpen();
  await snackbar.setOpen("m3e-snackbar", false);
});
Then("the snackbar toggle events are {string} and {string}", async ({ snackbar }, opened: string, closed: string) =>
  expect(await snackbar.toggleEvents()).toEqual([opened, closed]),
);

Given("two snackbars with no timeout", ({ snackbar }) => {
  snackbar.html = `
    <m3e-snackbar id="first" duration="0">First</m3e-snackbar>
    <m3e-snackbar id="second" duration="0">Second</m3e-snackbar>`;
});
When("the first snackbar renders open", async ({ snackbar }) => {
  await snackbar.render();
  await snackbar.setOpen("#first");
});
When("the application opens the second snackbar", async ({ snackbar }) => snackbar.setOpen("#second"));
Then("the second snackbar is visible", async ({ page }) => expect(page.locator("#second")).toBeVisible());
Then("the first snackbar is hidden", async ({ page }) => expect(page.locator("#first")).toBeHidden());

Given("plain and actionable snackbars", ({ snackbar }) => {
  snackbar.html = `
    <m3e-snackbar id="plain" open duration="0">Plain</m3e-snackbar>
    <m3e-snackbar id="actionable" open duration="0" action="Undo">Actionable</m3e-snackbar>`;
});
When("the snackbars render", async ({ snackbar }) => snackbar.render());
Then("only the actionable snackbar has an action button", async ({ page }) => {
  await expect(page.locator("#plain").getByRole("button")).toHaveCount(0);
  await expect(page.locator("#actionable").getByRole("button", { name: "Undo" })).toBeVisible();
});

Given("an actionable open snackbar with no timeout", ({ snackbar }) => {
  snackbar.html = '<m3e-snackbar open duration="0" action="Undo">File deleted</m3e-snackbar>';
});
When("the user clicks the action button", async ({ page }) => page.getByRole("button", { name: "Undo" }).click());
Then("the snackbar is hidden and the action was taken", async ({ snackbar }) => {
  await expect(snackbar.snackbar).toBeHidden();
  expect(await snackbar.actionTaken()).toBe(true);
});

Given("plain and dismissible snackbars", ({ snackbar }) => {
  snackbar.html = `
    <m3e-snackbar id="plain" open duration="0">Plain</m3e-snackbar>
    <m3e-snackbar id="dismissible" open duration="0" dismissible>Dismissible</m3e-snackbar>`;
});
Then("only the dismissible snackbar has a close button", async ({ page }) => {
  await expect(page.locator("#plain").getByRole("button")).toHaveCount(0);
  await expect(page.locator("#dismissible").getByRole("button", { name: "Close" })).toBeVisible();
});

Given("an actionable dismissible snackbar with no timeout", ({ snackbar }) => {
  snackbar.html = '<m3e-snackbar open duration="0" dismissible action="Undo">File deleted</m3e-snackbar>';
});
When("the user clicks the close button", async ({ page }) =>
  page.getByRole("button", { name: /close|dismiss/i }).click(),
);
Then("the snackbar is hidden and the action was not taken", async ({ snackbar }) => {
  await expect(snackbar.snackbar).toBeHidden();
  expect(await snackbar.actionTaken()).toBe(false);
});

Given("a dismissible snackbar with close label {string}", ({ snackbar }, closeLabel: string) => {
  snackbar.html = `<m3e-snackbar open duration="0" dismissible close-label="${closeLabel}">File deleted</m3e-snackbar>`;
});
Then("the close button is named {string}", async ({ page }, label: string) =>
  expect(page.getByRole("button", { name: label })).toBeVisible(),
);

Given("a dismissible snackbar with no timeout", ({ snackbar }) => {
  snackbar.html = '<m3e-snackbar open duration="0" dismissible>File deleted</m3e-snackbar>';
});

Given("a 320 pixel viewport and an actionable dismissible snackbar with no timeout", async ({ page, snackbar }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  snackbar.html = '<m3e-snackbar open duration="0" dismissible action="Undo">File deleted</m3e-snackbar>';
  snackbar.reducedMotion = "reduce";
});
Then("the snackbar fits the viewport and its content is not clipped", async ({ snackbar }) => {
  await expect.poll(() => snackbar.layout()).toMatchObject({
    fitsViewport: true,
    anchored: true,
    messageFits: true,
    controlsFit: true,
    actionLabelFits: true,
  });
});
Then("the snackbar action is beside the message", async ({ snackbar }) =>
  expect.poll(async () => (await snackbar.layout()).actionBelow).toBe(false),
);

Given("a 320 pixel viewport and a snackbar with a longer message", async ({ page, snackbar }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  snackbar.html = `<m3e-snackbar open duration="0" dismissible action="Undo">
    The file was deleted successfully. You can undo this action.
  </m3e-snackbar>`;
  snackbar.reducedMotion = "reduce";
});
Then("the snackbar action is below the message", async ({ snackbar }) =>
  expect.poll(async () => (await snackbar.layout()).actionBelow).toBe(true),
);
Then("the stacked snackbar uses Material spacing and typography", async ({ snackbar }) =>
  expect.poll(() => snackbar.stackedLayout()).toEqual({
    height: 112,
    messageTop: 14,
    messageHeight: 40,
    actionBottom: 4,
    fontSize: "14px",
    fontWeight: "400",
    lineHeight: "20px",
    letterSpacing: "0.25px",
  }),
);

Given("a 320 pixel viewport and a snackbar with enlarged text and a long action", async ({ page, snackbar }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  snackbar.html = `<style>html { font-size: 32px; }</style>
    <m3e-snackbar open duration="0" dismissible action="View all notifications">File deleted</m3e-snackbar>`;
  snackbar.reducedMotion = "reduce";
});
When("the user clicks the snackbar button {string}", async ({ snackbar }, name: string) =>
  snackbar.snackbar.getByRole("button", { name, exact: true }).click(),
);

When("the snackbar action changes to {string}", async ({ snackbar }, action: string) =>
  snackbar.snackbar.evaluate((element, action) => element.setAttribute("action", action), action),
);
When("the viewport is widened to {int} pixels", async ({ page }, width: number) =>
  page.setViewportSize({ width, height: 640 }),
);

Given(
  "a {int} pixel {string} viewport and a {string} snackbar",
  async ({ page, snackbar }, width: number, direction: string, placement: string) => {
    await page.setViewportSize({ width, height: 640 });
    snackbar.direction = direction === "rtl" ? "rtl" : "ltr";
    snackbar.html = `<m3e-snackbar open duration="0" placement="${placement}">File deleted</m3e-snackbar>`;
    snackbar.reducedMotion = "reduce";
  },
);
Then("the snackbar horizontal bounds are {int} to {int} pixels", async ({ snackbar }, left: number, right: number) =>
  expect.poll(() => snackbar.horizontalBounds()).toEqual({ left, right }),
);

Given(
  "a {int} pixel {string} viewport and a {string} snackbar with a {int} pixel horizontal inset",
  async ({ page, snackbar }, width: number, direction: string, placement: string, inset: number) => {
    await page.setViewportSize({ width, height: 640 });
    snackbar.direction = direction === "rtl" ? "rtl" : "ltr";
    snackbar.html = `<m3e-snackbar open duration="0" placement="${placement}"
      style="--m3e-snackbar-inset: ${inset}px">File deleted</m3e-snackbar>`;
    snackbar.reducedMotion = "reduce";
  },
);

Given(
  "a fill snackbar with a {int} pixel spacing token in a {int} pixel viewport",
  async ({ page, snackbar }, inset: number, width: number) => {
    await page.setViewportSize({ width, height: 640 });
    snackbar.html = `<m3e-snackbar open duration="0" placement="fill"
    style="--md-sys-measurement-space300: ${inset}px">File deleted</m3e-snackbar>`;
    snackbar.reducedMotion = "reduce";
  },
);

Then("the snackbar uses the default placement without an attribute", async ({ snackbar }) => {
  await expect(snackbar.snackbar).toHaveJSProperty("placement", "center");
  await expect(snackbar.snackbar).not.toHaveAttribute("placement");
});
When("the snackbar placement attribute is removed", async ({ snackbar }) =>
  snackbar.snackbar.evaluate((element) => element.removeAttribute("placement")),
);

When("the snackbar placement changes to {string}", async ({ snackbar }, placement: string) =>
  snackbar.snackbar.evaluate((element, placement) => element.setAttribute("placement", placement), placement),
);
Then("the snackbar placement resets to {string}", async ({ snackbar }, placement: string) =>
  expect(snackbar.snackbar).toHaveAttribute("placement", placement),
);

Given(
  "a {int} pixel {string} viewport and a {string} snackbar with a custom maximum width",
  async ({ page, snackbar }, width: number, direction: string, placement: string) => {
    await page.setViewportSize({ width, height: 640 });
    snackbar.direction = direction === "rtl" ? "rtl" : "ltr";
    snackbar.html = `<m3e-snackbar open duration="0" placement="${placement}"
      style="--m3e-snackbar-min-width: 200px; --m3e-snackbar-max-width: 350px">File deleted</m3e-snackbar>`;
    snackbar.reducedMotion = "reduce";
  },
);

Given("a full-width snackbar with a custom maximum width in a 1000 pixel viewport", async ({ page, snackbar }) => {
  await page.setViewportSize({ width: 1000, height: 640 });
  snackbar.html = `<m3e-snackbar open duration="0" placement="fill"
    style="--m3e-snackbar-max-width: 500px">File deleted</m3e-snackbar>`;
  snackbar.reducedMotion = "reduce";
});

Given("a full-width snackbar with enlarged text in a 1000 pixel viewport", async ({ page, snackbar }) => {
  await page.setViewportSize({ width: 1000, height: 640 });
  snackbar.html = `<style>html { font-size: 32px; }</style>
    <m3e-snackbar open duration="0" dismissible placement="fill"
      action="View all notifications">File deleted</m3e-snackbar>`;
  snackbar.reducedMotion = "reduce";
});

Given("an empty snackbar page", ({ snackbar }) => {
  snackbar.html = "<div></div>";
});
When("the snackbar page renders", async ({ snackbar }) => snackbar.render());
Then("the global snackbar service is available", async ({ page }) =>
  expect(
    await page.evaluate(() => typeof (window as typeof window & { M3eSnackbar: { open: unknown } }).M3eSnackbar.open),
  ).toBe("function"),
);
When(
  "the service opens a snackbar saying {string} with a {int} millisecond duration",
  async ({ snackbar }, message: string, duration: number) => snackbar.openViaService(message, { duration }),
);
Then("the service snackbar says {string}", async ({ page }, message: string) =>
  expect(page.getByText(message)).toBeVisible(),
);
Then("the service snackbar is removed after it closes", async ({ snackbar }) =>
  expect(snackbar.snackbar).toHaveCount(0),
);

When("the service opens a snackbar saying {string} with no timeout", async ({ snackbar }, message: string) =>
  snackbar.openViaService(message, { duration: 0 }),
);

Given("an empty snackbar page in a {int} pixel viewport", async ({ page, snackbar }, width: number) => {
  await page.setViewportSize({ width, height: 640 });
  snackbar.html = "<div></div>";
  snackbar.reducedMotion = "reduce";
});
When("the service opens a start-aligned snackbar", async ({ snackbar }) =>
  snackbar.openViaService("File deleted", { duration: 0, placement: "start" }),
);
Then("the snackbar has placement {string}", async ({ snackbar }, placement: string) =>
  expect(snackbar.snackbar).toHaveAttribute("placement", placement),
);

When("the service opens a full-width snackbar with an action", async ({ snackbar }) =>
  snackbar.openViaService("File deleted", "Undo", { duration: 0, placement: "fill" }),
);
Then("the action is {int} pixels from the trailing edge", async ({ snackbar }, inset: number) =>
  expect.poll(() => snackbar.actionEndInset()).toBe(inset),
);

When("the service opens a snackbar with an action callback", async ({ snackbar }) =>
  snackbar.openViaServiceWithCallback(),
);
Then("the service snackbar is removed", async ({ snackbar }) => expect(snackbar.snackbar).toHaveCount(0));
Then("the service action callback ran once", async ({ snackbar }) => expect(await snackbar.callbackCount()).toBe(1));

When("the service opens a dismissible snackbar with an action callback", async ({ snackbar }) =>
  snackbar.openViaServiceWithCallback(true),
);
Then("the service action callback did not run", async ({ snackbar }) => expect(await snackbar.callbackCount()).toBe(0));

When("the service opens a dismissible snackbar without an action", async ({ snackbar }) =>
  snackbar.openViaService("File deleted", true, { duration: 0 }),
);

When("the service opens an actionable dismissible snackbar", async ({ snackbar }) =>
  snackbar.openViaService("File deleted", "Undo", true, { duration: 0 }),
);
Then("the action and close buttons are visible", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Undo" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Close" })).toBeVisible();
});

When("the service opens a dismissible snackbar with close label {string}", async ({ snackbar }, closeLabel: string) =>
  snackbar.openViaService("File deleted", true, { duration: 0, closeLabel }),
);

When("the service dismisses the current snackbar", async ({ snackbar }) => snackbar.dismissViaService());
Then("no service snackbar exists", async ({ snackbar }) => expect(snackbar.snackbar).toHaveCount(0));

Given("an empty snackbar page with reduced motion", ({ snackbar }) => {
  snackbar.html = "<div></div>";
  snackbar.reducedMotion = "reduce";
});
