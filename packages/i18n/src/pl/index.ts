import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Ładowanie…",
    noData: "Brak opcji",
    results: (count, locale) => {
      const category = new Intl.PluralRules(locale).select(count);
      const label = category === "one" ? "opcja" : category === "few" ? "opcje" : "opcji";
      return `${new Intl.NumberFormat(locale).format(count)} ${label}`;
    },
  },
  bottomSheet: { handle: "Uchwyt do przeciągania" },
  calendar: {
    previousMonth: "Poprzedni miesiąc",
    previousYear: "Poprzedni rok",
    previousMultiYear: "Poprzednie 24 lata",
    nextMonth: "Następny miesiąc",
    nextYear: "Następny rok",
    nextMultiYear: "Następne 24 lata",
    rangeStart: "Początek zakresu",
    rangeEnd: "Koniec zakresu",
    specialDate: "Data specjalna",
  },
  combobox: { clear: "Wyczyść" },
  dateField: { clear: "Wyczyść", datepicker: "Otwórz kalendarz", timepicker: "Otwórz wybór czasu" },
  dateInput: {
    month: "Miesiąc",
    day: "Dzień",
    year: "Rok",
    hour: "Godzina",
    minute: "Minuta",
    second: "Sekunda",
    period: "Pora dnia",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Wprowadź prawidłową datę.",
      rangeUnderflow: "Data jest wcześniejsza niż minimalna dozwolona data.",
      rangeOverflow: "Data jest późniejsza niż maksymalna dozwolona data.",
      customError: "Data znajduje się w niedostępnym zakresie.",
    },
    time: {
      typeMismatch: "Wprowadź prawidłową godzinę.",
      rangeUnderflow: "Godzina jest wcześniejsza niż minimalna dozwolona godzina.",
      rangeOverflow: "Godzina jest późniejsza niż maksymalna dozwolona godzina.",
      customError: "Godzina znajduje się w niedostępnym zakresie.",
    },
    datetime: {
      typeMismatch: "Wprowadź prawidłową datę i godzinę.",
      rangeUnderflow: "Data i godzina są wcześniejsze niż dozwolony początek.",
      rangeOverflow: "Data i godzina są późniejsze niż dozwolony koniec.",
      customError: "Data i godzina znajdują się w niedostępnym zakresie.",
    },
  },
  datepicker: { clear: "Wyczyść", confirm: "OK", dismiss: "Anuluj", label: "Wybierz datę" },
  dialog: { close: "Zamknij" },
  dropdown: { clear: "Wyczyść" },
  inputChip: { remove: "Usuń" },
  maskedField: { clear: "Wyczyść" },
  maskedFieldValidation: { incomplete: "Wartość jest niekompletna.", required: "Wypełnij to pole." },
  numberField: { clear: "Wyczyść", decrement: "Zmniejsz", increment: "Zwiększ" },
  numberFieldValidation: {
    badInput: "Wprowadź liczbę.",
    precision: (precision, locale) =>
      `Maksymalna liczba cyfr po przecinku: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Elementy na stronie:",
    all: "Wszystkie",
    firstPage: "Pierwsza strona",
    previousPage: "Poprzednia strona",
    nextPage: "Następna strona",
    lastPage: "Ostatnia strona",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} z ${format.format(length)}`
        : `${format.format(start)} – ${format.format(end)} z ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Wyczyść" },
  searchView: { clear: "Wyczyść", close: "Zamknij" },
  secret: { concealed: "Treść ukryta" },
  secretField: { hide: "Ukryj poufną treść", show: "Pokaż poufną treść" },
  select: { noData: "Brak opcji" },
  slideGroup: { previousPage: "Poprzednia strona", nextPage: "Następna strona" },
  snackbar: { close: "Zamknij" },
  splitPane: {
    resize: "Zmień rozmiar paneli",
    equal: "Panele mają ten sam rozmiar",
    leftCollapsed: "Lewy panel zwinięty",
    rightCollapsed: "Prawy panel zwinięty",
    topCollapsed: "Górny panel zwinięty",
    bottomCollapsed: "Dolny panel zwinięty",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Lewy panel: ${format.format(left / 100)}, prawy panel: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Górny panel: ${format.format(top / 100)}, dolny panel: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Wyczyść", showPassword: "Pokaż hasło", hidePassword: "Ukryj hasło" },
  textarea: { clear: "Wyczyść" },
  timepicker: {
    confirm: "OK",
    dismiss: "Anuluj",
    dial: "Wybierz godzinę",
    input: "Edytuj godzinę",
    modeToggle: "Zmień tryb wprowadzania",
  },
  timepickerInput: { hour: "Godzina", minute: "Minuta", second: "Sekunda", periodToggle: "AM lub PM" },
  validation: {
    valueMissing: "To pole jest wymagane.",
    typeMismatch: "Wartość ma nieprawidłowy format.",
    patternMismatch: "Wartość nie odpowiada wymaganemu wzorcowi.",
    tooLong: "Wartość jest zbyt długa.",
    tooShort: "Wartość jest zbyt krótka.",
    rangeUnderflow: "Wartość jest zbyt mała.",
    rangeOverflow: "Wartość jest zbyt duża.",
    stepMismatch: "Wartość nie odpowiada dozwolonemu krokowi.",
    badInput: "Wartość jest nieprawidłowa.",
    customError: "Wartość jest nieprawidłowa.",
    invalidValue: "Wartość jest nieprawidłowa.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("pl", translations);
export default translations;
