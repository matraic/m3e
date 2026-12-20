# @m3e/web/icon-button

The `m3e-icon-button` component is a semantic, expressive UI primitive for triggering actions with a single icon. Designed according to Material Design 3 guidelines, it supports four visual variants, specified using the `variant` attribute—`filled`, `tonal`, `outlined`, and `standard`—each with dynamic elevation, shape morphing, and adaptive color theming. The component responds to interaction states (hover, focus, press, disabled) with smooth motion transitions, ensuring emotional clarity and visual hierarchy.

The component is accessible by default, with ARIA roles, contrast-safe color tokens, and strong focus indicators. It supports optional icons and states for binary actions. When using `m3e-icon` for icons, `filled` is automatically set based on the selected state of a toggle button. It can also function as a link or be used to submit form data.

Native disabled `<button>` elements cannot receive focus. This can be problematic in some cases because it can prevent you from telling the user why the button is disabled. You can use the `disabled-interactive` attribute to style a `m3e-icon-button` as disabled but allow for it to receive focus. The button will have `aria-disabled="true"` for assistive technology.

```ts
import "@m3e/web/icon-button";
```

## 🗂️ Elements

- `m3e-icon-button` — An icon button users interact with to perform a supplementary action.

## 🧪 Examples

Use `variant` to choose `filled`, `tonal`, `outlined`, or `standard` (default).

```html
<m3e-icon-button variant="filled">
  <m3e-icon name="check"></m3e-icon>
</m3e-icon-button>
<!-- Additional variants omitted for brevity -->
```

Use `shape` to choose `rounded` (default) or `square`.

```html
<m3e-icon-button variant="filled" shape="square">
  <m3e-icon name="check"></m3e-icon>
</m3e-icon-button>
<!-- Additional variants omitted for brevity -->
```

Use `size` to choose `extra-small`, `small` (default), `medium`, `large`, or `extra-large`.

```html
<m3e-icon-button variant="tonal" size="extra-small">
  <m3e-icon name="add"></m3e-icon>
</m3e-icon-button>
<!-- Additional sizes omitted for brevity -->
```

Use `width` to choose `default`, `narrow`, or `wide`.

```html
<m3e-icon-button variant="tonal" width="narrow">
  <m3e-icon name="add"></m3e-icon>
</m3e-icon-button>
<m3e-icon-button variant="tonal" width="wide">
  <m3e-icon name="add"></m3e-icon>
</m3e-icon-button>
```

Show feedback during an asynchronous operation.

```html
<m3e-icon-button class="loading-example" aria-label="Save" variant="tonal">
  <m3e-icon name="save"></m3e-icon>
  <m3e-loading-indicator slot="loading-indicator"></m3e-loading-indicator>
</m3e-icon-button>
```

```js
document.querySelectorAll(".loading-example").forEach((button) => {
  button.addEventListener("click", () => {
    button.loading = true;
    button.setAttribute("aria-label", "Saving");
    setTimeout(() => {
      button.loading = false;
      button.setAttribute("aria-label", "Save");
    }, 2000);
  });
});
```

Use `toggle` for binary selection and `selected` to control its state.

```html
<m3e-icon-button variant="filled" toggle>
  <m3e-icon name="check"></m3e-icon>
</m3e-icon-button>
<!-- Additional variants omitted for brevity -->
```

Use the `selected` slot to display a different icon when the toggle is selected.

```html
<m3e-icon-button variant="tonal" toggle>
  <m3e-icon name="close"></m3e-icon>
  <m3e-icon slot="selected" name="check"></m3e-icon>
</m3e-icon-button>
```

Use `disabled` to disable the button, or `disabled-interactive` to retain keyboard focusability.

```html
<m3e-icon-button variant="filled" disabled>
  <m3e-icon name="check"></m3e-icon>
</m3e-icon-button>
<m3e-icon-button variant="filled" disabled-interactive>
  <m3e-icon name="check"></m3e-icon>
</m3e-icon-button>
```

Use `href` to navigate to a destination.

```html
<m3e-icon-button variant="tonal" href="https://www.google.com" target="_blank">
  <m3e-icon name="open_in_new_window"></m3e-icon>
</m3e-icon-button>
```

Apply a density scale of `-3` to adjust spacing.

```html
<m3e-icon-button class="density-3" variant="filled" size="extra-small">
  <m3e-icon name="check"></m3e-icon>
</m3e-icon-button>
<!-- Additional buttons omitted for brevity -->
```

```css
.density-3 {
  --md-sys-density-scale: -3;
}
```

## 📖 API Reference

This section details the attributes, slots and CSS custom properties available for the `m3e-icon-button` component.

### ⚙️ Attributes

