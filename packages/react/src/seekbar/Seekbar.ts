import React from "react";
import { createComponent } from "@lit/react";

import { M3eSeekbarElement } from "@m3e/web/seekbar";
export type { M3eSeekbarElement, SeekbarVariant } from "@m3e/web/seekbar";

/**
 * React binding for the `m3e-seekbar` Web Component from `@m3e/web/seekbar`.
 *
 * This component renders the underlying `<m3e-seekbar>` element and exposes its
 * properties, attributes, and events through an idiomatic React interface.
 *
 * Props map directly to element properties, and event handlers receive the
 * native DOM events dispatched by the component. Refs are forwarded to the
 * underlying `<m3e-seekbar>` instance for imperative access.
 *
 * See the `m3e-seekbar` documentation for full details on behavior, styling,
 * accessibility, and supported events.
 */
export const M3eSeekbar = createComponent({
  tagName: "m3e-seekbar",
  elementClass: M3eSeekbarElement,
  react: React,
  events: {
    onBeforeInput: "beforeinput",
    onInput: "input",
    onChange: "change",
  },
});
