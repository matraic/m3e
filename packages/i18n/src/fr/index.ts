import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Chargement…",
    noData: "Aucune option",
    results: (count, locale) =>
      `${new Intl.NumberFormat(locale).format(count)} option${new Intl.PluralRules(locale).select(count) === "one" ? "" : "s"}`,
  },
  bottomSheet: { handle: "Poignée de déplacement" },
  calendar: {
    previousMonth: "Mois précédent",
    previousYear: "Année précédente",
    previousMultiYear: "24 années précédentes",
    nextMonth: "Mois suivant",
    nextYear: "Année suivante",
    nextMultiYear: "24 années suivantes",
    rangeStart: "Début de la plage",
    rangeEnd: "Fin de la plage",
    specialDate: "Date particulière",
  },
  combobox: { clear: "Effacer" },
  dateField: {
    clear: "Effacer",
    datepicker: "Ouvrir le calendrier",
    timepicker: "Ouvrir le sélecteur d’heure",
  },
  dateInput: {
    month: "Mois",
    day: "Jour",
    year: "Année",
    hour: "Heure",
    minute: "Minute",
    second: "Seconde",
    period: "Période",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Saisissez une date valide.",
      rangeUnderflow: "La date est antérieure à la date minimale.",
      rangeOverflow: "La date est postérieure à la date maximale.",
      customError: "La date se trouve dans une plage indisponible.",
    },
    time: {
      typeMismatch: "Saisissez une heure valide.",
      rangeUnderflow: "L’heure est antérieure à l’heure minimale.",
      rangeOverflow: "L’heure est postérieure à l’heure maximale.",
      customError: "L’heure se trouve dans une plage indisponible.",
    },
    datetime: {
      typeMismatch: "Saisissez une date et une heure valides.",
      rangeUnderflow: "La date et l’heure sont antérieures à la limite minimale.",
      rangeOverflow: "La date et l’heure sont postérieures à la limite maximale.",
      customError: "La date et l’heure se trouvent dans une plage indisponible.",
    },
  },
  datepicker: { clear: "Effacer", confirm: "OK", dismiss: "Annuler", label: "Sélectionner une date" },
  dialog: { close: "Fermer" },
  dropdown: { clear: "Effacer" },
  inputChip: { remove: "Supprimer" },
  maskedField: { clear: "Effacer" },
  maskedFieldValidation: { incomplete: "La valeur est incomplète.", required: "Veuillez remplir ce champ." },
  numberField: { clear: "Effacer", decrement: "Diminuer", increment: "Augmenter" },
  numberFieldValidation: {
    badInput: "Saisissez un nombre.",
    precision: (precision, locale) =>
      `Saisissez un nombre avec au maximum ${new Intl.NumberFormat(locale).format(precision)} chiffre${new Intl.PluralRules(locale).select(precision) === "one" ? "" : "s"} après la virgule.`,
  },
  paginator: {
    itemsPerPage: "Éléments par page :",
    all: "Tous",
    firstPage: "Première page",
    previousPage: "Page précédente",
    nextPage: "Page suivante",
    lastPage: "Dernière page",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} sur ${format.format(length)}`
        : `${format.format(start)} – ${format.format(end)} sur ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Effacer" },
  searchView: { clear: "Effacer", close: "Fermer" },
  secret: { concealed: "Contenu masqué" },
  secretField: { hide: "Masquer le contenu secret", show: "Afficher le contenu secret" },
  select: { noData: "Aucune option" },
  slideGroup: { previousPage: "Page précédente", nextPage: "Page suivante" },
  snackbar: { close: "Fermer" },
  splitPane: {
    resize: "Redimensionner les volets",
    equal: "Volets de taille égale",
    leftCollapsed: "Volet gauche réduit",
    rightCollapsed: "Volet droit réduit",
    topCollapsed: "Volet supérieur réduit",
    bottomCollapsed: "Volet inférieur réduit",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Volet gauche : ${format.format(left / 100)}, volet droit : ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Volet supérieur : ${format.format(top / 100)}, volet inférieur : ${format.format(bottom / 100)}`;
    },
  },
  textField: {
    clear: "Effacer",
    showPassword: "Afficher le mot de passe",
    hidePassword: "Masquer le mot de passe",
  },
  textarea: { clear: "Effacer" },
  timepicker: {
    confirm: "OK",
    dismiss: "Annuler",
    dial: "Sélectionner une heure",
    input: "Modifier l’heure",
    modeToggle: "Changer le mode de saisie",
  },
  timepickerInput: { hour: "Heure", minute: "Minute", second: "Seconde", periodToggle: "AM ou PM" },
  validation: {
    valueMissing: "Ce champ est obligatoire.",
    typeMismatch: "La valeur n’est pas au bon format.",
    patternMismatch: "La valeur ne correspond pas au format requis.",
    tooLong: "La valeur est trop longue.",
    tooShort: "La valeur est trop courte.",
    rangeUnderflow: "La valeur est trop petite.",
    rangeOverflow: "La valeur est trop grande.",
    stepMismatch: "La valeur ne correspond pas à un pas valide.",
    badInput: "La valeur est invalide.",
    customError: "La valeur est invalide.",
    invalidValue: "La valeur est invalide.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("fr", translations);

export default translations;
