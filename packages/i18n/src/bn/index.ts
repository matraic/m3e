import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "লোড হচ্ছে…",
    noData: "কোনো বিকল্প নেই",
    results: (count, locale) => `বিকল্পের সংখ্যা: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "টেনে সরানোর হাতল" },
  calendar: {
    previousMonth: "আগের মাস",
    previousYear: "আগের বছর",
    previousMultiYear: "আগের ২৪ বছর",
    nextMonth: "পরের মাস",
    nextYear: "পরের বছর",
    nextMultiYear: "পরের ২৪ বছর",
    rangeStart: "পরিসরের শুরু",
    rangeEnd: "পরিসরের শেষ",
    specialDate: "বিশেষ তারিখ",
  },
  combobox: { clear: "মুছুন" },
  dateField: { clear: "মুছুন", datepicker: "ক্যালেন্ডার খুলুন", timepicker: "সময় নির্বাচন খুলুন" },
  dateInput: {
    month: "মাস",
    day: "দিন",
    year: "বছর",
    hour: "ঘণ্টা",
    minute: "মিনিট",
    second: "সেকেন্ড",
    period: "সময়কাল",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "একটি বৈধ তারিখ লিখুন।",
      rangeUnderflow: "তারিখটি অনুমোদিত সর্বনিম্ন তারিখের আগে।",
      rangeOverflow: "তারিখটি অনুমোদিত সর্বোচ্চ তারিখের পরে।",
      customError: "তারিখটি অনুপলব্ধ পরিসরের মধ্যে আছে।",
    },
    time: {
      typeMismatch: "একটি বৈধ সময় লিখুন।",
      rangeUnderflow: "সময়টি অনুমোদিত সর্বনিম্ন সময়ের আগে।",
      rangeOverflow: "সময়টি অনুমোদিত সর্বোচ্চ সময়ের পরে।",
      customError: "সময়টি অনুপলব্ধ পরিসরের মধ্যে আছে।",
    },
    datetime: {
      typeMismatch: "বৈধ তারিখ ও সময় লিখুন।",
      rangeUnderflow: "তারিখ ও সময় সর্বনিম্ন সীমার আগে।",
      rangeOverflow: "তারিখ ও সময় সর্বোচ্চ সীমার পরে।",
      customError: "তারিখ ও সময় অনুপলব্ধ পরিসরের মধ্যে আছে।",
    },
  },
  datepicker: { clear: "মুছুন", confirm: "ঠিক আছে", dismiss: "বাতিল", label: "তারিখ নির্বাচন করুন" },
  dialog: { close: "বন্ধ করুন" },
  dropdown: { clear: "মুছুন" },
  inputChip: { remove: "সরান" },
  maskedField: { clear: "মুছুন" },
  maskedFieldValidation: { incomplete: "মানটি অসম্পূর্ণ।", required: "এই ঘরটি পূরণ করুন।" },
  numberField: { clear: "মুছুন", decrement: "কমান", increment: "বাড়ান" },
  numberFieldValidation: {
    badInput: "একটি সংখ্যা লিখুন।",
    precision: (precision, locale) =>
      `দশমিকের পর সর্বোচ্চ অঙ্কের সংখ্যা: ${new Intl.NumberFormat(locale).format(precision)}।`,
  },
  paginator: {
    itemsPerPage: "প্রতি পৃষ্ঠায় আইটেম:",
    all: "সব",
    firstPage: "প্রথম পৃষ্ঠা",
    previousPage: "আগের পৃষ্ঠা",
    nextPage: "পরের পৃষ্ঠা",
    lastPage: "শেষ পৃষ্ঠা",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(length)}টির মধ্যে ${format.format(0)}`
        : `${format.format(length)}টির মধ্যে ${format.format(start)}–${format.format(end)}`;
    },
  },
  searchBar: { clear: "মুছুন" },
  searchView: { clear: "মুছুন", close: "বন্ধ করুন" },
  secret: { concealed: "বিষয়বস্তু লুকানো আছে" },
  secretField: { hide: "গোপন বিষয়বস্তু লুকান", show: "গোপন বিষয়বস্তু দেখান" },
  select: { noData: "কোনো বিকল্প নেই" },
  slideGroup: { previousPage: "আগের পৃষ্ঠা", nextPage: "পরের পৃষ্ঠা" },
  snackbar: { close: "বন্ধ করুন" },
  splitPane: {
    resize: "প্যানেলের আকার পরিবর্তন করুন",
    equal: "প্যানেলগুলোর আকার সমান",
    leftCollapsed: "বাঁদিকের প্যানেল সংকুচিত",
    rightCollapsed: "ডানদিকের প্যানেল সংকুচিত",
    topCollapsed: "ওপরের প্যানেল সংকুচিত",
    bottomCollapsed: "নিচের প্যানেল সংকুচিত",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `বাঁদিকের প্যানেল: ${format.format(left / 100)}, ডানদিকের প্যানেল: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `ওপরের প্যানেল: ${format.format(top / 100)}, নিচের প্যানেল: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "মুছুন", showPassword: "পাসওয়ার্ড দেখান", hidePassword: "পাসওয়ার্ড লুকান" },
  textarea: { clear: "মুছুন" },
  timepicker: {
    confirm: "ঠিক আছে",
    dismiss: "বাতিল",
    dial: "সময় নির্বাচন করুন",
    input: "সময় সম্পাদনা করুন",
    modeToggle: "ইনপুট মোড পরিবর্তন করুন",
  },
  timepickerInput: { hour: "ঘণ্টা", minute: "মিনিট", second: "সেকেন্ড", periodToggle: "পূর্বাহ্ণ বা অপরাহ্ণ" },
  validation: {
    valueMissing: "এই ঘরটি পূরণ করা আবশ্যক।",
    typeMismatch: "মানটির বিন্যাস সঠিক নয়।",
    patternMismatch: "মানটি প্রয়োজনীয় প্যাটার্নের সঙ্গে মেলে না।",
    tooLong: "মানটি অনেক দীর্ঘ।",
    tooShort: "মানটি অনেক ছোট।",
    rangeUnderflow: "মানটি খুব কম।",
    rangeOverflow: "মানটি খুব বেশি।",
    stepMismatch: "মানটি বৈধ ধাপের সঙ্গে মেলে না।",
    badInput: "মানটি অবৈধ।",
    customError: "মানটি অবৈধ।",
    invalidValue: "মানটি অবৈধ।",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("bn", translations);
export default translations;
