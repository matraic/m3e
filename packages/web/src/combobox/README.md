# @m3e/web/combobox

The `m3e-combobox` component combines `m3e-form-field` with `m3e-autocomplete`
and an optional `m3e-input-chip-set`.
It supports free text or required option selection and participates in form submission and validation.
In multiple mode, adornments and the clear button align with the first chip row.

```ts
import "@m3e/web/combobox";
```

## Elements

- `m3e-combobox` - An autocomplete field with integrated form-field presentation.

## Examples

Enter text or select a single option.

```html
<m3e-combobox label="Fruit" name="fruit" value="apple">
  <m3e-option value="apple">Apple</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-combobox>
```

Set `variant` to `outlined` or `filled`.

```html
<m3e-combobox label="Outlined">
  <!-- Items omitted for brevity -->
</m3e-combobox>
<m3e-combobox label="Filled" variant="filled">
  <!-- Items omitted for brevity -->
</m3e-combobox>
```

Fields use the expressive appearance by default. Set `appearance="baseline"` to use the baseline treatment.

```html
<m3e-combobox label="Fruit" appearance="baseline">
  <m3e-option value="apple">Apple</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-combobox>
```

Use `require-selection` to discard unmatched text on commit.

```html
<m3e-combobox label="Fruit" require-selection>
  <m3e-option value="apple">Apple</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-combobox>
```

Use `multi` to display selected options and committed text as chips.

```html
<m3e-combobox label="Tags" name="tags" multi>
  <m3e-option value="design">Design</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-combobox>
```

Use option icons in selected chips.

```html
<m3e-combobox label="Locations" multi value="home,work">
  <m3e-option value="home"><m3e-icon slot="icon" name="home"></m3e-icon>Home</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-combobox>
```

Selected chip icons are cloned from option markup. Configure icons with attributes rather than properties.

Use `max-chips` to limit visible chips while the field is unfocused.

```html
<m3e-combobox label="Tags" multi max-chips="1" value="design,motion">
  <m3e-option value="design">Design</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-combobox>
```

Use `m3e-optgroup` to group options under a label.

```html
<m3e-combobox label="Produce" require-selection>
  <m3e-optgroup>
    <span slot="label">Fruit</span>
    <m3e-option value="apple">Apple</m3e-option>
    <!-- Additional items omitted for brevity -->
  </m3e-optgroup>
  <!-- Additional groups omitted for brevity -->
</m3e-combobox>
```

Set `filter` to choose how suggestions match the entered text.

```html
<m3e-combobox label="Fruit" filter="starts-with">
  <m3e-option value="apple">Apple</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-combobox>
```

Assign a function to `filter` for custom matching.

```html
<m3e-combobox id="custom-filter" label="Fruit by value">
  <m3e-option value="apple">Apple</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-combobox>
```

```js
const customFilter = document.querySelector("#custom-filter");
customFilter.filter = (option, term) => option.value.toLocaleLowerCase().startsWith(term.toLocaleLowerCase());
```

Use `auto-activate` to activate the first matching option.

```html
<m3e-combobox label="Fruit" auto-activate>
  <m3e-option value="apple">Apple</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-combobox>
```

Listen for `query` to load options and customize loading and no-data feedback.

```html
<m3e-combobox
  id="lazy-fruit"
  label="Search fruit"
  filter="none"
  loading-label="Searching fruit"
  no-data-label="No fruit found"
>
  <span slot="loading">Searching for fruit...</span>
  <span slot="no-data">Try another fruit.</span>
</m3e-combobox>
```

```js
const lazy = document.querySelector("#lazy-fruit");
const fruit = ["Apple", "Pear", "Orange"];
let timer;

lazy.addEventListener("query", (e) => {
  clearTimeout(timer);
  lazy.querySelectorAll("m3e-option").forEach((option) => option.remove());
  lazy.loading = true;
  const term = e.detail.term.trim().toLocaleLowerCase();
  timer = setTimeout(() => {
    fruit
      .filter((name) => name.toLocaleLowerCase().includes(term))
      .forEach((name) => {
        const option = document.createElement("m3e-option");
        option.textContent = name;
        lazy.append(option);
      });
    lazy.loading = false;
  }, 600);
});
```

