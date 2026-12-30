# @m3e/web/text-field

The `m3e-text-field` component combines a native text input with `m3e-form-field`, supports common text-based input types, and participates in form submission and constraint validation.

```ts
import "@m3e/web/text-field";
```

## 🗂️ Elements

- `m3e-text-field` — A single-line text field with integrated form-field presentation and validation.

## 🧪 Examples

Use `m3e-text-field` for single-line text input.

```html
<m3e-text-field label="Name" name="name" value="Ada"></m3e-text-field>
```

Set `variant` to `outlined` or `filled`.

```html
<m3e-text-field label="Outlined" placeholder="Enter a name"></m3e-text-field>
<!-- Additional variants omitted for brevity -->
```

Fields use the expressive appearance by default. Set `appearance="baseline"` to use the baseline treatment.

```html
<m3e-text-field label="Name" appearance="baseline"></m3e-text-field>
```

Set `type` to choose a native input type.

```html
<m3e-text-field label="Email" type="email" autocomplete="email"></m3e-text-field>
<!-- Additional types omitted for brevity -->
```

Use `password-toggle` to let users show or hide a password.

```html
<m3e-text-field label="Password" type="password" autocomplete="current-password" password-toggle></m3e-text-field>
```

Use `secret` to conceal sensitive content until it is revealed.

```html
<m3e-text-field
  label="Account number"
  value="0000 1234"
  secret
  secret-variant="none"
  secret-placeholder="●●●● 1234"
></m3e-text-field>
```

Generate a secret placeholder that follows the value.

```html
<m3e-text-field
  label="Account number"
  value="123456789"
  secret
  secret-variant="none"
  secret-mask="show-last"
></m3e-text-field>
```

`secret-mask` supports `none`, `full`, `show-first`, `show-last`, and `show-first-last`. Leading and trailing counts
default to 2 and 4 Unicode code points. Values too short to conceal at least one maskable character are fully masked.
`secret-mask-preserve-formatting` leaves non-letter, non-number, non-mark characters visible, including symbols that may
be sensitive. A value consisting only of such characters is fully masked. Use `secret-mask-fixed-length` with `full`
to hide the original length. Invalid mask names use `full`.

A nonempty `secret-placeholder` takes precedence over a pure `secretMaskFormatter` function, which takes precedence over
the built-in pattern. The formatter receives the displayed value and must return a string. With `secret-variant="none"`
and no explicit or generated placeholder, the value remains visible. Masking is visual presentation, not security.

Provide an indicator for on-demand loading.

```html
<m3e-text-field
  id="on-demand-account"
  label="Account number"
  secret
  secret-variant="none"
  secret-placeholder="●●●● 1234"
>
  <m3e-loading-indicator slot="secret-loading-indicator"></m3e-loading-indicator>
</m3e-text-field>
<p id="on-demand-status" role="status"></p>
```

Use a circular progress indicator instead.

```html
<m3e-text-field label="Account number" secret secret-placeholder="●●●● 1234">
  <m3e-circular-progress-indicator slot="secret-loading-indicator" indeterminate></m3e-circular-progress-indicator>
</m3e-text-field>
```

Set `placeholder` and `hint-text` to provide guidance. Use `hide-subscript="never"` to keep the hint visible.

```html
<m3e-text-field
  label="Username"
  placeholder="Choose a username"
  float-label="always"
  hint-text="Use at least 3 characters"
  minlength="3"
  hide-subscript="never"
></m3e-text-field>
```

Use `hide-label` to visually hide a label while keeping it accessible.

```html
<m3e-text-field label="Search" placeholder="Search" hide-label></m3e-text-field>
```

Use `required` and `error-text` to display a custom message when the field is invalid.

```html
<m3e-text-field
  label="Email"
  type="email"
  required
  hint-text="Enter your email address"
  error-text="Enter a valid email address"
></m3e-text-field>
<m3e-text-field label="Required without marker" required hide-required-marker></m3e-text-field>
```

Use `error` with `error-text` to apply a custom validity error manually.

```html
<m3e-text-field label="Username" value="taken" error error-text="This username is unavailable"></m3e-text-field>
```

Set `maxlength` to limit entry and display a character counter in the hint area. Use `hide-counter` to hide it.

```html
<m3e-text-field
  label="Display name"
  maxlength="30"
  hint-text="Shown on your profile"
  hide-subscript="never"
></m3e-text-field>
<m3e-text-field
  label="Short name"
  maxlength="30"
  hide-counter
  hint-text="Counter hidden"
  hide-subscript="never"
></m3e-text-field>
```

