import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Memuatkan…",
    noData: "Tiada pilihan",
    results: (count, locale) => `Bilangan pilihan: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Pemegang seretan" },
  calendar: {
    previousMonth: "Bulan sebelumnya",
    previousYear: "Tahun sebelumnya",
    previousMultiYear: "24 tahun sebelumnya",
    nextMonth: "Bulan berikutnya",
    nextYear: "Tahun berikutnya",
    nextMultiYear: "24 tahun berikutnya",
    rangeStart: "Permulaan julat",
    rangeEnd: "Akhir julat",
    specialDate: "Tarikh khas",
  },
  combobox: { clear: "Kosongkan" },
  dateField: { clear: "Kosongkan", datepicker: "Buka kalendar", timepicker: "Buka pemilih masa" },
  dateInput: {
    month: "Bulan",
    day: "Hari",
    year: "Tahun",
    hour: "Jam",
    minute: "Minit",
    second: "Saat",
    period: "Tempoh",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Masukkan tarikh yang sah.",
      rangeUnderflow: "Tarikh lebih awal daripada tarikh minimum.",
      rangeOverflow: "Tarikh lebih lewat daripada tarikh maksimum.",
      customError: "Tarikh berada dalam julat yang tidak tersedia.",
    },
    time: {
      typeMismatch: "Masukkan masa yang sah.",
      rangeUnderflow: "Masa lebih awal daripada masa minimum.",
      rangeOverflow: "Masa lebih lewat daripada masa maksimum.",
      customError: "Masa berada dalam julat yang tidak tersedia.",
    },
    datetime: {
      typeMismatch: "Masukkan tarikh dan masa yang sah.",
      rangeUnderflow: "Tarikh dan masa lebih awal daripada had minimum.",
      rangeOverflow: "Tarikh dan masa lebih lewat daripada had maksimum.",
      customError: "Tarikh dan masa berada dalam julat yang tidak tersedia.",
    },
  },
  datepicker: { clear: "Kosongkan", confirm: "OK", dismiss: "Batal", label: "Pilih tarikh" },
  dialog: { close: "Tutup" },
  dropdown: { clear: "Kosongkan" },
  inputChip: { remove: "Alih keluar" },
  maskedField: { clear: "Kosongkan" },
  maskedFieldValidation: { incomplete: "Nilai tidak lengkap.", required: "Isi medan ini." },
  numberField: { clear: "Kosongkan", decrement: "Kurangkan", increment: "Tambah" },
  numberFieldValidation: {
    badInput: "Masukkan nombor.",
    precision: (precision, locale) =>
      `Bilangan maksimum tempat perpuluhan: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Item setiap halaman:",
    all: "Semua",
    firstPage: "Halaman pertama",
    previousPage: "Halaman sebelumnya",
    nextPage: "Halaman berikutnya",
    lastPage: "Halaman terakhir",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} daripada ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} daripada ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Kosongkan" },
  searchView: { clear: "Kosongkan", close: "Tutup" },
  secret: { concealed: "Kandungan disembunyikan" },
  secretField: { hide: "Sembunyikan kandungan rahsia", show: "Tunjukkan kandungan rahsia" },
  select: { noData: "Tiada pilihan" },
  slideGroup: { previousPage: "Halaman sebelumnya", nextPage: "Halaman berikutnya" },
  snackbar: { close: "Tutup" },
  splitPane: {
    resize: "Ubah saiz panel",
    equal: "Panel mempunyai saiz yang sama",
    leftCollapsed: "Panel kiri telah dikecilkan",
    rightCollapsed: "Panel kanan telah dikecilkan",
    topCollapsed: "Panel atas telah dikecilkan",
    bottomCollapsed: "Panel bawah telah dikecilkan",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Panel kiri: ${format.format(left / 100)}, panel kanan: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Panel atas: ${format.format(top / 100)}, panel bawah: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Kosongkan", showPassword: "Tunjukkan kata laluan", hidePassword: "Sembunyikan kata laluan" },
  textarea: { clear: "Kosongkan" },
  timepicker: {
    confirm: "OK",
    dismiss: "Batal",
    dial: "Pilih masa",
    input: "Edit masa",
    modeToggle: "Tukar mod input",
  },
  timepickerInput: { hour: "Jam", minute: "Minit", second: "Saat", periodToggle: "Pagi atau petang" },
  validation: {
    valueMissing: "Medan ini wajib diisi.",
    typeMismatch: "Nilai tidak dalam format yang betul.",
    patternMismatch: "Nilai tidak sepadan dengan corak yang diperlukan.",
    tooLong: "Nilai terlalu panjang.",
    tooShort: "Nilai terlalu pendek.",
    rangeUnderflow: "Nilai terlalu kecil.",
    rangeOverflow: "Nilai terlalu besar.",
    stepMismatch: "Nilai tidak sepadan dengan langkah yang sah.",
    badInput: "Nilai tidak sah.",
    customError: "Nilai tidak sah.",
    invalidValue: "Nilai tidak sah.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };
registerTranslations("ms", translations);
export default translations;