Use `float-label` and `hint-text` to configure the label and supporting text.

```html
<m3e-combobox
  label="Fruit"
  placeholder="Choose a fruit"
  hint-text="Choose your favorite"
  float-label="always"
  hide-subscript="never"
>
  <m3e-option value="apple">Apple</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-combobox>
```

Use `hide-label` to visually hide a label while keeping it accessible.

```html
<m3e-combobox label="Fruit" placeholder="Choose a fruit" hide-label>
  <m3e-option value="apple">Apple</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-combobox>
```

Use `required` for a required value or `error` to apply a custom validity error.

```html
<m3e-combobox label="Fruit" required error-text="Choose a fruit">
  <m3e-option value="apple">Apple</m3e-option>
  <m3e-option value="pear">Pear</m3e-option>
</m3e-combobox>
<m3e-combobox label="Tag" value="unavailable" error error-text="This tag is unavailable"> </m3e-combobox>
```

Use `clearable` to provide a clear button.

```html
<m3e-combobox label="Fruit" value="apple" clearable clear-label="Clear fruit">
  <m3e-option value="apple">Apple</m3e-option>
  <!-- Additional items omitted for brevity -->
  <m3e-icon slot="clear-icon" name="close"></m3e-icon>
</m3e-combobox>
```

Use `prefix-text` and `suffix-text` for text adornments.

```html
<m3e-combobox label="Serving unit" value="cup" prefix-text="Per" suffix-text="/ day" clearable>
  <m3e-option value="cup">Cup</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-combobox>
```

Combine text adornments with wrapping chips and chip overflow.

```html
<m3e-combobox
  class="chip-adornments"
  label="Tags"
  multi
  clearable
  prefix-text="Tags:"
  suffix-text="selected"
  value="design,motion,accessibility,typography,color,layout,icons,interaction"
>
  <m3e-option value="design">Design</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-combobox>

<m3e-combobox
  class="chip-adornments"
  label="Tags with overflow"
  multi
  clearable
  max-chips="3"
  prefix-text="Tags:"
  suffix-text="selected"
  value="design,motion,accessibility,typography,color,layout,icons,interaction"
>
  <!-- Items omitted for brevity -->
</m3e-combobox>
```

```css
.chip-adornments {
  --m3e-form-field-width: 100%;
  --m3e-form-field-prefix-text-trailing-space: 4px;
  --m3e-form-field-suffix-text-leading-space: 4px;
}
```

Use `readonly` or `disabled` on the field, or disable individual options.

```html
<m3e-combobox label="Read-only" multi readonly value="design">
  <m3e-option value="design">Design</m3e-option>
</m3e-combobox>
<m3e-combobox label="Disabled" disabled value="apple">
  <m3e-option value="apple">Apple</m3e-option>
</m3e-combobox>
<m3e-combobox label="Unavailable fruit" require-selection>
  <m3e-option value="apple" disabled>Apple</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-combobox>
```

Configure text entry hints and length constraints.

```html
<m3e-combobox
  label="Code"
  inputmode="text"
  enterkeyhint="done"
  spellcheck="false"
  autocapitalize="characters"
  minlength="3"
  maxlength="12"
></m3e-combobox>
```

Use a combobox in a form.

```html
<form>
  <m3e-combobox label="Tags" name="tags" multi required value="design" error-text="Choose at least one tag">
    <m3e-option value="design">Design</m3e-option>
    <!-- Additional items omitted for brevity -->
  </m3e-combobox>
  <m3e-button variant="filled" type="submit">Submit</m3e-button>
  <m3e-button type="reset">Reset</m3e-button>
</form>
```

Use `--md-sys-density-scale` to adjust the field and dropdown density.

```html
<m3e-combobox label="Fruit" class="density-3">
  <m3e-option value="apple">Apple</m3e-option>
  <!-- Additional items omitted for brevity -->
</m3e-combobox>
```

```css
.density-3 {
  --md-sys-density-scale: -3;
}
```

## API Reference

### m3e-combobox

#### Attributes

