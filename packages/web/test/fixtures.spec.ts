import { expect, litWarningCode, test } from "./fixtures";

test("the configured Lit build is loaded", async ({ page, render, litDevelopment }) => {
  const warnings: string[] = [];
  page.on("console", (e) => {
    if (e.type() === "warning") warnings.push(e.text());
  });

  await render("");

  expect(warnings.some((warning) => litWarningCode(warning) === "dev-mode")).toBe(litDevelopment);
});

test("Lit warning codes are identified without accepting partial matches", () => {
  expect(litWarningCode("Warning. See https://lit.dev/msg/change-in-update for more information.")).toBe(
    "change-in-update",
  );
  expect(litWarningCode("Warning. See https://lit.dev/msg/ for more information.")).toBe("");
  expect(litWarningCode("Warning. See https://lit.dev/msg/dev-mode-extra for more information.")).toBe("dev-mode-extra");
  expect(litWarningCode("Warning. See https://lit.dev/msg/dev-mode.evil for more information.")).toBeUndefined();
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