Use `clearable` to provide a clear button.

```html
<m3e-text-field label="Name" value="Ada" clearable clear-label="Clear name"></m3e-text-field>
<!-- Additional fields omitted for brevity -->
```

Use `prefix-text` and `suffix-text` for text and the `prefix` and `suffix` slots for other content.

```html
<m3e-text-field label="Website" prefix-text="https://" suffix-text=".com">
  <m3e-icon slot="prefix" name="language" aria-hidden="true"></m3e-icon>
</m3e-text-field>
```

Use `readonly` to prevent editing while retaining focus, or `disabled` to disable the field.

```html
<m3e-text-field label="Read-only" value="Example" readonly></m3e-text-field>
<m3e-text-field label="Disabled" value="Example" disabled></m3e-text-field>
```

Configure the virtual keyboard and spellchecking for the input.

```html
<m3e-text-field label="Code" inputmode="numeric" enterkeyhint="done" spellcheck="false"></m3e-text-field>
```

Select text programmatically.

```html
<m3e-text-field id="selection-field" label="Name" value="Ada Lovelace"></m3e-text-field>
<m3e-button id="select-first-name" variant="tonal">Select first name</m3e-button>
```

```js
const selectionField = document.querySelector("#selection-field");
document.querySelector("#select-first-name").addEventListener("click", () => {
  selectionField.focus();
  selectionField.setSelectionRange(0, 3);
});
```

Use a text field in a form.

```html
<form>
  <m3e-text-field label="Name" name="name" value="Ada" required clearable clear-label="Clear name"></m3e-text-field>
  <m3e-button variant="filled" type="submit">Submit</m3e-button>
  <m3e-button type="reset">Reset</m3e-button>
</form>
```

Set `--md-sys-density-scale` to adjust the field's density.

```html
<m3e-text-field label="Density -3" class="density-3"></m3e-text-field>
<!-- Additional fields omitted for brevity -->
```

```css
.density-3 {
  --md-sys-density-scale: -3;
}
```

## 📖 API Reference

This section details the attributes, events, slots, and CSS custom properties available for the `m3e-text-field` component.

### ⚙️ Attributes

