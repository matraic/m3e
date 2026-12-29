import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Načítání…",
    noData: "Žádné možnosti",
    results: (count, locale) => `Počet možností: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Úchyt pro přetažení" },
  calendar: {
    previousMonth: "Předchozí měsíc",
    previousYear: "Předchozí rok",
    previousMultiYear: "Předchozích 24 let",
    nextMonth: "Další měsíc",
    nextYear: "Další rok",
    nextMultiYear: "Dalších 24 let",
    rangeStart: "Začátek rozsahu",
    rangeEnd: "Konec rozsahu",
    specialDate: "Významné datum",
  },
  combobox: { clear: "Vymazat" },
  dateField: { clear: "Vymazat", datepicker: "Otevřít kalendář", timepicker: "Otevřít výběr času" },
  dateInput: {
    month: "Měsíc",
    day: "Den",
    year: "Rok",
    hour: "Hodina",
    minute: "Minuta",
    second: "Sekunda",
    period: "Část dne",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Zadejte platné datum.",
      rangeUnderflow: "Datum je před nejdřívějším povoleným datem.",
      rangeOverflow: "Datum je po nejpozdějším povoleném datu.",
      customError: "Datum je v nedostupném rozsahu.",
    },
    time: {
      typeMismatch: "Zadejte platný čas.",
      rangeUnderflow: "Čas je před nejdřívějším povoleným časem.",
      rangeOverflow: "Čas je po nejpozdějším povoleném čase.",
      customError: "Čas je v nedostupném rozsahu.",
    },
    datetime: {
      typeMismatch: "Zadejte platné datum a čas.",
      rangeUnderflow: "Datum a čas jsou před povoleným minimem.",
      rangeOverflow: "Datum a čas jsou po povoleném maximu.",
      customError: "Datum a čas jsou v nedostupném rozsahu.",
    },
  },
  datepicker: { clear: "Vymazat", confirm: "OK", dismiss: "Zrušit", label: "Vybrat datum" },
  dialog: { close: "Zavřít" },
  dropdown: { clear: "Vymazat" },
  inputChip: { remove: "Odebrat" },
  maskedField: { clear: "Vymazat" },
  maskedFieldValidation: { incomplete: "Hodnota není úplná.", required: "Vyplňte toto pole." },
  numberField: { clear: "Vymazat", decrement: "Snížit", increment: "Zvýšit" },
  numberFieldValidation: {
    badInput: "Zadejte číslo.",
    precision: (precision, locale) =>
      `Maximální počet desetinných míst: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Položek na stránku:",
    all: "Vše",
    firstPage: "První stránka",
    previousPage: "Předchozí stránka",
    nextPage: "Další stránka",
    lastPage: "Poslední stránka",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} z ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} z ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Vymazat" },
  searchView: { clear: "Vymazat", close: "Zavřít" },
  secret: { concealed: "Obsah je skrytý" },
  secretField: { hide: "Skrýt tajný obsah", show: "Zobrazit tajný obsah" },
  select: { noData: "Žádné možnosti" },
  slideGroup: { previousPage: "Předchozí stránka", nextPage: "Další stránka" },
  snackbar: { close: "Zavřít" },
  splitPane: {
    resize: "Změnit velikost panelů",
    equal: "Panely jsou stejně velké",
    leftCollapsed: "Levý panel je sbalený",
    rightCollapsed: "Pravý panel je sbalený",
    topCollapsed: "Horní panel je sbalený",
    bottomCollapsed: "Dolní panel je sbalený",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Levý panel: ${format.format(left / 100)}, pravý panel: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Horní panel: ${format.format(top / 100)}, dolní panel: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Vymazat", showPassword: "Zobrazit heslo", hidePassword: "Skrýt heslo" },
  textarea: { clear: "Vymazat" },
  timepicker: {
    confirm: "OK",
    dismiss: "Zrušit",
    dial: "Vybrat čas",
    input: "Upravit čas",
    modeToggle: "Změnit režim zadávání",
  },
  timepickerInput: { hour: "Hodina", minute: "Minuta", second: "Sekunda", periodToggle: "Dopoledne nebo odpoledne" },
  validation: {
    valueMissing: "Toto pole je povinné.",
    typeMismatch: "Hodnota nemá správný formát.",
    patternMismatch: "Hodnota neodpovídá požadovanému vzoru.",
    tooLong: "Hodnota je příliš dlouhá.",
    tooShort: "Hodnota je příliš krátká.",
    rangeUnderflow: "Hodnota je příliš malá.",
    rangeOverflow: "Hodnota je příliš velká.",
    stepMismatch: "Hodnota neodpovídá platnému kroku.",
    badInput: "Hodnota není platná.",
    customError: "Hodnota není platná.",
    invalidValue: "Hodnota není platná.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("cs", translations);
export default translations;
