import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Се вчитува…",
    noData: "Нема опции",
    results: (count, locale) => `Број на опции: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Рачка за влечење" },
  calendar: {
    previousMonth: "Претходен месец",
    previousYear: "Претходна година",
    previousMultiYear: "Претходни 24 години",
    nextMonth: "Следен месец",
    nextYear: "Следна година",
    nextMultiYear: "Следни 24 години",
    rangeStart: "Почеток на опсегот",
    rangeEnd: "Крај на опсегот",
    specialDate: "Посебен датум",
  },
  combobox: { clear: "Исчисти" },
  dateField: { clear: "Исчисти", datepicker: "Отвори календар", timepicker: "Отвори избор на време" },
  dateInput: {
    month: "Месец",
    day: "Ден",
    year: "Година",
    hour: "Час",
    minute: "Минута",
    second: "Секунда",
    period: "Период",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Внесете валиден датум.",
      rangeUnderflow: "Датумот е пред најраниот дозволен датум.",
      rangeOverflow: "Датумот е по најдоцниот дозволен датум.",
      customError: "Датумот е во недостапен опсег.",
    },
    time: {
      typeMismatch: "Внесете валидно време.",
      rangeUnderflow: "Времето е пред најраното дозволено време.",
      rangeOverflow: "Времето е по најдоцното дозволено време.",
      customError: "Времето е во недостапен опсег.",
    },
    datetime: {
      typeMismatch: "Внесете валиден датум и време.",
      rangeUnderflow: "Датумот и времето се пред дозволениот минимум.",
      rangeOverflow: "Датумот и времето се по дозволениот максимум.",
      customError: "Датумот и времето се во недостапен опсег.",
    },
  },
  datepicker: { clear: "Исчисти", confirm: "Во ред", dismiss: "Откажи", label: "Избери датум" },
  dialog: { close: "Затвори" },
  dropdown: { clear: "Исчисти" },
  inputChip: { remove: "Отстрани" },
  maskedField: { clear: "Исчисти" },
  maskedFieldValidation: { incomplete: "Вредноста е нецелосна.", required: "Пополнете го ова поле." },
  numberField: { clear: "Исчисти", decrement: "Намали", increment: "Зголеми" },
  numberFieldValidation: {
    badInput: "Внесете број.",
    precision: (precision, locale) =>
      `Максимален број децимални места: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Ставки по страница:",
    all: "Сите",
    firstPage: "Прва страница",
    previousPage: "Претходна страница",
    nextPage: "Следна страница",
    lastPage: "Последна страница",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} од ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} од ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Исчисти" },
  searchView: { clear: "Исчисти", close: "Затвори" },
  secret: { concealed: "Содржината е скриена" },
  secretField: { hide: "Скриј тајна содржина", show: "Прикажи тајна содржина" },
  select: { noData: "Нема опции" },
  slideGroup: { previousPage: "Претходна страница", nextPage: "Следна страница" },
  snackbar: { close: "Затвори" },
  splitPane: {
    resize: "Промени ја големината на панелите",
    equal: "Панелите се со еднаква големина",
    leftCollapsed: "Левиот панел е собран",
    rightCollapsed: "Десниот панел е собран",
    topCollapsed: "Горниот панел е собран",
    bottomCollapsed: "Долниот панел е собран",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Лев панел: ${format.format(left / 100)}, десен панел: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Горен панел: ${format.format(top / 100)}, долен панел: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Исчисти", showPassword: "Прикажи лозинка", hidePassword: "Скриј лозинка" },
  textarea: { clear: "Исчисти" },
  timepicker: {
    confirm: "Во ред",
    dismiss: "Откажи",
    dial: "Избери време",
    input: "Уреди време",
    modeToggle: "Промени начин на внесување",
  },
  timepickerInput: { hour: "Час", minute: "Минута", second: "Секунда", periodToggle: "Претпладне или попладне" },
  validation: {
    valueMissing: "Ова поле е задолжително.",
    typeMismatch: "Вредноста не е во правилен формат.",
    patternMismatch: "Вредноста не одговара на потребниот образец.",
    tooLong: "Вредноста е предолга.",
    tooShort: "Вредноста е прекратка.",
    rangeUnderflow: "Вредноста е премала.",
    rangeOverflow: "Вредноста е преголема.",
    stepMismatch: "Вредноста не одговара на дозволениот чекор.",
    badInput: "Вредноста е невалидна.",
    customError: "Вредноста е невалидна.",
    invalidValue: "Вредноста е невалидна.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };
registerTranslations("mk", translations);
export default translations;
