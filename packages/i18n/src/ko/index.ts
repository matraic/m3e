import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "불러오는 중…",
    noData: "옵션이 없습니다",
    results: (count, locale) => `옵션 ${new Intl.NumberFormat(locale).format(count)}개`,
  },
  bottomSheet: { handle: "드래그 핸들" },
  calendar: {
    previousMonth: "이전 달",
    previousYear: "이전 연도",
    previousMultiYear: "이전 24년",
    nextMonth: "다음 달",
    nextYear: "다음 연도",
    nextMultiYear: "다음 24년",
    rangeStart: "범위 시작",
    rangeEnd: "범위 끝",
    specialDate: "특별한 날짜",
  },
  combobox: { clear: "지우기" },
  dateField: { clear: "지우기", datepicker: "달력 열기", timepicker: "시간 선택기 열기" },
  dateInput: { month: "월", day: "일", year: "년", hour: "시", minute: "분", second: "초", period: "오전 또는 오후" },
  dateInputValidation: {
    date: {
      typeMismatch: "유효한 날짜를 입력하세요.",
      rangeUnderflow: "날짜가 최소 날짜보다 빠릅니다.",
      rangeOverflow: "날짜가 최대 날짜보다 늦습니다.",
      customError: "날짜가 선택할 수 없는 범위에 있습니다.",
    },
    time: {
      typeMismatch: "유효한 시간을 입력하세요.",
      rangeUnderflow: "시간이 최소 시간보다 빠릅니다.",
      rangeOverflow: "시간이 최대 시간보다 늦습니다.",
      customError: "시간이 선택할 수 없는 범위에 있습니다.",
    },
    datetime: {
      typeMismatch: "유효한 날짜와 시간을 입력하세요.",
      rangeUnderflow: "날짜와 시간이 최솟값보다 빠릅니다.",
      rangeOverflow: "날짜와 시간이 최댓값보다 늦습니다.",
      customError: "날짜와 시간이 선택할 수 없는 범위에 있습니다.",
    },
  },
  datepicker: { clear: "지우기", confirm: "확인", dismiss: "취소", label: "날짜 선택" },
  dialog: { close: "닫기" },
  dropdown: { clear: "지우기" },
  inputChip: { remove: "제거" },
  maskedField: { clear: "지우기" },
  maskedFieldValidation: { incomplete: "입력이 완료되지 않았습니다.", required: "이 필드를 입력하세요." },
  numberField: { clear: "지우기", decrement: "줄이기", increment: "늘리기" },
  numberFieldValidation: {
    badInput: "숫자를 입력하세요.",
    precision: (precision, locale) =>
      `소수점 이하 자릿수가 ${new Intl.NumberFormat(locale).format(precision)}자리 이하인 숫자를 입력하세요.`,
  },
  paginator: {
    itemsPerPage: "페이지당 항목 수:",
    all: "전체",
    firstPage: "첫 페이지",
    previousPage: "이전 페이지",
    nextPage: "다음 페이지",
    lastPage: "마지막 페이지",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `전체 ${format.format(length)}개 중 ${format.format(0)}개`
        : `전체 ${format.format(length)}개 중 ${format.format(start)}–${format.format(end)}`;
    },
  },
  searchBar: { clear: "지우기" },
  searchView: { clear: "지우기", close: "닫기" },
  secret: { concealed: "내용이 숨겨져 있습니다" },
  secretField: { hide: "비밀 내용 숨기기", show: "비밀 내용 표시" },
  select: { noData: "옵션이 없습니다" },
  slideGroup: { previousPage: "이전 페이지", nextPage: "다음 페이지" },
  snackbar: { close: "닫기" },
  splitPane: {
    resize: "창 크기 조정",
    equal: "창 크기가 같습니다",
    leftCollapsed: "왼쪽 창이 접혀 있습니다",
    rightCollapsed: "오른쪽 창이 접혀 있습니다",
    topCollapsed: "위쪽 창이 접혀 있습니다",
    bottomCollapsed: "아래쪽 창이 접혀 있습니다",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `왼쪽 창 ${format.format(left / 100)}, 오른쪽 창 ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `위쪽 창 ${format.format(top / 100)}, 아래쪽 창 ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "지우기", showPassword: "비밀번호 표시", hidePassword: "비밀번호 숨기기" },
  textarea: { clear: "지우기" },
  timepicker: {
    confirm: "확인",
    dismiss: "취소",
    dial: "시간 선택",
    input: "시간 수정",
    modeToggle: "입력 방식 전환",
  },
  timepickerInput: { hour: "시", minute: "분", second: "초", periodToggle: "오전 또는 오후" },
  validation: {
    valueMissing: "이 필드는 필수입니다.",
    typeMismatch: "값의 형식이 올바르지 않습니다.",
    patternMismatch: "값이 필요한 패턴과 일치하지 않습니다.",
    tooLong: "값이 너무 깁니다.",
    tooShort: "값이 너무 짧습니다.",
    rangeUnderflow: "값이 너무 작습니다.",
    rangeOverflow: "값이 너무 큽니다.",
    stepMismatch: "값이 유효한 간격에 맞지 않습니다.",
    badInput: "값이 유효하지 않습니다.",
    customError: "값이 유효하지 않습니다.",
    invalidValue: "값이 유효하지 않습니다.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("ko", translations);
export default translations;
