import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "S'està carregant…",
    noData: "Cap opció",
    results: (count, locale) => `Nombre d'opcions: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Nansa d'arrossegament" },
  calendar: {
    previousMonth: "Mes anterior",
    previousYear: "Any anterior",
    previousMultiYear: "24 anys anteriors",
    nextMonth: "Mes següent",
    nextYear: "Any següent",
    nextMultiYear: "24 anys següents",
    rangeStart: "Inici de l'interval",
    rangeEnd: "Final de l'interval",
    specialDate: "Data especial",
  },
  combobox: { clear: "Esborra" },
  dateField: { clear: "Esborra", datepicker: "Obre el calendari", timepicker: "Obre el selector d'hora" },
  dateInput: {
    month: "Mes",
    day: "Dia",
    year: "Any",
    hour: "Hora",
    minute: "Minut",
    second: "Segon",
    period: "Període",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Introduïu una data vàlida.",
      rangeUnderflow: "La data és anterior a la data mínima permesa.",
      rangeOverflow: "La data és posterior a la data màxima permesa.",
      customError: "La data és en un interval no disponible.",
    },
    time: {
      typeMismatch: "Introduïu una hora vàlida.",
      rangeUnderflow: "L'hora és anterior a l'hora mínima permesa.",
      rangeOverflow: "L'hora és posterior a l'hora màxima permesa.",
      customError: "L'hora és en un interval no disponible.",
    },
    datetime: {
      typeMismatch: "Introduïu una data i una hora vàlides.",
      rangeUnderflow: "La data i l'hora són anteriors al límit mínim.",
      rangeOverflow: "La data i l'hora són posteriors al límit màxim.",
      customError: "La data i l'hora són en un interval no disponible.",
    },
  },
  datepicker: { clear: "Esborra", confirm: "D'acord", dismiss: "Cancel·la", label: "Selecciona la data" },
  dialog: { close: "Tanca" },
  dropdown: { clear: "Esborra" },
  inputChip: { remove: "Elimina" },
  maskedField: { clear: "Esborra" },
  maskedFieldValidation: { incomplete: "El valor és incomplet.", required: "Empleneu aquest camp." },
  numberField: { clear: "Esborra", decrement: "Disminueix", increment: "Augmenta" },
  numberFieldValidation: {
    badInput: "Introduïu un número.",
    precision: (precision, locale) => `Nombre màxim de decimals: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Elements per pàgina:",
    all: "Tots",
    firstPage: "Primera pàgina",
    previousPage: "Pàgina anterior",
    nextPage: "Pàgina següent",
    lastPage: "Última pàgina",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} de ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} de ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Esborra" },
  searchView: { clear: "Esborra", close: "Tanca" },
  secret: { concealed: "Contingut ocult" },
  secretField: { hide: "Amaga el contingut secret", show: "Mostra el contingut secret" },
  select: { noData: "Cap opció" },
  slideGroup: { previousPage: "Pàgina anterior", nextPage: "Pàgina següent" },
  snackbar: { close: "Tanca" },
  splitPane: {
    resize: "Canvia la mida dels panells",
    equal: "Els panells tenen la mateixa mida",
    leftCollapsed: "El panell esquerre està contret",
    rightCollapsed: "El panell dret està contret",
    topCollapsed: "El panell superior està contret",
    bottomCollapsed: "El panell inferior està contret",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Panell esquerre: ${format.format(left / 100)}, panell dret: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Panell superior: ${format.format(top / 100)}, panell inferior: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Esborra", showPassword: "Mostra la contrasenya", hidePassword: "Amaga la contrasenya" },
  textarea: { clear: "Esborra" },
  timepicker: {
    confirm: "D'acord",
    dismiss: "Cancel·la",
    dial: "Selecciona l'hora",
    input: "Edita l'hora",
    modeToggle: "Canvia el mode d'entrada",
  },
  timepickerInput: { hour: "Hora", minute: "Minut", second: "Segon", periodToggle: "a. m. o p. m." },
  validation: {
    valueMissing: "Aquest camp és obligatori.",
    typeMismatch: "El valor no té el format correcte.",
    patternMismatch: "El valor no coincideix amb el patró requerit.",
    tooLong: "El valor és massa llarg.",
    tooShort: "El valor és massa curt.",
    rangeUnderflow: "El valor és massa petit.",
    rangeOverflow: "El valor és massa gran.",
    stepMismatch: "El valor no correspon a un increment vàlid.",
    badInput: "El valor no és vàlid.",
    customError: "El valor no és vàlid.",
    invalidValue: "El valor no és vàlid.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("ca", translations);
export default translations;
