# @m3e/web/number-field

The `m3e-number-field` component combines a native input with `m3e-form-field`, provides step controls, supports locale-aware formatting, and participates in form submission and constraint validation.

The field owns numeric editing and formatting. Labels and descriptions are associated with its native input; the field submits one canonical numeric value, independently of the displayed formatting.

```ts
import "@m3e/web/number-field";
```

## 🗂️ Elements

- `m3e-number-field` — A numeric field with integrated form-field presentation and step controls.

## 🧪 Examples

Set a label and an initial value.

```html
<m3e-number-field label="Quantity" value="2"></m3e-number-field>
```

Use `secret` to conceal sensitive content until it is revealed.

```html
<m3e-number-field
  label="Account balance"
  value="1234.5"
  step="any"
  secret
  secret-variant="none"
  secret-placeholder="●●●●.●●"
></m3e-number-field>
```

Generate a secret placeholder from the displayed value.

```html
<m3e-number-field
  label="Account balance"
  value="1234.5"
  grouping="auto"
  step="any"
  secret
  secret-variant="none"
  secret-mask="full"
  secret-mask-preserve-formatting
></m3e-number-field>
```

Secret mode is visual presentation, not a security boundary. It does not change the value, form submission, or
validation. The input and step buttons cannot be used while concealed. The visibility button remains available when
read-only and is omitted when disabled. Applications must authorize access before supplying protected values.
Generated placeholders use the input's displayed value, including locale formatting and incomplete formatted entries.
Native number inputs may not expose incomplete entry text. A nonempty `secret-placeholder` takes precedence over
`secretMaskFormatter`, which takes precedence over `secret-mask`. With `secret-variant="none"` and no replacement,
the value remains visible.

Set `variant` to `outlined` or `filled`.

```html
<m3e-number-field label="Outlined" placeholder="Enter a quantity"></m3e-number-field>
<!-- Additional variants omitted for brevity -->
```

Fields use the expressive appearance by default. Set `appearance="baseline"` to use the baseline treatment.

```html
<m3e-number-field label="Quantity" appearance="baseline"></m3e-number-field>
```

Use `min` and `max` to set the value bounds. `step` sets the interval between valid values and how much the step
buttons and Up and Down Arrow keys change the value. For example, with `min="0"` and `step="2"`, valid values include
0, 2, 4, and so on. If omitted, `step` defaults to `1`.

```html
<m3e-number-field label="Quantity" value="2" min="0" max="10" step="2"></m3e-number-field>
```

Use `step="any"` to allow decimal values without a step constraint. The step buttons use the configured step, or `1`
when `step` is `any`.

```html
<m3e-number-field label="Amount" prefix-text="$" step="any" value="12.5"></m3e-number-field>
```

Use `precision` to limit fractional digits and `min-fraction-digits` to control displayed trailing zeros.
An editable field commits a rounded value on blur. Step controls are disabled when the next step cannot satisfy
precision and bounds. Use `step="any"` to allow values without a step constraint.

```html
<m3e-number-field label="Amount" step="any" precision="2" min-fraction-digits="2" value="12.5"></m3e-number-field>
```

Use `grouping` to format a value while displaying and editing it. The field submits the numeric value.

```html
<m3e-number-field
  label="Amount"
  grouping="auto"
  step="any"
  min-fraction-digits="2"
  name="amount"
  value="1234.5"
></m3e-number-field>
```

Override the locale's grouping and decimal separators.

```html
<m3e-number-field
  label="Amount"
  grouping="always"
  group-separator="_"
  decimal-separator="."
  step="any"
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
<m3e-number-field label="Required without marker" required hide-required-marker></m3e-number-field>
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
<m3e-number-field label="Price" prefix-text="$" suffix-text="USD" step="any" value="12.5"></m3e-number-field>
```

Use `readonly` or `disabled` to control interaction.

```html
<m3e-number-field label="Read-only" value="2" readonly></m3e-number-field>
<m3e-number-field label="Disabled" value="2" disabled></m3e-number-field>
```

Use `required`, `error-text`, and `clearable` in a form.

