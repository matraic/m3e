import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Laden…",
    noData: "Geen opties",
    results: (count, locale) =>
      `${new Intl.NumberFormat(locale).format(count)} ${new Intl.PluralRules(locale).select(count) === "one" ? "optie" : "opties"}`,
  },
  bottomSheet: { handle: "Sleepgreep" },
  calendar: {
    previousMonth: "Vorige maand",
    previousYear: "Vorig jaar",
    previousMultiYear: "Vorige 24 jaar",
    nextMonth: "Volgende maand",
    nextYear: "Volgend jaar",
    nextMultiYear: "Volgende 24 jaar",
    rangeStart: "Begin van bereik",
    rangeEnd: "Einde van bereik",
    specialDate: "Bijzondere datum",
  },
  combobox: { clear: "Wissen" },
  dateField: { clear: "Wissen", datepicker: "Kalender openen", timepicker: "Tijdkiezer openen" },
  dateInput: {
    month: "Maand",
    day: "Dag",
    year: "Jaar",
    hour: "Uur",
    minute: "Minuut",
    second: "Seconde",
    period: "Dagdeel",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Voer een geldige datum in.",
      rangeUnderflow: "De datum ligt vóór de vroegst toegestane datum.",
      rangeOverflow: "De datum ligt na de laatst toegestane datum.",
      customError: "De datum valt binnen een niet-beschikbaar bereik.",
    },
    time: {
      typeMismatch: "Voer een geldige tijd in.",
      rangeUnderflow: "De tijd ligt vóór de vroegst toegestane tijd.",
      rangeOverflow: "De tijd ligt na de laatst toegestane tijd.",
      customError: "De tijd valt binnen een niet-beschikbaar bereik.",
    },
    datetime: {
      typeMismatch: "Voer een geldige datum en tijd in.",
      rangeUnderflow: "De datum en tijd liggen vóór het vroegst toegestane tijdstip.",
      rangeOverflow: "De datum en tijd liggen na het laatst toegestane tijdstip.",
      customError: "De datum en tijd vallen binnen een niet-beschikbaar bereik.",
    },
  },
  datepicker: { clear: "Wissen", confirm: "OK", dismiss: "Annuleren", label: "Datum selecteren" },
  dialog: { close: "Sluiten" },
  dropdown: { clear: "Wissen" },
  inputChip: { remove: "Verwijderen" },
  maskedField: { clear: "Wissen" },
  maskedFieldValidation: { incomplete: "De waarde is onvolledig.", required: "Vul dit veld in." },
  numberField: { clear: "Wissen", decrement: "Verlagen", increment: "Verhogen" },
  numberFieldValidation: {
    badInput: "Voer een getal in.",
    precision: (precision, locale) =>
      `Voer een getal in met maximaal ${new Intl.NumberFormat(locale).format(precision)} ${new Intl.PluralRules(locale).select(precision) === "one" ? "decimaal" : "decimalen"}.`,
  },
  paginator: {
    itemsPerPage: "Items per pagina:",
    all: "Alle",
    firstPage: "Eerste pagina",
    previousPage: "Vorige pagina",
    nextPage: "Volgende pagina",
    lastPage: "Laatste pagina",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} van ${format.format(length)}`
        : `${format.format(start)} – ${format.format(end)} van ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Wissen" },
  searchView: { clear: "Wissen", close: "Sluiten" },
  secret: { concealed: "Inhoud verborgen" },
  secretField: { hide: "Geheime inhoud verbergen", show: "Geheime inhoud weergeven" },
  select: { noData: "Geen opties" },
  slideGroup: { previousPage: "Vorige pagina", nextPage: "Volgende pagina" },
  snackbar: { close: "Sluiten" },
  splitPane: {
    resize: "Grootte van panelen wijzigen",
    equal: "Panelen zijn even groot",
    leftCollapsed: "Linkerpaneel ingeklapt",
    rightCollapsed: "Rechterpaneel ingeklapt",
    topCollapsed: "Bovenpaneel ingeklapt",
    bottomCollapsed: "Onderpaneel ingeklapt",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Linkerpaneel: ${format.format(left / 100)}, rechterpaneel: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Bovenpaneel: ${format.format(top / 100)}, onderpaneel: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Wissen", showPassword: "Wachtwoord weergeven", hidePassword: "Wachtwoord verbergen" },
  textarea: { clear: "Wissen" },
  timepicker: {
    confirm: "OK",
    dismiss: "Annuleren",
    dial: "Tijd selecteren",
    input: "Tijd bewerken",
    modeToggle: "Invoermodus wijzigen",
  },
  timepickerInput: { hour: "Uur", minute: "Minuut", second: "Seconde", periodToggle: "AM of PM" },
  validation: {
    valueMissing: "Dit veld is verplicht.",
    typeMismatch: "De waarde heeft niet de juiste indeling.",
    patternMismatch: "De waarde komt niet overeen met het vereiste patroon.",
    tooLong: "De waarde is te lang.",
    tooShort: "De waarde is te kort.",
    rangeUnderflow: "De waarde is te klein.",
    rangeOverflow: "De waarde is te groot.",
    stepMismatch: "De waarde komt niet overeen met een geldige stapgrootte.",
    badInput: "De waarde is ongeldig.",
    customError: "De waarde is ongeldig.",
    invalidValue: "De waarde is ongeldig.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("nl", translations);
export default translations;
