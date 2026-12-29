import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Жүктелуде…",
    noData: "Опциялар жоқ",
    results: (count, locale) => `Опциялар саны: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Сүйреу тұтқасы" },
  calendar: {
    previousMonth: "Алдыңғы ай",
    previousYear: "Алдыңғы жыл",
    previousMultiYear: "Алдыңғы 24 жыл",
    nextMonth: "Келесі ай",
    nextYear: "Келесі жыл",
    nextMultiYear: "Келесі 24 жыл",
    rangeStart: "Аралықтың басы",
    rangeEnd: "Аралықтың соңы",
    specialDate: "Ерекше күн",
  },
  combobox: { clear: "Тазалау" },
  dateField: { clear: "Тазалау", datepicker: "Күнтізбені ашу", timepicker: "Уақыт таңдау құралын ашу" },
  dateInput: {
    month: "Ай",
    day: "Күн",
    year: "Жыл",
    hour: "Сағат",
    minute: "Минут",
    second: "Секунд",
    period: "Кезең",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Жарамды күнді енгізіңіз.",
      rangeUnderflow: "Күн рұқсат етілген ең ерте күннен бұрын.",
      rangeOverflow: "Күн рұқсат етілген ең соңғы күннен кейін.",
      customError: "Күн қолжетімсіз аралықта.",
    },
    time: {
      typeMismatch: "Жарамды уақытты енгізіңіз.",
      rangeUnderflow: "Уақыт рұқсат етілген ең ерте уақыттан бұрын.",
      rangeOverflow: "Уақыт рұқсат етілген ең соңғы уақыттан кейін.",
      customError: "Уақыт қолжетімсіз аралықта.",
    },
    datetime: {
      typeMismatch: "Жарамды күн мен уақытты енгізіңіз.",
      rangeUnderflow: "Күн мен уақыт рұқсат етілген ең төменгі шектен бұрын.",
      rangeOverflow: "Күн мен уақыт рұқсат етілген ең жоғарғы шектен кейін.",
      customError: "Күн мен уақыт қолжетімсіз аралықта.",
    },
  },
  datepicker: { clear: "Тазалау", confirm: "ОК", dismiss: "Бас тарту", label: "Күнді таңдау" },
  dialog: { close: "Жабу" },
  dropdown: { clear: "Тазалау" },
  inputChip: { remove: "Алып тастау" },
  maskedField: { clear: "Тазалау" },
  maskedFieldValidation: { incomplete: "Мән толық емес.", required: "Бұл өрісті толтырыңыз." },
  numberField: { clear: "Тазалау", decrement: "Азайту", increment: "Көбейту" },
  numberFieldValidation: {
    badInput: "Санды енгізіңіз.",
    precision: (precision, locale) =>
      `Ондық таңбалардың ең көп саны: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Бір беттегі элементтер:",
    all: "Барлығы",
    firstPage: "Бірінші бет",
    previousPage: "Алдыңғы бет",
    nextPage: "Келесі бет",
    lastPage: "Соңғы бет",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `Барлығы: ${format.format(length)}, көрсетілгені: ${format.format(0)}`
        : `Барлығы: ${format.format(length)}, көрсетілгені: ${format.format(start)}–${format.format(end)}`;
    },
  },
  searchBar: { clear: "Тазалау" },
  searchView: { clear: "Тазалау", close: "Жабу" },
  secret: { concealed: "Мазмұн жасырылған" },
  secretField: { hide: "Құпия мазмұнды жасыру", show: "Құпия мазмұнды көрсету" },
  select: { noData: "Опциялар жоқ" },
  slideGroup: { previousPage: "Алдыңғы бет", nextPage: "Келесі бет" },
  snackbar: { close: "Жабу" },
  splitPane: {
    resize: "Панельдердің өлшемін өзгерту",
    equal: "Панельдердің өлшемі бірдей",
    leftCollapsed: "Сол жақ панель жиналған",
    rightCollapsed: "Оң жақ панель жиналған",
    topCollapsed: "Жоғарғы панель жиналған",
    bottomCollapsed: "Төменгі панель жиналған",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Сол жақ панель: ${format.format(left / 100)}, оң жақ панель: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Жоғарғы панель: ${format.format(top / 100)}, төменгі панель: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Тазалау", showPassword: "Құпиясөзді көрсету", hidePassword: "Құпиясөзді жасыру" },
  textarea: { clear: "Тазалау" },
  timepicker: {
    confirm: "ОК",
    dismiss: "Бас тарту",
    dial: "Уақытты таңдау",
    input: "Уақытты өңдеу",
    modeToggle: "Енгізу режимін өзгерту",
  },
  timepickerInput: {
    hour: "Сағат",
    minute: "Минут",
    second: "Секунд",
    periodToggle: "Түске дейін немесе түстен кейін",
  },
  validation: {
    valueMissing: "Бұл өрісті толтыру міндетті.",
    typeMismatch: "Мәннің пішімі дұрыс емес.",
    patternMismatch: "Мән талап етілген үлгіге сәйкес келмейді.",
    tooLong: "Мән тым ұзын.",
    tooShort: "Мән тым қысқа.",
    rangeUnderflow: "Мән тым аз.",
    rangeOverflow: "Мән тым көп.",
    stepMismatch: "Мән рұқсат етілген қадамға сәйкес келмейді.",
    badInput: "Мән жарамсыз.",
    customError: "Мән жарамсыз.",
    invalidValue: "Мән жарамсыз.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("kk", translations);
export default translations;
