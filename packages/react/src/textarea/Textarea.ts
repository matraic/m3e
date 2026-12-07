import React from "react";
import { createComponent, EventName } from "@lit/react";

import { M3eTextareaElement } from "@m3e/web/textarea";
export type { M3eTextareaElement } from "@m3e/web/textarea";

/**
 * React binding for the `m3e-textarea` Web Component from `@m3e/web/textarea`.
 *
 * Props map to element properties and events; refs access the underlying element.
 */
export const M3eTextarea = createComponent({
  tagName: "m3e-textarea",
  elementClass: M3eTextareaElement,
  react: React,
  events: {
    onBeforeInput: "beforeinput" as EventName<InputEvent>,
    onInput: "input" as EventName<InputEvent>,
    onChange: "change" as EventName<Event>,
    onClear: "clear" as EventName<Event>,
    onInvalid: "invalid" as EventName<Event>,
    onSelect: "select" as EventName<Event>,
  },
});
