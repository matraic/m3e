import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Yükleniyor…",
    noData: "Seçenek yok",
    results: (count, locale) => `${new Intl.NumberFormat(locale).format(count)} seçenek`,
  },
  bottomSheet: { handle: "Sürükleme tutamacı" },
  calendar: {
    previousMonth: "Önceki ay",
    previousYear: "Önceki yıl",
    previousMultiYear: "Önceki 24 yıl",
    nextMonth: "Sonraki ay",
    nextYear: "Sonraki yıl",
    nextMultiYear: "Sonraki 24 yıl",
    rangeStart: "Aralık başlangıcı",
    rangeEnd: "Aralık sonu",
    specialDate: "Özel tarih",
  },
  combobox: { clear: "Temizle" },
  dateField: { clear: "Temizle", datepicker: "Takvimi aç", timepicker: "Saat seçiciyi aç" },
  dateInput: {
    month: "Ay",
    day: "Gün",
    year: "Yıl",
    hour: "Saat",
    minute: "Dakika",
    second: "Saniye",
    period: "Dönem",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Geçerli bir tarih girin.",
      rangeUnderflow: "Tarih, izin verilen en erken tarihten önce.",
      rangeOverflow: "Tarih, izin verilen en geç tarihten sonra.",
      customError: "Tarih, kullanılamayan bir aralıkta.",
    },
    time: {
      typeMismatch: "Geçerli bir saat girin.",
      rangeUnderflow: "Saat, izin verilen en erken saatten önce.",
      rangeOverflow: "Saat, izin verilen en geç saatten sonra.",
      customError: "Saat, kullanılamayan bir aralıkta.",
    },
    datetime: {
      typeMismatch: "Geçerli bir tarih ve saat girin.",
      rangeUnderflow: "Tarih ve saat, izin verilen en erken zamandan önce.",
      rangeOverflow: "Tarih ve saat, izin verilen en geç zamandan sonra.",
      customError: "Tarih ve saat, kullanılamayan bir aralıkta.",
    },
  },
  datepicker: { clear: "Temizle", confirm: "Tamam", dismiss: "İptal", label: "Tarih seç" },
  dialog: { close: "Kapat" },
  dropdown: { clear: "Temizle" },
  inputChip: { remove: "Kaldır" },
  maskedField: { clear: "Temizle" },
  maskedFieldValidation: { incomplete: "Değer eksik.", required: "Bu alanı doldurun." },
  numberField: { clear: "Temizle", decrement: "Azalt", increment: "Artır" },
  numberFieldValidation: {
    badInput: "Bir sayı girin.",
    precision: (precision, locale) =>
      `Ondalık basamak sayısı en fazla ${new Intl.NumberFormat(locale).format(precision)} olan bir sayı girin.`,
  },
  paginator: {
    itemsPerPage: "Sayfa başına öğe:",
    all: "Tümü",
    firstPage: "İlk sayfa",
    previousPage: "Önceki sayfa",
    nextPage: "Sonraki sayfa",
    lastPage: "Son sayfa",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(length)} öğeden ${format.format(0)}`
        : `${format.format(length)} öğeden ${format.format(start)}–${format.format(end)}`;
    },
  },
  searchBar: { clear: "Temizle" },
  searchView: { clear: "Temizle", close: "Kapat" },
  secret: { concealed: "İçerik gizli" },
  secretField: { hide: "Gizli içeriği gizle", show: "Gizli içeriği göster" },
  select: { noData: "Seçenek yok" },
  slideGroup: { previousPage: "Önceki sayfa", nextPage: "Sonraki sayfa" },
  snackbar: { close: "Kapat" },
  splitPane: {
    resize: "Panelleri yeniden boyutlandır",
    equal: "Paneller eşit boyutta",
    leftCollapsed: "Sol panel daraltıldı",
    rightCollapsed: "Sağ panel daraltıldı",
    topCollapsed: "Üst panel daraltıldı",
    bottomCollapsed: "Alt panel daraltıldı",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Sol panel: ${format.format(left / 100)}, sağ panel: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Üst panel: ${format.format(top / 100)}, alt panel: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Temizle", showPassword: "Şifreyi göster", hidePassword: "Şifreyi gizle" },
  textarea: { clear: "Temizle" },
  timepicker: {
    confirm: "Tamam",
    dismiss: "İptal",
    dial: "Saat seç",
    input: "Saati düzenle",
    modeToggle: "Giriş modunu değiştir",
  },
  timepickerInput: { hour: "Saat", minute: "Dakika", second: "Saniye", periodToggle: "ÖÖ veya ÖS" },
  validation: {
    valueMissing: "Bu alan zorunludur.",
    typeMismatch: "Değer doğru biçimde değil.",
    patternMismatch: "Değer, gerekli biçimle eşleşmiyor.",
    tooLong: "Değer çok uzun.",
    tooShort: "Değer çok kısa.",
    rangeUnderflow: "Değer çok küçük.",
    rangeOverflow: "Değer çok büyük.",
    stepMismatch: "Değer geçerli bir adımla eşleşmiyor.",
    badInput: "Değer geçersiz.",
    customError: "Değer geçersiz.",
    invalidValue: "Değer geçersiz.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("tr", translations);
export default translations;
