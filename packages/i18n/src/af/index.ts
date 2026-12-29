import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Laai tans…",
    noData: "Geen opsies nie",
    results: (count, locale) => `Aantal opsies: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Sleephandvatsel" },
  calendar: {
    previousMonth: "Vorige maand",
    previousYear: "Vorige jaar",
    previousMultiYear: "Vorige 24 jaar",
    nextMonth: "Volgende maand",
    nextYear: "Volgende jaar",
    nextMultiYear: "Volgende 24 jaar",
    rangeStart: "Begin van reeks",
    rangeEnd: "Einde van reeks",
    specialDate: "Spesiale datum",
  },
  combobox: { clear: "Maak skoon" },
  dateField: { clear: "Maak skoon", datepicker: "Maak kalender oop", timepicker: "Maak tydkieser oop" },
  dateInput: {
    month: "Maand",
    day: "Dag",
    year: "Jaar",
    hour: "Uur",
    minute: "Minuut",
    second: "Sekonde",
    period: "Tydperk",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Voer 'n geldige datum in.",
      rangeUnderflow: "Die datum is voor die vroegste toegelate datum.",
      rangeOverflow: "Die datum is ná die jongste toegelate datum.",
      customError: "Die datum val in 'n onbeskikbare reeks.",
    },
    time: {
      typeMismatch: "Voer 'n geldige tyd in.",
      rangeUnderflow: "Die tyd is voor die vroegste toegelate tyd.",
      rangeOverflow: "Die tyd is ná die jongste toegelate tyd.",
      customError: "Die tyd val in 'n onbeskikbare reeks.",
    },
    datetime: {
      typeMismatch: "Voer 'n geldige datum en tyd in.",
      rangeUnderflow: "Die datum en tyd is voor die vroegste toegelate tydstip.",
      rangeOverflow: "Die datum en tyd is ná die jongste toegelate tydstip.",
      customError: "Die datum en tyd val in 'n onbeskikbare reeks.",
    },
  },
  datepicker: { clear: "Maak skoon", confirm: "OK", dismiss: "Kanselleer", label: "Kies datum" },
  dialog: { close: "Maak toe" },
  dropdown: { clear: "Maak skoon" },
  inputChip: { remove: "Verwyder" },
  maskedField: { clear: "Maak skoon" },
  maskedFieldValidation: { incomplete: "Die waarde is onvolledig.", required: "Vul hierdie veld in." },
  numberField: { clear: "Maak skoon", decrement: "Verminder", increment: "Vermeerder" },
  numberFieldValidation: {
    badInput: "Voer 'n getal in.",
    precision: (precision, locale) =>
      `Maksimum aantal desimale plekke: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Items per bladsy:",
    all: "Almal",
    firstPage: "Eerste bladsy",
    previousPage: "Vorige bladsy",
    nextPage: "Volgende bladsy",
    lastPage: "Laaste bladsy",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} van ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} van ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Maak skoon" },
  searchView: { clear: "Maak skoon", close: "Maak toe" },
  secret: { concealed: "Inhoud versteek" },
  secretField: { hide: "Versteek geheime inhoud", show: "Wys geheime inhoud" },
  select: { noData: "Geen opsies nie" },
  slideGroup: { previousPage: "Vorige bladsy", nextPage: "Volgende bladsy" },
  snackbar: { close: "Maak toe" },
  splitPane: {
    resize: "Verander grootte van panele",
    equal: "Panele is ewe groot",
    leftCollapsed: "Linkerpaneel ingevou",
    rightCollapsed: "Regterpaneel ingevou",
    topCollapsed: "Boonste paneel ingevou",
    bottomCollapsed: "Onderste paneel ingevou",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Linkerpaneel: ${format.format(left / 100)}, regterpaneel: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Boonste paneel: ${format.format(top / 100)}, onderste paneel: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Maak skoon", showPassword: "Wys wagwoord", hidePassword: "Versteek wagwoord" },
  textarea: { clear: "Maak skoon" },
  timepicker: {
    confirm: "OK",
    dismiss: "Kanselleer",
    dial: "Kies tyd",
    input: "Wysig tyd",
    modeToggle: "Verander invoermodus",
  },
  timepickerInput: { hour: "Uur", minute: "Minuut", second: "Sekonde", periodToggle: "VM of NM" },
  validation: {
    valueMissing: "Hierdie veld is verpligtend.",
    typeMismatch: "Die waarde is nie in die korrekte formaat nie.",
    patternMismatch: "Die waarde stem nie ooreen met die vereiste patroon nie.",
    tooLong: "Die waarde is te lank.",
    tooShort: "Die waarde is te kort.",
    rangeUnderflow: "Die waarde is te klein.",
    rangeOverflow: "Die waarde is te groot.",
    stepMismatch: "Die waarde stem nie ooreen met 'n geldige stapgrootte nie.",
    badInput: "Die waarde is ongeldig.",
    customError: "Die waarde is ongeldig.",
    invalidValue: "Die waarde is ongeldig.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("af", translations);
export default translations;