```html
<form>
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
</form>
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

| Attribute                         | Type                                                                           | Default         | Description                                                                    |
| --------------------------------- | ------------------------------------------------------------------------------ | --------------- | ------------------------------------------------------------------------------ |
| `value`                           | `number \| null`                                                               | `null`          | Numeric value, or `null` when empty or incomplete.                             |
| `min`                             | `number \| null`                                                               | `null`          | Minimum allowed number.                                                        |
| `max`                             | `number \| null`                                                               | `null`          | Maximum allowed number.                                                        |
| `step`                            | `number` \| `"any"`                                                            | `1`             | Positive step interval, or `"any"` to allow any decimal value.                 |
| `grouping`                        | `"none"` \| `"auto"` \| `"always"`                                             | `"none"`        | No grouping, locale-preferred grouping, or grouping whenever possible.         |
| `group-separator`                 | `string`                                                                       | `""`            | Custom single-character grouping separator.                                    |
| `decimal-separator`               | `string`                                                                       | `"default"`     | Decimal separator, or `"default"` to use the locale separator.                 |
| `precision`                       | `number` \| `null`                                                             | `null`          | Maximum fractional digits accepted while editing; `null` is unrestricted.      |
| `min-fraction-digits`             | `number` \| `null`                                                             | `null`          | Minimum fractional digits displayed; capped by `precision` when set.           |
| `label`                           | `string`                                                                       | `""`            | Field label.                                                                   |
| `name`                            | `string`                                                                       | `""`            | Name used in form submission.                                                  |
| `placeholder`                     | `string`                                                                       | `""`            | Text shown when the input is empty.                                            |
| `autocomplete`                    | `string`                                                                       | `""`            | Native autocomplete hint.                                                      |
| `inputmode`                       | `string`                                                                       | Browser default | Virtual keyboard hint.                                                         |
| `enterkeyhint`                    | `string`                                                                       | Browser default | Virtual keyboard enter key hint.                                               |
| `required`                        | `boolean`                                                                      | `false`         | Require a value.                                                               |
| `readonly`                        | `boolean`                                                                      | `false`         | Prevent editing while retaining focus and form submission.                     |
| `disabled`                        | `boolean`                                                                      | `false`         | Disable editing, validation, and form submission.                              |
| `secret`                          | `boolean`                                                                      | `false`         | Conceal content until revealed.                                                |
| `secret-variant`                  | `"blackout"` \| `"blur"` \| `"noise"` \| `"none"`                              | `"blackout"`    | Concealed appearance.                                                          |
| `secret-placeholder`              | `string`                                                                       | `""`            | Safe replacement text displayed while concealed.                               |
| `secret-mask`                     | `"none"` \| `"full"` \| `"show-first"` \| `"show-last"` \| `"show-first-last"` | `"none"`        | Generated placeholder pattern.                                                 |
| `secret-mask-leading`             | `number`                                                                       | `2`             | Number of leading characters to show.                                          |
| `secret-mask-trailing`            | `number`                                                                       | `4`             | Number of trailing characters to show.                                         |
| `secret-mask-preserve-formatting` | `boolean`                                                                      | `false`         | Keep non-letter, non-number, non-mark characters visible.                      |
| `secret-mask-fixed-length`        | `number`                                                                       | `0`             | Fixed full-mask length, or zero to match the displayed value.                  |
| `secret-revealed`                 | `boolean`                                                                      | `false`         | Whether secret content is revealed.                                            |
| `secret-conceal-on-blur`          | `boolean`                                                                      | `false`         | Conceal secret content when focus leaves the field.                            |
| `secret-loading`                  | `boolean`                                                                      | `false`         | Whether secret content is loading.                                             |
| `show-secret-label`               | `string`                                                                       | `"Show secret"` | Accessible label for revealing content.                                        |
| `hide-secret-label`               | `string`                                                                       | `"Hide secret"` | Accessible label for concealing content.                                       |
| `variant`                         | `"outlined"` \| `"filled"`                                                     | `"outlined"`    | Form-field appearance.                                                         |
| `appearance`                      | `"baseline"` \| `"expressive"`                                                 | `"expressive"`  | Visual treatment of the field.                                                 |
| `float-label`                     | `"auto"` \| `"always"`                                                         | `"auto"`        | Whether the label floats always or only when needed.                           |
| `hide-label`                      | `boolean`                                                                      | `false`         | Visually hide the label while keeping it accessible.                           |
| `hide-required-marker`            | `boolean`                                                                      | `false`         | Hide the required marker.                                                      |
| `hide-subscript`                  | `"auto"` \| `"always"` \| `"never"`                                            | `"auto"`        | Control hint and error visibility.                                             |
| `hint-text`                       | `string`                                                                       | `""`            | Supporting text displayed when valid.                                          |
| `error-text`                      | `string`                                                                       | `""`            | Text displayed when invalid.                                                   |
| `error`                           | `boolean`                                                                      | `false`         | Apply `error-text` as a custom validity error.                                 |
| `prefix-text`                     | `string`                                                                       | `""`            | Text displayed before the input.                                               |
| `suffix-text`                     | `string`                                                                       | `""`            | Text displayed after the input.                                                |
| `clearable`                       | `boolean`                                                                      | `false`         | Show a clear button when editable and populated, including incomplete entries. |
| `clear-label`                     | `string`                                                                       | `"Clear"`       | Accessible label for the clear button.                                         |
| `decrement-label`                 | `string`                                                                       | `"Decrease"`    | Accessible label for the decrement button.                                     |
| `increment-label`                 | `string`                                                                       | `"Increase"`    | Accessible label for the increment button.                                     |

### Properties

| Property              | Type                        | Description                                                                  |
| --------------------- | --------------------------- | ---------------------------------------------------------------------------- |
| `secretMaskFormatter` | `(value: string) => string` | Pure function that formats a concealed placeholder from the displayed value. |

### 🧩 Slots

| Slot                       | Description                                 |
| -------------------------- | ------------------------------------------- |
| `prefix`                   | Content before the input.                   |
| `suffix`                   | Content after the input.                    |
| `clear-icon`               | Overrides the clear button icon.            |
| `decrement-icon`           | Overrides the decrement button icon.        |
| `increment-icon`           | Overrides the increment button icon.        |
| `show-secret-icon`         | Overrides the reveal icon.                  |
| `hide-secret-icon`         | Overrides the conceal icon.                 |
| `secret-loading-indicator` | Replaces the visibility icon while loading. |

### 🔔 Events

| Event         | Description                                                                     |
| ------------- | ------------------------------------------------------------------------------- |
| `beforeinput` | Dispatched before a user edit or step; canceling it prevents a cancelable edit. |
| `input`       | Dispatched when the user edits, steps, or clears the field.                     |
| `change`      | Dispatched when the input commits a value change or a step button is activated. |
| `clear`       | Dispatched when the value is cleared, following `input`.                        |
| `invalid`     | Dispatched when constraint validation fails.                                    |
| `select`      | Dispatched when text is selected.                                               |
| `revealing`   | A cancelable `Event` before secret content is revealed.                         |
| `revealed`    | An `Event` dispatched after secret content is revealed.                         |
| `concealed`   | An `Event` dispatched after secret content is concealed.                        |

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
| `--m3e-form-field-invalid-container-color`    | Filled expressive container color when invalid.   |
| `--m3e-form-field-invalid-state-layer-color`  | Expressive state layer color when invalid.        |
| `--m3e-form-field-focus-state-layer-color`    | Expressive state layer color when focused.        |
| `--m3e-form-field-focus-state-layer-opacity`  | Expressive state layer opacity when focused.      |
| `--m3e-form-field-focused-outline-color`      | Outline color when focused.                       |
| `--m3e-form-field-focused-color`              | Label color when focused.                         |
| `--m3e-form-field-outline-color`              | Outline color in the outlined variant.            |
| `--m3e-form-field-container-color`            | Background color in the filled variant.           |
| `--m3e-form-field-hover-container-color`      | Hover state layer color.                          |
| `--m3e-form-field-width`                      | Width of the form field container.                |
| `--m3e-form-field-icon-size`                  | Size of prefix, suffix, and action icons.         |
| `--m3e-form-field-prefix-text-trailing-space` | Space between prefix text and the control.        |
| `--m3e-form-field-suffix-text-leading-space`  | Space between the control and suffix text.        |
| `--m3e-outlined-form-field-container-shape`   | Corner radius for the outlined container.         |
| `--m3e-form-field-container-shape`            | Corner radius for the filled container.           |
| `--m3e-form-field-hover-container-opacity`    | Hover state layer opacity.                        |
| `--m3e-form-field-disabled-color`             | Color for disabled text.                          |
| `--m3e-form-field-disabled-opacity`           | Opacity for disabled text.                        |
| `--m3e-form-field-disabled-container-color`   | Background color for the disabled container.      |
| `--m3e-form-field-disabled-container-opacity` | Opacity for the disabled container background.    |
| `--m3e-icon-button-icon-color`                | Action button icon color.                         |
| `--m3e-icon-button-hover-icon-color`          | Action button icon color on hover.                |
| `--m3e-icon-button-focus-icon-color`          | Action button icon color on focus.                |
| `--m3e-icon-button-pressed-icon-color`        | Action button icon color when pressed.            |
| `--m3e-secret-blackout-color`                 | Color of the blackout overlay.                    |
| `--m3e-secret-blur-radius`                    | Blur radius applied to concealed content.         |
| `--m3e-secret-noise-color`                    | Opaque background beneath the noise overlay.      |
| `--m3e-secret-noise-texture-color`            | Color of the static noise texture.                |
