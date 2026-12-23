/* eslint-disable @typescript-eslint/no-unsafe-declaration-merging */

import { css, CSSResultGroup, html, LitElement } from "lit";
import { property, query, state } from "lit/decorators.js";

import {
  addCustomState,
  AttachInternals,
  AttachInternalsMixin,
  customElement,
  deleteCustomState,
  DesignToken,
  hasAssignedNodes,
  Role,
  setCustomState,
  spaceSeparatedStringConverter,
} from "@m3e/web/core";

import { directionality, SupportsDirectionality } from "@m3e/web/core/bidi";

import { GestureDetail } from "@m3e/web/gestures";
import { SwipeGestureDetail, SwipeGestureDirection } from "@m3e/web/gestures/swipe";

import "@m3e/web/gestures/swipe";
import "@m3e/web/gestures/tap";
import "@m3e/web/gestures/repeat";
import "@m3e/web/gestures/long-press";

import { M3eSwipeRevealGroupElement } from "./SwipeRevealGroupElement";
import { SwipeRevealTrigger } from "./SwipeRevealTrigger";
import { SwipeRevealSide } from "./SwipeRevealSide";
import { SwipeRevealState } from "./SwipeRevealState";
import { SwipeRevealDefaults } from "./SwipeRevealDefaults";
import { SwipeRevealDismiss } from "./SwipeRevealDismiss";
import { SwipeRevealElastic } from "./SwipeRevealElastic";
import { SwipeRevealEventDetail } from "./SwipeRevealEventDetail";

/** @private */ const SHAPE_GROWTH = "--m3e-swipe-reveal-shape-growth";
/** @private */ const SNAP_DURATION = 150; // ms, matching the fast effects motion token
/** @private */ const SNAP_ZONE = 0.1; // fraction of the content's width before the dismiss threshold at which the content snaps onto it

/** @private */
type ActionMeasure = { width: number; assigned: Element[]; widths: Map<HTMLElement, number> };

/** @private */
interface StaggerItem {
  el: M3eSwipeRevealElement;
  distance: number;
  transform: string;
  transformPriority: string;
  baseTransform: string;
  transition: string;
  transitionPriority: string;
}

/**
 * Reveals contextual actions behind content when swiped, and optionally dismisses the item.
 *
 * @description
 * The `m3e-swipe-reveal` component uncovers leading and trailing actions as its content is dragged.
 * Content and staggered siblings stay in the scrolling container, which may clip them. Actions fade, clip and squish as they are
 * uncovered. Reveal can also be triggered by tap, double tap or long press. When `dismissible`, continuing a swipe
 * past the actions dismisses the item, using the outermost action as the dismiss action. Direction is
 * mirrored for right-to-left layouts. Wrap items in an `m3e-swipe-reveal-group` to coordinate them.
 *
 * @example
 * Place actions in `leading` or `trailing` slots to reveal them by swiping the content.
 *
 * ```html
 * <m3e-list variant="segmented">
 *   <m3e-swipe-reveal>
 *     <m3e-icon-button slot="leading" aria-label="Pin" variant="tonal">
 *       <m3e-icon name="keep" filled></m3e-icon>
 *     </m3e-icon-button>
 *     <m3e-list-item>Item 1</m3e-list-item>
 *     <m3e-icon-button slot="trailing" aria-label="Bookmark" variant="tonal">
 *       <m3e-icon name="bookmark" filled></m3e-icon>
 *     </m3e-icon-button>
 *   </m3e-swipe-reveal>
 *   <!-- Additional items omitted for brevity -->
 * </m3e-list>
 * ```
 *
 * ```css
 * m3e-list {
 *   overflow: visible;
 * }
 * ```
 *
 * @example
 * Use `triggers` to choose interactions that reveal actions.
 *
 * ```html
 * <m3e-swipe-reveal-group triggers="swipe long-press">
 *   <m3e-list variant="segmented">
 *     <m3e-swipe-reveal>
 *       <m3e-list-item>Item 1</m3e-list-item>
 *       <m3e-icon-button slot="trailing" aria-label="Share" variant="tonal">
 *         <m3e-icon name="share" filled></m3e-icon>
 *       </m3e-icon-button>
 *     </m3e-swipe-reveal>
 *     <!-- Additional items omitted for brevity -->
 *   </m3e-list>
 * </m3e-swipe-reveal-group>
 * ```
 *
 * @example
 * Use `stagger` to adjust how adjacent items follow the dragged item.
 *
 * ```html
 * <m3e-swipe-reveal-group stagger="0.05">
 *   <m3e-list variant="segmented">
 *     <m3e-swipe-reveal>
 *       <m3e-list-item>Item 1</m3e-list-item>
 *       <m3e-icon-button slot="trailing" aria-label="Archive" variant="tonal">
 *         <m3e-icon name="archive" filled></m3e-icon>
 *       </m3e-icon-button>
 *     </m3e-swipe-reveal>
 *     <!-- Additional items omitted for brevity -->
 *   </m3e-list>
 * </m3e-swipe-reveal-group>
 * ```
 *
 * @example
 * Use `dismissible` to allow dismissal by dragging toward the specified side.
 *
 * ```html
 * <m3e-swipe-reveal-group dismissible="trailing">
 *   <m3e-list variant="segmented">
 *     <m3e-swipe-reveal>
 *       <m3e-list-item>Item 1</m3e-list-item>
 *       <m3e-icon-button slot="trailing" aria-label="Delete" variant="tonal">
 *         <m3e-icon name="delete" filled></m3e-icon>
 *       </m3e-icon-button>
 *     </m3e-swipe-reveal>
 *     <!-- Additional items omitted for brevity -->
 *   </m3e-list>
 * </m3e-swipe-reveal-group>
 * ```
 *
 * @example
 * Use swipe reveal with card content and actions.
 *
 * ```html
 * <m3e-swipe-reveal class="card-reveal" elastic="none">
 *   <m3e-icon-button slot="leading" aria-label="Favorite" toggle variant="filled">
 *     <m3e-icon name="favorite"></m3e-icon>
 *   </m3e-icon-button>
 *   <m3e-card>…</m3e-card>
 * </m3e-swipe-reveal>
 * ```
 *
 * ```css
 * .card-reveal {
 *   --m3e-swipe-reveal-actions-padding: 0px;
 *   --m3e-swipe-reveal-actions-underlap: var(--md-sys-shape-corner-value-medium);
 *   --m3e-icon-button-container-height: 100%;
 *   --m3e-icon-button-start-start-shape: var(--md-sys-shape-corner-value-medium);
 *   --m3e-icon-button-end-start-shape: var(--md-sys-shape-corner-value-medium);
 *   --m3e-icon-button-start-end-shape: 0px;
 *   --m3e-icon-button-end-end-shape: 0px;
 * }
 * .card-reveal m3e-icon-button[slot="leading"] {
 *   width: 64px;
 * }
 * .card-reveal m3e-icon-button[slot="leading"] m3e-icon {
 *   position: absolute;
 *   top: 16px;
 *   margin-inline-start: -8px;
 * }
 * ```
 *
 * @tag m3e-swipe-reveal
 *
 * @slot - Renders the content which is dragged to reveal actions.
 * @slot leading - Renders the actions revealed at the leading edge.
 * @slot trailing - Renders the actions revealed at the trailing edge.
 *
 * @attr dismissible - Which side, if any, can be swiped past its actions to dismiss the item.
 * @attr elastic - Which sides' actions squish and grow as the content is dragged.
 * @attr dismiss-threshold - The baseline fraction of content width for dismissal; the snap zone starts after full reveal.
 * @attr overshoot - The distance, in pixels, content can be dragged past the actions.
 * @attr stagger - How far (0 to 1) the nearest sibling follows a dragged item.
 * @attr stagger-count - The number of siblings on each side that are staggered.
 * @attr threshold - The fraction of the actions' width at which a release reveals or covers.
 * @attr triggers - Space separated interactions that reveal actions.
 *
 * @fires revealing - Emitted when the item begins to reveal actions.
 * @fires revealed - Emitted when actions are revealed.
 * @fires covered - Emitted when actions are covered.
 * @fires dismiss - Emitted, cancelable, before the item is dismissed.
 * @fires dismissed - Emitted after the item has been dismissed.
 *
 * @cssprop --m3e-swipe-reveal-actions-padding - The inline padding around the leading and trailing actions.
 * @cssprop --m3e-swipe-reveal-actions-gap - The gap between adjacent actions.
 * @cssprop --m3e-swipe-reveal-actions-container-color - The background color of the leading and trailing actions.
 * @cssprop --m3e-swipe-reveal-actions-container-shape - The corner shape of the leading and trailing actions.
 * @cssprop --m3e-swipe-reveal-actions-container-shape-family - Corner family applied to all corners of both action backgrounds.
 * @cssprop --m3e-swipe-reveal-actions-container-shape-family-start-start - Corner family of the block-start, inline-start corner.
 * @cssprop --m3e-swipe-reveal-actions-container-shape-family-start-end - Corner family of the block-start, inline-end corner.
 * @cssprop --m3e-swipe-reveal-actions-container-shape-family-end-start - Corner family of the block-end, inline-start corner.
 * @cssprop --m3e-swipe-reveal-actions-container-shape-family-end-end - Corner family of the block-end, inline-end corner.
 * @cssprop --m3e-swipe-reveal-actions-underlap - How far the actions' container extends beneath the content.
 * @cssprop --m3e-swipe-reveal-leading-actions-underlap - How far the leading actions' container extends beneath the content.
 * @cssprop --m3e-swipe-reveal-trailing-actions-underlap - How far the trailing actions' container extends beneath the content.
 * @cssprop --m3e-swipe-reveal-leading-actions-padding - The inline padding around the leading actions.
 * @cssprop --m3e-swipe-reveal-leading-actions-gap - The gap between adjacent leading actions.
 * @cssprop --m3e-swipe-reveal-leading-actions-container-color - The background color of the leading actions.
 * @cssprop --m3e-swipe-reveal-leading-actions-container-shape - The corner shape of the leading actions.
 * @cssprop --m3e-swipe-reveal-leading-actions-container-shape-family - Corner family applied to all corners of the leading action background.
 * @cssprop --m3e-swipe-reveal-leading-actions-container-shape-family-start-start - Corner family of the block-start, inline-start corner.
 * @cssprop --m3e-swipe-reveal-leading-actions-container-shape-family-start-end - Corner family of the block-start, inline-end corner.
 * @cssprop --m3e-swipe-reveal-leading-actions-container-shape-family-end-start - Corner family of the block-end, inline-start corner.
 * @cssprop --m3e-swipe-reveal-leading-actions-container-shape-family-end-end - Corner family of the block-end, inline-end corner.
 * @cssprop --m3e-swipe-reveal-trailing-actions-padding - The inline padding around the trailing actions.
 * @cssprop --m3e-swipe-reveal-trailing-actions-gap - The gap between adjacent trailing actions.
 * @cssprop --m3e-swipe-reveal-trailing-actions-container-color - The background color of the trailing actions.
 * @cssprop --m3e-swipe-reveal-trailing-actions-container-shape - The corner shape of the trailing actions.
 * @cssprop --m3e-swipe-reveal-trailing-actions-container-shape-family - Corner family applied to all corners of the trailing action background.
 * @cssprop --m3e-swipe-reveal-trailing-actions-container-shape-family-start-start - Corner family of the block-start, inline-start corner.
 * @cssprop --m3e-swipe-reveal-trailing-actions-container-shape-family-start-end - Corner family of the block-start, inline-end corner.
 * @cssprop --m3e-swipe-reveal-trailing-actions-container-shape-family-end-start - Corner family of the block-end, inline-start corner.
 * @cssprop --m3e-swipe-reveal-trailing-actions-container-shape-family-end-end - Corner family of the block-end, inline-end corner.
 * @cssprop --m3e-swipe-reveal-shape-growth - Set while dragging on the active item and any staggered siblings, indicates the amount by which content may increase its border radius.
 */
