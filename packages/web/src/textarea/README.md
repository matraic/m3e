# @m3e/web/textarea

The `m3e-textarea` component combines a native multiline text control with `m3e-form-field` styling, labels, hints,
validation, and form participation. It can optionally resize to fit its content.

```ts
import "@m3e/web/textarea";
```

## 🗂️ Elements

- `m3e-textarea` — A ready-made multiline form control with optional autosizing.

## 🧪 Examples

Set `variant` to `outlined` or `filled`.

```html
<m3e-textarea label="Outlined" placeholder="Enter a note"></m3e-textarea>
<!-- Additional variants omitted for brevity -->
```

Use `hide-label` to visually hide a label while keeping it accessible.

```html
<m3e-textarea label="Notes" placeholder="Enter a note" hide-label></m3e-textarea>
```

Use `rows` to set the initial height.

```html
<m3e-textarea label="Notes" rows="3" placeholder="Enter a note"></m3e-textarea>
```

Use `autosize` to fit the content and constrain the height with `min-rows` and `max-rows`.

```html
<m3e-textarea label="Description" autosize min-rows="2" max-rows="5" placeholder="Type several lines"></m3e-textarea>
```

Use `float-label` and `hint-text` to configure the label and supporting text.

```html
<m3e-textarea
  label="Notes"
  placeholder="Enter a note"
  float-label="always"
  hint-text="Add any useful details"
  hide-subscript="never"
></m3e-textarea>
```

Use `required` and `error-text` to display a validation message.

```html
<m3e-textarea label="Message" required hint-text="Enter a message" error-text="A message is required"></m3e-textarea>
<!-- Additional fields omitted for brevity -->
```

Use `error` with `error-text` to apply a custom validity error.

```html
<m3e-textarea label="Message" value="Example" error error-text="This message cannot be used"></m3e-textarea>
```

Set `maxlength` to limit entry and display a counter. Use `hide-counter` to hide it.

```html
<m3e-textarea label="Message" maxlength="200" hint-text="Up to 200 characters" hide-subscript="never"></m3e-textarea>
<m3e-textarea
  label="Note"
  maxlength="200"
  hide-counter
  hint-text="Counter hidden"
  hide-subscript="never"
></m3e-textarea>
```

Use `clearable` to provide a clear button.

```html
<m3e-textarea label="Message" value="Hello!" clearable clear-label="Clear message"></m3e-textarea>
```

Use `prefix-text` and `suffix-text` for text and the `prefix` and `suffix` slots for other content.

```html
<m3e-textarea label="Comment" prefix-text="Note:">
  <m3e-icon slot="prefix" name="edit" aria-hidden="true"></m3e-icon>
</m3e-textarea>
```

Use `readonly` to prevent editing or `disabled` to disable the field.

```html
<m3e-textarea label="Read-only" value="Saved note" readonly></m3e-textarea>
<m3e-textarea label="Disabled" value="Unavailable" disabled></m3e-textarea>
```

Configure autofill and spellchecking.

```html
<m3e-textarea label="Address" autocomplete="street-address" spellcheck="false"></m3e-textarea>
```

Select text programmatically.

```html
<m3e-textarea id="selection-field" label="Message" value="Hello, world!"></m3e-textarea>
<m3e-button id="select-greeting" variant="tonal">Select greeting</m3e-button>
```

```js
const selectionField = document.querySelector("#selection-field");
document.querySelector("#select-greeting").addEventListener("click", () => {
  selectionField.focus();
  selectionField.setSelectionRange(0, 5);
});
```

Use a textarea in a form.

```html
<form id="textarea-form" class="textarea-form">
  <m3e-textarea
    label="Feedback"
    name="feedback"
    value="Hello!"
    required
    clearable
    clear-label="Clear feedback"
  ></m3e-textarea>
  <m3e-button variant="filled" type="submit">Submit</m3e-button>
  <m3e-button type="reset">Reset</m3e-button>
  <output id="textarea-result" aria-live="polite"></output>
</form>
```

```css
.textarea-form {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 16px;
}

.textarea-form output {
  flex-basis: 100%;
}
```

```js
const form = document.querySelector("#textarea-form");
const result = document.querySelector("#textarea-result");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const feedback = new FormData(form).get("feedback");
  result.textContent = `Submitted feedback: ${feedback}`;
});

form.addEventListener("reset", () => {
  result.textContent = "";
});
```

Set `--md-sys-density-scale` to adjust the field's density.

```html
<m3e-textarea label="Density -3" class="density-3"></m3e-textarea>
<!-- Additional fields omitted for brevity -->
```

```css
.density-3 {
  --md-sys-density-scale: -3;
}
```

## 📖 API Reference

### Form and autofill behavior

The textarea participates in its enclosing form or the form identified by `form`. Its value is submitted under
`name`, and form reset restores its initial value. Disabled fields are excluded from form data and validation;
read-only fields are submitted but not validated. Enter inserts a newline rather than submitting the form.

Browser autofill is monitored by [`m3e-autofill`](../autofill/README.md), including its browser and animation
limitations.

### Autosizing

Autosizing is off by default. When enabled, the existing
[`m3e-textarea-autosize`](../textarea-autosize/README.md) helper resizes the control and disables manual resizing.
The `rows` setting applies when autosizing is off; while it is on, the textarea starts at one row.
`min-rows` and `max-rows` constrain its height; zero leaves a limit unset. Value changes, including form reset,
are reflected in the height. Turning autosizing off restores the previous height and manual resizing.

Prefix and suffix content, including the clear button, aligns with the first line as the textarea changes height.
Space is reserved at the trailing edge when suffix content is present so it does not cover the resize handle.

