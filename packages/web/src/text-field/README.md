# @m3e/web/text-field

The `m3e-text-field` component combines a native text input with `m3e-form-field` styling, floating labels, hints, and validation messages. It supports text, email, password, search, telephone, and URL input types and participates in form submission and constraint validation.

```ts
import "@m3e/web/text-field";
```

## 🗂️ Elements

- `m3e-text-field` — A ready-made text field with integrated labeling, validation, and supporting text.

## 🧪 Examples

Set a label and name to use a text field in a form.

```html
<form>
  <m3e-text-field label="Name" name="name" autocomplete="name"></m3e-text-field>
  <button type="submit">Submit</button>
</form>
```

Set `variant` to `outlined` (the default) or `filled`, and use `float-label` to keep the label floated.

```html
<m3e-text-field label="Email" type="email" variant="filled" float-label="always"></m3e-text-field>
```

Use `hide-label` to visually hide a label while keeping it accessible.

```html
<m3e-text-field label="Search" placeholder="Search" hide-label></m3e-text-field>
```

Set `placeholder` and `hint-text` to provide guidance. Use `hide-subscript="never"` to keep the hint visible.

```html
<m3e-text-field
  label="Username"
  placeholder="Choose a username"
  hint-text="Use at least 3 characters"
  minlength="3"
  hide-subscript="never"
></m3e-text-field>
```

Use `required` and `error-text` to display a custom message when the field is invalid.

```html
<m3e-text-field
  label="Email"
  name="email"
  type="email"
  required
  error-text="Enter a valid email address"
></m3e-text-field>
```

Use `error` with `error-text` to apply a custom validity error manually.

```html
<m3e-text-field label="Username" value="taken" error error-text="This username is unavailable"></m3e-text-field>
```

Set `maxlength` to limit entry and display a character counter in the hint area. Use `hide-counter` to hide it.

```html
<m3e-text-field label="Display name" maxlength="30" hint-text="Shown on your profile" hide-counter></m3e-text-field>
```

Use `prefix-text` and `suffix-text` for text and the `prefix` and `suffix` slots for other content.

```html
<m3e-text-field label="Website" prefix-text="https://" suffix-text=".com">
  <m3e-icon slot="prefix" name="language" aria-hidden="true"></m3e-icon>
</m3e-text-field>
```

Use `clearable` to provide a clear button. Override its icon with the `clear-icon` slot.

```html
<m3e-text-field label="Name" name="name" clearable clear-label="Clear name">
  <m3e-icon slot="clear-icon" name="close"></m3e-icon>
</m3e-text-field>
```

Use `password-toggle` to offer a show/hide button for a password field. The password starts masked;
`show-password-label` and `hide-password-label` customize the accessible action labels. Use
`show-password-icon` and `hide-password-icon` to replace the default icons.

```html
<m3e-text-field label="Password" type="password" password-toggle>
  <m3e-icon slot="show-password-icon" name="visibility" aria-hidden="true"></m3e-icon>
  <m3e-icon slot="hide-password-icon" name="visibility_off" aria-hidden="true"></m3e-icon>
</m3e-text-field>
```

The button is available for read-only password fields, but not disabled fields. Removing `password-toggle`,
changing the field type, or disabling the field masks the password again.

Configure the virtual keyboard and spellchecking for the input.

```html
<m3e-text-field label="Code" inputmode="numeric" enterkeyhint="done" spellcheck="false"></m3e-text-field>
```

Select part of the text and replace it programmatically.

```html
<m3e-text-field id="name" label="Name" value="Ada Lovelace"></m3e-text-field>
```

```js
const field = document.querySelector("#name");
field.setSelectionRange(0, 3);
field.setRangeText("Augusta");
```

Use `readonly` to prevent editing while retaining focus, or `disabled` to disable the field.

```html
<m3e-text-field label="Account" value="Example" readonly></m3e-text-field>
<m3e-text-field label="Unavailable" value="Example" disabled></m3e-text-field>
```

Set `--md-sys-density-scale` to adjust the field's density.

```html
<m3e-text-field class="density-3" label="Name"></m3e-text-field>
```

```css
.density-3 {
  --md-sys-density-scale: -3;
}
```

## 📖 API Reference

This section details the attributes, properties, events, slots, methods, and CSS custom properties available for the `m3e-text-field` component.

### Autofill

The field monitors its native input for browser autofill and synchronizes its value, validation, and presentation.
Detection has the same browser and animation limitations as [`m3e-autofill`](../autofill/README.md).

### Form submission

The field participates in its enclosing form, or in the form identified by its `form` attribute. Its current value is
submitted under its `name`. Disabled fields, including those in a disabled fieldset, are excluded from form data and
validation; read-only fields remain in form data but are not validated. Resetting the form restores the field's initial
value.

The field participates in constraint validation, including `required`, `type`, `minlength`, `maxlength`, `pattern`, and
custom validity. An invalid field prevents submission; validation can focus its input unless its `invalid` event is
canceled. Form `novalidate` and native submit-button `formnovalidate` overrides apply.