@customElement("m3e-swipe-reveal")
export class M3eSwipeRevealElement extends SupportsDirectionality(AttachInternals(Role(LitElement, "none"))) {
  /** The styles of the element. */
  static override styles: CSSResultGroup = css`
    :host {
      display: block;
      position: relative;
    }
    .content {
      position: relative;
      touch-action: pan-y;
      -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
      z-index: 1;
      transition: transform ${DesignToken.motion.spring.fastSpatial};
      transform: translateX(0px);
      will-change: transform;
    }
    .content.long-press-enabled {
      -webkit-touch-callout: none;
      -webkit-user-select: none;
      user-select: none;
    }
    :host(:state(--dragging)) .content {
      user-select: none;
      -webkit-user-select: none;
    }
    .leading,
    .trailing {
      display: flex;
      position: absolute;
      box-sizing: border-box;
      --_actions-padding: var(--m3e-swipe-reveal-actions-padding, ${DesignToken.measurement.space100});
      --_actions-gap: var(--m3e-swipe-reveal-actions-gap, ${DesignToken.measurement.space50});
      --_actions-container-color: var(--m3e-swipe-reveal-actions-container-color, transparent);
      --_actions-container-shape: var(--m3e-swipe-reveal-actions-container-shape, ${DesignToken.shape.corner.none});
      --_actions-container-shape-family-start-start: var(
        --m3e-swipe-reveal-actions-container-shape-family-start-start,
        var(--m3e-swipe-reveal-actions-container-shape-family, ${DesignToken.shape.family.startStart})
      );
      --_actions-container-shape-family-start-end: var(
        --m3e-swipe-reveal-actions-container-shape-family-start-end,
        var(--m3e-swipe-reveal-actions-container-shape-family, ${DesignToken.shape.family.startEnd})
      );
      --_actions-container-shape-family-end-start: var(
        --m3e-swipe-reveal-actions-container-shape-family-end-start,
        var(--m3e-swipe-reveal-actions-container-shape-family, ${DesignToken.shape.family.endStart})
      );
      --_actions-container-shape-family-end-end: var(
        --m3e-swipe-reveal-actions-container-shape-family-end-end,
        var(--m3e-swipe-reveal-actions-container-shape-family, ${DesignToken.shape.family.endEnd})
      );
      --_actions-underlap: var(--m3e-swipe-reveal-actions-underlap, 0px);
      inset-block: 0;
      background-color: var(--_container-color);
      border-radius: var(--_container-shape);
      corner-start-start-shape: var(--_container-shape-family-start-start);
      corner-start-end-shape: var(--_container-shape-family-start-end);
      corner-end-start-shape: var(--_container-shape-family-end-start);
      corner-end-end-shape: var(--_container-shape-family-end-end);
      inset-inline: 0 auto;
      visibility: var(--_swipe-reveal-actions-visibility, hidden);
      opacity: var(--_swipe-reveal-opacity, 0);
      transition:
        opacity var(--_swipe-reveal-motion, 0s),
        width var(--_swipe-reveal-motion, 0s);
    }
    .leading {
      --_padding: var(--m3e-swipe-reveal-leading-actions-padding, var(--_actions-padding));
      padding-inline: var(--_padding);
      gap: var(--m3e-swipe-reveal-leading-actions-gap, var(--_actions-gap));
      --_container-color: var(--m3e-swipe-reveal-leading-actions-container-color, var(--_actions-container-color));
      --_container-shape: var(--m3e-swipe-reveal-leading-actions-container-shape, var(--_actions-container-shape));
      --_container-shape-family-start-start: var(
        --m3e-swipe-reveal-leading-actions-container-shape-family-start-start,
        var(
          --m3e-swipe-reveal-leading-actions-container-shape-family,
          var(--_actions-container-shape-family-start-start)
        )
      );
      --_container-shape-family-start-end: var(
        --m3e-swipe-reveal-leading-actions-container-shape-family-start-end,
        var(--m3e-swipe-reveal-leading-actions-container-shape-family, var(--_actions-container-shape-family-start-end))
      );
      --_container-shape-family-end-start: var(
        --m3e-swipe-reveal-leading-actions-container-shape-family-end-start,
        var(--m3e-swipe-reveal-leading-actions-container-shape-family, var(--_actions-container-shape-family-end-start))
      );
      --_container-shape-family-end-end: var(
        --m3e-swipe-reveal-leading-actions-container-shape-family-end-end,
        var(--m3e-swipe-reveal-leading-actions-container-shape-family, var(--_actions-container-shape-family-end-end))
      );
      --_underlap: var(--m3e-swipe-reveal-leading-actions-underlap, var(--_actions-underlap));
      margin-inline-end: var(--_underlap);
    }
    .trailing {
      --_padding: var(--m3e-swipe-reveal-trailing-actions-padding, var(--_actions-padding));
      padding-inline: var(--_padding);
      gap: var(--m3e-swipe-reveal-trailing-actions-gap, var(--_actions-gap));
      --_container-color: var(--m3e-swipe-reveal-trailing-actions-container-color, var(--_actions-container-color));
      --_container-shape: var(--m3e-swipe-reveal-trailing-actions-container-shape, var(--_actions-container-shape));
      --_container-shape-family-start-start: var(
        --m3e-swipe-reveal-trailing-actions-container-shape-family-start-start,
        var(
          --m3e-swipe-reveal-trailing-actions-container-shape-family,
          var(--_actions-container-shape-family-start-start)
        )
      );
      --_container-shape-family-start-end: var(
        --m3e-swipe-reveal-trailing-actions-container-shape-family-start-end,
        var(
          --m3e-swipe-reveal-trailing-actions-container-shape-family,
          var(--_actions-container-shape-family-start-end)
        )
      );
      --_container-shape-family-end-start: var(
        --m3e-swipe-reveal-trailing-actions-container-shape-family-end-start,
        var(
          --m3e-swipe-reveal-trailing-actions-container-shape-family,
          var(--_actions-container-shape-family-end-start)
        )
      );
      --_container-shape-family-end-end: var(
        --m3e-swipe-reveal-trailing-actions-container-shape-family-end-end,
        var(--m3e-swipe-reveal-trailing-actions-container-shape-family, var(--_actions-container-shape-family-end-end))
      );
      --_underlap: var(--m3e-swipe-reveal-trailing-actions-underlap, var(--_actions-underlap));
      inset-inline: auto 0;
      justify-content: flex-end;
      margin-inline-start: var(--_underlap);
    }
    :host(:is(:state(--revealing), :--revealing, :state(--revealed), :--revealed, :state(--dismissing), :--dismissing))
      .leading,
    :host(:is(:state(--revealing), :--revealing, :state(--revealed), :--revealed, :state(--dismissing), :--dismissing))
      .trailing {
      --_swipe-reveal-actions-visibility: visible;
    }
    :host(:is(:state(--dismissed), :--dismissed)) .content {
      visibility: hidden;
    }
    :host(:is(:state(--revealed), :--revealed)) .content {
      cursor: pointer;
    }
    :host(:not(:is(:state(--has-leading), :--has-leading))) .leading,
    :host(:not(:is(:state(--has-trailing), :--has-trailing))) .trailing {
      display: none;
    }
  `;


