# @m3e/web/dropdown

The `m3e-dropdown` component combines `m3e-select` with `m3e-form-field`, supports single and multiple
selection, and participates in form submission and validation.

```ts
import "@m3e/web/dropdown";
```

## 🗂️ Elements

- `m3e-dropdown` — A select with integrated form-field presentation.

## 🧪 Examples

Use `m3e-option` to provide choices.

```html
<m3e-dropdown label="Fruit" name="fruit" value="apple">
  <m3e-option value="apple">Apple</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-dropdown>
```

Use option icon slots to show icons in the list and selected value.

```html
<m3e-dropdown label="Location" value="home">
  <m3e-option value="home"><m3e-icon slot="icon" name="home"></m3e-icon>Home</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-dropdown>
<m3e-dropdown label="Locations" multi value="home,work">
  <m3e-option value="home"><m3e-icon slot="icon" name="home"></m3e-icon>Home</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-dropdown>
```

Selected icons are cloned from the option's markup. Use attributes for icon configuration, since property-only
changes are not copied. In the list, the selection indicator replaces the leading icon unless
`hide-selection-indicator` is set.

Set `variant` to `outlined` or `filled`.

```html
<m3e-dropdown label="Outlined" variant="outlined">
  <m3e-option value="apple">Apple</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-dropdown>
<!-- Additional variants omitted for brevity -->
```

Fields use the expressive appearance by default. Set `appearance="baseline"` to use the baseline treatment.

```html
<m3e-dropdown label="Fruit" appearance="baseline">
  <m3e-option value="apple">Apple</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-dropdown>
```

Use an empty option to let users return to an empty selection.

```html
<m3e-dropdown label="Favorite fruit">
  <m3e-option value="">None</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-dropdown>
```

Use `m3e-optgroup` to group related options.

```html
<m3e-dropdown label="Produce">
  <m3e-optgroup>
    <span slot="label">Fruit</span>
    <m3e-option value="apple">Apple</m3e-option>
    <!-- Additional items omitted for brevity -->
  </m3e-optgroup>
  <!-- Additional groups omitted for brevity -->
</m3e-dropdown>
```

Use `multi` and option-level `selected` attributes for initial selections.

```html
<m3e-dropdown label="Toppings" multi>
  <m3e-option value="cheese" selected>Extra cheese</m3e-option>
  <m3e-option value="mushroom" selected>Mushroom</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-dropdown>
```

Set `value` to a comma-separated list for multiple initial selections.

```html
<m3e-dropdown label="Toppings by value" multi value="cheese,mushroom">
  <m3e-option value="cheese">Extra cheese</m3e-option>
  <m3e-option value="mushroom">Mushroom</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-dropdown>
```

Use `hide-selection-indicator` to hide the single-selection indicator.

```html
<m3e-dropdown label="Fruit without indicator" value="apple" hide-selection-indicator>
  <!-- Items omitted for brevity -->
</m3e-dropdown>
```

Configure the floating label and supporting text.

```html
<m3e-dropdown label="Fruit" float-label="always"
  hint-text="Choose a favorite" hide-subscript="never">
  <!-- Items omitted for brevity -->
</m3e-dropdown>
```

Use `hide-label` to visually hide a label while keeping it accessible.

```html
<m3e-dropdown label="Favorite fruit" hide-label>
  <!-- Items omitted for brevity -->
</m3e-dropdown>
```

Use `required` for a required selection or `error` to apply a custom validity error.

```html
<m3e-dropdown label="Favorite fruit" required
  hint-text="Choose one" error-text="Choose a fruit">
  <m3e-option value="">None</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-dropdown>
<m3e-dropdown label="Delivery" value="express" error error-text="Express delivery is unavailable">
  <m3e-option value="express">Express</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-dropdown>
```

Use `clearable` to provide a clear button.

```html
<m3e-dropdown label="Fruit" value="apple" clearable clear-label="Clear fruit">
  <!-- Items omitted for brevity -->
</m3e-dropdown>
```

Use text adornments and the `prefix` and `suffix` slots for other content.

```html
<m3e-dropdown class="serving-dropdown" label="Serving" value="one" prefix-text="Per" suffix-text="/ day" clearable>
  <m3e-option value="one">One</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-dropdown>
<m3e-dropdown label="Meal">
  <m3e-icon slot="prefix" name="restaurant" aria-hidden="true"></m3e-icon>
  <!-- Items omitted for brevity -->
</m3e-dropdown>
```

