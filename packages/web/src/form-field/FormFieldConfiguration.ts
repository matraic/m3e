import { LitElement } from "lit";
import { property } from "lit/decorators.js";

import type { Constructor } from "@m3e/web/core";

import { FloatLabelType } from "./FloatLabelType";
import { FormFieldAppearance } from "./FormFieldAppearance";
import { FormFieldVariant } from "./FormFieldVariant";
import { HideSubscriptType } from "./HideSubscriptType";

/** Configuration shared by a form field and controls that compose one. */
export interface FormFieldConfigurationMixin {
  /** The visual treatment of the field. */
  appearance: FormFieldAppearance;

  /** The appearance variant of the field. */
  variant: FormFieldVariant;

  /** Whether the required marker is hidden. */
  hideRequiredMarker: boolean;

  /** Whether the label is visually hidden. */
  hideLabel: boolean;

  /** Whether subscript content is hidden. */
  hideSubscript: HideSubscriptType;

  /** Whether the label floats always or only when necessary. */
  floatLabel: FloatLabelType;

  /** Whether to apply error text as a custom validity error. */
  error: boolean;
}

/**
 * Mixin providing shared form-field configuration.
 * @template T The type of the base class.
 * @param {T} base The base class.
 * @returns {Constructor<FormFieldConfigurationMixin> & T} A constructor with form-field configuration.
 */
export function FormFieldConfiguration<T extends Constructor<LitElement>>(
  base: T,
): Constructor<FormFieldConfigurationMixin> & T {
  abstract class _FormFieldConfigurationMixin extends base implements FormFieldConfigurationMixin {
    /**
     * The visual treatment of the field.
     * @default "expressive"
     */
    @property({ reflect: true, useDefault: true }) appearance: FormFieldAppearance = "expressive";

    /**
     * The appearance variant of the field.
     * @default "outlined"
     */
    @property({ reflect: true, useDefault: true }) variant: FormFieldVariant = "outlined";

    /**
     * Whether the required marker is hidden.
     * @default false
     */
    @property({ attribute: "hide-required-marker", type: Boolean, reflect: true }) hideRequiredMarker = false;

    /**
     * Whether the label is visually hidden.
     * @default false
     */
    @property({ attribute: "hide-label", type: Boolean, reflect: true }) hideLabel = false;

    /**
     * Whether subscript content is hidden.
     * @default "auto"
     */
    @property({ attribute: "hide-subscript", reflect: true, useDefault: true }) hideSubscript: HideSubscriptType =
      "auto";

    /**
     * Whether the label floats always or only when necessary.
     * @default "auto"
     */
    @property({ attribute: "float-label", reflect: true, useDefault: true }) floatLabel: FloatLabelType = "auto";

    /**
     * Whether to apply error text as a custom validity error.
     * @default false
     */
    @property({ type: Boolean, useDefault: true }) error = false;
  }

  return _FormFieldConfigurationMixin;
}
