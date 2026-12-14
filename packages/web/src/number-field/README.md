# @m3e/web/number-field

The `m3e-number-field` component combines a native input with `m3e-form-field`, provides step controls, supports
locale-aware formatting, and participates in form submission and constraint validation.

The field owns numeric editing and formatting. Labels and descriptions are associated with its native input;
the field submits one canonical numeric value, independently of the displayed formatting.

```ts
import "@m3e/web/number-field";
```

## 🗂️ Elements

- `m3e-number-field` — A numeric field with integrated form-field presentation and step controls.

## 🧪 Examples

Set `variant` to `outlined` or `filled`.

```html
<m3e-number-field label="Outlined" placeholder="Enter a quantity"></m3e-number-field>
<!-- Additional variants omitted for brevity -->
```

Set a label and an initial value.

```html
<m3e-number-field label="Quantity" value="2"></m3e-number-field>
```

Use `min`, `max`, and `step` to constrain the value.

```html
<m3e-number-field label="Quantity" value="2" min="0" max="10" step="1"></m3e-number-field>
```

Use `step="any"` to allow decimal values without a step constraint. The step buttons use the configured step, or `1`
when `step` is `any`.

As with a native number input, non-finite bounds are ignored and invalid step values use a step of `1`.

```html
<m3e-number-field label="Amount" prefix-text="$" step="any" value="12.5"></m3e-number-field>
```

Use `grouping` to format a value while displaying and editing it. Formatting and parsing use the browser's locale.
Use `none` (the default) for no grouping, `auto` to follow the locale's preference, or `always` to group whenever
possible. The field submits the numeric value.

```html
<m3e-number-field
  label="Amount"
  grouping="auto"
  min-fraction-digits="2"
  name="amount"
  value="1234.5"
></m3e-number-field>
```

Use `precision` to limit fractional digits and `min-fraction-digits` to control displayed trailing zeros.
The default precision is `null`, preserving unrestricted decimal entry. Set `precision="0"` for integers only.
Both fraction-digit settings accept integers from `0` to `15`. Invalid values revert to `null`.
Over-precision text that cannot be rejected during editing, such as IME composition, remains visible and invalid
until committed.
When an editable field with an over-precision value is blurred, the displayed rounded value is committed and
`input` and `change` events are dispatched. Read-only fields retain their original value.
Step buttons are disabled when the next step cannot satisfy precision and bounds. Arrow keys ignore those steps.

```html
<m3e-number-field label="Amount" precision="2" min-fraction-digits="2" value="12.5"></m3e-number-field>
```

Override the locale's grouping and decimal separators.

```html
<m3e-number-field
  label="Amount"
  grouping="always"
  group-separator="_"
  decimal-separator="."
  value="1234.5"
></m3e-number-field>
```

Override the step button icons.

```html
<m3e-number-field label="Quantity" value="2">
  <m3e-icon slot="decrement-icon" name="remove_circle" aria-hidden="true"></m3e-icon>
  <m3e-icon slot="increment-icon" name="add_circle" aria-hidden="true"></m3e-icon>
</m3e-number-field>
```

Use `float-label` and `hint-text` to configure the label and supporting text.

```html
<m3e-number-field
  label="Quantity"
  placeholder="Enter a quantity"
  float-label="always"
  hint-text="Choose between 1 and 10"
  min="1"
  max="10"
  hide-subscript="never"
></m3e-number-field>
```

Use `hide-label` to visually hide a label while keeping it accessible.

```html
<m3e-number-field label="Quantity" placeholder="Quantity" hide-label></m3e-number-field>
```

Use `required` and `error-text` to display a validation message.

```html
<m3e-number-field
  label="Quantity"
  required
  min="1"
  max="10"
  hint-text="Choose between 1 and 10"
  error-text="Enter a quantity between 1 and 10"
></m3e-number-field>
<!-- Additional fields omitted for brevity -->
```

Use `error` and `error-text` to apply a custom validity error.

```html
<m3e-number-field label="Quantity" value="2" error error-text="Quantity unavailable"></m3e-number-field>
```

Use `clearable` to offer a clear action.

```html
<m3e-number-field label="Quantity" value="2" clearable clear-label="Clear quantity"></m3e-number-field>
```

Use `prefix-text` and `suffix-text` for text adornments.

```html
<m3e-number-field label="Price" prefix-text="$" suffix-text="USD" step="0.01" value="12.5"></m3e-number-field>
```

Use `readonly` or `disabled` to control interaction.

```html
<m3e-number-field label="Read-only" value="2" readonly></m3e-number-field>
<m3e-number-field label="Disabled" value="2" disabled></m3e-number-field>
```

Use `required`, `error-text`, and `clearable` in a form.

```html
<form id="number-field-form" class="number-field-form">
  <m3e-number-field
    label="Quantity"
    name="quantity"
    value="2"
    required
    clearable
    clear-label="Clear quantity"
    error-text="Enter a quantity"
  ></m3e-number-field>
  <m3e-button variant="filled" type="submit">Submit</m3e-button>
  <m3e-button type="reset">Reset</m3e-button>
  <output id="number-field-result" aria-live="polite"></output>
</form>
```

```css
.number-field-form {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 16px;
}

.number-field-form output {
  flex-basis: 100%;
}
```

