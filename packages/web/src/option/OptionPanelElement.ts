import { css, CSSResultGroup, html } from "lit";

import {
  DesignToken,
  Role,
  customElement,
  MutationController,
  deleteCustomState,
  addCustomState,
  setCustomState,
  hasAssignedNodes,
  registerStyleSheet,
} from "@m3e/web/core";

import { M3eFloatingPanelElement } from "@m3e/web/core/anchoring";
import type { Direction } from "@m3e/web/core/bidi";

import { M3eOptGroupElement } from "./OptGroupElement";
import { M3eOptionElement } from "./OptionElement";

/**
 * Presents a list of options on a temporary surface.
 *
 * @description
 * The `m3e-option-panel` component renders a scrollable container for displaying selectable options
 * as a Material Design 3 menu surface. It provides dynamic positioning and anchoring to trigger elements,
 * automatic viewport boundary detection with intelligent repositioning, and smooth enter/exit animations.
 *
 * @example
 * Populate an option panel with options and groups. A host control must manage its anchoring and opening; the
 * panel is not opened by this markup alone.
 *
 * ```html
 * <m3e-option-panel>
 *   <m3e-option value="apple">Apple</m3e-option>
 *   <m3e-option value="banana">Banana</m3e-option>
 *   <m3e-optgroup>
 *     <span slot="label">Citrus</span>
 *     <m3e-option value="lemon">Lemon</m3e-option>
 *     <m3e-option value="orange">Orange</m3e-option>
 *   </m3e-optgroup>
 * </m3e-option-panel>
 * ```
 *
 * @example
 * Define options on `m3e-select`; the select creates and manages the panel that displays them.
 *
 * ```html
 * <m3e-form-field>
 *   <label slot="label" for="select">Favorite fruit</label>
 *   <m3e-select id="select">
 *     <m3e-option>Apples</m3e-option>
 *     <m3e-option>Oranges</m3e-option>
 *     <m3e-option>Bananas</m3e-option>
 *     <m3e-option>Grapes</m3e-option>
 *   </m3e-select>
 * </m3e-form-field>
 * ```
 *
 * @tag m3e-option-panel
 *
 * @slot - Renders the contents of the list.
 * @slot no-data - Renders content shown when there is no data.
 * @slot loading - Renders content shown while the panel is loading.
 *
 * @fires beforetoggle - Dispatched before the toggle state changes.
 * @fires toggle - Dispatched after the toggle state has changed.
 *
 * @cssprop --m3e-option-panel-container-shape - Corner radius of the panel container.
 * @cssprop --m3e-option-panel-container-shape-family - Corner family applied to all corners of the panel container.
 * @cssprop --m3e-option-panel-container-shape-family-start-start - Corner family of the block-start, inline-start corner.
 * @cssprop --m3e-option-panel-container-shape-family-start-end - Corner family of the block-start, inline-end corner.
 * @cssprop --m3e-option-panel-container-shape-family-end-start - Corner family of the block-end, inline-start corner.
 * @cssprop --m3e-option-panel-container-shape-family-end-end - Corner family of the block-end, inline-end corner.
 * @cssprop --m3e-option-panel-container-min-width - Minimum width of the panel container.
 * @cssprop --m3e-option-panel-container-max-width - Maximum width of the panel container.
 * @cssprop --m3e-option-panel-container-max-height - Maximum height of the panel container.
 * @cssprop --m3e-option-panel-container-padding-block - Vertical padding inside the panel container.
 * @cssprop --m3e-option-panel-container-padding-inline - Horizontal padding inside the panel container.
 * @cssprop --m3e-option-panel-container-color - Background color of the panel container.
 * @cssprop --m3e-option-panel-container-elevation - Box shadow elevation of the panel container.
 * @cssprop --m3e-option-panel-gap - Vertical spacing between option items.
 * @cssprop --m3e-option-panel-divider-spacing - Vertical spacing around slotted `m3e-divider` elements.
 * @cssprop --m3e-option-panel-text-highlight-container-color - Background color used for text highlight matches.
 * @cssprop --m3e-option-panel-text-highlight-color - Text color used for text highlight matches.
 */
@customElement("m3e-option-panel")
export class M3eOptionPanelElement extends Role(M3eFloatingPanelElement, "listbox") {
  static {
    registerStyleSheet(css`
      m3e-option-panel > m3e-divider {
        margin-block: var(--m3e-option-panel-divider-spacing, ${DesignToken.measurement.space100});
      }
    `);
  }

