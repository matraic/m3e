import React from "react";
import { createComponent, EventName } from "@lit/react";

import { AutofillEventDetail, M3eAutofillElement } from "@m3e/web/autofill";

export type { AutofillEventDetail, M3eAutofillElement } from "@m3e/web/autofill";

/**
 * React binding for the `m3e-autofill` Web Component from `@m3e/web/autofill`.
 *
 * This component renders the underlying `<m3e-autofill>` element and exposes its
 * properties, attributes, and events through an idiomatic React interface.
 *
 * Props map directly to element properties, and event handlers receive the
 * native DOM events dispatched by the component. Refs are forwarded to the
 * underlying `<m3e-autofill>` instance for imperative access.
 *
 * See the `m3e-autofill` documentation for full details on behavior and supported events.
 */
export const M3eAutofill = createComponent({
  tagName: "m3e-autofill",
  elementClass: M3eAutofillElement,
  react: React,
  events: {
    onAutofill: "autofill" as EventName<CustomEvent<AutofillEventDetail>>,
  },
});
