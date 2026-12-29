import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Memuat…",
    noData: "Tidak ada opsi",
    results: (count, locale) => `${new Intl.NumberFormat(locale).format(count)} opsi`,
  },
  bottomSheet: { handle: "Pegangan seret" },
  calendar: {
    previousMonth: "Bulan sebelumnya",
    previousYear: "Tahun sebelumnya",
    previousMultiYear: "24 tahun sebelumnya",
    nextMonth: "Bulan berikutnya",
    nextYear: "Tahun berikutnya",
    nextMultiYear: "24 tahun berikutnya",
    rangeStart: "Awal rentang",
    rangeEnd: "Akhir rentang",
    specialDate: "Tanggal khusus",
  },
  combobox: { clear: "Hapus" },
  dateField: { clear: "Hapus", datepicker: "Buka kalender", timepicker: "Buka pemilih waktu" },
  dateInput: {
    month: "Bulan",
    day: "Hari",
    year: "Tahun",
    hour: "Jam",
    minute: "Menit",
    second: "Detik",
    period: "Periode",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Masukkan tanggal yang valid.",
      rangeUnderflow: "Tanggal lebih awal dari tanggal minimum.",
      rangeOverflow: "Tanggal lebih akhir dari tanggal maksimum.",
      customError: "Tanggal berada dalam rentang yang tidak tersedia.",
    },
    time: {
      typeMismatch: "Masukkan waktu yang valid.",
      rangeUnderflow: "Waktu lebih awal dari waktu minimum.",
      rangeOverflow: "Waktu lebih akhir dari waktu maksimum.",
      customError: "Waktu berada dalam rentang yang tidak tersedia.",
    },
    datetime: {
      typeMismatch: "Masukkan tanggal dan waktu yang valid.",
      rangeUnderflow: "Tanggal dan waktu lebih awal dari batas minimum.",
      rangeOverflow: "Tanggal dan waktu lebih akhir dari batas maksimum.",
      customError: "Tanggal dan waktu berada dalam rentang yang tidak tersedia.",
    },
  },
  datepicker: { clear: "Hapus", confirm: "OK", dismiss: "Batal", label: "Pilih tanggal" },
  dialog: { close: "Tutup" },
  dropdown: { clear: "Hapus" },
  inputChip: { remove: "Hapus" },
  maskedField: { clear: "Hapus" },
  maskedFieldValidation: { incomplete: "Nilai belum lengkap.", required: "Isi kolom ini." },
  numberField: { clear: "Hapus", decrement: "Kurangi", increment: "Tambah" },
  numberFieldValidation: {
    badInput: "Masukkan angka.",
    precision: (precision, locale) =>
      `Masukkan angka dengan paling banyak ${new Intl.NumberFormat(locale).format(precision)} angka desimal.`,
  },
  paginator: {
    itemsPerPage: "Item per halaman:",
    all: "Semua",
    firstPage: "Halaman pertama",
    previousPage: "Halaman sebelumnya",
    nextPage: "Halaman berikutnya",
    lastPage: "Halaman terakhir",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} dari ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} dari ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Hapus" },
  searchView: { clear: "Hapus", close: "Tutup" },
  secret: { concealed: "Konten disembunyikan" },
  secretField: { hide: "Sembunyikan konten rahasia", show: "Tampilkan konten rahasia" },
  select: { noData: "Tidak ada opsi" },
  slideGroup: { previousPage: "Halaman sebelumnya", nextPage: "Halaman berikutnya" },
  snackbar: { close: "Tutup" },
  splitPane: {
    resize: "Ubah ukuran panel",
    equal: "Ukuran panel sama",
    leftCollapsed: "Panel kiri diciutkan",
    rightCollapsed: "Panel kanan diciutkan",
    topCollapsed: "Panel atas diciutkan",
    bottomCollapsed: "Panel bawah diciutkan",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Panel kiri: ${format.format(left / 100)}, panel kanan: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Panel atas: ${format.format(top / 100)}, panel bawah: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Hapus", showPassword: "Tampilkan kata sandi", hidePassword: "Sembunyikan kata sandi" },
  textarea: { clear: "Hapus" },
  timepicker: {
    confirm: "OK",
    dismiss: "Batal",
    dial: "Pilih waktu",
    input: "Ubah waktu",
    modeToggle: "Ubah mode input",
  },
  timepickerInput: { hour: "Jam", minute: "Menit", second: "Detik", periodToggle: "AM atau PM" },
  validation: {
    valueMissing: "Kolom ini wajib diisi.",
    typeMismatch: "Format nilai tidak sesuai.",
    patternMismatch: "Nilai tidak sesuai dengan pola yang diwajibkan.",
    tooLong: "Nilai terlalu panjang.",
    tooShort: "Nilai terlalu pendek.",
    rangeUnderflow: "Nilai terlalu kecil.",
    rangeOverflow: "Nilai terlalu besar.",
    stepMismatch: "Nilai tidak sesuai dengan langkah yang valid.",
    badInput: "Nilai tidak valid.",
    customError: "Nilai tidak valid.",
    invalidValue: "Nilai tidak valid.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("id", translations);
export default translations;
