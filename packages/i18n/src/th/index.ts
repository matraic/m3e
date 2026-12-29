import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "กำลังโหลด…",
    noData: "ไม่มีตัวเลือก",
    results: (count, locale) => `${new Intl.NumberFormat(locale).format(count)} ตัวเลือก`,
  },
  bottomSheet: { handle: "ที่จับสำหรับลาก" },
  calendar: {
    previousMonth: "เดือนก่อนหน้า",
    previousYear: "ปีก่อนหน้า",
    previousMultiYear: "24 ปีก่อนหน้า",
    nextMonth: "เดือนถัดไป",
    nextYear: "ปีถัดไป",
    nextMultiYear: "24 ปีถัดไป",
    rangeStart: "จุดเริ่มต้นของช่วง",
    rangeEnd: "จุดสิ้นสุดของช่วง",
    specialDate: "วันพิเศษ",
  },
  combobox: { clear: "ล้าง" },
  dateField: { clear: "ล้าง", datepicker: "เปิดปฏิทิน", timepicker: "เปิดตัวเลือกเวลา" },
  dateInput: {
    month: "เดือน",
    day: "วัน",
    year: "ปี",
    hour: "ชั่วโมง",
    minute: "นาที",
    second: "วินาที",
    period: "ช่วงเวลา",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "ป้อนวันที่ที่ถูกต้อง",
      rangeUnderflow: "วันที่ก่อนวันที่ต่ำสุดที่อนุญาต",
      rangeOverflow: "วันที่หลังวันที่สูงสุดที่อนุญาต",
      customError: "วันที่อยู่ในช่วงที่ไม่สามารถเลือกได้",
    },
    time: {
      typeMismatch: "ป้อนเวลาที่ถูกต้อง",
      rangeUnderflow: "เวลาก่อนเวลาต่ำสุดที่อนุญาต",
      rangeOverflow: "เวลาหลังเวลาสูงสุดที่อนุญาต",
      customError: "เวลาอยู่ในช่วงที่ไม่สามารถเลือกได้",
    },
    datetime: {
      typeMismatch: "ป้อนวันที่และเวลาที่ถูกต้อง",
      rangeUnderflow: "วันที่และเวลาก่อนขีดจำกัดต่ำสุด",
      rangeOverflow: "วันที่และเวลาหลังขีดจำกัดสูงสุด",
      customError: "วันที่และเวลาอยู่ในช่วงที่ไม่สามารถเลือกได้",
    },
  },
  datepicker: { clear: "ล้าง", confirm: "ตกลง", dismiss: "ยกเลิก", label: "เลือกวันที่" },
  dialog: { close: "ปิด" },
  dropdown: { clear: "ล้าง" },
  inputChip: { remove: "นำออก" },
  maskedField: { clear: "ล้าง" },
  maskedFieldValidation: { incomplete: "ค่าไม่ครบถ้วน", required: "โปรดกรอกข้อมูลในช่องนี้" },
  numberField: { clear: "ล้าง", decrement: "ลด", increment: "เพิ่ม" },
  numberFieldValidation: {
    badInput: "ป้อนตัวเลข",
    precision: (precision, locale) =>
      `ป้อนตัวเลขที่มีทศนิยมไม่เกิน ${new Intl.NumberFormat(locale).format(precision)} ตำแหน่ง`,
  },
  paginator: {
    itemsPerPage: "รายการต่อหน้า:",
    all: "ทั้งหมด",
    firstPage: "หน้าแรก",
    previousPage: "หน้าก่อนหน้า",
    nextPage: "หน้าถัดไป",
    lastPage: "หน้าสุดท้าย",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} จาก ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} จาก ${format.format(length)}`;
    },
  },
  searchBar: { clear: "ล้าง" },
  searchView: { clear: "ล้าง", close: "ปิด" },
  secret: { concealed: "ซ่อนเนื้อหาแล้ว" },
  secretField: { hide: "ซ่อนเนื้อหาลับ", show: "แสดงเนื้อหาลับ" },
  select: { noData: "ไม่มีตัวเลือก" },
  slideGroup: { previousPage: "หน้าก่อนหน้า", nextPage: "หน้าถัดไป" },
  snackbar: { close: "ปิด" },
  splitPane: {
    resize: "ปรับขนาดแผง",
    equal: "แผงมีขนาดเท่ากัน",
    leftCollapsed: "แผงซ้ายยุบอยู่",
    rightCollapsed: "แผงขวายุบอยู่",
    topCollapsed: "แผงบนยุบอยู่",
    bottomCollapsed: "แผงล่างยุบอยู่",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `แผงซ้าย: ${format.format(left / 100)}, แผงขวา: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `แผงบน: ${format.format(top / 100)}, แผงล่าง: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "ล้าง", showPassword: "แสดงรหัสผ่าน", hidePassword: "ซ่อนรหัสผ่าน" },
  textarea: { clear: "ล้าง" },
  timepicker: {
    confirm: "ตกลง",
    dismiss: "ยกเลิก",
    dial: "เลือกเวลา",
    input: "แก้ไขเวลา",
    modeToggle: "เปลี่ยนโหมดการป้อน",
  },
  timepickerInput: { hour: "ชั่วโมง", minute: "นาที", second: "วินาที", periodToggle: "ก่อนเที่ยงหรือหลังเที่ยง" },
  validation: {
    valueMissing: "ต้องกรอกข้อมูลในช่องนี้",
    typeMismatch: "รูปแบบค่าไม่ถูกต้อง",
    patternMismatch: "ค่าไม่ตรงกับรูปแบบที่กำหนด",
    tooLong: "ค่ายาวเกินไป",
    tooShort: "ค่าสั้นเกินไป",
    rangeUnderflow: "ค่าน้อยเกินไป",
    rangeOverflow: "ค่ามากเกินไป",
    stepMismatch: "ค่าไม่ตรงกับช่วงเพิ่มลดที่ถูกต้อง",
    badInput: "ค่าไม่ถูกต้อง",
    customError: "ค่าไม่ถูกต้อง",
    invalidValue: "ค่าไม่ถูกต้อง",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("th", translations);
export default translations;
