import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Načítava sa…",
    noData: "Žiadne možnosti",
    results: (count, locale) => `Počet možností: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Úchyt na potiahnutie" },
  calendar: {
    previousMonth: "Predchádzajúci mesiac",
    previousYear: "Predchádzajúci rok",
    previousMultiYear: "Predchádzajúcich 24 rokov",
    nextMonth: "Nasledujúci mesiac",
    nextYear: "Nasledujúci rok",
    nextMultiYear: "Nasledujúcich 24 rokov",
    rangeStart: "Začiatok rozsahu",
    rangeEnd: "Koniec rozsahu",
    specialDate: "Špeciálny dátum",
  },
  combobox: { clear: "Vymazať" },
  dateField: { clear: "Vymazať", datepicker: "Otvoriť kalendár", timepicker: "Otvoriť výber času" },
  dateInput: {
    month: "Mesiac",
    day: "Deň",
    year: "Rok",
    hour: "Hodina",
    minute: "Minúta",
    second: "Sekunda",
    period: "Časť dňa",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Zadajte platný dátum.",
      rangeUnderflow: "Dátum je pred najskorším povoleným dátumom.",
      rangeOverflow: "Dátum je po najneskoršom povolenom dátume.",
      customError: "Dátum je v nedostupnom rozsahu.",
    },
    time: {
      typeMismatch: "Zadajte platný čas.",
      rangeUnderflow: "Čas je pred najskorším povoleným časom.",
      rangeOverflow: "Čas je po najneskoršom povolenom čase.",
      customError: "Čas je v nedostupnom rozsahu.",
    },
    datetime: {
      typeMismatch: "Zadajte platný dátum a čas.",
      rangeUnderflow: "Dátum a čas sú pred povoleným minimom.",
      rangeOverflow: "Dátum a čas sú po povolenom maxime.",
      customError: "Dátum a čas sú v nedostupnom rozsahu.",
    },
  },
  datepicker: { clear: "Vymazať", confirm: "OK", dismiss: "Zrušiť", label: "Vybrať dátum" },
  dialog: { close: "Zavrieť" },
  dropdown: { clear: "Vymazať" },
  inputChip: { remove: "Odstrániť" },
  maskedField: { clear: "Vymazať" },
  maskedFieldValidation: { incomplete: "Hodnota nie je úplná.", required: "Vyplňte toto pole." },
  numberField: { clear: "Vymazať", decrement: "Znížiť", increment: "Zvýšiť" },
  numberFieldValidation: {
    badInput: "Zadajte číslo.",
    precision: (precision, locale) =>
      `Maximálny počet desatinných miest: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Položiek na stránku:",
    all: "Všetky",
    firstPage: "Prvá stránka",
    previousPage: "Predchádzajúca stránka",
    nextPage: "Nasledujúca stránka",
    lastPage: "Posledná stránka",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} z ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} z ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Vymazať" },
  searchView: { clear: "Vymazať", close: "Zavrieť" },
  secret: { concealed: "Obsah je skrytý" },
  secretField: { hide: "Skryť tajný obsah", show: "Zobraziť tajný obsah" },
  select: { noData: "Žiadne možnosti" },
  slideGroup: { previousPage: "Predchádzajúca stránka", nextPage: "Nasledujúca stránka" },
  snackbar: { close: "Zavrieť" },
  splitPane: {
    resize: "Zmeniť veľkosť panelov",
    equal: "Panely sú rovnako veľké",
    leftCollapsed: "Ľavý panel je zbalený",
    rightCollapsed: "Pravý panel je zbalený",
    topCollapsed: "Horný panel je zbalený",
    bottomCollapsed: "Dolný panel je zbalený",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Ľavý panel: ${format.format(left / 100)}, pravý panel: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Horný panel: ${format.format(top / 100)}, dolný panel: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Vymazať", showPassword: "Zobraziť heslo", hidePassword: "Skryť heslo" },
  textarea: { clear: "Vymazať" },
  timepicker: {
    confirm: "OK",
    dismiss: "Zrušiť",
    dial: "Vybrať čas",
    input: "Upraviť čas",
    modeToggle: "Zmeniť režim zadávania",
  },
  timepickerInput: { hour: "Hodina", minute: "Minúta", second: "Sekunda", periodToggle: "Dopoludnia alebo popoludní" },
  validation: {
    valueMissing: "Toto pole je povinné.",
    typeMismatch: "Hodnota nemá správny formát.",
    patternMismatch: "Hodnota nezodpovedá požadovanému vzoru.",
    tooLong: "Hodnota je príliš dlhá.",
    tooShort: "Hodnota je príliš krátka.",
    rangeUnderflow: "Hodnota je príliš malá.",
    rangeOverflow: "Hodnota je príliš veľká.",
    stepMismatch: "Hodnota nezodpovedá platnému kroku.",
    badInput: "Hodnota nie je platná.",
    customError: "Hodnota nie je platná.",
    invalidValue: "Hodnota nie je platná.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("sk", translations);
export default translations;
