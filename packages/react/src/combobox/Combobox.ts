import React from "react";
import { createComponent, EventName } from "@lit/react";

import { M3eComboboxElement, ComboboxQueryEventDetail } from "@m3e/web/combobox";
export type { M3eComboboxElement, ComboboxQueryEventDetail } from "@m3e/web/combobox";

/**
 * React binding for the `m3e-combobox` Web Component from `@m3e/web/combobox`.
 *
 * This component renders the underlying `<m3e-combobox>` element and exposes its
 * properties, attributes, and events through an idiomatic React interface.
 *
 * Props map directly to element properties, and event handlers receive the
 * native DOM events dispatched by the component. Refs are forwarded to the
 * underlying `<m3e-combobox>` instance for imperative access.
 *
 * See the `m3e-combobox` documentation for full details on behavior, styling,
 * accessibility, and supported events.
 */
export const M3eCombobox = createComponent({
  tagName: "m3e-combobox",
  elementClass: M3eComboboxElement,
  react: React,
  events: {
    onBeforeInput: "beforeinput" as EventName<Event>,
    onInput: "input" as EventName<Event>,
    onChange: "change" as EventName<Event>,
    onClear: "clear" as EventName<Event>,
    onInvalid: "invalid" as EventName<Event>,
    onToggle: "toggle" as EventName<ToggleEvent>,
    onQuery: "query" as EventName<CustomEvent<ComboboxQueryEventDetail>>,
  },
});
