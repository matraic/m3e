# @m3e/i18n

`@m3e/i18n` provides optional translation packs for built-in M3E Web Components labels and validation messages. Each pack registers its messages when imported, and applications can replace them with their own translations.

## Installation

```sh
npm install @m3e/web @m3e/i18n
```

## Usage

Import a language pack to register its messages and set the document or component language:

```ts
import "@m3e/i18n/fr";

document.documentElement.lang = "fr";
```

The pack also exports its messages as the default export. To replace a component's messages, register a complete set after importing the pack:

```ts
import "@m3e/i18n/fr";
import { registerTranslations } from "@m3e/web/core/i18n";

registerTranslations("fr", {
  dialog: { close: "Fermer la fenêtre" },
});
```

Available packs:

| Language              | Import              | Registered locales                   |
| --------------------- | ------------------- | ------------------------------------ |
| Afrikaans             | `@m3e/i18n/af`      | `af`                                 |
| Arabic                | `@m3e/i18n/ar`      | `ar`                                 |
| Azerbaijani (Latin)   | `@m3e/i18n/az`      | `az`                                 |
| Bulgarian             | `@m3e/i18n/bg`      | `bg`                                 |
| Bengali               | `@m3e/i18n/bn`      | `bn`                                 |
| Bosnian (Latin)       | `@m3e/i18n/bs`      | `bs`                                 |
| Catalan               | `@m3e/i18n/ca`      | `ca`                                 |
| Czech                 | `@m3e/i18n/cs`      | `cs`                                 |
| Danish                | `@m3e/i18n/da`      | `da`                                 |
| German                | `@m3e/i18n/de`      | `de`                                 |
| Greek                 | `@m3e/i18n/el`      | `el`                                 |
| Spanish               | `@m3e/i18n/es`      | `es`                                 |
| Estonian              | `@m3e/i18n/et`      | `et`                                 |
| Basque                | `@m3e/i18n/eu`      | `eu`                                 |
| Persian               | `@m3e/i18n/fa`      | `fa`                                 |
| Finnish               | `@m3e/i18n/fi`      | `fi`                                 |
| Filipino              | `@m3e/i18n/fil`     | `fil`                                |
| French                | `@m3e/i18n/fr`      | `fr`                                 |
| Galician              | `@m3e/i18n/gl`      | `gl`                                 |
| Gujarati              | `@m3e/i18n/gu`      | `gu`                                 |
| Hebrew                | `@m3e/i18n/he`      | `he`                                 |
| Hindi                 | `@m3e/i18n/hi`      | `hi`                                 |
| Croatian              | `@m3e/i18n/hr`      | `hr`                                 |
| Hungarian             | `@m3e/i18n/hu`      | `hu`                                 |
| Armenian              | `@m3e/i18n/hy`      | `hy`                                 |
| Indonesian            | `@m3e/i18n/id`      | `id`                                 |
| Icelandic             | `@m3e/i18n/is`      | `is`                                 |
| Italian               | `@m3e/i18n/it`      | `it`                                 |
| Japanese              | `@m3e/i18n/ja`      | `ja`                                 |
| Georgian              | `@m3e/i18n/ka`      | `ka`                                 |
| Kazakh (Cyrillic)     | `@m3e/i18n/kk`      | `kk`                                 |
| Kannada               | `@m3e/i18n/kn`      | `kn`                                 |
| Korean                | `@m3e/i18n/ko`      | `ko`                                 |
| Lithuanian            | `@m3e/i18n/lt`      | `lt`                                 |
| Latvian               | `@m3e/i18n/lv`      | `lv`                                 |
| Macedonian            | `@m3e/i18n/mk`      | `mk`                                 |
| Malayalam             | `@m3e/i18n/ml`      | `ml`                                 |
| Marathi               | `@m3e/i18n/mr`      | `mr`                                 |
| Malay                 | `@m3e/i18n/ms`      | `ms`                                 |
| Norwegian (Bokmål)    | `@m3e/i18n/nb`      | `nb`, `no`                           |
| Nepali                | `@m3e/i18n/ne`      | `ne`                                 |
| Dutch                 | `@m3e/i18n/nl`      | `nl`                                 |
| Norwegian (Nynorsk)   | `@m3e/i18n/nn`      | `nn`                                 |
| Polish                | `@m3e/i18n/pl`      | `pl`                                 |
| Portuguese (Brazil)   | `@m3e/i18n/pt-BR`   | `pt-BR`                              |
| Portuguese (Portugal) | `@m3e/i18n/pt-PT`   | `pt-PT`                              |
| Romanian              | `@m3e/i18n/ro`      | `ro`                                 |
| Russian               | `@m3e/i18n/ru`      | `ru`                                 |
| Sinhala               | `@m3e/i18n/si`      | `si`                                 |
| Slovak                | `@m3e/i18n/sk`      | `sk`                                 |
| Slovenian             | `@m3e/i18n/sl`      | `sl`                                 |
| Albanian              | `@m3e/i18n/sq`      | `sq`                                 |
| Serbian (Cyrillic)    | `@m3e/i18n/sr`      | `sr`                                 |
| Swedish               | `@m3e/i18n/sv`      | `sv`                                 |
| Swahili               | `@m3e/i18n/sw`      | `sw`                                 |
| Tamil                 | `@m3e/i18n/ta`      | `ta`                                 |
| Telugu                | `@m3e/i18n/te`      | `te`                                 |
| Thai                  | `@m3e/i18n/th`      | `th`                                 |
| Turkish               | `@m3e/i18n/tr`      | `tr`                                 |
| Ukrainian             | `@m3e/i18n/uk`      | `uk`                                 |
| Urdu                  | `@m3e/i18n/ur`      | `ur`                                 |
| Vietnamese            | `@m3e/i18n/vi`      | `vi`                                 |
| Chinese (Simplified)  | `@m3e/i18n/zh-Hans` | `zh-Hans`, `zh-CN`, `zh-SG`          |
| Chinese (Traditional) | `@m3e/i18n/zh-Hant` | `zh-Hant`, `zh-TW`, `zh-HK`, `zh-MO` |

These language packs were generated with AI assistance and should be considered drafts pending native-speaker review. Contributions and corrections are welcome.

English translations are included in `@m3e/web` and do not require a separate language pack.

For Arabic, Hebrew, Persian, and Urdu, set `dir="rtl"` alongside the appropriate `lang` attribute.

### Language and script variants

- **Chinese:** Neither pack registers the generic `zh` locale, preventing Simplified and Traditional Chinese from serving as fallbacks for one another.
- **Serbian:** Uses Cyrillic by default. `sr-Latn` falls back to `sr` unless Latin-script translations are registered.
- **Bosnian:** Uses Latin by default. `bs-Cyrl` falls back to `bs` unless Cyrillic-script translations are registered.
- **Azerbaijani:** Uses Latin by default. Other script variants fall back to `az` unless explicitly registered.
- **Kazakh:** Uses Cyrillic by default. Other script variants fall back to `kk` unless explicitly registered.
