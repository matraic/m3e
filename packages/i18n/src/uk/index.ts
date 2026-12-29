import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Завантаження…",
    noData: "Немає варіантів",
    results: (count, locale) => {
      const category = new Intl.PluralRules(locale).select(count);
      const label =
        category === "one"
          ? "варіант"
          : category === "few"
            ? "варіанти"
            : category === "many"
              ? "варіантів"
              : "варіанта";
      return `${new Intl.NumberFormat(locale).format(count)} ${label}`;
    },
  },
  bottomSheet: { handle: "Ручка для перетягування" },
  calendar: {
    previousMonth: "Попередній місяць",
    previousYear: "Попередній рік",
    previousMultiYear: "Попередні 24 роки",
    nextMonth: "Наступний місяць",
    nextYear: "Наступний рік",
    nextMultiYear: "Наступні 24 роки",
    rangeStart: "Початок діапазону",
    rangeEnd: "Кінець діапазону",
    specialDate: "Особлива дата",
  },
  combobox: { clear: "Очистити" },
  dateField: { clear: "Очистити", datepicker: "Відкрити календар", timepicker: "Відкрити вибір часу" },
  dateInput: {
    month: "Місяць",
    day: "День",
    year: "Рік",
    hour: "Година",
    minute: "Хвилина",
    second: "Секунда",
    period: "Період",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Введіть дійсну дату.",
      rangeUnderflow: "Дата передує мінімальній дозволеній даті.",
      rangeOverflow: "Дата пізніша за максимальну дозволену дату.",
      customError: "Дата перебуває в недоступному діапазоні.",
    },
    time: {
      typeMismatch: "Введіть дійсний час.",
      rangeUnderflow: "Час передує мінімальному дозволеному часу.",
      rangeOverflow: "Час пізніший за максимальний дозволений час.",
      customError: "Час перебуває в недоступному діапазоні.",
    },
    datetime: {
      typeMismatch: "Введіть дійсні дату й час.",
      rangeUnderflow: "Дата й час передують мінімальному дозволеному значенню.",
      rangeOverflow: "Дата й час пізніші за максимальне дозволене значення.",
      customError: "Дата й час перебувають у недоступному діапазоні.",
    },
  },
  datepicker: { clear: "Очистити", confirm: "Гаразд", dismiss: "Скасувати", label: "Вибрати дату" },
  dialog: { close: "Закрити" },
  dropdown: { clear: "Очистити" },
  inputChip: { remove: "Видалити" },
  maskedField: { clear: "Очистити" },
  maskedFieldValidation: { incomplete: "Значення неповне.", required: "Заповніть це поле." },
  numberField: { clear: "Очистити", decrement: "Зменшити", increment: "Збільшити" },
  numberFieldValidation: {
    badInput: "Введіть число.",
    precision: (precision, locale) =>
      `Максимальна кількість цифр після коми: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Елементів на сторінці:",
    all: "Усі",
    firstPage: "Перша сторінка",
    previousPage: "Попередня сторінка",
    nextPage: "Наступна сторінка",
    lastPage: "Остання сторінка",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} з ${format.format(length)}`
        : `${format.format(start)} – ${format.format(end)} з ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Очистити" },
  searchView: { clear: "Очистити", close: "Закрити" },
  secret: { concealed: "Вміст приховано" },
  secretField: { hide: "Приховати секретний вміст", show: "Показати секретний вміст" },
  select: { noData: "Немає варіантів" },
  slideGroup: { previousPage: "Попередня сторінка", nextPage: "Наступна сторінка" },
  snackbar: { close: "Закрити" },
  splitPane: {
    resize: "Змінити розмір панелей",
    equal: "Панелі однакового розміру",
    leftCollapsed: "Ліву панель згорнуто",
    rightCollapsed: "Праву панель згорнуто",
    topCollapsed: "Верхню панель згорнуто",
    bottomCollapsed: "Нижню панель згорнуто",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Ліва панель: ${format.format(left / 100)}, права панель: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Верхня панель: ${format.format(top / 100)}, нижня панель: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Очистити", showPassword: "Показати пароль", hidePassword: "Приховати пароль" },
  textarea: { clear: "Очистити" },
  timepicker: {
    confirm: "Гаразд",
    dismiss: "Скасувати",
    dial: "Вибрати час",
    input: "Змінити час",
    modeToggle: "Змінити режим введення",
  },
  timepickerInput: { hour: "Година", minute: "Хвилина", second: "Секунда", periodToggle: "AM або PM" },
  validation: {
    valueMissing: "Це поле обов’язкове.",
    typeMismatch: "Значення має неправильний формат.",
    patternMismatch: "Значення не відповідає потрібному шаблону.",
    tooLong: "Значення задовге.",
    tooShort: "Значення закоротке.",
    rangeUnderflow: "Значення замале.",
    rangeOverflow: "Значення завелике.",
    stepMismatch: "Значення не відповідає допустимому кроку.",
    badInput: "Значення недійсне.",
    customError: "Значення недійсне.",
    invalidValue: "Значення недійсне.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("uk", translations);
export default translations;
