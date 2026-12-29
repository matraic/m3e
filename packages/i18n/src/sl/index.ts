import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Nalaganje…",
    noData: "Ni možnosti",
    results: (count, locale) => `Število možnosti: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Ročica za vlečenje" },
  calendar: {
    previousMonth: "Prejšnji mesec",
    previousYear: "Prejšnje leto",
    previousMultiYear: "Prejšnjih 24 let",
    nextMonth: "Naslednji mesec",
    nextYear: "Naslednje leto",
    nextMultiYear: "Naslednjih 24 let",
    rangeStart: "Začetek obdobja",
    rangeEnd: "Konec obdobja",
    specialDate: "Poseben datum",
  },
  combobox: { clear: "Počisti" },
  dateField: { clear: "Počisti", datepicker: "Odpri koledar", timepicker: "Odpri izbiro časa" },
  dateInput: {
    month: "Mesec",
    day: "Dan",
    year: "Leto",
    hour: "Ura",
    minute: "Minuta",
    second: "Sekunda",
    period: "Del dneva",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Vnesite veljaven datum.",
      rangeUnderflow: "Datum je pred najzgodnejšim dovoljenim datumom.",
      rangeOverflow: "Datum je po najpoznejšem dovoljenem datumu.",
      customError: "Datum je v nedosegljivem obdobju.",
    },
    time: {
      typeMismatch: "Vnesite veljaven čas.",
      rangeUnderflow: "Čas je pred najzgodnejšim dovoljenim časom.",
      rangeOverflow: "Čas je po najpoznejšem dovoljenem času.",
      customError: "Čas je v nedosegljivem obdobju.",
    },
    datetime: {
      typeMismatch: "Vnesite veljavna datum in čas.",
      rangeUnderflow: "Datum in čas sta pred dovoljeno spodnjo mejo.",
      rangeOverflow: "Datum in čas sta po dovoljeni zgornji meji.",
      customError: "Datum in čas sta v nedosegljivem obdobju.",
    },
  },
  datepicker: { clear: "Počisti", confirm: "V redu", dismiss: "Prekliči", label: "Izberi datum" },
  dialog: { close: "Zapri" },
  dropdown: { clear: "Počisti" },
  inputChip: { remove: "Odstrani" },
  maskedField: { clear: "Počisti" },
  maskedFieldValidation: { incomplete: "Vrednost ni popolna.", required: "Izpolnite to polje." },
  numberField: { clear: "Počisti", decrement: "Zmanjšaj", increment: "Povečaj" },
  numberFieldValidation: {
    badInput: "Vnesite število.",
    precision: (precision, locale) =>
      `Največje število decimalnih mest: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Elementov na stran:",
    all: "Vsi",
    firstPage: "Prva stran",
    previousPage: "Prejšnja stran",
    nextPage: "Naslednja stran",
    lastPage: "Zadnja stran",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} od ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} od ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Počisti" },
  searchView: { clear: "Počisti", close: "Zapri" },
  secret: { concealed: "Vsebina je skrita" },
  secretField: { hide: "Skrij skrivno vsebino", show: "Prikaži skrivno vsebino" },
  select: { noData: "Ni možnosti" },
  slideGroup: { previousPage: "Prejšnja stran", nextPage: "Naslednja stran" },
  snackbar: { close: "Zapri" },
  splitPane: {
    resize: "Spremeni velikost podoken",
    equal: "Podokni sta enako veliki",
    leftCollapsed: "Levo podokno je strnjeno",
    rightCollapsed: "Desno podokno je strnjeno",
    topCollapsed: "Zgornje podokno je strnjeno",
    bottomCollapsed: "Spodnje podokno je strnjeno",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Levo podokno: ${format.format(left / 100)}, desno podokno: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Zgornje podokno: ${format.format(top / 100)}, spodnje podokno: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Počisti", showPassword: "Prikaži geslo", hidePassword: "Skrij geslo" },
  textarea: { clear: "Počisti" },
  timepicker: {
    confirm: "V redu",
    dismiss: "Prekliči",
    dial: "Izberi čas",
    input: "Uredi čas",
    modeToggle: "Spremeni način vnosa",
  },
  timepickerInput: { hour: "Ura", minute: "Minuta", second: "Sekunda", periodToggle: "Dopoldne ali popoldne" },
  validation: {
    valueMissing: "To polje je obvezno.",
    typeMismatch: "Vrednost ni v pravilni obliki.",
    patternMismatch: "Vrednost se ne ujema z zahtevanim vzorcem.",
    tooLong: "Vrednost je predolga.",
    tooShort: "Vrednost je prekratka.",
    rangeUnderflow: "Vrednost je premajhna.",
    rangeOverflow: "Vrednost je prevelika.",
    stepMismatch: "Vrednost ne ustreza veljavnemu koraku.",
    badInput: "Vrednost ni veljavna.",
    customError: "Vrednost ni veljavna.",
    invalidValue: "Vrednost ni veljavna.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };
registerTranslations("sl", translations);
export default translations;