| Attribute              | Type                                                               | Default      | Description                                                                                                                            |
| ---------------------- | ------------------------------------------------------------------ | ------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `variant`              | `"standard" \| "outlined" \| "filled" \| "tonal"`                  | `"standard"` | The appearance variant of the button.                                                                                                  |
| `shape`                | `"rounded" \| "square"`                                            | `"rounded"`  | The shape of the button.                                                                                                               |
| `size`                 | `"extra-small" \| "small" \| "medium" \| "large" \| "extra-large"` | `"small"`    | The size of the button.                                                                                                                |
| `width`                | `"narrow" \| "default" \| "wide"`                                  | `"default"`  | The width of the button.                                                                                                               |
| `toggle`               | `boolean`                                                          | `false`      | Whether the button will toggle between selected and unselected states.                                                                 |
| `selected`             | `boolean`                                                          | `false`      | Whether the toggle button is selected.                                                                                                 |
| `disabled`             | `boolean`                                                          | `false`      | Whether the element is disabled.                                                                                                       |
| `disabled-interactive` | `boolean`                                                          | `false`      | Whether the element is disabled and interactive.                                                                                       |
| `loading`              | `boolean`                                                          | `false`      | Whether the button is loading.                                                                                                         |
| `type`                 | `"button" \| "submit" \| "reset"`                                  | `"button"`   | The type of the element.                                                                                                               |
| `name`                 | `string`                                                           |              | The name of the element, submitted as a pair with the element's value as part of form data, when the element is used to submit a form. |
| `value`                | `string`                                                           |              | The value associated with the element's name when it's submitted with form data.                                                       |
| `href`                 | `string`                                                           |              | The URL to which the link button points.                                                                                               |
| `target`               | `string`                                                           |              | The target of the link button.                                                                                                         |
| `rel`                  | `string`                                                           |              | The relationship between the target of the link button and the document.                                                               |
| `download`             | `string`                                                           |              | Whether the target of the link button will be downloaded, optionally specifying the new name of the file.                              |

### 🧩 Slots

| Slot                | Description                                                            |
| ------------------- | ---------------------------------------------------------------------- |
| _(default)_         | Renders the icon of the button.                                        |
| `selected`          | Renders an icon when selected (toggle).                                |
| `loading-indicator` | Replaces the icon while loading; the existing icon remains if omitted. |

### 🔔 Events

| Event         | Description                                                 |
| ------------- | ----------------------------------------------------------- |
| `beforeinput` | Dispatched before a toggle button's selected state changes. |
| `input`       | Dispatched when a toggle button's selected state changes.   |
| `change`      | Dispatched when a toggle button's selected state changes.   |

### 🎛️ CSS Custom Properties

#### 🧱 Size Properties

All size variants (`extra-small`, `small`, `medium`, `large`, `extra-large`) support the following tokens. Omitting the `[size]-` prefix overrides the value for all sizes.

| Property                                          | Description                          |
| ------------------------------------------------- | ------------------------------------ |
| `--m3e-icon-button-[size]-container-height`       | Height of the button container       |
| `--m3e-icon-button-[size]-outline-thickness`      | Outline thickness                    |
| `--m3e-icon-button-[size]-icon-size`              | Icon size                            |
| `--m3e-icon-button-[size]-shape-round`            | Corner radius for round shape        |
| `--m3e-icon-button-[size]-shape-square`           | Corner radius for square shape       |
| `--m3e-icon-button-[size]-selected-shape-round`   | Corner radius when selected (round)  |
| `--m3e-icon-button-[size]-selected-shape-square`  | Corner radius when selected (square) |
| `--m3e-icon-button-[size]-shape-pressed-morph`    | Corner radius when pressed           |
| `--m3e-icon-button-[size]-narrow-leading-space`   | Space before icon (narrow width)     |
| `--m3e-icon-button-[size]-narrow-trailing-space`  | Space after icon (narrow width)      |
| `--m3e-icon-button-[size]-default-leading-space`  | Space before icon (default width)    |
| `--m3e-icon-button-[size]-default-trailing-space` | Space after icon (default width)     |
| `--m3e-icon-button-[size]-wide-leading-space`     | Space before icon (wide width)       |
| `--m3e-icon-button-[size]-wide-trailing-space`    | Space after icon (wide width)        |

#### Shape Family Properties

These properties apply to all icon button sizes, widths, shapes, appearance variants, and interaction states independently of the corner radii.

| Property                                     | Description                                           |
| -------------------------------------------- | ----------------------------------------------------- |
| `--m3e-icon-button-shape-family`             | Corner family applied to all corners of the button    |
| `--m3e-icon-button-shape-family-start-start` | Corner family of the block-start, inline-start corner |
| `--m3e-icon-button-shape-family-start-end`   | Corner family of the block-start, inline-end corner   |
| `--m3e-icon-button-shape-family-end-start`   | Corner family of the block-end, inline-start corner   |
| `--m3e-icon-button-shape-family-end-end`     | Corner family of the block-end, inline-end corner     |

#### 📐 Logical Corner Properties

These override an individual logical corner in every state and size.

| Property                              | Description                    |
| ------------------------------------- | ------------------------------ |
| `--m3e-icon-button-start-start-shape` | Start-start (top-left in LTR)  |
| `--m3e-icon-button-start-end-shape`   | Start-end (top-right in LTR)   |
| `--m3e-icon-button-end-start-shape`   | End-start (bottom-left in LTR) |
| `--m3e-icon-button-end-end-shape`     | End-end (bottom-right in LTR)  |

