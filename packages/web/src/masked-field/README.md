# @m3e/web/masked-field

The `m3e-masked-field` component combines a native text input with `m3e-form-field`, applies an input mask,
and participates in form submission and constraint validation.

Each pattern character accepts one matching character:

- `0` / `9`: Required / optional digit.
- `#`: Optional digit, plus, or minus.
- `L` / `?`: Required / optional ASCII letter.
- `A` / `a`: Required / optional ASCII letter or digit.
- `&` / `C`: Required / optional non-control character.

Characters that are not pattern or control characters are literals. Characters that do not match the mask are removed.
When no mask applies, the field accepts ordinary text. Use `>` or `<` to convert subsequent characters to uppercase
or lowercase and `|` to reset case conversion. Escape a character with `\` to treat it as a literal. Separate
alternative masks with `||`.
The alternative accepting the most characters is used. When alternatives accept the same number, a complete mask
takes precedence, then the first mask wins.

Optional positions do not consume characters needed by later required positions. Unfilled positions are not shown.
Case conversions that expand a character into multiple characters leave that character unchanged.

```ts
import "@m3e/web/masked-field";
```

## 🗂️ Elements

- `m3e-masked-field` — A text field that formats and validates input against a mask.

## 🧪 Examples

Use a mask to format and validate a phone number.

```html
<m3e-masked-field label="Phone" name="phone" mask="(000) 000-0000"></m3e-masked-field>
```

Set `variant` to `outlined` or `filled`.

```html
<m3e-masked-field label="Outlined" mask="000-00-0000" placeholder="000-00-0000"></m3e-masked-field>
<!-- Additional variants omitted for brevity -->
```

Use `9` for an optional digit.

```html
<m3e-masked-field label="Extension" mask="0009" value="123"></m3e-masked-field>
```

Convert letters to uppercase with `>` and reset case conversion with `|`.

```html
<m3e-masked-field label="Code" mask=">LL|000"></m3e-masked-field>
```

Escape a character to display it as a literal.

```html
<m3e-masked-field label="Code with prefix" mask="\A00" value="42"></m3e-masked-field>
```

Separate alternative masks with `||`.

```html
<m3e-masked-field label="ZIP code" mask="00000||00000-0000" inputmode="numeric"></m3e-masked-field>
```

Select a mask dynamically. This example does not validate card numbers.

```html
<m3e-masked-field id="card-number" label="Card number" mask="0000 0000 0000 0000" inputmode="numeric">
</m3e-masked-field>
```

```js
const field = document.querySelector("#card-number");
field.resolveMask = (value) => (/^3[47]/.test(value.replace(/\D/g, "")) ? "0000 000000 00000" : "0000 0000 0000 0000");
```

Use `float-label` and `hint-text` to configure the label and supporting text.

```html
<m3e-masked-field
  label="Phone"
  mask="(000) 000-0000"
  placeholder="(555) 123-4567"
  hint-text="Enter a 10-digit phone number"
  hide-subscript="never"
  float-label="always"
  inputmode="numeric"
></m3e-masked-field>
```

Use `hide-label` to visually hide a label while keeping it accessible.

```html
<m3e-masked-field label="Phone" mask="(000) 000-0000" placeholder="Phone number" hide-label></m3e-masked-field>
```

Use `required` and `error-text` to display a validation message.

```html
<m3e-masked-field
  label="Phone"
  mask="(000) 000-0000"
  required
  hint-text="Enter a complete phone number"
  error-text="Enter all 10 digits"
  hide-subscript="never"
  inputmode="numeric"
></m3e-masked-field>
<m3e-masked-field label="Required without marker" mask="0000" required hide-required-marker></m3e-masked-field>
```

Use `error` and `error-text` to apply a custom validity error.

```html
<m3e-masked-field label="Code" mask="0000" value="1234" error error-text="This code is unavailable"></m3e-masked-field>
```

Use `clearable` to provide a clear button.

```html
<m3e-masked-field
  label="Phone"
  mask="(000) 000-0000"
  value="5551234567"
  clearable
  clear-label="Clear phone number"
