import assert from "node:assert/strict";
import { test } from "node:test";
import { registerTranslations, resolveTranslations } from "@m3e/web/core/i18n";

const locales = [
  ["af", "af-ZA", "Maak toe"],
  ["ar", "ar-EG", "إغلاق"],
  ["az", "az-Latn-AZ", "Bağla"],
  ["bg", "bg-BG", "Затваряне"],
  ["bn", "bn-BD", "বন্ধ করুন"],
  ["bs", "bs-BA", "Zatvori"],
  ["ca", "ca-ES", "Tanca"],
  ["cs", "cs-CZ", "Zavřít"],
  ["da", "da-DK", "Luk"],
  ["de", "de-AT", "Schließen"],
  ["el", "el-GR", "Κλείσιμο"],
  ["es", "es-MX", "Cerrar"],
  ["et", "et-EE", "Sulge"],
  ["eu", "eu-ES", "Itxi"],
  ["fa", "fa-IR", "بستن"],
  ["fi", "fi-FI", "Sulje"],
  ["fil", "fil-PH", "Isara"],
  ["fr", "fr-CA", "Fermer"],
  ["gl", "gl-ES", "Pechar"],
  ["gu", "gu-IN", "બંધ કરો"],
  ["he", "he-IL", "סגירה"],
  ["hi", "hi-IN", "बंद करें"],
  ["hr", "hr-HR", "Zatvori"],
  ["hu", "hu-HU", "Bezárás"],
  ["hy", "hy-AM", "Փակել"],
  ["id", "id-ID", "Tutup"],
  ["is", "is-IS", "Loka"],
  ["it", "it-IT", "Chiudi"],
  ["ja", "ja-JP", "閉じる"],
  ["ka", "ka-GE", "დახურვა"],
  ["kk", "kk-KZ", "Жабу"],
  ["kn", "kn-IN", "ಮುಚ್ಚಿ"],
  ["ko", "ko-KR", "닫기"],
  ["lt", "lt-LT", "Uždaryti"],
  ["lv", "lv-LV", "Aizvērt"],
  ["mk", "mk-MK", "Затвори"],
  ["ml", "ml-IN", "അടയ്ക്കുക"],
  ["mr", "mr-IN", "बंद करा"],
  ["ms", "ms-MY", "Tutup"],
  ["nb", "nb-NO", "Lukk"],
  ["ne", "ne-NP", "बन्द गर्नुहोस्"],
  ["nl", "nl-BE", "Sluiten"],
  ["nn", "nn-NO", "Lukk"],
  ["pl", "pl-PL", "Zamknij"],
  ["pt-BR", "pt-BR-u-nu-latn", "Fechar"],
  ["pt-PT", "pt-PT", "Fechar"],
  ["ro", "ro-RO", "Închide"],
  ["ru", "ru-RU", "Закрыть"],
  ["si", "si-LK", "වසන්න"],
  ["sk", "sk-SK", "Zavrieť"],
  ["sl", "sl-SI", "Zapri"],
  ["sq", "sq-AL", "Mbyll"],
  ["sr", "sr-Cyrl-RS", "Затвори"],
  ["sv", "sv-SE", "Stäng"],
  ["sw", "sw-KE", "Funga"],
  ["ta", "ta-IN", "மூடு"],
  ["te", "te-IN", "మూసివేయి"],
  ["th", "th-TH", "ปิด"],
  ["tr", "tr-TR", "Kapat"],
  ["uk", "uk-UA", "Закрити"],
  ["ur", "ur-PK", "بند کریں"],
  ["vi", "vi-VN", "Đóng"],
  ["zh-Hans", "zh-Hans-CN", "关闭"],
  ["zh-Hant", "zh-Hant-TW", "關閉"],
];