### ⚙️ Attributes

| Attribute                                 | Default         | Description                                                  |
| ----------------------------------------- | --------------- | ------------------------------------------------------------ |
| `label`, `name`, `value`                  | `""`            | Field label, form name, and value.                           |
| `variant`                                 | `"outlined"`    | `outlined` or `filled` form-field appearance.                |
| `rows`, `cols`                            | `2`, `20`       | Native textarea dimensions.                                  |
| `autosize`                                | `false`         | Resize to fit the content.                                   |
| `min-rows`, `max-rows`                    | `0`             | Autosize row limits; zero leaves a limit unset.              |
| `placeholder`, `autocomplete`             | `""`            | Native placeholder and autocomplete hint.                    |
| `inputmode`, `enterkeyhint`, `spellcheck` | Browser default | Native keyboard and spellchecking options.                   |
| `required`, `readonly`, `disabled`        | `false`         | Native validation and interaction states.                    |
| `minlength`, `maxlength`                  | `-1`            | Native length constraints; negative values leave them unset. |
| `float-label`                             | `"auto"`        | `auto` or `always` floating label.                           |
| `hide-label`                              | `false`         | Visually hide the label while keeping it accessible.         |
| `hide-required-marker`, `hide-counter`    | `false`         | Hide the required marker or character counter.               |
| `hide-subscript`                          | `"auto"`        | `auto`, `always`, or `never` hide hint and error content.    |
| `hint-text`, `error-text`                 | `""`            | Supporting and validation text.                              |
| `error`                                   | `false`         | Apply `error-text` as a custom validity error.               |
| `prefix-text`, `suffix-text`              | `""`            | Text displayed before or after the textarea.                 |
| `clearable`                               | `false`         | Show a clear button for an editable, nonempty textarea.      |
| `clear-label`                             | `"Clear"`       | Accessible label for the clear button.                       |

### 🧩 Slots

| Slot         | Description                       |
| ------------ | --------------------------------- |
| `prefix`     | Content before the textarea.      |
| `suffix`     | Content after the textarea.       |
| `clear-icon` | Overrides the default clear icon. |

### 🔔 Events

`beforeinput`, `input`, `change`, `clear`, `invalid`, and `select` are forwarded from the textarea. Canceling a
cancelable `beforeinput` prevents the edit. Clearing dispatches `input` followed by `clear`.

### 🛠️ Methods and properties

The field exposes `form`, `labels`, `willValidate`, `validity`, `validationMessage`, `selectionStart`, `selectionEnd`,
and `selectionDirection`. It provides `focus()`, `blur()`, `click()`, `select()`, `setSelectionRange()`,
`setRangeText()`, `checkValidity()`, `reportValidity()`, `setCustomValidity()`, and `clear()`. Use
`resizeToFitContent(force?)` to request an explicit autosize calculation after external layout changes.

### 🎛️ CSS Custom Properties

Set these properties on the textarea to style its internal form field and clear button.

| Property                                      | Description                              |
| --------------------------------------------- | ---------------------------------------- |
| `--m3e-form-field-font-size`                  | Form field text size.                    |
| `--m3e-form-field-font-weight`                | Form field text weight.                  |
| `--m3e-form-field-line-height`                | Form field text line height.             |
| `--m3e-form-field-tracking`                   | Form field text letter spacing.          |
| `--m3e-form-field-label-font-size`            | Floating label size.                     |
| `--m3e-form-field-label-font-weight`          | Floating label weight.                   |
| `--m3e-form-field-label-line-height`          | Floating label line height.              |
| `--m3e-form-field-label-tracking`             | Floating label letter spacing.           |
| `--m3e-form-field-subscript-font-size`        | Hint and error text size.                |
| `--m3e-form-field-subscript-font-weight`      | Hint and error text weight.              |
| `--m3e-form-field-subscript-line-height`      | Hint and error text line height.         |
| `--m3e-form-field-subscript-tracking`         | Hint and error text letter spacing.      |
| `--m3e-form-field-color`                      | Form field text color.                   |
| `--m3e-form-field-subscript-color`            | Hint and error text color.               |
| `--m3e-form-field-invalid-color`              | Invalid control color.                   |
| `--m3e-form-field-focused-outline-color`      | Focused outline color.                   |
| `--m3e-form-field-focused-color`              | Focused label color.                     |
| `--m3e-form-field-outline-color`              | Outlined variant outline color.          |
| `--m3e-form-field-container-color`            | Filled variant background color.         |
| `--m3e-form-field-hover-container-color`      | Filled variant hover background color.   |
| `--m3e-form-field-width`                      | Form field width.                        |
| `--m3e-form-field-icon-size`                  | Prefix, suffix, and clear icon size.     |
| `--m3e-outlined-form-field-container-shape`   | Outlined container corner radius.        |
| `--m3e-form-field-container-shape`            | Filled container corner radius.          |
| `--m3e-form-field-hover-container-opacity`    | Filled variant hover background opacity. |
| `--m3e-form-field-disabled-color`             | Disabled text color.                     |
| `--m3e-form-field-disabled-opacity`           | Disabled text opacity.                   |
| `--m3e-form-field-disabled-container-color`   | Disabled container background color.     |
| `--m3e-form-field-disabled-container-opacity` | Disabled container background opacity.   |
| `--m3e-icon-button-icon-color`                | Clear icon color.                        |
| `--m3e-icon-button-hover-icon-color`          | Clear icon color on hover.               |
| `--m3e-icon-button-focus-icon-color`          | Clear icon color on focus.               |
| `--m3e-icon-button-pressed-icon-color`        | Clear icon color when pressed.           |
