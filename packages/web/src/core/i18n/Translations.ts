import type { Translations } from "./translations/Translations";
import {
  hasPaginatorLabels,
  isAutocompleteMessages,
  isBottomSheetMessages,
  isCalendarMessages,
  isComboboxMessages,
  isDateFieldMessages,
  isDateInputMessages,
  isDateInputValidationTranslations,
  isDatepickerMessages,
  isDialogMessages,
  isDropdownMessages,
  isInputChipMessages,
  isMaskedFieldMessages,
  isMaskedFieldValidationMessages,
  isNumberFieldMessages,
  isNumberFieldValidationMessages,
  isPaginatorMessages,
  isSearchBarMessages,
  isSearchViewMessages,
  isSecretFieldMessages,
  isSecretMessages,
  isSelectMessages,
  isSlideGroupMessages,
  isSnackbarMessages,
  isSplitPaneMessages,
  isTextFieldMessages,
  isTextareaMessages,
  isTimepickerInputMessages,
  isTimepickerMessages,
  isValidationTranslations,
} from "./translations/index";

/** @private */
const registryKey = Symbol.for("@m3e/web/i18n/translations");

/** @private */
type TranslationRegistry = { translations: Map<string, Translations>; observers: Set<() => void> };

/** @private */
const registryHost = globalThis as typeof globalThis & { [registryKey]?: TranslationRegistry };

/** @private */
const registry = (registryHost[registryKey] ??= { translations: new Map(), observers: new Set() });

/**
 * Registers component translations for a locale. Existing component translations for the locale are replaced.
 * @param {string} locale The BCP 47 locale.
 * @param {Translations} messages The component translations to register.
 */
