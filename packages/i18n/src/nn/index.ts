import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Lastar inn…",
    noData: "Ingen alternativ",
    results: (count, locale) => `Tal på alternativ: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Drahandtak" },
  calendar: {
    previousMonth: "Førre månad",
    previousYear: "Førre år",
    previousMultiYear: "Førre 24 år",
    nextMonth: "Neste månad",
    nextYear: "Neste år",
    nextMultiYear: "Neste 24 år",
    rangeStart: "Start på intervallet",
    rangeEnd: "Slutt på intervallet",
    specialDate: "Spesiell dato",
  },
  combobox: { clear: "Tøm" },
  dateField: { clear: "Tøm", datepicker: "Opne kalender", timepicker: "Opne tidsveljar" },
  dateInput: {
    month: "Månad",
    day: "Dag",
    year: "År",
    hour: "Time",
    minute: "Minutt",
    second: "Sekund",
    period: "Tidsperiode",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Skriv inn ein gyldig dato.",
      rangeUnderflow: "Datoen er før den tidlegaste tillatne datoen.",
      rangeOverflow: "Datoen er etter den seinaste tillatne datoen.",
      customError: "Datoen er i eit utilgjengeleg intervall.",
    },
    time: {
      typeMismatch: "Skriv inn eit gyldig klokkeslett.",
      rangeUnderflow: "Klokkeslettet er før det tidlegaste tillatne klokkeslettet.",
      rangeOverflow: "Klokkeslettet er etter det seinaste tillatne klokkeslettet.",
      customError: "Klokkeslettet er i eit utilgjengeleg intervall.",
    },
    datetime: {
      typeMismatch: "Skriv inn ein gyldig dato og eit gyldig klokkeslett.",
      rangeUnderflow: "Datoen og klokkeslettet er før det tidlegaste tillatne tidspunktet.",
      rangeOverflow: "Datoen og klokkeslettet er etter det seinaste tillatne tidspunktet.",
      customError: "Datoen og klokkeslettet er i eit utilgjengeleg intervall.",
    },
  },
  datepicker: { clear: "Tøm", confirm: "OK", dismiss: "Avbryt", label: "Vel dato" },
  dialog: { close: "Lukk" },
  dropdown: { clear: "Tøm" },
  inputChip: { remove: "Fjern" },
  maskedField: { clear: "Tøm" },
  maskedFieldValidation: { incomplete: "Verdien er ufullstendig.", required: "Fyll ut dette feltet." },
  numberField: { clear: "Tøm", decrement: "Reduser", increment: "Auk" },
  numberFieldValidation: {
    badInput: "Skriv inn eit tal.",
    precision: (precision, locale) => `Maksimalt tal på desimalar: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Element per side:",
    all: "Alle",
    firstPage: "Første side",
    previousPage: "Førre side",
    nextPage: "Neste side",
    lastPage: "Siste side",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} av ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} av ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Tøm" },
  searchView: { clear: "Tøm", close: "Lukk" },
  secret: { concealed: "Innhaldet er skjult" },
  secretField: { hide: "Skjul hemmeleg innhald", show: "Vis hemmeleg innhald" },
  select: { noData: "Ingen alternativ" },
  slideGroup: { previousPage: "Førre side", nextPage: "Neste side" },
  snackbar: { close: "Lukk" },
  splitPane: {
    resize: "Endre storleiken på panela",
    equal: "Panela er like store",
    leftCollapsed: "Venstre panel er slått saman",
    rightCollapsed: "Høgre panel er slått saman",
    topCollapsed: "Øvre panel er slått saman",
    bottomCollapsed: "Nedre panel er slått saman",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Venstre panel: ${format.format(left / 100)}, høgre panel: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Øvre panel: ${format.format(top / 100)}, nedre panel: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Tøm", showPassword: "Vis passord", hidePassword: "Skjul passord" },
  textarea: { clear: "Tøm" },
  timepicker: {
    confirm: "OK",
    dismiss: "Avbryt",
    dial: "Vel tid",
    input: "Rediger tid",
    modeToggle: "Byt inndatamodus",
  },
  timepickerInput: { hour: "Time", minute: "Minutt", second: "Sekund", periodToggle: "Føremiddag eller ettermiddag" },
  validation: {
    valueMissing: "Dette feltet er obligatorisk.",
    typeMismatch: "Verdien har ikkje rett format.",
    patternMismatch: "Verdien samsvarer ikkje med det påkravde mønsteret.",
    tooLong: "Verdien er for lang.",
    tooShort: "Verdien er for kort.",
    rangeUnderflow: "Verdien er for liten.",
    rangeOverflow: "Verdien er for stor.",
    stepMismatch: "Verdien samsvarer ikkje med eit gyldig steg.",
    badInput: "Verdien er ugyldig.",
    customError: "Verdien er ugyldig.",
    invalidValue: "Verdien er ugyldig.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("nn", translations);
export default translations;
