import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Notiek ielāde…",
    noData: "Nav opciju",
    results: (count, locale) => `Opciju skaits: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Vilkšanas rokturis" },
  calendar: {
    previousMonth: "Iepriekšējais mēnesis",
    previousYear: "Iepriekšējais gads",
    previousMultiYear: "Iepriekšējie 24 gadi",
    nextMonth: "Nākamais mēnesis",
    nextYear: "Nākamais gads",
    nextMultiYear: "Nākamie 24 gadi",
    rangeStart: "Diapazona sākums",
    rangeEnd: "Diapazona beigas",
    specialDate: "Īpašs datums",
  },
  combobox: { clear: "Notīrīt" },
  dateField: { clear: "Notīrīt", datepicker: "Atvērt kalendāru", timepicker: "Atvērt laika atlasītāju" },
  dateInput: {
    month: "Mēnesis",
    day: "Diena",
    year: "Gads",
    hour: "Stunda",
    minute: "Minūte",
    second: "Sekunde",
    period: "Dienas daļa",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Ievadiet derīgu datumu.",
      rangeUnderflow: "Datums ir pirms agrākā atļautā datuma.",
      rangeOverflow: "Datums ir pēc vēlākā atļautā datuma.",
      customError: "Datums ir nepieejamā diapazonā.",
    },
    time: {
      typeMismatch: "Ievadiet derīgu laiku.",
      rangeUnderflow: "Laiks ir pirms agrākā atļautā laika.",
      rangeOverflow: "Laiks ir pēc vēlākā atļautā laika.",
      customError: "Laiks ir nepieejamā diapazonā.",
    },
    datetime: {
      typeMismatch: "Ievadiet derīgu datumu un laiku.",
      rangeUnderflow: "Datums un laiks ir pirms atļautā minimuma.",
      rangeOverflow: "Datums un laiks ir pēc atļautā maksimuma.",
      customError: "Datums un laiks ir nepieejamā diapazonā.",
    },
  },
  datepicker: { clear: "Notīrīt", confirm: "Labi", dismiss: "Atcelt", label: "Atlasīt datumu" },
  dialog: { close: "Aizvērt" },
  dropdown: { clear: "Notīrīt" },
  inputChip: { remove: "Noņemt" },
  maskedField: { clear: "Notīrīt" },
  maskedFieldValidation: { incomplete: "Vērtība ir nepilnīga.", required: "Aizpildiet šo lauku." },
  numberField: { clear: "Notīrīt", decrement: "Samazināt", increment: "Palielināt" },
  numberFieldValidation: {
    badInput: "Ievadiet skaitli.",
    precision: (precision, locale) =>
      `Maksimālais ciparu skaits aiz komata: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Vienumu skaits lapā:",
    all: "Visi",
    firstPage: "Pirmā lapa",
    previousPage: "Iepriekšējā lapa",
    nextPage: "Nākamā lapa",
    lastPage: "Pēdējā lapa",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} no ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} no ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Notīrīt" },
  searchView: { clear: "Notīrīt", close: "Aizvērt" },
  secret: { concealed: "Saturs ir paslēpts" },
  secretField: { hide: "Paslēpt slepeno saturu", show: "Rādīt slepeno saturu" },
  select: { noData: "Nav opciju" },
  slideGroup: { previousPage: "Iepriekšējā lapa", nextPage: "Nākamā lapa" },
  snackbar: { close: "Aizvērt" },
  splitPane: {
    resize: "Mainīt paneļu izmēru",
    equal: "Paneļi ir vienāda izmēra",
    leftCollapsed: "Kreisais panelis ir sakļauts",
    rightCollapsed: "Labais panelis ir sakļauts",
    topCollapsed: "Augšējais panelis ir sakļauts",
    bottomCollapsed: "Apakšējais panelis ir sakļauts",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Kreisais panelis: ${format.format(left / 100)}, labais panelis: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Augšējais panelis: ${format.format(top / 100)}, apakšējais panelis: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Notīrīt", showPassword: "Rādīt paroli", hidePassword: "Paslēpt paroli" },
  textarea: { clear: "Notīrīt" },
  timepicker: {
    confirm: "Labi",
    dismiss: "Atcelt",
    dial: "Atlasīt laiku",
    input: "Rediģēt laiku",
    modeToggle: "Mainīt ievades režīmu",
  },
  timepickerInput: {
    hour: "Stunda",
    minute: "Minūte",
    second: "Sekunde",
    periodToggle: "Priekšpusdiena vai pēcpusdiena",
  },
  validation: {
    valueMissing: "Šis lauks ir obligāts.",
    typeMismatch: "Vērtība nav pareizā formātā.",
    patternMismatch: "Vērtība neatbilst vajadzīgajam paraugam.",
    tooLong: "Vērtība ir pārāk gara.",
    tooShort: "Vērtība ir pārāk īsa.",
    rangeUnderflow: "Vērtība ir pārāk maza.",
    rangeOverflow: "Vērtība ir pārāk liela.",
    stepMismatch: "Vērtība neatbilst atļautajam solim.",
    badInput: "Vērtība nav derīga.",
    customError: "Vērtība nav derīga.",
    invalidValue: "Vērtība nav derīga.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };
registerTranslations("lv", translations);
export default translations;
