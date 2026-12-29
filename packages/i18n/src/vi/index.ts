import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Đang tải…",
    noData: "Không có tùy chọn",
    results: (count, locale) => `${new Intl.NumberFormat(locale).format(count)} tùy chọn`,
  },
  bottomSheet: { handle: "Tay nắm kéo" },
  calendar: {
    previousMonth: "Tháng trước",
    previousYear: "Năm trước",
    previousMultiYear: "24 năm trước",
    nextMonth: "Tháng tiếp theo",
    nextYear: "Năm tiếp theo",
    nextMultiYear: "24 năm tiếp theo",
    rangeStart: "Bắt đầu khoảng",
    rangeEnd: "Kết thúc khoảng",
    specialDate: "Ngày đặc biệt",
  },
  combobox: { clear: "Xóa" },
  dateField: { clear: "Xóa", datepicker: "Mở lịch", timepicker: "Mở bộ chọn giờ" },
  dateInput: { month: "Tháng", day: "Ngày", year: "Năm", hour: "Giờ", minute: "Phút", second: "Giây", period: "Buổi" },
  dateInputValidation: {
    date: {
      typeMismatch: "Nhập ngày hợp lệ.",
      rangeUnderflow: "Ngày trước ngày tối thiểu.",
      rangeOverflow: "Ngày sau ngày tối đa.",
      customError: "Ngày nằm trong khoảng không khả dụng.",
    },
    time: {
      typeMismatch: "Nhập giờ hợp lệ.",
      rangeUnderflow: "Giờ trước giờ tối thiểu.",
      rangeOverflow: "Giờ sau giờ tối đa.",
      customError: "Giờ nằm trong khoảng không khả dụng.",
    },
    datetime: {
      typeMismatch: "Nhập ngày và giờ hợp lệ.",
      rangeUnderflow: "Ngày và giờ trước giới hạn tối thiểu.",
      rangeOverflow: "Ngày và giờ sau giới hạn tối đa.",
      customError: "Ngày và giờ nằm trong khoảng không khả dụng.",
    },
  },
  datepicker: { clear: "Xóa", confirm: "OK", dismiss: "Hủy", label: "Chọn ngày" },
  dialog: { close: "Đóng" },
  dropdown: { clear: "Xóa" },
  inputChip: { remove: "Xóa" },
  maskedField: { clear: "Xóa" },
  maskedFieldValidation: { incomplete: "Giá trị chưa hoàn chỉnh.", required: "Vui lòng điền vào trường này." },
  numberField: { clear: "Xóa", decrement: "Giảm", increment: "Tăng" },
  numberFieldValidation: {
    badInput: "Nhập một số.",
    precision: (precision, locale) =>
      `Nhập số có tối đa ${new Intl.NumberFormat(locale).format(precision)} chữ số thập phân.`,
  },
  paginator: {
    itemsPerPage: "Số mục mỗi trang:",
    all: "Tất cả",
    firstPage: "Trang đầu",
    previousPage: "Trang trước",
    nextPage: "Trang tiếp theo",
    lastPage: "Trang cuối",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} trên ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} trên ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Xóa" },
  searchView: { clear: "Xóa", close: "Đóng" },
  secret: { concealed: "Nội dung đã ẩn" },
  secretField: { hide: "Ẩn nội dung bí mật", show: "Hiện nội dung bí mật" },
  select: { noData: "Không có tùy chọn" },
  slideGroup: { previousPage: "Trang trước", nextPage: "Trang tiếp theo" },
  snackbar: { close: "Đóng" },
  splitPane: {
    resize: "Thay đổi kích thước các ngăn",
    equal: "Các ngăn có kích thước bằng nhau",
    leftCollapsed: "Ngăn bên trái đã thu gọn",
    rightCollapsed: "Ngăn bên phải đã thu gọn",
    topCollapsed: "Ngăn phía trên đã thu gọn",
    bottomCollapsed: "Ngăn phía dưới đã thu gọn",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Ngăn trái: ${format.format(left / 100)}, ngăn phải: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Ngăn trên: ${format.format(top / 100)}, ngăn dưới: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Xóa", showPassword: "Hiện mật khẩu", hidePassword: "Ẩn mật khẩu" },
  textarea: { clear: "Xóa" },
  timepicker: {
    confirm: "OK",
    dismiss: "Hủy",
    dial: "Chọn giờ",
    input: "Chỉnh sửa giờ",
    modeToggle: "Đổi chế độ nhập",
  },
  timepickerInput: { hour: "Giờ", minute: "Phút", second: "Giây", periodToggle: "SA hoặc CH" },
  validation: {
    valueMissing: "Trường này là bắt buộc.",
    typeMismatch: "Giá trị không đúng định dạng.",
    patternMismatch: "Giá trị không khớp với mẫu bắt buộc.",
    tooLong: "Giá trị quá dài.",
    tooShort: "Giá trị quá ngắn.",
    rangeUnderflow: "Giá trị quá nhỏ.",
    rangeOverflow: "Giá trị quá lớn.",
    stepMismatch: "Giá trị không khớp với bước hợp lệ.",
    badInput: "Giá trị không hợp lệ.",
    customError: "Giá trị không hợp lệ.",
    invalidValue: "Giá trị không hợp lệ.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("vi", translations);
export default translations;