| Attribute                  | Type                                                   | Default        | Description                                                                            |
| -------------------------- | ------------------------------------------------------ | -------------- | -------------------------------------------------------------------------------------- |
| `multi`                    | `boolean`                                              | `false`        | Whether multiple values can be selected.                                               |
| `require-selection`        | `boolean`                                              | `false`        | Whether the user is required to make a selection.                                      |
| `value`                    | `string`                                               |                | Selected value, or comma-separated values in multiple mode.                            |
| `name`                     | `string`                                               | `""`           | Name used for form submission.                                                         |
| `disabled`                 | `boolean`                                              | `false`        | Whether the field is disabled.                                                         |
| `readonly`                 | `boolean`                                              | `false`        | Whether editing and selection are prevented.                                           |
| `required`                 | `boolean`                                              | `false`        | Whether at least one nonempty value is required.                                       |
| `placeholder`              | `string`                                               | `""`           | Placeholder text for the editor.                                                       |
| `clearable`                | `boolean`                                              | `false`        | Whether to present a clear button when nonempty.                                       |
| `clear-label`              | `string`                                               | `"Clear"`      | Accessible label of the clear button.                                                  |
| `max-chips`                | `number`                                               |                | Maximum visible chips while unfocused; omitted means no limit.                         |
| `inputmode`                | `string`                                               |                | Native editor virtual keyboard hint.                                                   |
| `enterkeyhint`             | `string`                                               |                | Native editor enter key hint.                                                          |
| `spellcheck`               | `"true" \| "false" \| ""`                              |                | Native editor spellchecking setting.                                                   |
| `autocapitalize`           | `string`                                               |                | Native editor capitalization hint.                                                     |
| `minlength`                | `number`                                               | `-1`           | Minimum typed entry length; negative means unset.                                      |
| `maxlength`                | `number`                                               | `-1`           | Maximum typed entry length; negative means unset.                                      |
| `label`                    | `string`                                               | `""`           | Label of the field.                                                                    |
| `variant`                  | `"outlined" \| "filled"`                               | `"outlined"`   | Appearance of the field.                                                               |
| `appearance`               | `"baseline"` \| `"expressive"`                         | `"expressive"` | Visual treatment of the field.                                                         |
| `hide-label`               | `boolean`                                              | `false`        | Whether the label is visually hidden.                                                  |
| `hide-required-marker`     | `boolean`                                              | `false`        | Whether the required marker is hidden.                                                 |
| `hide-subscript`           | `"auto" \| "always" \| "never"`                        | `"auto"`       | When subscript content is hidden.                                                      |
| `float-label`              | `"auto" \| "always"`                                   | `"auto"`       | When the label floats.                                                                 |
| `hint-text`                | `string`                                               | `""`           | Hint displayed when valid.                                                             |
| `error-text`               | `string`                                               | `""`           | Message displayed when invalid.                                                        |
| `error`                    | `boolean`                                              | `false`        | Whether to apply error text as a custom validity error.                                |
| `prefix-text`              | `string`                                               | `""`           | Text before the control.                                                               |
| `suffix-text`              | `string`                                               | `""`           | Text after the control.                                                                |
| `hide-selection-indicator` | `boolean`                                              | `false`        | Whether the selection indicator is hidden.                                             |
| `auto-activate`            | `boolean`                                              | `false`        | Whether the first matching option is activated automatically.                          |
| `case-sensitive`           | `boolean`                                              | `false`        | Whether filtering is case sensitive.                                                   |
| `filter`                   | `"contains" \| "starts-with" \| "ends-with" \| "none"` | `"contains"`   | Filtering mode; the property also accepts a function.                                  |
| `loading`                  | `boolean`                                              | `false`        | Whether options are loading.                                                           |
| `hide-no-data`             | `boolean`                                              | `false`        | Whether the menu is hidden when no options match.                                      |
| `hide-loading`             | `boolean`                                              | `false`        | Whether the menu is hidden while loading.                                              |
| `loading-label`            | `string`                                               | `"Loading..."` | Loading feedback text.                                                                 |
| `no-data-label`            | `string`                                               | `"No options"` | Empty-result feedback text.                                                            |
| `results-label`            | `string`                                               |                | Result announcement; the property defaults to a function returning `${count} options`. |

#### Slots

