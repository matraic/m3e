import { mergeTests } from "@playwright/test";
import { createBdd, test as bddTest } from "playwright-bdd";

import type { M3eSelectElement } from "@m3e/web/select";
import type { M3eSecretElement } from "@m3e/web/secret";
import type { M3eThemeElement } from "@m3e/web/theme";

import { expect, test as componentTest } from "../fixtures";
import { SecretHarness } from "./secret.harness";

export const test = mergeTests(componentTest, bddTest).extend<{ secret: SecretHarness }>({
  secret: async ({ page, render }, use) => use(new SecretHarness(page, render)),
});
const { Given, When, Then } = createBdd(test);

Given("a secret with safe mask content", ({ secret }) => {
  secret.html = `<m3e-secret variant="none">
    <span slot="placeholder">Ending 1234</span><a href="#details">Account details</a>
  </m3e-secret>`;
});
When("the secret renders", async ({ secret }) => secret.render());
Then("only the mask content is exposed", async ({ secret }) => {
  await expect(secret.mask).toBeVisible();
  await expect(secret.content).toBeHidden();
  await expect(secret.element.getByRole("link")).toHaveCount(0);
  await expect(secret.element.getByText("Ending 1234")).toBeVisible();
});
When("the application shows the secret", async ({ secret }) => secret.show());
Then("only the revealed content is exposed", async ({ secret }) => {
  await expect(secret.mask).toBeHidden();
  await expect(secret.element.getByRole("link", { name: "Account details" })).toBeVisible();
});
When("the application hides the secret", async ({ secret }) => secret.hide());

Given("an initially revealed secret", ({ secret }) => {
  secret.html = `<m3e-secret open variant="none">
    <span slot="placeholder">Ending 1234</span><a href="#details">Account details</a>
  </m3e-secret>`;
});
Then("its initial presentation is not animated", async ({ secret }) => {
  const animations = await secret.element.evaluate((element: M3eSecretElement) => {
    const active = element.shadowRoot?.querySelector<HTMLElement>(".content:not([hidden])");
    if (!active) throw new Error("Visible presentation is missing.");
    return active.getAnimations().length;
  });
  expect(animations).toBe(0);
});

Given("an inline secret using {string} with {string} alignment", ({ secret }, variant: string, alignment: string) => {
  const verticalAlign = alignment === "default" ? "" : `vertical-align: ${alignment};`;
  secret.html = `<p id="secret-line" style="font: 20px/30px Arial">
    Account: <m3e-secret variant="${variant}" style="${verticalAlign} font-variant-numeric: tabular-nums">
      <span slot="placeholder">0000 0000</span><span>0000 1234</span>
    </m3e-secret>
  </p>`;
});
When("the application measures the concealed secret line", async ({ secret, page }) => {
  secret.lineHeight = await page.locator("#secret-line").evaluate((element) => element.getBoundingClientRect().height);
});
Then("the secret line has not changed height", async ({ secret, page }) => {
  expect(await page.locator("#secret-line").evaluate((element) => element.getBoundingClientRect().height)).toBe(
    secret.lineHeight,
  );
});

Then("the secret text aligns with the surrounding text", async ({ secret }) => {
  const positions = await secret.element.evaluate((element: M3eSecretElement) => {
    const label = element.parentElement?.firstChild;
    const content = element.querySelector(element.open ? "span:not([slot])" : 'span[slot="placeholder"]');
    if (!label || !content) throw new Error("Inline secret text is missing.");
    const range = document.createRange();
    range.selectNodeContents(label);
    const labelTop = range.getBoundingClientRect().top;
    range.selectNodeContents(content);
    return { labelTop, contentTop: range.getBoundingClientRect().top };
  });
  expect(positions.contentTop).toBe(positions.labelTop);
});

