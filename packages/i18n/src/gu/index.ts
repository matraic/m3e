import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "લોડ થઈ રહ્યું છે…",
    noData: "કોઈ વિકલ્પ નથી",
    results: (count, locale) => `વિકલ્પોની સંખ્યા: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "ખેંચવા માટેનું હેન્ડલ" },
  calendar: {
    previousMonth: "પાછલો મહિનો",
    previousYear: "પાછલું વર્ષ",
    previousMultiYear: "પાછલાં ૨૪ વર્ષ",
    nextMonth: "આગલો મહિનો",
    nextYear: "આગલું વર્ષ",
    nextMultiYear: "આગલાં ૨૪ વર્ષ",
    rangeStart: "સમયગાળાની શરૂઆત",
    rangeEnd: "સમયગાળાનો અંત",
    specialDate: "વિશેષ તારીખ",
  },
  combobox: { clear: "સાફ કરો" },
  dateField: { clear: "સાફ કરો", datepicker: "કેલેન્ડર ખોલો", timepicker: "સમય પસંદગી ખોલો" },
  dateInput: {
    month: "મહિનો",
    day: "દિવસ",
    year: "વર્ષ",
    hour: "કલાક",
    minute: "મિનિટ",
    second: "સેકન્ડ",
    period: "સમયગાળો",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "માન્ય તારીખ દાખલ કરો.",
      rangeUnderflow: "તારીખ લઘુત્તમ તારીખ પહેલાંની છે.",
      rangeOverflow: "તારીખ મહત્તમ તારીખ પછીની છે.",
      customError: "તારીખ અનુપલબ્ધ સમયગાળામાં છે.",
    },
    time: {
      typeMismatch: "માન્ય સમય દાખલ કરો.",
      rangeUnderflow: "સમય લઘુત્તમ સમય પહેલાંનો છે.",
      rangeOverflow: "સમય મહત્તમ સમય પછીનો છે.",
      customError: "સમય અનુપલબ્ધ સમયગાળામાં છે.",
    },
    datetime: {
      typeMismatch: "માન્ય તારીખ અને સમય દાખલ કરો.",
      rangeUnderflow: "તારીખ અને સમય લઘુત્તમ મર્યાદા પહેલાંનાં છે.",
      rangeOverflow: "તારીખ અને સમય મહત્તમ મર્યાદા પછીનાં છે.",
      customError: "તારીખ અને સમય અનુપલબ્ધ સમયગાળામાં છે.",
    },
  },
  datepicker: { clear: "સાફ કરો", confirm: "બરાબર", dismiss: "રદ કરો", label: "તારીખ પસંદ કરો" },
  dialog: { close: "બંધ કરો" },
  dropdown: { clear: "સાફ કરો" },
  inputChip: { remove: "દૂર કરો" },
  maskedField: { clear: "સાફ કરો" },
  maskedFieldValidation: { incomplete: "મૂલ્ય અધૂરું છે.", required: "આ ફીલ્ડ ભરો." },
  numberField: { clear: "સાફ કરો", decrement: "ઘટાડો", increment: "વધારો" },
  numberFieldValidation: {
    badInput: "સંખ્યા દાખલ કરો.",
    precision: (precision, locale) => `દશાંશ અંકોની મહત્તમ સંખ્યા: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "પ્રતિ પૃષ્ઠ આઇટમ્સ:",
    all: "બધાં",
    firstPage: "પહેલું પૃષ્ઠ",
    previousPage: "પાછલું પૃષ્ઠ",
    nextPage: "આગલું પૃષ્ઠ",
    lastPage: "છેલ્લું પૃષ્ઠ",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(length)} માંથી ${format.format(0)}`
        : `${format.format(length)} માંથી ${format.format(start)}–${format.format(end)}`;
    },
  },
  searchBar: { clear: "સાફ કરો" },
  searchView: { clear: "સાફ કરો", close: "બંધ કરો" },
  secret: { concealed: "સામગ્રી છુપાવેલી છે" },
  secretField: { hide: "ગુપ્ત સામગ્રી છુપાવો", show: "ગુપ્ત સામગ્રી બતાવો" },
  select: { noData: "કોઈ વિકલ્પ નથી" },
  slideGroup: { previousPage: "પાછલું પૃષ્ઠ", nextPage: "આગલું પૃષ્ઠ" },
  snackbar: { close: "બંધ કરો" },
  splitPane: {
    resize: "પેનલનું કદ બદલો",
    equal: "પેનલનું કદ સમાન છે",
    leftCollapsed: "ડાબી પેનલ સંકોચાયેલી છે",
    rightCollapsed: "જમણી પેનલ સંકોચાયેલી છે",
    topCollapsed: "ઉપરની પેનલ સંકોચાયેલી છે",
    bottomCollapsed: "નીચેની પેનલ સંકોચાયેલી છે",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `ડાબી પેનલ: ${format.format(left / 100)}, જમણી પેનલ: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `ઉપરની પેનલ: ${format.format(top / 100)}, નીચેની પેનલ: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "સાફ કરો", showPassword: "પાસવર્ડ બતાવો", hidePassword: "પાસવર્ડ છુપાવો" },
  textarea: { clear: "સાફ કરો" },
  timepicker: {
    confirm: "બરાબર",
    dismiss: "રદ કરો",
    dial: "સમય પસંદ કરો",
    input: "સમય સંપાદિત કરો",
    modeToggle: "ઇનપુટ પદ્ધતિ બદલો",
  },
  timepickerInput: { hour: "કલાક", minute: "મિનિટ", second: "સેકન્ડ", periodToggle: "પૂર્વાહ્ન અથવા અપરાહ્ન" },
  validation: {
    valueMissing: "આ ફીલ્ડ જરૂરી છે.",
    typeMismatch: "મૂલ્ય યોગ્ય ફોર્મેટમાં નથી.",
    patternMismatch: "મૂલ્ય જરૂરી પેટર્ન સાથે મેળ ખાતું નથી.",
    tooLong: "મૂલ્ય ખૂબ લાંબું છે.",
    tooShort: "મૂલ્ય ખૂબ ટૂંકું છે.",
    rangeUnderflow: "મૂલ્ય ખૂબ નાનું છે.",
    rangeOverflow: "મૂલ્ય ખૂબ મોટું છે.",
    stepMismatch: "મૂલ્ય માન્ય અંતર સાથે મેળ ખાતું નથી.",
    badInput: "મૂલ્ય અમાન્ય છે.",
    customError: "મૂલ્ય અમાન્ય છે.",
    invalidValue: "મૂલ્ય અમાન્ય છે.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("gu", translations);
export default translations;