Pressing Enter activates the first associated submit button in document order, including an externally associated
button. A disabled default button prevents implicit submission; a later button is not substituted. Without a submit
button, Enter submits only if the form has at most one text-like input or text field. Canceling Enter or the submit
button's click prevents submission. Enter during composition or with Alt, Control, or Meta does not submit.

Implicit submission is deferred. When it activates a submit button, the button's click event is synthetic
(`isTrusted` is `false`).

### ⚙️ Attributes

| Attribute              | Type                                                                      | Default           | Description                                                                     |
| ---------------------- | ------------------------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------- |
| `label`                | `string`                                                                  | `""`              | The label of the field.                                                         |
| `name`                 | `string`                                                                  | `""`              | The name used when submitting the associated form.                              |
| `value`                | `string`                                                                  | `""`              | The value of the field.                                                         |
| `type`                 | `"text"` \| `"email"` \| `"password"` \| `"search"` \| `"tel"` \| `"url"` | `"text"`          | The native text input type.                                                     |
| `variant`              | `"outlined"` \| `"filled"`                                                | `"outlined"`      | The appearance variant of the field.                                            |
| `placeholder`          | `string`                                                                  | `""`              | Text displayed when the input is empty.                                         |
| `autocomplete`         | `string`                                                                  | `""`              | The native autocomplete hint; empty leaves the input attribute unset.           |
| `inputmode`            | `string`                                                                  | Browser default   | The virtual keyboard hint forwarded to the input.                               |
| `enterkeyhint`         | `string`                                                                  | Browser default   | The virtual keyboard enter key hint forwarded to the input.                     |
| `spellcheck`           | `"true"` \| `"false"`                                                     | Browser default   | The spellchecking setting forwarded to the input.                               |
| `required`             | `boolean`                                                                 | `false`           | Whether a value is required.                                                    |
| `readonly`             | `boolean`                                                                 | `false`           | Whether the input is read-only.                                                 |
| `disabled`             | `boolean`                                                                 | `false`           | Whether the field is disabled.                                                  |
| `minlength`            | `number`                                                                  | `-1`              | The minimum input length; negative leaves it unset.                             |
| `maxlength`            | `number`                                                                  | `-1`              | The maximum input length; a nonnegative value displays a counter unless hidden. |
| `pattern`              | `string`                                                                  | `""`              | The regular expression used to validate the input value.                        |
| `float-label`          | `"always"` \| `"auto"`                                                    | `"auto"`          | Whether the label floats always or only when needed.                            |
| `hide-label`           | `boolean`                                                                 | `false`           | Visually hide the label while keeping it accessible.                            |
| `hide-required-marker` | `boolean`                                                                 | `false`           | Whether the required marker is hidden.                                          |
| `hide-counter`         | `boolean`                                                                 | `false`           | Whether the character counter is hidden.                                        |
| `hide-subscript`       | `"always"` \| `"auto"` \| `"never"`                                       | `"auto"`          | Whether hint and error content is hidden.                                       |
| `hint-text`            | `string`                                                                  | `""`              | The hint displayed when the input is valid.                                     |
| `error-text`           | `string`                                                                  | `""`              | The message displayed when the input is invalid.                                |
| `error`                | `boolean`                                                                 | `false`           | Whether to apply `error-text` as a custom validity error.                       |
| `prefix-text`          | `string`                                                                  | `""`              | Text displayed before the input.                                                |
| `suffix-text`          | `string`                                                                  | `""`              | Text displayed after the input.                                                 |
| `clearable`            | `boolean`                                                                 | `false`           | Whether the field presents a button to clear its value.                         |
| `clear-label`          | `string`                                                                  | `"Clear"`         | The accessible label of the clear button.                                       |
| `password-toggle`      | `boolean`                                                                 | `false`           | Whether a password field provides a visibility button.                          |
| `show-password-label`  | `string`                                                                  | `"Show password"` | The accessible label for showing the password.                                  |
| `hide-password-label`  | `string`                                                                  | `"Hide password"` | The accessible label for hiding the password.                                   |

### 🔧 Properties

| Property             | Description                                                            |
| -------------------- | ---------------------------------------------------------------------- |
| `inputMode`          | The native virtual keyboard hint.                                      |
| `enterKeyHint`       | The native virtual keyboard enter key hint.                            |
| `spellcheck`         | Whether spellchecking is enabled.                                      |
| `selectionStart`     | The selection's start offset, or `null` for an unsupported input type. |
| `selectionEnd`       | The selection's end offset, or `null` for an unsupported input type.   |
| `selectionDirection` | The selection direction, or `null` for an unsupported input type.      |
| `form`               | The associated form, or `null` if there is none.                       |
| `labels`             | The labels associated with the field.                                  |
| `willValidate`       | Whether the field is a candidate for constraint validation.            |
| `validity`           | The validity state of the field.                                       |
| `validationMessage`  | The validation message, or an empty string if there is no error.       |

