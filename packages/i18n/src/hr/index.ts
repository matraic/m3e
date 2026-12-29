import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Učitavanje…",
    noData: "Nema opcija",
    results: (count, locale) => `Broj opcija: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Ručka za povlačenje" },
  calendar: {
    previousMonth: "Prethodni mjesec",
    previousYear: "Prethodna godina",
    previousMultiYear: "Prethodne 24 godine",
    nextMonth: "Sljedeći mjesec",
    nextYear: "Sljedeća godina",
    nextMultiYear: "Sljedeće 24 godine",
    rangeStart: "Početak raspona",
    rangeEnd: "Kraj raspona",
    specialDate: "Poseban datum",
  },
  combobox: { clear: "Očisti" },
  dateField: { clear: "Očisti", datepicker: "Otvori kalendar", timepicker: "Otvori odabir vremena" },
  dateInput: {
    month: "Mjesec",
    day: "Dan",
    year: "Godina",
    hour: "Sat",
    minute: "Minuta",
    second: "Sekunda",
    period: "Dio dana",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Unesite valjan datum.",
      rangeUnderflow: "Datum je prije najranijeg dopuštenog datuma.",
      rangeOverflow: "Datum je nakon najkasnijeg dopuštenog datuma.",
      customError: "Datum je u nedostupnom rasponu.",
    },
    time: {
      typeMismatch: "Unesite valjano vrijeme.",
      rangeUnderflow: "Vrijeme je prije najranijeg dopuštenog vremena.",
      rangeOverflow: "Vrijeme je nakon najkasnijeg dopuštenog vremena.",
      customError: "Vrijeme je u nedostupnom rasponu.",
    },
    datetime: {
      typeMismatch: "Unesite valjan datum i vrijeme.",
      rangeUnderflow: "Datum i vrijeme su prije dopuštenog minimuma.",
      rangeOverflow: "Datum i vrijeme su nakon dopuštenog maksimuma.",
      customError: "Datum i vrijeme su u nedostupnom rasponu.",
    },
  },
  datepicker: { clear: "Očisti", confirm: "U redu", dismiss: "Odustani", label: "Odaberi datum" },
  dialog: { close: "Zatvori" },
  dropdown: { clear: "Očisti" },
  inputChip: { remove: "Ukloni" },
  maskedField: { clear: "Očisti" },
  maskedFieldValidation: { incomplete: "Vrijednost je nepotpuna.", required: "Ispunite ovo polje." },
  numberField: { clear: "Očisti", decrement: "Smanji", increment: "Povećaj" },
  numberFieldValidation: {
    badInput: "Unesite broj.",
    precision: (precision, locale) =>
      `Najveći broj decimalnih mjesta: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Stavki po stranici:",
    all: "Sve",
    firstPage: "Prva stranica",
    previousPage: "Prethodna stranica",
    nextPage: "Sljedeća stranica",
    lastPage: "Posljednja stranica",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} od ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} od ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Očisti" },
  searchView: { clear: "Očisti", close: "Zatvori" },
  secret: { concealed: "Sadržaj je skriven" },
  secretField: { hide: "Sakrij tajni sadržaj", show: "Prikaži tajni sadržaj" },
  select: { noData: "Nema opcija" },
  slideGroup: { previousPage: "Prethodna stranica", nextPage: "Sljedeća stranica" },
  snackbar: { close: "Zatvori" },
  splitPane: {
    resize: "Promijeni veličinu ploča",
    equal: "Ploče su jednake veličine",
    leftCollapsed: "Lijeva ploča je sažeta",
    rightCollapsed: "Desna ploča je sažeta",
    topCollapsed: "Gornja ploča je sažeta",
    bottomCollapsed: "Donja ploča je sažeta",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Lijeva ploča: ${format.format(left / 100)}, desna ploča: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Gornja ploča: ${format.format(top / 100)}, donja ploča: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Očisti", showPassword: "Prikaži lozinku", hidePassword: "Sakrij lozinku" },
  textarea: { clear: "Očisti" },
  timepicker: {
    confirm: "U redu",
    dismiss: "Odustani",
    dial: "Odaberi vrijeme",
    input: "Uredi vrijeme",
    modeToggle: "Promijeni način unosa",
  },
  timepickerInput: { hour: "Sat", minute: "Minuta", second: "Sekunda", periodToggle: "Prije ili poslije podne" },
  validation: {
    valueMissing: "Ovo polje je obavezno.",
    typeMismatch: "Vrijednost nije u ispravnom obliku.",
    patternMismatch: "Vrijednost ne odgovara potrebnom uzorku.",
    tooLong: "Vrijednost je predugačka.",
    tooShort: "Vrijednost je prekratka.",
    rangeUnderflow: "Vrijednost je premala.",
    rangeOverflow: "Vrijednost je prevelika.",
    stepMismatch: "Vrijednost ne odgovara valjanom koraku.",
    badInput: "Vrijednost nije valjana.",
    customError: "Vrijednost nije valjana.",
    invalidValue: "Vrijednost nije valjana.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("hr", translations);
export default translations;
