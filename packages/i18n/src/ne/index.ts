import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "लोड हुँदैछ…",
    noData: "कुनै विकल्प छैन",
    results: (count, locale) => `विकल्पहरूको संख्या: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "तान्ने ह्यान्डल" },
  calendar: {
    previousMonth: "अघिल्लो महिना",
    previousYear: "अघिल्लो वर्ष",
    previousMultiYear: "अघिल्ला २४ वर्ष",
    nextMonth: "अर्को महिना",
    nextYear: "अर्को वर्ष",
    nextMultiYear: "अर्का २४ वर्ष",
    rangeStart: "अवधिको सुरुवात",
    rangeEnd: "अवधिको अन्त्य",
    specialDate: "विशेष मिति",
  },
  combobox: { clear: "खाली गर्नुहोस्" },
  dateField: { clear: "खाली गर्नुहोस्", datepicker: "पात्रो खोल्नुहोस्", timepicker: "समय चयन खोल्नुहोस्" },
  dateInput: {
    month: "महिना",
    day: "दिन",
    year: "वर्ष",
    hour: "घण्टा",
    minute: "मिनेट",
    second: "सेकेन्ड",
    period: "अवधि",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "मान्य मिति प्रविष्ट गर्नुहोस्।",
      rangeUnderflow: "मिति न्यूनतम मितिभन्दा अघिको छ।",
      rangeOverflow: "मिति अधिकतम मितिभन्दा पछिको छ।",
      customError: "मिति अनुपलब्ध अवधिमा छ।",
    },
    time: {
      typeMismatch: "मान्य समय प्रविष्ट गर्नुहोस्।",
      rangeUnderflow: "समय न्यूनतम समयभन्दा अघिको छ।",
      rangeOverflow: "समय अधिकतम समयभन्दा पछिको छ।",
      customError: "समय अनुपलब्ध अवधिमा छ।",
    },
    datetime: {
      typeMismatch: "मान्य मिति र समय प्रविष्ट गर्नुहोस्।",
      rangeUnderflow: "मिति र समय न्यूनतम सीमाभन्दा अघिको छ।",
      rangeOverflow: "मिति र समय अधिकतम सीमाभन्दा पछिको छ।",
      customError: "मिति र समय अनुपलब्ध अवधिमा छ।",
    },
  },
  datepicker: { clear: "खाली गर्नुहोस्", confirm: "ठीक छ", dismiss: "रद्द गर्नुहोस्", label: "मिति छान्नुहोस्" },
  dialog: { close: "बन्द गर्नुहोस्" },
  dropdown: { clear: "खाली गर्नुहोस्" },
  inputChip: { remove: "हटाउनुहोस्" },
  maskedField: { clear: "खाली गर्नुहोस्" },
  maskedFieldValidation: { incomplete: "मान अपूर्ण छ।", required: "यो फिल्ड भर्नुहोस्।" },
  numberField: { clear: "खाली गर्नुहोस्", decrement: "घटाउनुहोस्", increment: "बढाउनुहोस्" },
  numberFieldValidation: {
    badInput: "संख्या प्रविष्ट गर्नुहोस्।",
    precision: (precision, locale) =>
      `दशमलव अंकहरूको अधिकतम संख्या: ${new Intl.NumberFormat(locale).format(precision)}।`,
  },
  paginator: {
    itemsPerPage: "प्रति पृष्ठ वस्तुहरू:",
    all: "सबै",
    firstPage: "पहिलो पृष्ठ",
    previousPage: "अघिल्लो पृष्ठ",
    nextPage: "अर्को पृष्ठ",
    lastPage: "अन्तिम पृष्ठ",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(length)} मध्ये ${format.format(0)}`
        : `${format.format(length)} मध्ये ${format.format(start)}–${format.format(end)}`;
    },
  },
  searchBar: { clear: "खाली गर्नुहोस्" },
  searchView: { clear: "खाली गर्नुहोस्", close: "बन्द गर्नुहोस्" },
  secret: { concealed: "सामग्री लुकाइएको छ" },
  secretField: { hide: "गोप्य सामग्री लुकाउनुहोस्", show: "गोप्य सामग्री देखाउनुहोस्" },
  select: { noData: "कुनै विकल्प छैन" },
  slideGroup: { previousPage: "अघिल्लो पृष्ठ", nextPage: "अर्को पृष्ठ" },
  snackbar: { close: "बन्द गर्नुहोस्" },
  splitPane: {
    resize: "प्यानलहरूको आकार परिवर्तन गर्नुहोस्",
    equal: "प्यानलहरूको आकार बराबर छ",
    leftCollapsed: "बायाँ प्यानल खुम्चिएको छ",
    rightCollapsed: "दायाँ प्यानल खुम्चिएको छ",
    topCollapsed: "माथिल्लो प्यानल खुम्चिएको छ",
    bottomCollapsed: "तल्लो प्यानल खुम्चिएको छ",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `बायाँ प्यानल: ${format.format(left / 100)}, दायाँ प्यानल: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `माथिल्लो प्यानल: ${format.format(top / 100)}, तल्लो प्यानल: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "खाली गर्नुहोस्", showPassword: "पासवर्ड देखाउनुहोस्", hidePassword: "पासवर्ड लुकाउनुहोस्" },
  textarea: { clear: "खाली गर्नुहोस्" },
  timepicker: {
    confirm: "ठीक छ",
    dismiss: "रद्द गर्नुहोस्",
    dial: "समय छान्नुहोस्",
    input: "समय सम्पादन गर्नुहोस्",
    modeToggle: "इनपुट विधि परिवर्तन गर्नुहोस्",
  },
  timepickerInput: { hour: "घण्टा", minute: "मिनेट", second: "सेकेन्ड", periodToggle: "पूर्वाह्न वा अपराह्न" },
  validation: {
    valueMissing: "यो फिल्ड आवश्यक छ।",
    typeMismatch: "मान सही ढाँचामा छैन।",
    patternMismatch: "मान आवश्यक ढाँचासँग मेल खाँदैन।",
    tooLong: "मान धेरै लामो छ।",
    tooShort: "मान धेरै छोटो छ।",
    rangeUnderflow: "मान धेरै सानो छ।",
    rangeOverflow: "मान धेरै ठूलो छ।",
    stepMismatch: "मान मान्य अन्तरालसँग मेल खाँदैन।",
    badInput: "मान अमान्य छ।",
    customError: "मान अमान्य छ।",
    invalidValue: "मान अमान्य छ।",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("ne", translations);
export default translations;
