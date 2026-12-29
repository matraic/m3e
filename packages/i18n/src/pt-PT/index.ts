import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "A carregar…",
    noData: "Sem opções",
    results: (count, locale) => `Número de opções: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Pega de arrastamento" },
  calendar: {
    previousMonth: "Mês anterior",
    previousYear: "Ano anterior",
    previousMultiYear: "24 anos anteriores",
    nextMonth: "Mês seguinte",
    nextYear: "Ano seguinte",
    nextMultiYear: "24 anos seguintes",
    rangeStart: "Início do intervalo",
    rangeEnd: "Fim do intervalo",
    specialDate: "Data especial",
  },
  combobox: { clear: "Limpar" },
  dateField: { clear: "Limpar", datepicker: "Abrir calendário", timepicker: "Abrir seletor de hora" },
  dateInput: {
    month: "Mês",
    day: "Dia",
    year: "Ano",
    hour: "Hora",
    minute: "Minuto",
    second: "Segundo",
    period: "Período",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Introduza uma data válida.",
      rangeUnderflow: "A data é anterior à data mínima permitida.",
      rangeOverflow: "A data é posterior à data máxima permitida.",
      customError: "A data está num intervalo indisponível.",
    },
    time: {
      typeMismatch: "Introduza uma hora válida.",
      rangeUnderflow: "A hora é anterior à hora mínima permitida.",
      rangeOverflow: "A hora é posterior à hora máxima permitida.",
      customError: "A hora está num intervalo indisponível.",
    },
    datetime: {
      typeMismatch: "Introduza uma data e uma hora válidas.",
      rangeUnderflow: "A data e a hora são anteriores ao limite mínimo.",
      rangeOverflow: "A data e a hora são posteriores ao limite máximo.",
      customError: "A data e a hora estão num intervalo indisponível.",
    },
  },
  datepicker: { clear: "Limpar", confirm: "OK", dismiss: "Cancelar", label: "Selecionar data" },
  dialog: { close: "Fechar" },
  dropdown: { clear: "Limpar" },
  inputChip: { remove: "Remover" },
  maskedField: { clear: "Limpar" },
  maskedFieldValidation: { incomplete: "O valor está incompleto.", required: "Preencha este campo." },
  numberField: { clear: "Limpar", decrement: "Diminuir", increment: "Aumentar" },
  numberFieldValidation: {
    badInput: "Introduza um número.",
    precision: (precision, locale) =>
      `Número máximo de casas decimais: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Itens por página:",
    all: "Todos",
    firstPage: "Primeira página",
    previousPage: "Página anterior",
    nextPage: "Página seguinte",
    lastPage: "Última página",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} de ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} de ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Limpar" },
  searchView: { clear: "Limpar", close: "Fechar" },
  secret: { concealed: "Conteúdo oculto" },
  secretField: { hide: "Ocultar conteúdo secreto", show: "Mostrar conteúdo secreto" },
  select: { noData: "Sem opções" },
  slideGroup: { previousPage: "Página anterior", nextPage: "Página seguinte" },
  snackbar: { close: "Fechar" },
  splitPane: {
    resize: "Redimensionar painéis",
    equal: "Painéis com o mesmo tamanho",
    leftCollapsed: "Painel esquerdo recolhido",
    rightCollapsed: "Painel direito recolhido",
    topCollapsed: "Painel superior recolhido",
    bottomCollapsed: "Painel inferior recolhido",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Painel esquerdo: ${format.format(left / 100)}, painel direito: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Painel superior: ${format.format(top / 100)}, painel inferior: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Limpar", showPassword: "Mostrar palavra-passe", hidePassword: "Ocultar palavra-passe" },
  textarea: { clear: "Limpar" },
  timepicker: {
    confirm: "OK",
    dismiss: "Cancelar",
    dial: "Selecionar hora",
    input: "Editar hora",
    modeToggle: "Alterar modo de introdução",
  },
  timepickerInput: { hour: "Hora", minute: "Minuto", second: "Segundo", periodToggle: "AM ou PM" },
  validation: {
    valueMissing: "Este campo é obrigatório.",
    typeMismatch: "O valor não está no formato correto.",
    patternMismatch: "O valor não corresponde ao padrão obrigatório.",
    tooLong: "O valor é demasiado longo.",
    tooShort: "O valor é demasiado curto.",
    rangeUnderflow: "O valor é demasiado pequeno.",
    rangeOverflow: "O valor é demasiado grande.",
    stepMismatch: "O valor não corresponde a um incremento válido.",
    badInput: "O valor é inválido.",
    customError: "O valor é inválido.",
    invalidValue: "O valor é inválido.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("pt-PT", translations);
export default translations;
