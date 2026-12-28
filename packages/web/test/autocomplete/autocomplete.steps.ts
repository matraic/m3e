import { mergeTests, type JSHandle } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";
import type { M3eAutocompleteElement } from "@m3e/web/autocomplete";
import type { Translations } from "@m3e/web/core/i18n";

import { expect, test as componentTest } from "../fixtures";
import { setSurroundingDirection } from "../directionality";
import { AutocompleteHarness } from "./autocomplete.harness";

export const test = mergeTests(componentTest, bddTest).extend<{
  autocomplete: AutocompleteHarness;
  queries: { terms?: JSHandle<string[]> };
}>({
  autocomplete: async ({ page, render }, use) => {
    const autocomplete = new AutocompleteHarness(page, render);
    await use(autocomplete);
    await autocomplete.dispose();
  },
  queries: async ({ page }, use) => {
    const queries: { terms?: JSHandle<string[]> } = {};
    await use(queries);
    if (!page.isClosed()) await queries.terms?.dispose();
  },
});
const { Given, When, Then } = createBdd(test);

Given("an empty autocomplete using French translations", async ({ render }) => {
  await render(
    '<div lang="fr-CA"><input id="fruit"><m3e-autocomplete for="fruit"></m3e-autocomplete></div>',
    undefined,
    "globalThis.registerAutocompleteTranslations = registerTranslations;",
  );
});
When("the autocomplete input is focused", async ({ page }) => page.locator("#fruit").focus());
Then(
  "the autocomplete empty message is {string} in language {string}",
  async ({ page }, message: string, lang: string) => {
    const content = page.locator('m3e-option-panel [slot="no-data"] span');
    await expect(content).toHaveText(message);
    await expect(content).toHaveAttribute("lang", lang);
  },
);
When("French autocomplete messages are registered", async ({ page }) =>
  page.evaluate(() => {
    const register = (
      globalThis as typeof globalThis & {
        registerAutocompleteTranslations: (locale: string, messages: Translations) => void;
      }
    ).registerAutocompleteTranslations;
    register("fr", {
      autocomplete: {
        loading: "Chargement",
        noData: "Aucun résultat",
        results: (count) => `${count} résultats`,
      },
    });
  }),
);
When("the autocomplete starts loading", async ({ page }) =>
  page.locator("m3e-autocomplete").evaluate((element: M3eAutocompleteElement) => (element.loading = true)),
);
Then(
  "the autocomplete announcement is {string} in language {string}",
  async ({ page }, message: string, lang: string) => {
    const announcement = page.locator(".m3e-live-announcer");
    await expect(announcement).toHaveText(message);
    await expect(announcement).toHaveAttribute("lang", lang);
  },
);
When("the French autocomplete loading message is replaced", async ({ page }) =>
  page.evaluate(() => {
    const register = (
      globalThis as typeof globalThis & {
        registerAutocompleteTranslations: (locale: string, messages: Translations) => void;
      }
    ).registerAutocompleteTranslations;
    register("fr", {
      autocomplete: {
        loading: "Patientez",
        noData: "Aucun résultat",
        results: (count) => `${count} résultats`,
      },
    });
  }),
);
When("the autocomplete empty message is overridden", async ({ page }) =>
  page
    .locator("m3e-autocomplete")
    .evaluate((element: M3eAutocompleteElement) => (element.noDataLabel = "Personnalisé")),
);
Then("the autocomplete empty message is {string} without an explicit language", async ({ page }, message: string) => {
  const content = page.locator('m3e-option-panel [slot="no-data"] span');
  await expect(content).toHaveText(message);
  await expect(content).not.toHaveAttribute("lang");
});
When("the autocomplete empty message override is removed", async ({ page }) =>
  page.locator("m3e-autocomplete").evaluate((element: M3eAutocompleteElement) => (element.noDataLabel = null)),
);

