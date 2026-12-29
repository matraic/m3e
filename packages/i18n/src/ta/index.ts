import { registerTranslations, type Translations } from "@m3e/web/core/i18n";

const translations = {
  autocomplete: {
    loading: "ஏற்றுகிறது…",
    noData: "விருப்பங்கள் இல்லை",
    results: (count, locale) => `விருப்பங்களின் எண்ணிக்கை: ${new Intl.NumberFormat(locale).format(count)}`,
  },
  bottomSheet: { handle: "இழுப்பதற்கான கைப்பிடி" },
  calendar: {
    previousMonth: "முந்தைய மாதம்",
    previousYear: "முந்தைய ஆண்டு",
    previousMultiYear: "முந்தைய 24 ஆண்டுகள்",
    nextMonth: "அடுத்த மாதம்",
    nextYear: "அடுத்த ஆண்டு",
    nextMultiYear: "அடுத்த 24 ஆண்டுகள்",
    rangeStart: "வரம்பின் தொடக்கம்",
    rangeEnd: "வரம்பின் முடிவு",
    specialDate: "சிறப்புத் தேதி",
  },
  combobox: { clear: "அழி" },
  dateField: { clear: "அழி", datepicker: "நாட்காட்டியைத் திற", timepicker: "நேரத் தேர்வியைத் திற" },
  dateInput: {
    month: "மாதம்",
    day: "நாள்",
    year: "ஆண்டு",
    hour: "மணி",
    minute: "நிமிடம்",
    second: "வினாடி",
    period: "காலப்பகுதி",
  },
  dateInputValidation: {
    date: {
      typeMismatch: "சரியான தேதியை உள்ளிடவும்.",
      rangeUnderflow: "தேதி குறைந்தபட்சத் தேதிக்கு முந்தையது.",
      rangeOverflow: "தேதி அதிகபட்சத் தேதிக்குப் பிந்தையது.",
      customError: "தேதி கிடைக்காத வரம்பில் உள்ளது.",
    },
    time: {
      typeMismatch: "சரியான நேரத்தை உள்ளிடவும்.",
      rangeUnderflow: "நேரம் குறைந்தபட்ச நேரத்திற்கு முந்தையது.",
      rangeOverflow: "நேரம் அதிகபட்ச நேரத்திற்குப் பிந்தையது.",
      customError: "நேரம் கிடைக்காத வரம்பில் உள்ளது.",
    },
    datetime: {
      typeMismatch: "சரியான தேதி மற்றும் நேரத்தை உள்ளிடவும்.",
      rangeUnderflow: "தேதியும் நேரமும் குறைந்தபட்ச வரம்பிற்கு முந்தையவை.",
      rangeOverflow: "தேதியும் நேரமும் அதிகபட்ச வரம்பிற்குப் பிந்தையவை.",
      customError: "தேதியும் நேரமும் கிடைக்காத வரம்பில் உள்ளன.",
    },
  },
  datepicker: { clear: "அழி", confirm: "சரி", dismiss: "ரத்துசெய்", label: "தேதியைத் தேர்ந்தெடு" },
  dialog: { close: "மூடு" },
  dropdown: { clear: "அழி" },
  inputChip: { remove: "அகற்று" },
  maskedField: { clear: "அழி" },
  maskedFieldValidation: { incomplete: "மதிப்பு முழுமையாக இல்லை.", required: "இந்தப் புலத்தை நிரப்பவும்." },
  numberField: { clear: "அழி", decrement: "குறை", increment: "அதிகரி" },
  numberFieldValidation: {
    badInput: "எண்ணை உள்ளிடவும்.",
    precision: (precision, locale) =>
      `தசம இலக்கங்களின் அதிகபட்ச எண்ணிக்கை: ${new Intl.NumberFormat(locale).format(precision)}.`,
  },
  paginator: {
    itemsPerPage: "ஒரு பக்கத்திற்கான உருப்படிகள்:",
    all: "அனைத்தும்",
    firstPage: "முதல் பக்கம்",
    previousPage: "முந்தைய பக்கம்",
    nextPage: "அடுத்த பக்கம்",
    lastPage: "கடைசிப் பக்கம்",
    range: (start, end, length, locale) => {
      const format = new Intl.NumberFormat(locale);
      return start === 0 && end === 0
        ? `${format.format(length)} இல் ${format.format(0)}`
        : `${format.format(length)} இல் ${format.format(start)}–${format.format(end)}`;
    },
  },
  searchBar: { clear: "அழி" },
  searchView: { clear: "அழி", close: "மூடு" },
  secret: { concealed: "உள்ளடக்கம் மறைக்கப்பட்டுள்ளது" },
  secretField: { hide: "ரகசிய உள்ளடக்கத்தை மறை", show: "ரகசிய உள்ளடக்கத்தைக் காட்டு" },
  select: { noData: "விருப்பங்கள் இல்லை" },
  slideGroup: { previousPage: "முந்தைய பக்கம்", nextPage: "அடுத்த பக்கம்" },
  snackbar: { close: "மூடு" },
  splitPane: {
    resize: "பலகைகளின் அளவை மாற்று",
    equal: "பலகைகள் ஒரே அளவில் உள்ளன",
    leftCollapsed: "இடது பலகை சுருக்கப்பட்டுள்ளது",
    rightCollapsed: "வலது பலகை சுருக்கப்பட்டுள்ளது",
    topCollapsed: "மேல் பலகை சுருக்கப்பட்டுள்ளது",
    bottomCollapsed: "கீழ் பலகை சுருக்கப்பட்டுள்ளது",
    horizontal: (left, right, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `இடது பலகை: ${format.format(left / 100)}, வலது பலகை: ${format.format(right / 100)}`;
    },
    vertical: (top, bottom, locale) => {
      const format = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
      return `மேல் பலகை: ${format.format(top / 100)}, கீழ் பலகை: ${format.format(bottom / 100)}`;
    },
  },
  textField: { clear: "அழி", showPassword: "கடவுச்சொல்லைக் காட்டு", hidePassword: "கடவுச்சொல்லை மறை" },
  textarea: { clear: "அழி" },
  timepicker: {
    confirm: "சரி",
    dismiss: "ரத்துசெய்",
    dial: "நேரத்தைத் தேர்ந்தெடு",
    input: "நேரத்தைத் திருத்து",
    modeToggle: "உள்ளீட்டு முறையை மாற்று",
  },
  timepickerInput: { hour: "மணி", minute: "நிமிடம்", second: "வினாடி", periodToggle: "முற்பகல் அல்லது பிற்பகல்" },
  validation: {
    valueMissing: "இந்தப் புலம் தேவை.",
    typeMismatch: "மதிப்பு சரியான வடிவத்தில் இல்லை.",
    patternMismatch: "மதிப்பு தேவையான வடிவத்துடன் பொருந்தவில்லை.",
    tooLong: "மதிப்பு மிக நீளமாக உள்ளது.",
    tooShort: "மதிப்பு மிகக் குறுகியதாக உள்ளது.",
    rangeUnderflow: "மதிப்பு மிகச் சிறியது.",
    rangeOverflow: "மதிப்பு மிகப் பெரியது.",
    stepMismatch: "மதிப்பு செல்லுபடியாகும் படிநிலையுடன் பொருந்தவில்லை.",
    badInput: "மதிப்பு செல்லாது.",
    customError: "மதிப்பு செல்லாது.",
    invalidValue: "மதிப்பு செல்லாது.",
  },
} satisfies { [K in keyof Translations]-?: Required<NonNullable<Translations[K]>> };

registerTranslations("ta", translations);
export default translations;
