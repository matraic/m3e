import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Caricamento…",
    noData: "Nessuna opzione",
    results: (count, locale) =>
      `${new Intl.NumberFormat(locale).format(count)} ${new Intl.PluralRules(locale).select(count) === "one" ? "opzione" : "opzioni"}`,
  },
  bottomSheet: { handle: "Maniglia di trascinamento" },
  calendar: {
    previousMonth: "Mese precedente",
    previousYear: "Anno precedente",
    previousMultiYear: "24 anni precedenti",
    nextMonth: "Mese successivo",
    nextYear: "Anno successivo",
    nextMultiYear: "24 anni successivi",
    rangeStart: "Inizio intervallo",
    rangeEnd: "Fine intervallo",
    specialDate: "Data speciale",
  },
  combobox: { clear: "Cancella" },
  dateField: { clear: "Cancella", datepicker: "Apri calendario", timepicker: "Apri selettore dell’ora" },
  dateInput: {
    month: "Mese",
    day: "Giorno",
    year: "Anno",
    hour: "Ora",
    minute: "Minuto",
    second: "Secondo",
    period: "Periodo",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Inserisci una data valida.",
      rangeUnderflow: "La data è precedente alla data minima.",
      rangeOverflow: "La data è successiva alla data massima.",
      customError: "La data rientra in un intervallo non disponibile.",
    },
    time: {
      typeMismatch: "Inserisci un’ora valida.",
      rangeUnderflow: "L’ora è precedente all’ora minima.",
      rangeOverflow: "L’ora è successiva all’ora massima.",
      customError: "L’ora rientra in un intervallo non disponibile.",
    },
    datetime: {
      typeMismatch: "Inserisci una data e un’ora valide.",
      rangeUnderflow: "La data e l’ora sono precedenti al limite minimo.",
      rangeOverflow: "La data e l’ora sono successive al limite massimo.",
      customError: "La data e l’ora rientrano in un intervallo non disponibile.",
    },
  },
  datepicker: { clear: "Cancella", confirm: "OK", dismiss: "Annulla", label: "Seleziona data" },
  dialog: { close: "Chiudi" },
  dropdown: { clear: "Cancella" },
  inputChip: { remove: "Rimuovi" },
  maskedField: { clear: "Cancella" },
  maskedFieldValidation: { incomplete: "Il valore è incompleto.", required: "Compila questo campo." },
  numberField: { clear: "Cancella", decrement: "Diminuisci", increment: "Aumenta" },
  numberFieldValidation: {
    badInput: "Inserisci un numero.",
    precision: (precision, locale) =>
      `Inserisci un numero con al massimo ${new Intl.NumberFormat(locale).format(precision)} ${new Intl.PluralRules(locale).select(precision) === "one" ? "cifra decimale" : "cifre decimali"}.`,
  },
  paginator: {
    itemsPerPage: "Elementi per pagina:",
    all: "Tutti",
    firstPage: "Prima pagina",
    previousPage: "Pagina precedente",
    nextPage: "Pagina successiva",
    lastPage: "Ultima pagina",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} di ${format.format(length)}`
        : `${format.format(start)} – ${format.format(end)} di ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Cancella" },
  searchView: { clear: "Cancella", close: "Chiudi" },
  secret: { concealed: "Contenuto nascosto" },
  secretField: { hide: "Nascondi contenuto segreto", show: "Mostra contenuto segreto" },
  select: { noData: "Nessuna opzione" },
  slideGroup: { previousPage: "Pagina precedente", nextPage: "Pagina successiva" },
  snackbar: { close: "Chiudi" },
  splitPane: {
    resize: "Ridimensiona i pannelli",
    equal: "Pannelli di uguale dimensione",
    leftCollapsed: "Pannello sinistro compresso",
    rightCollapsed: "Pannello destro compresso",
    topCollapsed: "Pannello superiore compresso",
    bottomCollapsed: "Pannello inferiore compresso",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Pannello sinistro: ${format.format(left / 100)}, pannello destro: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Pannello superiore: ${format.format(top / 100)}, pannello inferiore: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Cancella", showPassword: "Mostra password", hidePassword: "Nascondi password" },
  textarea: { clear: "Cancella" },
  timepicker: {
    confirm: "OK",
    dismiss: "Annulla",
    dial: "Seleziona ora",
    input: "Modifica ora",
    modeToggle: "Cambia modalità di inserimento",
  },
  timepickerInput: { hour: "Ora", minute: "Minuto", second: "Secondo", periodToggle: "AM o PM" },
  validation: {
    valueMissing: "Questo campo è obbligatorio.",
    typeMismatch: "Il valore non è nel formato corretto.",
    patternMismatch: "Il valore non corrisponde al formato richiesto.",
    tooLong: "Il valore è troppo lungo.",
    tooShort: "Il valore è troppo corto.",
    rangeUnderflow: "Il valore è troppo piccolo.",
    rangeOverflow: "Il valore è troppo grande.",
    stepMismatch: "Il valore non corrisponde a un incremento valido.",
    badInput: "Il valore non è valido.",
    customError: "Il valore non è valido.",
    invalidValue: "Il valore non è valido.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("it", translations);
export default translations;
