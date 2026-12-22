import React from "react";
import { createComponent, EventName } from "@lit/react";

import { M3eSecretElement } from "@m3e/web/secret";
export type { M3eSecretElement, SecretMask, SecretMaskOptions, SecretVariant } from "@m3e/web/secret";

/**
 * React binding for the `m3e-secret` Web Component from `@m3e/web/secret`.
 *
 * This component renders the underlying `<m3e-secret>` element and exposes its
 * properties, attributes, and events through an idiomatic React interface.
 *
 * Props map directly to element properties, and event handlers receive the
 * native DOM events dispatched by the component. Refs are forwarded to the
 * underlying `<m3e-secret>` instance for imperative access.
 *
 * See the `m3e-secret` documentation for full details on behavior, styling,
 * accessibility, and supported events.
 */
export const M3eSecret = createComponent({
  tagName: "m3e-secret",
  elementClass: M3eSecretElement,
  react: React,
  events: {
    onRevealing: "revealing" as EventName<Event>,
    onRevealed: "revealed" as EventName<Event>,
    onConcealed: "concealed" as EventName<Event>,
  },
});