| Slot         | Description                          |
| ------------ | ------------------------------------ |
| (default)    | Options and option groups.           |
| `label`      | Overrides label text.                |
| `prefix`     | Content before the control.          |
| `suffix`     | Content after the control.           |
| `clear-icon` | Overrides the default clear icon.    |
| `hint`       | Overrides hint text.                 |
| `error`      | Overrides error text.                |
| `no-data`    | Content shown when no options match. |
| `loading`    | Content shown while loading.         |

#### Events

| Event         | Type                                    | Description                                                                   |
| ------------- | --------------------------------------- | ----------------------------------------------------------------------------- |
| `beforeinput` | `Event`                                 | Dispatched before a user edit. Cancel the event to prevent a cancelable edit. |
| `input`       | `Event`                                 | User text editing or selection changes.                                       |
| `change`      | `Event`                                 | A different value is committed by the user.                                   |
| `clear`       | `Event`                                 | The value or pending text is cleared.                                         |
| `invalid`     | `Event`                                 | Validation fails.                                                             |
| `toggle`      | `ToggleEvent`                           | Menu opens or closes.                                                         |
| `query`       | `CustomEvent<ComboboxQueryEventDetail>` | Requests options for `detail.term`.                                           |

#### CSS Custom Properties

| Property                                      | Description                                        |
| --------------------------------------------- | -------------------------------------------------- |
| `--m3e-form-field-font-size`                  | Font size for the form field container text.       |
| `--m3e-form-field-font-weight`                | Font weight for the form field container text.     |
| `--m3e-form-field-line-height`                | Line height for the form field container text.     |
| `--m3e-form-field-tracking`                   | Letter spacing for the form field container text.  |
| `--m3e-form-field-label-font-size`            | Font size for the floating label.                  |
| `--m3e-form-field-label-font-weight`          | Font weight for the floating label.                |
| `--m3e-form-field-label-line-height`          | Line height for the floating label.                |
| `--m3e-form-field-label-tracking`             | Letter spacing for the floating label.             |
| `--m3e-form-field-subscript-font-size`        | Font size for hint and error text.                 |
| `--m3e-form-field-subscript-font-weight`      | Font weight for hint and error text.               |
| `--m3e-form-field-subscript-line-height`      | Line height for hint and error text.               |
| `--m3e-form-field-subscript-tracking`         | Letter spacing for hint and error text.            |
| `--m3e-form-field-color`                      | Text color for the form field container.           |
| `--m3e-form-field-subscript-color`            | Color for hint and error text.                     |
| `--m3e-form-field-invalid-color`              | Color used when the control is invalid.            |
| `--m3e-form-field-invalid-container-color`    | Filled expressive container color when invalid.    |
| `--m3e-form-field-invalid-state-layer-color`  | Expressive state layer color when invalid.         |
| `--m3e-form-field-focus-state-layer-color`    | Expressive state layer color when focused.         |
| `--m3e-form-field-focus-state-layer-opacity`  | Expressive state layer opacity when focused.       |
| `--m3e-form-field-focused-outline-color`      | Outline color when focused.                        |
| `--m3e-form-field-focused-color`              | Label color when focused.                          |
| `--m3e-form-field-outline-color`              | Outline color in the outlined variant.             |
| `--m3e-form-field-container-color`            | Background color in the filled variant.            |
| `--m3e-form-field-hover-container-color`      | Hover state layer color.                           |
| `--m3e-form-field-width`                      | Width of the form field container.                 |
| `--m3e-form-field-icon-size`                  | Size of prefix, suffix, and clear icons.           |
| `--m3e-form-field-prefix-text-trailing-space` | Space between prefix text and the control.         |
| `--m3e-form-field-suffix-text-leading-space`  | Space between the control and suffix text.         |
| `--m3e-outlined-form-field-container-shape`   | Corner radius for the outlined container.          |
| `--m3e-form-field-container-shape`            | Corner radius for the filled container.            |
| `--m3e-form-field-hover-container-opacity`    | Hover state layer opacity.                         |
| `--m3e-form-field-disabled-color`             | Color for disabled text.                           |
| `--m3e-form-field-disabled-opacity`           | Opacity for disabled text.                         |
| `--m3e-form-field-disabled-container-color`   | Background color for the disabled container.       |
| `--m3e-form-field-disabled-container-opacity` | Opacity for the disabled container background.     |

Form-field, option, and chip styling tokens are inherited by the composed controls.
