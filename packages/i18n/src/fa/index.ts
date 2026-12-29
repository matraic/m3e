import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "در حال بارگیری…",
    noData: "گزینه‌ای وجود ندارد",
    results: (count, locale) => `تعداد گزینه‌ها: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "دستگیرهٔ کشیدن" },
  calendar: {
    previousMonth: "ماه قبل",
    previousYear: "سال قبل",
    previousMultiYear: "۲۴ سال قبل",
    nextMonth: "ماه بعد",
    nextYear: "سال بعد",
    nextMultiYear: "۲۴ سال بعد",
    rangeStart: "شروع بازه",
    rangeEnd: "پایان بازه",
    specialDate: "تاریخ ویژه",
  },
  combobox: { clear: "پاک کردن" },
  dateField: { clear: "پاک کردن", datepicker: "باز کردن تقویم", timepicker: "باز کردن انتخابگر زمان" },
  dateInput: {
    month: "ماه",
    day: "روز",
    year: "سال",
    hour: "ساعت",
    minute: "دقیقه",
    second: "ثانیه",
    period: "بازهٔ روز",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "یک تاریخ معتبر وارد کنید.",
      rangeUnderflow: "تاریخ پیش از حداقل تاریخ مجاز است.",
      rangeOverflow: "تاریخ پس از حداکثر تاریخ مجاز است.",
      customError: "تاریخ در بازه‌ای غیرقابل انتخاب قرار دارد.",
    },
    time: {
      typeMismatch: "یک زمان معتبر وارد کنید.",
      rangeUnderflow: "زمان پیش از حداقل زمان مجاز است.",
      rangeOverflow: "زمان پس از حداکثر زمان مجاز است.",
      customError: "زمان در بازه‌ای غیرقابل انتخاب قرار دارد.",
    },
    datetime: {
      typeMismatch: "تاریخ و زمان معتبری وارد کنید.",
      rangeUnderflow: "تاریخ و زمان پیش از حداقل مجاز است.",
      rangeOverflow: "تاریخ و زمان پس از حداکثر مجاز است.",
      customError: "تاریخ و زمان در بازه‌ای غیرقابل انتخاب قرار دارد.",
    },
  },
  datepicker: { clear: "پاک کردن", confirm: "تأیید", dismiss: "انصراف", label: "انتخاب تاریخ" },
  dialog: { close: "بستن" },
  dropdown: { clear: "پاک کردن" },
  inputChip: { remove: "حذف" },
  maskedField: { clear: "پاک کردن" },
  maskedFieldValidation: { incomplete: "مقدار کامل نیست.", required: "این فیلد را پر کنید." },
  numberField: { clear: "پاک کردن", decrement: "کاهش", increment: "افزایش" },
  numberFieldValidation: {
    badInput: "یک عدد وارد کنید.",
    precision: (precision, locale) => `حداکثر تعداد رقم‌های اعشار: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "تعداد موارد در هر صفحه:",
    all: "همه",
    firstPage: "صفحهٔ اول",
    previousPage: "صفحهٔ قبل",
    nextPage: "صفحهٔ بعد",
    lastPage: "صفحهٔ آخر",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} از ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} از ${format.format(length)}`;
    },
  },
  searchBar: { clear: "پاک کردن" },
  searchView: { clear: "پاک کردن", close: "بستن" },
  secret: { concealed: "محتوا پنهان است" },
  secretField: { hide: "پنهان کردن محتوای محرمانه", show: "نمایش محتوای محرمانه" },
  select: { noData: "گزینه‌ای وجود ندارد" },
  slideGroup: { previousPage: "صفحهٔ قبل", nextPage: "صفحهٔ بعد" },
  snackbar: { close: "بستن" },
  splitPane: {
    resize: "تغییر اندازهٔ پنل‌ها",
    equal: "اندازهٔ پنل‌ها برابر است",
    leftCollapsed: "پنل چپ جمع شده است",
    rightCollapsed: "پنل راست جمع شده است",
    topCollapsed: "پنل بالا جمع شده است",
    bottomCollapsed: "پنل پایین جمع شده است",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `پنل چپ: ${format.format(left / 100)}، پنل راست: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `پنل بالا: ${format.format(top / 100)}، پنل پایین: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "پاک کردن", showPassword: "نمایش گذرواژه", hidePassword: "پنهان کردن گذرواژه" },
  textarea: { clear: "پاک کردن" },
  timepicker: {
    confirm: "تأیید",
    dismiss: "انصراف",
    dial: "انتخاب زمان",
    input: "ویرایش زمان",
    modeToggle: "تغییر حالت ورود",
  },
  timepickerInput: { hour: "ساعت", minute: "دقیقه", second: "ثانیه", periodToggle: "قبل یا بعد از ظهر" },
  validation: {
    valueMissing: "پر کردن این فیلد الزامی است.",
    typeMismatch: "قالب مقدار درست نیست.",
    patternMismatch: "مقدار با الگوی موردنیاز مطابقت ندارد.",
    tooLong: "مقدار بیش از حد طولانی است.",
    tooShort: "مقدار بیش از حد کوتاه است.",
    rangeUnderflow: "مقدار بیش از حد کوچک است.",
    rangeOverflow: "مقدار بیش از حد بزرگ است.",
    stepMismatch: "مقدار با گام معتبر مطابقت ندارد.",
    badInput: "مقدار نامعتبر است.",
    customError: "مقدار نامعتبر است.",
    invalidValue: "مقدار نامعتبر است.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("fa", translations);
export default translations;
