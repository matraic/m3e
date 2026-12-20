import React from "react";
import { createComponent } from "@lit/react";

import { M3eSecretToggleElement } from "@m3e/web/secret";
export type { M3eSecretToggleElement } from "@m3e/web/secret";

/**
 * React binding for the `m3e-secret-toggle` Web Component from `@m3e/web/secret`.
 *
 * This component renders the underlying `<m3e-secret-toggle>` element and exposes its
 * properties, attributes, and events through an idiomatic React interface.
 *
 * Props map directly to element properties, and event handlers receive the
 * native DOM events dispatched by the component. Refs are forwarded to the
 * underlying `<m3e-secret-toggle>` instance for imperative access.
 *
 * See the `m3e-secret-toggle` documentation for full details on behavior, styling,
 * accessibility, and supported events.
 */
export const M3eSecretToggle = createComponent({
  tagName: "m3e-secret-toggle",
  elementClass: M3eSecretToggleElement,
  react: React,
});
