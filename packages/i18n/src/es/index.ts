import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Cargando…",
    noData: "No hay opciones",
    results: (count, locale) =>
      `${new Intl.NumberFormat(locale).format(count)} ${new Intl.PluralRules(locale).select(count) === "one" ? "opción" : "opciones"}`,
  },
  bottomSheet: { handle: "Control de arrastre" },
  calendar: {
    previousMonth: "Mes anterior",
    previousYear: "Año anterior",
    previousMultiYear: "24 años anteriores",
    nextMonth: "Mes siguiente",
    nextYear: "Año siguiente",
    nextMultiYear: "24 años siguientes",
    rangeStart: "Inicio del intervalo",
    rangeEnd: "Fin del intervalo",
    specialDate: "Fecha especial",
  },
  combobox: { clear: "Borrar" },
  dateField: { clear: "Borrar", datepicker: "Abrir calendario", timepicker: "Abrir selector de hora" },
  dateInput: {
    month: "Mes",
    day: "Día",
    year: "Año",
    hour: "Hora",
    minute: "Minuto",
    second: "Segundo",
    period: "Período",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Introduce una fecha válida.",
      rangeUnderflow: "La fecha es anterior a la fecha mínima.",
      rangeOverflow: "La fecha es posterior a la fecha máxima.",
      customError: "La fecha está en un intervalo no disponible.",
    },
    time: {
      typeMismatch: "Introduce una hora válida.",
      rangeUnderflow: "La hora es anterior a la hora mínima.",
      rangeOverflow: "La hora es posterior a la hora máxima.",
      customError: "La hora está en un intervalo no disponible.",
    },
    datetime: {
      typeMismatch: "Introduce una fecha y una hora válidas.",
      rangeUnderflow: "La fecha y la hora son anteriores al límite mínimo.",
      rangeOverflow: "La fecha y la hora son posteriores al límite máximo.",
      customError: "La fecha y la hora están en un intervalo no disponible.",
    },
  },
  datepicker: { clear: "Borrar", confirm: "Aceptar", dismiss: "Cancelar", label: "Seleccionar fecha" },
  dialog: { close: "Cerrar" },
  dropdown: { clear: "Borrar" },
  inputChip: { remove: "Eliminar" },
  maskedField: { clear: "Borrar" },
  maskedFieldValidation: { incomplete: "El valor está incompleto.", required: "Rellena este campo." },
  numberField: { clear: "Borrar", decrement: "Disminuir", increment: "Aumentar" },
  numberFieldValidation: {
    badInput: "Introduce un número.",
    precision: (precision, locale) =>
      `Introduce un número con un máximo de ${new Intl.NumberFormat(locale).format(precision)} ${new Intl.PluralRules(locale).select(precision) === "one" ? "cifra decimal" : "cifras decimales"}.`,
  },
  paginator: {
    itemsPerPage: "Elementos por página:",
    all: "Todos",
    firstPage: "Primera página",
    previousPage: "Página anterior",
    nextPage: "Página siguiente",
    lastPage: "Última página",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} de ${format.format(length)}`
        : `${format.format(start)} – ${format.format(end)} de ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Borrar" },
  searchView: { clear: "Borrar", close: "Cerrar" },
  secret: { concealed: "Contenido oculto" },
  secretField: { hide: "Ocultar contenido secreto", show: "Mostrar contenido secreto" },
  select: { noData: "No hay opciones" },
  slideGroup: { previousPage: "Página anterior", nextPage: "Página siguiente" },
  snackbar: { close: "Cerrar" },
  splitPane: {
    resize: "Cambiar el tamaño de los paneles",
    equal: "Paneles del mismo tamaño",
    leftCollapsed: "Panel izquierdo contraído",
    rightCollapsed: "Panel derecho contraído",
    topCollapsed: "Panel superior contraído",
    bottomCollapsed: "Panel inferior contraído",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Panel izquierdo: ${format.format(left / 100)}, panel derecho: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Panel superior: ${format.format(top / 100)}, panel inferior: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Borrar", showPassword: "Mostrar contraseña", hidePassword: "Ocultar contraseña" },
  textarea: { clear: "Borrar" },
  timepicker: {
    confirm: "Aceptar",
    dismiss: "Cancelar",
    dial: "Seleccionar hora",
    input: "Editar hora",
    modeToggle: "Cambiar modo de entrada",
  },
  timepickerInput: { hour: "Hora", minute: "Minuto", second: "Segundo", periodToggle: "a. m. o p. m." },
  validation: {
    valueMissing: "Este campo es obligatorio.",
    typeMismatch: "El valor no tiene el formato correcto.",
    patternMismatch: "El valor no coincide con el patrón requerido.",
    tooLong: "El valor es demasiado largo.",
    tooShort: "El valor es demasiado corto.",
    rangeUnderflow: "El valor es demasiado pequeño.",
    rangeOverflow: "El valor es demasiado grande.",
    stepMismatch: "El valor no corresponde a un incremento válido.",
    badInput: "El valor no es válido.",
    customError: "El valor no es válido.",
    invalidValue: "El valor no es válido.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("es", translations);
export default translations;
