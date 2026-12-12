import { expect, test } from "./fixtures";

test("the configured Lit build is loaded", async ({ page, render, litDevelopment }) => {
  const warnings: string[] = [];
  page.on("console", (e) => {
    if (e.type() === "warning") warnings.push(e.text());
  });

  await render("");

  expect(warnings.some((warning) => warning.includes("https://lit.dev/msg/dev-mode"))).toBe(litDevelopment);
});

test("repeated development renders load an isolated bundle and setup scope", async ({
  page,
  render,
  litDevelopment,
}) => {
  test.skip(!litDevelopment, "Development runs isolate repeated renders.");
  await render("<m3e-button>First</m3e-button>");
  await render(
    "<m3e-button>Second</m3e-button>",
    undefined,
    `const button = document.querySelector("m3e-button");
     if (!(button instanceof M3eButtonElement)) throw new Error("The button is not upgraded.");
     button.variant = "tonal";`,
  );

  await expect(page.getByRole("button", { name: "Second", exact: true })).toHaveAttribute("variant", "tonal");
  await expect(page.getByRole("button", { name: "First", exact: true })).toHaveCount(0);
});
