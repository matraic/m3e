import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "Įkeliama…",
    noData: "Nėra parinkčių",
    results: (count, locale) => `Parinkčių skaičius: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "Vilkimo rankena" },
  calendar: {
    previousMonth: "Ankstesnis mėnuo",
    previousYear: "Ankstesni metai",
    previousMultiYear: "Ankstesni 24 metai",
    nextMonth: "Kitas mėnuo",
    nextYear: "Kiti metai",
    nextMultiYear: "Kiti 24 metai",
    rangeStart: "Laikotarpio pradžia",
    rangeEnd: "Laikotarpio pabaiga",
    specialDate: "Ypatinga data",
  },
  combobox: { clear: "Išvalyti" },
  dateField: { clear: "Išvalyti", datepicker: "Atidaryti kalendorių", timepicker: "Atidaryti laiko parinkiklį" },
  dateInput: {
    month: "Mėnuo",
    day: "Diena",
    year: "Metai",
    hour: "Valanda",
    minute: "Minutė",
    second: "Sekundė",
    period: "Dienos dalis",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "Įveskite tinkamą datą.",
      rangeUnderflow: "Data yra ankstesnė už anksčiausią leidžiamą datą.",
      rangeOverflow: "Data yra vėlesnė už vėliausią leidžiamą datą.",
      customError: "Data patenka į neprieinamą laikotarpį.",
    },
    time: {
      typeMismatch: "Įveskite tinkamą laiką.",
      rangeUnderflow: "Laikas yra ankstesnis už anksčiausią leidžiamą laiką.",
      rangeOverflow: "Laikas yra vėlesnis už vėliausią leidžiamą laiką.",
      customError: "Laikas patenka į neprieinamą laikotarpį.",
    },
    datetime: {
      typeMismatch: "Įveskite tinkamą datą ir laiką.",
      rangeUnderflow: "Data ir laikas yra ankstesni už leidžiamą ribą.",
      rangeOverflow: "Data ir laikas yra vėlesni už leidžiamą ribą.",
      customError: "Data ir laikas patenka į neprieinamą laikotarpį.",
    },
  },
  datepicker: { clear: "Išvalyti", confirm: "Gerai", dismiss: "Atšaukti", label: "Pasirinkti datą" },
  dialog: { close: "Uždaryti" },
  dropdown: { clear: "Išvalyti" },
  inputChip: { remove: "Pašalinti" },
  maskedField: { clear: "Išvalyti" },
  maskedFieldValidation: { incomplete: "Reikšmė neužbaigta.", required: "Užpildykite šį lauką." },
  numberField: { clear: "Išvalyti", decrement: "Mažinti", increment: "Didinti" },
  numberFieldValidation: {
    badInput: "Įveskite skaičių.",
    precision: (precision, locale) =>
      `Didžiausias skaitmenų po kablelio skaičius: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "Elementų puslapyje:",
    all: "Visi",
    firstPage: "Pirmas puslapis",
    previousPage: "Ankstesnis puslapis",
    nextPage: "Kitas puslapis",
    lastPage: "Paskutinis puslapis",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(0)} iš ${format.format(length)}`
        : `${format.format(start)}–${format.format(end)} iš ${format.format(length)}`;
    },
  },
  searchBar: { clear: "Išvalyti" },
  searchView: { clear: "Išvalyti", close: "Uždaryti" },
  secret: { concealed: "Turinys paslėptas" },
  secretField: { hide: "Slėpti slaptą turinį", show: "Rodyti slaptą turinį" },
  select: { noData: "Nėra parinkčių" },
  slideGroup: { previousPage: "Ankstesnis puslapis", nextPage: "Kitas puslapis" },
  snackbar: { close: "Uždaryti" },
  splitPane: {
    resize: "Keisti skydelių dydį",
    equal: "Skydeliai yra vienodo dydžio",
    leftCollapsed: "Kairysis skydelis suskleistas",
    rightCollapsed: "Dešinysis skydelis suskleistas",
    topCollapsed: "Viršutinis skydelis suskleistas",
    bottomCollapsed: "Apatinis skydelis suskleistas",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Kairysis skydelis: ${format.format(left / 100)}, dešinysis skydelis: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `Viršutinis skydelis: ${format.format(top / 100)}, apatinis skydelis: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "Išvalyti", showPassword: "Rodyti slaptažodį", hidePassword: "Slėpti slaptažodį" },
  textarea: { clear: "Išvalyti" },
  timepicker: {
    confirm: "Gerai",
    dismiss: "Atšaukti",
    dial: "Pasirinkti laiką",
    input: "Keisti laiką",
    modeToggle: "Keisti įvesties režimą",
  },
  timepickerInput: { hour: "Valanda", minute: "Minutė", second: "Sekundė", periodToggle: "Priešpiet arba popiet" },
  validation: {
    valueMissing: "Šį lauką būtina užpildyti.",
    typeMismatch: "Reikšmės formatas netinkamas.",
    patternMismatch: "Reikšmė neatitinka reikiamo šablono.",
    tooLong: "Reikšmė per ilga.",
    tooShort: "Reikšmė per trumpa.",
    rangeUnderflow: "Reikšmė per maža.",
    rangeOverflow: "Reikšmė per didelė.",
    stepMismatch: "Reikšmė neatitinka leistino žingsnio.",
    badInput: "Reikšmė netinkama.",
    customError: "Reikšmė netinkama.",
    invalidValue: "Reikšmė netinkama.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };
registerTranslations("lt", translations);
export default translations;
