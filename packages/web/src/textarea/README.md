# @m3e/web/textarea

The `m3e-textarea` component combines a native textarea with `m3e-form-field`, participates in form submission
and constraint validation, and can automatically resize to fit its content.

```ts
import "@m3e/web/textarea";
```

## 🗂️ Elements

- `m3e-textarea` — A multiline text field with integrated form-field presentation and optional autosizing.

## 🧪 Examples

Use `m3e-textarea` for multiline text input.

```html
<m3e-textarea label="Message" name="message" value="Hello, world!"></m3e-textarea>
```

Set `variant` to `outlined` or `filled`.

```html
<m3e-textarea label="Outlined" placeholder="Enter a note"></m3e-textarea>
<!-- Additional variants omitted for brevity -->
```

Fields use the expressive appearance by default. Set `appearance="baseline"` to use the baseline treatment.

```html
<m3e-textarea label="Notes" appearance="baseline"></m3e-textarea>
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

Use `hide-label` to visually hide a label while keeping it accessible.

```html
<m3e-textarea label="Notes" placeholder="Enter a note" hide-label></m3e-textarea>
```

Use `required` and `error-text` to display a validation message.

```html
<m3e-textarea label="Message" required hint-text="Enter a message" error-text="A message is required"></m3e-textarea>
<m3e-textarea label="Required without marker" required hide-required-marker></m3e-textarea>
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
<form>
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
</form>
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

This section details the attributes, events, slots, and CSS custom properties available for the `m3e-textarea` component.

### ⚙️ Attributes

| Attribute              | Type                                | Default         | Description                                             |
| ---------------------- | ----------------------------------- | --------------- | ------------------------------------------------------- |
| `label`                | `string`                            | `""`            | Field label.                                            |
| `name`                 | `string`                            | `""`            | Name used in form submission.                           |
| `value`                | `string`                            | `""`            | Value of the textarea.                                  |
| `variant`              | `"outlined"` \| `"filled"`          | `"outlined"`    | Form-field appearance.                                  |
| `appearance`           | `"baseline"` \| `"expressive"`      | `"expressive"`  | Visual treatment of the field.                          |
| `rows`                 | `number`                            | `2`             | Native visible rows when autosizing is disabled.        |
| `cols`                 | `number`                            | `20`            | Native visible width in average character widths.       |
| `autosize`             | `boolean`                           | `false`         | Resize to fit the content.                              |
| `min-rows`             | `number`                            | `0`             | Minimum autosize rows, or zero to leave it unset.       |
| `max-rows`             | `number`                            | `0`             | Maximum autosize rows, or zero to leave it unset.       |
| `placeholder`          | `string`                            | `""`            | Text displayed when the textarea is empty.              |
| `autocomplete`         | `string`                            | `""`            | Native autocomplete hint.                               |
| `inputmode`            | `string`                            | Browser default | Native virtual keyboard hint.                           |
| `enterkeyhint`         | `string`                            | Browser default | Native virtual keyboard enter key hint.                 |
| `spellcheck`           | `"true"` \| `"false"`               | Browser default | Native spellchecking setting.                           |
| `required`             | `boolean`                           | `false`         | Whether a value is required.                            |
| `readonly`             | `boolean`                           | `false`         | Whether the textarea is read-only.                      |
| `disabled`             | `boolean`                           | `false`         | Whether the field is disabled.                          |
| `minlength`            | `number`                            | `-1`            | Minimum input length, or a negative value to unset it.  |
| `maxlength`            | `number`                            | `-1`            | The maximum input length.                               |
| `float-label`          | `"auto"` \| `"always"`              | `"auto"`        | Whether the label floats always or only when needed.    |
| `hide-label`           | `boolean`                           | `false`         | Visually hide the label while keeping it accessible.    |
| `hide-required-marker` | `boolean`                           | `false`         | Hide the required marker.                               |
| `hide-counter`         | `boolean`                           | `false`         | Hide the character counter.                             |
| `hide-subscript`       | `"auto"` \| `"always"` \| `"never"` | `"auto"`        | Control hint and error visibility.                      |
| `hint-text`            | `string`                            | `""`            | Supporting text displayed when valid.                   |
| `error-text`           | `string`                            | `""`            | Text displayed when invalid.                            |
| `error`                | `boolean`                           | `false`         | Apply `error-text` as a custom validity error.          |
| `prefix-text`          | `string`                            | `""`            | Text displayed before the textarea.                     |
| `suffix-text`          | `string`                            | `""`            | Text displayed after the textarea.                      |
| `clearable`            | `boolean`                           | `false`         | Show a clear button for an editable, nonempty textarea. |
| `clear-label`          | `string`                            | `"Clear"`       | Accessible label for the clear button.                  |