></m3e-masked-field>
```

Use `prefix-text` to add text before the input.

```html
<m3e-masked-field label="Extension" mask="0009" prefix-text="ext." value="123"></m3e-masked-field>
```

Use `readonly` or `disabled` to control interaction.

```html
<m3e-masked-field label="Read-only" mask="000-00-0000" value="123456789" readonly></m3e-masked-field>
<m3e-masked-field label="Disabled" mask="000-00-0000" value="123456789" disabled></m3e-masked-field>
```

Configure native text entry options.

```html
<m3e-masked-field
  label="Postal code"
  name="postal-code"
  mask="00000"
  autocomplete="postal-code"
  inputmode="numeric"
  enterkeyhint="done"
  spellcheck="false"
></m3e-masked-field>
```

Select part of the displayed value.

```html
<m3e-masked-field id="selection-field" label="Code" mask="000-00" value="12345"></m3e-masked-field>
<m3e-button id="select-prefix" variant="tonal">Select first digits</m3e-button>
```

```js
const selectionField = document.querySelector("#selection-field");
document.querySelector("#select-prefix").addEventListener("click", () => {
  selectionField.focus();
  selectionField.setSelectionRange(0, 3);
});
```

Submit raw and formatted values in a form.

```html
<form>
  <m3e-masked-field label="Raw submission" name="raw" mask="(000) 000-0000" value="5551234567" required>
  </m3e-masked-field>
  <m3e-masked-field
    label="Masked submission"
    name="masked"
    mask="(000) 000-0000"
    value="5551234567"
    value-format="masked"
    required
  ></m3e-masked-field>
  <m3e-button variant="filled" type="submit">Submit</m3e-button>
  <m3e-button type="reset">Reset</m3e-button>
