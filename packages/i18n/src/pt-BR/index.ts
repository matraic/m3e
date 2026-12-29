import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Carregando…",
    noData: "Nenhuma opção",
    results: (count, locale) =>
      `${new Intl.NumberFormat(locale).format(count)} ${new Intl.PluralRules(locale).select(count) === "one" ? "opção" : "opções"}`,
  },
  bottomSheet: { handle: "Alça de arraste" },
  calendar: {
    previousMonth: "Mês anterior",
    previousYear: "Ano anterior",
    previousMultiYear: "24 anos anteriores",
    nextMonth: "Próximo mês",
    nextYear: "Próximo ano",
    nextMultiYear: "Próximos 24 anos",
    rangeStart: "Início do intervalo",
    rangeEnd: "Fim do intervalo",
    specialDate: "Data especial",
  },
  combobox: { clear: "Limpar" },
  dateField: { clear: "Limpar", datepicker: "Abrir calendário", timepicker: "Abrir seletor de horário" },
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
      typeMismatch: "Insira uma data válida.",
      rangeUnderflow: "A data é anterior à data mínima.",
      rangeOverflow: "A data é posterior à data máxima.",
      customError: "A data está em um intervalo indisponível.",
    },
    time: {
      typeMismatch: "Insira um horário válido.",
      rangeUnderflow: "O horário é anterior ao horário mínimo.",
      rangeOverflow: "O horário é posterior ao horário máximo.",
      customError: "O horário está em um intervalo indisponível.",
    },
    datetime: {
      typeMismatch: "Insira uma data e um horário válidos.",
      rangeUnderflow: "A data e o horário são anteriores ao limite mínimo.",
      rangeOverflow: "A data e o horário são posteriores ao limite máximo.",
      customError: "A data e o horário estão em um intervalo indisponível.",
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
    badInput: "Insira um número.",
    precision: (precision, locale) =>
      `Insira um número com no máximo ${new Intl.NumberFormat(locale).format(precision)} ${new Intl.PluralRules(locale).select(precision) === "one" ? "casa decimal" : "casas decimais"}.`,
  },
  paginator: {
    itemsPerPage: "Itens por página:",
    all: "Todos",
    firstPage: "Primeira página",
    previousPage: "Página anterior",
    nextPage: "Próxima página",
    lastPage: "Última página",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} de ${format.format(length)}`
        : `${format.format(start)} – ${format.format(end)} de ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Limpar" },
  searchView: { clear: "Limpar", close: "Fechar" },
  secret: { concealed: "Conteúdo oculto" },
  secretField: { hide: "Ocultar conteúdo secreto", show: "Mostrar conteúdo secreto" },
  select: { noData: "Nenhuma opção" },
  slideGroup: { previousPage: "Página anterior", nextPage: "Próxima página" },
  snackbar: { close: "Fechar" },
  splitPane: {
    resize: "Redimensionar painéis",
    equal: "Painéis de mesmo tamanho",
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
  textField: { clear: "Limpar", showPassword: "Mostrar senha", hidePassword: "Ocultar senha" },
  textarea: { clear: "Limpar" },
  timepicker: {
    confirm: "OK",
    dismiss: "Cancelar",
    dial: "Selecionar horário",
    input: "Editar horário",
    modeToggle: "Alterar modo de entrada",
  },
  timepickerInput: { hour: "Hora", minute: "Minuto", second: "Segundo", periodToggle: "AM ou PM" },
  validation: {
    valueMissing: "Este campo é obrigatório.",
    typeMismatch: "O valor não está no formato correto.",
    patternMismatch: "O valor não corresponde ao padrão exigido.",
    tooLong: "O valor é muito longo.",
    tooShort: "O valor é muito curto.",
    rangeUnderflow: "O valor é muito pequeno.",
    rangeOverflow: "O valor é muito grande.",
    stepMismatch: "O valor não corresponde a um incremento válido.",
    badInput: "O valor é inválido.",
    customError: "O valor é inválido.",
    invalidValue: "O valor é inválido.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("pt-BR", translations);
export default translations;