| Attribute                         | Type                                                                      | Default           | Description                                                            |
| --------------------------------- | ------------------------------------------------------------------------- | ----------------- | ---------------------------------------------------------------------- |
| `label`                           | `string`                                                                  | `""`              | The label of the field.                                                |
| `name`                            | `string`                                                                  | `""`              | The name used when submitting the associated form.                     |
| `value`                           | `string`                                                                  | `""`              | The value of the field.                                                |
| `type`                            | `"text"` \| `"email"` \| `"password"` \| `"search"` \| `"tel"` \| `"url"` | `"text"`          | The native text input type.                                            |
| `variant`                         | `"outlined"` \| `"filled"`                                                | `"outlined"`      | The appearance variant of the field.                                   |
| `appearance`                      | `"baseline"` \| `"expressive"`                                            | `"expressive"`    | The visual treatment of the field.                                     |
| `placeholder`                     | `string`                                                                  | `""`              | Text displayed when the input is empty.                                |
| `autocomplete`                    | `string`                                                                  | `""`              | Native autocomplete hint, or empty to leave the input attribute unset. |
| `inputmode`                       | `string`                                                                  | Browser default   | The virtual keyboard hint forwarded to the input.                      |
| `enterkeyhint`                    | `string`                                                                  | Browser default   | The virtual keyboard enter key hint forwarded to the input.            |
| `spellcheck`                      | `"true"` \| `"false"`                                                     | Browser default   | The spellchecking setting forwarded to the input.                      |
| `required`                        | `boolean`                                                                 | `false`           | Whether a value is required.                                           |
| `readonly`                        | `boolean`                                                                 | `false`           | Whether the input is read-only.                                        |
| `disabled`                        | `boolean`                                                                 | `false`           | Whether the field is disabled.                                         |
| `minlength`                       | `number`                                                                  | `-1`              | Minimum input length, or a negative value to leave it unset.           |
| `maxlength`                       | `number`                                                                  | `-1`              | The maximum input length.                                              |
| `pattern`                         | `string`                                                                  | `""`              | The regular expression used to validate the input value.               |
| `float-label`                     | `"always"` \| `"auto"`                                                    | `"auto"`          | Whether the label floats always or only when needed.                   |
| `hide-label`                      | `boolean`                                                                 | `false`           | Visually hide the label while keeping it accessible.                   |
| `hide-required-marker`            | `boolean`                                                                 | `false`           | Whether the required marker is hidden.                                 |
| `hide-counter`                    | `boolean`                                                                 | `false`           | Whether the character counter is hidden.                               |
| `hide-subscript`                  | `"always"` \| `"auto"` \| `"never"`                                       | `"auto"`          | Whether hint and error content is hidden.                              |
| `hint-text`                       | `string`                                                                  | `""`              | The hint displayed when the input is valid.                            |
| `error-text`                      | `string`                                                                  | `""`              | The message displayed when the input is invalid.                       |
| `error`                           | `boolean`                                                                 | `false`           | Whether to apply `error-text` as a custom validity error.              |
| `prefix-text`                     | `string`                                                                  | `""`              | Text displayed before the input.                                       |
| `suffix-text`                     | `string`                                                                  | `""`              | Text displayed after the input.                                        |
| `clearable`                       | `boolean`                                                                 | `false`           | Whether the field presents a button to clear its value.                |
| `clear-label`                     | `string`                                                                  | `"Clear"`         | The accessible label of the clear button.                              |
| `password-toggle`                 | `boolean`                                                                 | `false`           | Whether a password field provides a visibility button.                 |
| `show-password-label`             | `string`                                                                  | `"Show password"` | The accessible label for showing the password.                         |
| `hide-password-label`             | `string`                                                                  | `"Hide password"` | The accessible label for hiding the password.                          |
| `secret`                          | `boolean`                                                                 | `false`           | Whether non-password content is visually concealed until revealed.     |
| `secret-variant`                  | `"blackout"` \| `"blur"` \| `"noise"` \| `"none"`                         | `"blackout"`      | The appearance of concealed content.                                   |
| `secret-placeholder`              | `string`                                                                  | `""`              | Safe replacement text displayed while concealed.                       |
| `secret-mask`                     | `"none" \| "full" \| "show-first" \| "show-last" \| "show-first-last"`    | `"none"`          | Generated placeholder pattern.                                         |
| `secret-mask-leading`             | `number`                                                                  | `2`               | Number of leading code points to show.                                 |
| `secret-mask-trailing`            | `number`                                                                  | `4`               | Number of trailing code points to show.                                |
| `secret-mask-preserve-formatting` | `boolean`                                                                 | `false`           | Leave non-letter, non-number, non-mark characters visible.             |
| `secret-mask-fixed-length`        | `number`                                                                  | `0`               | Fixed full-mask length, or zero to match the value.                    |
| `secret-revealed`                 | `boolean`                                                                 | `false`           | Whether secret content is revealed.                                    |
| `secret-conceal-on-blur`          | `boolean`                                                                 | `false`           | Conceal secret content when focus leaves the field.                    |
| `secret-loading`                  | `boolean`                                                                 | `false`           | Whether secret content is being loaded.                                |
| `show-secret-label`               | `string`                                                                  | `"Show secret"`   | The accessible label for revealing secret content.                     |
| `hide-secret-label`               | `string`                                                                  | `"Hide secret"`   | The accessible label for concealing secret content.                    |

### ⚙️ Properties

| Property              | Type                        | Description                               |
| --------------------- | --------------------------- | ----------------------------------------- |
| `secretMaskFormatter` | `(value: string) => string` | Generates a custom concealed placeholder. |

### 🔔 Events

| Event         | Description                                                                   |
| ------------- | ----------------------------------------------------------------------------- |
| `beforeinput` | Dispatched before a user edit. Cancel the event to prevent a cancelable edit. |
| `input`       | Dispatched when the user edits the value or the field is cleared.             |
| `change`      | Dispatched when the input commits a value change.                             |
| `clear`       | Dispatched when the value is cleared.                                         |
| `invalid`     | Dispatched when constraint validation fails.                                  |
| `select`      | Dispatched when text is selected.                                             |
| `revealing`   | A cancelable `Event` before secret content is revealed.                       |
| `revealed`    | An `Event` dispatched after secret content is revealed.                       |
| `concealed`   | An `Event` dispatched after secret content is concealed.                      |

### 🧩 Slots

