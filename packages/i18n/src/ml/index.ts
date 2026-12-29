import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "ലോഡ് ചെയ്യുന്നു…",
    noData: "ഓപ്ഷനുകളില്ല",
    results: (count, locale) => `ഓപ്ഷനുകളുടെ എണ്ണം: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "വലിക്കാനുള്ള ഹാൻഡിൽ" },
  calendar: {
    previousMonth: "മുൻ മാസം",
    previousYear: "മുൻ വർഷം",
    previousMultiYear: "മുൻ 24 വർഷങ്ങൾ",
    nextMonth: "അടുത്ത മാസം",
    nextYear: "അടുത്ത വർഷം",
    nextMultiYear: "അടുത്ത 24 വർഷങ്ങൾ",
    rangeStart: "പരിധിയുടെ തുടക്കം",
    rangeEnd: "പരിധിയുടെ അവസാനം",
    specialDate: "പ്രത്യേക തീയതി",
  },
  combobox: { clear: "മായ്ക്കുക" },
  dateField: { clear: "മായ്ക്കുക", datepicker: "കലണ്ടർ തുറക്കുക", timepicker: "സമയം തിരഞ്ഞെടുക്കൽ തുറക്കുക" },
  dateInput: {
    month: "മാസം",
    day: "ദിവസം",
    year: "വർഷം",
    hour: "മണിക്കൂർ",
    minute: "മിനിറ്റ്",
    second: "സെക്കൻഡ്",
    period: "കാലയളവ്",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "സാധുവായ തീയതി നൽകുക.",
      rangeUnderflow: "തീയതി അനുവദിച്ച ഏറ്റവും കുറഞ്ഞ തീയതിക്ക് മുമ്പാണ്.",
      rangeOverflow: "തീയതി അനുവദിച്ച ഏറ്റവും കൂടിയ തീയതിക്ക് ശേഷമാണ്.",
      customError: "തീയതി ലഭ്യമല്ലാത്ത പരിധിയിലാണ്.",
    },
    time: {
      typeMismatch: "സാധുവായ സമയം നൽകുക.",
      rangeUnderflow: "സമയം അനുവദിച്ച ഏറ്റവും കുറഞ്ഞ സമയത്തിന് മുമ്പാണ്.",
      rangeOverflow: "സമയം അനുവദിച്ച ഏറ്റവും കൂടിയ സമയത്തിന് ശേഷമാണ്.",
      customError: "സമയം ലഭ്യമല്ലാത്ത പരിധിയിലാണ്.",
    },
    datetime: {
      typeMismatch: "സാധുവായ തീയതിയും സമയവും നൽകുക.",
      rangeUnderflow: "തീയതിയും സമയവും അനുവദിച്ച ഏറ്റവും കുറഞ്ഞ പരിധിക്ക് മുമ്പാണ്.",
      rangeOverflow: "തീയതിയും സമയവും അനുവദിച്ച ഏറ്റവും കൂടിയ പരിധിക്ക് ശേഷമാണ്.",
      customError: "തീയതിയും സമയവും ലഭ്യമല്ലാത്ത പരിധിയിലാണ്.",
    },
  },
  datepicker: { clear: "മായ്ക്കുക", confirm: "ശരി", dismiss: "റദ്ദാക്കുക", label: "തീയതി തിരഞ്ഞെടുക്കുക" },
  dialog: { close: "അടയ്ക്കുക" },
  dropdown: { clear: "മായ്ക്കുക" },
  inputChip: { remove: "നീക്കം ചെയ്യുക" },
  maskedField: { clear: "മായ്ക്കുക" },
  maskedFieldValidation: { incomplete: "മൂല്യം അപൂർണ്ണമാണ്.", required: "ഈ ഫീൽഡ് പൂരിപ്പിക്കുക." },
  numberField: { clear: "മായ്ക്കുക", decrement: "കുറയ്ക്കുക", increment: "കൂട്ടുക" },
  numberFieldValidation: {
    badInput: "ഒരു സംഖ്യ നൽകുക.",
    precision: (precision, locale) =>
      `ദശാംശ അക്കങ്ങളുടെ പരമാവധി എണ്ണം: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "ഓരോ പേജിലെയും ഇനങ്ങൾ:",
    all: "എല്ലാം",
    firstPage: "ആദ്യ പേജ്",
    previousPage: "മുൻ പേജ്",
    nextPage: "അടുത്ത പേജ്",
    lastPage: "അവസാന പേജ്",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(length)} ൽ ${format.format(0)}`
        : `${format.format(length)} ൽ ${format.format(start)}–${format.format(end)}`;
    },
  },
  searchBar: { clear: "മായ്ക്കുക" },
  searchView: { clear: "മായ്ക്കുക", close: "അടയ്ക്കുക" },
  secret: { concealed: "ഉള്ളടക്കം മറച്ചിരിക്കുന്നു" },
  secretField: { hide: "രഹസ്യ ഉള്ളടക്കം മറയ്ക്കുക", show: "രഹസ്യ ഉള്ളടക്കം കാണിക്കുക" },
  select: { noData: "ഓപ്ഷനുകളില്ല" },
  slideGroup: { previousPage: "മുൻ പേജ്", nextPage: "അടുത്ത പേജ്" },
  snackbar: { close: "അടയ്ക്കുക" },
  splitPane: {
    resize: "പാനലുകളുടെ വലുപ്പം മാറ്റുക",
    equal: "പാനലുകൾക്ക് ഒരേ വലുപ്പമാണ്",
    leftCollapsed: "ഇടത് പാനൽ ചുരുക്കിയിരിക്കുന്നു",
    rightCollapsed: "വലത് പാനൽ ചുരുക്കിയിരിക്കുന്നു",
    topCollapsed: "മുകളിലെ പാനൽ ചുരുക്കിയിരിക്കുന്നു",
    bottomCollapsed: "താഴത്തെ പാനൽ ചുരുക്കിയിരിക്കുന്നു",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `ഇടത് പാനൽ: ${format.format(left / 100)}, വലത് പാനൽ: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `മുകളിലെ പാനൽ: ${format.format(top / 100)}, താഴത്തെ പാനൽ: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "മായ്ക്കുക", showPassword: "പാസ്‌വേഡ് കാണിക്കുക", hidePassword: "പാസ്‌വേഡ് മറയ്ക്കുക" },
  textarea: { clear: "മായ്ക്കുക" },
  timepicker: {
    confirm: "ശരി",
    dismiss: "റദ്ദാക്കുക",
    dial: "സമയം തിരഞ്ഞെടുക്കുക",
    input: "സമയം തിരുത്തുക",
    modeToggle: "ഇൻപുട്ട് രീതി മാറ്റുക",
  },
  timepickerInput: {
    hour: "മണിക്കൂർ",
    minute: "മിനിറ്റ്",
    second: "സെക്കൻഡ്",
    periodToggle: "പൂർവാഹ്നം അല്ലെങ്കിൽ അപരാഹ്നം",
  },
  validation: {
    valueMissing: "ഈ ഫീൽഡ് ആവശ്യമാണ്.",
    typeMismatch: "മൂല്യം ശരിയായ രൂപത്തിലല്ല.",
    patternMismatch: "മൂല്യം ആവശ്യമായ മാതൃകയുമായി പൊരുത്തപ്പെടുന്നില്ല.",
    tooLong: "മൂല്യം വളരെ ദൈർഘ്യമേറിയതാണ്.",
    tooShort: "മൂല്യം വളരെ ചെറുതാണ്.",
    rangeUnderflow: "മൂല്യം വളരെ കുറവാണ്.",
    rangeOverflow: "മൂല്യം വളരെ കൂടുതലാണ്.",
    stepMismatch: "മൂല്യം സാധുവായ ഘട്ടവുമായി പൊരുത്തപ്പെടുന്നില്ല.",
    badInput: "മൂല്യം അസാധുവാണ്.",
    customError: "മൂല്യം അസാധുവാണ്.",
    invalidValue: "മൂല്യം അസാധുവാണ്.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("ml", translations);
export default translations;
