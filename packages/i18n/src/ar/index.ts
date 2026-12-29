import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "جارٍ التحميل…",
    noData: "لا توجد خيارات",
    results: (count, locale) => {
      const formatted = new Intl.NumberFormat(locale).format(count);
      switch (new Intl.PluralRules(locale).select(count)) {
        case "zero":
          return "لا توجد خيارات";
        case "one":
          return "خيار واحد";
        case "two":
          return "خياران";
        case "few":
          return `${formatted} خيارات`;
        case "many":
          return `${formatted} خيارًا`;
        default:
          return `عدد الخيارات: ${formatted}`;
      }
    },
  },
  bottomSheet: { handle: "مقبض السحب" },
  calendar: {
    previousMonth: "الشهر السابق",
    previousYear: "السنة السابقة",
    previousMultiYear: "السنوات الـ24 السابقة",
    nextMonth: "الشهر التالي",
    nextYear: "السنة التالية",
    nextMultiYear: "السنوات الـ24 التالية",
    rangeStart: "بداية النطاق",
    rangeEnd: "نهاية النطاق",
    specialDate: "تاريخ مميز",
  },
  combobox: { clear: "مسح" },
  dateField: { clear: "مسح", datepicker: "فتح التقويم", timepicker: "فتح منتقي الوقت" },
  dateInput: {
    month: "الشهر",
    day: "اليوم",
    year: "السنة",
    hour: "الساعة",
    minute: "الدقيقة",
    second: "الثانية",
    period: "الفترة",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "أدخل تاريخًا صالحًا.",
      rangeUnderflow: "التاريخ قبل الحد الأدنى للتاريخ.",
      rangeOverflow: "التاريخ بعد الحد الأقصى للتاريخ.",
      customError: "التاريخ ضمن نطاق غير متاح.",
    },
    time: {
      typeMismatch: "أدخل وقتًا صالحًا.",
      rangeUnderflow: "الوقت قبل الحد الأدنى للوقت.",
      rangeOverflow: "الوقت بعد الحد الأقصى للوقت.",
      customError: "الوقت ضمن نطاق غير متاح.",
    },
    datetime: {
      typeMismatch: "أدخل تاريخًا ووقتًا صالحين.",
      rangeUnderflow: "التاريخ والوقت قبل الحد الأدنى.",
      rangeOverflow: "التاريخ والوقت بعد الحد الأقصى.",
      customError: "التاريخ والوقت ضمن نطاق غير متاح.",
    },
  },
  datepicker: { clear: "مسح", confirm: "موافق", dismiss: "إلغاء", label: "اختيار التاريخ" },
  dialog: { close: "إغلاق" },
  dropdown: { clear: "مسح" },
  inputChip: { remove: "إزالة" },
  maskedField: { clear: "مسح" },
  maskedFieldValidation: { incomplete: "القيمة غير مكتملة.", required: "يرجى ملء هذا الحقل." },
  numberField: { clear: "مسح", decrement: "تقليل", increment: "زيادة" },
  numberFieldValidation: {
    badInput: "أدخل رقمًا.",
    precision: (precision, locale) =>
      `أدخل رقمًا لا يتجاوز عدد منازله العشرية ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "العناصر في الصفحة:",
    all: "الكل",
    firstPage: "الصفحة الأولى",
    previousPage: "الصفحة السابقة",
    nextPage: "الصفحة التالية",
    lastPage: "الصفحة الأخيرة",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} من ${format.format(length)}`
        : `${format.format(start)} – ${format.format(end)} من ${format.format(length)}`;
    },
  },
  searchBar: { clear: "مسح" },
  searchView: { clear: "مسح", close: "إغلاق" },
  secret: { concealed: "المحتوى مخفي" },
  secretField: { hide: "إخفاء المحتوى السري", show: "إظهار المحتوى السري" },
  select: { noData: "لا توجد خيارات" },
  slideGroup: { previousPage: "الصفحة السابقة", nextPage: "الصفحة التالية" },
  snackbar: { close: "إغلاق" },
  splitPane: {
    resize: "تغيير حجم الجزأين",
    equal: "الجزآن متساويان في الحجم",
    leftCollapsed: "الجزء الأيسر مطوي",
    rightCollapsed: "الجزء الأيمن مطوي",
    topCollapsed: "الجزء العلوي مطوي",
    bottomCollapsed: "الجزء السفلي مطوي",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `الجزء الأيسر: ${format.format(left / 100)}، الجزء الأيمن: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `الجزء العلوي: ${format.format(top / 100)}، الجزء السفلي: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "مسح", showPassword: "إظهار كلمة المرور", hidePassword: "إخفاء كلمة المرور" },
  textarea: { clear: "مسح" },
  timepicker: {
    confirm: "موافق",
    dismiss: "إلغاء",
    dial: "اختيار الوقت",
    input: "تعديل الوقت",
    modeToggle: "تبديل وضع الإدخال",
  },
  timepickerInput: { hour: "الساعة", minute: "الدقيقة", second: "الثانية", periodToggle: "صباحًا أو مساءً" },
  validation: {
    valueMissing: "هذا الحقل مطلوب.",
    typeMismatch: "تنسيق القيمة غير صحيح.",
    patternMismatch: "القيمة لا تطابق النمط المطلوب.",
    tooLong: "القيمة طويلة جدًا.",
    tooShort: "القيمة قصيرة جدًا.",
    rangeUnderflow: "القيمة صغيرة جدًا.",
    rangeOverflow: "القيمة كبيرة جدًا.",
    stepMismatch: "القيمة لا تتوافق مع خطوة صالحة.",
    badInput: "القيمة غير صالحة.",
    customError: "القيمة غير صالحة.",
    invalidValue: "القيمة غير صالحة.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("ar", translations);
export default translations;
