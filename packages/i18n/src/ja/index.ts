import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "読み込み中…",
    noData: "選択肢がありません",
    results: (count, locale) => `選択肢 ${new Intl.NumberFormat(locale).format(count)} 件`,
  },
  bottomSheet: { handle: "ドラッグハンドル" },
  calendar: {
    previousMonth: "前月",
    previousYear: "前年",
    previousMultiYear: "前の24年",
    nextMonth: "翌月",
    nextYear: "翌年",
    nextMultiYear: "次の24年",
    rangeStart: "範囲の開始日",
    rangeEnd: "範囲の終了日",
    specialDate: "特別な日付",
  },
  combobox: { clear: "クリア" },
  dateField: { clear: "クリア", datepicker: "カレンダーを開く", timepicker: "時刻選択を開く" },
  dateInput: { month: "月", day: "日", year: "年", hour: "時", minute: "分", second: "秒", period: "午前または午後" },
  dateInputValidation: {
    date: {
      typeMismatch: "有効な日付を入力してください。",
      rangeUnderflow: "日付が最小日付より前です。",
      rangeOverflow: "日付が最大日付より後です。",
      customError: "日付が選択できない範囲に含まれています。",
    },
    time: {
      typeMismatch: "有効な時刻を入力してください。",
      rangeUnderflow: "時刻が最小時刻より前です。",
      rangeOverflow: "時刻が最大時刻より後です。",
      customError: "時刻が選択できない範囲に含まれています。",
    },
    datetime: {
      typeMismatch: "有効な日時を入力してください。",
      rangeUnderflow: "日時が最小値より前です。",
      rangeOverflow: "日時が最大値より後です。",
      customError: "日時が選択できない範囲に含まれています。",
    },
  },
  datepicker: { clear: "クリア", confirm: "OK", dismiss: "キャンセル", label: "日付を選択" },
  dialog: { close: "閉じる" },
  dropdown: { clear: "クリア" },
  inputChip: { remove: "削除" },
  maskedField: { clear: "クリア" },
  maskedFieldValidation: { incomplete: "入力が完了していません。", required: "このフィールドに入力してください。" },
  numberField: { clear: "クリア", decrement: "減らす", increment: "増やす" },
  numberFieldValidation: {
    badInput: "数値を入力してください。",
    precision: (precision, locale) =>
      `小数点以下の桁数が${new Intl.NumberFormat(locale).format(precision)}桁以下の数値を入力してください。`,
  },
  paginator: {
    itemsPerPage: "1ページあたりの項目数:",
    all: "すべて",
    firstPage: "最初のページ",
    previousPage: "前のページ",
    nextPage: "次のページ",
    lastPage: "最後のページ",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(length)} 件中 ${format.format(0)} 件`
        : `${format.format(length)} 件中 ${format.format(start)}～${format.format(end)} 件`;
    },
  },
  searchBar: { clear: "クリア" },
  searchView: { clear: "クリア", close: "閉じる" },
  secret: { concealed: "コンテンツは非表示です" },
  secretField: { hide: "秘密の内容を非表示", show: "秘密の内容を表示" },
  select: { noData: "選択肢がありません" },
  slideGroup: { previousPage: "前のページ", nextPage: "次のページ" },
  snackbar: { close: "閉じる" },
  splitPane: {
    resize: "ペインのサイズを変更",
    equal: "ペインのサイズは同じです",
    leftCollapsed: "左のペインは折りたたまれています",
    rightCollapsed: "右のペインは折りたたまれています",
    topCollapsed: "上のペインは折りたたまれています",
    bottomCollapsed: "下のペインは折りたたまれています",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `左のペイン ${format.format(left / 100)}、右のペイン ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `上のペイン ${format.format(top / 100)}、下のペイン ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "クリア", showPassword: "パスワードを表示", hidePassword: "パスワードを非表示" },
  textarea: { clear: "クリア" },
  timepicker: {
    confirm: "OK",
    dismiss: "キャンセル",
    dial: "時刻を選択",
    input: "時刻を編集",
    modeToggle: "入力モードを切り替え",
  },
  timepickerInput: { hour: "時", minute: "分", second: "秒", periodToggle: "午前または午後" },
  validation: {
    valueMissing: "このフィールドは必須です。",
    typeMismatch: "値の形式が正しくありません。",
    patternMismatch: "値が必要な形式と一致しません。",
    tooLong: "値が長すぎます。",
    tooShort: "値が短すぎます。",
    rangeUnderflow: "値が小さすぎます。",
    rangeOverflow: "値が大きすぎます。",
    stepMismatch: "値が有効な刻み幅に一致しません。",
    badInput: "値が無効です。",
    customError: "値が無効です。",
    invalidValue: "値が無効です。",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("ja", translations);
export default translations;
