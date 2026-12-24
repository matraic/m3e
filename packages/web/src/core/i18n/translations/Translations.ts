import type { AutocompleteMessages } from "./AutocompleteMessages";
import type { BottomSheetMessages } from "./BottomSheetMessages";
import type { CalendarMessages } from "./CalendarMessages";
import type { ComboboxMessages } from "./ComboboxMessages";
import type { DateFieldMessages } from "./DateFieldMessages";
import type { DateInputMessages } from "./DateInputMessages";
import type { DateInputValidationTranslations } from "./DateInputValidationTranslations";
import type { DatepickerMessages } from "./DatepickerMessages";
import type { DialogMessages } from "./DialogMessages";
import type { DropdownMessages } from "./DropdownMessages";
import type { InputChipMessages } from "./InputChipMessages";
import type { MaskedFieldMessages } from "./MaskedFieldMessages";
import type { MaskedFieldValidationMessages } from "./MaskedFieldValidationMessages";
import type { NumberFieldMessages } from "./NumberFieldMessages";
import type { NumberFieldValidationMessages } from "./NumberFieldValidationMessages";
import type { PaginatorMessages } from "./PaginatorMessages";
import type { SearchBarMessages } from "./SearchBarMessages";
import type { SearchViewMessages } from "./SearchViewMessages";
import type { SecretFieldMessages } from "./SecretFieldMessages";
import type { SecretMessages } from "./SecretMessages";
import type { SelectMessages } from "./SelectMessages";
import type { SlideGroupMessages } from "./SlideGroupMessages";
import type { SnackbarMessages } from "./SnackbarMessages";
import type { SplitPaneMessages } from "./SplitPaneMessages";
import type { TextFieldMessages } from "./TextFieldMessages";
import type { TextareaMessages } from "./TextareaMessages";
import type { TimepickerInputMessages } from "./TimepickerInputMessages";
import type { TimepickerMessages } from "./TimepickerMessages";
import type { ValidationTranslations } from "./ValidationTranslations";

/** Translations available for M3E components. */
export interface Translations {
  /** Messages for the autocomplete. */
  autocomplete?: AutocompleteMessages;

  /** Messages for the bottom sheet. */
  bottomSheet?: BottomSheetMessages;

  /** Messages for the calendar. */
  calendar?: CalendarMessages;

  /** Messages for the combobox. */
  combobox?: ComboboxMessages;

  /** Messages for the date field. */
  dateField?: DateFieldMessages;

  /** Messages for the date input. */
  dateInput?: DateInputMessages;

  /** Validation messages for the date input. */
  dateInputValidation?: DateInputValidationTranslations;

  /** Messages for the datepicker. */
  datepicker?: DatepickerMessages;

  /** Messages for the dialog. */
  dialog?: DialogMessages;

  /** Messages for the dropdown. */
  dropdown?: DropdownMessages;

  /** Messages for the input chip. */
  inputChip?: InputChipMessages;

  /** Messages for the masked field. */
  maskedField?: MaskedFieldMessages;

  /** Validation messages for the masked field. */
  maskedFieldValidation?: MaskedFieldValidationMessages;

  /** Messages for the number field. */
  numberField?: NumberFieldMessages;

  /** Validation messages for the number field. */
  numberFieldValidation?: NumberFieldValidationMessages;

  /** Messages for the paginator. */
  paginator?: PaginatorMessages;

  /** Messages for the secret component. */
  secret?: SecretMessages;

  /** Messages for the search bar. */
  searchBar?: SearchBarMessages;

  /** Messages for the search view. */
  searchView?: SearchViewMessages;

  /** Messages for the select. */
  select?: SelectMessages;

  /** Messages for secret field controls. */
  secretField?: SecretFieldMessages;

  /** Messages for the slide group. */
  slideGroup?: SlideGroupMessages;

  /** Messages for the snackbar. */
  snackbar?: SnackbarMessages;

  /** Messages for the split pane. */
  splitPane?: SplitPaneMessages;

  /** Messages for the text field. */
  textField?: TextFieldMessages;

  /** Messages for the textarea. */
  textarea?: TextareaMessages;

  /** Messages for the timepicker. */
  timepicker?: TimepickerMessages;

  /** Messages for the timepicker input. */
  timepickerInput?: TimepickerInputMessages;

  /** Default constraint validation messages. */
  validation?: ValidationTranslations;
}
