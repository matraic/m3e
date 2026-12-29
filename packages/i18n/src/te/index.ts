import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "లోడ్ అవుతోంది…",
    noData: "ఎంపికలు లేవు",
    results: (count, locale) => `ఎంపికల సంఖ్య: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "లాగడానికి హ్యాండిల్" },
  calendar: {
    previousMonth: "మునుపటి నెల",
    previousYear: "మునుపటి సంవత్సరం",
    previousMultiYear: "మునుపటి 24 సంవత్సరాలు",
    nextMonth: "తదుపరి నెల",
    nextYear: "తదుపరి సంవత్సరం",
    nextMultiYear: "తదుపరి 24 సంవత్సరాలు",
    rangeStart: "పరిధి ప్రారంభం",
    rangeEnd: "పరిధి ముగింపు",
    specialDate: "ప్రత్యేక తేదీ",
  },
  combobox: { clear: "క్లియర్ చేయి" },
  dateField: { clear: "క్లియర్ చేయి", datepicker: "క్యాలెండర్ తెరువు", timepicker: "సమయ ఎంపికను తెరువు" },
  dateInput: {
    month: "నెల",
    day: "రోజు",
    year: "సంవత్సరం",
    hour: "గంట",
    minute: "నిమిషం",
    second: "సెకను",
    period: "కాలం",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "చెల్లుబాటు అయ్యే తేదీని నమోదు చేయండి.",
      rangeUnderflow: "తేదీ కనీస తేదీకి ముందు ఉంది.",
      rangeOverflow: "తేదీ గరిష్ఠ తేదీ తర్వాత ఉంది.",
      customError: "తేదీ అందుబాటులో లేని పరిధిలో ఉంది.",
    },
    time: {
      typeMismatch: "చెల్లుబాటు అయ్యే సమయాన్ని నమోదు చేయండి.",
      rangeUnderflow: "సమయం కనీస సమయానికి ముందు ఉంది.",
      rangeOverflow: "సమయం గరిష్ఠ సమయం తర్వాత ఉంది.",
      customError: "సమయం అందుబాటులో లేని పరిధిలో ఉంది.",
    },
    datetime: {
      typeMismatch: "చెల్లుబాటు అయ్యే తేదీ మరియు సమయాన్ని నమోదు చేయండి.",
      rangeUnderflow: "తేదీ మరియు సమయం కనీస పరిమితికి ముందు ఉన్నాయి.",
      rangeOverflow: "తేదీ మరియు సమయం గరిష్ఠ పరిమితి తర్వాత ఉన్నాయి.",
      customError: "తేదీ మరియు సమయం అందుబాటులో లేని పరిధిలో ఉన్నాయి.",
    },
  },
  datepicker: { clear: "క్లియర్ చేయి", confirm: "సరే", dismiss: "రద్దు చేయి", label: "తేదీని ఎంచుకోండి" },
  dialog: { close: "మూసివేయి" },
  dropdown: { clear: "క్లియర్ చేయి" },
  inputChip: { remove: "తొలగించు" },
  maskedField: { clear: "క్లియర్ చేయి" },
  maskedFieldValidation: { incomplete: "విలువ పూర్తి కాలేదు.", required: "ఈ ఫీల్డ్‌ను పూరించండి." },
  numberField: { clear: "క్లియర్ చేయి", decrement: "తగ్గించు", increment: "పెంచు" },
  numberFieldValidation: {
    badInput: "సంఖ్యను నమోదు చేయండి.",
    precision: (precision, locale) => `దశాంశ అంకెల గరిష్ఠ సంఖ్య: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "ఒక్కో పేజీకి అంశాలు:",
    all: "అన్నీ",
    firstPage: "మొదటి పేజీ",
    previousPage: "మునుపటి పేజీ",
    nextPage: "తదుపరి పేజీ",
    lastPage: "చివరి పేజీ",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(length)} లో ${format.format(0)}`
        : `${format.format(length)} లో ${format.format(start)}–${format.format(end)}`;
    },
  },
  searchBar: { clear: "క్లియర్ చేయి" },
  searchView: { clear: "క్లియర్ చేయి", close: "మూసివేయి" },
  secret: { concealed: "కంటెంట్ దాచబడింది" },
  secretField: { hide: "రహస్య కంటెంట్‌ను దాచు", show: "రహస్య కంటెంట్‌ను చూపు" },
  select: { noData: "ఎంపికలు లేవు" },
  slideGroup: { previousPage: "మునుపటి పేజీ", nextPage: "తదుపరి పేజీ" },
  snackbar: { close: "మూసివేయి" },
  splitPane: {
    resize: "ప్యానెల్‌ల పరిమాణాన్ని మార్చు",
    equal: "ప్యానెల్‌లు సమాన పరిమాణంలో ఉన్నాయి",
    leftCollapsed: "ఎడమ ప్యానెల్ కుదించబడింది",
    rightCollapsed: "కుడి ప్యానెల్ కుదించబడింది",
    topCollapsed: "పై ప్యానెల్ కుదించబడింది",
    bottomCollapsed: "క్రింది ప్యానెల్ కుదించబడింది",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `ఎడమ ప్యానెల్: ${format.format(left / 100)}, కుడి ప్యానెల్: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `పై ప్యానెల్: ${format.format(top / 100)}, క్రింది ప్యానెల్: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "క్లియర్ చేయి", showPassword: "పాస్‌వర్డ్ చూపు", hidePassword: "పాస్‌వర్డ్ దాచు" },
  textarea: { clear: "క్లియర్ చేయి" },
  timepicker: {
    confirm: "సరే",
    dismiss: "రద్దు చేయి",
    dial: "సమయాన్ని ఎంచుకోండి",
    input: "సమయాన్ని సవరించండి",
    modeToggle: "ఇన్‌పుట్ పద్ధతిని మార్చు",
  },
  timepickerInput: { hour: "గంట", minute: "నిమిషం", second: "సెకను", periodToggle: "పూర్వాహ్నం లేదా అపరాహ్నం" },
  validation: {
    valueMissing: "ఈ ఫీల్డ్ అవసరం.",
    typeMismatch: "విలువ సరైన ఆకృతిలో లేదు.",
    patternMismatch: "విలువ అవసరమైన నమూనాతో సరిపోలడం లేదు.",
    tooLong: "విలువ చాలా పొడవుగా ఉంది.",
    tooShort: "విలువ చాలా చిన్నదిగా ఉంది.",
    rangeUnderflow: "విలువ చాలా తక్కువగా ఉంది.",
    rangeOverflow: "విలువ చాలా ఎక్కువగా ఉంది.",
    stepMismatch: "విలువ చెల్లుబాటు అయ్యే దశతో సరిపోలడం లేదు.",
    badInput: "విలువ చెల్లదు.",
    customError: "విలువ చెల్లదు.",
    invalidValue: "విలువ చెల్లదు.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("te", translations);
export default translations;
