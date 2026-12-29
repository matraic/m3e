import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "පූරණය වෙමින්…",
    noData: "විකල්ප නැත",
    results: (count, locale) => `විකල්ප ගණන: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "ඇදීමට හසුරුව" },
  calendar: {
    previousMonth: "පෙර මාසය",
    previousYear: "පෙර වර්ෂය",
    previousMultiYear: "පෙර වර්ෂ 24",
    nextMonth: "ඊළඟ මාසය",
    nextYear: "ඊළඟ වර්ෂය",
    nextMultiYear: "ඊළඟ වර්ෂ 24",
    rangeStart: "පරාසයේ ආරම්භය",
    rangeEnd: "පරාසයේ අවසානය",
    specialDate: "විශේෂ දිනය",
  },
  combobox: { clear: "හිස් කරන්න" },
  dateField: { clear: "හිස් කරන්න", datepicker: "දින දර්ශනය විවෘත කරන්න", timepicker: "වේලාව තේරීම විවෘත කරන්න" },
  dateInput: {
    month: "මාසය",
    day: "දිනය",
    year: "වර්ෂය",
    hour: "පැය",
    minute: "මිනිත්තුව",
    second: "තත්පරය",
    period: "කාල සීමාව",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "වලංගු දිනයක් ඇතුළත් කරන්න.",
      rangeUnderflow: "දිනය අවසර දී ඇති මුල්ම දිනයට පෙරය.",
      rangeOverflow: "දිනය අවසර දී ඇති අවසාන දිනයට පසුය.",
      customError: "දිනය ලබා ගත නොහැකි පරාසයක ඇත.",
    },
    time: {
      typeMismatch: "වලංගු වේලාවක් ඇතුළත් කරන්න.",
      rangeUnderflow: "වේලාව අවසර දී ඇති මුල්ම වේලාවට පෙරය.",
      rangeOverflow: "වේලාව අවසර දී ඇති අවසාන වේලාවට පසුය.",
      customError: "වේලාව ලබා ගත නොහැකි පරාසයක ඇත.",
    },
    datetime: {
      typeMismatch: "වලංගු දිනයක් සහ වේලාවක් ඇතුළත් කරන්න.",
      rangeUnderflow: "දිනය සහ වේලාව අවසර දී ඇති අවම සීමාවට පෙරය.",
      rangeOverflow: "දිනය සහ වේලාව අවසර දී ඇති උපරිම සීමාවට පසුය.",
      customError: "දිනය සහ වේලාව ලබා ගත නොහැකි පරාසයක ඇත.",
    },
  },
  datepicker: { clear: "හිස් කරන්න", confirm: "හරි", dismiss: "අවලංගු කරන්න", label: "දිනය තෝරන්න" },
  dialog: { close: "වසන්න" },
  dropdown: { clear: "හිස් කරන්න" },
  inputChip: { remove: "ඉවත් කරන්න" },
  maskedField: { clear: "හිස් කරන්න" },
  maskedFieldValidation: { incomplete: "අගය සම්පූර්ණ නැත.", required: "මෙම ක්ෂේත්‍රය පුරවන්න." },
  numberField: { clear: "හිස් කරන්න", decrement: "අඩු කරන්න", increment: "වැඩි කරන්න" },
  numberFieldValidation: {
    badInput: "අංකයක් ඇතුළත් කරන්න.",
    precision: (precision, locale) => `දශම ඉලක්කම් උපරිම ගණන: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "පිටුවකට අයිතම:",
    all: "සියල්ල",
    firstPage: "පළමු පිටුව",
    previousPage: "පෙර පිටුව",
    nextPage: "ඊළඟ පිටුව",
    lastPage: "අවසන් පිටුව",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `මුළු ගණන: ${format.format(length)}, පෙන්වන ගණන: ${format.format(0)}`
        : `මුළු ගණන: ${format.format(length)}, පෙන්වන්නේ: ${format.format(start)}–${format.format(end)}`;
    },
  },
  searchBar: { clear: "හිස් කරන්න" },
  searchView: { clear: "හිස් කරන්න", close: "වසන්න" },
  secret: { concealed: "අන්තර්ගතය සඟවා ඇත" },
  secretField: { hide: "රහස් අන්තර්ගතය සඟවන්න", show: "රහස් අන්තර්ගතය පෙන්වන්න" },
  select: { noData: "විකල්ප නැත" },
  slideGroup: { previousPage: "පෙර පිටුව", nextPage: "ඊළඟ පිටුව" },
  snackbar: { close: "වසන්න" },
  splitPane: {
    resize: "පැනලවල ප්‍රමාණය වෙනස් කරන්න",
    equal: "පැනලවල ප්‍රමාණය සමානයි",
    leftCollapsed: "වම් පැනලය හකුළා ඇත",
    rightCollapsed: "දකුණු පැනලය හකුළා ඇත",
    topCollapsed: "ඉහළ පැනලය හකුළා ඇත",
    bottomCollapsed: "පහළ පැනලය හකුළා ඇත",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `වම් පැනලය: ${format.format(left / 100)}, දකුණු පැනලය: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `ඉහළ පැනලය: ${format.format(top / 100)}, පහළ පැනලය: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "හිස් කරන්න", showPassword: "මුරපදය පෙන්වන්න", hidePassword: "මුරපදය සඟවන්න" },
  textarea: { clear: "හිස් කරන්න" },
  timepicker: {
    confirm: "හරි",
    dismiss: "අවලංගු කරන්න",
    dial: "වේලාව තෝරන්න",
    input: "වේලාව වෙනස් කරන්න",
    modeToggle: "ආදාන ක්‍රමය වෙනස් කරන්න",
  },
  timepickerInput: { hour: "පැය", minute: "මිනිත්තුව", second: "තත්පරය", periodToggle: "පෙරවරු හෝ පස්වරු" },
  validation: {
    valueMissing: "මෙම ක්ෂේත්‍රය අවශ්‍යයි.",
    typeMismatch: "අගය නිවැරදි ආකෘතියේ නැත.",
    patternMismatch: "අගය අවශ්‍ය රටාවට නොගැළපේ.",
    tooLong: "අගය ඉතා දිගුයි.",
    tooShort: "අගය ඉතා කෙටියි.",
    rangeUnderflow: "අගය ඉතා කුඩායි.",
    rangeOverflow: "අගය ඉතා විශාලයි.",
    stepMismatch: "අගය වලංගු පියවරකට නොගැළපේ.",
    badInput: "අගය වලංගු නොවේ.",
    customError: "අගය වලංගු නොවේ.",
    invalidValue: "අගය වලංගු නොවේ.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("si", translations);
export default translations;