### 🧩 Slots

| Slot         | Description                       |
| ------------ | --------------------------------- |
| `prefix`     | Content before the textarea.      |
| `suffix`     | Content after the textarea.       |
| `clear-icon` | Overrides the default clear icon. |

### 🔔 Events

| Event         | Description                                                                   |
| ------------- | ----------------------------------------------------------------------------- |
| `beforeinput` | Dispatched before a user edit. Cancel the event to prevent a cancelable edit. |
| `input`       | Dispatched when the user edits or clears the value.                           |
| `change`      | Dispatched when the textarea commits a value change.                          |
| `clear`       | Dispatched when the value is cleared, following `input`.                      |
| `invalid`     | Dispatched when constraint validation fails.                                  |
| `select`      | Dispatched when text is selected.                                             |

### 🎛️ CSS Custom Properties

Set these properties on the textarea to style its internal form field and clear button.

| Property                                      | Description                                |
| --------------------------------------------- | ------------------------------------------ |
| `--m3e-form-field-font-size`                  | Form field text size.                      |
| `--m3e-form-field-font-weight`                | Form field text weight.                    |
| `--m3e-form-field-line-height`                | Form field text line height.               |
| `--m3e-form-field-tracking`                   | Form field text letter spacing.            |
| `--m3e-form-field-label-font-size`            | Floating label size.                       |
| `--m3e-form-field-label-font-weight`          | Floating label weight.                     |
| `--m3e-form-field-label-line-height`          | Floating label line height.                |
| `--m3e-form-field-label-tracking`             | Floating label letter spacing.             |
| `--m3e-form-field-subscript-font-size`        | Hint and error text size.                  |
| `--m3e-form-field-subscript-font-weight`      | Hint and error text weight.                |
| `--m3e-form-field-subscript-line-height`      | Hint and error text line height.           |
| `--m3e-form-field-subscript-tracking`         | Hint and error text letter spacing.        |
| `--m3e-form-field-color`                      | Form field text color.                     |
| `--m3e-form-field-subscript-color`            | Hint and error text color.                 |
| `--m3e-form-field-invalid-color`              | Invalid control color.                     |
| `--m3e-form-field-invalid-container-color`    | Filled expressive container color when invalid. |
| `--m3e-form-field-invalid-state-layer-color`  | Expressive state layer color when invalid.       |
| `--m3e-form-field-focus-state-layer-color`    | Expressive state layer color when focused.       |
| `--m3e-form-field-focus-state-layer-opacity`  | Expressive state layer opacity when focused.     |
| `--m3e-form-field-focused-outline-color`      | Focused outline color.                     |
| `--m3e-form-field-focused-color`              | Focused label color.                       |
| `--m3e-form-field-outline-color`              | Outlined variant outline color.            |
| `--m3e-form-field-container-color`            | Filled variant background color.           |
| `--m3e-form-field-hover-container-color`      | Hover state layer color.                   |
| `--m3e-form-field-width`                      | Form field width.                          |
| `--m3e-form-field-icon-size`                  | Prefix, suffix, and clear icon size.       |
| `--m3e-form-field-prefix-text-trailing-space` | Space between prefix text and the control. |
| `--m3e-form-field-suffix-text-leading-space`  | Space between the control and suffix text. |
| `--m3e-outlined-form-field-container-shape`   | Outlined container corner radius.          |
| `--m3e-form-field-container-shape`            | Filled container corner radius.            |
| `--m3e-form-field-hover-container-opacity`    | Hover state layer opacity.                 |
| `--m3e-form-field-disabled-color`             | Disabled text color.                       |
| `--m3e-form-field-disabled-opacity`           | Disabled text opacity.                     |
| `--m3e-form-field-disabled-container-color`   | Disabled container background color.       |
| `--m3e-form-field-disabled-container-opacity` | Disabled container background opacity.     |
| `--m3e-icon-button-icon-color`                | Clear icon color.                          |
| `--m3e-icon-button-hover-icon-color`          | Clear icon color on hover.                 |
| `--m3e-icon-button-focus-icon-color`          | Clear icon color on focus.                 |
| `--m3e-icon-button-pressed-icon-color`        | Clear icon color when pressed.             |