  /** The styles of the element. */
  static override styles: CSSResultGroup = [
    M3eFloatingPanelElement.styles,
    css`
      :host {
        --m3e-floating-panel-container-shape: var(
          --m3e-option-panel-container-shape,
          ${DesignToken.shape.corner.large}
        );
        corner-start-start-shape: var(
          --m3e-option-panel-container-shape-family-start-start,
          var(
            --m3e-option-panel-container-shape-family,
            var(
              --m3e-floating-panel-container-shape-family-start-start,
              var(--m3e-floating-panel-container-shape-family, ${DesignToken.shape.family.startStart})
            )
          )
        );
        corner-start-end-shape: var(
          --m3e-option-panel-container-shape-family-start-end,
          var(
            --m3e-option-panel-container-shape-family,
            var(
              --m3e-floating-panel-container-shape-family-start-end,
              var(--m3e-floating-panel-container-shape-family, ${DesignToken.shape.family.startEnd})
            )
          )
        );
        corner-end-start-shape: var(
          --m3e-option-panel-container-shape-family-end-start,
          var(
            --m3e-option-panel-container-shape-family,
            var(
              --m3e-floating-panel-container-shape-family-end-start,
              var(--m3e-floating-panel-container-shape-family, ${DesignToken.shape.family.endStart})
            )
          )
        );
        corner-end-end-shape: var(
          --m3e-option-panel-container-shape-family-end-end,
          var(
            --m3e-option-panel-container-shape-family,
            var(
              --m3e-floating-panel-container-shape-family-end-end,
              var(--m3e-floating-panel-container-shape-family, ${DesignToken.shape.family.endEnd})
            )
          )
        );
        --m3e-floating-panel-container-min-width: var(--m3e-option-panel-container-min-width, 112px);
        --m3e-floating-panel-container-max-width: var(--m3e-option-panel-container-max-width, 280px);
        --m3e-floating-panel-container-max-height: var(--m3e-option-panel-container-max-height, 282px);
        --m3e-floating-panel-container-color: var(
          --m3e-option-panel-container-color,
          ${DesignToken.color.surfaceContainer}
        );
        --m3e-floating-panel-container-elevation: var(
          --m3e-option-panel-container-elevation,
          ${DesignToken.elevation.level3}
        );
        --m3e-floating-panel-container-padding-inline: var(
          --m3e-option-panel-container-padding-inline,
          ${DesignToken.measurement.space50}
        );
        --m3e-floating-panel-container-padding-block: var(
          --m3e-option-panel-container-padding-block,
          ${DesignToken.measurement.space50}
        );
      }
      :host([hidden]) {
        display: none;
      }
      .base {
        line-height: 0;
        row-gap: var(--m3e-option-panel-gap, ${DesignToken.measurement.space25});
        --m3e-focus-ring-outward-offset: 0px;
        --m3e-focus-ring-growth-factor: 1.5;
      }
      .no-data {
        display: flex;
        align-items: center;
        box-sizing: border-box;
        min-height: var(--m3e-option-panel-no-data-container-height, 44px);
        padding: var(--m3e-option-panel-no-data-container-padding, ${DesignToken.measurement.space150});
        color: var(--m3e-option-panel-no-data-color, ${DesignToken.color.onSurfaceVariant});
        font-size: var(--m3e-option-panel-no-data-font-size, ${DesignToken.typescale.standard.label.large.fontSize});
        font-weight: var(
          --m3e-option-panel-no-data-font-weight,
          ${DesignToken.typescale.standard.label.large.fontWeight}
        );
        line-height: var(
          --m3e-option-panel-no-data-line-height,
          ${DesignToken.typescale.standard.label.large.lineHeight}
        );
        letter-spacing: var(
          --m3e-option-panel-no-data-tracking,
          ${DesignToken.typescale.standard.label.large.tracking}
        );
      }
      .loading {
        display: flex;
        align-items: center;
        box-sizing: border-box;
        min-height: var(--m3e-option-panel-loading-container-height, 44px);
        padding: var(--m3e-option-panel-loading-container-padding, ${DesignToken.measurement.space150});
        color: var(--m3e-option-panel-loading-color, ${DesignToken.color.onSurfaceVariant});
        font-size: var(--m3e-option-panel-loading-font-size, ${DesignToken.typescale.standard.label.large.fontSize});
        font-weight: var(
          --m3e-option-panel-loading-font-weight,
          ${DesignToken.typescale.standard.label.large.fontWeight}
        );
        line-height: var(
          --m3e-option-panel-loading-line-height,
          ${DesignToken.typescale.standard.label.large.lineHeight}
        );
        letter-spacing: var(
          --m3e-option-panel-loading-tracking,
          ${DesignToken.typescale.standard.label.large.tracking}
        );
      }
      :host(:is(:state(--no-data), :--no-data)) slot:not([name]),
      :host(:is(:state(--loading), :--loading)) slot:not([name]),
      :host(:is(:state(--loading), :--loading)) .no-data,
      :host(:not(:is(:state(--no-data), :--no-data))) .no-data,
      :host(:not(:is(:state(--with-no-data), :--with-no-data))) .no-data,
      :host(:not(:is(:state(--loading), :--loading))) .loading,
      :host(:not(:is(:state(--with-loading), :--with-loading))) .loading {
        display: none;
      }
      :host(:is(:state(--no-data), :--no-data)) .base,
      :host(:is(:state(--loading), :--loading)) .base {
        overflow-y: hidden;
      }
      :host(:is(:state(--with-loading-indicator), :--with-loading-indicator)) .loading {
        padding: 0;
        justify-content: center;
      }
    `,
  ];

