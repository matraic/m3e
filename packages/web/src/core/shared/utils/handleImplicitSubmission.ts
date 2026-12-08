import { isDisabledInteractiveMixin } from "../mixins/DisabledInteractive";
import { isDisabledMixin } from "../mixins/Disabled";
import { isFormSubmitterMixin } from "../mixins/FormSubmitter";
import { isImplicitSubmissionBlockerMixin } from "../mixins/ImplicitSubmissionBlocker";

const blockingInputTypes = [
  "text",
  "search",
  "tel",
  "url",
  "email",
  "password",
  "date",
  "month",
  "week",
  "time",
  "datetime-local",
  "number",
];

/**
 * Handles implicit form submission for a form-associated custom control on a trusted Enter keydown.
 *
 * Submission is deferred so listeners can cancel the key event. The first submit button is activated when present;
 * otherwise, the form is submitted only if it has at most one native text-like input or
 * `ImplicitSubmissionBlockerMixin` control.
 *
 * @param {KeyboardEvent} e The control's keydown event.
 * @param {HTMLElement & { form: HTMLFormElement | null; disabled: boolean }} field The form-associated control.
 */
export function handleImplicitSubmission(
  e: KeyboardEvent,
  field: HTMLElement & { form: HTMLFormElement | null; disabled: boolean },
): void {
  if (!e.isTrusted || e.key !== "Enter" || e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;

  setTimeout(() => {
    if (e.defaultPrevented || field.disabled) return;

    const form = field.form;
    if (!form || !form.isConnected) return;

    const controls = Array.from(form.elements);
    const root = form.getRootNode();
    if (!(root instanceof Document || root instanceof ShadowRoot)) return;

    const images = Array.from(root.querySelectorAll<HTMLInputElement>('input[type="image"]')).filter(
      (input) => input.form === form,
    );
    const submitters = [...controls, ...images].filter(
      (control): control is HTMLElement =>
        (control instanceof HTMLButtonElement && control.type === "submit") ||
        (control instanceof HTMLInputElement && (control.type === "submit" || control.type === "image")) ||
        (isFormSubmitterMixin(control) && control.type === "submit"),
    );
    submitters.sort((a, b) => {
      if (a === b) return 0;
      return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });

    const submitter = submitters[0];
    if (submitter) {
      if (
        submitter.matches(":disabled") ||
        (isDisabledMixin(submitter) && submitter.disabled) ||
        (isDisabledInteractiveMixin(submitter) && submitter.disabledInteractive)
      ) {
        return;
      }

      submitter.click();
      return;
    }

    const blockingFields = controls.filter((control) => {
      if (control instanceof HTMLInputElement) return blockingInputTypes.includes(control.type);
      return isImplicitSubmissionBlockerMixin(control);
    });

    if (blockingFields.length <= 1) form.requestSubmit();
  });
}
