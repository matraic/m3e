import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "בטעינה…",
    noData: "אין אפשרויות",
    results: (count, locale) => `מספר אפשרויות: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "ידית גרירה" },
  calendar: {
    previousMonth: "החודש הקודם",
    previousYear: "השנה הקודמת",
    previousMultiYear: "24 השנים הקודמות",
    nextMonth: "החודש הבא",
    nextYear: "השנה הבאה",
    nextMultiYear: "24 השנים הבאות",
    rangeStart: "תחילת הטווח",
    rangeEnd: "סוף הטווח",
    specialDate: "תאריך מיוחד",
  },
  combobox: { clear: "ניקוי" },
  dateField: { clear: "ניקוי", datepicker: "פתיחת לוח שנה", timepicker: "פתיחת בורר שעה" },
  dateInput: {
    month: "חודש",
    day: "יום",
    year: "שנה",
    hour: "שעה",
    minute: "דקה",
    second: "שנייה",
    period: "חלק ביום",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "יש להזין תאריך תקין.",
      rangeUnderflow: "התאריך מוקדם מהתאריך המינימלי.",
      rangeOverflow: "התאריך מאוחר מהתאריך המקסימלי.",
      customError: "התאריך נמצא בטווח שאינו זמין.",
    },
    time: {
      typeMismatch: "יש להזין שעה תקינה.",
      rangeUnderflow: "השעה מוקדמת מהשעה המינימלית.",
      rangeOverflow: "השעה מאוחרת מהשעה המקסימלית.",
      customError: "השעה נמצאת בטווח שאינו זמין.",
    },
    datetime: {
      typeMismatch: "יש להזין תאריך ושעה תקינים.",
      rangeUnderflow: "התאריך והשעה מוקדמים מהגבול המינימלי.",
      rangeOverflow: "התאריך והשעה מאוחרים מהגבול המקסימלי.",
      customError: "התאריך והשעה נמצאים בטווח שאינו זמין.",
    },
  },
  datepicker: { clear: "ניקוי", confirm: "אישור", dismiss: "ביטול", label: "בחירת תאריך" },
  dialog: { close: "סגירה" },
  dropdown: { clear: "ניקוי" },
  inputChip: { remove: "הסרה" },
  maskedField: { clear: "ניקוי" },
  maskedFieldValidation: { incomplete: "הערך אינו שלם.", required: "יש למלא שדה זה." },
  numberField: { clear: "ניקוי", decrement: "הפחתה", increment: "הגדלה" },
  numberFieldValidation: {
    badInput: "יש להזין מספר.",
    precision: (precision, locale) =>
      `מספר הספרות המרבי אחרי הנקודה העשרונית: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "פריטים בעמוד:",
    all: "הכול",
    firstPage: "העמוד הראשון",
    previousPage: "העמוד הקודם",
    nextPage: "העמוד הבא",
    lastPage: "העמוד האחרון",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} מתוך ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} מתוך ${format.format(length)}`;
    },
  },
  searchBar: { clear: "ניקוי" },
  searchView: { clear: "ניקוי", close: "סגירה" },
  secret: { concealed: "התוכן מוסתר" },
  secretField: { hide: "הסתרת תוכן סודי", show: "הצגת תוכן סודי" },
  select: { noData: "אין אפשרויות" },
  slideGroup: { previousPage: "העמוד הקודם", nextPage: "העמוד הבא" },
  snackbar: { close: "סגירה" },
  splitPane: {
    resize: "שינוי גודל החלוניות",
    equal: "החלוניות בגודל שווה",
    leftCollapsed: "החלונית השמאלית מכווצת",
    rightCollapsed: "החלונית הימנית מכווצת",
    topCollapsed: "החלונית העליונה מכווצת",
    bottomCollapsed: "החלונית התחתונה מכווצת",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `החלונית השמאלית: ${format.format(left / 100)}, החלונית הימנית: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `החלונית העליונה: ${format.format(top / 100)}, החלונית התחתונה: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "ניקוי", showPassword: "הצגת סיסמה", hidePassword: "הסתרת סיסמה" },
  textarea: { clear: "ניקוי" },
  timepicker: {
    confirm: "אישור",
    dismiss: "ביטול",
    dial: "בחירת שעה",
    input: "עריכת שעה",
    modeToggle: "שינוי מצב הקלט",
  },
  timepickerInput: { hour: "שעה", minute: "דקה", second: "שנייה", periodToggle: "לפני הצהריים או אחר הצהריים" },
  validation: {
    valueMissing: "שדה זה הוא שדה חובה.",
    typeMismatch: "פורמט הערך אינו תקין.",
    patternMismatch: "הערך אינו תואם לתבנית הנדרשת.",
    tooLong: "הערך ארוך מדי.",
    tooShort: "הערך קצר מדי.",
    rangeUnderflow: "הערך קטן מדי.",
    rangeOverflow: "הערך גדול מדי.",
    stepMismatch: "הערך אינו תואם לצעד תקין.",
    badInput: "הערך אינו תקין.",
    customError: "הערך אינו תקין.",
    invalidValue: "הערך אינו תקין.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("he", translations);
export default translations;
