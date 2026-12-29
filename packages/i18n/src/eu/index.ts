import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Kargatzen…",
    noData: "Ez dago aukerarik",
    results: (count, locale) => `Aukera kopurua: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Arrastatzeko heldulekua" },
  calendar: {
    previousMonth: "Aurreko hilabetea",
    previousYear: "Aurreko urtea",
    previousMultiYear: "Aurreko 24 urteak",
    nextMonth: "Hurrengo hilabetea",
    nextYear: "Hurrengo urtea",
    nextMultiYear: "Hurrengo 24 urteak",
    rangeStart: "Barrutiaren hasiera",
    rangeEnd: "Barrutiaren amaiera",
    specialDate: "Data berezia",
  },
  combobox: { clear: "Garbitu" },
  dateField: { clear: "Garbitu", datepicker: "Ireki egutegia", timepicker: "Ireki ordu-hautatzailea" },
  dateInput: {
    month: "Hilabetea",
    day: "Eguna",
    year: "Urtea",
    hour: "Ordua",
    minute: "Minutua",
    second: "Segundoa",
    period: "Denbora-tartea",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Sartu baliozko data bat.",
      rangeUnderflow: "Data onartutako lehen data baino lehenagokoa da.",
      rangeOverflow: "Data onartutako azken data baino beranduagokoa da.",
      customError: "Data erabilgarri ez dagoen barruti batean dago.",
    },
    time: {
      typeMismatch: "Sartu baliozko ordu bat.",
      rangeUnderflow: "Ordua onartutako lehen ordua baino lehenagokoa da.",
      rangeOverflow: "Ordua onartutako azken ordua baino beranduagokoa da.",
      customError: "Ordua erabilgarri ez dagoen barruti batean dago.",
    },
    datetime: {
      typeMismatch: "Sartu baliozko data eta ordu bat.",
      rangeUnderflow: "Data eta ordua onartutako lehen unea baino lehenagokoak dira.",
      rangeOverflow: "Data eta ordua onartutako azken unea baino beranduagokoak dira.",
      customError: "Data eta ordua erabilgarri ez dagoen barruti batean daude.",
    },
  },
  datepicker: { clear: "Garbitu", confirm: "Ados", dismiss: "Utzi", label: "Hautatu data" },
  dialog: { close: "Itxi" },
  dropdown: { clear: "Garbitu" },
  inputChip: { remove: "Kendu" },
  maskedField: { clear: "Garbitu" },
  maskedFieldValidation: { incomplete: "Balioa osatu gabe dago.", required: "Bete eremu hau." },
  numberField: { clear: "Garbitu", decrement: "Txikitu", increment: "Handitu" },
  numberFieldValidation: {
    badInput: "Sartu zenbaki bat.",
    precision: (precision, locale) =>
      `Dezimalen gehieneko kopurua: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Elementu orrialdeko:",
    all: "Guztiak",
    firstPage: "Lehen orrialdea",
    previousPage: "Aurreko orrialdea",
    nextPage: "Hurrengo orrialdea",
    lastPage: "Azken orrialdea",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `Guztira: ${format.format(length)}, erakutsita: ${format.format(0)}`
        : `Guztira: ${format.format(length)}, erakutsita: ${format.format(start)}–${format.format(end)}`;
    },
  },
  searchBar: { clear: "Garbitu" },
  searchView: { clear: "Garbitu", close: "Itxi" },
  secret: { concealed: "Edukia ezkutatuta dago" },
  secretField: { hide: "Ezkutatu eduki sekretua", show: "Erakutsi eduki sekretua" },
  select: { noData: "Ez dago aukerarik" },
  slideGroup: { previousPage: "Aurreko orrialdea", nextPage: "Hurrengo orrialdea" },
  snackbar: { close: "Itxi" },
  splitPane: {
    resize: "Aldatu panelen tamaina",
    equal: "Panelek tamaina bera dute",
    leftCollapsed: "Ezkerreko panela tolestuta dago",
    rightCollapsed: "Eskuineko panela tolestuta dago",
    topCollapsed: "Goiko panela tolestuta dago",
    bottomCollapsed: "Beheko panela tolestuta dago",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Ezkerreko panela: ${format.format(left / 100)}, eskuineko panela: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Goiko panela: ${format.format(top / 100)}, beheko panela: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Garbitu", showPassword: "Erakutsi pasahitza", hidePassword: "Ezkutatu pasahitza" },
  textarea: { clear: "Garbitu" },
  timepicker: {
    confirm: "Ados",
    dismiss: "Utzi",
    dial: "Hautatu ordua",
    input: "Editatu ordua",
    modeToggle: "Aldatu sarrera modua",
  },
  timepickerInput: {
    hour: "Ordua",
    minute: "Minutua",
    second: "Segundoa",
    periodToggle: "Eguerdia baino lehen edo ondoren",
  },
  validation: {
    valueMissing: "Eremu hau nahitaezkoa da.",
    typeMismatch: "Balioak ez du formatu egokia.",
    patternMismatch: "Balioa ez dator bat behar den ereduarekin.",
    tooLong: "Balioa luzeegia da.",
    tooShort: "Balioa laburregia da.",
    rangeUnderflow: "Balioa txikiegia da.",
    rangeOverflow: "Balioa handiegia da.",
    stepMismatch: "Balioa ez dator bat baliozko urrats batekin.",
    badInput: "Balioa ez da baliozkoa.",
    customError: "Balioa ez da baliozkoa.",
    invalidValue: "Balioa ez da baliozkoa.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("eu", translations);
export default translations;
