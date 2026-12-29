import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Inapakia…",
    noData: "Hakuna chaguo",
    results: (count, locale) => `Idadi ya chaguo: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Kishikio cha kuburuta" },
  calendar: {
    previousMonth: "Mwezi uliopita",
    previousYear: "Mwaka uliopita",
    previousMultiYear: "Miaka 24 iliyopita",
    nextMonth: "Mwezi unaofuata",
    nextYear: "Mwaka unaofuata",
    nextMultiYear: "Miaka 24 inayofuata",
    rangeStart: "Mwanzo wa kipindi",
    rangeEnd: "Mwisho wa kipindi",
    specialDate: "Tarehe maalumu",
  },
  combobox: { clear: "Futa" },
  dateField: { clear: "Futa", datepicker: "Fungua kalenda", timepicker: "Fungua kiteuzi cha muda" },
  dateInput: {
    month: "Mwezi",
    day: "Siku",
    year: "Mwaka",
    hour: "Saa",
    minute: "Dakika",
    second: "Sekunde",
    period: "Kipindi",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Weka tarehe sahihi.",
      rangeUnderflow: "Tarehe ni kabla ya tarehe ya kwanza inayoruhusiwa.",
      rangeOverflow: "Tarehe ni baada ya tarehe ya mwisho inayoruhusiwa.",
      customError: "Tarehe iko katika kipindi kisichopatikana.",
    },
    time: {
      typeMismatch: "Weka muda sahihi.",
      rangeUnderflow: "Muda ni kabla ya muda wa kwanza unaoruhusiwa.",
      rangeOverflow: "Muda ni baada ya muda wa mwisho unaoruhusiwa.",
      customError: "Muda uko katika kipindi kisichopatikana.",
    },
    datetime: {
      typeMismatch: "Weka tarehe na muda sahihi.",
      rangeUnderflow: "Tarehe na muda ni kabla ya kikomo cha chini.",
      rangeOverflow: "Tarehe na muda ni baada ya kikomo cha juu.",
      customError: "Tarehe na muda ziko katika kipindi kisichopatikana.",
    },
  },
  datepicker: { clear: "Futa", confirm: "Sawa", dismiss: "Ghairi", label: "Chagua tarehe" },
  dialog: { close: "Funga" },
  dropdown: { clear: "Futa" },
  inputChip: { remove: "Ondoa" },
  maskedField: { clear: "Futa" },
  maskedFieldValidation: { incomplete: "Thamani haijakamilika.", required: "Jaza sehemu hii." },
  numberField: { clear: "Futa", decrement: "Punguza", increment: "Ongeza" },
  numberFieldValidation: {
    badInput: "Weka nambari.",
    precision: (precision, locale) =>
      `Idadi ya juu ya tarakimu za desimali: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Vipengee kwa kila ukurasa:",
    all: "Vyote",
    firstPage: "Ukurasa wa kwanza",
    previousPage: "Ukurasa uliopita",
    nextPage: "Ukurasa unaofuata",
    lastPage: "Ukurasa wa mwisho",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} kati ya ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} kati ya ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Futa" },
  searchView: { clear: "Futa", close: "Funga" },
  secret: { concealed: "Maudhui yamefichwa" },
  secretField: { hide: "Ficha maudhui ya siri", show: "Onyesha maudhui ya siri" },
  select: { noData: "Hakuna chaguo" },
  slideGroup: { previousPage: "Ukurasa uliopita", nextPage: "Ukurasa unaofuata" },
  snackbar: { close: "Funga" },
  splitPane: {
    resize: "Badilisha ukubwa wa paneli",
    equal: "Paneli zina ukubwa sawa",
    leftCollapsed: "Paneli ya kushoto imekunjwa",
    rightCollapsed: "Paneli ya kulia imekunjwa",
    topCollapsed: "Paneli ya juu imekunjwa",
    bottomCollapsed: "Paneli ya chini imekunjwa",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Paneli ya kushoto: ${format.format(left / 100)}, paneli ya kulia: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Paneli ya juu: ${format.format(top / 100)}, paneli ya chini: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Futa", showPassword: "Onyesha nenosiri", hidePassword: "Ficha nenosiri" },
  textarea: { clear: "Futa" },
  timepicker: {
    confirm: "Sawa",
    dismiss: "Ghairi",
    dial: "Chagua muda",
    input: "Hariri muda",
    modeToggle: "Badilisha njia ya kuingiza",
  },
  timepickerInput: { hour: "Saa", minute: "Dakika", second: "Sekunde", periodToggle: "AM au PM" },
  validation: {
    valueMissing: "Sehemu hii inahitajika.",
    typeMismatch: "Thamani haiko katika umbizo sahihi.",
    patternMismatch: "Thamani hailingani na muundo unaohitajika.",
    tooLong: "Thamani ni ndefu mno.",
    tooShort: "Thamani ni fupi mno.",
    rangeUnderflow: "Thamani ni ndogo mno.",
    rangeOverflow: "Thamani ni kubwa mno.",
    stepMismatch: "Thamani hailingani na hatua inayoruhusiwa.",
    badInput: "Thamani si sahihi.",
    customError: "Thamani si sahihi.",
    invalidValue: "Thamani si sahihi.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("sw", translations);
export default translations;
