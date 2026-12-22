import React from "react";
import { createComponent, EventName } from "@lit/react";

import { M3eDateFieldElement } from "@m3e/web/date-field";
export type { M3eDateFieldElement } from "@m3e/web/date-field";

/** React binding for the `m3e-date-field` Web Component. */
export const M3eDateField = createComponent({
  tagName: "m3e-date-field",
  elementClass: M3eDateFieldElement,
  react: React,
  events: {
    onBeforeInput: "beforeinput" as EventName<Event>,
    onInput: "input" as EventName<Event>,
    onChange: "change" as EventName<Event>,
    onClear: "clear" as EventName<Event>,
    onInvalid: "invalid" as EventName<Event>,
    onRevealing: "revealing" as EventName<Event>,
    onRevealed: "revealed" as EventName<Event>,
    onConcealed: "concealed" as EventName<Event>,
  },
});
