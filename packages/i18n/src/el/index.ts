import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Φόρτωση…",
    noData: "Δεν υπάρχουν επιλογές",
    results: (count, locale) => `Αριθμός επιλογών: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Λαβή σύρσης" },
  calendar: {
    previousMonth: "Προηγούμενος μήνας",
    previousYear: "Προηγούμενο έτος",
    previousMultiYear: "Προηγούμενα 24 έτη",
    nextMonth: "Επόμενος μήνας",
    nextYear: "Επόμενο έτος",
    nextMultiYear: "Επόμενα 24 έτη",
    rangeStart: "Αρχή εύρους",
    rangeEnd: "Τέλος εύρους",
    specialDate: "Ειδική ημερομηνία",
  },
  combobox: { clear: "Εκκαθάριση" },
  dateField: { clear: "Εκκαθάριση", datepicker: "Άνοιγμα ημερολογίου", timepicker: "Άνοιγμα επιλογής ώρας" },
  dateInput: {
    month: "Μήνας",
    day: "Ημέρα",
    year: "Έτος",
    hour: "Ώρα",
    minute: "Λεπτό",
    second: "Δευτερόλεπτο",
    period: "Περίοδος",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Εισαγάγετε έγκυρη ημερομηνία.",
      rangeUnderflow: "Η ημερομηνία είναι πριν από την ελάχιστη επιτρεπόμενη ημερομηνία.",
      rangeOverflow: "Η ημερομηνία είναι μετά τη μέγιστη επιτρεπόμενη ημερομηνία.",
      customError: "Η ημερομηνία βρίσκεται σε μη διαθέσιμο εύρος.",
    },
    time: {
      typeMismatch: "Εισαγάγετε έγκυρη ώρα.",
      rangeUnderflow: "Η ώρα είναι πριν από την ελάχιστη επιτρεπόμενη ώρα.",
      rangeOverflow: "Η ώρα είναι μετά τη μέγιστη επιτρεπόμενη ώρα.",
      customError: "Η ώρα βρίσκεται σε μη διαθέσιμο εύρος.",
    },
    datetime: {
      typeMismatch: "Εισαγάγετε έγκυρη ημερομηνία και ώρα.",
      rangeUnderflow: "Η ημερομηνία και η ώρα είναι πριν από το ελάχιστο όριο.",
      rangeOverflow: "Η ημερομηνία και η ώρα είναι μετά το μέγιστο όριο.",
      customError: "Η ημερομηνία και η ώρα βρίσκονται σε μη διαθέσιμο εύρος.",
    },
  },
  datepicker: { clear: "Εκκαθάριση", confirm: "OK", dismiss: "Ακύρωση", label: "Επιλογή ημερομηνίας" },
  dialog: { close: "Κλείσιμο" },
  dropdown: { clear: "Εκκαθάριση" },
  inputChip: { remove: "Αφαίρεση" },
  maskedField: { clear: "Εκκαθάριση" },
  maskedFieldValidation: { incomplete: "Η τιμή είναι ελλιπής.", required: "Συμπληρώστε αυτό το πεδίο." },
  numberField: { clear: "Εκκαθάριση", decrement: "Μείωση", increment: "Αύξηση" },
  numberFieldValidation: {
    badInput: "Εισαγάγετε έναν αριθμό.",
    precision: (precision, locale) =>
      `Μέγιστος αριθμός δεκαδικών ψηφίων: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Στοιχεία ανά σελίδα:",
    all: "Όλα",
    firstPage: "Πρώτη σελίδα",
    previousPage: "Προηγούμενη σελίδα",
    nextPage: "Επόμενη σελίδα",
    lastPage: "Τελευταία σελίδα",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} από ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} από ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Εκκαθάριση" },
  searchView: { clear: "Εκκαθάριση", close: "Κλείσιμο" },
  secret: { concealed: "Το περιεχόμενο είναι κρυφό" },
  secretField: { hide: "Απόκρυψη μυστικού περιεχομένου", show: "Εμφάνιση μυστικού περιεχομένου" },
  select: { noData: "Δεν υπάρχουν επιλογές" },
  slideGroup: { previousPage: "Προηγούμενη σελίδα", nextPage: "Επόμενη σελίδα" },
  snackbar: { close: "Κλείσιμο" },
  splitPane: {
    resize: "Αλλαγή μεγέθους πλαισίων",
    equal: "Τα πλαίσια έχουν ίσο μέγεθος",
    leftCollapsed: "Το αριστερό πλαίσιο είναι συμπτυγμένο",
    rightCollapsed: "Το δεξί πλαίσιο είναι συμπτυγμένο",
    topCollapsed: "Το επάνω πλαίσιο είναι συμπτυγμένο",
    bottomCollapsed: "Το κάτω πλαίσιο είναι συμπτυγμένο",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Αριστερό πλαίσιο: ${format.format(left / 100)}, δεξί πλαίσιο: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Επάνω πλαίσιο: ${format.format(top / 100)}, κάτω πλαίσιο: ${format.format(bottom / 100)}`;
    },
  },
  textField: {
    clear: "Εκκαθάριση",
    showPassword: "Εμφάνιση κωδικού πρόσβασης",
    hidePassword: "Απόκρυψη κωδικού πρόσβασης",
  },
  textarea: { clear: "Εκκαθάριση" },
  timepicker: {
    confirm: "OK",
    dismiss: "Ακύρωση",
    dial: "Επιλογή ώρας",
    input: "Επεξεργασία ώρας",
    modeToggle: "Αλλαγή τρόπου εισαγωγής",
  },
  timepickerInput: { hour: "Ώρα", minute: "Λεπτό", second: "Δευτερόλεπτο", periodToggle: "π.μ. ή μ.μ." },
  validation: {
    valueMissing: "Αυτό το πεδίο είναι υποχρεωτικό.",
    typeMismatch: "Η τιμή δεν έχει τη σωστή μορφή.",
    patternMismatch: "Η τιμή δεν ταιριάζει με το απαιτούμενο πρότυπο.",
    tooLong: "Η τιμή είναι πολύ μεγάλη.",
    tooShort: "Η τιμή είναι πολύ σύντομη.",
    rangeUnderflow: "Η τιμή είναι πολύ μικρή.",
    rangeOverflow: "Η τιμή είναι πολύ μεγάλη.",
    stepMismatch: "Η τιμή δεν αντιστοιχεί σε έγκυρο βήμα.",
    badInput: "Η τιμή δεν είναι έγκυρη.",
    customError: "Η τιμή δεν είναι έγκυρη.",
    invalidValue: "Η τιμή δεν είναι έγκυρη.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("el", translations);
export default translations;
