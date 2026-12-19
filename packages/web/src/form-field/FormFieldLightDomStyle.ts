import { css } from "lit";

import { DesignToken } from "@m3e/web/core";

/**
 * Light DOM styles for `M3eFormFieldElement`.
 * @internal
 */
export const FormFieldLightDomStyle = css`
  m3e-form-field input::placeholder,
  m3e-form-field textarea::placeholder {
    user-select: none;
    color: currentColor;
    transition: opacity ${DesignToken.motion.duration.extraLong1};
  }
  m3e-form-field:is(:state(--float-label-auto), :--float-label-auto):not(:is(:state(--float-label), :--float-label)):is(
      :state(--with-label),
      :--with-label
    )
    input::placeholder,
  m3e-form-field:is(:state(--float-label-auto), :--float-label-auto):not(:is(:state(--float-label), :--float-label)):is(
      :state(--with-label),
      :--with-label
    )
    textarea::placeholder {
    opacity: 0;
    transition: opacity 0s;
  }
  m3e-form-field:is(:state(--outlined), :--outlined) textarea {
    margin-block: var(--_form-field-textarea-block-space);
  }
  @media (prefers-reduced-motion) {
    m3e-form-field input::placeholder,
    m3e-form-field textarea::placeholder {
      transition: none !important;
    }
  }
`;
