import { css, CSSResultGroup, LitElement } from "lit";

import { customElement, DesignToken, Role } from "@m3e/web/core";

/**
 * Separates groups of menu items with a transparent gap, or a divider when the menu scrolls.
 *
 * @description
 * Place `m3e-menu-gap` directly between items or item groups in an `m3e-menu`.
 * A gap is a visual separator and does not establish a radio selection group.
 *
 * @example
 * ```html
 * <!-- Trigger omitted for brevity -->
 * <m3e-menu id="menu">
 *   <m3e-menu-item>Undo</m3e-menu-item>
 *   <m3e-menu-item>Redo</m3e-menu-item>
 *   <m3e-menu-gap></m3e-menu-gap>
 *   <m3e-menu-item>Cut</m3e-menu-item>
 *   <m3e-menu-item>Copy</m3e-menu-item>
 * </m3e-menu>
 * ```
 *
 * @tag m3e-menu-gap
 *
 * @cssprop --m3e-menu-group-gap - Size of the transparent gap between menu surfaces.
 * @cssprop --m3e-divider-thickness - Thickness of the divider when the menu scrolls.
 * @cssprop --m3e-divider-color - Color of the divider when the menu scrolls.
 */
@customElement("m3e-menu-gap")
export class M3eMenuGapElement extends Role(LitElement, "separator") {
  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
    :host {
      display: block;
      flex: none;
      height: var(
        --_menu-gap-height,
        calc(
          var(--m3e-menu-group-gap, 4px) + 2 *
            var(--m3e-menu-container-padding-block, ${DesignToken.measurement.space50})
        )
      );
      margin-block: var(--_menu-gap-margin, 0px);
      position: relative;
    }
    :host([hidden]) {
      display: none;
    }
    :host::before {
      content: "";
      display: var(--_menu-gap-line-display, none);
      position: absolute;
      inset: 0;
      border-bottom: var(--m3e-divider-thickness, 1px) solid
        var(--m3e-divider-color, ${DesignToken.color.outlineVariant});
    }
    @media (forced-colors: active) {
      :host::before {
        border-color: GrayText;
      }
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "m3e-menu-gap": M3eMenuGapElement;
  }
}
