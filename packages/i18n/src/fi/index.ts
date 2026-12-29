import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Ladataan…",
    noData: "Ei vaihtoehtoja",
    results: (count, locale) => `Vaihtoehtoja: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Vetokahva" },
  calendar: {
    previousMonth: "Edellinen kuukausi",
    previousYear: "Edellinen vuosi",
    previousMultiYear: "Edelliset 24 vuotta",
    nextMonth: "Seuraava kuukausi",
    nextYear: "Seuraava vuosi",
    nextMultiYear: "Seuraavat 24 vuotta",
    rangeStart: "Jakson alku",
    rangeEnd: "Jakson loppu",
    specialDate: "Erityinen päivämäärä",
  },
  combobox: { clear: "Tyhjennä" },
  dateField: { clear: "Tyhjennä", datepicker: "Avaa kalenteri", timepicker: "Avaa ajanvalitsin" },
  dateInput: {
    month: "Kuukausi",
    day: "Päivä",
    year: "Vuosi",
    hour: "Tunti",
    minute: "Minuutti",
    second: "Sekunti",
    period: "Aikajakso",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Anna kelvollinen päivämäärä.",
      rangeUnderflow: "Päivämäärä on ennen varhaisinta sallittua päivämäärää.",
      rangeOverflow: "Päivämäärä on myöhempi kuin viimeisin sallittu päivämäärä.",
      customError: "Päivämäärä on estetyllä aikavälillä.",
    },
    time: {
      typeMismatch: "Anna kelvollinen kellonaika.",
      rangeUnderflow: "Kellonaika on ennen varhaisinta sallittua kellonaikaa.",
      rangeOverflow: "Kellonaika on myöhempi kuin viimeisin sallittu kellonaika.",
      customError: "Kellonaika on estetyllä aikavälillä.",
    },
    datetime: {
      typeMismatch: "Anna kelvollinen päivämäärä ja kellonaika.",
      rangeUnderflow: "Päivämäärä ja kellonaika ovat ennen sallittua vähimmäisarvoa.",
      rangeOverflow: "Päivämäärä ja kellonaika ovat sallitun enimmäisarvon jälkeen.",
      customError: "Päivämäärä ja kellonaika ovat estetyllä aikavälillä.",
    },
  },
  datepicker: { clear: "Tyhjennä", confirm: "OK", dismiss: "Peruuta", label: "Valitse päivämäärä" },
  dialog: { close: "Sulje" },
  dropdown: { clear: "Tyhjennä" },
  inputChip: { remove: "Poista" },
  maskedField: { clear: "Tyhjennä" },
  maskedFieldValidation: { incomplete: "Arvo on puutteellinen.", required: "Täytä tämä kenttä." },
  numberField: { clear: "Tyhjennä", decrement: "Vähennä", increment: "Lisää" },
  numberFieldValidation: {
    badInput: "Anna numero.",
    precision: (precision, locale) => `Desimaalien enimmäismäärä: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Kohteita sivulla:",
    all: "Kaikki",
    firstPage: "Ensimmäinen sivu",
    previousPage: "Edellinen sivu",
    nextPage: "Seuraava sivu",
    lastPage: "Viimeinen sivu",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} / ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} / ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Tyhjennä" },
  searchView: { clear: "Tyhjennä", close: "Sulje" },
  secret: { concealed: "Sisältö on piilotettu" },
  secretField: { hide: "Piilota salainen sisältö", show: "Näytä salainen sisältö" },
  select: { noData: "Ei vaihtoehtoja" },
  slideGroup: { previousPage: "Edellinen sivu", nextPage: "Seuraava sivu" },
  snackbar: { close: "Sulje" },
  splitPane: {
    resize: "Muuta paneelien kokoa",
    equal: "Paneelit ovat samankokoiset",
    leftCollapsed: "Vasen paneeli on suljettu",
    rightCollapsed: "Oikea paneeli on suljettu",
    topCollapsed: "Yläpaneeli on suljettu",
    bottomCollapsed: "Alapaneeli on suljettu",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Vasen paneeli: ${format.format(left / 100)}, oikea paneeli: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Yläpaneeli: ${format.format(top / 100)}, alapaneeli: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Tyhjennä", showPassword: "Näytä salasana", hidePassword: "Piilota salasana" },
  textarea: { clear: "Tyhjennä" },
  timepicker: {
    confirm: "OK",
    dismiss: "Peruuta",
    dial: "Valitse aika",
    input: "Muokkaa aikaa",
    modeToggle: "Vaihda syöttötilaa",
  },
  timepickerInput: { hour: "Tunti", minute: "Minuutti", second: "Sekunti", periodToggle: "Aamupäivä tai iltapäivä" },
  validation: {
    valueMissing: "Tämä kenttä on pakollinen.",
    typeMismatch: "Arvo ei ole oikeassa muodossa.",
    patternMismatch: "Arvo ei vastaa vaadittua mallia.",
    tooLong: "Arvo on liian pitkä.",
    tooShort: "Arvo on liian lyhyt.",
    rangeUnderflow: "Arvo on liian pieni.",
    rangeOverflow: "Arvo on liian suuri.",
    stepMismatch: "Arvo ei vastaa kelvollista askelta.",
    badInput: "Arvo ei kelpaa.",
    customError: "Arvo ei kelpaa.",
    invalidValue: "Arvo ei kelpaa.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("fi", translations);
export default translations;
