import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "正在加载…",
    noData: "没有选项",
    results: (count, locale) => `${new Intl.NumberFormat(locale).format(count)} 个选项`,
  },
  bottomSheet: { handle: "拖动手柄" },
  calendar: {
    previousMonth: "上个月",
    previousYear: "上一年",
    previousMultiYear: "前24年",
    nextMonth: "下个月",
    nextYear: "下一年",
    nextMultiYear: "后24年",
    rangeStart: "范围开始",
    rangeEnd: "范围结束",
    specialDate: "特殊日期",
  },
  combobox: { clear: "清除" },
  dateField: { clear: "清除", datepicker: "打开日历", timepicker: "打开时间选择器" },
  dateInput: { month: "月", day: "日", year: "年", hour: "时", minute: "分", second: "秒", period: "上午或下午" },
  dateInputValidation: {
    date: {
      typeMismatch: "请输入有效日期。",
      rangeUnderflow: "日期早于最小日期。",
      rangeOverflow: "日期晚于最大日期。",
      customError: "日期位于不可选范围内。",
    },
    time: {
      typeMismatch: "请输入有效时间。",
      rangeUnderflow: "时间早于最小时间。",
      rangeOverflow: "时间晚于最大时间。",
      customError: "时间位于不可选范围内。",
    },
    datetime: {
      typeMismatch: "请输入有效的日期和时间。",
      rangeUnderflow: "日期和时间早于最小值。",
      rangeOverflow: "日期和时间晚于最大值。",
      customError: "日期和时间位于不可选范围内。",
    },
  },
  datepicker: { clear: "清除", confirm: "确定", dismiss: "取消", label: "选择日期" },
  dialog: { close: "关闭" },
  dropdown: { clear: "清除" },
  inputChip: { remove: "移除" },
  maskedField: { clear: "清除" },
  maskedFieldValidation: { incomplete: "输入不完整。", required: "请填写此字段。" },
  numberField: { clear: "清除", decrement: "减小", increment: "增大" },
  numberFieldValidation: {
    badInput: "请输入数字。",
    precision: (precision, locale) =>
      `请输入小数位数不超过 ${new Intl.NumberFormat(locale).format(precision)} 位的数字。`,
  },
  paginator: {
    itemsPerPage: "每页条目数：",
    all: "全部",
    firstPage: "第一页",
    previousPage: "上一页",
    nextPage: "下一页",
    lastPage: "最后一页",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `共 ${format.format(length)} 项，显示 ${format.format(0)} 项`
        : `共 ${format.format(length)} 项，显示第 ${format.format(start)}–${format.format(end)} 项`;
    },
  },
  searchBar: { clear: "清除" },
  searchView: { clear: "清除", close: "关闭" },
  secret: { concealed: "内容已隐藏" },
  secretField: { hide: "隐藏保密内容", show: "显示保密内容" },
  select: { noData: "没有选项" },
  slideGroup: { previousPage: "上一页", nextPage: "下一页" },
  snackbar: { close: "关闭" },
  splitPane: {
    resize: "调整面板大小",
    equal: "面板大小相同",
    leftCollapsed: "左侧面板已折叠",
    rightCollapsed: "右侧面板已折叠",
    topCollapsed: "上方面板已折叠",
    bottomCollapsed: "下方面板已折叠",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `左侧面板 ${format.format(left / 100)}，右侧面板 ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `上方面板 ${format.format(top / 100)}，下方面板 ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "清除", showPassword: "显示密码", hidePassword: "隐藏密码" },
  textarea: { clear: "清除" },
  timepicker: {
    confirm: "确定",
    dismiss: "取消",
    dial: "选择时间",
    input: "编辑时间",
    modeToggle: "切换输入模式",
  },
  timepickerInput: { hour: "时", minute: "分", second: "秒", periodToggle: "上午或下午" },
  validation: {
    valueMissing: "此字段为必填项。",
    typeMismatch: "值的格式不正确。",
    patternMismatch: "值不符合要求的格式。",
    tooLong: "值太长。",
    tooShort: "值太短。",
    rangeUnderflow: "值太小。",
    rangeOverflow: "值太大。",
    stepMismatch: "值不符合有效的步长。",
    badInput: "值无效。",
    customError: "值无效。",
    invalidValue: "值无效。",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("zh-Hans", translations);
registerTranslations("zh-CN", translations);
registerTranslations("zh-SG", translations);
export default translations;