```js
const form = document.querySelector("#number-field-form");
const result = document.querySelector("#number-field-result");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  result.textContent = `Quantity: ${new FormData(form).get("quantity")}`;
});
form.addEventListener("reset", () => {
  result.textContent = "";
});
```

Use `--md-sys-density-scale` to adjust the field's height.

```html
<m3e-number-field label="Density -3" class="density-3"></m3e-number-field>
<!-- Additional fields omitted for brevity -->
```

```css
.density-3 {
  --md-sys-density-scale: -3;
}
```

## 📖 API Reference

This section details the attributes, events, slots, and CSS custom properties available for the `m3e-number-field` component.

### ⚙️ Attributes

| Attribute              | Type                                | Default         | Description                                                                    |
| ---------------------- | ----------------------------------- | --------------- | ------------------------------------------------------------------------------ |
| `value`                | `number \| null`                    | `null`          | Numeric value, or `null` when empty or incomplete.                             |
| `min`                  | `number \| null`                    | `null`          | Minimum allowed number.                                                        |
| `max`                  | `number \| null`                    | `null`          | Maximum allowed number.                                                        |
| `step`                 | `number` \| `"any"`                 | `1`             | Positive step interval, or `"any"` to allow any decimal value.                 |
| `grouping`             | `"none"` \| `"auto"` \| `"always"`  | `"none"`        | No grouping, locale-preferred grouping, or grouping whenever possible.         |
| `group-separator`      | `string`                            | `""`            | Custom single-character grouping separator.                                    |
| `decimal-separator`    | `string`                            | `"default"`     | Decimal separator, or `"default"` to use the locale separator.                 |
| `precision`            | `number` \| `null`                  | `null`          | Maximum fractional digits accepted while editing; `null` is unrestricted.      |
| `min-fraction-digits`  | `number` \| `null`                  | `null`          | Minimum fractional digits displayed; capped by `precision` when set.           |
| `label`                | `string`                            | `""`            | Field label.                                                                   |
| `name`                 | `string`                            | `""`            | Name used in form submission.                                                  |
| `placeholder`          | `string`                            | `""`            | Text shown when the input is empty.                                            |
| `autocomplete`         | `string`                            | `""`            | Native autocomplete hint.                                                      |
| `inputmode`            | `string`                            | Browser default | Virtual keyboard hint.                                                         |
| `enterkeyhint`         | `string`                            | Browser default | Virtual keyboard enter key hint.                                               |
| `required`             | `boolean`                           | `false`         | Require a value.                                                               |
| `readonly`             | `boolean`                           | `false`         | Prevent editing while retaining focus and form submission.                     |
| `disabled`             | `boolean`                           | `false`         | Disable editing, validation, and form submission.                              |
| `variant`              | `"outlined"` \| `"filled"`          | `"outlined"`    | Form-field appearance.                                                         |
| `float-label`          | `"auto"` \| `"always"`              | `"auto"`        | Whether the label floats always or only when needed.                           |
| `hide-label`           | `boolean`                           | `false`         | Visually hide the label while keeping it accessible.                           |
| `hide-required-marker` | `boolean`                           | `false`         | Hide the required marker.                                                      |
| `hide-subscript`       | `"auto"` \| `"always"` \| `"never"` | `"auto"`        | Control hint and error visibility.                                             |
| `hint-text`            | `string`                            | `""`            | Supporting text displayed when valid.                                          |
| `error-text`           | `string`                            | `""`            | Text displayed when invalid.                                                   |
| `error`                | `boolean`                           | `false`         | Apply `error-text` as a custom validity error.                                 |
| `prefix-text`          | `string`                            | `""`            | Text displayed before the input.                                               |
| `suffix-text`          | `string`                            | `""`            | Text displayed after the input.                                                |
| `clearable`            | `boolean`                           | `false`         | Show a clear button when editable and populated, including incomplete entries. |
| `clear-label`          | `string`                            | `"Clear"`       | Accessible label for the clear button.                                         |
| `decrement-label`      | `string`                            | `"Decrease"`    | Accessible label for the decrement button.                                     |
| `increment-label`      | `string`                            | `"Increase"`    | Accessible label for the increment button.                                     |

### 🧩 Slots

| Slot             | Description                          |
| ---------------- | ------------------------------------ |
| `prefix`         | Content before the input.            |
| `suffix`         | Content after the input.             |
| `clear-icon`     | Overrides the clear button icon.     |
| `decrement-icon` | Overrides the decrement button icon. |
| `increment-icon` | Overrides the increment button icon. |

### 🔔 Events

| Event         | Description                                                                     |
| ------------- | ------------------------------------------------------------------------------- |
| `beforeinput` | Dispatched before a user edit or step; canceling it prevents a cancelable edit. |
| `input`       | Dispatched when the user edits, steps, or clears the field.                     |
| `change`      | Dispatched when the input commits a value change or a step button is activated. |
| `clear`       | Dispatched when the value is cleared, following `input`.                        |
| `invalid`     | Dispatched when constraint validation fails.                                    |
| `select`      | Dispatched when text is selected.                                               |

### 🎛️ CSS Custom Properties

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
| `--m3e-form-field-icon-size`                  | Size of prefix, suffix, and action icons.         |
| `--m3e-form-field-prefix-text-trailing-space` | Space between prefix text and the control.        |
| `--m3e-form-field-suffix-text-leading-space`  | Space between the control and suffix text.        |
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