for (const [entry, locale, close] of locales) {
  test(`${entry} registers its messages and supports locale fallback`, async () => {
    const { default: messages } = await import(`@m3e/i18n/${entry}`);
    for (const [component, value] of Object.entries(messages)) {
      assert.equal(resolveTranslations(locale, component)?.messages, value);
    }
    assert.equal(resolveTranslations(locale, "dialog").messages.close, close);
    assert.ok(messages.autocomplete.results(2, locale));
    assert.ok(messages.numberFieldValidation.precision(2, locale));
    const number = new Intl.NumberFormat(locale);
    assert.ok(messages.paginator.range(0, 0, 0, locale).includes(number.format(0)));
    const range = messages.paginator.range(1234, 5678, 9999, locale);
    for (const value of [1234, 5678, 9999]) assert.ok(range.includes(number.format(value)));
    const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
    for (const text of [messages.splitPane.horizontal(25, 75, locale), messages.splitPane.vertical(25, 75, locale)]) {
      assert.ok(text.includes(percent.format(0.25)));
      assert.ok(text.includes(percent.format(0.75)));
    }
  });
}

test("Afrikaans, Galician, and Swahili format result and precision counts using the requested locale", async () => {
  for (const entry of ["af", "gl", "sw"]) {
    const { default: messages } = await import(`@m3e/i18n/${entry}`);
    const locale = `${entry}-u-nu-arab`;
    const formattedCount = new Intl.NumberFormat(locale).format(1234);
    assert.ok(messages.autocomplete.results(1234, locale).includes(formattedCount));
    assert.ok(messages.numberFieldValidation.precision(1234, locale).includes(formattedCount));
  }
});

test("South Asian packs format result and precision counts using the requested locale", async () => {
  for (const entry of ["gu", "ml", "mr", "ne", "ta", "te"]) {
    const { default: messages } = await import(`@m3e/i18n/${entry}`);
    const locale = `${entry}-u-nu-deva`;
    const formattedCount = new Intl.NumberFormat(locale).format(1234);
    assert.ok(messages.autocomplete.results(1234, locale).includes(formattedCount));
    assert.ok(messages.numberFieldValidation.precision(1234, locale).includes(formattedCount));
  }
});

test("New locale packs format result and precision counts using the requested locale", async () => {
  for (const entry of ["az", "eu", "hy", "ka", "kk", "kn", "nn", "si"]) {
    const { default: messages } = await import(`@m3e/i18n/${entry}`);
    const locale = `${entry}-u-nu-arab`;
    const formattedCount = new Intl.NumberFormat(locale).format(1234);
    assert.ok(messages.autocomplete.results(1234, locale).includes(formattedCount));
    assert.ok(messages.numberFieldValidation.precision(1234, locale).includes(formattedCount));
  }
});

test("European language packs use singular and plural result labels", async () => {
  for (const [entry, singular, plural] of [
    ["de", "1 Option", "2 Optionen"],
    ["es", "1 opción", "2 opciones"],
    ["fr", "1 option", "2 options"],
    ["it", "1 opzione", "2 opzioni"],
    ["nl", "1 optie", "2 opties"],
    ["pt-BR", "1 opção", "2 opções"],
  ]) {
    const { default: messages } = await import(`@m3e/i18n/${entry}`);
    assert.equal(messages.autocomplete.results(1, entry), singular);
    assert.equal(messages.autocomplete.results(2, entry), plural);
  }
});

test("French precision messages use singular and plural forms", async () => {
  const { default: messages } = await import("@m3e/i18n/fr");
  assert.match(messages.numberFieldValidation.precision(1, "fr"), /1 chiffre après/);
  assert.match(messages.numberFieldValidation.precision(2, "fr"), /2 chiffres après/);
});

test("Arabic formats all cardinal plural categories", async () => {
  const { default: messages } = await import("@m3e/i18n/ar");
  assert.equal(messages.autocomplete.results(0, "ar"), "لا توجد خيارات");
  assert.equal(messages.autocomplete.results(1, "ar"), "خيار واحد");
  assert.equal(messages.autocomplete.results(2, "ar"), "خياران");
  assert.equal(messages.autocomplete.results(3, "ar-u-nu-latn"), "3 خيارات");
  assert.equal(messages.autocomplete.results(11, "ar-u-nu-latn"), "11 خيارًا");
  assert.equal(messages.autocomplete.results(100, "ar-u-nu-latn"), "عدد الخيارات: 100");
});