When("incomplete autocomplete translations are rejected", async ({ page }) => {
  await expect(
    page.evaluate(() => {
      const register = (
        globalThis as typeof globalThis & {
          registerAutocompleteTranslations: (locale: string, messages: unknown) => void;
        }
      ).registerAutocompleteTranslations;
      register("fr", { autocomplete: { loading: "Chargement", noData: "Invalide" } });
    }),
  ).rejects.toThrow("Autocomplete translations must provide loading and empty labels and a results formatter.");
});
When("invalid autocomplete translation values are rejected", async ({ page }) => {
  for (const value of [null, false, 0, ""]) {
    await expect(
      page.evaluate((autocomplete) => {
        const register = (
          globalThis as typeof globalThis & {
            registerAutocompleteTranslations: (locale: string, messages: unknown) => void;
          }
        ).registerAutocompleteTranslations;
        register("fr", { autocomplete });
      }, value),
    ).rejects.toThrow("Autocomplete translations must provide loading and empty labels and a results formatter.");
  }
});
When("invalid date input validation translations are rejected", async ({ page }) => {
  await expect(
    page.evaluate(() => {
      const register = (
        globalThis as typeof globalThis & {
          registerAutocompleteTranslations: (locale: string, messages: unknown) => void;
        }
      ).registerAutocompleteTranslations;
      const messages = { typeMismatch: "Date incorrecte", rangeUnderflow: "Trop tôt", rangeOverflow: "Trop tard" };
      register("fr", {
        autocomplete: { loading: "Remplacé", noData: "Remplacé", results: () => "" },
        dateInputValidation: { date: messages, time: messages, datetime: messages },
      });
    }),
  ).rejects.toThrow("Date input validation translations must provide all messages for each input type.");
});

Given("an autocomplete with fruit suggestions", async ({ autocomplete }) => autocomplete.show());
When("the user focuses the input", async ({ autocomplete }) => autocomplete.input.focus());
Then("the input is exposed as an expanded combobox linked to a listbox", async ({ autocomplete }) => {
  await expect(autocomplete.input).toHaveAttribute("aria-autocomplete", "list");
  await expect(autocomplete.input).toHaveAttribute("aria-expanded", "true");
  const panelId = await autocomplete.input.getAttribute("aria-controls");
  expect(panelId).toBeTruthy();
  await expect(autocomplete.panel).toHaveAttribute("id", panelId!);
  await expect(autocomplete.panel).toHaveRole("listbox");
});
Then("the visible suggestions are {string}", async ({ autocomplete }, labels: string) => {
  const suggestions = labels ? labels.split(", ") : [];
  await expect(autocomplete.suggestions).toHaveCount(suggestions.length);
  for (const label of suggestions) {
    await expect(autocomplete.suggestion(label)).toBeVisible();
  }
});

When(
  "the autocomplete context is {string} and {string}",
  async ({ autocomplete }, language: string, direction: string) => {
    await setSurroundingDirection(autocomplete.component, direction);
    await autocomplete.component.evaluate(
      (element, value) => element.parentElement?.setAttribute("lang", value),
      language,
    );
  },
);
When("the input context is {string} and {string}", async ({ autocomplete }, language: string, direction: string) => {
  await autocomplete.input.evaluate(
    (element, values) => {
      element.setAttribute("lang", values.language);
      element.setAttribute("dir", values.direction);
    },
    { language, direction },
  );
});
Then(
  "the autocomplete panel context is {string} and {string}",
  async ({ autocomplete }, language: string, direction: string) => {
    await expect(autocomplete.panel).toHaveAttribute("lang", language);
    await expect(autocomplete.panel).toHaveCSS("direction", direction);
  },
);
When("the autocomplete language is {string}", async ({ autocomplete }, language: string) =>
  autocomplete.component.evaluate((element, value) => element.setAttribute("lang", value), language),
);
When("the autocomplete language is removed", async ({ autocomplete }) =>
  autocomplete.component.evaluate((element) => element.removeAttribute("lang")),
);
When("the autocomplete surrounding language is removed", async ({ autocomplete }) =>
  autocomplete.component.evaluate((element) => element.parentElement?.removeAttribute("lang")),
);
Then("the autocomplete panel has no language attribute", async ({ autocomplete }) =>
  expect(autocomplete.panel).not.toHaveAttribute("lang", /.*/),
);

Given("an autocomplete with the fruit suggestions open", async ({ autocomplete }) => {
  await autocomplete.show();
  await autocomplete.input.focus();
  await expect(autocomplete.input).toHaveAttribute("aria-expanded", "true");
});
When("the user presses {string}", async ({ page }, key: string) => page.keyboard.press(key));
When(
  "the user selects the first suggestion and types {string} immediately",
  async ({ autocomplete, page }, term: string) => {
    await autocomplete.suggestion("Apples").click();
    await expect(autocomplete.input).toHaveValue("Apples");
    await autocomplete.input.fill(term);
    await page.waitForTimeout(200);
  },
);

