import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Läser in…",
    noData: "Inga alternativ",
    results: (count, locale) => `${new Intl.NumberFormat(locale).format(count)} alternativ`,
  },
  bottomSheet: { handle: "Draghandtag" },
  calendar: {
    previousMonth: "Föregående månad",
    previousYear: "Föregående år",
    previousMultiYear: "Föregående 24 år",
    nextMonth: "Nästa månad",
    nextYear: "Nästa år",
    nextMultiYear: "Nästa 24 år",
    rangeStart: "Periodens början",
    rangeEnd: "Periodens slut",
    specialDate: "Särskilt datum",
  },
  combobox: { clear: "Rensa" },
  dateField: { clear: "Rensa", datepicker: "Öppna kalender", timepicker: "Öppna tidsväljare" },
  dateInput: {
    month: "Månad",
    day: "Dag",
    year: "År",
    hour: "Timme",
    minute: "Minut",
    second: "Sekund",
    period: "Tidsperiod",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Ange ett giltigt datum.",
      rangeUnderflow: "Datumet är tidigare än det tidigaste tillåtna datumet.",
      rangeOverflow: "Datumet är senare än det senaste tillåtna datumet.",
      customError: "Datumet ligger inom ett otillgängligt intervall.",
    },
    time: {
      typeMismatch: "Ange en giltig tid.",
      rangeUnderflow: "Tiden är tidigare än den tidigaste tillåtna tiden.",
      rangeOverflow: "Tiden är senare än den senaste tillåtna tiden.",
      customError: "Tiden ligger inom ett otillgängligt intervall.",
    },
    datetime: {
      typeMismatch: "Ange ett giltigt datum och en giltig tid.",
      rangeUnderflow: "Datumet och tiden är tidigare än den tidigaste tillåtna tidpunkten.",
      rangeOverflow: "Datumet och tiden är senare än den senaste tillåtna tidpunkten.",
      customError: "Datumet och tiden ligger inom ett otillgängligt intervall.",
    },
  },
  datepicker: { clear: "Rensa", confirm: "OK", dismiss: "Avbryt", label: "Välj datum" },
  dialog: { close: "Stäng" },
  dropdown: { clear: "Rensa" },
  inputChip: { remove: "Ta bort" },
  maskedField: { clear: "Rensa" },
  maskedFieldValidation: { incomplete: "Värdet är ofullständigt.", required: "Fyll i det här fältet." },
  numberField: { clear: "Rensa", decrement: "Minska", increment: "Öka" },
  numberFieldValidation: {
    badInput: "Ange ett tal.",
    precision: (precision, locale) =>
      `Ange ett tal med högst ${new Intl.NumberFormat(locale).format(precision)} ${new Intl.PluralRules(locale).select(precision) === "one" ? "decimal" : "decimaler"}.`,
  },
  paginator: {
    itemsPerPage: "Objekt per sida:",
    all: "Alla",
    firstPage: "Första sidan",
    previousPage: "Föregående sida",
    nextPage: "Nästa sida",
    lastPage: "Sista sidan",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} av ${format.format(length)}`
        : `${format.format(start)} – ${format.format(end)} av ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Rensa" },
  searchView: { clear: "Rensa", close: "Stäng" },
  secret: { concealed: "Innehållet är dolt" },
  secretField: { hide: "Dölj hemligt innehåll", show: "Visa hemligt innehåll" },
  select: { noData: "Inga alternativ" },
  slideGroup: { previousPage: "Föregående sida", nextPage: "Nästa sida" },
  snackbar: { close: "Stäng" },
  splitPane: {
    resize: "Ändra panelernas storlek",
    equal: "Panelerna är lika stora",
    leftCollapsed: "Vänster panel är minimerad",
    rightCollapsed: "Höger panel är minimerad",
    topCollapsed: "Övre panel är minimerad",
    bottomCollapsed: "Nedre panel är minimerad",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Vänster panel: ${format.format(left / 100)}, höger panel: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Övre panel: ${format.format(top / 100)}, nedre panel: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Rensa", showPassword: "Visa lösenord", hidePassword: "Dölj lösenord" },
  textarea: { clear: "Rensa" },
  timepicker: {
    confirm: "OK",
    dismiss: "Avbryt",
    dial: "Välj tid",
    input: "Ändra tid",
    modeToggle: "Byt inmatningsläge",
  },
  timepickerInput: { hour: "Timme", minute: "Minut", second: "Sekund", periodToggle: "FM eller EM" },
  validation: {
    valueMissing: "Det här fältet är obligatoriskt.",
    typeMismatch: "Värdet har fel format.",
    patternMismatch: "Värdet matchar inte det nödvändiga mönstret.",
    tooLong: "Värdet är för långt.",
    tooShort: "Värdet är för kort.",
    rangeUnderflow: "Värdet är för litet.",
    rangeOverflow: "Värdet är för stort.",
    stepMismatch: "Värdet motsvarar inte ett giltigt steg.",
    badInput: "Värdet är ogiltigt.",
    customError: "Värdet är ogiltigt.",
    invalidValue: "Värdet är ogiltigt.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("sv", translations);
export default translations;
