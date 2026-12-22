import React from "react";
import { createComponent, EventName } from "@lit/react";

import { M3eMaskedFieldElement } from "@m3e/web/masked-field";

export type { M3eMaskedFieldElement, MaskedFieldValueFormat } from "@m3e/web/masked-field";

/**
 * React binding for the `m3e-masked-field` Web Component from `@m3e/web/masked-field`.
 *
 * This component renders the underlying `<m3e-masked-field>` element and exposes its
 * properties, attributes, and events through an idiomatic React interface.
 *
 * Props map directly to element properties, and event handlers receive the
 * native DOM events dispatched by the component. Refs are forwarded to the
 * underlying `<m3e-masked-field>` instance for imperative access.
 *
 * See the `m3e-masked-field` documentation for full details on behavior, styling,
 * accessibility, and supported events.
 */
export const M3eMaskedField = createComponent({
  tagName: "m3e-masked-field",
  elementClass: M3eMaskedFieldElement,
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
