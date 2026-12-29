import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Wird geladen…",
    noData: "Keine Optionen",
    results: (count, locale) =>
      `${new Intl.NumberFormat(locale).format(count)} ${new Intl.PluralRules(locale).select(count) === "one" ? "Option" : "Optionen"}`,
  },
  bottomSheet: { handle: "Ziehgriff" },
  calendar: {
    previousMonth: "Vorheriger Monat",
    previousYear: "Vorheriges Jahr",
    previousMultiYear: "Vorherige 24 Jahre",
    nextMonth: "Nächster Monat",
    nextYear: "Nächstes Jahr",
    nextMultiYear: "Nächste 24 Jahre",
    rangeStart: "Beginn des Zeitraums",
    rangeEnd: "Ende des Zeitraums",
    specialDate: "Besonderes Datum",
  },
  combobox: { clear: "Löschen" },
  dateField: { clear: "Löschen", datepicker: "Kalender öffnen", timepicker: "Zeitauswahl öffnen" },
  dateInput: {
    month: "Monat",
    day: "Tag",
    year: "Jahr",
    hour: "Stunde",
    minute: "Minute",
    second: "Sekunde",
    period: "Tageshälfte",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Geben Sie ein gültiges Datum ein.",
      rangeUnderflow: "Das Datum liegt vor dem frühesten zulässigen Datum.",
      rangeOverflow: "Das Datum liegt nach dem spätesten zulässigen Datum.",
      customError: "Das Datum liegt in einem nicht verfügbaren Zeitraum.",
    },
    time: {
      typeMismatch: "Geben Sie eine gültige Uhrzeit ein.",
      rangeUnderflow: "Die Uhrzeit liegt vor der frühesten zulässigen Uhrzeit.",
      rangeOverflow: "Die Uhrzeit liegt nach der spätesten zulässigen Uhrzeit.",
      customError: "Die Uhrzeit liegt in einem nicht verfügbaren Zeitraum.",
    },
    datetime: {
      typeMismatch: "Geben Sie ein gültiges Datum und eine gültige Uhrzeit ein.",
      rangeUnderflow: "Datum und Uhrzeit liegen vor dem frühesten zulässigen Zeitpunkt.",
      rangeOverflow: "Datum und Uhrzeit liegen nach dem spätesten zulässigen Zeitpunkt.",
      customError: "Datum und Uhrzeit liegen in einem nicht verfügbaren Zeitraum.",
    },
  },
  datepicker: { clear: "Löschen", confirm: "OK", dismiss: "Abbrechen", label: "Datum auswählen" },
  dialog: { close: "Schließen" },
  dropdown: { clear: "Löschen" },
  inputChip: { remove: "Entfernen" },
  maskedField: { clear: "Löschen" },
  maskedFieldValidation: { incomplete: "Der Wert ist unvollständig.", required: "Bitte füllen Sie dieses Feld aus." },
  numberField: { clear: "Löschen", decrement: "Verringern", increment: "Erhöhen" },
  numberFieldValidation: {
    badInput: "Geben Sie eine Zahl ein.",
    precision: (precision, locale) =>
      `Geben Sie eine Zahl mit höchstens ${new Intl.NumberFormat(locale).format(precision)} ${new Intl.PluralRules(locale).select(precision) === "one" ? "Nachkommastelle" : "Nachkommastellen"} ein.`,
  },
  paginator: {
    itemsPerPage: "Einträge pro Seite:",
    all: "Alle",
    firstPage: "Erste Seite",
    previousPage: "Vorherige Seite",
    nextPage: "Nächste Seite",
    lastPage: "Letzte Seite",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} von ${format.format(length)}`
        : `${format.format(start)} – ${format.format(end)} von ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Löschen" },
  searchView: { clear: "Löschen", close: "Schließen" },
  secret: { concealed: "Inhalt verborgen" },
  secretField: { hide: "Geheimen Inhalt verbergen", show: "Geheimen Inhalt anzeigen" },
  select: { noData: "Keine Optionen" },
  slideGroup: { previousPage: "Vorherige Seite", nextPage: "Nächste Seite" },
  snackbar: { close: "Schließen" },
  splitPane: {
    resize: "Größe der Bereiche ändern",
    equal: "Bereiche sind gleich groß",
    leftCollapsed: "Linker Bereich eingeklappt",
    rightCollapsed: "Rechter Bereich eingeklappt",
    topCollapsed: "Oberer Bereich eingeklappt",
    bottomCollapsed: "Unterer Bereich eingeklappt",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Linker Bereich: ${format.format(left / 100)}, rechter Bereich: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Oberer Bereich: ${format.format(top / 100)}, unterer Bereich: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Löschen", showPassword: "Passwort anzeigen", hidePassword: "Passwort verbergen" },
  textarea: { clear: "Löschen" },
  timepicker: {
    confirm: "OK",
    dismiss: "Abbrechen",
    dial: "Uhrzeit auswählen",
    input: "Uhrzeit bearbeiten",
    modeToggle: "Eingabemodus wechseln",
  },
  timepickerInput: { hour: "Stunde", minute: "Minute", second: "Sekunde", periodToggle: "AM oder PM" },
  validation: {
    valueMissing: "Dieses Feld ist erforderlich.",
    typeMismatch: "Der Wert hat nicht das richtige Format.",
    patternMismatch: "Der Wert entspricht nicht dem erforderlichen Muster.",
    tooLong: "Der Wert ist zu lang.",
    tooShort: "Der Wert ist zu kurz.",
    rangeUnderflow: "Der Wert ist zu klein.",
    rangeOverflow: "Der Wert ist zu groß.",
    stepMismatch: "Der Wert entspricht keiner gültigen Schrittweite.",
    badInput: "Der Wert ist ungültig.",
    customError: "Der Wert ist ungültig.",
    invalidValue: "Der Wert ist ungültig.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("de", translations);
export default translations;
