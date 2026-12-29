import assert from "node:assert/strict";
import { test } from "node:test";
import { TranslationController, registerTranslations, resolveTranslations } from "@m3e/web/core/i18n";

test("importing a pack updates a connected controller and supports overrides", async () => {
  let updates = 0;
  const host = {
    addController() {},
    requestUpdate() {
      updates++;
    },
  };
  const controller = new TranslationController(host, { locale: "fr-CA" }, "dialog", {
    language: "en",
    messages: { close: "Close" },
  });
  controller.hostConnected();
  assert.equal(controller.message("close"), "Close");

  await import("@m3e/i18n/fr");
  assert.equal(controller.message("close"), "Fermer");
  assert.equal(controller.language("close"), "fr");
  assert.ok(updates >= 2);
  const calendar = resolveTranslations("fr", "calendar").messages;

  registerTranslations("fr", { dialog: { close: "Fermer la fenêtre" } });
  assert.equal(controller.message("close"), "Fermer la fenêtre");
  assert.equal(resolveTranslations("fr", "calendar").messages, calendar);
  controller.setOverride("close", "Quitter");
  assert.equal(controller.message("close"), "Quitter");
  controller.setOverride("close", null);
  assert.equal(controller.message("close"), "Fermer la fenêtre");
  controller.hostDisconnected();
});
