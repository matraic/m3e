import type { M3eAutofillElement } from "@m3e/web/autofill";

import { expect, test } from "../fixtures";

test.use({ channel: "chromium" });

test("a monitor reports real browser autofill", async ({ page, render }) => {
  await page.route("https://m3e.test/", (route) =>
    route.fulfill({ contentType: "text/html", body: "<!doctype html><html><body></body></html>" }),
  );
  await page.goto("https://m3e.test/");
  await render(`<form>
    <label for="name">Name</label>
    <input id="name" name="name" autocomplete="name" required>
    <label for="street">Street</label>
    <input id="street" name="street" autocomplete="street-address">
    <m3e-autofill id="monitor" for="street"></m3e-autofill>
    <button>Submit</button>
  </form>`);

  await page.locator("#monitor").evaluate((monitor) => {
    monitor.addEventListener("autofill", (e) => {
      if (!(e instanceof CustomEvent)) throw new Error("Expected an autofill event.");
      const events = JSON.parse(monitor.getAttribute("data-events") ?? "[]") as boolean[];
      events.push(e.detail.isAutofilled);
      monitor.setAttribute("data-events", JSON.stringify(events));
    });
  });

  await page.locator("#name").focus();
  const session = await page.context().newCDPSession(page);
  await session.send("Autofill.enable");
  await session.send("DOM.enable");
  await session.send("DOM.getDocument", { depth: -1, pierce: true });

  // Chrome discovers form fields asynchronously after they render.
  await expect
    .poll(
      async () => {
        const result = await session.send("Runtime.evaluate", {
          expression: 'document.querySelector("#name")',
        });
        if (!result.result.objectId) throw new Error("Name input was not found.");
        const { nodeId } = await session.send("DOM.requestNode", { objectId: result.result.objectId });
        const { node } = await session.send("DOM.describeNode", { nodeId });
        try {
          await session.send("Autofill.trigger", {
            fieldId: node.backendNodeId,
            address: {
              fields: [
                { name: "NAME_FULL", value: "Example Name" },
                { name: "ADDRESS_HOME_STREET_ADDRESS", value: "Example Street" },
              ],
            },
          });
          return true;
        } catch (error) {
          if (error instanceof Error && error.message.includes("Field not found")) return false;
          throw error;
        }
      },
      { timeout: 5000 },
    )
    .toBe(true);

  await expect(page.locator("#name")).toHaveValue("Example Name");
  await expect
    .poll(() => page.locator("form").evaluate((form: HTMLFormElement) => new FormData(form).get("name")))
    .toBe("Example Name");
  await expect.poll(() => page.locator("#monitor").evaluate((x: M3eAutofillElement) => x.isAutofilled)).toBe(true);
  await expect(page.locator("#street")).toHaveValue("Example Street");
  await page.locator("#street").fill("Updated Street");
  await expect(page.locator("#monitor")).toHaveAttribute("data-events", "[true,false]");
});
