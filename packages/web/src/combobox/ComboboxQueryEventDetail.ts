import { AutocompleteQueryEventDetail } from "@m3e/web/autocomplete";

/**
 * Dispatched when the combobox needs option data for the current term.
 *
 * This event fires in two situations:
 * - When the input receives focus and no options are available yet
 * - When the user changes the input value (the term)
 */
export type ComboboxQueryEventDetail = AutocompleteQueryEventDetail;
