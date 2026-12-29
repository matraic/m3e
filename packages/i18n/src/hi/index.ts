import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "लोड हो रहा है…",
    noData: "कोई विकल्प नहीं",
    results: (count, locale) => `विकल्पों की संख्या: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "खींचने का हैंडल" },
  calendar: {
    previousMonth: "पिछला महीना",
    previousYear: "पिछला वर्ष",
    previousMultiYear: "पिछले 24 वर्ष",
    nextMonth: "अगला महीना",
    nextYear: "अगला वर्ष",
    nextMultiYear: "अगले 24 वर्ष",
    rangeStart: "अवधि की शुरुआत",
    rangeEnd: "अवधि का अंत",
    specialDate: "विशेष तारीख",
  },
  combobox: { clear: "साफ़ करें" },
  dateField: { clear: "साफ़ करें", datepicker: "कैलेंडर खोलें", timepicker: "समय चयनकर्ता खोलें" },
  dateInput: {
    month: "महीना",
    day: "दिन",
    year: "वर्ष",
    hour: "घंटा",
    minute: "मिनट",
    second: "सेकंड",
    period: "अवधि",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "मान्य तारीख दर्ज करें।",
      rangeUnderflow: "तारीख न्यूनतम तारीख से पहले की है।",
      rangeOverflow: "तारीख अधिकतम तारीख के बाद की है।",
      customError: "तारीख अनुपलब्ध अवधि में है।",
    },
    time: {
      typeMismatch: "मान्य समय दर्ज करें।",
      rangeUnderflow: "समय न्यूनतम समय से पहले का है।",
      rangeOverflow: "समय अधिकतम समय के बाद का है।",
      customError: "समय अनुपलब्ध अवधि में है।",
    },
    datetime: {
      typeMismatch: "मान्य तारीख और समय दर्ज करें।",
      rangeUnderflow: "तारीख और समय न्यूनतम सीमा से पहले के हैं।",
      rangeOverflow: "तारीख और समय अधिकतम सीमा के बाद के हैं।",
      customError: "तारीख और समय अनुपलब्ध अवधि में हैं।",
    },
  },
  datepicker: { clear: "साफ़ करें", confirm: "ठीक है", dismiss: "रद्द करें", label: "तारीख चुनें" },
  dialog: { close: "बंद करें" },
  dropdown: { clear: "साफ़ करें" },
  inputChip: { remove: "हटाएँ" },
  maskedField: { clear: "साफ़ करें" },
  maskedFieldValidation: { incomplete: "मान अधूरा है।", required: "कृपया यह फ़ील्ड भरें।" },
  numberField: { clear: "साफ़ करें", decrement: "घटाएँ", increment: "बढ़ाएँ" },
  numberFieldValidation: {
    badInput: "संख्या दर्ज करें।",
    precision: (precision, locale) =>
      `ऐसी संख्या दर्ज करें जिसमें दशमलव के बाद अधिकतम ${new Intl.NumberFormat(locale).format(precision)} अंक हों।`,
  },
  paginator: {
    itemsPerPage: "प्रति पृष्ठ आइटम:",
    all: "सभी",
    firstPage: "पहला पृष्ठ",
    previousPage: "पिछला पृष्ठ",
    nextPage: "अगला पृष्ठ",
    lastPage: "अंतिम पृष्ठ",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(length)} में से ${format.format(0)}`
        : `${format.format(length)} में से ${format.format(start)}–${format.format(end)}`;
    },
  },
  searchBar: { clear: "साफ़ करें" },
  searchView: { clear: "साफ़ करें", close: "बंद करें" },
  secret: { concealed: "सामग्री छिपी हुई है" },
  secretField: { hide: "गुप्त सामग्री छिपाएँ", show: "गुप्त सामग्री दिखाएँ" },
  select: { noData: "कोई विकल्प नहीं" },
  slideGroup: { previousPage: "पिछला पृष्ठ", nextPage: "अगला पृष्ठ" },
  snackbar: { close: "बंद करें" },
  splitPane: {
    resize: "पैनल का आकार बदलें",
    equal: "पैनल का आकार समान है",
    leftCollapsed: "बायाँ पैनल बंद है",
    rightCollapsed: "दायाँ पैनल बंद है",
    topCollapsed: "ऊपरी पैनल बंद है",
    bottomCollapsed: "निचला पैनल बंद है",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `बायाँ पैनल: ${format.format(left / 100)}, दायाँ पैनल: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `ऊपरी पैनल: ${format.format(top / 100)}, निचला पैनल: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "साफ़ करें", showPassword: "पासवर्ड दिखाएँ", hidePassword: "पासवर्ड छिपाएँ" },
  textarea: { clear: "साफ़ करें" },
  timepicker: {
    confirm: "ठीक है",
    dismiss: "रद्द करें",
    dial: "समय चुनें",
    input: "समय बदलें",
    modeToggle: "इनपुट मोड बदलें",
  },
  timepickerInput: { hour: "घंटा", minute: "मिनट", second: "सेकंड", periodToggle: "पूर्वाह्न या अपराह्न" },
  validation: {
    valueMissing: "यह फ़ील्ड आवश्यक है।",
    typeMismatch: "मान सही प्रारूप में नहीं है।",
    patternMismatch: "मान आवश्यक प्रारूप से मेल नहीं खाता।",
    tooLong: "मान बहुत लंबा है।",
    tooShort: "मान बहुत छोटा है।",
    rangeUnderflow: "मान बहुत कम है।",
    rangeOverflow: "मान बहुत अधिक है।",
    stepMismatch: "मान किसी मान्य अंतराल से मेल नहीं खाता।",
    badInput: "मान अमान्य है।",
    customError: "मान अमान्य है।",
    invalidValue: "मान अमान्य है।",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("hi", translations);
export default translations;