</form>
```

Use `--md-sys-density-scale` to adjust the field's height.

```html
<m3e-masked-field label="Density -3" mask="000-00-0000" class="density-3"></m3e-masked-field>
<!-- Additional fields omitted for brevity -->
```

```css
.density-3 {
  --md-sys-density-scale: -3;
}
```

## 📖 Dynamic masks

Set `resolveMask` to select a mask from a proposed value before filtering. Existing mask literals are removed, but new
or pasted characters can include literals or characters the chosen mask rejects. The callback must be pure and return a
mask string. The selected mask is retained for the resulting value until the next edit or change to `mask`, `value`, or
`resolveMask`. Assign a new callback to reevaluate the current value. When unset, `mask` is used.

## 📖 API Reference

### ⚙️ Attributes

| Attribute              | Type                            | Default         | Description                                                 |
| ---------------------- | ------------------------------- | --------------- | ----------------------------------------------------------- |
| `mask`                 | `string`                        | `""`            | Pattern used to format and validate the value.              |
| `value`                | `string`                        | `""`            | Raw value. Characters not accepted by the mask are removed. |
| `value-format`         | `"raw" \| "masked"`             | `"raw"`         | Format submitted by the associated form.                    |
| `name`                 | `string`                        | `""`            | Name used in form submission.                               |
| `label`                | `string`                        | `""`            | Field label.                                                |
| `placeholder`          | `string`                        | `""`            | Text shown when the input is empty.                         |
| `autocomplete`         | `string`                        | `""`            | Native autocomplete hint.                                   |
| `inputmode`            | `string`                        | Browser default | Virtual keyboard hint.                                      |
| `enterkeyhint`         | `string`                        | Browser default | Virtual keyboard enter key hint.                            |
| `spellcheck`           | `"true" \| "false"`             | Browser default | Native spellchecking setting.                               |
| `required`             | `boolean`                       | `false`         | Require a value.                                            |
| `readonly`             | `boolean`                       | `false`         | Prevent editing while retaining focus and form submission.  |
| `disabled`             | `boolean`                       | `false`         | Disable editing, validation, and form submission.           |
| `variant`              | `"outlined" \| "filled"`        | `"outlined"`    | Form-field appearance.                                      |
| `float-label`          | `"auto" \| "always"`            | `"auto"`        | Whether the label floats always or only when needed.        |
| `hide-label`           | `boolean`                       | `false`         | Visually hide the label while keeping it accessible.        |
| `hide-required-marker` | `boolean`                       | `false`         | Hide the required marker.                                   |
| `hide-subscript`       | `"auto" \| "always" \| "never"` | `"auto"`        | Control hint and error visibility.                          |
| `hint-text`            | `string`                        | `""`            | Supporting text displayed when valid.                       |
| `error-text`           | `string`                        | `""`            | Text displayed when invalid.                                |
| `error`                | `boolean`                       | `false`         | Apply an error state to the field.                          |
| `prefix-text`          | `string`                        | `""`            | Text displayed before the input.                            |
| `suffix-text`          | `string`                        | `""`            | Text displayed after the input.                             |
| `clearable`            | `boolean`                       | `false`         | Show a clear button when editable and populated.            |
| `clear-label`          | `string`                        | `"Clear"`       | Accessible label for the clear button.                      |

### ⚙️ Properties

| Property      | Type                        | Description                           |
| ------------- | --------------------------- | ------------------------------------- |
| `resolveMask` | `(value: string) => string` | Selects a mask from a proposed value. |

### 🔔 Events

| Event         | Description                                                                   |
| ------------- | ----------------------------------------------------------------------------- |
| `beforeinput` | Dispatched before a user edit. Cancel the event to prevent a cancelable edit. |
| `input`       | Dispatched when the user edits the value or the field is cleared.             |
| `change`      | Dispatched when the input commits a value change.                             |
| `clear`       | Dispatched when the value is cleared.                                         |
| `invalid`     | Dispatched when constraint validation fails.                                  |
| `select`      | Dispatched when text is selected.                                             |

### 🧩 Slots

| Slot         | Description                       |
| ------------ | --------------------------------- |
| `prefix`     | Content before the input.         |
| `suffix`     | Content after the input.          |
| `clear-icon` | Overrides the default clear icon. |

### 🎛️ CSS Custom Properties

| Property                                      | Description                                           |
| --------------------------------------------- | ----------------------------------------------------- |
| `--m3e-form-field-font-size`                  | Font size for the form field container text.          |
| `--m3e-form-field-font-weight`                | Font weight for the form field container text.        |
| `--m3e-form-field-line-height`                | Line height for the form field container text.        |
| `--m3e-form-field-tracking`                   | Letter spacing for the form field container text.     |
| `--m3e-form-field-label-font-size`            | Font size for the floating label.                     |
| `--m3e-form-field-label-font-weight`          | Font weight for the floating label.                   |
| `--m3e-form-field-label-line-height`          | Line height for the floating label.                   |
| `--m3e-form-field-label-tracking`             | Letter spacing for the floating label.                |
| `--m3e-form-field-subscript-font-size`        | Font size for hint and error text.                    |
| `--m3e-form-field-subscript-font-weight`      | Font weight for hint and error text.                  |
| `--m3e-form-field-subscript-line-height`      | Line height for hint and error text.                  |
| `--m3e-form-field-subscript-tracking`         | Letter spacing for hint and error text.               |
| `--m3e-form-field-color`                      | Text color for the form field container.              |
| `--m3e-form-field-subscript-color`            | Color for hint and error text.                        |
| `--m3e-form-field-invalid-color`              | Color used when the control is invalid.               |
| `--m3e-form-field-focused-outline-color`      | Outline color when focused.                           |
| `--m3e-form-field-focused-color`              | Label color when focused.                             |
| `--m3e-form-field-outline-color`              | Outline color in the outlined variant.                |
| `--m3e-form-field-container-color`            | Background color in the filled variant.               |
| `--m3e-form-field-hover-container-color`      | Hover background color in the filled variant.         |
| `--m3e-form-field-width`                      | Width of the form field container.                    |
| `--m3e-form-field-icon-size`                  | Size of prefix, suffix, and action icons.             |
| `--m3e-form-field-prefix-text-trailing-space` | Space between prefix text and the control.            |
| `--m3e-form-field-suffix-text-leading-space`  | Space between the control and suffix text.            |
| `--m3e-outlined-form-field-container-shape`   | Corner radius for the outlined container.             |
| `--m3e-form-field-container-shape`            | Corner radius for the filled container.               |
| `--m3e-form-field-hover-container-opacity`    | Hover background opacity in the filled variant.       |
| `--m3e-form-field-disabled-color`             | Color for disabled text.                              |
| `--m3e-form-field-disabled-opacity`           | Opacity applied to disabled text.                     |
| `--m3e-form-field-disabled-container-color`   | Background color for the disabled container.          |
| `--m3e-form-field-disabled-container-opacity` | Opacity applied to the disabled container background. |
| `--m3e-icon-button-icon-color`                | Action button icon color.                             |
| `--m3e-icon-button-hover-icon-color`          | Action button icon color on hover.                    |
| `--m3e-icon-button-focus-icon-color`          | Action button icon color on focus.                    |
| `--m3e-icon-button-pressed-icon-color`        | Action button icon color when pressed.                |