export function registerTranslations(locale: string, messages: Translations): void {
  const canonical = Intl.getCanonicalLocales(locale)[0];
  if (!canonical) throw new RangeError("A locale is required to register translations.");
  if (!messages || typeof messages !== "object") throw new TypeError("Translations must be an object.");

  if (messages.autocomplete !== undefined && !isAutocompleteMessages(messages.autocomplete)) {
    throw new TypeError("Autocomplete translations must provide loading and empty labels and a results formatter.");
  }

  if (messages.bottomSheet !== undefined && !isBottomSheetMessages(messages.bottomSheet)) {
    throw new TypeError("Bottom sheet translations must provide a handle label.");
  }

  if (messages.calendar !== undefined && !isCalendarMessages(messages.calendar)) {
    throw new TypeError("Calendar translations must provide all navigation labels.");
  }

  if (messages.combobox !== undefined && !isComboboxMessages(messages.combobox)) {
    throw new TypeError("Combobox translations must provide a clear label.");
  }

  if (messages.dateInput !== undefined && !isDateInputMessages(messages.dateInput)) {
    throw new TypeError("Date input translations must provide all segment labels.");
  }

  if (messages.dateInputValidation !== undefined && !isDateInputValidationTranslations(messages.dateInputValidation)) {
    throw new TypeError("Date input validation translations must provide all messages for each input type.");
  }

  if (messages.dateField !== undefined && !isDateFieldMessages(messages.dateField)) {
    throw new TypeError("Date field translations must provide all action labels.");
  }

  if (messages.datepicker !== undefined && !isDatepickerMessages(messages.datepicker)) {
    throw new TypeError("Datepicker translations must provide all labels.");
  }

  if (messages.dialog !== undefined && !isDialogMessages(messages.dialog)) {
    throw new TypeError("Dialog translations must provide a close label.");
  }

  if (messages.dropdown !== undefined && !isDropdownMessages(messages.dropdown)) {
    throw new TypeError("Dropdown translations must provide a clear label.");
  }

  if (messages.inputChip !== undefined && !isInputChipMessages(messages.inputChip)) {
    throw new TypeError("Input chip translations must provide a remove label.");
  }

  if (messages.maskedField !== undefined && !isMaskedFieldMessages(messages.maskedField)) {
    throw new TypeError("Masked field translations must provide a clear label.");
  }

  if (
    messages.maskedFieldValidation !== undefined &&
    !isMaskedFieldValidationMessages(messages.maskedFieldValidation)
  ) {
    throw new TypeError("Masked field validation translations must provide both messages.");
  }

  if (messages.numberField !== undefined && !isNumberFieldMessages(messages.numberField)) {
    throw new TypeError("Number field translations must provide all action labels.");
  }

  if (
    messages.numberFieldValidation !== undefined &&
    !isNumberFieldValidationMessages(messages.numberFieldValidation)
  ) {
    throw new TypeError("Number field validation translations must provide an invalid number message and formatter.");
  }

  if (messages.paginator !== undefined && !hasPaginatorLabels(messages.paginator)) {
    throw new TypeError("Paginator translations must provide all label strings.");
  }

  if (messages.paginator !== undefined && !isPaginatorMessages(messages.paginator)) {
    throw new TypeError("Paginator translations must provide a range formatter.");
  }

  if (messages.slideGroup !== undefined && !isSlideGroupMessages(messages.slideGroup)) {
    throw new TypeError("Slide group translations must provide both navigation labels.");
  }

  if (messages.secret !== undefined && !isSecretMessages(messages.secret)) {
    throw new TypeError("Secret translations must provide a concealed label.");
  }

  if (messages.searchBar !== undefined && !isSearchBarMessages(messages.searchBar)) {
    throw new TypeError("Search bar translations must provide a clear label.");
  }

  if (messages.searchView !== undefined && !isSearchViewMessages(messages.searchView)) {
    throw new TypeError("Search view translations must provide both action labels.");
  }

  if (messages.validation !== undefined && !isValidationTranslations(messages.validation)) {
    throw new TypeError("Validation translations must provide all messages.");
  }

  if (messages.select !== undefined && !isSelectMessages(messages.select)) {
    throw new TypeError("Select translations must provide an empty label.");
  }

  if (messages.secretField !== undefined && !isSecretFieldMessages(messages.secretField)) {
    throw new TypeError("Secret field translations must provide both toggle labels.");
  }

  if (messages.snackbar !== undefined && !isSnackbarMessages(messages.snackbar)) {
    throw new TypeError("Snackbar translations must provide a close label.");
  }

  if (messages.splitPane !== undefined && !isSplitPaneMessages(messages.splitPane)) {
    throw new TypeError("Split pane translations must provide all labels and value formatters.");
  }

  if (messages.textField !== undefined && !isTextFieldMessages(messages.textField)) {
    throw new TypeError("Text field translations must provide all action labels.");
  }

  if (messages.textarea !== undefined && !isTextareaMessages(messages.textarea)) {
    throw new TypeError("Textarea translations must provide a clear label.");
  }

  if (messages.timepicker !== undefined && !isTimepickerMessages(messages.timepicker)) {
    throw new TypeError("Timepicker translations must provide all labels.");
  }

  if (messages.timepickerInput !== undefined && !isTimepickerInputMessages(messages.timepickerInput)) {
    throw new TypeError("Timepicker input translations must provide all labels.");
  }

  registry.translations.set(canonical, { ...registry.translations.get(canonical), ...messages });
  registry.observers.forEach((callback) => callback());
}

/**
 * Observes translation registration.
 * @param {()=>void} callback The function invoked when translations change.
 * @returns {()=>void} A function used to stop observing.
 * @internal
 */
export function observeTranslations(callback: () => void): () => void {
  registry.observers.add(callback);
  return () => registry.observers.delete(callback);
}

/**
 * Resolves component messages, falling back through locale subtags.
 * @param {string} locale The requested locale.
 * @param {keyof Translations} component The component whose messages are needed.
 * @returns {object | undefined} The messages and their language, if registered.
 * @internal
 */
export function resolveTranslations<K extends keyof Translations>(
  locale: string,
  component: K,
): { language: string; messages: NonNullable<Translations[K]> } | undefined {
  const parsed = new Intl.Locale(locale);
  const candidates = [parsed.toString()];
  const subtags = parsed.baseName.split("-");

  while (subtags.length) {
    candidates.push(subtags.join("-"));
    subtags.pop();
  }

  for (const language of new Set(candidates)) {
    const messages = registry.translations.get(language)?.[component];
    if (messages) return { language, messages };
  }

  return undefined;
}
