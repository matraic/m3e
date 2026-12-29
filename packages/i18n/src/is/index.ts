import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Hleð…",
    noData: "Engir valkostir",
    results: (count, locale) => `Fjöldi valkosta: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Dráttarhandfang" },
  calendar: {
    previousMonth: "Fyrri mánuður",
    previousYear: "Fyrra ár",
    previousMultiYear: "Fyrri 24 ár",
    nextMonth: "Næsti mánuður",
    nextYear: "Næsta ár",
    nextMultiYear: "Næstu 24 ár",
    rangeStart: "Upphaf tímabils",
    rangeEnd: "Lok tímabils",
    specialDate: "Sérstök dagsetning",
  },
  combobox: { clear: "Hreinsa" },
  dateField: { clear: "Hreinsa", datepicker: "Opna dagatal", timepicker: "Opna tímaval" },
  dateInput: {
    month: "Mánuður",
    day: "Dagur",
    year: "Ár",
    hour: "Klukkustund",
    minute: "Mínúta",
    second: "Sekúnda",
    period: "Tímabil",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Sláðu inn gilda dagsetningu.",
      rangeUnderflow: "Dagsetningin er fyrir fyrstu leyfðu dagsetningu.",
      rangeOverflow: "Dagsetningin er eftir síðustu leyfðu dagsetningu.",
      customError: "Dagsetningin er á ótiltæku tímabili.",
    },
    time: {
      typeMismatch: "Sláðu inn gildan tíma.",
      rangeUnderflow: "Tíminn er fyrir fyrsta leyfða tíma.",
      rangeOverflow: "Tíminn er eftir síðasta leyfða tíma.",
      customError: "Tíminn er á ótiltæku tímabili.",
    },
    datetime: {
      typeMismatch: "Sláðu inn gilda dagsetningu og tíma.",
      rangeUnderflow: "Dagsetning og tími eru fyrir leyfð neðri mörk.",
      rangeOverflow: "Dagsetning og tími eru eftir leyfð efri mörk.",
      customError: "Dagsetning og tími eru á ótiltæku tímabili.",
    },
  },
  datepicker: { clear: "Hreinsa", confirm: "Í lagi", dismiss: "Hætta við", label: "Velja dagsetningu" },
  dialog: { close: "Loka" },
  dropdown: { clear: "Hreinsa" },
  inputChip: { remove: "Fjarlægja" },
  maskedField: { clear: "Hreinsa" },
  maskedFieldValidation: { incomplete: "Gildið er ófullnægjandi.", required: "Fylltu út þennan reit." },
  numberField: { clear: "Hreinsa", decrement: "Minnka", increment: "Auka" },
  numberFieldValidation: {
    badInput: "Sláðu inn tölu.",
    precision: (precision, locale) => `Hámarksfjöldi aukastafa: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Atriði á síðu:",
    all: "Öll",
    firstPage: "Fyrsta síða",
    previousPage: "Fyrri síða",
    nextPage: "Næsta síða",
    lastPage: "Síðasta síða",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} af ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} af ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Hreinsa" },
  searchView: { clear: "Hreinsa", close: "Loka" },
  secret: { concealed: "Efni er falið" },
  secretField: { hide: "Fela leynilegt efni", show: "Sýna leynilegt efni" },
  select: { noData: "Engir valkostir" },
  slideGroup: { previousPage: "Fyrri síða", nextPage: "Næsta síða" },
  snackbar: { close: "Loka" },
  splitPane: {
    resize: "Breyta stærð spjalda",
    equal: "Spjöldin eru jafnstór",
    leftCollapsed: "Vinstra spjaldið er samanbrotið",
    rightCollapsed: "Hægra spjaldið er samanbrotið",
    topCollapsed: "Efra spjaldið er samanbrotið",
    bottomCollapsed: "Neðra spjaldið er samanbrotið",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Vinstra spjald: ${format.format(left / 100)}, hægra spjald: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Efra spjald: ${format.format(top / 100)}, neðra spjald: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Hreinsa", showPassword: "Sýna lykilorð", hidePassword: "Fela lykilorð" },
  textarea: { clear: "Hreinsa" },
  timepicker: {
    confirm: "Í lagi",
    dismiss: "Hætta við",
    dial: "Velja tíma",
    input: "Breyta tíma",
    modeToggle: "Breyta innsláttaraðferð",
  },
  timepickerInput: { hour: "Klukkustund", minute: "Mínúta", second: "Sekúnda", periodToggle: "Fyrir eða eftir hádegi" },
  validation: {
    valueMissing: "Þennan reit þarf að fylla út.",
    typeMismatch: "Gildið er ekki á réttu sniði.",
    patternMismatch: "Gildið samsvarar ekki tilskildu mynstri.",
    tooLong: "Gildið er of langt.",
    tooShort: "Gildið er of stutt.",
    rangeUnderflow: "Gildið er of lítið.",
    rangeOverflow: "Gildið er of stórt.",
    stepMismatch: "Gildið samsvarar ekki gildu skrefi.",
    badInput: "Gildið er ógilt.",
    customError: "Gildið er ógilt.",
    invalidValue: "Gildið er ógilt.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("is", translations);
export default translations;
