import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Laster inn…",
    noData: "Ingen alternativer",
    results: (count, locale) => `Antall alternativer: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Drahåndtak" },
  calendar: {
    previousMonth: "Forrige måned",
    previousYear: "Forrige år",
    previousMultiYear: "Forrige 24 år",
    nextMonth: "Neste måned",
    nextYear: "Neste år",
    nextMultiYear: "Neste 24 år",
    rangeStart: "Start på intervallet",
    rangeEnd: "Slutt på intervallet",
    specialDate: "Spesiell dato",
  },
  combobox: { clear: "Tøm" },
  dateField: { clear: "Tøm", datepicker: "Åpne kalender", timepicker: "Åpne tidsvelger" },
  dateInput: {
    month: "Måned",
    day: "Dag",
    year: "År",
    hour: "Time",
    minute: "Minutt",
    second: "Sekund",
    period: "Tidsperiode",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Skriv inn en gyldig dato.",
      rangeUnderflow: "Datoen er før tidligste tillatte dato.",
      rangeOverflow: "Datoen er etter seneste tillatte dato.",
      customError: "Datoen er innenfor et utilgjengelig intervall.",
    },
    time: {
      typeMismatch: "Skriv inn et gyldig klokkeslett.",
      rangeUnderflow: "Klokkeslettet er før tidligste tillatte klokkeslett.",
      rangeOverflow: "Klokkeslettet er etter seneste tillatte klokkeslett.",
      customError: "Klokkeslettet er innenfor et utilgjengelig intervall.",
    },
    datetime: {
      typeMismatch: "Skriv inn en gyldig dato og et gyldig klokkeslett.",
      rangeUnderflow: "Datoen og klokkeslettet er før tidligste tillatte tidspunkt.",
      rangeOverflow: "Datoen og klokkeslettet er etter seneste tillatte tidspunkt.",
      customError: "Datoen og klokkeslettet er innenfor et utilgjengelig intervall.",
    },
  },
  datepicker: { clear: "Tøm", confirm: "OK", dismiss: "Avbryt", label: "Velg dato" },
  dialog: { close: "Lukk" },
  dropdown: { clear: "Tøm" },
  inputChip: { remove: "Fjern" },
  maskedField: { clear: "Tøm" },
  maskedFieldValidation: { incomplete: "Verdien er ufullstendig.", required: "Fyll ut dette feltet." },
  numberField: { clear: "Tøm", decrement: "Reduser", increment: "Øk" },
  numberFieldValidation: {
    badInput: "Skriv inn et tall.",
    precision: (precision, locale) => `Maksimalt antall desimaler: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Elementer per side:",
    all: "Alle",
    firstPage: "Første side",
    previousPage: "Forrige side",
    nextPage: "Neste side",
    lastPage: "Siste side",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} av ${format.format(length)}`
        : `${format.format(start)} – ${format.format(end)} av ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Tøm" },
  searchView: { clear: "Tøm", close: "Lukk" },
  secret: { concealed: "Innholdet er skjult" },
  secretField: { hide: "Skjul hemmelig innhold", show: "Vis hemmelig innhold" },
  select: { noData: "Ingen alternativer" },
  slideGroup: { previousPage: "Forrige side", nextPage: "Neste side" },
  snackbar: { close: "Lukk" },
  splitPane: {
    resize: "Endre størrelsen på panelene",
    equal: "Panelene er like store",
    leftCollapsed: "Venstre panel er skjult",
    rightCollapsed: "Høyre panel er skjult",
    topCollapsed: "Øvre panel er skjult",
    bottomCollapsed: "Nedre panel er skjult",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Venstre panel: ${format.format(left / 100)}, høyre panel: ${format.format(right / 100)}`;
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
    dial: "Velg tid",
    input: "Rediger tid",
    modeToggle: "Bytt inndatamodus",
  },
  timepickerInput: { hour: "Time", minute: "Minutt", second: "Sekund", periodToggle: "Formiddag eller ettermiddag" },
  validation: {
    valueMissing: "Dette feltet er obligatorisk.",
    typeMismatch: "Verdien har ikke riktig format.",
    patternMismatch: "Verdien samsvarer ikke med det påkrevde mønsteret.",
    tooLong: "Verdien er for lang.",
    tooShort: "Verdien er for kort.",
    rangeUnderflow: "Verdien er for liten.",
    rangeOverflow: "Verdien er for stor.",
    stepMismatch: "Verdien samsvarer ikke med et gyldig trinn.",
    badInput: "Verdien er ugyldig.",
    customError: "Verdien er ugyldig.",
    invalidValue: "Verdien er ugyldig.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("nb", translations);
registerTranslations("no", translations);
export default translations;
