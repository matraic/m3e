import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Cargando…",
    noData: "Non hai opcións",
    results: (count, locale) => `Número de opcións: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Control de arrastre" },
  calendar: {
    previousMonth: "Mes anterior",
    previousYear: "Ano anterior",
    previousMultiYear: "24 anos anteriores",
    nextMonth: "Mes seguinte",
    nextYear: "Ano seguinte",
    nextMultiYear: "24 anos seguintes",
    rangeStart: "Inicio do intervalo",
    rangeEnd: "Fin do intervalo",
    specialDate: "Data especial",
  },
  combobox: { clear: "Limpar" },
  dateField: { clear: "Limpar", datepicker: "Abrir calendario", timepicker: "Abrir selector de hora" },
  dateInput: {
    month: "Mes",
    day: "Día",
    year: "Ano",
    hour: "Hora",
    minute: "Minuto",
    second: "Segundo",
    period: "Período",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Introduce unha data válida.",
      rangeUnderflow: "A data é anterior á data mínima permitida.",
      rangeOverflow: "A data é posterior á data máxima permitida.",
      customError: "A data está nun intervalo non dispoñible.",
    },
    time: {
      typeMismatch: "Introduce unha hora válida.",
      rangeUnderflow: "A hora é anterior á hora mínima permitida.",
      rangeOverflow: "A hora é posterior á hora máxima permitida.",
      customError: "A hora está nun intervalo non dispoñible.",
    },
    datetime: {
      typeMismatch: "Introduce unha data e unha hora válidas.",
      rangeUnderflow: "A data e a hora son anteriores ao límite mínimo.",
      rangeOverflow: "A data e a hora son posteriores ao límite máximo.",
      customError: "A data e a hora están nun intervalo non dispoñible.",
    },
  },
  datepicker: { clear: "Limpar", confirm: "Aceptar", dismiss: "Cancelar", label: "Seleccionar data" },
  dialog: { close: "Pechar" },
  dropdown: { clear: "Limpar" },
  inputChip: { remove: "Eliminar" },
  maskedField: { clear: "Limpar" },
  maskedFieldValidation: { incomplete: "O valor está incompleto.", required: "Enche este campo." },
  numberField: { clear: "Limpar", decrement: "Diminuír", increment: "Aumentar" },
  numberFieldValidation: {
    badInput: "Introduce un número.",
    precision: (precision, locale) =>
      `Número máximo de cifras decimais: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Elementos por páxina:",
    all: "Todos",
    firstPage: "Primeira páxina",
    previousPage: "Páxina anterior",
    nextPage: "Páxina seguinte",
    lastPage: "Última páxina",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} de ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} de ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Limpar" },
  searchView: { clear: "Limpar", close: "Pechar" },
  secret: { concealed: "Contido oculto" },
  secretField: { hide: "Ocultar contido secreto", show: "Mostrar contido secreto" },
  select: { noData: "Non hai opcións" },
  slideGroup: { previousPage: "Páxina anterior", nextPage: "Páxina seguinte" },
  snackbar: { close: "Pechar" },
  splitPane: {
    resize: "Cambiar o tamaño dos paneis",
    equal: "Os paneis teñen o mesmo tamaño",
    leftCollapsed: "Panel esquerdo contraído",
    rightCollapsed: "Panel dereito contraído",
    topCollapsed: "Panel superior contraído",
    bottomCollapsed: "Panel inferior contraído",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Panel esquerdo: ${format.format(left / 100)}, panel dereito: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Panel superior: ${format.format(top / 100)}, panel inferior: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Limpar", showPassword: "Mostrar contrasinal", hidePassword: "Ocultar contrasinal" },
  textarea: { clear: "Limpar" },
  timepicker: {
    confirm: "Aceptar",
    dismiss: "Cancelar",
    dial: "Seleccionar hora",
    input: "Editar hora",
    modeToggle: "Cambiar modo de entrada",
  },
  timepickerInput: { hour: "Hora", minute: "Minuto", second: "Segundo", periodToggle: "a. m. ou p. m." },
  validation: {
    valueMissing: "Este campo é obrigatorio.",
    typeMismatch: "O valor non ten o formato correcto.",
    patternMismatch: "O valor non coincide co patrón requirido.",
    tooLong: "O valor é demasiado longo.",
    tooShort: "O valor é demasiado curto.",
    rangeUnderflow: "O valor é demasiado pequeno.",
    rangeOverflow: "O valor é demasiado grande.",
    stepMismatch: "O valor non corresponde a un incremento válido.",
    badInput: "O valor non é válido.",
    customError: "O valor non é válido.",
    invalidValue: "O valor non é válido.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("gl", translations);
export default translations;