  /** @private */ #group: M3eSwipeRevealGroupElement | null = null;
  /** @private */ #stagger?: number;
  /** @private */ #staggerCount?: number;
  /** @private */ #threshold?: number;
  /** @private */ #overshoot?: number;
  /** @private */ #triggers?: readonly SwipeRevealTrigger[];
  /** @private */ #dismissible?: SwipeRevealDismiss;
  /** @private */ #elastic?: SwipeRevealElastic;
  /** @private */ #dismissThreshold?: number;
  /** @private */ #armed = false;
  /** @private */ #released = false;
  /** @private */ #snapOffset = 0;
  /** @private */ #snapStart = 0;
  /** @private */ #snapFrame = 0;
  /** @private */ #shown = 0;
  /** @private */ #reached = false;
  /** @private */ #outermost = new Map<SwipeRevealSide, { el: HTMLElement; width: number }>();

  /** @private */ #squished = new Set<HTMLElement>();
  /** @private */ #actionWidths = new Map<SwipeRevealSide, number>();
  /** @private */ #underlaps = new Map<SwipeRevealSide, number>();
  /** @private */ #fallbackWidths = new Map<SwipeRevealSide, number>();
  /** @private */ #measuredActions: Map<SwipeRevealSide, ActionMeasure> | null = null;
  /** @private */ #contentWidth: number | undefined;
  /** @private */ #staggered: StaggerItem[] = [];
  /** @private */ #finishStagger?: () => void;
  /** @private */ #dragging = false;
  /** @private */ #x = 0;
  /** @private */ #base = 0;
  /** @private */ #side: SwipeRevealSide | null = null;
  /** @private */ #restSide: SwipeRevealSide | null = null;
  /** @private */ #suppressedClick?: { pointerId: number; released: boolean; abort: AbortController };
  /** @private */ #touch?: { id: number; dragging: boolean };
  /** @private */ #cancelSettle?: () => void;
  /** @private */ @state() private _state: SwipeRevealState = "covered";
  /** @private */ @state() private _hasLeading: boolean = false;
  /** @private */ @state() private _hasTrailing: boolean = false;

  /** @private */ @query(".content") private _content?: HTMLElement;
  /** @private */ @query(".placeholder") private _placeholder?: HTMLElement;

  /**
   * How far (0 to 1) a nearest sibling follows a dragged item. Each further sibling
   * follows by half as much as the previous. A value of `0` disables staggering.
   * @default 0
   */
  @property({ type: Number }) get stagger(): number {
    return this.#stagger ?? this.#group?.stagger ?? SwipeRevealDefaults.stagger;
  }
  set stagger(value: number) {
    this.#stagger = value;
  }

  /**
   * The maximum number of siblings, on each side, to stagger.
   * @default 3
   */
  @property({ type: Number, attribute: "stagger-count" })
  get staggerCount(): number {
    return this.#staggerCount ?? this.#group?.staggerCount ?? SwipeRevealDefaults.staggerCount;
  }
  set staggerCount(value: number) {
    this.#staggerCount = value;
  }

  /**
   * The fraction (0 to 1) of an actions' width content must be dragged to reveal.
   * Closing a revealed item uses the same fraction in reverse.
   * @default 0.5
   */
  @property({ type: Number }) get threshold(): number {
    return this.#threshold ?? this.#group?.threshold ?? SwipeRevealDefaults.threshold;
  }
  set threshold(value: number) {
    this.#threshold = value;
  }

  /**
   * The maximum distance (px) content can be dragged past fully revealing its actions.
   * Buttons grow with the overshoot. Set to `0` to disable.
   * @default 8
   */
  @property({ type: Number }) get overshoot(): number {
    return this.#overshoot ?? this.#group?.overshoot ?? SwipeRevealDefaults.overshoot;
  }
  set overshoot(value: number) {
    this.#overshoot = value;
  }