Then("{string} is the active suggestion", async ({ autocomplete }, label: string) => {
  await expect(autocomplete.suggestion(label)).toBeVisible();
  await expect.poll(() => autocomplete.activeSuggestion()).toBe(label);
});
Then(/^focus (?:stays on|returns to) the input$/, async ({ autocomplete }) => expect(autocomplete.input).toBeFocused());
When("the user presses {string} and then {string}", async ({ page }, first: string, second: string) => {
  await page.keyboard.press(first);
  await page.keyboard.press(second);
});
Then("the input shows {string}", async ({ autocomplete }, label: string) =>
  expect(autocomplete.input).toHaveValue(label),
);

Then(
  "the {string} option is selected with a component value of {string}",
  async ({ autocomplete }, option: string, value: string) => {
    await expect(autocomplete.originalOption(option)).toHaveAttribute("selected", "");
    await expect(autocomplete.component).toHaveJSProperty("value", value);
  },
);

Given("the user prefers reduced motion", async ({ page }) => page.emulateMedia({ reducedMotion: "reduce" }));

Then("the combobox is collapsed", async ({ autocomplete }) =>
  expect(autocomplete.input).toHaveAttribute("aria-expanded", "false"),
);
Then("the suggestion panel is removed", async ({ autocomplete }) => expect(autocomplete.panel).toHaveCount(0));

Then("the input no longer references an active suggestion", async ({ autocomplete }) => {
  await expect(autocomplete.input).not.toHaveAttribute("aria-activedescendant");
});

Given("an autocomplete that automatically activates its first suggestion", async ({ autocomplete }) =>
  autocomplete.show({ attributes: "auto-activate" }),
);
Then(/^focus (?:moves to|stays on) the next control$/, async ({ autocomplete }) =>
  expect(autocomplete.nextControl).toBeFocused(),
);
When("focus leaves and immediately returns to the input", async ({ autocomplete }) => autocomplete.refocusInput());

Given("an autocomplete with {string} disabled", async ({ autocomplete }, label: string) =>
  autocomplete.show({ disabled: label }),
);

Then("the {string} suggestion is exposed as disabled", async ({ autocomplete }, label: string) =>
  expect(autocomplete.suggestion(label)).toHaveAttribute("aria-disabled", "true"),
);

Given("an autocomplete linked to a read-only input", async ({ autocomplete }) => autocomplete.show({ readOnly: true }));

Then("no suggestion panel is visible", async ({ autocomplete }) => expect(autocomplete.panel).toBeHidden());
When("the application removes the autocomplete", async ({ autocomplete }) => autocomplete.remove());
Then("the remaining input is a textbox with no suggestion references", async ({ autocomplete }) => {
  await expect(autocomplete.detachedInput).toBeVisible();
  await expect(autocomplete.detachedInput).not.toHaveAttribute("aria-controls");
  await expect(autocomplete.detachedInput).not.toHaveAttribute("aria-activedescendant");
});
When("the application moves autocomplete to a new DOM parent", async ({ autocomplete }) =>
  autocomplete.moveToNewParent(),
);

Given("an autocomplete with the panel classes {string}", async ({ autocomplete }, classes: string) =>
  autocomplete.show({ attributes: `panel-class="${classes}"` }),
);
Then("the suggestion panel has both custom classes", async ({ autocomplete }) => {
  await expect(autocomplete.panel).toContainClass("fancy wide");
});

When("the user types {string}", async ({ autocomplete }, term: string) => autocomplete.input.fill(term));

Given("an autocomplete with case-sensitive filtering", async ({ autocomplete }) =>
  autocomplete.show({ attributes: "case-sensitive" }),
);

Then("no suggestions match", async ({ autocomplete }) => expect(autocomplete.suggestions).toHaveCount(0));

Given("an autocomplete with the {string} filter", async ({ autocomplete }, filter: string) =>
  autocomplete.show({ attributes: `filter="${filter}"` }),
);

Given("an autocomplete with a custom case-insensitive prefix filter", async ({ autocomplete }) => {
  await autocomplete.show();
  await autocomplete.setCustomPrefixFilter();
});

