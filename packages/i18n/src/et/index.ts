import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Laadimine…",
    noData: "Valikud puuduvad",
    results: (count, locale) => `Valikute arv: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Lohistamispide" },
  calendar: {
    previousMonth: "Eelmine kuu",
    previousYear: "Eelmine aasta",
    previousMultiYear: "Eelmised 24 aastat",
    nextMonth: "Järgmine kuu",
    nextYear: "Järgmine aasta",
    nextMultiYear: "Järgmised 24 aastat",
    rangeStart: "Vahemiku algus",
    rangeEnd: "Vahemiku lõpp",
    specialDate: "Eriline kuupäev",
  },
  combobox: { clear: "Tühjenda" },
  dateField: { clear: "Tühjenda", datepicker: "Ava kalender", timepicker: "Ava kellaajavalija" },
  dateInput: {
    month: "Kuu",
    day: "Päev",
    year: "Aasta",
    hour: "Tund",
    minute: "Minut",
    second: "Sekund",
    period: "Päevaosa",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Sisestage kehtiv kuupäev.",
      rangeUnderflow: "Kuupäev on lubatud varaseimast kuupäevast varasem.",
      rangeOverflow: "Kuupäev on lubatud hiliseimast kuupäevast hilisem.",
      customError: "Kuupäev on keelatud vahemikus.",
    },
    time: {
      typeMismatch: "Sisestage kehtiv kellaaeg.",
      rangeUnderflow: "Kellaaeg on lubatud varaseimast kellaajast varasem.",
      rangeOverflow: "Kellaaeg on lubatud hiliseimast kellaajast hilisem.",
      customError: "Kellaaeg on keelatud vahemikus.",
    },
    datetime: {
      typeMismatch: "Sisestage kehtiv kuupäev ja kellaaeg.",
      rangeUnderflow: "Kuupäev ja kellaaeg on lubatud alampiirist varasemad.",
      rangeOverflow: "Kuupäev ja kellaaeg on lubatud ülempiirist hilisemad.",
      customError: "Kuupäev ja kellaaeg on keelatud vahemikus.",
    },
  },
  datepicker: { clear: "Tühjenda", confirm: "OK", dismiss: "Loobu", label: "Vali kuupäev" },
  dialog: { close: "Sulge" },
  dropdown: { clear: "Tühjenda" },
  inputChip: { remove: "Eemalda" },
  maskedField: { clear: "Tühjenda" },
  maskedFieldValidation: { incomplete: "Väärtus on puudulik.", required: "Täitke see väli." },
  numberField: { clear: "Tühjenda", decrement: "Vähenda", increment: "Suurenda" },
  numberFieldValidation: {
    badInput: "Sisestage arv.",
    precision: (precision, locale) => `Komakohtade suurim arv: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Üksusi lehel:",
    all: "Kõik",
    firstPage: "Esimene leht",
    previousPage: "Eelmine leht",
    nextPage: "Järgmine leht",
    lastPage: "Viimane leht",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} / ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} / ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Tühjenda" },
  searchView: { clear: "Tühjenda", close: "Sulge" },
  secret: { concealed: "Sisu on peidetud" },
  secretField: { hide: "Peida salajane sisu", show: "Näita salajast sisu" },
  select: { noData: "Valikud puuduvad" },
  slideGroup: { previousPage: "Eelmine leht", nextPage: "Järgmine leht" },
  snackbar: { close: "Sulge" },
  splitPane: {
    resize: "Muuda paneelide suurust",
    equal: "Paneelid on ühesuurused",
    leftCollapsed: "Vasak paneel on ahendatud",
    rightCollapsed: "Parem paneel on ahendatud",
    topCollapsed: "Ülemine paneel on ahendatud",
    bottomCollapsed: "Alumine paneel on ahendatud",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Vasak paneel: ${format.format(left / 100)}, parem paneel: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Ülemine paneel: ${format.format(top / 100)}, alumine paneel: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Tühjenda", showPassword: "Näita parooli", hidePassword: "Peida parool" },
  textarea: { clear: "Tühjenda" },
  timepicker: {
    confirm: "OK",
    dismiss: "Loobu",
    dial: "Vali kellaaeg",
    input: "Muuda kellaaega",
    modeToggle: "Muuda sisestusrežiimi",
  },
  timepickerInput: { hour: "Tund", minute: "Minut", second: "Sekund", periodToggle: "Enne või pärast keskpäeva" },
  validation: {
    valueMissing: "See väli on kohustuslik.",
    typeMismatch: "Väärtus ei ole õiges vormingus.",
    patternMismatch: "Väärtus ei vasta nõutud mustrile.",
    tooLong: "Väärtus on liiga pikk.",
    tooShort: "Väärtus on liiga lühike.",
    rangeUnderflow: "Väärtus on liiga väike.",
    rangeOverflow: "Väärtus on liiga suur.",
    stepMismatch: "Väärtus ei vasta lubatud sammule.",
    badInput: "Väärtus ei kehti.",
    customError: "Väärtus ei kehti.",
    invalidValue: "Väärtus ei kehti.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };
registerTranslations("et", translations);
export default translations;
