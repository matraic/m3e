import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Բեռնվում է…",
    noData: "Տարբերակներ չկան",
    results: (count, locale) => `Տարբերակների քանակը՝ ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Քաշելու բռնակ" },
  calendar: {
    previousMonth: "Նախորդ ամիս",
    previousYear: "Նախորդ տարի",
    previousMultiYear: "Նախորդ 24 տարին",
    nextMonth: "Հաջորդ ամիս",
    nextYear: "Հաջորդ տարի",
    nextMultiYear: "Հաջորդ 24 տարին",
    rangeStart: "Միջակայքի սկիզբ",
    rangeEnd: "Միջակայքի ավարտ",
    specialDate: "Հատուկ ամսաթիվ",
  },
  combobox: { clear: "Մաքրել" },
  dateField: { clear: "Մաքրել", datepicker: "Բացել օրացույցը", timepicker: "Բացել ժամի ընտրությունը" },
  dateInput: {
    month: "Ամիս",
    day: "Օր",
    year: "Տարի",
    hour: "Ժամ",
    minute: "Րոպե",
    second: "Վայրկյան",
    period: "Ժամանակահատված",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Մուտքագրեք վավեր ամսաթիվ։",
      rangeUnderflow: "Ամսաթիվը թույլատրելի ամենավաղ ամսաթվից առաջ է։",
      rangeOverflow: "Ամսաթիվը թույլատրելի ամենաուշ ամսաթվից հետո է։",
      customError: "Ամսաթիվը անհասանելի միջակայքում է։",
    },
    time: {
      typeMismatch: "Մուտքագրեք վավեր ժամ։",
      rangeUnderflow: "Ժամը թույլատրելի ամենավաղ ժամից առաջ է։",
      rangeOverflow: "Ժամը թույլատրելի ամենաուշ ժամից հետո է։",
      customError: "Ժամը անհասանելի միջակայքում է։",
    },
    datetime: {
      typeMismatch: "Մուտքագրեք վավեր ամսաթիվ և ժամ։",
      rangeUnderflow: "Ամսաթիվն ու ժամը թույլատրելի ամենավաղ պահից առաջ են։",
      rangeOverflow: "Ամսաթիվն ու ժամը թույլատրելի ամենաուշ պահից հետո են։",
      customError: "Ամսաթիվն ու ժամը անհասանելի միջակայքում են։",
    },
  },
  datepicker: { clear: "Մաքրել", confirm: "Լավ", dismiss: "Չեղարկել", label: "Ընտրել ամսաթիվ" },
  dialog: { close: "Փակել" },
  dropdown: { clear: "Մաքրել" },
  inputChip: { remove: "Հեռացնել" },
  maskedField: { clear: "Մաքրել" },
  maskedFieldValidation: { incomplete: "Արժեքը լրիվ չէ։", required: "Լրացրեք այս դաշտը։" },
  numberField: { clear: "Մաքրել", decrement: "Նվազեցնել", increment: "Ավելացնել" },
  numberFieldValidation: {
    badInput: "Մուտքագրեք թիվ։",
    precision: (precision, locale) =>
      `Տասնորդական թվանշանների առավելագույն քանակը՝ ${new Intl.NumberFormat(locale).format(precision)}։`,
  },
  paginator: {
    itemsPerPage: "Տարրեր մեկ էջում՝",
    all: "Բոլորը",
    firstPage: "Առաջին էջ",
    previousPage: "Նախորդ էջ",
    nextPage: "Հաջորդ էջ",
    lastPage: "Վերջին էջ",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `Ընդամենը՝ ${format.format(length)}, ցուցադրված՝ ${format.format(0)}`
        : `Ընդամենը՝ ${format.format(length)}, ցուցադրված՝ ${format.format(start)}–${format.format(end)}`;
    },
  },
  searchBar: { clear: "Մաքրել" },
  searchView: { clear: "Մաքրել", close: "Փակել" },
  secret: { concealed: "Բովանդակությունը թաքցված է" },
  secretField: { hide: "Թաքցնել գաղտնի բովանդակությունը", show: "Ցույց տալ գաղտնի բովանդակությունը" },
  select: { noData: "Տարբերակներ չկան" },
  slideGroup: { previousPage: "Նախորդ էջ", nextPage: "Հաջորդ էջ" },
  snackbar: { close: "Փակել" },
  splitPane: {
    resize: "Փոխել վահանակների չափերը",
    equal: "Վահանակները նույն չափի են",
    leftCollapsed: "Ձախ վահանակը ծալված է",
    rightCollapsed: "Աջ վահանակը ծալված է",
    topCollapsed: "Վերին վահանակը ծալված է",
    bottomCollapsed: "Ստորին վահանակը ծալված է",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Ձախ վահանակ՝ ${format.format(left / 100)}, աջ վահանակ՝ ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Վերին վահանակ՝ ${format.format(top / 100)}, ստորին վահանակ՝ ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Մաքրել", showPassword: "Ցույց տալ գաղտնաբառը", hidePassword: "Թաքցնել գաղտնաբառը" },
  textarea: { clear: "Մաքրել" },
  timepicker: {
    confirm: "Լավ",
    dismiss: "Չեղարկել",
    dial: "Ընտրել ժամը",
    input: "Խմբագրել ժամը",
    modeToggle: "Փոխել մուտքագրման եղանակը",
  },
  timepickerInput: { hour: "Ժամ", minute: "Րոպե", second: "Վայրկյան", periodToggle: "Մինչև կեսօր կամ կեսօրից հետո" },
  validation: {
    valueMissing: "Այս դաշտը պարտադիր է։",
    typeMismatch: "Արժեքի ձևաչափը ճիշտ չէ։",
    patternMismatch: "Արժեքը չի համապատասխանում պահանջվող ձևաչափին։",
    tooLong: "Արժեքը չափազանց երկար է։",
    tooShort: "Արժեքը չափազանց կարճ է։",
    rangeUnderflow: "Արժեքը չափազանց փոքր է։",
    rangeOverflow: "Արժեքը չափազանց մեծ է։",
    stepMismatch: "Արժեքը չի համապատասխանում թույլատրելի քայլին։",
    badInput: "Արժեքը վավեր չէ։",
    customError: "Արժեքը վավեր չէ։",
    invalidValue: "Արժեքը վավեր չէ։",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("hy", translations);
export default translations;
