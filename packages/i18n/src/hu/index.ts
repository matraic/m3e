import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Betöltés…",
    noData: "Nincs választható elem",
    results: (count, locale) => `Választható elemek száma: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Húzófogantyú" },
  calendar: {
    previousMonth: "Előző hónap",
    previousYear: "Előző év",
    previousMultiYear: "Előző 24 év",
    nextMonth: "Következő hónap",
    nextYear: "Következő év",
    nextMultiYear: "Következő 24 év",
    rangeStart: "Tartomány kezdete",
    rangeEnd: "Tartomány vége",
    specialDate: "Különleges dátum",
  },
  combobox: { clear: "Törlés" },
  dateField: { clear: "Törlés", datepicker: "Naptár megnyitása", timepicker: "Időválasztó megnyitása" },
  dateInput: {
    month: "Hónap",
    day: "Nap",
    year: "Év",
    hour: "Óra",
    minute: "Perc",
    second: "Másodperc",
    period: "Napszak",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Adjon meg érvényes dátumot.",
      rangeUnderflow: "A dátum korábbi a megengedett legkorábbi dátumnál.",
      rangeOverflow: "A dátum későbbi a megengedett legkésőbbi dátumnál.",
      customError: "A dátum nem elérhető tartományba esik.",
    },
    time: {
      typeMismatch: "Adjon meg érvényes időpontot.",
      rangeUnderflow: "Az időpont korábbi a megengedett legkorábbi időpontnál.",
      rangeOverflow: "Az időpont későbbi a megengedett legkésőbbi időpontnál.",
      customError: "Az időpont nem elérhető tartományba esik.",
    },
    datetime: {
      typeMismatch: "Adjon meg érvényes dátumot és időpontot.",
      rangeUnderflow: "A dátum és időpont a megengedett minimum előtt van.",
      rangeOverflow: "A dátum és időpont a megengedett maximum után van.",
      customError: "A dátum és időpont nem elérhető tartományba esik.",
    },
  },
  datepicker: { clear: "Törlés", confirm: "OK", dismiss: "Mégse", label: "Dátum kiválasztása" },
  dialog: { close: "Bezárás" },
  dropdown: { clear: "Törlés" },
  inputChip: { remove: "Eltávolítás" },
  maskedField: { clear: "Törlés" },
  maskedFieldValidation: { incomplete: "Az érték hiányos.", required: "Töltse ki ezt a mezőt." },
  numberField: { clear: "Törlés", decrement: "Csökkentés", increment: "Növelés" },
  numberFieldValidation: {
    badInput: "Adjon meg egy számot.",
    precision: (precision, locale) =>
      `A tizedesjegyek maximális száma: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Elemek oldalanként:",
    all: "Összes",
    firstPage: "Első oldal",
    previousPage: "Előző oldal",
    nextPage: "Következő oldal",
    lastPage: "Utolsó oldal",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} / ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} / ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Törlés" },
  searchView: { clear: "Törlés", close: "Bezárás" },
  secret: { concealed: "A tartalom rejtett" },
  secretField: { hide: "Titkos tartalom elrejtése", show: "Titkos tartalom megjelenítése" },
  select: { noData: "Nincs választható elem" },
  slideGroup: { previousPage: "Előző oldal", nextPage: "Következő oldal" },
  snackbar: { close: "Bezárás" },
  splitPane: {
    resize: "Panelek átméretezése",
    equal: "A panelek egyforma méretűek",
    leftCollapsed: "A bal oldali panel összecsukva",
    rightCollapsed: "A jobb oldali panel összecsukva",
    topCollapsed: "A felső panel összecsukva",
    bottomCollapsed: "Az alsó panel összecsukva",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Bal oldali panel: ${format.format(left / 100)}, jobb oldali panel: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Felső panel: ${format.format(top / 100)}, alsó panel: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Törlés", showPassword: "Jelszó megjelenítése", hidePassword: "Jelszó elrejtése" },
  textarea: { clear: "Törlés" },
  timepicker: {
    confirm: "OK",
    dismiss: "Mégse",
    dial: "Idő kiválasztása",
    input: "Idő módosítása",
    modeToggle: "Beviteli mód váltása",
  },
  timepickerInput: { hour: "Óra", minute: "Perc", second: "Másodperc", periodToggle: "Délelőtt vagy délután" },
  validation: {
    valueMissing: "Ezt a mezőt kötelező kitölteni.",
    typeMismatch: "Az érték formátuma nem megfelelő.",
    patternMismatch: "Az érték nem felel meg a megadott mintának.",
    tooLong: "Az érték túl hosszú.",
    tooShort: "Az érték túl rövid.",
    rangeUnderflow: "Az érték túl kicsi.",
    rangeOverflow: "Az érték túl nagy.",
    stepMismatch: "Az érték nem felel meg érvényes lépésköznek.",
    badInput: "Az érték érvénytelen.",
    customError: "Az érték érvénytelen.",
    invalidValue: "Az érték érvénytelen.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("hu", translations);
export default translations;
