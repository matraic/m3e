import type { Translations } from "./translations/Translations";

/** @private */
const registryKey = Symbol.for("@m3e/web/i18n/translations");

/** @private */
type TranslationRegistry = {
  translations: Map<string, Translations>;

  observers: Set<() => void>;
};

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

  const autocomplete = messages.autocomplete;
  if (
    autocomplete !== undefined &&
    (!autocomplete ||
      typeof autocomplete !== "object" ||
      typeof autocomplete.loading !== "string" ||
      typeof autocomplete.noData !== "string" ||
      typeof autocomplete.results !== "function")
  ) {
    throw new TypeError("Autocomplete translations must provide loading and empty labels and a results formatter.");
  }

  const bottomSheet = messages.bottomSheet;
  if (
    bottomSheet !== undefined &&
    (!bottomSheet || typeof bottomSheet !== "object" || typeof bottomSheet.handle !== "string")
  ) {
    throw new TypeError("Bottom sheet translations must provide a handle label.");
  }

  const calendar = messages.calendar;
  if (
    calendar !== undefined &&
    (!calendar ||
      typeof calendar !== "object" ||
      (["previousMonth", "previousYear", "previousMultiYear", "nextMonth", "nextYear", "nextMultiYear"] as const).some(
        (key) => typeof calendar[key] !== "string",
      ))
  ) {
    throw new TypeError("Calendar translations must provide all navigation labels.");
  }

  const combobox = messages.combobox;
  if (combobox !== undefined && (!combobox || typeof combobox !== "object" || typeof combobox.clear !== "string")) {
    throw new TypeError("Combobox translations must provide a clear label.");
  }

  const dateInput = messages.dateInput;
  if (
    dateInput !== undefined &&
    (!dateInput ||
      typeof dateInput !== "object" ||
      (["month", "day", "year", "hour", "minute", "second", "period"] as const).some(
        (key) => typeof dateInput[key] !== "string",
      ))
  ) {
    throw new TypeError("Date input translations must provide all segment labels.");
  }

  const dateInputValidation = messages.dateInputValidation;
  if (
    dateInputValidation !== undefined &&
    (!dateInputValidation ||
      typeof dateInputValidation !== "object" ||
      (["date", "time", "datetime"] as const).some((type) => {
        const entry = dateInputValidation[type];

        return (
          !entry ||
          typeof entry !== "object" ||
          (["typeMismatch", "rangeUnderflow", "rangeOverflow", "customError"] as const).some(
            (key) => typeof entry[key] !== "string",
          )
        );
      }))
  ) {
    throw new TypeError("Date input validation translations must provide all messages for each input type.");
  }

  const dateField = messages.dateField;
  if (
    dateField !== undefined &&
    (!dateField ||
      typeof dateField !== "object" ||
      (["clear", "datepicker", "timepicker"] as const).some((key) => typeof dateField[key] !== "string"))
  ) {
    throw new TypeError("Date field translations must provide all action labels.");
  }

  const datepicker = messages.datepicker;
  if (
    datepicker !== undefined &&
    (!datepicker ||
      typeof datepicker !== "object" ||
      (["clear", "confirm", "dismiss", "label"] as const).some((key) => typeof datepicker[key] !== "string"))
  ) {
    throw new TypeError("Datepicker translations must provide all labels.");
  }

  const dialog = messages.dialog;
  if (dialog !== undefined && (!dialog || typeof dialog !== "object" || typeof dialog.close !== "string")) {
    throw new TypeError("Dialog translations must provide a close label.");
  }

  const dropdown = messages.dropdown;
  if (dropdown !== undefined && (!dropdown || typeof dropdown !== "object" || typeof dropdown.clear !== "string")) {
    throw new TypeError("Dropdown translations must provide a clear label.");
  }

  const inputChip = messages.inputChip;
  if (
    inputChip !== undefined &&
    (!inputChip || typeof inputChip !== "object" || typeof inputChip.remove !== "string")
  ) {
    throw new TypeError("Input chip translations must provide a remove label.");
  }

  const maskedField = messages.maskedField;
  if (
    maskedField !== undefined &&
    (!maskedField || typeof maskedField !== "object" || typeof maskedField.clear !== "string")
  ) {
    throw new TypeError("Masked field translations must provide a clear label.");
  }

  const maskedFieldValidation = messages.maskedFieldValidation;
  if (
    maskedFieldValidation !== undefined &&
    (!maskedFieldValidation ||
      typeof maskedFieldValidation !== "object" ||
      typeof maskedFieldValidation.incomplete !== "string" ||
      typeof maskedFieldValidation.required !== "string")
  ) {
    throw new TypeError("Masked field validation translations must provide both messages.");
  }

  const numberField = messages.numberField;
  if (
    numberField !== undefined &&
    (!numberField ||
      typeof numberField !== "object" ||
      (["clear", "decrement", "increment"] as const).some((key) => typeof numberField[key] !== "string"))
  ) {
    throw new TypeError("Number field translations must provide all action labels.");
  }

  const numberFieldValidation = messages.numberFieldValidation;
  if (
    numberFieldValidation !== undefined &&
    (!numberFieldValidation ||
      typeof numberFieldValidation !== "object" ||
      typeof numberFieldValidation.badInput !== "string" ||
      typeof numberFieldValidation.precision !== "function")
  ) {
    throw new TypeError("Number field validation translations must provide an invalid number message and formatter.");
  }

  const paginator = messages.paginator;
  if (
    paginator !== undefined &&
    (!paginator ||
      typeof paginator !== "object" ||
      (["itemsPerPage", "all", "firstPage", "previousPage", "nextPage", "lastPage"] as const).some(
        (key) => typeof paginator[key] !== "string",
      ))
  ) {
    throw new TypeError("Paginator translations must provide all label strings.");
  }

  if (paginator !== undefined && typeof paginator.range !== "function") {
    throw new TypeError("Paginator translations must provide a range formatter.");
  }

  const slideGroup = messages.slideGroup;
  if (
    slideGroup !== undefined &&
    (!slideGroup ||
      typeof slideGroup !== "object" ||
      typeof slideGroup.previousPage !== "string" ||
      typeof slideGroup.nextPage !== "string")
  ) {
    throw new TypeError("Slide group translations must provide both navigation labels.");
  }

  const secret = messages.secret;
  if (secret !== undefined && (!secret || typeof secret !== "object" || typeof secret.concealed !== "string")) {
    throw new TypeError("Secret translations must provide a concealed label.");
  }

  const searchBar = messages.searchBar;
  if (searchBar !== undefined && (!searchBar || typeof searchBar !== "object" || typeof searchBar.clear !== "string")) {
    throw new TypeError("Search bar translations must provide a clear label.");
  }

  const searchView = messages.searchView;
  if (
    searchView !== undefined &&
    (!searchView ||
      typeof searchView !== "object" ||
      typeof searchView.clear !== "string" ||
      typeof searchView.close !== "string")
  ) {
    throw new TypeError("Search view translations must provide both action labels.");
  }

  const validation = messages.validation;
  if (
    validation !== undefined &&
    (!validation ||
      typeof validation !== "object" ||
      (
        [
          "valueMissing",
          "typeMismatch",
          "patternMismatch",
          "tooLong",
          "tooShort",
          "rangeUnderflow",
          "rangeOverflow",
          "stepMismatch",
          "badInput",
          "customError",
          "invalidValue",
        ] as const
      ).some((key) => typeof validation[key] !== "string"))
  ) {
    throw new TypeError("Validation translations must provide all messages.");
  }

  const select = messages.select;
  if (select !== undefined && (!select || typeof select !== "object" || typeof select.noData !== "string")) {
    throw new TypeError("Select translations must provide an empty label.");
  }

  const secretField = messages.secretField;
  if (
    secretField !== undefined &&
    (!secretField ||
      typeof secretField !== "object" ||
      typeof secretField.hide !== "string" ||
      typeof secretField.show !== "string")
  ) {
    throw new TypeError("Secret field translations must provide both toggle labels.");
  }

  const snackbar = messages.snackbar;
  if (snackbar !== undefined && (!snackbar || typeof snackbar !== "object" || typeof snackbar.close !== "string")) {
    throw new TypeError("Snackbar translations must provide a close label.");
  }

  const splitPane = messages.splitPane;
  if (
    splitPane !== undefined &&
    (!splitPane ||
      typeof splitPane !== "object" ||
      (["resize", "equal", "leftCollapsed", "rightCollapsed", "topCollapsed", "bottomCollapsed"] as const).some(
        (key) => typeof splitPane[key] !== "string",
      ) ||
      typeof splitPane.horizontal !== "function" ||
      typeof splitPane.vertical !== "function")
  ) {
    throw new TypeError("Split pane translations must provide all labels and value formatters.");
  }

  const textField = messages.textField;
  if (
    textField !== undefined &&
    (!textField ||
      typeof textField !== "object" ||
      (["clear", "showPassword", "hidePassword"] as const).some((key) => typeof textField[key] !== "string"))
  ) {
    throw new TypeError("Text field translations must provide all action labels.");
  }

  const textarea = messages.textarea;
  if (textarea !== undefined && (!textarea || typeof textarea !== "object" || typeof textarea.clear !== "string")) {
    throw new TypeError("Textarea translations must provide a clear label.");
  }

  const timepicker = messages.timepicker;
  if (
    timepicker !== undefined &&
    (!timepicker ||
      typeof timepicker !== "object" ||
      (["confirm", "dismiss", "dial", "input", "modeToggle"] as const).some(
        (key) => typeof timepicker[key] !== "string",
      ))
  ) {
    throw new TypeError("Timepicker translations must provide all labels.");
  }

  const timepickerInput = messages.timepickerInput;
  if (
    timepickerInput !== undefined &&
    (!timepickerInput ||
      typeof timepickerInput !== "object" ||
      (["hour", "minute", "second", "periodToggle"] as const).some((key) => typeof timepickerInput[key] !== "string"))
  ) {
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
