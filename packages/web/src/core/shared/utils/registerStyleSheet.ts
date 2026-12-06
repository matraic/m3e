import { CSSResult } from "lit";

/**
 * Registers a constructable stylesheet in a document or shadow root's `adoptedStyleSheets`.
 * @param css - A `CSSResult` (e.g., from `css```) whose text will be injected into a constructable stylesheet.
 * @param root - The root to register the stylesheet in; defaults to the document.
 * @returns The registered stylesheet, or `undefined` outside the browser.
 */
export function registerStyleSheet(css: CSSResult, root?: Document | ShadowRoot): CSSStyleSheet | undefined {
  if (typeof window === "undefined") return;
  const target = root ?? document;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css.toString());
  target.adoptedStyleSheets = [...target.adoptedStyleSheets, sheet];
  return sheet;
}
