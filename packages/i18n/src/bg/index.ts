import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Зареждане…",
    noData: "Няма опции",
    results: (count, locale) => `Брой опции: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Дръжка за плъзгане" },
  calendar: {
    previousMonth: "Предишен месец",
    previousYear: "Предишна година",
    previousMultiYear: "Предишни 24 години",
    nextMonth: "Следващ месец",
    nextYear: "Следваща година",
    nextMultiYear: "Следващи 24 години",
    rangeStart: "Начало на диапазона",
    rangeEnd: "Край на диапазона",
    specialDate: "Специална дата",
  },
  combobox: { clear: "Изчистване" },
  dateField: { clear: "Изчистване", datepicker: "Отваряне на календара", timepicker: "Отваряне на избора на час" },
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
      typeMismatch: "Въведете валидна дата.",
      rangeUnderflow: "Датата е преди най-ранната допустима дата.",
      rangeOverflow: "Датата е след най-късната допустима дата.",
      customError: "Датата е в недостъпен диапазон.",
    },
    time: {
      typeMismatch: "Въведете валиден час.",
      rangeUnderflow: "Часът е преди най-ранния допустим час.",
      rangeOverflow: "Часът е след най-късния допустим час.",
      customError: "Часът е в недостъпен диапазон.",
    },
    datetime: {
      typeMismatch: "Въведете валидни дата и час.",
      rangeUnderflow: "Датата и часът са преди допустимия минимум.",
      rangeOverflow: "Датата и часът са след допустимия максимум.",
      customError: "Датата и часът са в недостъпен диапазон.",
    },
  },
  datepicker: { clear: "Изчистване", confirm: "ОК", dismiss: "Отказ", label: "Избор на дата" },
  dialog: { close: "Затваряне" },
  dropdown: { clear: "Изчистване" },
  inputChip: { remove: "Премахване" },
  maskedField: { clear: "Изчистване" },
  maskedFieldValidation: { incomplete: "Стойността е непълна.", required: "Попълнете това поле." },
  numberField: { clear: "Изчистване", decrement: "Намаляване", increment: "Увеличаване" },
  numberFieldValidation: {
    badInput: "Въведете число.",
    precision: (precision, locale) =>
      `Максимален брой десетични знаци: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Елементи на страница:",
    all: "Всички",
    firstPage: "Първа страница",
    previousPage: "Предишна страница",
    nextPage: "Следваща страница",
    lastPage: "Последна страница",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} от ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} от ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Изчистване" },
  searchView: { clear: "Изчистване", close: "Затваряне" },
  secret: { concealed: "Съдържанието е скрито" },
  secretField: { hide: "Скриване на тайното съдържание", show: "Показване на тайното съдържание" },
  select: { noData: "Няма опции" },
  slideGroup: { previousPage: "Предишна страница", nextPage: "Следваща страница" },
  snackbar: { close: "Затваряне" },
  splitPane: {
    resize: "Промяна на размера на панелите",
    equal: "Панелите са с еднакъв размер",
    leftCollapsed: "Левият панел е свит",
    rightCollapsed: "Десният панел е свит",
    topCollapsed: "Горният панел е свит",
    bottomCollapsed: "Долният панел е свит",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Ляв панел: ${format.format(left / 100)}, десен панел: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Горен панел: ${format.format(top / 100)}, долен панел: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Изчистване", showPassword: "Показване на паролата", hidePassword: "Скриване на паролата" },
  textarea: { clear: "Изчистване" },
  timepicker: {
    confirm: "ОК",
    dismiss: "Отказ",
    dial: "Избор на час",
    input: "Редактиране на часа",
    modeToggle: "Промяна на режима на въвеждане",
  },
  timepickerInput: { hour: "Час", minute: "Минута", second: "Секунда", periodToggle: "Преди или след обяд" },
  validation: {
    valueMissing: "Това поле е задължително.",
    typeMismatch: "Стойността не е в правилния формат.",
    patternMismatch: "Стойността не съответства на изисквания шаблон.",
    tooLong: "Стойността е твърде дълга.",
    tooShort: "Стойността е твърде кратка.",
    rangeUnderflow: "Стойността е твърде малка.",
    rangeOverflow: "Стойността е твърде голяма.",
    stepMismatch: "Стойността не съответства на допустима стъпка.",
    badInput: "Стойността е невалидна.",
    customError: "Стойността е невалидна.",
    invalidValue: "Стойността е невалидна.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("bg", translations);
export default translations;