  /**
   * The gestures used to reveal actions.
   * @default ["swipe"]
   */
  @property({ converter: spaceSeparatedStringConverter })
  get triggers(): readonly SwipeRevealTrigger[] {
    return this.#triggers ?? this.#group?.triggers ?? [...SwipeRevealDefaults.triggers];
  }
  set triggers(value: readonly SwipeRevealTrigger[]) {
    this.#triggers = value;
  }

  /**
   * The sides whose swipe can continue past the actions to dismiss the item. The outermost
   * action on a side grows to fill the space as the item is dragged toward dismissal.
   * @default "none"
   */
  @property() get dismissible(): SwipeRevealDismiss {
    return this.#dismissible ?? this.#group?.dismissible ?? SwipeRevealDefaults.dismissible;
  }
  set dismissible(value: SwipeRevealDismiss) {
    this.#dismissible = value;
  }

  /**
   * The sides whose actions squish and grow as the content is dragged. When a side is not
   * elastic, its actions keep their size and its container does not grow with overshoot.
   * @default "both"
   */
  @property() get elastic(): SwipeRevealElastic {
    return this.#elastic ?? this.#group?.elastic ?? SwipeRevealDefaults.elastic;
  }
  set elastic(value: SwipeRevealElastic) {
    this.#elastic = value;
  }

  /**
   * The baseline fraction (0 to 1) of the item's width for dismissal. The snap zone starts after full reveal.
   * @default 0.5
   */
  @property({ type: Number, attribute: "dismiss-threshold" })
  get dismissThreshold(): number {
    return this.#dismissThreshold ?? this.#group?.dismissThreshold ?? SwipeRevealDefaults.dismissThreshold;
  }
  set dismissThreshold(value: number) {
    this.#dismissThreshold = value;
  }

  /** The side currently revealed or `null` when covered. */
  get side(): SwipeRevealSide | null {
    return this.#side;
  }

  /** The current reveal state. */
  get state(): SwipeRevealState {
    return this._state;
  }

