import { LitElement } from "lit";
import { property } from "lit/decorators.js";

import type { Constructor } from "@m3e/web/core";

import { FormFieldConfiguration, FormFieldConfigurationMixin } from "./FormFieldConfiguration";

/** Text properties for a control that composes a form field. */
export interface FormFieldPresentationMixin extends FormFieldConfigurationMixin {
  /** The label of the field. */
  label: string;

  /** Error text displayed when the control is invalid. */
  errorText: string;

  /** Hint text displayed when the control is valid. */
  hintText: string;

  /** Text rendered before the control. */
  prefixText: string;

  /** Text rendered after the control. */
  suffixText: string;
}

/**
 * Mixin providing text properties to a control that composes a form field.
 * @template T The type of the base class.
 * @param {T} base The base class.
 * @returns {Constructor<FormFieldPresentationMixin> & T} A constructor with form-field presentation properties.
 */
export function FormFieldPresentation<T extends Constructor<LitElement>>(
  base: T,
): Constructor<FormFieldPresentationMixin> & T {
  abstract class _FormFieldPresentationMixin
    extends FormFieldConfiguration(base)
    implements FormFieldPresentationMixin
  {
    /**
     * The label of the field.
     * @default ""
     */
    @property({ useDefault: true }) label = "";

    /**
     * Error text displayed when the control is invalid.
     * @default ""
     */
    @property({ attribute: "error-text", useDefault: true }) errorText = "";

    /**
     * Hint text displayed when the control is valid.
     * @default ""
     */
    @property({ attribute: "hint-text", useDefault: true }) hintText = "";

    /**
     * Text rendered before the control.
     * @default ""
     */
    @property({ attribute: "prefix-text", useDefault: true }) prefixText = "";

    /**
     * Text rendered after the control.
     * @default ""
     */
    @property({ attribute: "suffix-text", useDefault: true }) suffixText = "";
  }

  return _FormFieldPresentationMixin;
}