| Slot                       | Description                                                       |
| -------------------------- | ----------------------------------------------------------------- |
| `prefix`                   | Renders content before the input.                                 |
| `suffix`                   | Renders content after the input.                                  |
| `clear-icon`               | Overrides the default clear icon.                                 |
| `show-password-icon`       | Overrides the icon used to show the password.                     |
| `hide-password-icon`       | Overrides the icon used to hide the password.                     |
| `show-secret-icon`         | Overrides the icon used to reveal secret content.                 |
| `hide-secret-icon`         | Overrides the icon used to conceal secret content.                |
| `secret-loading-indicator` | Renders in the visibility button while secret content is loading. |

### 🎛️ CSS Custom Properties

Set the form-field properties on the text field to style its internal form field.

| Property                                      | Description                                               |
| --------------------------------------------- | --------------------------------------------------------- |
| `--m3e-form-field-font-size`                  | Font size for the form field container text.              |
| `--m3e-form-field-font-weight`                | Font weight for the form field container text.            |
| `--m3e-form-field-line-height`                | Line height for the form field container text.            |
| `--m3e-form-field-tracking`                   | Letter spacing for the form field container text.         |
| `--m3e-form-field-label-font-size`            | Font size for the floating label.                         |
| `--m3e-form-field-label-font-weight`          | Font weight for the floating label.                       |
| `--m3e-form-field-label-line-height`          | Line height for the floating label.                       |
| `--m3e-form-field-label-tracking`             | Letter spacing for the floating label.                    |
| `--m3e-form-field-subscript-font-size`        | Font size for hint and error text.                        |
| `--m3e-form-field-subscript-font-weight`      | Font weight for hint and error text.                      |
| `--m3e-form-field-subscript-line-height`      | Line height for hint and error text.                      |
| `--m3e-form-field-subscript-tracking`         | Letter spacing for hint and error text.                   |
| `--m3e-form-field-color`                      | Text color for the form field container.                  |
| `--m3e-form-field-subscript-color`            | Color for hint and error text.                            |
| `--m3e-form-field-invalid-color`              | Color used when the control is invalid.                   |
| `--m3e-form-field-invalid-container-color`    | Filled expressive container color when invalid.           |
| `--m3e-form-field-invalid-state-layer-color`  | Expressive state layer color when invalid.                |
| `--m3e-form-field-focus-state-layer-color`    | Expressive state layer color when focused.                |
| `--m3e-form-field-focus-state-layer-opacity`  | Expressive state layer opacity when focused.              |
| `--m3e-form-field-focused-outline-color`      | Outline color when focused.                               |
| `--m3e-form-field-focused-color`              | Label color when focused.                                 |
| `--m3e-form-field-outline-color`              | Outline color in the outlined variant.                    |
| `--m3e-form-field-container-color`            | Background color in the filled variant.                   |
| `--m3e-form-field-hover-container-color`      | Hover state layer color.                                  |
| `--m3e-form-field-width`                      | Width of the form field container.                        |
| `--m3e-form-field-icon-size`                  | Size of prefix, suffix, and clear icons.                  |
| `--m3e-form-field-prefix-text-trailing-space` | Space between prefix text and the control.                |
| `--m3e-form-field-suffix-text-leading-space`  | Space between the control and suffix text.                |
| `--m3e-outlined-form-field-container-shape`   | Corner radius for the outlined container.                 |
| `--m3e-form-field-container-shape`            | Corner radius for the filled container.                   |
| `--m3e-form-field-hover-container-opacity`    | Hover state layer opacity.                                |
| `--m3e-form-field-disabled-color`             | Color for disabled text.                                  |
| `--m3e-form-field-disabled-opacity`           | Opacity for disabled text.                                |
| `--m3e-form-field-disabled-container-color`   | Background color for the disabled container.              |
| `--m3e-form-field-disabled-container-opacity` | Opacity for the disabled container background.            |
| `--m3e-icon-button-icon-color`                | Action button icon color.                                 |
| `--m3e-icon-button-hover-icon-color`          | Action button icon color on hover.                        |
| `--m3e-icon-button-focus-icon-color`          | Action button icon color on focus.                        |
| `--m3e-icon-button-pressed-icon-color`        | Action button icon color when pressed.                    |
| `--m3e-secret-blackout-color`                 | Color of the blackout overlay.                            |
| `--m3e-secret-blur-radius`                    | Blur radius applied to concealed content.                 |
| `--m3e-secret-noise-color`                    | Opaque background color beneath the static noise overlay. |
| `--m3e-secret-noise-texture-color`            | Color of the static noise texture.                        |
