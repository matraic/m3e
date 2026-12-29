import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "لوڈ ہو رہا ہے…",
    noData: "کوئی آپشن نہیں",
    results: (count, locale) => `آپشنز کی تعداد: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "کھینچنے کا ہینڈل" },
  calendar: {
    previousMonth: "پچھلا مہینہ",
    previousYear: "پچھلا سال",
    previousMultiYear: "پچھلے ۲۴ سال",
    nextMonth: "اگلا مہینہ",
    nextYear: "اگلا سال",
    nextMultiYear: "اگلے ۲۴ سال",
    rangeStart: "حد کا آغاز",
    rangeEnd: "حد کا اختتام",
    specialDate: "خصوصی تاریخ",
  },
  combobox: { clear: "صاف کریں" },
  dateField: { clear: "صاف کریں", datepicker: "کیلنڈر کھولیں", timepicker: "وقت کا انتخاب کھولیں" },
  dateInput: {
    month: "مہینہ",
    day: "دن",
    year: "سال",
    hour: "گھنٹہ",
    minute: "منٹ",
    second: "سیکنڈ",
    period: "دورانیہ",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "درست تاریخ درج کریں۔",
      rangeUnderflow: "تاریخ کم از کم اجازت یافتہ تاریخ سے پہلے ہے۔",
      rangeOverflow: "تاریخ زیادہ سے زیادہ اجازت یافتہ تاریخ کے بعد ہے۔",
      customError: "تاریخ غیر دستیاب حد میں ہے۔",
    },
    time: {
      typeMismatch: "درست وقت درج کریں۔",
      rangeUnderflow: "وقت کم از کم اجازت یافتہ وقت سے پہلے ہے۔",
      rangeOverflow: "وقت زیادہ سے زیادہ اجازت یافتہ وقت کے بعد ہے۔",
      customError: "وقت غیر دستیاب حد میں ہے۔",
    },
    datetime: {
      typeMismatch: "درست تاریخ اور وقت درج کریں۔",
      rangeUnderflow: "تاریخ اور وقت کم از کم حد سے پہلے ہیں۔",
      rangeOverflow: "تاریخ اور وقت زیادہ سے زیادہ حد کے بعد ہیں۔",
      customError: "تاریخ اور وقت غیر دستیاب حد میں ہیں۔",
    },
  },
  datepicker: { clear: "صاف کریں", confirm: "ٹھیک ہے", dismiss: "منسوخ کریں", label: "تاریخ منتخب کریں" },
  dialog: { close: "بند کریں" },
  dropdown: { clear: "صاف کریں" },
  inputChip: { remove: "ہٹائیں" },
  maskedField: { clear: "صاف کریں" },
  maskedFieldValidation: { incomplete: "قدر نامکمل ہے۔", required: "یہ خانہ پُر کریں۔" },
  numberField: { clear: "صاف کریں", decrement: "کم کریں", increment: "بڑھائیں" },
  numberFieldValidation: {
    badInput: "ایک عدد درج کریں۔",
    precision: (precision, locale) =>
      `اعشاری ہندسوں کی زیادہ سے زیادہ تعداد: ${new Intl.NumberFormat(locale).format(precision)}۔`,
  },
  paginator: {
    itemsPerPage: "ہر صفحے پر آئٹمز:",
    all: "سب",
    firstPage: "پہلا صفحہ",
    previousPage: "پچھلا صفحہ",
    nextPage: "اگلا صفحہ",
    lastPage: "آخری صفحہ",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(length)} میں سے ${format.format(0)}`
        : `${format.format(length)} میں سے ${format.format(start)}–${format.format(end)}`;
    },
  },
  searchBar: { clear: "صاف کریں" },
  searchView: { clear: "صاف کریں", close: "بند کریں" },
  secret: { concealed: "مواد پوشیدہ ہے" },
  secretField: { hide: "خفیہ مواد چھپائیں", show: "خفیہ مواد دکھائیں" },
  select: { noData: "کوئی آپشن نہیں" },
  slideGroup: { previousPage: "پچھلا صفحہ", nextPage: "اگلا صفحہ" },
  snackbar: { close: "بند کریں" },
  splitPane: {
    resize: "پینلز کا سائز تبدیل کریں",
    equal: "پینلز کا سائز برابر ہے",
    leftCollapsed: "بایاں پینل سمیٹا گیا ہے",
    rightCollapsed: "دایاں پینل سمیٹا گیا ہے",
    topCollapsed: "اوپری پینل سمیٹا گیا ہے",
    bottomCollapsed: "نچلا پینل سمیٹا گیا ہے",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `بایاں پینل: ${format.format(left / 100)}، دایاں پینل: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `اوپری پینل: ${format.format(top / 100)}، نچلا پینل: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "صاف کریں", showPassword: "پاس ورڈ دکھائیں", hidePassword: "پاس ورڈ چھپائیں" },
  textarea: { clear: "صاف کریں" },
  timepicker: {
    confirm: "ٹھیک ہے",
    dismiss: "منسوخ کریں",
    dial: "وقت منتخب کریں",
    input: "وقت میں ترمیم کریں",
    modeToggle: "ان پٹ کا طریقہ تبدیل کریں",
  },
  timepickerInput: { hour: "گھنٹہ", minute: "منٹ", second: "سیکنڈ", periodToggle: "قبل از دوپہر یا بعد از دوپہر" },
  validation: {
    valueMissing: "یہ خانہ لازمی ہے۔",
    typeMismatch: "قدر درست فارمیٹ میں نہیں ہے۔",
    patternMismatch: "قدر مطلوبہ پیٹرن سے مطابقت نہیں رکھتی۔",
    tooLong: "قدر بہت لمبی ہے۔",
    tooShort: "قدر بہت چھوٹی ہے۔",
    rangeUnderflow: "قدر بہت کم ہے۔",
    rangeOverflow: "قدر بہت زیادہ ہے۔",
    stepMismatch: "قدر درست وقفے سے مطابقت نہیں رکھتی۔",
    badInput: "قدر درست نہیں ہے۔",
    customError: "قدر درست نہیں ہے۔",
    invalidValue: "قدر درست نہیں ہے۔",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };
registerTranslations("ur", translations);
export default translations;
