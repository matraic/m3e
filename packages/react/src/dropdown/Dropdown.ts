import React from "react";
import { createComponent, EventName } from "@lit/react";
import { M3eDropdownElement } from "@m3e/web/dropdown";

export type { M3eDropdownElement } from "@m3e/web/dropdown";

/**
 * React binding for the `m3e-dropdown` Web Component from `@m3e/web/dropdown`.
 *
 * This component renders the underlying `<m3e-dropdown>` element and exposes its
 * properties, attributes, and events through an idiomatic React interface.
 *
 * Props map directly to element properties, and event handlers receive the
 * native DOM events dispatched by the component. Refs are forwarded to the
 * underlying `<m3e-dropdown>` instance for imperative access.
 *
 * See the `m3e-dropdown` documentation for full details on behavior, styling,
 * accessibility, and supported events.
 */
export const M3eDropdown = createComponent({
  tagName: "m3e-dropdown",
  elementClass: M3eDropdownElement,
  react: React,
  events: {
    onBeforeInput: "beforeinput" as EventName<Event>,
    onInput: "input" as EventName<Event>,
    onChange: "change" as EventName<Event>,
    onClear: "clear" as EventName<Event>,
    onInvalid: "invalid" as EventName<Event>,
    onToggle: "toggle" as EventName<ToggleEvent>,
  },
});
