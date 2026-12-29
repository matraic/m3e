import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "იტვირთება…",
    noData: "ვარიანტები არ არის",
    results: (count, locale) => `ვარიანტების რაოდენობა: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "გადასათრევი სახელური" },
  calendar: {
    previousMonth: "წინა თვე",
    previousYear: "წინა წელი",
    previousMultiYear: "წინა 24 წელი",
    nextMonth: "შემდეგი თვე",
    nextYear: "შემდეგი წელი",
    nextMultiYear: "შემდეგი 24 წელი",
    rangeStart: "დიაპაზონის დასაწყისი",
    rangeEnd: "დიაპაზონის დასასრული",
    specialDate: "განსაკუთრებული თარიღი",
  },
  combobox: { clear: "გასუფთავება" },
  dateField: { clear: "გასუფთავება", datepicker: "კალენდრის გახსნა", timepicker: "დროის არჩევის გახსნა" },
  dateInput: {
    month: "თვე",
    day: "დღე",
    year: "წელი",
    hour: "საათი",
    minute: "წუთი",
    second: "წამი",
    period: "პერიოდი",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "შეიყვანეთ სწორი თარიღი.",
      rangeUnderflow: "თარიღი დაშვებულ მინიმალურ თარიღზე ადრეულია.",
      rangeOverflow: "თარიღი დაშვებულ მაქსიმალურ თარიღზე გვიანია.",
      customError: "თარიღი მიუწვდომელ დიაპაზონშია.",
    },
    time: {
      typeMismatch: "შეიყვანეთ სწორი დრო.",
      rangeUnderflow: "დრო დაშვებულ მინიმალურ დროზე ადრეულია.",
      rangeOverflow: "დრო დაშვებულ მაქსიმალურ დროზე გვიანია.",
      customError: "დრო მიუწვდომელ დიაპაზონშია.",
    },
    datetime: {
      typeMismatch: "შეიყვანეთ სწორი თარიღი და დრო.",
      rangeUnderflow: "თარიღი და დრო დაშვებულ მინიმალურ ზღვარზე ადრეულია.",
      rangeOverflow: "თარიღი და დრო დაშვებულ მაქსიმალურ ზღვარზე გვიანია.",
      customError: "თარიღი და დრო მიუწვდომელ დიაპაზონშია.",
    },
  },
  datepicker: { clear: "გასუფთავება", confirm: "კარგი", dismiss: "გაუქმება", label: "თარიღის არჩევა" },
  dialog: { close: "დახურვა" },
  dropdown: { clear: "გასუფთავება" },
  inputChip: { remove: "წაშლა" },
  maskedField: { clear: "გასუფთავება" },
  maskedFieldValidation: { incomplete: "მნიშვნელობა არასრულია.", required: "შეავსეთ ეს ველი." },
  numberField: { clear: "გასუფთავება", decrement: "შემცირება", increment: "გაზრდა" },
  numberFieldValidation: {
    badInput: "შეიყვანეთ რიცხვი.",
    precision: (precision, locale) =>
      `ათწილადი ციფრების მაქსიმალური რაოდენობა: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "ელემენტები გვერდზე:",
    all: "ყველა",
    firstPage: "პირველი გვერდი",
    previousPage: "წინა გვერდი",
    nextPage: "შემდეგი გვერდი",
    lastPage: "ბოლო გვერდი",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `სულ: ${format.format(length)}, ნაჩვენებია: ${format.format(0)}`
        : `სულ: ${format.format(length)}, ნაჩვენებია: ${format.format(start)}–${format.format(end)}`;
    },
  },
  searchBar: { clear: "გასუფთავება" },
  searchView: { clear: "გასუფთავება", close: "დახურვა" },
  secret: { concealed: "შიგთავსი დამალულია" },
  secretField: { hide: "საიდუმლო შიგთავსის დამალვა", show: "საიდუმლო შიგთავსის ჩვენება" },
  select: { noData: "ვარიანტები არ არის" },
  slideGroup: { previousPage: "წინა გვერდი", nextPage: "შემდეგი გვერდი" },
  snackbar: { close: "დახურვა" },
  splitPane: {
    resize: "პანელების ზომის შეცვლა",
    equal: "პანელები თანაბარი ზომისაა",
    leftCollapsed: "მარცხენა პანელი დაკეცილია",
    rightCollapsed: "მარჯვენა პანელი დაკეცილია",
    topCollapsed: "ზედა პანელი დაკეცილია",
    bottomCollapsed: "ქვედა პანელი დაკეცილია",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `მარცხენა პანელი: ${format.format(left / 100)}, მარჯვენა პანელი: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `ზედა პანელი: ${format.format(top / 100)}, ქვედა პანელი: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "გასუფთავება", showPassword: "პაროლის ჩვენება", hidePassword: "პაროლის დამალვა" },
  textarea: { clear: "გასუფთავება" },
  timepicker: {
    confirm: "კარგი",
    dismiss: "გაუქმება",
    dial: "დროის არჩევა",
    input: "დროის შეცვლა",
    modeToggle: "შეყვანის რეჟიმის შეცვლა",
  },
  timepickerInput: { hour: "საათი", minute: "წუთი", second: "წამი", periodToggle: "შუადღემდე ან შუადღის შემდეგ" },
  validation: {
    valueMissing: "ამ ველის შევსება აუცილებელია.",
    typeMismatch: "მნიშვნელობის ფორმატი არასწორია.",
    patternMismatch: "მნიშვნელობა არ შეესაბამება მოთხოვნილ ფორმატს.",
    tooLong: "მნიშვნელობა ზედმეტად გრძელია.",
    tooShort: "მნიშვნელობა ზედმეტად მოკლეა.",
    rangeUnderflow: "მნიშვნელობა ზედმეტად მცირეა.",
    rangeOverflow: "მნიშვნელობა ზედმეტად დიდია.",
    stepMismatch: "მნიშვნელობა არ შეესაბამება დაშვებულ ბიჯს.",
    badInput: "მნიშვნელობა არასწორია.",
    customError: "მნიშვნელობა არასწორია.",
    invalidValue: "მნიშვნელობა არასწორია.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("ka", translations);
export default translations;