Given("an autocomplete with grouped fruit suggestions", async ({ autocomplete }) =>
  autocomplete.show({ grouped: true }),
);
Then("the {string} group contains the {string} suggestion", async ({ autocomplete }, group: string, label: string) =>
  expect(autocomplete.group(group).getByRole("option", { name: label, exact: true })).toBeVisible(),
);
Then("the {string} group is not exposed", async ({ autocomplete }, group: string) =>
  expect(autocomplete.group(group)).toHaveCount(0),
);

When("the user clears the input", async ({ autocomplete }) => autocomplete.input.clear());

Given("an autocomplete without suggestions that records queries", async ({ autocomplete, queries }) => {
  await autocomplete.show({ hasSuggestions: false });
  queries.terms = await autocomplete.recordQueries();
});
Given("an autocomplete without suggestions and with no empty state", async ({ autocomplete }) =>
  autocomplete.show({ hasSuggestions: false, attributes: "hide-no-data" }),
);
Then("a query is emitted with an empty term", async ({ queries }) => {
  await expect.poll(() => queries.terms!.jsonValue()).toEqual([""]);
});

Then("the latest query contains {string}", async ({ queries }, term: string) => {
  await expect.poll(async () => (await queries.terms!.jsonValue()).at(-1)).toBe(term);
});
When("the application clears the old suggestions and starts loading", async ({ autocomplete }) =>
  autocomplete.startLoading(),
);
Then("the suggestion panel displays {string}", async ({ autocomplete }, label: string) =>
  expect(autocomplete.panel.getByText(label, { exact: true })).toBeVisible(),
);
Then("the polite live region contains {string}", async ({ autocomplete }, message: string) =>
  expect(autocomplete.liveRegion).toHaveText(message),
);
When("the application receives {string}", async ({ autocomplete }, labels: string) =>
  autocomplete.receiveSuggestions(labels.split(", ")),
);
When(
  "the application sets autocomplete option {string} value to {string}",
  async ({ autocomplete }, label: string, value: string) => autocomplete.setOptionValue(label, value),
);
Then(
  "the autocomplete popup option {string} has value {string}",
  async ({ autocomplete }, label: string, value: string) =>
    expect.poll(() => autocomplete.popupOptionValue(label)).toBe(value),
);
When("the application focuses the input and removes the suggestions", async ({ autocomplete }) =>
  autocomplete.focusAndRemoveSuggestions(),
);

Then("the suggestion panel does not display {string}", async ({ autocomplete }, label: string) =>
  expect(autocomplete.panel.getByText(label, { exact: true })).toBeHidden(),
);
When("the application receives no suggestions", async ({ autocomplete }) => autocomplete.receiveSuggestions([]));

Given("an autocomplete that hides its empty-state message", async ({ autocomplete }) =>
  autocomplete.show({ attributes: "hide-no-data" }),
);

Then("the autocomplete has received {string}", async ({ autocomplete }, labels: string) =>
  expect.poll(() => autocomplete.receivedSuggestions()).toEqual(labels.split(", ")),
);

When(
  "the application changes autocomplete option {string} text to {string}",
  async ({ autocomplete }, name: string, text: string) =>
    autocomplete.originalOption(name).evaluate((element, value) => {
      if (!(element.firstChild instanceof Text)) throw new Error("Missing autocomplete option text");
      element.firstChild.data = value;
    }, text),
);

Given("an autocomplete with the fruit suggestions open and changes recorded", async ({ autocomplete }) => {
  await autocomplete.show({ orangeValue: "orange-id" });
  await autocomplete.recordChanges();
  await autocomplete.input.focus();
  await expect(autocomplete.input).toHaveAttribute("aria-expanded", "true");
});
When("the user clicks the {string} suggestion", async ({ autocomplete }, label: string) =>
  autocomplete.suggestion(label).click(),
);
Then("the autocomplete emits {int} change event(s)", async ({ autocomplete }, count: number) =>
  expect.poll(() => autocomplete.changeCount()).toBe(count),
);

Given("an autocomplete with {string} disabled and changes recorded", async ({ autocomplete }, label: string) => {
  await autocomplete.show({ disabled: label });
  await autocomplete.recordChanges();
});
When("the user attempts to click the disabled {string} suggestion", async ({ autocomplete }, label: string) =>
  autocomplete.clickDisabledSuggestion(label),
);

