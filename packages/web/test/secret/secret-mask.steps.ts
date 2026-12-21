/* eslint no-empty-pattern: ["error", { "allowObjectPatternsAsParameters": true }] */
// Playwright-BDD requires a destructured fixture parameter before step arguments.
import { createBdd } from "playwright-bdd";

import { formatSecret, isSecretMask } from "../../src/secret/SecretMask";
import { expect } from "../fixtures";
import { test } from "./secret.steps";

export { test };
const { Then } = createBdd(test);

Then(
  "formatting {string} with secret mask {string} produces {string}",
  ({}, value: string, mask: string, expected: string) => {
    if (!isSecretMask(mask) || mask === "none") throw new Error("Invalid test mask.");
    expect(formatSecret(value, { mask })).toBe(expected);
  },
);

Then("preserving formatting in a secret mask produces {string}", ({}, expected: string) => {
  expect(formatSecret("123-45-6789", { mask: "show-last", preserveFormatting: true })).toBe(expected);
});
Then("a value consisting only of formatting characters is concealed", () => {
  expect(formatSecret("-!@", { mask: "show-last", preserveFormatting: true })).toBe("●●●");
});

Then("a secret mask can reveal one leading and two trailing characters", () => {
  expect(formatSecret("123456789", { mask: "show-first-last", leading: 1, trailing: 2 })).toBe("1●●●●●●89");
});

Then("fixed-length secret masks hide the original length", () => {
  expect(formatSecret("1", { fixedLength: 8 })).toBe("●●●●●●●●");
  expect(formatSecret("123456789", { fixedLength: 8 })).toBe("●●●●●●●●");
  expect(formatSecret("", { fixedLength: 8 })).toBe("●●●●●●●●");
});

Then("invalid secret formatter options report errors", () => {
  expect(() => formatSecret("123", { leading: -1 })).toThrow(RangeError);
  expect(() => formatSecret("123", { trailing: 1.5 })).toThrow(RangeError);
  expect(() => formatSecret("123", { mask: "show-last", fixedLength: 8 })).toThrow(TypeError);
});
