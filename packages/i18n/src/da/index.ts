import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Indlæser…",
    noData: "Ingen valgmuligheder",
    results: (count, locale) => `Antal valgmuligheder: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Trækhåndtag" },
  calendar: {
    previousMonth: "Forrige måned",
    previousYear: "Forrige år",
    previousMultiYear: "Forrige 24 år",
    nextMonth: "Næste måned",
    nextYear: "Næste år",
    nextMultiYear: "Næste 24 år",
    rangeStart: "Start på interval",
    rangeEnd: "Slut på interval",
    specialDate: "Særlig dato",
  },
  combobox: { clear: "Ryd" },
  dateField: { clear: "Ryd", datepicker: "Åbn kalender", timepicker: "Åbn tidsvælger" },
  dateInput: {
    month: "Måned",
    day: "Dag",
    year: "År",
    hour: "Time",
    minute: "Minut",
    second: "Sekund",
    period: "Tidsperiode",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Indtast en gyldig dato.",
      rangeUnderflow: "Datoen er før den tidligst tilladte dato.",
      rangeOverflow: "Datoen er efter den senest tilladte dato.",
      customError: "Datoen ligger i et utilgængeligt interval.",
    },
    time: {
      typeMismatch: "Indtast et gyldigt klokkeslæt.",
      rangeUnderflow: "Klokkeslættet er før det tidligst tilladte klokkeslæt.",
      rangeOverflow: "Klokkeslættet er efter det senest tilladte klokkeslæt.",
      customError: "Klokkeslættet ligger i et utilgængeligt interval.",
    },
    datetime: {
      typeMismatch: "Indtast en gyldig dato og et gyldigt klokkeslæt.",
      rangeUnderflow: "Datoen og klokkeslættet er før det tidligst tilladte tidspunkt.",
      rangeOverflow: "Datoen og klokkeslættet er efter det senest tilladte tidspunkt.",
      customError: "Datoen og klokkeslættet ligger i et utilgængeligt interval.",
    },
  },
  datepicker: { clear: "Ryd", confirm: "OK", dismiss: "Annuller", label: "Vælg dato" },
  dialog: { close: "Luk" },
  dropdown: { clear: "Ryd" },
  inputChip: { remove: "Fjern" },
  maskedField: { clear: "Ryd" },
  maskedFieldValidation: { incomplete: "Værdien er ufuldstændig.", required: "Udfyld dette felt." },
  numberField: { clear: "Ryd", decrement: "Formindsk", increment: "Forøg" },
  numberFieldValidation: {
    badInput: "Indtast et tal.",
    precision: (precision, locale) => `Maksimalt antal decimaler: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Elementer pr. side:",
    all: "Alle",
    firstPage: "Første side",
    previousPage: "Forrige side",
    nextPage: "Næste side",
    lastPage: "Sidste side",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} af ${format.format(length)}`
        : `${format.format(start)} – ${format.format(end)} af ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Ryd" },
  searchView: { clear: "Ryd", close: "Luk" },
  secret: { concealed: "Indholdet er skjult" },
  secretField: { hide: "Skjul hemmeligt indhold", show: "Vis hemmeligt indhold" },
  select: { noData: "Ingen valgmuligheder" },
  slideGroup: { previousPage: "Forrige side", nextPage: "Næste side" },
  snackbar: { close: "Luk" },
  splitPane: {
    resize: "Skift panelernes størrelse",
    equal: "Panelerne har samme størrelse",
    leftCollapsed: "Venstre panel er sammenklappet",
    rightCollapsed: "Højre panel er sammenklappet",
    topCollapsed: "Øverste panel er sammenklappet",
    bottomCollapsed: "Nederste panel er sammenklappet",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Venstre panel: ${format.format(left / 100)}, højre panel: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Øverste panel: ${format.format(top / 100)}, nederste panel: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Ryd", showPassword: "Vis adgangskode", hidePassword: "Skjul adgangskode" },
  textarea: { clear: "Ryd" },
  timepicker: {
    confirm: "OK",
    dismiss: "Annuller",
    dial: "Vælg tidspunkt",
    input: "Rediger tidspunkt",
    modeToggle: "Skift indtastningstilstand",
  },
  timepickerInput: { hour: "Time", minute: "Minut", second: "Sekund", periodToggle: "Formiddag eller eftermiddag" },
  validation: {
    valueMissing: "Dette felt er påkrævet.",
    typeMismatch: "Værdien har ikke det korrekte format.",
    patternMismatch: "Værdien matcher ikke det påkrævede mønster.",
    tooLong: "Værdien er for lang.",
    tooShort: "Værdien er for kort.",
    rangeUnderflow: "Værdien er for lille.",
    rangeOverflow: "Værdien er for stor.",
    stepMismatch: "Værdien svarer ikke til et gyldigt trin.",
    badInput: "Værdien er ugyldig.",
    customError: "Værdien er ugyldig.",
    invalidValue: "Værdien er ugyldig.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("da", translations);
export default translations;
