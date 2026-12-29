import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Yüklənir…",
    noData: "Seçim yoxdur",
    results: (count, locale) => `Seçim sayı: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Sürükləmə dəstəyi" },
  calendar: {
    previousMonth: "Əvvəlki ay",
    previousYear: "Əvvəlki il",
    previousMultiYear: "Əvvəlki 24 il",
    nextMonth: "Növbəti ay",
    nextYear: "Növbəti il",
    nextMultiYear: "Növbəti 24 il",
    rangeStart: "Aralığın başlanğıcı",
    rangeEnd: "Aralığın sonu",
    specialDate: "Xüsusi tarix",
  },
  combobox: { clear: "Təmizlə" },
  dateField: { clear: "Təmizlə", datepicker: "Təqvimi aç", timepicker: "Vaxt seçicisini aç" },
  dateInput: { month: "Ay", day: "Gün", year: "İl", hour: "Saat", minute: "Dəqiqə", second: "Saniyə", period: "Dövr" },
  dateInputValidation: {
    date: {
      typeMismatch: "Etibarlı tarix daxil edin.",
      rangeUnderflow: "Tarix icazə verilən ən erkən tarixdən əvvəldir.",
      rangeOverflow: "Tarix icazə verilən ən gec tarixdən sonradır.",
      customError: "Tarix əlçatan olmayan aralıqdadır.",
    },
    time: {
      typeMismatch: "Etibarlı vaxt daxil edin.",
      rangeUnderflow: "Vaxt icazə verilən ən erkən vaxtdan əvvəldir.",
      rangeOverflow: "Vaxt icazə verilən ən gec vaxtdan sonradır.",
      customError: "Vaxt əlçatan olmayan aralıqdadır.",
    },
    datetime: {
      typeMismatch: "Etibarlı tarix və vaxt daxil edin.",
      rangeUnderflow: "Tarix və vaxt icazə verilən ən erkən zamandan əvvəldir.",
      rangeOverflow: "Tarix və vaxt icazə verilən ən gec zamandan sonradır.",
      customError: "Tarix və vaxt əlçatan olmayan aralıqdadır.",
    },
  },
  datepicker: { clear: "Təmizlə", confirm: "Oldu", dismiss: "Ləğv et", label: "Tarix seç" },
  dialog: { close: "Bağla" },
  dropdown: { clear: "Təmizlə" },
  inputChip: { remove: "Sil" },
  maskedField: { clear: "Təmizlə" },
  maskedFieldValidation: { incomplete: "Dəyər natamamdır.", required: "Bu sahəni doldurun." },
  numberField: { clear: "Təmizlə", decrement: "Azalt", increment: "Artır" },
  numberFieldValidation: {
    badInput: "Ədəd daxil edin.",
    precision: (precision, locale) =>
      `Onluq rəqəmlərin maksimum sayı: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Hər səhifədə element sayı:",
    all: "Hamısı",
    firstPage: "İlk səhifə",
    previousPage: "Əvvəlki səhifə",
    nextPage: "Növbəti səhifə",
    lastPage: "Son səhifə",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `Cəmi: ${format.format(length)}, göstərilən: ${format.format(0)}`
        : `Cəmi: ${format.format(length)}, göstərilən: ${format.format(start)}–${format.format(end)}`;
    },
  },
  searchBar: { clear: "Təmizlə" },
  searchView: { clear: "Təmizlə", close: "Bağla" },
  secret: { concealed: "Məzmun gizlədilib" },
  secretField: { hide: "Gizli məzmunu gizlət", show: "Gizli məzmunu göstər" },
  select: { noData: "Seçim yoxdur" },
  slideGroup: { previousPage: "Əvvəlki səhifə", nextPage: "Növbəti səhifə" },
  snackbar: { close: "Bağla" },
  splitPane: {
    resize: "Panellərin ölçüsünü dəyiş",
    equal: "Panellər eyni ölçüdədir",
    leftCollapsed: "Sol panel yığılmışdır",
    rightCollapsed: "Sağ panel yığılmışdır",
    topCollapsed: "Yuxarı panel yığılmışdır",
    bottomCollapsed: "Aşağı panel yığılmışdır",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Sol panel: ${format.format(left / 100)}, sağ panel: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Yuxarı panel: ${format.format(top / 100)}, aşağı panel: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Təmizlə", showPassword: "Şifrəni göstər", hidePassword: "Şifrəni gizlət" },
  textarea: { clear: "Təmizlə" },
  timepicker: {
    confirm: "Oldu",
    dismiss: "Ləğv et",
    dial: "Vaxt seç",
    input: "Vaxtı redaktə et",
    modeToggle: "Daxiletmə rejimini dəyiş",
  },
  timepickerInput: { hour: "Saat", minute: "Dəqiqə", second: "Saniyə", periodToggle: "Günortadan əvvəl və ya sonra" },
  validation: {
    valueMissing: "Bu sahə mütləq doldurulmalıdır.",
    typeMismatch: "Dəyərin formatı düzgün deyil.",
    patternMismatch: "Dəyər tələb olunan nümunəyə uyğun deyil.",
    tooLong: "Dəyər çox uzundur.",
    tooShort: "Dəyər çox qısadır.",
    rangeUnderflow: "Dəyər çox kiçikdir.",
    rangeOverflow: "Dəyər çox böyükdür.",
    stepMismatch: "Dəyər etibarlı addıma uyğun deyil.",
    badInput: "Dəyər etibarsızdır.",
    customError: "Dəyər etibarsızdır.",
    invalidValue: "Dəyər etibarsızdır.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("az", translations);
export default translations;
