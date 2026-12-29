import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Se încarcă…",
    noData: "Nicio opțiune",
    results: (count, locale) => `Număr de opțiuni: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Mâner de tragere" },
  calendar: {
    previousMonth: "Luna anterioară",
    previousYear: "Anul anterior",
    previousMultiYear: "Ultimii 24 de ani",
    nextMonth: "Luna următoare",
    nextYear: "Anul următor",
    nextMultiYear: "Următorii 24 de ani",
    rangeStart: "Începutul intervalului",
    rangeEnd: "Sfârșitul intervalului",
    specialDate: "Dată specială",
  },
  combobox: { clear: "Șterge" },
  dateField: { clear: "Șterge", datepicker: "Deschide calendarul", timepicker: "Deschide selectorul de oră" },
  dateInput: {
    month: "Lună",
    day: "Zi",
    year: "An",
    hour: "Oră",
    minute: "Minut",
    second: "Secundă",
    period: "Perioadă",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Introduceți o dată validă.",
      rangeUnderflow: "Data este înaintea datei minime permise.",
      rangeOverflow: "Data este după data maximă permisă.",
      customError: "Data se află într-un interval indisponibil.",
    },
    time: {
      typeMismatch: "Introduceți o oră validă.",
      rangeUnderflow: "Ora este înaintea orei minime permise.",
      rangeOverflow: "Ora este după ora maximă permisă.",
      customError: "Ora se află într-un interval indisponibil.",
    },
    datetime: {
      typeMismatch: "Introduceți o dată și o oră valide.",
      rangeUnderflow: "Data și ora sunt înaintea limitei minime.",
      rangeOverflow: "Data și ora sunt după limita maximă.",
      customError: "Data și ora se află într-un interval indisponibil.",
    },
  },
  datepicker: { clear: "Șterge", confirm: "OK", dismiss: "Anulează", label: "Selectează data" },
  dialog: { close: "Închide" },
  dropdown: { clear: "Șterge" },
  inputChip: { remove: "Elimină" },
  maskedField: { clear: "Șterge" },
  maskedFieldValidation: { incomplete: "Valoarea este incompletă.", required: "Completați acest câmp." },
  numberField: { clear: "Șterge", decrement: "Micșorează", increment: "Mărește" },
  numberFieldValidation: {
    badInput: "Introduceți un număr.",
    precision: (precision, locale) => `Număr maxim de zecimale: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Elemente pe pagină:",
    all: "Toate",
    firstPage: "Prima pagină",
    previousPage: "Pagina anterioară",
    nextPage: "Pagina următoare",
    lastPage: "Ultima pagină",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} din ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} din ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Șterge" },
  searchView: { clear: "Șterge", close: "Închide" },
  secret: { concealed: "Conținut ascuns" },
  secretField: { hide: "Ascunde conținutul secret", show: "Afișează conținutul secret" },
  select: { noData: "Nicio opțiune" },
  slideGroup: { previousPage: "Pagina anterioară", nextPage: "Pagina următoare" },
  snackbar: { close: "Închide" },
  splitPane: {
    resize: "Redimensionează panourile",
    equal: "Panourile au dimensiuni egale",
    leftCollapsed: "Panoul din stânga este restrâns",
    rightCollapsed: "Panoul din dreapta este restrâns",
    topCollapsed: "Panoul de sus este restrâns",
    bottomCollapsed: "Panoul de jos este restrâns",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Panoul din stânga: ${format.format(left / 100)}, panoul din dreapta: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Panoul de sus: ${format.format(top / 100)}, panoul de jos: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Șterge", showPassword: "Afișează parola", hidePassword: "Ascunde parola" },
  textarea: { clear: "Șterge" },
  timepicker: {
    confirm: "OK",
    dismiss: "Anulează",
    dial: "Selectează ora",
    input: "Editează ora",
    modeToggle: "Schimbă modul de introducere",
  },
  timepickerInput: { hour: "Oră", minute: "Minut", second: "Secundă", periodToggle: "AM sau PM" },
  validation: {
    valueMissing: "Acest câmp este obligatoriu.",
    typeMismatch: "Valoarea nu are formatul corect.",
    patternMismatch: "Valoarea nu corespunde modelului necesar.",
    tooLong: "Valoarea este prea lungă.",
    tooShort: "Valoarea este prea scurtă.",
    rangeUnderflow: "Valoarea este prea mică.",
    rangeOverflow: "Valoarea este prea mare.",
    stepMismatch: "Valoarea nu corespunde unui pas valid.",
    badInput: "Valoarea nu este validă.",
    customError: "Valoarea nu este validă.",
    invalidValue: "Valoarea nu este validă.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("ro", translations);
export default translations;
