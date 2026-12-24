import type { AutocompleteMessages } from "@m3e/web/core/i18n";

/** @internal */
export const defaultAutocompleteMessages: AutocompleteMessages = {
  loading: "Loading...",
  noData: "No options",
  results: (count) => `${count} options`,
};
