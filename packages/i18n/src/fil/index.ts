import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Naglo-load…",
    noData: "Walang opsyon",
    results: (count, locale) => `Bilang ng mga opsyon: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Hawakang pang-drag" },
  calendar: {
    previousMonth: "Nakaraang buwan",
    previousYear: "Nakaraang taon",
    previousMultiYear: "Nakaraang 24 na taon",
    nextMonth: "Susunod na buwan",
    nextYear: "Susunod na taon",
    nextMultiYear: "Susunod na 24 na taon",
    rangeStart: "Simula ng saklaw",
    rangeEnd: "Dulo ng saklaw",
    specialDate: "Espesyal na petsa",
  },
  combobox: { clear: "I-clear" },
  dateField: { clear: "I-clear", datepicker: "Buksan ang kalendaryo", timepicker: "Buksan ang tagapili ng oras" },
  dateInput: {
    month: "Buwan",
    day: "Araw",
    year: "Taon",
    hour: "Oras",
    minute: "Minuto",
    second: "Segundo",
    period: "Panahon",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Maglagay ng wastong petsa.",
      rangeUnderflow: "Mas maaga ang petsa sa pinakamaagang pinapayagan.",
      rangeOverflow: "Mas huli ang petsa sa pinakahuling pinapayagan.",
      customError: "Nasa hindi available na saklaw ang petsa.",
    },
    time: {
      typeMismatch: "Maglagay ng wastong oras.",
      rangeUnderflow: "Mas maaga ang oras sa pinakamaagang pinapayagan.",
      rangeOverflow: "Mas huli ang oras sa pinakahuling pinapayagan.",
      customError: "Nasa hindi available na saklaw ang oras.",
    },
    datetime: {
      typeMismatch: "Maglagay ng wastong petsa at oras.",
      rangeUnderflow: "Mas maaga ang petsa at oras sa pinapayagang minimum.",
      rangeOverflow: "Mas huli ang petsa at oras sa pinapayagang maximum.",
      customError: "Nasa hindi available na saklaw ang petsa at oras.",
    },
  },
  datepicker: { clear: "I-clear", confirm: "OK", dismiss: "Kanselahin", label: "Pumili ng petsa" },
  dialog: { close: "Isara" },
  dropdown: { clear: "I-clear" },
  inputChip: { remove: "Alisin" },
  maskedField: { clear: "I-clear" },
  maskedFieldValidation: { incomplete: "Hindi kumpleto ang halaga.", required: "Punan ang field na ito." },
  numberField: { clear: "I-clear", decrement: "Bawasan", increment: "Dagdagan" },
  numberFieldValidation: {
    badInput: "Maglagay ng numero.",
    precision: (precision, locale) =>
      `Maximum na bilang ng decimal na digit: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Mga item bawat pahina:",
    all: "Lahat",
    firstPage: "Unang pahina",
    previousPage: "Nakaraang pahina",
    nextPage: "Susunod na pahina",
    lastPage: "Huling pahina",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} sa ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} sa ${format.format(length)}`;
    },
  },
  searchBar: { clear: "I-clear" },
  searchView: { clear: "I-clear", close: "Isara" },
  secret: { concealed: "Nakatago ang nilalaman" },
  secretField: { hide: "Itago ang lihim na nilalaman", show: "Ipakita ang lihim na nilalaman" },
  select: { noData: "Walang opsyon" },
  slideGroup: { previousPage: "Nakaraang pahina", nextPage: "Susunod na pahina" },
  snackbar: { close: "Isara" },
  splitPane: {
    resize: "Baguhin ang laki ng mga panel",
    equal: "Magkapareho ang laki ng mga panel",
    leftCollapsed: "Naka-collapse ang kaliwang panel",
    rightCollapsed: "Naka-collapse ang kanang panel",
    topCollapsed: "Naka-collapse ang itaas na panel",
    bottomCollapsed: "Naka-collapse ang ibabang panel",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Kaliwang panel: ${format.format(left / 100)}, kanang panel: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Itaas na panel: ${format.format(top / 100)}, ibabang panel: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "I-clear", showPassword: "Ipakita ang password", hidePassword: "Itago ang password" },
  textarea: { clear: "I-clear" },
  timepicker: {
    confirm: "OK",
    dismiss: "Kanselahin",
    dial: "Pumili ng oras",
    input: "I-edit ang oras",
    modeToggle: "Palitan ang input mode",
  },
  timepickerInput: { hour: "Oras", minute: "Minuto", second: "Segundo", periodToggle: "AM o PM" },
  validation: {
    valueMissing: "Kinakailangan ang field na ito.",
    typeMismatch: "Mali ang format ng halaga.",
    patternMismatch: "Hindi tumutugma ang halaga sa kinakailangang pattern.",
    tooLong: "Masyadong mahaba ang halaga.",
    tooShort: "Masyadong maikli ang halaga.",
    rangeUnderflow: "Masyadong maliit ang halaga.",
    rangeOverflow: "Masyadong malaki ang halaga.",
    stepMismatch: "Hindi tumutugma ang halaga sa wastong pagitan.",
    badInput: "Hindi wasto ang halaga.",
    customError: "Hindi wasto ang halaga.",
    invalidValue: "Hindi wasto ang halaga.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };
registerTranslations("fil", translations);
export default translations;