test("Polish and Ukrainian format their distinct cardinal plural categories", async () => {
  for (const [entry, expected] of [
    ["pl", ["1 opcja", "2 opcje", "5 opcji", "21 opcji", "22 opcje"]],
    ["uk", ["1 варіант", "2 варіанти", "5 варіантів", "21 варіант", "22 варіанти"]],
  ]) {
    const { default: messages } = await import(`@m3e/i18n/${entry}`);
    assert.deepEqual(
      [1, 2, 5, 21, 22].map((count) => messages.autocomplete.results(count, entry)),
      expected,
    );
  }
});

test("Chinese packs cover regional tags without replacing each other", async () => {
  const { default: simplified } = await import("@m3e/i18n/zh-Hans");
  const { default: traditional } = await import("@m3e/i18n/zh-Hant");
  for (const locale of ["zh-Hans", "zh-CN", "zh-SG"]) {
    assert.equal(resolveTranslations(locale, "dialog").messages, simplified.dialog);
  }
  for (const locale of ["zh-Hant", "zh-TW", "zh-HK", "zh-MO"]) {
    assert.equal(resolveTranslations(locale, "dialog").messages, traditional.dialog);
  }
  assert.equal(resolveTranslations("zh", "dialog"), undefined);
});

test("Norwegian aliases resolve to Bokmål and Nynorsk remains separate", async () => {
  const { default: bokmal } = await import("@m3e/i18n/nb");
  const { default: nynorsk } = await import("@m3e/i18n/nn");
  assert.equal(resolveTranslations("nb-NO", "dialog").messages, bokmal.dialog);
  assert.equal(resolveTranslations("no-NO", "dialog").messages, bokmal.dialog);
  assert.equal(resolveTranslations("nn-NO", "dialog").messages, nynorsk.dialog);
  assert.notEqual(nynorsk.calendar.previousMonth, bokmal.calendar.previousMonth);
});

test("Portuguese regional packs remain distinct", async () => {
  const { default: brazil } = await import("@m3e/i18n/pt-BR");
  const { default: portugal } = await import("@m3e/i18n/pt-PT");
  assert.equal(resolveTranslations("pt-BR", "textField").messages, brazil.textField);
  assert.equal(resolveTranslations("pt-PT", "textField").messages, portugal.textField);
  assert.notEqual(brazil.textField.showPassword, portugal.textField.showPassword);
  assert.equal(resolveTranslations("pt", "dialog"), undefined);
});

test("Serbian Latin can override the Cyrillic fallback", async () => {
  const { default: messages } = await import("@m3e/i18n/sr");
  assert.equal(resolveTranslations("sr-Latn-RS", "dialog").messages, messages.dialog);
  registerTranslations("sr-Latn", { dialog: { close: "Zatvori" } });
  assert.equal(resolveTranslations("sr-Latn-RS", "dialog").messages.close, "Zatvori");
  assert.equal(resolveTranslations("sr-Cyrl-RS", "dialog").messages, messages.dialog);
});

test("Tagalog language tags resolve to the Filipino pack", async () => {
  const { default: messages } = await import("@m3e/i18n/fil");
  assert.equal(resolveTranslations("tl-PH", "dialog").messages, messages.dialog);
});

test("Bosnian Cyrillic can override the Latin fallback", async () => {
  const { default: messages } = await import("@m3e/i18n/bs");
  assert.equal(resolveTranslations("bs-Cyrl-BA", "dialog").messages, messages.dialog);
  registerTranslations("bs-Cyrl", { dialog: { close: "Затвори" } });
  assert.equal(resolveTranslations("bs-Cyrl-BA", "dialog").messages.close, "Затвори");
  assert.equal(resolveTranslations("bs-Latn-BA", "dialog").messages, messages.dialog);
});

test("Azerbaijani and Kazakh script-specific messages can override the generic fallback", async () => {
  for (const [entry, locale] of [
    ["az", "az-Arab"],
    ["kk", "kk-Latn"],
  ]) {
    const { default: messages } = await import(`@m3e/i18n/${entry}`);
    assert.equal(resolveTranslations(locale, "dialog").messages, messages.dialog);
    registerTranslations(locale, { dialog: { close: "Override" } });
    assert.equal(resolveTranslations(locale, "dialog").messages.close, "Override");
    assert.equal(resolveTranslations(entry, "dialog").messages, messages.dialog);
  }
});
