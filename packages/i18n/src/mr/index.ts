import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "लोड होत आहे…",
    noData: "पर्याय नाहीत",
    results: (count, locale) => `पर्यायांची संख्या: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "ओढण्यासाठी हँडल" },
  calendar: {
    previousMonth: "मागील महिना",
    previousYear: "मागील वर्ष",
    previousMultiYear: "मागील २४ वर्षे",
    nextMonth: "पुढील महिना",
    nextYear: "पुढील वर्ष",
    nextMultiYear: "पुढील २४ वर्षे",
    rangeStart: "कालावधीची सुरुवात",
    rangeEnd: "कालावधीचा शेवट",
    specialDate: "विशेष तारीख",
  },
  combobox: { clear: "साफ करा" },
  dateField: { clear: "साफ करा", datepicker: "दिनदर्शिका उघडा", timepicker: "वेळ निवड उघडा" },
  dateInput: {
    month: "महिना",
    day: "दिवस",
    year: "वर्ष",
    hour: "तास",
    minute: "मिनिट",
    second: "सेकंद",
    period: "कालावधी",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "वैध तारीख प्रविष्ट करा.",
      rangeUnderflow: "तारीख किमान तारखेपूर्वीची आहे.",
      rangeOverflow: "तारीख कमाल तारखेनंतरची आहे.",
      customError: "तारीख अनुपलब्ध कालावधीत आहे.",
    },
    time: {
      typeMismatch: "वैध वेळ प्रविष्ट करा.",
      rangeUnderflow: "वेळ किमान वेळेपूर्वीची आहे.",
      rangeOverflow: "वेळ कमाल वेळेनंतरची आहे.",
      customError: "वेळ अनुपलब्ध कालावधीत आहे.",
    },
    datetime: {
      typeMismatch: "वैध तारीख आणि वेळ प्रविष्ट करा.",
      rangeUnderflow: "तारीख आणि वेळ किमान मर्यादेपूर्वीची आहेत.",
      rangeOverflow: "तारीख आणि वेळ कमाल मर्यादेनंतरची आहेत.",
      customError: "तारीख आणि वेळ अनुपलब्ध कालावधीत आहेत.",
    },
  },
  datepicker: { clear: "साफ करा", confirm: "ठीक आहे", dismiss: "रद्द करा", label: "तारीख निवडा" },
  dialog: { close: "बंद करा" },
  dropdown: { clear: "साफ करा" },
  inputChip: { remove: "काढा" },
  maskedField: { clear: "साफ करा" },
  maskedFieldValidation: { incomplete: "मूल्य अपूर्ण आहे.", required: "हे क्षेत्र भरा." },
  numberField: { clear: "साफ करा", decrement: "कमी करा", increment: "वाढवा" },
  numberFieldValidation: {
    badInput: "संख्या प्रविष्ट करा.",
    precision: (precision, locale) => `दशांश अंकांची कमाल संख्या: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "प्रति पान घटक:",
    all: "सर्व",
    firstPage: "पहिले पान",
    previousPage: "मागील पान",
    nextPage: "पुढील पान",
    lastPage: "शेवटचे पान",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(length)} पैकी ${format.format(0)}`
        : `${format.format(length)} पैकी ${format.format(start)}–${format.format(end)}`;
    },
  },
  searchBar: { clear: "साफ करा" },
  searchView: { clear: "साफ करा", close: "बंद करा" },
  secret: { concealed: "मजकूर लपवला आहे" },
  secretField: { hide: "गुप्त मजकूर लपवा", show: "गुप्त मजकूर दाखवा" },
  select: { noData: "पर्याय नाहीत" },
  slideGroup: { previousPage: "मागील पान", nextPage: "पुढील पान" },
  snackbar: { close: "बंद करा" },
  splitPane: {
    resize: "पटलांचा आकार बदला",
    equal: "पटलांचा आकार समान आहे",
    leftCollapsed: "डावे पटल आकुंचित केले आहे",
    rightCollapsed: "उजवे पटल आकुंचित केले आहे",
    topCollapsed: "वरचे पटल आकुंचित केले आहे",
    bottomCollapsed: "खालचे पटल आकुंचित केले आहे",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `डावे पटल: ${format.format(left / 100)}, उजवे पटल: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `वरचे पटल: ${format.format(top / 100)}, खालचे पटल: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "साफ करा", showPassword: "पासवर्ड दाखवा", hidePassword: "पासवर्ड लपवा" },
  textarea: { clear: "साफ करा" },
  timepicker: {
    confirm: "ठीक आहे",
    dismiss: "रद्द करा",
    dial: "वेळ निवडा",
    input: "वेळ बदला",
    modeToggle: "इनपुट पद्धत बदला",
  },
  timepickerInput: { hour: "तास", minute: "मिनिट", second: "सेकंद", periodToggle: "पूर्वाह्न किंवा अपराह्न" },
  validation: {
    valueMissing: "हे क्षेत्र आवश्यक आहे.",
    typeMismatch: "मूल्य योग्य स्वरूपात नाही.",
    patternMismatch: "मूल्य आवश्यक नमुन्याशी जुळत नाही.",
    tooLong: "मूल्य खूप लांब आहे.",
    tooShort: "मूल्य खूप लहान आहे.",
    rangeUnderflow: "मूल्य खूप कमी आहे.",
    rangeOverflow: "मूल्य खूप जास्त आहे.",
    stepMismatch: "मूल्य वैध टप्प्याशी जुळत नाही.",
    badInput: "मूल्य अवैध आहे.",
    customError: "मूल्य अवैध आहे.",
    invalidValue: "मूल्य अवैध आहे.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("mr", translations);
export default translations;