  constructor() {
    super();

    new MutationController(this, {
      config: {
        childList: true,
        subtree: true,
      },
      callback: () => this.#handleMutation(),
    });
  }

  /**
   * Applies the context of the component that created the panel.
   * @param {string | null} language The inherited language attribute, if present.
   * @param {Direction} direction The component's inherited direction.
   * @internal
   */
  setInheritedContext(language: string | null, direction: Direction): void {
    if (language === null) {
      this.removeAttribute("lang");
    } else if (this.getAttribute("lang") !== language) {
      this.setAttribute("lang", language);
    }

    if (this.dir !== direction) this.dir = direction;
  }

  /** @inheritdoc */
  override connectedCallback(): void {
    super.connectedCallback();
    this.#handleMutation();
  }

  /** @inheritdoc */
  protected override render(): unknown {
    return html`<div class="base" @state-change=${this.#handleOptionStateChange}>
      <slot></slot>
      <div class="no-data" aria-hidden="true">
        <slot name="no-data" @slotchange=${this.#handleNoDataSlotChange}></slot>
      </div>
      <div class="loading" aria-hidden="true">
        <slot name="loading" @slotchange=${this.#handleLoadingSlotChange}> </slot>
      </div>
    </div>`;
  }

  /** @private */
  #handleOptionStateChange(e: Event): void {
    if (e.target instanceof M3eOptionElement) {
      e.stopImmediatePropagation();
    }
  }

  /** @private */
  #handleNoDataSlotChange(e: Event): void {
    setCustomState(this, "--with-no-data", hasAssignedNodes(<HTMLSlotElement>e.target));
  }

  /** @private */
  #handleLoadingSlotChange(e: Event): void {
    setCustomState(this, "--with-loading", hasAssignedNodes(<HTMLSlotElement>e.target));
    setCustomState(
      this,
      "--with-loading-indicator",
      this.querySelector("m3e-loading-indicator[slot='loading'], m3e-circular-progress-indicator[slot='loading']") !==
        null,
    );
  }

  /** @private */
  #handleMutation(): void {
    const options = this.querySelectorAll("m3e-option");
    let first = false;
    let last: M3eOptionElement | undefined;

    for (let i = 0; i < options.length; i++) {
      const option = options[i];
      if (option.hidden === true) {
        deleteCustomState(option, "--first");
        deleteCustomState(option, "--last");
      } else if (!first && !(option.parentElement instanceof M3eOptGroupElement)) {
        addCustomState(option, "--first");
        first = true;
        addCustomState(option, "--last");
        last = option;
      } else {
        deleteCustomState(option, "--first");
        if (last) {
          deleteCustomState(last, "--last");
        }
        addCustomState(option, "--last");
        last = option;
      }
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "m3e-option-panel": M3eOptionPanelElement;
  }
}