Given("a secret with {word} content to animate", async ({ secret, page }, presentation: string) => {
  if (!["mask", "blackout", "blur", "noise", "visible"].includes(presentation))
    throw new Error("Invalid secret presentation.");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const variant = presentation === "mask" || presentation === "visible" ? "none" : presentation;
  secret.html = `<m3e-secret variant="${variant}">
    ${presentation === "mask" ? '<span slot="placeholder">Ending 1234</span>' : ""}
    <a href="#details">Account details</a>
  </m3e-secret>`;
});
When("the application observes the secret being revealed", async ({ secret }) => {
  await secret.observeTransition(true);
});
Then("the incoming presentation fades in", ({ secret }) => {
  const transition = secret.transition;
  if (!transition) throw new Error("Secret transition was not observed.");
  expect(transition.duration).toBeGreaterThan(0);
  expect(transition.startOpacity).toBe(0);
  expect(transition.middleOpacity).toBeGreaterThan(0);
  expect(transition.middleOpacity).toBeLessThan(1);
});
Then("the revealed content is immediately available", ({ secret }) => {
  const transition = secret.transition;
  if (!transition) throw new Error("Secret transition was not observed.");
  expect(transition.maskHidden).toBe(true);
  expect(transition.contentHidden).toBe(false);
  expect(transition.contentInert).toBe(false);
  expect(transition.contentAriaHidden).toBeNull();
});
When("the application observes the secret being concealed", async ({ secret }) => {
  await secret.observeTransition(false);
});
Then("the revealed content is immediately concealed", ({ secret }) => {
  const transition = secret.transition;
  if (!transition) throw new Error("Secret transition was not observed.");
  if (!transition.contentHidden) {
    expect(transition.contentInert).toBe(true);
    expect(transition.contentAriaHidden).toBe("true");
  }
});

Given("a rounded secret in {string} variant", ({ secret }, variant: string) => {
  secret.html = `<p id="secret-line" style="font: 20px/30px Arial">
    Account: <m3e-secret variant="${variant}" style="border: 2px solid; border-radius: 12px">
      <span slot="placeholder">0000 0000</span><span>0000 1234</span>
    </m3e-secret>
  </p>`;
});
Then("the secret concealment inherits its radius without nested borders", async ({ secret }) => {
  const styles = await secret.element.evaluate((element) => {
    const content = element.shadowRoot?.querySelector(".content:not([hidden])");
    const surface = content?.querySelector(".surface");
    if (!content || !surface) throw new Error("Secret presentation is missing.");
    const hostStyle = getComputedStyle(element);
    const contentStyle = getComputedStyle(content);
    const surfaceStyle = getComputedStyle(surface);
    const texture = content.querySelector("svg.noise-texture");
    return {
      radius: hostStyle.borderRadius,
      contentRadius: contentStyle.borderRadius,
      surfaceRadius: surfaceStyle.borderRadius,
      textureRadius: texture ? getComputedStyle(texture).borderRadius : hostStyle.borderRadius,
      overlayRadius: getComputedStyle(content, "::after").borderRadius,
      hasOverlay: content.classList.contains("blackout") || content.classList.contains("noise"),
      overflow: contentStyle.overflow,
      hostBorder: hostStyle.borderTopWidth,
      contentBorder: contentStyle.borderTopWidth,
      surfaceBorder: surfaceStyle.borderTopWidth,
    };
  });
  expect(styles.contentRadius).toBe(styles.radius);
  expect(styles.surfaceRadius).toBe(styles.radius);
  expect(styles.textureRadius).toBe(styles.radius);
  if (styles.hasOverlay) expect(styles.overlayRadius).toBe(styles.radius);
  expect(styles.overflow).toBe("clip");
  expect(styles.hostBorder).toBe("2px");
  expect(styles.contentBorder).toBe("0px");
  expect(styles.surfaceBorder).toBe("0px");
});

When("the application conceals the secret during its reveal", async ({ secret }) => {
  await secret.observeTransition(false, true);
});

Given("reduced motion is preferred for the secret", async ({ page }) => page.emulateMedia({ reducedMotion: "reduce" }));
Then("the incoming presentation is not animated", ({ secret }) => {
  const transition = secret.transition;
  if (!transition) throw new Error("Secret transition was not observed.");
  expect(transition.duration).toBe(0);
  expect(transition.startOpacity).toBe(1);
  expect(transition.middleOpacity).toBe(1);
});

