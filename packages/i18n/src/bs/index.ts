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
  dateField: { clear: "Očisti", datepicker: "Otvori kalendar", timepicker: "Otvori izbor vremena" },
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
      typeMismatch: "Unesite ispravan datum.",
      rangeUnderflow: "Datum je prije najranijeg dozvoljenog datuma.",
      rangeOverflow: "Datum je poslije najkasnijeg dozvoljenog datuma.",
      customError: "Datum je u nedostupnom rasponu.",
    },
    time: {
      typeMismatch: "Unesite ispravno vrijeme.",
      rangeUnderflow: "Vrijeme je prije najranijeg dozvoljenog vremena.",
      rangeOverflow: "Vrijeme je poslije najkasnijeg dozvoljenog vremena.",
      customError: "Vrijeme je u nedostupnom rasponu.",
    },
    datetime: {
      typeMismatch: "Unesite ispravan datum i vrijeme.",
      rangeUnderflow: "Datum i vrijeme su prije dozvoljenog minimuma.",
      rangeOverflow: "Datum i vrijeme su poslije dozvoljenog maksimuma.",
      customError: "Datum i vrijeme su u nedostupnom rasponu.",
    },
  },
  datepicker: { clear: "Očisti", confirm: "U redu", dismiss: "Otkaži", label: "Izaberi datum" },
  dialog: { close: "Zatvori" },
  dropdown: { clear: "Očisti" },
  inputChip: { remove: "Ukloni" },
  maskedField: { clear: "Očisti" },
  maskedFieldValidation: { incomplete: "Vrijednost je nepotpuna.", required: "Popunite ovo polje." },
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
    resize: "Promijeni veličinu panela",
    equal: "Paneli su jednake veličine",
    leftCollapsed: "Lijevi panel je skupljen",
    rightCollapsed: "Desni panel je skupljen",
    topCollapsed: "Gornji panel je skupljen",
    bottomCollapsed: "Donji panel je skupljen",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Lijevi panel: ${format.format(left / 100)}, desni panel: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Gornji panel: ${format.format(top / 100)}, donji panel: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Očisti", showPassword: "Prikaži lozinku", hidePassword: "Sakrij lozinku" },
  textarea: { clear: "Očisti" },
  timepicker: {
    confirm: "U redu",
    dismiss: "Otkaži",
    dial: "Izaberi vrijeme",
    input: "Uredi vrijeme",
    modeToggle: "Promijeni način unosa",
  },
  timepickerInput: { hour: "Sat", minute: "Minuta", second: "Sekunda", periodToggle: "Prije ili poslije podne" },
  validation: {
    valueMissing: "Ovo polje je obavezno.",
    typeMismatch: "Vrijednost nije u ispravnom formatu.",
    patternMismatch: "Vrijednost ne odgovara traženom obrascu.",
    tooLong: "Vrijednost je preduga.",
    tooShort: "Vrijednost je prekratka.",
    rangeUnderflow: "Vrijednost je premala.",
    rangeOverflow: "Vrijednost je prevelika.",
    stepMismatch: "Vrijednost ne odgovara dozvoljenom koraku.",
    badInput: "Vrijednost nije ispravna.",
    customError: "Vrijednost nije ispravna.",
    invalidValue: "Vrijednost nije ispravna.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };
registerTranslations("bs", translations);
export default translations;
