import { css } from "lit";

import { DesignToken } from "@m3e/web/core";

/** @internal */
export const FormFieldExpressiveStyle = css`
  :host(:is(:state(--expressive), :--expressive):not(:is(:state(--disabled), :--disabled))) {
    color: var(--m3e-form-field-color, ${DesignToken.color.onSurface});
  }
  :host(:is(:state(--expressive), :--expressive)) .base {
    --_form-field-expressive-shape: var(--m3e-form-field-container-shape, ${DesignToken.shape.corner.medium});
    --_form-field-label-color: ${DesignToken.color.onSurfaceVariant};
  }
  :host(:is(:state(--expressive), :--expressive)) ::slotted(input),
  :host(:is(:state(--expressive), :--expressive)) ::slotted(textarea) {
    caret-color: ${DesignToken.color.primary};
  }
  :host(:is(:state(--expressive), :--expressive):not(:is(:state(--disabled), :--disabled)))
    ::slotted(input)::placeholder,
  :host(:is(:state(--expressive), :--expressive):not(:is(:state(--disabled), :--disabled)))
    ::slotted(textarea)::placeholder {
    color: ${DesignToken.color.onSurfaceVariant};
  }
  :host(:is(:state(--expressive), :--expressive)) :is(.prefix, .suffix) {
    color: ${DesignToken.color.onSurfaceVariant};
  }
  :host(:is(:state(--expressive), :--expressive):is(:state(--outlined), :--outlined)) .base {
    --_form-field-expressive-shape: var(--m3e-outlined-form-field-container-shape, ${DesignToken.shape.corner.medium});
  }
  :host(:is(:state(--expressive), :--expressive):is(:state(--outlined), :--outlined)) .outline {
    display: block;
    box-sizing: border-box;
    border: 1px solid var(--m3e-form-field-outline-color, ${DesignToken.color.outlineVariant});
    border-radius: var(--_form-field-expressive-shape);
  }
  :host(:is(:state(--expressive), :--expressive):is(:state(--outlined), :--outlined)) .outline > * {
    display: none;
  }
  :host(:is(:state(--expressive), :--expressive):is(:state(--filled), :--filled)) .base::before {
    border: 0;
    border-radius: var(--_form-field-expressive-shape);
    background-color: var(--m3e-form-field-container-color, ${DesignToken.color.surfaceContainer});
  }
  :host(:is(:state(--expressive), :--expressive)) .base::after {
    content: "";
    box-sizing: border-box;
    position: absolute;
    pointer-events: none;
    inset: 0;
    border-radius: var(--_form-field-expressive-shape);
    background-color: transparent;
  }
  :host(:is(:state(--expressive), :--expressive):is(:state(--with-prefix), :--with-prefix)) .prefix {
    margin-inline: 16px;
  }
  :host(:is(:state(--expressive), :--expressive):is(:state(--with-suffix), :--with-suffix)) .suffix {
    margin-inline: 16px;
  }
  :host(
      :is(:state(--expressive), :--expressive):is(:state(--with-textarea), :--with-textarea):is(
          :state(--with-suffix),
          :--with-suffix
        )
    )
    .suffix {
    margin-inline-end: max(16px, calc(16px - ${DesignToken.density.calcHalf(-3)}));
  }
  :host(
      :is(:state(--expressive), :--expressive):is(:state(--with-suffix), :--with-suffix):is(
          :state(--with-select),
          :--with-select
        )
    )
    .suffix {
    margin-inline-start: unset;
  }
  :host(:is(:state(--expressive), :--expressive):not(:is(:state(--disabled), :--disabled))) .base:hover::after {
    background-color: color-mix(
      in srgb,
      var(--m3e-form-field-hover-container-color, ${DesignToken.color.onSurface})
        var(--m3e-form-field-hover-container-opacity, 8%),
      transparent
    );
  }
  :host(:is(:state(--expressive), :--expressive):not(:is(:state(--disabled), :--disabled)):focus-within) .base::after {
    background-color: color-mix(
      in srgb,
      var(--m3e-form-field-focus-state-layer-color, ${DesignToken.color.onSurface})
        var(--m3e-form-field-focus-state-layer-opacity, 10%),
      transparent
    );
    outline: 3px solid var(--m3e-form-field-focused-outline-color, ${DesignToken.color.primary});
    outline-offset: -3px;
  }
  :host(:is(:state(--expressive), :--expressive):is(:state(--outlined), :--outlined)) .content {
    min-height: var(--m3e-form-field-icon-size, 24px);
    padding-top: calc(1.5rem + ${DesignToken.density.calc(-3)});
    margin-bottom: var(--_form-field-textarea-content-margin-bottom, 0.5rem);
    --_form-field-textarea-block-space: 0px;
  }
  :host(:is(:state(--expressive), :--expressive):is(:state(--outlined), :--outlined)) ::slotted(m3e-input-chip-set) {
    margin-block: 0;
  }
  :host(
      :is(:state(--expressive), :--expressive):not(
        :is(:state(--float-label-auto), :--float-label-auto):not(:is(:state(--float-label), :--float-label))
      )
    )
    .label {
    font-size: var(--m3e-form-field-label-font-size, ${DesignToken.typescale.standard.label.small.fontSize});
    font-weight: var(--m3e-form-field-label-font-weight, ${DesignToken.typescale.standard.label.small.fontWeight});
    line-height: var(--m3e-form-field-label-line-height, ${DesignToken.typescale.standard.label.small.lineHeight});
    letter-spacing: var(--m3e-form-field-label-tracking, ${DesignToken.typescale.standard.label.small.tracking});
  }
  :host(:is(:state(--expressive), :--expressive):is(:state(--outlined), :--outlined)) .label {
    margin-top: 0;
    top: max(0px, calc(0.5rem + ${DesignToken.density.calc(-3)}));
  }
  :host(
      :is(:state(--expressive), :--expressive):is(:state(--outlined), :--outlined):is(
          :state(--float-label-auto),
          :--float-label-auto
        ):not(:is(:state(--float-label), :--float-label))
    )
    .label {
    top: 0;
    line-height: calc(3.5rem + ${DesignToken.density.calc(-3)});
  }
  :host(:is(:state(--expressive), :--expressive):not(:is(:state(--with-label), :--with-label))) .content {
    padding-block: calc(1rem + ${DesignToken.density.calcHalf(-3)});
    padding-block-end: var(
      --_form-field-textarea-content-padding-bottom,
      calc(1rem + ${DesignToken.density.calcHalf(-3)})
    );
    --_form-field-textarea-label-hidden-block-space: calc(1rem + ${DesignToken.density.calcHalf(-3)});
    margin-bottom: 0;
  }
  :host(:is(:state(--expressive), :--expressive):not(:is(:state(--with-label), :--with-label))) .base {
    --_select-arrow-margin-top: 0px;
  }
  :host(:is(:state(--expressive), :--expressive)) .subscript {
    font-size: var(--m3e-form-field-subscript-font-size, ${DesignToken.typescale.standard.label.small.fontSize});
    font-weight: var(--m3e-form-field-subscript-font-weight, ${DesignToken.typescale.standard.label.small.fontWeight});
    line-height: var(--m3e-form-field-subscript-line-height, ${DesignToken.typescale.standard.label.small.lineHeight});
    letter-spacing: var(--m3e-form-field-subscript-tracking, ${DesignToken.typescale.standard.label.small.tracking});
    min-height: var(--m3e-form-field-subscript-line-height, ${DesignToken.typescale.standard.label.small.lineHeight});
    margin-top: 0.125rem;
  }
  :host(
      :is(:state(--expressive), :--expressive):is(:state(--hide-subscript-auto), :--hide-subscript-auto):not(
          :is(:state(--invalid), :--invalid)
        )
    )
    .subscript {
    margin-top: 0.125rem;
  }
  :host(
      :is(:state(--expressive), :--expressive):not(:is(:state(--disabled), :--disabled)):not(
          :is(:state(--invalid), :--invalid)
        ):focus-within
    )
    .base,
  :host(
      :is(:state(--expressive), :--expressive):not(:is(:state(--disabled), :--disabled)):not(
          :is(:state(--invalid), :--invalid)
        ):is(:state(--pressed), :--pressed)
    )
    .base {
    --_form-field-label-color: var(--m3e-form-field-focused-color, ${DesignToken.color.onSurfaceVariant});
  }
  :host(
      :is(:state(--expressive), :--expressive):not(:is(:state(--disabled), :--disabled)):is(
          :state(--invalid),
          :--invalid
        )
    )
    .base {
    --_form-field-label-color: var(--m3e-form-field-invalid-color, ${DesignToken.color.error});
    --_select-arrow-color: var(--m3e-form-field-invalid-color, ${DesignToken.color.error});
  }
  :host(
      :is(:state(--expressive), :--expressive):not(:is(:state(--disabled), :--disabled)):is(
          :state(--invalid),
          :--invalid
        )
    )
    :is(.prefix, .suffix) {
    --_form-field-icon-color: var(--m3e-form-field-invalid-color, ${DesignToken.color.error});
    color: var(--_form-field-icon-color);
  }
  :host(
      :is(:state(--expressive), :--expressive):not(:is(:state(--disabled), :--disabled)):is(
          :state(--invalid),
          :--invalid
        )
    )
    ::slotted(input),
  :host(
      :is(:state(--expressive), :--expressive):not(:is(:state(--disabled), :--disabled)):is(
          :state(--invalid),
          :--invalid
        )
    )
    ::slotted(textarea) {
    caret-color: var(--m3e-form-field-invalid-color, ${DesignToken.color.error});
  }
  :host(
      :is(:state(--expressive), :--expressive):not(:is(:state(--disabled), :--disabled)):is(
          :state(--invalid),
          :--invalid
        )
    )
    .base:hover::after {
    background-color: color-mix(
      in srgb,
      var(
          --m3e-form-field-invalid-state-layer-color,
          var(--m3e-form-field-hover-container-color, ${DesignToken.color.onError})
        )
        var(--m3e-form-field-hover-container-opacity, 8%),
      transparent
    );
  }
  :host(
      :is(:state(--expressive), :--expressive):not(:is(:state(--disabled), :--disabled)):is(
          :state(--invalid),
          :--invalid
        ):focus-within
    )
    .base::after {
    background-color: color-mix(
      in srgb,
      var(
          --m3e-form-field-invalid-state-layer-color,
          var(--m3e-form-field-focus-state-layer-color, ${DesignToken.color.onError})
        )
        var(--m3e-form-field-focus-state-layer-opacity, 10%),
      transparent
    );
  }
  :host(
      :is(:state(--expressive), :--expressive):is(:state(--outlined), :--outlined):not(
          :is(:state(--disabled), :--disabled)
        ):is(:state(--invalid), :--invalid)
    )
    .outline {
    border-color: var(--m3e-form-field-invalid-color, ${DesignToken.color.error});
  }
  :host(
      :is(:state(--expressive), :--expressive):is(:state(--filled), :--filled):not(
          :is(:state(--disabled), :--disabled)
        ):is(:state(--invalid), :--invalid)
    )
    .base {
    --_form-field-label-color: var(--m3e-form-field-invalid-color, ${DesignToken.color.onErrorContainer});
    --_select-arrow-color: var(--m3e-form-field-invalid-color, ${DesignToken.color.onErrorContainer});
  }
  :host(
      :is(:state(--expressive), :--expressive):is(:state(--filled), :--filled):not(
          :is(:state(--disabled), :--disabled)
        ):is(:state(--invalid), :--invalid)
    )
    :is(.prefix, .suffix) {
    --_form-field-icon-color: var(--m3e-form-field-invalid-color, ${DesignToken.color.onErrorContainer});
  }
  :host(
      :is(:state(--expressive), :--expressive):is(:state(--filled), :--filled):not(
          :is(:state(--disabled), :--disabled)
        ):is(:state(--invalid), :--invalid)
    )
    .base::before {
    background-color: var(--m3e-form-field-invalid-container-color, ${DesignToken.color.errorContainer});
  }
  :host(:is(:state(--expressive), :--expressive):is(:state(--disabled), :--disabled):is(:state(--filled), :--filled))
    .base::before {
    background-color: color-mix(
      in srgb,
      var(--m3e-form-field-disabled-container-color, ${DesignToken.color.onSurface})
        var(--m3e-form-field-disabled-container-opacity, 10%),
      transparent
    );
  }
  :host(
      :is(:state(--expressive), :--expressive):is(:state(--disabled), :--disabled):is(:state(--outlined), :--outlined)
    )
    .outline {
    border-color: color-mix(in srgb, ${DesignToken.color.onSurface} 38%, transparent);
  }
  :host(:is(:state(--expressive), :--expressive):is(:state(--disabled), :--disabled)) .base {
    --_form-field-label-color: currentColor;
  }
  :host(:is(:state(--expressive), :--expressive):is(:state(--disabled), :--disabled)) :is(.prefix, .suffix) {
    color: inherit;
  }
  @media (forced-colors: active) {
    :host(:is(:state(--expressive), :--expressive):is(:state(--outlined), :--outlined)) .outline {
      border-color: CanvasText;
    }
    :host(
        :is(:state(--expressive), :--expressive):is(:state(--disabled), :--disabled):is(:state(--outlined), :--outlined)
      )
      .outline {
      border-color: GrayText;
    }
    :host(:is(:state(--expressive), :--expressive):not(:is(:state(--disabled), :--disabled)):focus-within)
      .base::after {
      outline-color: Highlight;
    }
  }
`;