Given("a secret without mask content in {string} variant", ({ secret }, variant: string) => {
  secret.html = `<m3e-secret variant="${variant}">
    <a href="#details">Account details</a>
  </m3e-secret>`;
});
Then("its active presentation is {string}", async ({ secret }, variant: string) => {
  const presentation = await secret.presentation();
  expect(presentation.variant).toBe(variant);
  expect(presentation.blackout).toBe(variant === "blackout" || variant === "noise");
  expect(presentation.filter === "none").toBe(variant !== "blur");
});
Then("fallback interaction is {string}", async ({ secret, page }, interaction: string) => {
  const concealed = interaction === "concealed";
  expect((await secret.presentation()).inert).toBe(concealed);
  const names = await secret.accessibleContentNames();
  expect(names.includes("Account details")).toBe(!concealed);
  if (concealed) {
    await expect(secret.element.getByText("Content hidden")).toBeAttached();
    await secret.content.evaluate((content: HTMLElement) => content.focus());
    await expect(secret.content).not.toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.locator("#outside")).toBeFocused();
  }
});
Then("the fallback content is visible and interactive", async ({ secret }) => {
  await expect(secret.element.getByRole("link", { name: "Account details" })).toBeVisible();
  await secret.content.focus();
  await expect(secret.content).toBeFocused();
});

Given("a secret with safe mask content in {string} variant", ({ secret }, variant: string) => {
  secret.html = `<m3e-secret variant="${variant}">
    <span slot="placeholder">Ending 1234</span><a href="#details">Account details</a>
  </m3e-secret>`;
});

When("the application adds safe mask content", async ({ secret }) => secret.addMask());
When("the application removes the mask content", async ({ secret }) => secret.removeMask());