```css
.serving-dropdown {
  --m3e-form-field-prefix-text-trailing-space: 4px;
}
```

Use `readonly` or `disabled` on the field, or disable individual options.

```html
<m3e-dropdown label="Read-only fruit" value="apple" readonly>
  <!-- Items omitted for brevity -->
</m3e-dropdown>
<m3e-dropdown label="Disabled fruit" value="apple" disabled>
  <!-- Items omitted for brevity -->
</m3e-dropdown>
<m3e-dropdown label="Unavailable fruit">
  <m3e-option value="apple" disabled>Apple</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-dropdown>
```

Customize no-data feedback with `no-data-label` and the `no-data` slot.

```html
<m3e-dropdown label="City" no-data-label="Choose a country first"></m3e-dropdown>
<m3e-dropdown label="Office" no-data-label="No offices available">
  <span slot="no-data">No offices are currently available.</span>
</m3e-dropdown>
```

Use a dropdown in a form.

```html
<form>
  <m3e-dropdown label="Toppings" name="topping" multi required>
    <m3e-option value="cheese" selected>Extra cheese</m3e-option>
    <!-- Additional items omitted for brevity -->
  </m3e-dropdown>
  <m3e-button variant="filled" type="submit">Submit</m3e-button>
  <m3e-button type="reset">Reset</m3e-button>
</form>
```

The dropdown panel inherits CSS custom properties from the field.

Use `--md-sys-density-scale` to adjust the field and dropdown density.

```html
<m3e-dropdown label="Density -3" class="density-3">
  <!-- Items omitted for brevity -->
</m3e-dropdown>
<!-- Additional fields omitted for brevity -->
```

```css
.density-3 {
  --md-sys-density-scale: -3;
}
```

## 📖 API Reference

### ⚙️ Attributes

| Attribute                  | Type      | Default        | Description                                                               |
| -------------------------- | --------- | -------------- | ------------------------------------------------------------------------- |
| `value`                    | `string`  |                | The selected value(s).                                                    |
| `multi`                    | `boolean` | `false`        | Whether multiple options can be selected.                                 |
| `name`                     | `string`  | `""`           | The name that identifies the element when submitting the associated form. |
| `required`                 | `boolean` | `false`        | Whether a value is required for the element.                              |
| `readonly`                 | `boolean` | `false`        | Whether the element is read-only.                                         |
| `disabled`                 | `boolean` | `false`        | Whether the element is disabled.                                          |
| `label`                    | `string`  | `""`           | The label of the field.                                                   |
| `variant`                  | `string`  | `"outlined"`   | The appearance variant of the field.                                      |
| `appearance`               | `"baseline"` \| `"expressive"` | `"expressive"` | The visual treatment of the field.                          |
| `hide-label`               | `boolean` | `false`        | Whether the label is visually hidden.                                     |
| `hide-required-marker`     | `boolean` | `false`        | Whether the required marker is hidden.                                    |
| `hide-subscript`           | `string`  | `"auto"`       | Whether subscript content is hidden.                                      |
| `float-label`              | `string`  | `"auto"`       | Whether the label floats always or only when necessary.                   |
| `prefix-text`              | `string`  | `""`           | Text rendered before the control.                                         |
| `suffix-text`              | `string`  | `""`           | Text rendered after the select arrow.                                     |
| `hint-text`                | `string`  | `""`           | Hint text displayed when the control is valid.                            |
| `error-text`               | `string`  | `""`           | Error text displayed when the control is invalid.                         |
| `error`                    | `boolean` | `false`        | Whether to apply error text as a custom validity error.                   |
| `clearable`                | `boolean` | `false`        | Whether the field presents a button to clear its value.                   |
| `clear-label`              | `string`  | `"Clear"`      | The accessible label of the clear button.                                 |
| `hide-selection-indicator` | `boolean` | `false`        | Whether to hide the selection indicator for single selection.             |
| `hide-no-data`             | `boolean` | `false`        | Whether to hide the menu when there are no options.                       |
| `no-data-label`            | `string`  | `"No options"` | The text announced and presented when there are no options.               |

### 🔔 Events

| Event         | Description                                       |
| ------------- | ------------------------------------------------- |
| `beforeinput` | Dispatched before the selected state changes.     |
| `input`       | Dispatched when the selected state changes.       |
| `change`      | Dispatched when the selected state changes.       |
| `clear`       | Dispatched when the field is cleared.             |
| `invalid`     | Dispatched when validation fails.                 |
| `toggle`      | Dispatched when the options menu opens or closes. |

