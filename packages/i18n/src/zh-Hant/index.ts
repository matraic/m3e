import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "載入中…",
    noData: "沒有選項",
    results: (count, locale) => `${new Intl.NumberFormat(locale).format(count)} 個選項`,
  },
  bottomSheet: { handle: "拖曳控點" },
  calendar: {
    previousMonth: "上個月",
    previousYear: "上一年",
    previousMultiYear: "前 24 年",
    nextMonth: "下個月",
    nextYear: "下一年",
    nextMultiYear: "後 24 年",
    rangeStart: "範圍開始",
    rangeEnd: "範圍結束",
    specialDate: "特殊日期",
  },
  combobox: { clear: "清除" },
  dateField: { clear: "清除", datepicker: "開啟日曆", timepicker: "開啟時間選擇器" },
  dateInput: { month: "月", day: "日", year: "年", hour: "時", minute: "分", second: "秒", period: "上午或下午" },
  dateInputValidation: {
    date: {
      typeMismatch: "請輸入有效日期。",
      rangeUnderflow: "日期早於最早允許的日期。",
      rangeOverflow: "日期晚於最晚允許的日期。",
      customError: "日期位於無法選取的範圍內。",
    },
    time: {
      typeMismatch: "請輸入有效時間。",
      rangeUnderflow: "時間早於最早允許的時間。",
      rangeOverflow: "時間晚於最晚允許的時間。",
      customError: "時間位於無法選取的範圍內。",
    },
    datetime: {
      typeMismatch: "請輸入有效的日期和時間。",
      rangeUnderflow: "日期和時間早於最小值。",
      rangeOverflow: "日期和時間晚於最大值。",
      customError: "日期和時間位於無法選取的範圍內。",
    },
  },
  datepicker: { clear: "清除", confirm: "確定", dismiss: "取消", label: "選取日期" },
  dialog: { close: "關閉" },
  dropdown: { clear: "清除" },
  inputChip: { remove: "移除" },
  maskedField: { clear: "清除" },
  maskedFieldValidation: { incomplete: "輸入不完整。", required: "請填寫此欄位。" },
  numberField: { clear: "清除", decrement: "減少", increment: "增加" },
  numberFieldValidation: {
    badInput: "請輸入數字。",
    precision: (precision, locale) =>
      `請輸入小數位數不超過 ${new Intl.NumberFormat(locale).format(precision)} 位的數字。`,
  },
  paginator: {
    itemsPerPage: "每頁項目數：",
    all: "全部",
    firstPage: "第一頁",
    previousPage: "上一頁",
    nextPage: "下一頁",
    lastPage: "最後一頁",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `共 ${format.format(length)} 項，顯示 ${format.format(0)} 項`
        : `共 ${format.format(length)} 項，顯示第 ${format.format(start)}–${format.format(end)} 項`;
    },
  },
  searchBar: { clear: "清除" },
  searchView: { clear: "清除", close: "關閉" },
  secret: { concealed: "內容已隱藏" },
  secretField: { hide: "隱藏機密內容", show: "顯示機密內容" },
  select: { noData: "沒有選項" },
  slideGroup: { previousPage: "上一頁", nextPage: "下一頁" },
  snackbar: { close: "關閉" },
  splitPane: {
    resize: "調整面板大小",
    equal: "面板大小相同",
    leftCollapsed: "左側面板已收合",
    rightCollapsed: "右側面板已收合",
    topCollapsed: "上方面板已收合",
    bottomCollapsed: "下方面板已收合",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `左側面板 ${format.format(left / 100)}，右側面板 ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `上方面板 ${format.format(top / 100)}，下方面板 ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "清除", showPassword: "顯示密碼", hidePassword: "隱藏密碼" },
  textarea: { clear: "清除" },
  timepicker: {
    confirm: "確定",
    dismiss: "取消",
    dial: "選取時間",
    input: "編輯時間",
    modeToggle: "切換輸入模式",
  },
  timepickerInput: { hour: "時", minute: "分", second: "秒", periodToggle: "上午或下午" },
  validation: {
    valueMissing: "此欄位為必填。",
    typeMismatch: "值的格式不正確。",
    patternMismatch: "值不符合要求的格式。",
    tooLong: "值太長。",
    tooShort: "值太短。",
    rangeUnderflow: "值太小。",
    rangeOverflow: "值太大。",
    stepMismatch: "值不符合有效的增量。",
    badInput: "值無效。",
    customError: "值無效。",
    invalidValue: "值無效。",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("zh-Hant", translations);
registerTranslations("zh-TW", translations);
registerTranslations("zh-HK", translations);
registerTranslations("zh-MO", translations);
export default translations;