Then("the secret has a static opaque noise overlay", async ({ secret }) => {
  const overlay = await secret.element.evaluate((element) => {
    const content = element.shadowRoot?.querySelector(".content.noise:not([hidden])");
    if (!content) throw new Error("Noise presentation is missing.");
    const texture = content.querySelector("svg.noise-texture");
    const filter = texture?.querySelector("filter");
    if (!texture || !filter) throw new Error("Noise texture is missing.");
    const style = getComputedStyle(content, "::after");
    return {
      background: style.backgroundColor,
      image: style.backgroundImage,
      animation: style.animationName,
      turbulence: texture.querySelector("feTurbulence")?.getAttribute("type"),
      filter: texture.querySelector("rect")?.getAttribute("filter"),
      filterId: filter.id,
      ariaHidden: texture.getAttribute("aria-hidden"),
    };
  });
  expect(overlay.background).not.toBe("rgba(0, 0, 0, 0)");
  expect(overlay.background).toMatch(/^rgb\(/);
  expect(overlay.image).toBe("none");
  expect(overlay.turbulence).toBe("fractalNoise");
  expect(overlay.filter).toBe(`url(#${overlay.filterId})`);
  expect(overlay.ariaHidden).toBe("true");
  expect(overlay.animation).toBe("none");
});
When("forced colors are enabled for the secret", async ({ page }) => page.emulateMedia({ forcedColors: "active" }));
Then("the noise overlay uses a solid system color", async ({ secret }) => {
  const image = await secret.element.evaluate((element) => {
    const content = element.shadowRoot?.querySelector(".content.noise:not([hidden])");
    if (!content) throw new Error("Noise presentation is missing.");
    const texture = content.querySelector("svg.noise-texture");
    if (!texture) throw new Error("Noise texture is missing.");
    if (getComputedStyle(texture).display !== "none") throw new Error("Forced colors did not hide the noise texture.");
    return getComputedStyle(content, "::after").backgroundImage;
  });
  expect(image).toBe("none");
});

Given("a noise secret in the {string} theme", ({ secret }, scheme: string) => {
  secret.html = `<m3e-theme scheme="${scheme}"></m3e-theme>
    <m3e-secret variant="noise">Example private content</m3e-secret>`;
});
Then(
  "the noise uses background {string} and texture {string}",
  async ({ secret }, background: string, texture: string) => {
    const colors = await secret.element.evaluate(
      (element, expected) => {
        const content = element.shadowRoot?.querySelector(".content.noise:not([hidden])");
        const flood = content?.querySelector("feFlood");
        if (!content || !flood) throw new Error("Noise presentation is missing.");
        const probe = document.createElement("span");
        element.append(probe);
        probe.style.color = expected.background;
        const expectedBackground = getComputedStyle(probe).color;
        probe.style.color = expected.texture;
        const expectedTexture = getComputedStyle(probe).color;
        probe.remove();
        return {
          background: getComputedStyle(content, "::after").backgroundColor,
          texture: getComputedStyle(flood).floodColor,
          expectedBackground,
          expectedTexture,
        };
      },
      { background, texture },
    );
    expect(colors.background).toBe(colors.expectedBackground);
    expect(colors.texture).toBe(colors.expectedTexture);
  },
);
When("the application changes the secret theme to {string}", async ({ page }, scheme: string) => {
  await page.locator("m3e-theme").evaluate(async (element: M3eThemeElement, scheme) => {
    element.setAttribute("scheme", scheme);
    await element.updateComplete;
  }, scheme);
});

Given("a noise secret with custom colors", ({ secret }) => {
  secret.html = `<div style="--m3e-secret-noise-color: #002040; --m3e-secret-noise-texture-color: #80c0ff">
    <m3e-secret variant="noise">Example private content</m3e-secret>
  </div>`;
});

Given("a noise secret with image sources forbidden by CSP", ({ secret }) => {
  secret.html = `<meta http-equiv="Content-Security-Policy" content="img-src 'none'">
    <script>
      window.secretCspViolations = [];
      document.addEventListener("securitypolicyviolation", (e) => {
        window.secretCspViolations.push(e.effectiveDirective);
      });
    </script>
    <m3e-secret variant="noise">Example private content</m3e-secret>`;
});
Then("the secret has not violated CSP", async ({ page }) => {
  const violations = await page.evaluate(async () => {
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    return (window as typeof window & { secretCspViolations: string[] }).secretCspViolations;
  });
  expect(violations).toEqual([]);
});

Given("two independent noise secrets", ({ secret }) => {
  secret.html = `<m3e-secret id="first" variant="noise">First private content</m3e-secret>
    <m3e-secret id="second" variant="noise">Second private content</m3e-secret>`;
});
Then("the noise secrets have independent filters", async ({ page }) => {
  const filters = await page.locator("m3e-secret").evaluateAll((elements) =>
    elements.map((element) => {
      const filter = element.shadowRoot?.querySelector("svg.noise-texture filter");
      const rect = element.shadowRoot?.querySelector("svg.noise-texture rect");
      if (!filter || !rect) throw new Error("Noise texture is missing.");
      return { id: filter.id, reference: rect.getAttribute("filter") };
    }),
  );
  expect(new Set(filters.map((filter) => filter.id)).size).toBe(2);
  for (const filter of filters) expect(filter.reference).toBe(`url(#${filter.id})`);
});
Then("only the second secret has a noise texture", async ({ page }) => {
  await expect(page.locator("#first svg.noise-texture")).toHaveCount(0);
  await expect(page.locator("#second svg.noise-texture")).toBeVisible();
});

When("the application changes the concealed label", async ({ secret }) => {
  await secret.element.evaluate(async (element: M3eSecretElement) => {
    element.concealedLabel = "Inhalt verborgen";
    await element.updateComplete;
  });
});
Then("assistive technology receives the localized label instead of the content", async ({ secret }) => {
  const names = await secret.accessibleContentNames();
  expect(names).toContain("Inhalt verborgen");
  expect(names).not.toContain("Account details");
});

When("the application observes secret events", async ({ page }) => {
  await page.evaluate(() => {
    const state = window as typeof window & { sensitiveEvents: object[] };
    state.sensitiveEvents = [];
    document.addEventListener("toggle", (e) => {
      if (!(e.target instanceof HTMLElement) || e.target.localName !== "m3e-secret") return;
      if (!(e instanceof ToggleEvent)) throw new Error("Secret toggle event is not a ToggleEvent.");
      state.sensitiveEvents.push({
        type: e.type,
        native: e instanceof ToggleEvent,
        oldState: e.oldState,
        newState: e.newState,
        openAttribute: e.target.hasAttribute("open"),
        bubbles: e.bubbles,
        composed: e.composed,
        detail: "detail" in e,
      });
    });
  });
});
When("the application changes secret state twice using {word}", async ({ secret }, action: string) => {
  await secret.element.evaluate(async (element: M3eSecretElement, action) => {
    for (const open of [true, true, false, false]) {
      if (action === "method") {
        if (open) element.show();
        else element.hide();
      } else if (action === "property") element.open = open;
      else if (action === "attribute") element.toggleAttribute("open", open);
      else throw new Error("Invalid secret state action.");
      await element.updateComplete;
    }
  }, action);
});
Then("the secret reports opening and closing toggle events without content", async ({ page }) => {
  const events = await page.evaluate(() => (window as typeof window & { sensitiveEvents: object[] }).sensitiveEvents);
  expect(events).toEqual([
    {
      type: "toggle",
      native: true,
      oldState: "closed",
      newState: "open",
      openAttribute: true,
      bubbles: true,
      composed: true,
      detail: false,
    },
    {
      type: "toggle",
      native: true,
      oldState: "open",
      newState: "closed",
      openAttribute: false,
      bubbles: true,
      composed: true,
      detail: false,
    },
  ]);
});

Given("a secret initially {word}", ({ secret }, state: string) => {
  if (state !== "open" && state !== "closed") throw new Error("Invalid initial secret state.");
  secret.html = `<script>
    window.sensitiveEvents = [];
    for (const type of ["beforetoggle", "toggle"]) {
      document.addEventListener(type, (e) => window.sensitiveEvents.push(e.type));
    }
  </script><m3e-secret ${state === "open" ? "open" : ""}>Example content</m3e-secret>`;
});
Then("the secret has not dispatched toggle events", async ({ page }) => {
  const events = await page.evaluate(() => (window as typeof window & { sensitiveEvents: object[] }).sensitiveEvents);
  expect(events).toEqual([]);
});

When("the application restores secret state before rendering", async ({ secret }) => {
  await secret.element.evaluate(async (element: M3eSecretElement) => {
    element.open = true;
    element.open = false;
    await element.updateComplete;
  });
});

When("the application tries to cancel secret {word}", async ({ secret }, direction: string) => {
  if (direction !== "opening" && direction !== "closing") throw new Error("Invalid secret transition.");
  await secret.element.evaluate((element: M3eSecretElement, direction) => {
    const state = window as typeof window & { secretBeforeToggleEvents: object[] };
    state.secretBeforeToggleEvents = [];
    element.addEventListener("beforetoggle", (e) => {
      if ((e.newState === "open") === (direction === "opening")) e.preventDefault();
      const content = element.shadowRoot?.querySelectorAll<HTMLElement>(".content")[1];
      if (!content) throw new Error("Secret content is missing.");
      state.secretBeforeToggleEvents.push({
        oldState: e.oldState,
        newState: e.newState,
        cancelable: e.cancelable,
        defaultPrevented: e.defaultPrevented,
        contentHidden: content.hidden,
        bubbles: e.bubbles,
        composed: e.composed,
      });
    });
  }, direction);
});
When("the application requests secret opening using {word}", async ({ secret }, action: string) => {
  await secret.element.evaluate(async (element: M3eSecretElement, action) => {
    if (action === "method") element.show();
    else if (action === "property") element.open = true;
    else if (action === "attribute") element.setAttribute("open", "");
    else throw new Error("Invalid secret opening action.");
    await element.updateComplete;
  }, action);
});
Then("the secret reports a canceled opening request", async ({ page }) => {
  const events = await page.evaluate(
    () => (window as typeof window & { secretBeforeToggleEvents: object[] }).secretBeforeToggleEvents,
  );
  expect(events).toEqual([
    {
      oldState: "closed",
      newState: "open",
      cancelable: true,
      defaultPrevented: true,
      contentHidden: true,
      bubbles: true,
      composed: true,
    },
  ]);
});
Then("the secret remains closed", async ({ secret }) => {
  await expect(secret.element).toHaveJSProperty("open", false);
  await expect(secret.element).not.toHaveAttribute("open");
});
Then("the secret reports a noncancelable closing request", async ({ page }) => {
  const events = await page.evaluate(
    () => (window as typeof window & { secretBeforeToggleEvents: object[] }).secretBeforeToggleEvents,
  );
  expect(events).toEqual([
    {
      oldState: "open",
      newState: "closed",
      cancelable: false,
      defaultPrevented: false,
      contentHidden: false,
      bubbles: true,
      composed: true,
    },
  ]);
});

Given("a secret in a form field using {word}", ({ secret }, presentation: string) => {
  const variant = presentation === "mask" ? "none" : presentation;
  const mask = presentation === "mask" ? '<span slot="placeholder">•••• 1234</span>' : "";
  secret.html = `<m3e-form-field float-label="always">
    <label slot="label" for="field-control">Account number</label>
    <m3e-secret variant="${variant}">
      ${mask}
      <input id="field-control" readonly>
    </m3e-secret>
  </m3e-form-field>`;
});
When("the application observes focus attempts on the sensitive field input", async ({ secret }) => {
  await secret.element.locator("input").evaluate((control: HTMLInputElement) => {
    const state = window as typeof window & { formFieldFocusAttempts: number };
    state.formFieldFocusAttempts = 0;
    const focus = control.focus.bind(control);
    control.focus = (options?: FocusOptions) => {
      state.formFieldFocusAttempts++;
      focus(options);
    };
  });
});
When("the user clicks the secret's form field", async ({ page }) => {
  await page
    .locator("m3e-form-field")
    .locator(".base")
    .first()
    .click({ position: { x: 5, y: 5 } });
});
Then("the sensitive field input has not been asked to focus", async ({ page }) => {
  expect(
    await page.evaluate(() => (window as typeof window & { formFieldFocusAttempts: number }).formFieldFocusAttempts),
  ).toBe(0);
});
Then("the sensitive field input is focused", async ({ secret }) => {
  await expect(secret.element.locator("input")).toBeFocused();
});
Then("the sensitive field input has been asked to focus once", async ({ page }) => {
  expect(
    await page.evaluate(() => (window as typeof window & { formFieldFocusAttempts: number }).formFieldFocusAttempts),
  ).toBe(1);
});
When("the user leaves the sensitive field input", async ({ secret }) => {
  await secret.element.locator("input").blur();
});

Given(
  "a sensitive select in a form field using {word} and {word} display",
  ({ secret }, presentation: string, display: string) => {
    const variant = presentation === "mask" ? "none" : presentation;
    const mask = presentation === "mask" ? '<span slot="placeholder">Hidden</span>' : "";
    secret.html = `<m3e-form-field float-label="always">
      <label slot="label">Account</label>
      <m3e-secret variant="${variant}">
        ${mask}
        <m3e-select style="display: ${display}"><m3e-option>One</m3e-option></m3e-select>
      </m3e-secret>
    </m3e-form-field>`;
  },
);
When("the application observes the sensitive select container click handler", async ({ secret }) => {
  await secret.element.locator("m3e-select").evaluate((select: M3eSelectElement) => {
    const state = window as typeof window & { formFieldSelectClicks: number };
    state.formFieldSelectClicks = 0;
    select.onContainerClick = () => state.formFieldSelectClicks++;
  });
});
Then("the sensitive select container click handler has not been called", async ({ page }) => {
  expect(
    await page.evaluate(() => (window as typeof window & { formFieldSelectClicks: number }).formFieldSelectClicks),
  ).toBe(0);
});
Then("the sensitive select container click handler has been called once", async ({ page }) => {
  expect(
    await page.evaluate(() => (window as typeof window & { formFieldSelectClicks: number }).formFieldSelectClicks),
  ).toBe(1);
});

Given("secrets sharing a name in a {word}", ({ secret }, root: string) => {
  const markup = `<m3e-secret id="first" name="accounts">First</m3e-secret>
    <m3e-secret id="second" name="accounts">Second</m3e-secret>`;
  if (root !== "document" && root !== "shadow") throw new Error("Invalid secret group root.");
  secret.html =
    root === "document" ? markup : `<div id="group-root"><template shadowrootmode="open">${markup}</template></div>`;
});
When("the application observes grouped secret events", async ({ page }) => {
  await page.locator("#first").evaluate((element: M3eSecretElement) => {
    const state = window as typeof window & { groupHideEvents: number };
    state.groupHideEvents = 0;
    element.addEventListener("toggle", (e) => {
      if (e.oldState === "open" && e.newState === "closed") state.groupHideEvents++;
    });
  });
});
When("the application reveals secret {string} using {word}", async ({ page }, id: string, action: string) => {
  await page.locator(`#${id}`).evaluate(async (element: M3eSecretElement, action) => {
    if (action === "method") element.show();
    else if (action === "property") element.open = true;
    else if (action === "attribute") element.setAttribute("open", "");
    else throw new Error("Invalid reveal action.");
    await element.updateComplete;
  }, action);
});
Then("the revealed secrets are {string}", async ({ page }, ids: string) => {
  await expect
    .poll(() =>
      page.locator("m3e-secret").evaluateAll((elements: M3eSecretElement[]) =>
        elements
          .filter((element) => element.open)
          .map((element) => element.id)
          .join(","),
      ),
    )
    .toBe(ids);
});
Then("the first secret has dispatched one closing toggle event", async ({ page }) => {
  await expect
    .poll(() => page.evaluate(() => (window as typeof window & { groupHideEvents: number }).groupHideEvents))
    .toBe(1);
});

Given("independent secrets", ({ secret }) => {
  secret.html = `<m3e-secret id="first" name="primary">First</m3e-secret>
    <m3e-secret id="second" name="secondary">Second</m3e-secret>
    <m3e-secret id="third">Third</m3e-secret><m3e-secret id="fourth" name="">Fourth</m3e-secret>`;
});

When("the application tries to cancel {word} of secret {string}", async ({ page }, direction: string, id: string) => {
  if (direction !== "opening" && direction !== "closing") throw new Error("Invalid secret transition.");
  await page.locator(`#${id}`).evaluate((element: M3eSecretElement, direction) => {
    element.addEventListener("beforetoggle", (e) => {
      if ((e.newState === "open") === (direction === "opening")) e.preventDefault();
    });
  }, direction);
});

When("the application assigns a special group name", async ({ page }) => {
  await page.locator("m3e-secret").evaluateAll(async (elements: M3eSecretElement[]) => {
    for (const element of elements) element.name = 'account"][name="other\\';
    await Promise.all(elements.map((element) => element.updateComplete));
  });
});

When("the application moves the second secret into the first group", async ({ page }) => {
  await page.locator("#second").evaluate(async (element: M3eSecretElement) => {
    element.name = "primary";
    await element.updateComplete;
  });
});

Given("initially revealed grouped secrets", ({ secret }) => {
  secret.html = `<m3e-secret id="first" name="accounts" open>First</m3e-secret>
    <m3e-secret id="second" name="accounts" open>Second</m3e-secret>`;
});
Then("only one grouped secret is revealed", async ({ page }) => {
  await expect
    .poll(() =>
      page
        .locator("m3e-secret")
        .evaluateAll((elements: M3eSecretElement[]) => elements.filter((element) => element.open).length),
    )
    .toBe(1);
});

Given("secrets in separate roots with the same name", ({ secret }) => {
  secret.html = `<m3e-secret id="first" name="accounts">First</m3e-secret>
    <div id="group-root"><template shadowrootmode="open">
      <m3e-secret id="second" name="accounts">Second</m3e-secret>
    </template></div>`;
});
When("the application moves the second secret into the first root", async ({ page }) => {
  await page.locator("#second").evaluate(async (element: M3eSecretElement) => {
    document.body.append(element);
    await element.updateComplete;
  });
});
