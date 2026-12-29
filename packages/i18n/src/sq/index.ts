import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Duke ngarkuar…",
    noData: "Nuk ka opsione",
    results: (count, locale) => `Numri i opsioneve: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Doreza e tërheqjes" },
  calendar: {
    previousMonth: "Muaji i mëparshëm",
    previousYear: "Viti i mëparshëm",
    previousMultiYear: "24 vitet e mëparshme",
    nextMonth: "Muaji tjetër",
    nextYear: "Viti tjetër",
    nextMultiYear: "24 vitet e ardhshme",
    rangeStart: "Fillimi i intervalit",
    rangeEnd: "Fundi i intervalit",
    specialDate: "Datë e veçantë",
  },
  combobox: { clear: "Pastro" },
  dateField: { clear: "Pastro", datepicker: "Hap kalendarin", timepicker: "Hap zgjedhësin e orës" },
  dateInput: {
    month: "Muaji",
    day: "Dita",
    year: "Viti",
    hour: "Ora",
    minute: "Minuta",
    second: "Sekonda",
    period: "Periudha",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Vendosni një datë të vlefshme.",
      rangeUnderflow: "Data është para datës më të hershme të lejuar.",
      rangeOverflow: "Data është pas datës më të vonshme të lejuar.",
      customError: "Data është në një interval të padisponueshëm.",
    },
    time: {
      typeMismatch: "Vendosni një orë të vlefshme.",
      rangeUnderflow: "Ora është para orës më të hershme të lejuar.",
      rangeOverflow: "Ora është pas orës më të vonshme të lejuar.",
      customError: "Ora është në një interval të padisponueshëm.",
    },
    datetime: {
      typeMismatch: "Vendosni një datë dhe orë të vlefshme.",
      rangeUnderflow: "Data dhe ora janë para kufirit minimal.",
      rangeOverflow: "Data dhe ora janë pas kufirit maksimal.",
      customError: "Data dhe ora janë në një interval të padisponueshëm.",
    },
  },
  datepicker: { clear: "Pastro", confirm: "Në rregull", dismiss: "Anulo", label: "Zgjidh datën" },
  dialog: { close: "Mbyll" },
  dropdown: { clear: "Pastro" },
  inputChip: { remove: "Hiq" },
  maskedField: { clear: "Pastro" },
  maskedFieldValidation: { incomplete: "Vlera është e paplotë.", required: "Plotësoni këtë fushë." },
  numberField: { clear: "Pastro", decrement: "Zvogëlo", increment: "Rrit" },
  numberFieldValidation: {
    badInput: "Vendosni një numër.",
    precision: (precision, locale) =>
      `Numri maksimal i shifrave dhjetore: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Elemente për faqe:",
    all: "Të gjitha",
    firstPage: "Faqja e parë",
    previousPage: "Faqja e mëparshme",
    nextPage: "Faqja tjetër",
    lastPage: "Faqja e fundit",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} nga ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} nga ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Pastro" },
  searchView: { clear: "Pastro", close: "Mbyll" },
  secret: { concealed: "Përmbajtja është e fshehur" },
  secretField: { hide: "Fshih përmbajtjen sekrete", show: "Shfaq përmbajtjen sekrete" },
  select: { noData: "Nuk ka opsione" },
  slideGroup: { previousPage: "Faqja e mëparshme", nextPage: "Faqja tjetër" },
  snackbar: { close: "Mbyll" },
  splitPane: {
    resize: "Ndrysho madhësinë e paneleve",
    equal: "Panelet kanë madhësi të njëjtë",
    leftCollapsed: "Paneli i majtë është i palosur",
    rightCollapsed: "Paneli i djathtë është i palosur",
    topCollapsed: "Paneli i sipërm është i palosur",
    bottomCollapsed: "Paneli i poshtëm është i palosur",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Paneli i majtë: ${format.format(left / 100)}, paneli i djathtë: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Paneli i sipërm: ${format.format(top / 100)}, paneli i poshtëm: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Pastro", showPassword: "Shfaq fjalëkalimin", hidePassword: "Fshih fjalëkalimin" },
  textarea: { clear: "Pastro" },
  timepicker: {
    confirm: "Në rregull",
    dismiss: "Anulo",
    dial: "Zgjidh orën",
    input: "Ndrysho orën",
    modeToggle: "Ndrysho mënyrën e futjes",
  },
  timepickerInput: { hour: "Ora", minute: "Minuta", second: "Sekonda", periodToggle: "Paradite ose pasdite" },
  validation: {
    valueMissing: "Kjo fushë është e detyrueshme.",
    typeMismatch: "Vlera nuk është në formatin e duhur.",
    patternMismatch: "Vlera nuk përputhet me modelin e kërkuar.",
    tooLong: "Vlera është tepër e gjatë.",
    tooShort: "Vlera është tepër e shkurtër.",
    rangeUnderflow: "Vlera është tepër e vogël.",
    rangeOverflow: "Vlera është tepër e madhe.",
    stepMismatch: "Vlera nuk përputhet me një hap të vlefshëm.",
    badInput: "Vlera është e pavlefshme.",
    customError: "Vlera është e pavlefshme.",
    invalidValue: "Vlera është e pavlefshme.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };
registerTranslations("sq", translations);
export default translations;
