import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";

import type { MutationController } from "@m3e/web/core";

import { expect, test as componentTest } from "../../../fixtures";

declare global {
  interface Window {
    mutationFixture: {
      controller: MutationController;
      calls: string[][];
      removed?: HTMLElement;
    };
  }
}

export const test = mergeTests(componentTest, bddTest);
const { Given, When, Then } = createBdd(test);

Given("a mutation controller with slotted content", async ({ page, render }) => {
  await render(
    '<m3e-list id="host"><div id="slot-host"><span id="a" slot="a">A</span><span id="b" slot="b">B</span>Text</div><div id="element">Element</div></m3e-list>',
    undefined,
    `
      const host = document.querySelector("#host");
      const slotHost = document.querySelector("#slot-host");
      slotHost.attachShadow({ mode: "open" }).innerHTML = '<slot name="a"></slot><slot name="b"></slot><slot></slot>';
      const calls = [];
      const controller = new MutationController(host, {
        target: null,
        skipInitial: true,
        config: { childList: true, subtree: true, characterData: true },
        callback: (records) => calls.push(records.map((record) =>
          record.target.nodeType === Node.TEXT_NODE ? record.target.parentElement.id : record.target.id)),
      });
      window.mutationFixture = { controller, calls };
    `,
  );
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 0)));
});
When("the controller observes the default slot and its text changes", async ({ page }) => {
  await page.evaluate(() => {
    const host = document.querySelector("#slot-host")!;
    window.mutationFixture.controller.observe(host.shadowRoot!.querySelector("slot:not([name])")!);
    host.lastChild!.nodeValue = "Updated";
  });
});
Then("the direct text mutation is reported", async ({ page }) => {
  await expect.poll(() => page.evaluate(() => window.mutationFixture.calls.flat())).toContain("slot-host");
});

When("the controller observes both named slots and an element", async ({ page }) => {
  await page.evaluate(() => {
    const slots = document.querySelector("#slot-host")!.shadowRoot!;
    const controller = window.mutationFixture.controller;
    controller.observe(slots.querySelector('slot[name="a"]')!);
    controller.observe(slots.querySelector('slot[name="b"]')!);
    controller.observe(document.querySelector<HTMLElement>("#element")!);
  });
});
When("the named contents and element change", async ({ page }) => {
  await page.evaluate(() => {
    for (const id of ["a", "b", "element"]) {
      document.getElementById(id)!.firstChild!.nodeValue = "Updated";
    }
  });
});
Then("mutations from all three targets are reported", async ({ page }) => {
  await expect
    .poll(() => page.evaluate(() => window.mutationFixture.calls.flat().sort()))
    .toEqual(["a", "b", "element"]);
});
When("the first slot's assigned element is replaced", async ({ page }) => {
  await page.evaluate(() => {
    const fixture = window.mutationFixture;
    fixture.calls.length = 0;
    fixture.removed = document.querySelector<HTMLElement>("#a")!;
    const replacement = document.createElement("span");
    replacement.id = "replacement";
    replacement.slot = "a";
    replacement.textContent = "Replacement";
    fixture.removed.replaceWith(replacement);
  });
});
Then("the slot assignment change is reported", async ({ page }) => {
  await expect.poll(() => page.evaluate(() => window.mutationFixture.calls)).toEqual([[]]);
});
When("the replacement, the second slot, and the removed element change", async ({ page }) => {
  await page.evaluate(() => {
    window.mutationFixture.calls.length = 0;
    document.getElementById("replacement")!.firstChild!.nodeValue = "Updated";
    document.getElementById("b")!.firstChild!.nodeValue = "Updated again";
    window.mutationFixture.removed!.firstChild!.nodeValue = "Removed";
  });
});
Then("only the replacement and second slot mutations are reported", async ({ page }) => {
  await expect
    .poll(() => page.evaluate(() => window.mutationFixture.calls.flat().sort()))
    .toEqual(["b", "replacement"]);
});
When("the first slot is unobserved and the remaining targets change", async ({ page }) => {
  await page.evaluate(() => {
    const fixture = window.mutationFixture;
    fixture.calls.length = 0;
    fixture.controller.unobserve(document.querySelector("#slot-host")!.shadowRoot!.querySelector('slot[name="a"]')!);
    for (const id of ["replacement", "b", "element"]) {
      document.getElementById(id)!.firstChild!.nodeValue = "Changed";
    }
  });
});
Then("mutations from the remaining targets are reported", async ({ page }) => {
  await expect.poll(() => page.evaluate(() => window.mutationFixture.calls.flat().sort())).toEqual(["b", "element"]);
});

When("a mutation is pending while another slot is observed", async ({ page }) => {
  await page.evaluate(() => {
    const slots = document.querySelector("#slot-host")!.shadowRoot!;
    const controller = window.mutationFixture.controller;
    controller.observe(slots.querySelector('slot[name="a"]')!);
    document.getElementById("a")!.firstChild!.nodeValue = "Pending";
    controller.observe(slots.querySelector('slot[name="b"]')!);
  });
});
Then("the pending mutation is reported", async ({ page }) => {
  await expect.poll(() => page.evaluate(() => window.mutationFixture.calls.flat())).toEqual(["a"]);
});
