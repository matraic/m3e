import React from "react";
import { createComponent, EventName } from "@lit/react";

import { M3eTextFieldElement } from "@m3e/web/text-field";

export type { M3eTextFieldElement, TextFieldType } from "@m3e/web/text-field";

/**
 * React binding for the `m3e-text-field` Web Component from `@m3e/web/text-field`.
 *
 * This component renders the underlying `<m3e-text-field>` element and exposes its
 * properties, attributes, and events through an idiomatic React interface.
 *
 * Props map directly to element properties, and event handlers receive the
 * native DOM events dispatched by the component. Refs are forwarded to the
 * underlying `<m3e-text-field>` instance for imperative access.
 *
 * See the `m3e-text-field` documentation for full details on behavior, styling,
 * accessibility, and supported events.
 */
export const M3eTextField = createComponent({
  tagName: "m3e-text-field",
  elementClass: M3eTextFieldElement,
  react: React,
  events: {
    onBeforeInput: "beforeinput" as EventName<InputEvent>,
    onInput: "input" as EventName<InputEvent>,
    onChange: "change" as EventName<Event>,
    onClear: "clear" as EventName<Event>,
    onInvalid: "invalid" as EventName<Event>,
    onSelect: "select" as EventName<Event>,
    onRevealing: "revealing" as EventName<Event>,
    onRevealed: "revealed" as EventName<Event>,
    onConcealed: "concealed" as EventName<Event>,
  },
});
