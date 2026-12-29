import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Учитавање…",
    noData: "Нема опција",
    results: (count, locale) => `Број опција: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Ручка за превлачење" },
  calendar: {
    previousMonth: "Претходни месец",
    previousYear: "Претходна година",
    previousMultiYear: "Претходне 24 године",
    nextMonth: "Следећи месец",
    nextYear: "Следећа година",
    nextMultiYear: "Следеће 24 године",
    rangeStart: "Почетак опсега",
    rangeEnd: "Крај опсега",
    specialDate: "Посебан датум",
  },
  combobox: { clear: "Обриши" },
  dateField: { clear: "Обриши", datepicker: "Отвори календар", timepicker: "Отвори избор времена" },
  dateInput: {
    month: "Месец",
    day: "Дан",
    year: "Година",
    hour: "Сат",
    minute: "Минут",
    second: "Секунда",
    period: "Део дана",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Унесите исправан датум.",
      rangeUnderflow: "Датум је пре најранијег дозвољеног датума.",
      rangeOverflow: "Датум је после најкаснијег дозвољеног датума.",
      customError: "Датум је у недоступном опсегу.",
    },
    time: {
      typeMismatch: "Унесите исправно време.",
      rangeUnderflow: "Време је пре најранијег дозвољеног времена.",
      rangeOverflow: "Време је после најкаснијег дозвољеног времена.",
      customError: "Време је у недоступном опсегу.",
    },
    datetime: {
      typeMismatch: "Унесите исправан датум и време.",
      rangeUnderflow: "Датум и време су пре дозвољеног минимума.",
      rangeOverflow: "Датум и време су после дозвољеног максимума.",
      customError: "Датум и време су у недоступном опсегу.",
    },
  },
  datepicker: { clear: "Обриши", confirm: "У реду", dismiss: "Откажи", label: "Изабери датум" },
  dialog: { close: "Затвори" },
  dropdown: { clear: "Обриши" },
  inputChip: { remove: "Уклони" },
  maskedField: { clear: "Обриши" },
  maskedFieldValidation: { incomplete: "Вредност је непотпуна.", required: "Попуните ово поље." },
  numberField: { clear: "Обриши", decrement: "Смањи", increment: "Повећај" },
  numberFieldValidation: {
    badInput: "Унесите број.",
    precision: (precision, locale) =>
      `Највећи број децималних места: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Ставки по страници:",
    all: "Све",
    firstPage: "Прва страница",
    previousPage: "Претходна страница",
    nextPage: "Следећа страница",
    lastPage: "Последња страница",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} од ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} од ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Обриши" },
  searchView: { clear: "Обриши", close: "Затвори" },
  secret: { concealed: "Садржај је скривен" },
  secretField: { hide: "Сакриј тајни садржај", show: "Прикажи тајни садржај" },
  select: { noData: "Нема опција" },
  slideGroup: { previousPage: "Претходна страница", nextPage: "Следећа страница" },
  snackbar: { close: "Затвори" },
  splitPane: {
    resize: "Промени величину панела",
    equal: "Панели су једнаке величине",
    leftCollapsed: "Леви панел је скупљен",
    rightCollapsed: "Десни панел је скупљен",
    topCollapsed: "Горњи панел је скупљен",
    bottomCollapsed: "Доњи панел је скупљен",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Леви панел: ${format.format(left / 100)}, десни панел: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Горњи панел: ${format.format(top / 100)}, доњи панел: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Обриши", showPassword: "Прикажи лозинку", hidePassword: "Сакриј лозинку" },
  textarea: { clear: "Обриши" },
  timepicker: {
    confirm: "У реду",
    dismiss: "Откажи",
    dial: "Изабери време",
    input: "Измени време",
    modeToggle: "Промени начин уноса",
  },
  timepickerInput: { hour: "Сат", minute: "Минут", second: "Секунда", periodToggle: "Пре или после подне" },
  validation: {
    valueMissing: "Ово поље је обавезно.",
    typeMismatch: "Вредност није у исправном формату.",
    patternMismatch: "Вредност не одговара траженом обрасцу.",
    tooLong: "Вредност је предугачка.",
    tooShort: "Вредност је прекратка.",
    rangeUnderflow: "Вредност је премала.",
    rangeOverflow: "Вредност је превелика.",
    stepMismatch: "Вредност не одговара исправном кораку.",
    badInput: "Вредност није исправна.",
    customError: "Вредност није исправна.",
    invalidValue: "Вредност није исправна.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("sr", translations);
export default translations;
