import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Загрузка…",
    noData: "Нет вариантов",
    results: (count, locale) => `Количество вариантов: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Ручка для перетаскивания" },
  calendar: {
    previousMonth: "Предыдущий месяц",
    previousYear: "Предыдущий год",
    previousMultiYear: "Предыдущие 24 года",
    nextMonth: "Следующий месяц",
    nextYear: "Следующий год",
    nextMultiYear: "Следующие 24 года",
    rangeStart: "Начало диапазона",
    rangeEnd: "Конец диапазона",
    specialDate: "Особая дата",
  },
  combobox: { clear: "Очистить" },
  dateField: { clear: "Очистить", datepicker: "Открыть календарь", timepicker: "Открыть выбор времени" },
  dateInput: {
    month: "Месяц",
    day: "День",
    year: "Год",
    hour: "Час",
    minute: "Минута",
    second: "Секунда",
    period: "Период",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Введите допустимую дату.",
      rangeUnderflow: "Дата раньше минимально допустимой.",
      rangeOverflow: "Дата позже максимально допустимой.",
      customError: "Дата находится в недоступном диапазоне.",
    },
    time: {
      typeMismatch: "Введите допустимое время.",
      rangeUnderflow: "Время раньше минимально допустимого.",
      rangeOverflow: "Время позже максимально допустимого.",
      customError: "Время находится в недоступном диапазоне.",
    },
    datetime: {
      typeMismatch: "Введите допустимые дату и время.",
      rangeUnderflow: "Дата и время раньше допустимого минимума.",
      rangeOverflow: "Дата и время позже допустимого максимума.",
      customError: "Дата и время находятся в недоступном диапазоне.",
    },
  },
  datepicker: { clear: "Очистить", confirm: "ОК", dismiss: "Отмена", label: "Выбрать дату" },
  dialog: { close: "Закрыть" },
  dropdown: { clear: "Очистить" },
  inputChip: { remove: "Удалить" },
  maskedField: { clear: "Очистить" },
  maskedFieldValidation: { incomplete: "Значение неполное.", required: "Заполните это поле." },
  numberField: { clear: "Очистить", decrement: "Уменьшить", increment: "Увеличить" },
  numberFieldValidation: {
    badInput: "Введите число.",
    precision: (precision, locale) =>
      `Максимальное количество знаков после запятой: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Элементов на странице:",
    all: "Все",
    firstPage: "Первая страница",
    previousPage: "Предыдущая страница",
    nextPage: "Следующая страница",
    lastPage: "Последняя страница",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} из ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} из ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Очистить" },
  searchView: { clear: "Очистить", close: "Закрыть" },
  secret: { concealed: "Содержимое скрыто" },
  secretField: { hide: "Скрыть секретное содержимое", show: "Показать секретное содержимое" },
  select: { noData: "Нет вариантов" },
  slideGroup: { previousPage: "Предыдущая страница", nextPage: "Следующая страница" },
  snackbar: { close: "Закрыть" },
  splitPane: {
    resize: "Изменить размер панелей",
    equal: "Панели одинакового размера",
    leftCollapsed: "Левая панель свёрнута",
    rightCollapsed: "Правая панель свёрнута",
    topCollapsed: "Верхняя панель свёрнута",
    bottomCollapsed: "Нижняя панель свёрнута",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Левая панель: ${format.format(left / 100)}, правая панель: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Верхняя панель: ${format.format(top / 100)}, нижняя панель: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Очистить", showPassword: "Показать пароль", hidePassword: "Скрыть пароль" },
  textarea: { clear: "Очистить" },
  timepicker: {
    confirm: "ОК",
    dismiss: "Отмена",
    dial: "Выбрать время",
    input: "Изменить время",
    modeToggle: "Изменить режим ввода",
  },
  timepickerInput: { hour: "Час", minute: "Минута", second: "Секунда", periodToggle: "До или после полудня" },
  validation: {
    valueMissing: "Это поле обязательно для заполнения.",
    typeMismatch: "Значение имеет неверный формат.",
    patternMismatch: "Значение не соответствует требуемому шаблону.",
    tooLong: "Значение слишком длинное.",
    tooShort: "Значение слишком короткое.",
    rangeUnderflow: "Значение слишком маленькое.",
    rangeOverflow: "Значение слишком большое.",
    stepMismatch: "Значение не соответствует допустимому шагу.",
    badInput: "Значение недопустимо.",
    customError: "Значение недопустимо.",
    invalidValue: "Значение недопустимо.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("ru", translations);
export default translations;