Then("the input is empty", async ({ autocomplete }) => expect(autocomplete.input).toHaveValue(""));
Then("no option is selected", async ({ autocomplete }) => {
  await expect(autocomplete.component).toHaveJSProperty("value", null);
  await expect(autocomplete.component.locator("m3e-option[selected]")).toHaveCount(0);
});
Then("the combobox is expanded", async ({ autocomplete }) =>
  expect(autocomplete.input).toHaveAttribute("aria-expanded", "true"),
);

Then("the {string} suggestion is enabled", async ({ autocomplete }, label: string) =>
  expect(autocomplete.suggestion(label)).toBeEnabled(),
);
When("the application disables the {string} option", async ({ autocomplete }, label: string) =>
  autocomplete.disableOption(label),
);
When(/^the application calls clear\(\)$/, async ({ autocomplete }) => autocomplete.clear());
When("the user leaves the input", async ({ autocomplete }) => autocomplete.leaveInput());

When(/^the application calls clear\(true\)$/, async ({ autocomplete }) => autocomplete.clear(true));

Given("an autocomplete with custom loading and empty-state content", async ({ autocomplete }) =>
  autocomplete.show({ customStateContent: true }),
);

Given("an autocomplete with the default empty-state label", async ({ autocomplete }) => autocomplete.show());

Given("an autocomplete with an empty-state label of {string}", async ({ autocomplete }, label: string) =>
  autocomplete.show({ attributes: `no-data-label="${label}"` }),
);

When(
  "the application changes the autocomplete empty-state label to {string}",
  async ({ autocomplete }, label: string) =>
    autocomplete.component.evaluate((element, value) => {
      (element as M3eAutocompleteElement).noDataLabel = value;
    }, label),
);

Given("an autocomplete that is loading with the default loading label", async ({ autocomplete }) =>
  autocomplete.show({ attributes: "loading" }),
);

Given("an autocomplete that is loading with a loading label of {string}", async ({ autocomplete }, label: string) =>
  autocomplete.show({ attributes: `loading loading-label="${label}"` }),
);

Given("an autocomplete that is loading with its loading message hidden", async ({ autocomplete }) =>
  autocomplete.show({ attributes: "loading hide-loading" }),
);
When("the application hides the menu and starts loading", async ({ autocomplete }) =>
  autocomplete.hideMenuWhileLoading(),
);

Given("an autocomplete that requires an option to be selected", async ({ autocomplete }) =>
  autocomplete.show({ attributes: "required" }),
);

Given("a required autocomplete with {string} already selected", async ({ autocomplete }, selected: string) => {
  await autocomplete.show({ attributes: "required" });
  await autocomplete.input.fill(selected);
  await expect(autocomplete.suggestion(selected)).toBeVisible();
  await autocomplete.input.press("ArrowDown");
  await autocomplete.input.press("Enter");
  await expect(autocomplete.input).toHaveValue(selected);
  await expect(autocomplete.originalOption(selected)).toHaveAttribute("selected", "");
  await expect(autocomplete.input).toHaveAttribute("aria-expanded", "false");
});

Given("an autocomplete with forwarded feedback", async ({ render }) => {
  await render(
    `<test-forwarded-feedback>
      <m3e-option>Apples</m3e-option>
      <span slot="no-data">Try another fruit</span>
      <span slot="loading">Searching for fruit</span>
    </test-forwarded-feedback>`,
    undefined,
    `
      customElements.define("test-forwarded-feedback", class extends HTMLElement {
        connectedCallback() {
          this.attachShadow({ mode: "open" }).innerHTML = \`
            <label for="fruit">Fruit</label>
            <input id="fruit">
            <m3e-autocomplete for="fruit">
              <slot name="no-data" slot="no-data"></slot>
              <slot name="loading" slot="loading"></slot>
              <slot></slot>
            </m3e-autocomplete>\`;
        }
      });
    `,
  );
});
When("the application updates forwarded feedback and starts loading", async ({ page, autocomplete }) => {
  await page
    .locator('test-forwarded-feedback > [slot="no-data"]')
    .evaluate((node) => (node.textContent = "No matching fruit"));

  await autocomplete.component.evaluate((element: M3eAutocompleteElement) => (element.loading = true));
});
When("the application finishes loading", async ({ autocomplete }) =>
  autocomplete.component.evaluate((element: M3eAutocompleteElement) => (element.loading = false)),
);
When("the application removes the forwarded empty-state content", async ({ page }) =>
  page.locator('test-forwarded-feedback > [slot="no-data"]').evaluate((node) => node.remove()),
);