### 🧩 Slots

| Slot         | Description                              |
| ------------ | ---------------------------------------- |
| _(default)_  | Options and option groups.               |
| `label`      | Overrides the label text.                |
| `prefix`     | Content before the control.              |
| `suffix`     | Content after the control.               |
| `clear-icon` | Overrides the clear icon.                |
| `hint`       | Overrides the hint text.                 |
| `no-data`    | Content shown when there are no options. |

### 🎛️ CSS Custom Properties

| Property                                      | Description                                          |
| --------------------------------------------- | ---------------------------------------------------- |
| `--m3e-form-field-font-size`                  | Font size for the form field container text.         |
| `--m3e-form-field-font-weight`                | Font weight for the form field container text.       |
| `--m3e-form-field-line-height`                | Line height for the form field container text.       |
| `--m3e-form-field-tracking`                   | Letter spacing for the form field container text.    |
| `--m3e-form-field-label-font-size`            | Font size for the floating label.                    |
| `--m3e-form-field-label-font-weight`          | Font weight for the floating label.                  |
| `--m3e-form-field-label-line-height`          | Line height for the floating label.                  |
| `--m3e-form-field-label-tracking`             | Letter spacing for the floating label.               |
| `--m3e-form-field-subscript-font-size`        | Font size for hint and error text.                   |
| `--m3e-form-field-subscript-font-weight`      | Font weight for hint and error text.                 |
| `--m3e-form-field-subscript-line-height`      | Line height for hint and error text.                 |
| `--m3e-form-field-subscript-tracking`         | Letter spacing for hint and error text.              |
| `--m3e-form-field-color`                      | Text color for the form field container.             |
| `--m3e-form-field-subscript-color`            | Color for hint and error text.                       |
| `--m3e-form-field-invalid-color`              | Color used when the control is invalid.              |
| `--m3e-form-field-invalid-container-color`    | Filled expressive container color when invalid.      |
| `--m3e-form-field-invalid-state-layer-color`  | Expressive state layer color when invalid.           |
| `--m3e-form-field-focus-state-layer-color`    | Expressive state layer color when focused.           |
| `--m3e-form-field-focus-state-layer-opacity`  | Expressive state layer opacity when focused.         |
| `--m3e-form-field-focused-outline-color`      | Outline color when focused.                          |
| `--m3e-form-field-focused-color`              | Label color when focused.                            |
| `--m3e-form-field-outline-color`              | Outline color in the outlined variant.               |
| `--m3e-form-field-container-color`            | Background color in the filled variant.              |
| `--m3e-form-field-hover-container-color`      | Hover state layer color.                             |
| `--m3e-form-field-width`                      | Width of the form field container.                   |
| `--m3e-form-field-icon-size`                  | Size of prefix, suffix, and clear icons.             |
| `--m3e-form-field-prefix-text-trailing-space` | Space between prefix text and the control.           |
| `--m3e-form-field-suffix-text-leading-space`  | Space between the control and suffix text.           |
| `--m3e-outlined-form-field-container-shape`   | Corner radius for the outlined container.            |
| `--m3e-form-field-container-shape`            | Corner radius for the filled container.              |
| `--m3e-form-field-hover-container-opacity`    | Hover state layer opacity.                           |
| `--m3e-form-field-disabled-color`             | Color for disabled text.                             |
| `--m3e-form-field-disabled-opacity`           | Opacity for disabled text.                           |
| `--m3e-form-field-disabled-container-color`   | Background color for the disabled container.         |
| `--m3e-form-field-disabled-container-opacity` | Opacity for the disabled container background.       |
| `--m3e-select-container-shape`               | The corner radius of the select container.           |
| `--m3e-select-disabled-color`                 | The text color when the select is disabled.          |
| `--m3e-select-disabled-color-opacity`         | The opacity level applied to the disabled text color. |
| `--m3e-select-icon-size`                      | The size of the dropdown arrow icon.                 |
| `--m3e-icon-button-icon-color`                | Clear button icon color.                             |
| `--m3e-icon-button-hover-icon-color`          | Clear button icon color on hover.                    |
| `--m3e-icon-button-focus-icon-color`          | Clear button icon color on focus.                    |
| `--m3e-icon-button-pressed-icon-color`        | Clear button icon color when pressed.                |