#### 🎨 Appearance Variant Properties

All appearance variants (`standard`, `outlined`, `filled`, `tonal`) support the following properties (replace `[variant]` with the variant name). Omitting the `[variant]-` prefix overrides the value for all variants.

| Property                                      | Description                   |
| --------------------------------------------- | ----------------------------- |
| `--m3e-[variant]-icon-button-icon-color`      | Icon color                    |
| `--m3e-[variant]-icon-button-container-color` | Container background color    |
| `--m3e-[variant]-icon-button-outline-color`   | Outline color (outlined only) |

#### 🟫 State Properties

Each variant supports state properties for disabled, hover, focus, pressed, selected, and unselected. For each variant, the following properties are available (replace `[variant]` with the variant name). Omitting the `[variant]-` prefix overrides the value for all variants.

| Property                                                           | Description                            |
| ------------------------------------------------------------------ | -------------------------------------- |
| `--m3e-[variant]-icon-button-disabled-container-color`             | Container color when disabled          |
| `--m3e-[variant]-icon-button-disabled-container-opacity`           | Container opacity when disabled        |
| `--m3e-[variant]-icon-button-disabled-icon-color`                  | Icon color when disabled               |
| `--m3e-[variant]-icon-button-disabled-icon-opacity`                | Icon opacity when disabled             |
| `--m3e-[variant]-icon-button-disabled-outline-color`               | Outline color when disabled (outlined) |
| `--m3e-[variant]-icon-button-hover-icon-color`                     | Icon color on hover                    |
| `--m3e-[variant]-icon-button-hover-outline-color`                  | Outline color on hover (outlined)      |
| `--m3e-[variant]-icon-button-hover-state-layer-color`              | State layer color on hover             |
| `--m3e-[variant]-icon-button-hover-state-layer-opacity`            | State layer opacity on hover           |
| `--m3e-[variant]-icon-button-hover-unselected-icon-color`          | Unselected icon color on hover         |
| `--m3e-[variant]-icon-button-hover-unselected-state-layer-color`   | Unselected state layer color on hover  |
| `--m3e-[variant]-icon-button-hover-selected-icon-color`            | Selected icon color on hover           |
| `--m3e-[variant]-icon-button-hover-selected-state-layer-color`     | Selected state layer color on hover    |
| `--m3e-[variant]-icon-button-focus-icon-color`                     | Icon color on focus                    |
| `--m3e-[variant]-icon-button-focus-outline-color`                  | Outline color on focus (outlined)      |
| `--m3e-[variant]-icon-button-focus-state-layer-color`              | State layer color on focus             |
| `--m3e-[variant]-icon-button-focus-state-layer-opacity`            | State layer opacity on focus           |
| `--m3e-[variant]-icon-button-focus-unselected-icon-color`          | Unselected icon color on focus         |
| `--m3e-[variant]-icon-button-focus-unselected-state-layer-color`   | Unselected state layer color on focus  |
| `--m3e-[variant]-icon-button-focus-selected-icon-color`            | Selected icon color on focus           |
| `--m3e-[variant]-icon-button-focus-selected-state-layer-color`     | Selected state layer color on focus    |
| `--m3e-[variant]-icon-button-pressed-icon-color`                   | Icon color on press                    |
| `--m3e-[variant]-icon-button-pressed-outline-color`                | Outline color on press (outlined)      |
| `--m3e-[variant]-icon-button-pressed-state-layer-color`            | State layer color on press             |
| `--m3e-[variant]-icon-button-pressed-state-layer-opacity`          | State layer opacity on press           |
| `--m3e-[variant]-icon-button-pressed-unselected-icon-color`        | Unselected icon color on press         |
| `--m3e-[variant]-icon-button-pressed-unselected-state-layer-color` | Unselected state layer color on press  |
| `--m3e-[variant]-icon-button-pressed-selected-icon-color`          | Selected icon color on press           |
| `--m3e-[variant]-icon-button-pressed-selected-state-layer-color`   | Selected state layer color on press    |

#### 🟦 Selected/Unselected State Properties

For toggle buttons, each variant supports selected/unselected state properties. Omitting the `[variant]-` prefix overrides the value for all variants.

| Property                                                   | Description                       |
| ---------------------------------------------------------- | --------------------------------- |
| `--m3e-[variant]-icon-button-selected-icon-color`          | Icon color when selected          |
| `--m3e-[variant]-icon-button-selected-container-color`     | Container color when selected     |
| `--m3e-[variant]-icon-button-selected-state-layer-color`   | State layer color when selected   |
| `--m3e-[variant]-icon-button-unselected-icon-color`        | Icon color when unselected        |
| `--m3e-[variant]-icon-button-unselected-container-color`   | Container color when unselected   |
| `--m3e-[variant]-icon-button-unselected-state-layer-color` | State layer color when unselected |
