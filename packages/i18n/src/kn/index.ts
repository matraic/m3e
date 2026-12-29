import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "ಲೋಡ್ ಆಗುತ್ತಿದೆ…",
    noData: "ಆಯ್ಕೆಗಳಿಲ್ಲ",
    results: (count, locale) => `ಆಯ್ಕೆಗಳ ಸಂಖ್ಯೆ: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "ಎಳೆಯುವ ಹ್ಯಾಂಡಲ್" },
  calendar: {
    previousMonth: "ಹಿಂದಿನ ತಿಂಗಳು",
    previousYear: "ಹಿಂದಿನ ವರ್ಷ",
    previousMultiYear: "ಹಿಂದಿನ 24 ವರ್ಷಗಳು",
    nextMonth: "ಮುಂದಿನ ತಿಂಗಳು",
    nextYear: "ಮುಂದಿನ ವರ್ಷ",
    nextMultiYear: "ಮುಂದಿನ 24 ವರ್ಷಗಳು",
    rangeStart: "ವ್ಯಾಪ್ತಿಯ ಆರಂಭ",
    rangeEnd: "ವ್ಯಾಪ್ತಿಯ ಅಂತ್ಯ",
    specialDate: "ವಿಶೇಷ ದಿನಾಂಕ",
  },
  combobox: { clear: "ತೆರವುಗೊಳಿಸಿ" },
  dateField: { clear: "ತೆರವುಗೊಳಿಸಿ", datepicker: "ಕ್ಯಾಲೆಂಡರ್ ತೆರೆಯಿರಿ", timepicker: "ಸಮಯ ಆಯ್ಕೆಯನ್ನು ತೆರೆಯಿರಿ" },
  dateInput: {
    month: "ತಿಂಗಳು",
    day: "ದಿನ",
    year: "ವರ್ಷ",
    hour: "ಗಂಟೆ",
    minute: "ನಿಮಿಷ",
    second: "ಸೆಕೆಂಡ್",
    period: "ಅವಧಿ",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "ಮಾನ್ಯವಾದ ದಿನಾಂಕವನ್ನು ನಮೂದಿಸಿ.",
      rangeUnderflow: "ದಿನಾಂಕವು ಅನುಮತಿಸಲಾದ ಕನಿಷ್ಠ ದಿನಾಂಕಕ್ಕಿಂತ ಹಿಂದಿನದು.",
      rangeOverflow: "ದಿನಾಂಕವು ಅನುಮತಿಸಲಾದ ಗರಿಷ್ಠ ದಿನಾಂಕಕ್ಕಿಂತ ಮುಂದಿನದು.",
      customError: "ದಿನಾಂಕವು ಲಭ್ಯವಿಲ್ಲದ ವ್ಯಾಪ್ತಿಯಲ್ಲಿದೆ.",
    },
    time: {
      typeMismatch: "ಮಾನ್ಯವಾದ ಸಮಯವನ್ನು ನಮೂದಿಸಿ.",
      rangeUnderflow: "ಸಮಯವು ಅನುಮತಿಸಲಾದ ಕನಿಷ್ಠ ಸಮಯಕ್ಕಿಂತ ಹಿಂದಿನದು.",
      rangeOverflow: "ಸಮಯವು ಅನುಮತಿಸಲಾದ ಗರಿಷ್ಠ ಸಮಯಕ್ಕಿಂತ ಮುಂದಿನದು.",
      customError: "ಸಮಯವು ಲಭ್ಯವಿಲ್ಲದ ವ್ಯಾಪ್ತಿಯಲ್ಲಿದೆ.",
    },
    datetime: {
      typeMismatch: "ಮಾನ್ಯವಾದ ದಿನಾಂಕ ಮತ್ತು ಸಮಯವನ್ನು ನಮೂದಿಸಿ.",
      rangeUnderflow: "ದಿನಾಂಕ ಮತ್ತು ಸಮಯವು ಅನುಮತಿಸಲಾದ ಕನಿಷ್ಠ ಮಿತಿಗಿಂತ ಹಿಂದಿನದು.",
      rangeOverflow: "ದಿನಾಂಕ ಮತ್ತು ಸಮಯವು ಅನುಮತಿಸಲಾದ ಗರಿಷ್ಠ ಮಿತಿಗಿಂತ ಮುಂದಿನದು.",
      customError: "ದಿನಾಂಕ ಮತ್ತು ಸಮಯವು ಲಭ್ಯವಿಲ್ಲದ ವ್ಯಾಪ್ತಿಯಲ್ಲಿದೆ.",
    },
  },
  datepicker: { clear: "ತೆರವುಗೊಳಿಸಿ", confirm: "ಸರಿ", dismiss: "ರದ್ದುಮಾಡಿ", label: "ದಿನಾಂಕ ಆಯ್ಕೆಮಾಡಿ" },
  dialog: { close: "ಮುಚ್ಚಿ" },
  dropdown: { clear: "ತೆರವುಗೊಳಿಸಿ" },
  inputChip: { remove: "ತೆಗೆದುಹಾಕಿ" },
  maskedField: { clear: "ತೆರವುಗೊಳಿಸಿ" },
  maskedFieldValidation: { incomplete: "ಮೌಲ್ಯವು ಅಪೂರ್ಣವಾಗಿದೆ.", required: "ಈ ಕ್ಷೇತ್ರವನ್ನು ಭರ್ತಿ ಮಾಡಿ." },
  numberField: { clear: "ತೆರವುಗೊಳಿಸಿ", decrement: "ಕಡಿಮೆ ಮಾಡಿ", increment: "ಹೆಚ್ಚಿಸಿ" },
  numberFieldValidation: {
    badInput: "ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.",
    precision: (precision, locale) =>
      `ದಶಮಾಂಶ ಅಂಕೆಗಳ ಗರಿಷ್ಠ ಸಂಖ್ಯೆ: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "ಪ್ರತಿ ಪುಟಕ್ಕೆ ಐಟಂಗಳು:",
    all: "ಎಲ್ಲಾ",
    firstPage: "ಮೊದಲ ಪುಟ",
    previousPage: "ಹಿಂದಿನ ಪುಟ",
    nextPage: "ಮುಂದಿನ ಪುಟ",
    lastPage: "ಕೊನೆಯ ಪುಟ",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `ಒಟ್ಟು: ${format.format(length)}, ತೋರಿಸಿದ್ದು: ${format.format(0)}`
        : `ಒಟ್ಟು: ${format.format(length)}, ತೋರಿಸಿದ್ದು: ${format.format(start)}–${format.format(end)}`;
    },
  },
  searchBar: { clear: "ತೆರವುಗೊಳಿಸಿ" },
  searchView: { clear: "ತೆರವುಗೊಳಿಸಿ", close: "ಮುಚ್ಚಿ" },
  secret: { concealed: "ವಿಷಯವನ್ನು ಮರೆಮಾಡಲಾಗಿದೆ" },
  secretField: { hide: "ರಹಸ್ಯ ವಿಷಯವನ್ನು ಮರೆಮಾಡಿ", show: "ರಹಸ್ಯ ವಿಷಯವನ್ನು ತೋರಿಸಿ" },
  select: { noData: "ಆಯ್ಕೆಗಳಿಲ್ಲ" },
  slideGroup: { previousPage: "ಹಿಂದಿನ ಪುಟ", nextPage: "ಮುಂದಿನ ಪುಟ" },
  snackbar: { close: "ಮುಚ್ಚಿ" },
  splitPane: {
    resize: "ಪ್ಯಾನಲ್‌ಗಳ ಗಾತ್ರವನ್ನು ಬದಲಾಯಿಸಿ",
    equal: "ಪ್ಯಾನಲ್‌ಗಳು ಸಮಾನ ಗಾತ್ರದಲ್ಲಿವೆ",
    leftCollapsed: "ಎಡ ಪ್ಯಾನಲ್ ಕುಗ್ಗಿಸಲಾಗಿದೆ",
    rightCollapsed: "ಬಲ ಪ್ಯಾನಲ್ ಕುಗ್ಗಿಸಲಾಗಿದೆ",
    topCollapsed: "ಮೇಲಿನ ಪ್ಯಾನಲ್ ಕುಗ್ಗಿಸಲಾಗಿದೆ",
    bottomCollapsed: "ಕೆಳಗಿನ ಪ್ಯಾನಲ್ ಕುಗ್ಗಿಸಲಾಗಿದೆ",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `ಎಡ ಪ್ಯಾನಲ್: ${format.format(left / 100)}, ಬಲ ಪ್ಯಾನಲ್: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `ಮೇಲಿನ ಪ್ಯಾನಲ್: ${format.format(top / 100)}, ಕೆಳಗಿನ ಪ್ಯಾನಲ್: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "ತೆರವುಗೊಳಿಸಿ", showPassword: "ಪಾಸ್‌ವರ್ಡ್ ತೋರಿಸಿ", hidePassword: "ಪಾಸ್‌ವರ್ಡ್ ಮರೆಮಾಡಿ" },
  textarea: { clear: "ತೆರವುಗೊಳಿಸಿ" },
  timepicker: {
    confirm: "ಸರಿ",
    dismiss: "ರದ್ದುಮಾಡಿ",
    dial: "ಸಮಯ ಆಯ್ಕೆಮಾಡಿ",
    input: "ಸಮಯ ಸಂಪಾದಿಸಿ",
    modeToggle: "ಇನ್‌ಪುಟ್ ವಿಧಾನ ಬದಲಾಯಿಸಿ",
  },
  timepickerInput: { hour: "ಗಂಟೆ", minute: "ನಿಮಿಷ", second: "ಸೆಕೆಂಡ್", periodToggle: "ಪೂರ್ವಾಹ್ನ ಅಥವಾ ಅಪರಾಹ್ನ" },
  validation: {
    valueMissing: "ಈ ಕ್ಷೇತ್ರ ಅಗತ್ಯವಿದೆ.",
    typeMismatch: "ಮೌಲ್ಯವು ಸರಿಯಾದ ಸ್ವರೂಪದಲ್ಲಿಲ್ಲ.",
    patternMismatch: "ಮೌಲ್ಯವು ಅಗತ್ಯವಿರುವ ಮಾದರಿಗೆ ಹೊಂದಿಕೆಯಾಗುವುದಿಲ್ಲ.",
    tooLong: "ಮೌಲ್ಯವು ತುಂಬಾ ಉದ್ದವಾಗಿದೆ.",
    tooShort: "ಮೌಲ್ಯವು ತುಂಬಾ ಚಿಕ್ಕದಾಗಿದೆ.",
    rangeUnderflow: "ಮೌಲ್ಯವು ತುಂಬಾ ಕಡಿಮೆಯಾಗಿದೆ.",
    rangeOverflow: "ಮೌಲ್ಯವು ತುಂಬಾ ಹೆಚ್ಚಾಗಿದೆ.",
    stepMismatch: "ಮೌಲ್ಯವು ಮಾನ್ಯವಾದ ಹಂತಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗುವುದಿಲ್ಲ.",
    badInput: "ಮೌಲ್ಯವು ಅಮಾನ್ಯವಾಗಿದೆ.",
    customError: "ಮೌಲ್ಯವು ಅಮಾನ್ಯವಾಗಿದೆ.",
    invalidValue: "ಮೌಲ್ಯವು ಅಮಾನ್ಯವಾಗಿದೆ.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("kn", translations);
export default translations;