Given("an autocomplete with forwarded fruit suggestions", async ({ render }) => {
  await render(
    "<test-forwarded-autocomplete><m3e-option>Apples</m3e-option></test-forwarded-autocomplete>",
    undefined,
    `
      customElements.define("test-forwarded-autocomplete", class extends HTMLElement {
        connectedCallback() {
          this.attachShadow({ mode: "open" }).innerHTML = \`
            <label for="fruit">Fruit</label>
            <input id="fruit">
            <m3e-autocomplete for="fruit"><slot></slot></m3e-autocomplete>\`;
        }
      });
    `,
  );
});
When("the application adds a forwarded {string} suggestion", async ({ page }, label: string) => {
  await page.locator("test-forwarded-autocomplete").evaluate((host, label) => {
    const option = document.createElement("m3e-option");
    option.textContent = label;
    host.append(option);
  }, label);
});
When(
  "the application renames the forwarded {string} suggestion to {string}",
  async ({ page }, label: string, replacement: string) => {
    await page
      .locator("test-forwarded-autocomplete > m3e-option")
      .filter({ hasText: label })
      .evaluate((option, text) => (option.textContent = text), replacement);
  },
);
When("the application removes the forwarded {string} suggestion", async ({ page }, label: string) => {
  await page
    .locator("test-forwarded-autocomplete > m3e-option")
    .filter({ hasText: label })
    .evaluate((option) => option.remove());
});

Given("an autocomplete with forwarded grouped suggestions", async ({ render }) => {
  await render(
    `<test-forwarded-grouped-autocomplete>
      <m3e-optgroup><span slot="label">Orchard</span>
        <m3e-option value="apple">Apples</m3e-option><m3e-option value="pear">Pears</m3e-option>
      </m3e-optgroup>
    </test-forwarded-grouped-autocomplete>`,
    undefined,
    `
      customElements.define("test-forwarded-grouped-autocomplete", class extends HTMLElement {
        connectedCallback() {
          this.attachShadow({ mode: "open" }).innerHTML = \`
            <label for="fruit">Fruit</label>
            <input id="fruit">
            <m3e-autocomplete for="fruit"><slot></slot></m3e-autocomplete>\`;
        }
      });
    `,
  );
});
Then(
  "only the forwarded {string} option is selected with value {string}",
  async ({ page, autocomplete }, label: string, value: string) => {
    await expect(autocomplete.component).toHaveJSProperty("value", value);
    await expect(page.locator("test-forwarded-grouped-autocomplete m3e-option[selected]")).toHaveText([label]);
  },
);

When("the input becomes {string}", async ({ autocomplete }, state: string) => {
  await autocomplete.input.evaluate((input: HTMLInputElement, state) => {
    if (state === "readonly") input.readOnly = true;
    else if (state === "disabled") input.disabled = true;
    else throw new Error(`Unknown input state: ${state}`);
  }, state);
});
When("the input becomes editable again", async ({ autocomplete }) => {
  await autocomplete.input.evaluate((input: HTMLInputElement) => {
    input.disabled = false;
    input.readOnly = false;
  });
});
When("the application focuses the input and immediately clears the autocomplete", async ({ autocomplete }) => {
  await autocomplete.component.evaluate((element: M3eAutocompleteElement) => {
    const input = document.querySelector<HTMLInputElement>("#fruit");
    if (!input) throw new Error("Autocomplete input not found.");
    input.focus();
    element.clear();
  });
});
When("the application immediately opens suggestions for {string}", async ({ autocomplete }, term: string) => {
  await autocomplete.input.evaluate((input: HTMLInputElement, term) => {
    input.blur();
    input.value = term;
    input.focus();
  }, term);
});
Then("the input does not reference a hidden suggestion", async ({ autocomplete }) => {
  expect(await autocomplete.activeSuggestion()).toBeNull();
});
