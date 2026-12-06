import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";

import { expect, test as componentTest } from "../../../fixtures";

declare global {
  interface Window {
    slotContentHost: HTMLElement & {
      observations: Array<string | null>;
      resolveSlot: boolean;
      requestUpdate(): void;
      updateComplete: Promise<unknown>;
    };
    slotContentCount: number;
    attachSlotContentController(): void;
  }
}

export const test = mergeTests(componentTest, bddTest);
const { Given, When, Then } = createBdd(test);

Given("a host with a slot content controller", async ({ page, render }) => {
  await render(
    '<test-slot-content>Before<span id="content">Old</span></test-slot-content>',
    undefined,
    `
      customElements.define("test-slot-content", class extends M3eListElement {
        constructor() {
          super();
          this.observations = [];
          this.resolveSlot = true;
          new SlotContentController(this, {
            slot: () => this.resolveSlot ? this.shadowRoot?.querySelector("slot") : null,
            config: { childList: true, subtree: true, characterData: true },
            callback: (slot) => this.observations.push(
              slot ? slot.assignedNodes({ flatten: true }).map((node) => node.textContent).join("") : null
            ),
          });
        }
      });
      window.slotContentHost = document.querySelector("test-slot-content");
    `,
  );
  await page.evaluate(async () => {
    await window.slotContentHost.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
});
Then("the initial slot content is synchronized", async ({ page }) => {
  await expect.poll(() => page.evaluate(() => window.slotContentHost.observations.slice(-1)[0])).toBe("BeforeOld");
});
When("the directly assigned text changes", async ({ page }) => {
  await page.evaluate(() => (window.slotContentHost.firstChild!.nodeValue = "After"));
});
Then("the updated direct text is synchronized", async ({ page }) => {
  await expect.poll(() => page.evaluate(() => window.slotContentHost.observations.slice(-1)[0])).toBe("AfterOld");
});
When("the text inside an assigned element changes", async ({ page }) => {
  await page.evaluate(() => (window.slotContentHost.querySelector("#content")!.firstChild!.nodeValue = "New"));
});
Then("the updated nested text is synchronized", async ({ page }) => {
  await expect.poll(() => page.evaluate(() => window.slotContentHost.observations.slice(-1)[0])).toBe("AfterNew");
});
When("the assigned content is replaced", async ({ page }) => {
  await page.evaluate(() => window.slotContentHost.replaceChildren("Replacement"));
});
Then("the replacement content is synchronized", async ({ page }) => {
  await expect.poll(() => page.evaluate(() => window.slotContentHost.observations.slice(-1)[0])).toBe("Replacement");
});

When("the host is disconnected and its content changes", async ({ page }) => {
  await page.evaluate(async () => {
    const host = window.slotContentHost;
    host.remove();
    window.slotContentCount = host.observations.length;
    host.firstChild!.nodeValue = "Detached";
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
});
Then("no disconnected content changes are reported", async ({ page }) => {
  expect(await page.evaluate(() => window.slotContentHost.observations.length)).toBe(
    await page.evaluate(() => window.slotContentCount),
  );
});
When("the host reconnects", async ({ page }) => {
  await page.evaluate(() => document.body.append(window.slotContentHost));
});
Then("the disconnected content change is synchronized", async ({ page }) => {
  await expect.poll(() => page.evaluate(() => window.slotContentHost.observations.slice(-1)[0])).toBe("DetachedOld");
});
When("the reconnected content changes", async ({ page }) => {
  await page.evaluate(() => (window.slotContentHost.querySelector("#content")!.firstChild!.nodeValue = "Reconnected"));
});
Then("the reconnected content change is synchronized", async ({ page }) => {
  await expect
    .poll(() => page.evaluate(() => window.slotContentHost.observations.slice(-1)[0]))
    .toBe("DetachedReconnected");
});

When("the slot is no longer available", async ({ page }) => {
  await page.evaluate(async () => {
    window.slotContentHost.resolveSlot = false;
    window.slotContentHost.requestUpdate();
    await window.slotContentHost.updateComplete;
  });
});
Then("the missing slot is synchronized", async ({ page }) => {
  await expect.poll(() => page.evaluate(() => window.slotContentHost.observations.slice(-1)[0])).toBeNull();
});
When("a replacement slot becomes available", async ({ page }) => {
  await page.evaluate(async () => {
    const host = window.slotContentHost;
    host.shadowRoot!.querySelector("slot")!.replaceWith(document.createElement("slot"));
    host.resolveSlot = true;
    host.requestUpdate();
    await host.updateComplete;
  });
});
Then("the replacement slot content is synchronized", async ({ page }) => {
  await expect.poll(() => page.evaluate(() => window.slotContentHost.observations.slice(-1)[0])).toBe("BeforeOld");
});
When("the replacement slot content changes", async ({ page }) => {
  await page.evaluate(() => (window.slotContentHost.querySelector("#content")!.firstChild!.nodeValue = "Replacement"));
});
Then("the replacement slot change is synchronized", async ({ page }) => {
  await expect
    .poll(() => page.evaluate(() => window.slotContentHost.observations.slice(-1)[0]))
    .toBe("BeforeReplacement");
});

Given("a host rendered before its slot content controller is added", async ({ page, render }) => {
  await render(
    '<m3e-list id="late-host">Before<span>Old</span></m3e-list>',
    undefined,
    `
      const host = document.querySelector("#late-host");
      host.observations = [];
      window.slotContentHost = host;
      window.attachSlotContentController = () => new SlotContentController(host, {
        slot: () => host.shadowRoot?.querySelector("slot"),
        config: { childList: true, subtree: true, characterData: true },
        callback: (slot) => host.observations.push(
          slot ? slot.assignedNodes({ flatten: true }).map((node) => node.textContent).join("") : null
        ),
      });
    `,
  );
  await page.evaluate(() => window.slotContentHost.updateComplete);
});
When("the slot content controller is added", async ({ page }) => {
  await page.evaluate(() => window.attachSlotContentController());
});

Given("a host with a default slot content controller", async ({ page, render }) => {
  await render(
    '<m3e-list id="default-host"><span>Old</span></m3e-list>',
    undefined,
    `
      const host = document.querySelector("#default-host");
      host.observations = [];
      window.slotContentHost = host;
      new SlotContentController(host, {
        slot: () => host.shadowRoot?.querySelector("slot"),
        callback: (slot) => host.observations.push(
          slot ? slot.assignedNodes({ flatten: true }).map((node) => node.textContent).join("") : null
        ),
      });
    `,
  );
  await page.evaluate(async () => {
    await window.slotContentHost.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
});
When("a direct child is added to the assigned element", async ({ page }) => {
  await page.evaluate(() => window.slotContentHost.querySelector("span")!.append("Added"));
});
Then("the added child content is synchronized", async ({ page }) => {
  await expect.poll(() => page.evaluate(() => window.slotContentHost.observations.slice(-1)[0])).toBe("OldAdded");
});