### 🔔 Events

| Event         | Description                                                                    |
| ------------- | ------------------------------------------------------------------------------ |
| `beforeinput` | Dispatched before a user edit; canceling it prevents the edit when cancelable. |
| `input`       | Dispatched when the user edits the value or the field is cleared.              |
| `change`      | Dispatched when the input commits a value change.                              |
| `clear`       | Dispatched when the value is cleared.                                          |
| `invalid`     | Dispatched when constraint validation fails.                                   |
| `select`      | Dispatched when text is selected.                                              |

### 🧩 Slots

| Slot                 | Description                                   |
| -------------------- | --------------------------------------------- |
| `prefix`             | Renders content before the input.             |
| `suffix`             | Renders content after the input.              |
| `clear-icon`         | Overrides the default clear icon.             |
| `show-password-icon` | Overrides the icon used to show the password. |
| `hide-password-icon` | Overrides the icon used to hide the password. |

### 🛠️ Methods

| Method                                                    | Description                                                                                |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `clear()`                                                 | Clears an editable, nonempty field, focuses the input, and dispatches `input` and `clear`. |
| `select()`                                                | Selects all text in the input.                                                             |
| `setSelectionRange(start, end, direction?)`               | Sets the selection range and optional direction.                                           |
| `setRangeText(replacement, start?, end?, selectionMode?)` | Replaces the selected text or a specified range and updates the field's value.             |
| `checkValidity()`                                         | Checks the field's validity and dispatches `invalid` if it is invalid.                     |
| `reportValidity()`                                        | Checks validity and reports an uncanceled validation error to the user.                    |
| `setCustomValidity(message)`                              | Sets a custom validity message; an empty string clears it.                                 |
| `focus(options)`, `blur()`, `click()`                     | Delegate focus, blur, and click to the input.                                              |

Selection ranges and text replacement follow native input restrictions; unsupported input types such as `email` throw
`InvalidStateError`. When specifying a range for `setRangeText()`, both `start` and `end` are required.

### 🎛️ CSS Custom Properties

Set the form-field properties on the text field to style its internal form field.

| Property                                      | Description                                       |
| --------------------------------------------- | ------------------------------------------------- |
| `--m3e-form-field-font-size`                  | Font size for the form field container text.      |
| `--m3e-form-field-font-weight`                | Font weight for the form field container text.    |
| `--m3e-form-field-line-height`                | Line height for the form field container text.    |
| `--m3e-form-field-tracking`                   | Letter spacing for the form field container text. |
| `--m3e-form-field-label-font-size`            | Font size for the floating label.                 |
| `--m3e-form-field-label-font-weight`          | Font weight for the floating label.               |
| `--m3e-form-field-label-line-height`          | Line height for the floating label.               |
| `--m3e-form-field-label-tracking`             | Letter spacing for the floating label.            |
| `--m3e-form-field-subscript-font-size`        | Font size for hint and error text.                |
| `--m3e-form-field-subscript-font-weight`      | Font weight for hint and error text.              |
| `--m3e-form-field-subscript-line-height`      | Line height for hint and error text.              |
| `--m3e-form-field-subscript-tracking`         | Letter spacing for hint and error text.           |
| `--m3e-form-field-color`                      | Text color for the form field container.          |
| `--m3e-form-field-subscript-color`            | Color for hint and error text.                    |
| `--m3e-form-field-invalid-color`              | Color used when the control is invalid.           |
| `--m3e-form-field-focused-outline-color`      | Outline color when focused.                       |
| `--m3e-form-field-focused-color`              | Label color when focused.                         |
| `--m3e-form-field-outline-color`              | Outline color in the outlined variant.            |
| `--m3e-form-field-container-color`            | Background color in the filled variant.           |
| `--m3e-form-field-hover-container-color`      | Hover background color in the filled variant.     |
| `--m3e-form-field-width`                      | Width of the form field container.                |
| `--m3e-form-field-icon-size`                  | Size of prefix, suffix, and clear icons.          |
| `--m3e-outlined-form-field-container-shape`   | Corner radius for the outlined container.         |
| `--m3e-form-field-container-shape`            | Corner radius for the filled container.           |
| `--m3e-form-field-hover-container-opacity`    | Hover background opacity in the filled variant.   |
| `--m3e-form-field-disabled-color`             | Color for disabled text.                          |
| `--m3e-form-field-disabled-opacity`           | Opacity for disabled text.                        |
| `--m3e-form-field-disabled-container-color`   | Background color for the disabled container.      |
| `--m3e-form-field-disabled-container-opacity` | Opacity for the disabled container background.    |
| `--m3e-icon-button-icon-color`                | Action button icon color.                         |
| `--m3e-icon-button-hover-icon-color`          | Action button icon color on hover.                |
| `--m3e-icon-button-focus-icon-color`          | Action button icon color on focus.                |
| `--m3e-icon-button-pressed-icon-color`        | Action button icon color when pressed.            |