  /**
   * Reveals actions without dragging.
   * @param {SwipeRevealSide | undefined} side The side to reveal; defaults to `"leading"`, or `"trailing"` when there are no leading actions.
   */
  reveal(side?: SwipeRevealSide): void {
    const content = this._content;
    if (!content || this.#dragging || this.#isGone) return;

    side ??= this._hasLeading ? "leading" : "trailing";
    if (!(side === "leading" ? this._hasLeading : this._hasTrailing) || this.#side === side) return;

    this.#cancelSettle?.();

    this.#closeSiblings();
    this.#lockActions();
    this.#setProgress(0, false);
    void content.offsetWidth; // force reflow
    this.#settle(side);
  }

  /** Covers the content, hiding any revealed actions. */
  close(): void {
    if (this.#isGone) return;

    // Also covers an item that is still settling toward a revealed position.
    if (this.#side || this.#x !== 0) {
      this.#settle(null);
      this.#endStagger();
    }
  }

  /**
   * Dismisses the item by sliding it out and collapsing the space it occupied. A cancelable `dismiss`
   * event is fired first, and `dismissed` once the item is gone. Removing the element is up to the consumer.
   * @param {SwipeRevealSide | undefined} side The side to dismiss toward; defaults to the revealed side.
   */
  dismiss(side?: SwipeRevealSide): void {
    if (this.#isGone || this.#dragging) return;

    side ??= this.#side ?? (this.#canDismiss("leading") ? "leading" : "trailing");
    if (this.#canDismiss(side)) {
      this.#dismiss(side);
    }
  }

  /** Brings back an item that was dismissed, for example when the user chooses to undo. */
  restore(): void {
    if (!this.#isGone) return;

    this.#cancelSettle?.();
    this.#unlockActions();

    const content = this._content;
    const placeholder = this._placeholder;
    if (content && placeholder) {
      this.#resetContent(content, placeholder);
    }

    this.#x = 0;
    this.#side = this.#restSide = null;
    this.#setState("covered");
  }

  /** @private */
  get #isGone(): boolean {
    return this._state === "dismissing" || this._state === "dismissed";
  }

  /** @private */
  #isElastic(side: SwipeRevealSide): boolean {
    return this.elastic === "both" || this.elastic === side;
  }

  /** @private */
  #canDismiss(side: SwipeRevealSide): boolean {
    const dismissible = this.dismissible;
    return (
      (dismissible === "both" || dismissible === side) && (side === "leading" ? this._hasLeading : this._hasTrailing)
    );
  }

  /** @private */
  #dismissAt(side: SwipeRevealSide): number {
    // Dismissing must take a clearly deliberate drag, beyond the point where the actions are fully revealed.
    return Math.max(this.dismissThreshold * this.#getContentWidth(), this.#actionWidth(side) * 1.2);
  }

  /** @private */
  #setArmed(armed: boolean): void {
    if (this.#armed === armed) return;
    this.#armed = armed;
    setCustomState(this, "--armed", armed);
  }

  /** @private */
  #whenTransitioned(target: HTMLElement, property: string, timeout: number, done: () => void): void {
    let timer = 0;

    const cleanup = () => {
      target.removeEventListener("transitionend", onEnd);
      clearTimeout(timer);
      if (this.#cancelSettle === cleanup) this.#cancelSettle = undefined;
    };

    const onEnd = (e: TransitionEvent) => {
      if (e.target === target && e.propertyName === property) {
        cleanup();
        done();
      }
    };

    this.#cancelSettle?.();
    target.addEventListener("transitionend", onEnd);
    timer = window.setTimeout(() => {
      cleanup();
      done();
    }, timeout);
    this.#cancelSettle = cleanup;
  }

  /** @private */
  #dismiss(side: SwipeRevealSide): void {
    const content = this._content;
    const placeholder = this._placeholder;
    if (!content || !placeholder) return;

    const event = this.#createEvent("dismiss", side, {
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    const accepted = this.dispatchEvent(event);
    if (!this.isConnected) return;
    if (!accepted) {
      // The consumer declined, so spring back to where the item was resting.
      this.#setArmed(false);
      if (this.#x !== 0 || this.#side) this.#settle(this.#side);
      return;
    }

    this.#cancelSettle?.();
    this.#setArmed(false);
    this.#closeSiblings();
    this.#lockActions();
    this.#setState("dismissing");

    // Slide fully out of the viewport, or until a scrolling ancestor clips the content.
    const width = content.offsetWidth;
    const bounds = this.getBoundingClientRect();
    const sign = this.#dir * (side === "leading" ? 1 : -1);
    const to = sign > 0 ? window.innerWidth - bounds.left : -(bounds.left + width);

    this.#x = to;
    this.#side = side;
    this.#setProgress(sign * width, true);
    content.style.transition = "";
    content.style.transform = `translateX(${to}px)`;

    this.#whenTransitioned(content, "transform", 600, () => {
      // Collapse the space so siblings close the gap.
      placeholder.style.height = `${content.offsetHeight}px`;
      content.style.display = "none";
      for (const side of ["leading", "trailing"]) {
        this.shadowRoot?.querySelector<HTMLElement>(`.${side}`)?.style.setProperty("display", "none");
      }
      placeholder.style.transition = "height 250ms cubic-bezier(0.2, 0, 0, 1)";
      void placeholder.offsetHeight; // force reflow
      placeholder.style.height = "0px";

      this.#whenTransitioned(placeholder, "height", 400, () => {
        this.#setState("dismissed");
        this.dispatchEvent(
          this.#createEvent("dismissed", side, {
            bubbles: true,
            composed: true,
          }),
        );
      });
    });
  }

  /** @inheritdoc */
  override connectedCallback(): void {
    super.connectedCallback();
    setCustomState(this, "--covered", this._state === "covered");
    this.#group = this.closest("m3e-swipe-reveal-group");

    this.#directionalitySubscription?.();
    this.#directionalitySubscription = this[directionality].observe(() => this.#handleDirectionChange());
  }

  /** @inheritdoc */
  override disconnectedCallback(): void {
    super.disconnectedCallback();

    this.#clearSuppressedClick();
    this.#touch = undefined;
    this.#directionalitySubscription?.();
    this.#directionalitySubscription = undefined;

    this.#cancelSettle?.();
    this.#setArmed(false);
    this.#unlockActions();
    this.#finishStagger?.();
    this.#endStagger();
    this.#finishStagger?.();

    const content = this._content;
    const placeholder = this._placeholder;
    if (content && placeholder) {
      this.#resetContent(content, placeholder);
    }

    this.#side = this.#restSide = null;
    this.#x = 0;
    this.#setState("covered");

    this.#group = null;
  }

  /** @inheritdoc */
  protected override render(): unknown {
    return html`<div class="leading" role="none">
        <slot name="leading" @slotchange=${this.#handleSlotChange}></slot>
      </div>
      <div
        class="content ${this.triggers.includes("long-press") ? "long-press-enabled" : ""}"
        role="none"
        id="content"
        @click=${{ handleEvent: this.#handleContentClick, capture: true }}
        @touchstart=${this.#handleTouchStart}
        @touchmove=${{ handleEvent: this.#handleTouchMove, passive: false }}
        @touchend=${this.#handleTouchEnd}
        @touchcancel=${this.#handleTouchEnd}
      >
        <slot></slot>
      </div>
      <div class="placeholder" aria-hidden="true"></div>
      <div class="trailing" role="none">
        <slot name="trailing" @slotchange=${this.#handleSlotChange}></slot>
      </div>
      ${this.#renderTriggers()}`;
  }

  /** @private */ #directionalitySubscription?: () => void;

  /** @private */
  get #dir(): 1 | -1 {
    return this[directionality].direction === "rtl" ? -1 : 1;
  }

  /** @private */
  get #leadingDirection(): SwipeGestureDirection {
    return this.#dir === 1 ? "right" : "left";
  }

  /** @private */
  #handleDirectionChange(): void {
    // Close without animation, as the physical offset no longer matches the new direction.
    this.close();
    this.requestUpdate();
  }

  /** @private */
  #renderTriggers(): unknown {
    const disabled = !this._hasLeading && !this._hasTrailing;
    const swipeDirections: SwipeGestureDirection[] = [];

    // While revealed, the opposite swipe direction is needed to close.
    const revealed = this._state !== "covered";
    const leading = this.#leadingDirection;
    const trailing = leading === "right" ? "left" : "right";
    if (this._hasLeading || (revealed && this._hasTrailing)) {
      swipeDirections.push(leading);
    }

    if (this._hasTrailing || (revealed && this._hasLeading)) {
      swipeDirections.push(trailing);
    }

    return html` <m3e-swipe-gesture
        for="content"
        .directions=${swipeDirections}
        ?disabled="${!this.triggers.includes("swipe") || swipeDirections.length == 0}"
        @gesture=${this.#handleSwipeGesture}
      ></m3e-swipe-gesture>
      <m3e-tap-gesture
        for="content"
        ?disabled=${!this.triggers.includes("tap") || disabled}
        @gesture=${this.#handleTriggerGesture}
      ></m3e-tap-gesture>
      <m3e-repeat-gesture
        for="content"
        ?disabled=${!this.triggers.includes("double-tap") || disabled}
        @gesture=${this.#handleTriggerGesture}
      >
        <m3e-tap-gesture></m3e-tap-gesture>
      </m3e-repeat-gesture>
      <m3e-long-press-gesture
        for="content"
        ?disabled=${!this.triggers.includes("long-press") || disabled}
        @gesture=${this.#handleTriggerGesture}
      ></m3e-long-press-gesture>`;
  }

  /** @private */
  #handleTouchStart(e: TouchEvent): void {
    if (!this.#touch && e.touches.length === 1) {
      this.#touch = { id: e.changedTouches[0].identifier, dragging: false };
    }
  }

  /** @private */
  readonly #handleTouchMove = (e: TouchEvent): void => {
    const touch = this.#touch;
    if (!touch || e.touches.length !== 1 || ![...e.changedTouches].some((x) => x.identifier === touch.id)) {
      return;
    }

    // Keep ownership through the touch sequence, even if the pointer gesture is subsequently cancelled.
    touch.dragging ||= this.#dragging;

    if (touch.dragging && e.cancelable) {
      e.preventDefault();
    }
  };

  /** @private */
  #handleTouchEnd(e: TouchEvent): void {
    const touch = this.#touch;
    if (touch && [...e.changedTouches].some((x) => x.identifier === touch.id)) {
      this.#touch = undefined;
    }
  }

  /** @private */
  #handleTriggerGesture(e: CustomEvent<GestureDetail>): void {
    if (e.detail.phase !== "end") return;

    switch (this.state) {
      case "revealed":
        this.close();
        break;

      case "covered":
        this.reveal();

        if (e.detail.gestureName === "long-press") {
          const inputId = e.detail.inputId;
          this.#suppressReleaseClick(typeof inputId === "number" ? inputId : inputId[0]);
        }
        break;
    }
  }

  /** @private */
  #suppressReleaseClick(pointerId: number): void {
    this.#clearSuppressedClick();
    // Touch compatibility clicks can arrive after pointerup, so keep suppression until the click or the next press.
    const suppression: { pointerId: number; released: boolean; abort: AbortController } = {
      pointerId,
      released: false,
      abort: new AbortController(),
    };
    this.#suppressedClick = suppression;
    const options = { capture: true, signal: suppression.abort.signal };
    window.addEventListener(
      "pointerup",
      (event) => {
        if (event.pointerId === pointerId) suppression.released = true;
      },
      options,
    );
    window.addEventListener(
      "pointercancel",
      (event) => {
        if (event.pointerId === pointerId) this.#clearSuppressedClick();
      },
      options,
    );
    window.addEventListener(
      "pointerdown",
      () => {
        if (suppression.released) this.#clearSuppressedClick();
      },
      options,
    );
  }

  /** @private */
  #clearSuppressedClick(): void {
    this.#suppressedClick?.abort.abort();
    this.#suppressedClick = undefined;
  }

  /** @private */
  #handleSlotChange(e: Event): void {
    const slot = e.target as HTMLSlotElement;
    const hasSlot = hasAssignedNodes(slot);
    setCustomState(this, `--has-${slot.name}`, hasSlot);

    switch (slot.name) {
      case "leading":
        this._hasLeading = hasSlot;
        break;

      case "trailing":
        this._hasTrailing = hasSlot;
        break;
    }
  }

  /** @private */
  #handleSwipeGesture(e: CustomEvent<SwipeGestureDetail>): void {
    const content = this._content;
    if (!content || this.#isGone) return;

    if (e.detail.phase === "start") {
      // Drop cached measurements so each drag starts from current layout, before any drag writes.
      this.#underlaps.clear();
      this.#fallbackWidths.clear();
      this.#contentWidth = undefined;
    }

    const leadingWidth = this.#actionWidth("leading");
    const trailingWidth = this.#actionWidth("trailing");

    switch (e.detail.phase) {
      case "start":
      case "update": {
        if (!this.#dragging) {
          if (e.detail.axis !== "x") break;

          // Resume from wherever the content visually is, including mid-transition.
          const base = new DOMMatrixReadOnly(getComputedStyle(content).transform).m41;
          if (
            !(e.detail.direction === this.#leadingDirection
              ? this._hasLeading || base !== 0
              : this._hasTrailing || base !== 0)
          ) {
            break;
          }

          // Only interrupt settling after the gesture can actually drag the content.
          this.#measuredActions = this.#measureActions();
          this.#cancelSettle?.();
          this.#released = false;
          this.#base = this.#x = base;
        }
        // The first movement can be the only touchmove in a quick swipe.
        const wasArmed = this.#armed;
        // Computed in logical space (positive reveals leading), then mapped back to physical.
        const raw = (this.#base + e.detail.translationX) * this.#dir;
        const x =
          this.#dir *
          (raw >= 0
            ? this._hasLeading
              ? this.#drag(raw, "leading", leadingWidth)
              : 0
            : this._hasTrailing
              ? -this.#drag(-raw, "trailing", trailingWidth)
              : 0);
        this.#x = x;

        const logicalX = x * this.#dir;
        if (logicalX === 0 || !this.#canDismiss(logicalX > 0 ? "leading" : "trailing")) this.#setArmed(false);

        const begin = !this.#dragging;
        let displaced = 0;

        if (begin) {
          this.#setDragging(true);
          this.#snapOffset = 0;
          displaced = this.#closeSiblings();
        }

        if (begin && displaced !== 0) {
          // Start visually where the stagger left this element, then ease onto the pointer.
          content.style.transition = "none";
          content.style.translate = `${displaced}px`;
          void content.offsetWidth; // force reflow
        }

        // The content's transform is not eased by CSS, so it stays in lockstep with the actions, whose growth tracks it.
        content.style.transition = `translate ${DesignToken.motion.spring.fastSpatial}`;
        content.style.translate = "0px";

        if (begin) {
          this.#setState("revealing", x * this.#dir > 0 ? "leading" : "trailing");
          this.#lockActions();
          this.#beginStagger();
        } else if (wasArmed !== this.#armed) {
          // Ease the snap by animating the jump away, so content and actions animate together.
          this.#snapOffset = this.#shown - x;
          this.#snapStart = performance.now();
          this.#animateSnap();
        }

        this.#renderDrag();
        break;
      }

      default: {
        if (!this.#dragging) break;

        this.#stopSnap();
        this.#setDragging(false);

        // A swipe that is too slow to be recognized is cancelled, so position decides in that case.
        const x = this.#x * this.#dir;
        const side: SwipeRevealSide | null = x > 0 ? "leading" : x < 0 ? "trailing" : null;
        let target: SwipeRevealSide | null = null;
        let dismiss = false;

        if (side) {
          const leading = this.#leadingDirection;
          const sideDirection = side === "leading" ? leading : leading === "right" ? "left" : "right";

          if (e.detail.phase === "end") {
            target = e.detail.direction === sideDirection ? side : null;
            // A fling dismisses only from a revealed or armed item, so a quick swipe from rest still just reveals.
            dismiss =
              !!target &&
              this.#canDismiss(side) &&
              (this.#armed || this.#side === side || Math.abs(x) > this.#actionWidth(side) + 1);
          } else {
            const progress = Math.abs(x) / ((side === "leading" ? leadingWidth : trailingWidth) || Infinity);
            const threshold = this.#side === side ? 1 - this.threshold : this.threshold;
            target = progress >= threshold ? side : null;
            dismiss = this.#canDismiss(side) && this.#armed;
          }
        }

        if (dismiss && side) {
          this.#endStagger();
          this.#dismiss(side);
        } else {
          this.#setArmed(false);
          this.#settle(target);
          this.#endStagger();
        }
        break;
      }
    }
  }

  /** @private */
  #resolveReveals() {
    const reveals = this.#group?.reveals ?? [...(this.parentElement?.querySelectorAll("m3e-swipe-reveal") ?? [])];
    // Dismissed items are only awaiting removal, so they take no part in staggering or closing.
    return reveals.filter((x) => !x.#isGone);
  }

  /** @private */
  #drag(distance: number, side: SwipeRevealSide, actionWidth: number): number {
    if (!this.#canDismiss(side)) {
      return this.#rubberBand(distance, actionWidth);
    }

    // The snap zone (zone, at) lies beyond full reveal and before the threshold.
    // Once the pointer has reached the threshold, the snap holds until it crosses back below it, and the content
    // then snaps back to the zone's edge. If the pointer never reached the threshold, the snap holds until the
    // pointer retreats below the zone's entry. It cannot re-snap until the pointer leaves the zone below.
    const at = this.#dismissAt(side);
    const zone = Math.max(actionWidth, at - SNAP_ZONE * this.#getContentWidth());

    if (distance < zone) this.#released = false;

    if (this.#armed) {
      this.#reached ||= distance >= at;
      if (distance < (this.#reached ? at : zone)) {
        this.#setArmed(false);
        this.#released = true;
      }
    } else if (distance >= at || (!this.#released && distance > zone)) {
      this.#setArmed(true);
      this.#released = false;
      this.#reached = distance >= at;
    }

    let visual = distance;
    if (this.#armed) visual = Math.max(at, distance);
    else if (this.#released) visual = Math.min(distance, zone);

    return Math.min(visual, this.#getContentWidth() || visual);
  }

  /** @private */
  #closeSiblings(): number {
    // Cover revealed or revealing siblings in the same container (only one item is open at a time) and
    // return how far this element was displaced by their stagger.

    let displaced = 0;

    const siblings = this.#resolveReveals().filter((x) => x !== this);

    siblings.forEach((x) => x.#finishStagger?.());

    for (const sibling of siblings) {
      if (sibling._state === "covered" || sibling.#dragging) continue;

      const index = sibling.#staggered.findIndex((item) => item.el === this);
      if (index >= 0) {
        const [item] = sibling.#staggered.splice(index, 1);
        displaced =
          new DOMMatrixReadOnly(getComputedStyle(this).transform).m41 -
          (item.baseTransform === "none" ? 0 : new DOMMatrixReadOnly(item.baseTransform).m41);
        this.#restoreStagger(item);
      }

      sibling.close();
    }

    return displaced;
  }

  /** @private */
  #settle(target: SwipeRevealSide | null): void {
    const content = this._content;
    const placeholder = this._placeholder;
    if (!content || !placeholder) return;

    this.#cancelSettle?.();

    const width = this.#actionWidth(target ?? "leading");
    const to = this.#dir * (target === "leading" ? width : target === "trailing" ? -width : 0);

    this.#x = to;
    this.#side = target;
    this.#setProgress(to, true);
    this.#setState("revealing");

    let timer = 0;

    const cleanup = () => {
      content.removeEventListener("transitionend", onEnd);
      clearTimeout(timer);
      this.#cancelSettle = undefined;
    };

    const finish = () => {
      cleanup();
      content.style.removeProperty("transition");
      this.#unlockActions();

      if (!target) {
        this.#resetContent(content, placeholder);
      }

      const state = target ? "revealed" : "covered";
      const previous = this.#restSide;
      this.#setState(state);

      if (previous !== target) {
        this.#restSide = target;
        const side = target ?? previous;
        if (side) this.dispatchEvent(this.#createEvent(state, side));
      }
    };

    const onEnd = (e: TransitionEvent) => {
      if (e.target === content && e.propertyName === "transform") {
        finish();
      }
    };

    content.addEventListener("transitionend", onEnd);
    timer = window.setTimeout(finish, 600);
    this.#cancelSettle = cleanup;
    content.style.transition = "";
    content.style.transform = `translateX(${to}px)`;
  }

  /** @private */
  #createEvent(type: string, side: SwipeRevealSide, init: EventInit = {}): CustomEvent<SwipeRevealEventDetail> {
    return new CustomEvent<SwipeRevealEventDetail>(type, {
      ...init,
      detail: { side },
    });
  }

  /** @private */
  /** @private */
  #setDragging(dragging: boolean): void {
    if (this.#dragging === dragging) return;
    this.#dragging = dragging;
    setCustomState(this, "--dragging", dragging);

    // Selection may have begun before the swipe was recognized.
    if (dragging) getSelection()?.removeAllRanges();
  }

  /** @private */
  #setState(state: SwipeRevealState, side: SwipeRevealSide | null = this.#side): void {
    if (this._state === state) return;

    const previous = this._state;
    this._state = state;

    setCustomState(this, "--covered", state === "covered");
    setCustomState(this, "--revealing", state === "revealing");
    setCustomState(this, "--revealed", state === "revealed");
    setCustomState(this, "--dismissing", state === "dismissing");
    setCustomState(this, "--dismissed", state === "dismissed");

    if (state === "revealing" && previous === "covered" && side) {
      this.dispatchEvent(this.#createEvent("revealing", side));
    }
  }

  /** @private */
  readonly #handleContentClick = (e: Event): void => {
    const suppression = this.#suppressedClick;
    if (
      suppression &&
      e instanceof MouseEvent &&
      e.detail > 0 &&
      (!(e instanceof PointerEvent) || e.pointerId === suppression.pointerId)
    ) {
      this.#clearSuppressedClick();
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }

    if (this._state !== "revealed") return;

    e.preventDefault();
    e.stopImmediatePropagation();

    this.close();
  };

  /** @private */
  #resetContent(content: HTMLElement, placeholder: HTMLElement): void {
    for (const p of ["transition", "transform", "translate", "display"]) {
      content.style.removeProperty(p);
    }
    for (const side of ["leading", "trailing"]) {
      this.shadowRoot?.querySelector<HTMLElement>(`.${side}`)?.style.removeProperty("display");
    }
    placeholder.style.height = "";
    placeholder.style.removeProperty("transition");
  }

  /** @private */
  #beginStagger(): void {
    this.#finishStagger?.();

    const list: StaggerItem[] = (this.#staggered = []);
    if (this.stagger <= 0) return;

    const reveals = this.#resolveReveals();
    const index = reveals.indexOf(this);
    if (index < 0) return;

    for (const step of [-1, 1]) {
      for (let i = 1; i <= this.staggerCount; i++) {
        const sibling = reveals[index + step * i];
        if (!sibling) break;
        list.push({
          el: sibling,
          distance: i,
          transform: sibling.style.getPropertyValue("transform"),
          transformPriority: sibling.style.getPropertyPriority("transform"),
          baseTransform: getComputedStyle(sibling).transform,
          transition: sibling.style.getPropertyValue("transition"),
          transitionPriority: sibling.style.getPropertyPriority("transition"),
        });
      }
    }
  }

  /** @private */
  #restoreStagger(item: StaggerItem): void {
    const { el, transform, transformPriority, transition, transitionPriority } = item;
    el.style.removeProperty(SHAPE_GROWTH);
    if (transform) el.style.setProperty("transform", transform, transformPriority);
    else el.style.removeProperty("transform");
    if (transition) el.style.setProperty("transition", transition, transitionPriority);
    else el.style.removeProperty("transition");
  }

  /** @private */
  #actionWidth(name: SwipeRevealSide): number {
    // The actions' natural width, which stays stable while buttons grow or shrink during a drag.
    const container = this.shadowRoot?.querySelector<HTMLElement>(`.${name}`);
    let width = this.#actionWidths.get(name);
    if (width === undefined) {
      // Sides without locked actions are cached too, so drag updates never measure layout.
      width = this.#fallbackWidths.get(name);
      if (width === undefined) this.#fallbackWidths.set(name, (width = container?.offsetWidth ?? 0));
    }
    return Math.max(0, width - this.#underlap(name));
  }

  /** @private */
  #underlap(name: SwipeRevealSide): number {
    // The underlap is an inner-edge margin, so it resolves to pixels and marks how much of the container lies
    // beneath the content, which is not part of the reveal distance.
    const container = this.shadowRoot?.querySelector<HTMLElement>(`.${name}`);
    if (!container) return 0;
    const cached = this.#underlaps.get(name);
    if (cached !== undefined) return cached;
    const value =
      parseFloat(getComputedStyle(container)[name === "leading" ? "marginInlineEnd" : "marginInlineStart"]) || 0;
    this.#underlaps.set(name, value);
    return value;
  }

  /** @private */
  #getContentWidth(): number {
    return (this.#contentWidth ??= this._content?.offsetWidth ?? 0);
  }

  /** @private */
  #rubberBand(distance: number, width: number): number {
    // Resist dragging past the actions' width, easing toward a maximum overshoot.
    if (distance <= width || !(this.overshoot > 0)) {
      return Math.min(distance, width);
    }

    // Content moves at only a fraction of the pointer's speed past full reveal, tapering to overshoot.
    const friction = 0.4;
    return width + this.overshoot * (1 - Math.exp((-(distance - width) * friction) / this.overshoot));
  }

  /** @private */
  #measureActions() {
    // Reads only, so it can run before any of the drag's style writes.
    const result = new Map<SwipeRevealSide, ActionMeasure>();

    for (const name of ["leading", "trailing"] as const) {
      const container = this.shadowRoot?.querySelector<HTMLElement>(`.${name}`);
      if (!container || container.style.width) continue;

      const assigned = container.querySelector("slot")?.assignedElements({ flatten: true }) ?? [];
      const widths = new Map<HTMLElement, number>();

      if (this.#isElastic(name)) {
        const buttons = assigned.flatMap((x) => [x, ...x.querySelectorAll("m3e-button, m3e-icon-button")]);
        for (const button of buttons) {
          if (!(button instanceof HTMLElement) || !/^m3e-(icon-)?button$/.test(button.localName)) continue;
          if (this.#squished.has(button) || button.style.getPropertyValue("--_button-width")) continue;
          widths.set(button, button.getBoundingClientRect().width);
        }
      }

      result.set(name, { width: container.getBoundingClientRect().width, assigned, widths });
    }

    return result;
  }

  /** @private */
  #lockActions(): void {
    // Freeze the actions' size, then squish slotted buttons using their `--squished` state.
    // The container width is frozen so squishing doesn't shrink the distance the content can be dragged.

    const measured = this.#measuredActions ?? this.#measureActions();
    this.#measuredActions = null;

    for (const [name, { width, assigned, widths }] of measured) {
      const container = this.shadowRoot?.querySelector<HTMLElement>(`.${name}`);
      if (!container || container.style.width) continue;

      if (width > 0) {
        container.style.width = `${width}px`;
        this.#actionWidths.set(name, width);
      }

      if (!this.#isElastic(name)) continue;

      for (const [button, natural] of widths) {
        if (this.#squished.has(button) || button.style.getPropertyValue("--_button-width")) continue;

        // Measured before the state is applied, so this is the button's natural width.
        button.style.setProperty("--_button-width", `${natural}px`);

        addCustomState(button as HTMLElement & AttachInternalsMixin, "--squished");
        this.#squished.add(button);
      }

      // The outermost action (nearest the edge) fills the space as the item is dragged toward dismissal.
      const edge = assigned[name === "leading" ? 0 : assigned.length - 1];
      const edgeWidth = edge instanceof HTMLElement ? parseFloat(edge.style.getPropertyValue("--_button-width")) : 0;

      if (edge instanceof HTMLElement && this.#squished.has(edge) && edgeWidth > 0) {
        this.#outermost.set(name, { el: edge, width: edgeWidth });
      }
    }
  }

  /** @private */
  #unlockActions(): void {
    for (const { el } of this.#outermost.values()) {
      el.style.removeProperty("--_squish-progress");
    }

    this.#outermost.clear();

    for (const button of this.#squished) {
      button.style.setProperty("--_swipe-reveal-sizing-transition", "none");
      button.style.removeProperty("--_button-width");
      deleteCustomState(button as HTMLElement & AttachInternalsMixin, "--squished");
    }

    this.#actionWidths.clear();
    this.#underlaps.clear();
    this.#fallbackWidths.clear();
    this.#contentWidth = undefined;

    for (const name of ["leading", "trailing"]) {
      this.shadowRoot?.querySelector<HTMLElement>(`.${name}`)?.style.removeProperty("width");
    }

    if (this.#squished.size > 0) {
      // Restore natural padding before a subsequent gesture can measure the actions.
      void this.offsetWidth;
      for (const button of this.#squished) {
        button.style.removeProperty("--_swipe-reveal-sizing-transition");
      }
      this.#squished.clear();
    }
  }

  /** @private */
  #setProgress(x: number, animate: boolean): void {
    // Drive the actions' fade, clip and scale from how far the content has uncovered them.
    const motion = animate ? `${DesignToken.motion.spring.fastSpatial}` : "0s";
    // Shape growth only applies while dragging.
    if (animate || !this.#dragging) this.style.removeProperty(SHAPE_GROWTH);
    else this.style.setProperty(SHAPE_GROWTH, this.#shapeGrowth(this.#progressOf(x)));

    for (const [name, sign] of [
      ["leading", 1],
      ["trailing", -1],
    ] as const) {
      const el = this.shadowRoot?.querySelector<HTMLElement>(`.${name}`);
      if (!el) continue;

      const natural = this.#actionWidth(name);
      const ratio = (sign * this.#dir * x) / (natural || Infinity);
      const progress = Math.max(0, Math.min(1, ratio));
      el.inert = ratio <= 0;

      // Past 1, buttons grow with the overshoot, and the container grows to hold them.
      const squish = this.#isElastic(name) ? Math.max(0, ratio) : progress;
      // On a dismissible side only the outermost action grows past full reveal, to fill the freed space.
      const outer = this.#canDismiss(name) ? this.#outermost.get(name) : undefined;
      el.style.setProperty("--_swipe-reveal-progress", String(progress));
      el.style.setProperty("--_swipe-reveal-opacity", this.#isElastic(name) ? String(progress) : "1");
      el.style.setProperty("--_squish-progress", String(outer ? Math.min(squish, 1) : squish));
      if (outer) {
        if (ratio > 1) {
          outer.el.style.setProperty("--_squish-progress", String(1 + (natural * (ratio - 1)) / outer.width));
        } else {
          outer.el.style.removeProperty("--_squish-progress");
        }
      }
      // Overshoot extends the container on elastic sides, adding to the underlap beneath the content.
      if (el.style.width) {
        el.style.width = `${natural * Math.max(1, squish) + this.#underlap(name)}px`;
      }
      el.style.setProperty("--_swipe-reveal-motion", motion);
    }
  }

  /** @private */
  #progressOf(x: number): number {
    // Growth reaches its maximum at half the item's width, or at the dismiss threshold when dismissible.
    const side: SwipeRevealSide = x * this.#dir > 0 ? "leading" : "trailing";
    const reach = this.#canDismiss(side) ? this.#dismissAt(side) : this.#getContentWidth() * 0.5;
    return Math.min(1, Math.abs(x) / (reach || Infinity));
  }

  /** @private */
  #shapeGrowth(progress: number): string {
    return `calc(${DesignToken.shape.corner.value.large} * ${progress})`;
  }

  /** @private */
  #renderDrag(): void {
    const content = this._content;
    if (!content) return;

    const t = Math.min(1, (performance.now() - this.#snapStart) / SNAP_DURATION);
    const x = this.#x + this.#snapOffset * Math.pow(1 - t, 3);
    this.#shown = x;

    content.style.transform = `translateX(${x}px)`;
    this.#setProgress(x, false);
    // Stagger is removed while armed for dismissal and restored when the drag leaves the threshold.
    this.#applyStagger(this.#armed ? 0 : x, this.#armed || this.#inSnapZone(x));
  }

  /** @private */
  #animateSnap(): void {
    cancelAnimationFrame(this.#snapFrame);

    const step = () => {
      this.#renderDrag();
      if (performance.now() - this.#snapStart < SNAP_DURATION) {
        this.#snapFrame = requestAnimationFrame(step);
      } else {
        this.#snapOffset = 0;
      }
    };

    this.#snapFrame = requestAnimationFrame(step);
  }

  /** @private */
  #stopSnap(): void {
    cancelAnimationFrame(this.#snapFrame);
    this.#snapOffset = 0;
  }

  /** @private */
  #inSnapZone(x: number): boolean {
    const side: SwipeRevealSide = x * this.#dir > 0 ? "leading" : "trailing";
    return (
      x !== 0 &&
      this.#canDismiss(side) &&
      Math.abs(x) > Math.max(this.#actionWidth(side), this.#dismissAt(side) - SNAP_ZONE * 1.5 * this.#getContentWidth())
    );
  }

  /** @private */
  #applyStagger(x: number, animate = false): void {
    for (const { el, distance, baseTransform } of this.#staggered) {
      const offset = this.#staggerOffset(x, distance);
      el.style.setProperty(SHAPE_GROWTH, this.#shapeGrowth(this.#staggerOffset(this.#progressOf(x), distance)));
      el.style.transition = animate ? `transform ${DesignToken.motion.spring.fastEffects}` : "none";
      el.style.transform = `translateX(${offset}px) ${baseTransform === "none" ? "" : baseTransform}`;
    }
  }

  /** @private */
  #staggerOffset(x: number, distance: number): number {
    return x * this.stagger * Math.pow(0.5, distance - 1);
  }

  /** @private */
  #endStagger(): void {
    // Spring staggered siblings back to rest and releases them (only lasts while dragging).
    const staggered = this.#staggered;
    if (staggered.length === 0) return;

    // Growth ends with the drag, so corners relax as siblings spring back.
    for (const { el } of staggered) el.style.removeProperty(SHAPE_GROWTH);

    let timer = 0;

    const finish = () => {
      clearTimeout(timer);
      this.#finishStagger = undefined;

      for (const item of staggered) {
        const { el } = item;
        el.removeEventListener("transitionend", onEnd);
        this.#restoreStagger(item);
      }

      if (this.#staggered === staggered) {
        this.#staggered = [];
      }
    };

    const onEnd = (e: TransitionEvent) => {
      if (e.target === e.currentTarget && e.propertyName === "transform") finish();
    };

    for (const { el, baseTransform } of staggered) {
      el.addEventListener("transitionend", onEnd);
      el.style.transition = `transform ${DesignToken.motion.spring.fastSpatial}`;
      el.style.transform = `translateX(0px) ${baseTransform === "none" ? "" : baseTransform}`;
    }

    timer = window.setTimeout(finish, 600);
    this.#finishStagger = finish;
  }
}

interface M3eSwipeRevealElementEventMap extends HTMLElementEventMap {
  revealing: CustomEvent<SwipeRevealEventDetail>;
  revealed: CustomEvent<SwipeRevealEventDetail>;
  covered: CustomEvent<SwipeRevealEventDetail>;
  dismiss: CustomEvent<SwipeRevealEventDetail>;
  dismissed: CustomEvent<SwipeRevealEventDetail>;
}

export interface M3eSwipeRevealElement {
  addEventListener<K extends keyof M3eSwipeRevealElementEventMap>(
    type: K,
    listener: (this: M3eSwipeRevealElement, ev: M3eSwipeRevealElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;

  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;

  removeEventListener<K extends keyof M3eSwipeRevealElementEventMap>(
    type: K,
    listener: (this: M3eSwipeRevealElement, ev: M3eSwipeRevealElementEventMap[K]) => void,
    options?: boolean | EventListenerOptions,
  ): void;

  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ): void;
}

declare global {
  interface HTMLElementTagNameMap {
    "m3e-swipe-reveal": M3eSwipeRevealElement;
  }
}
