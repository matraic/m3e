import type { Locator } from "@playwright/test";

/** Changes the direction of a local ancestor without changing the document direction. */
export async function setSurroundingDirection(element: Locator, direction: string): Promise<void> {
  if (direction !== "ltr" && direction !== "rtl") throw new Error(`Unknown direction: ${direction}`);

  await element.evaluate((host, value) => {
    let parent = host.parentElement;
    if (!parent?.hasAttribute("data-direction-scope")) {
      parent = document.createElement("div");
      parent.setAttribute("data-direction-scope", "");
      parent.style.display = "contents";
      host.before(parent);
      parent.append(host);
    }
    parent.dir = value;
  }, direction);
}
