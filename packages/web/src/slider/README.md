# @m3e/web/slider

The `m3e-slider` component enables users to select a numeric value from a continuous or discrete range. Designed according to Material 3 principles, it supports labeled value indicators, tick marks, and snapping behavior.

```ts
import "@m3e/web/slider";
```

## 🗂️ Elements

- `m3e-slider` — Allows for the selection of numeric values from a range.
- `m3e-slider-thumb` — A thumb used to select a value in a slider.

## 🧪 Examples

Place a thumb inside a slider to select a value.

```html
<m3e-slider>
  <m3e-slider-thumb></m3e-slider-thumb>
</m3e-slider>
```

Use `min`, `max`, and `step` on the slider and `value` on its thumb.

```html
<m3e-slider min="1" max="5" step="0.5">
  <m3e-slider-thumb value="1.5"></m3e-slider-thumb>
</m3e-slider>
```

Use two slider thumbs to select a range.

```html
<m3e-slider>
  <m3e-slider-thumb value="20"></m3e-slider-thumb>
  <m3e-slider-thumb value="80"></m3e-slider-thumb>
</m3e-slider>
```

Use `centered` with a single thumb for settings with a neutral midpoint, such as audio balance.
The active track extends from the midpoint of `min` and `max` to the thumb. With two thumbs, it shows the selected range.

```html
<m3e-slider centered min="-100" max="100" labelled>
  <m3e-slider-thumb value="-30" aria-label="Audio balance"></m3e-slider-thumb>
</m3e-slider>
```

Set `min` to allow negative values.

```html
<m3e-slider min="-50">
  <m3e-slider-thumb value="-20"></m3e-slider-thumb>
</m3e-slider>
```

Use `orientation` to choose `horizontal` (default) or `vertical`.

```html
<m3e-slider orientation="vertical">
  <m3e-slider-thumb value="50"></m3e-slider-thumb>
</m3e-slider>
```

Use `size` to choose `extra-small` (default), `small`, `medium`, `large`, or `extra-large`.

```html
<m3e-slider size="extra-small">
  <m3e-slider-thumb value="20"></m3e-slider-thumb>
</m3e-slider>
<!-- Additional sizes omitted for brevity -->
```

Use `leading-icon` and `trailing-icon` to inset icons near the ends of the track.
The optional `leading-inactive-icon` and `trailing-inactive-icon` slots replace their corresponding icons on
inactive track. Moving the thumb past an icon switches its active/inactive content and color.
When an inactive slot is omitted, the corresponding default icon is used with the inactive color.

```html
<m3e-slider size="medium" labelled>
  <m3e-icon slot="leading-icon" name="volume_down"></m3e-icon>
  <m3e-icon slot="trailing-icon" name="volume_up"></m3e-icon>
  <m3e-icon slot="leading-inactive-icon" name="volume_off"></m3e-icon>
  <m3e-icon slot="trailing-inactive-icon" name="volume_off"></m3e-icon>
  <m3e-slider-thumb value="50" aria-label="Volume"></m3e-slider-thumb>
</m3e-slider>
```

Inset icons use the corresponding active or inactive tick color, including disabled colors.
They remain upright in vertical sliders and follow the track ends in right-to-left layouts.
Icons hide while overlapped by a thumb, when the track cannot fit them and their padding, or when the track is too thin.
Near an endpoint, the icon reserves the thumb's full footprint in addition to its normal padding.
This shifts the inactive leading icon inward at the minimum, and mirrors the spacing for the active trailing icon at the maximum.
The default icon size is `20px`, with `10px` padding; use `size="medium"` or larger for a comfortable fit.
Customize these dimensions with `--m3e-slider-icon-size` and `--m3e-slider-icon-padding`.
Icons are decorative; provide an accessible name on each thumb.
Stop dots and discrete stop indicators are hidden whenever inset icons are provided.
Don't use inset icons on centered or range sliders; they make the start of the slider unclear.

Use `labelled` to show thumb values; set `displayWith` to customize their format.

```html
<m3e-slider labelled>
  <m3e-slider-thumb value="20"></m3e-slider-thumb>
</m3e-slider>
```

Use `discrete` and a `step` greater than 1 to display tick marks.

```html
<m3e-slider discrete step="10">
  <m3e-slider-thumb value="20"></m3e-slider-thumb>
</m3e-slider>
```

Use `disabled` on the slider to disable the control.

```html
<m3e-slider labelled disabled>
  <m3e-slider-thumb value="20"></m3e-slider-thumb>
</m3e-slider>
```

Use `disabled` on an individual thumb while leaving the other thumb enabled.

```html
<m3e-slider labelled>
  <m3e-slider-thumb value="20"></m3e-slider-thumb>
  <m3e-slider-thumb disabled value="80"></m3e-slider-thumb>
</m3e-slider>
```

## 📖 API Reference

### 🗂️ Slider

This section details the attributes, events and CSS custom properties available for the `m3e-slider` component.

#### 🧩 Slots

| Slot                     | Description                                                               |
| ------------------------ | ------------------------------------------------------------------------- |
| (default)                | Renders the thumbs of the slider.                                         |
| `leading-icon`           | Leading inset icon, also used as the inactive fallback.                   |
| `trailing-icon`          | Trailing inset icon, also used as the inactive fallback.                  |
| `leading-inactive-icon`  | Inactive replacement for `leading-icon`; falls back to the default icon.  |
| `trailing-inactive-icon` | Inactive replacement for `trailing-icon`; falls back to the default icon. |

#### ⚙️ Attributes

| Attribute     | Type                                                               | Default         | Description                                 |
| ------------- | ------------------------------------------------------------------ | --------------- | ------------------------------------------- |
| `centered`    | `boolean`                                                          | `false`         | Center the active track for a single thumb. |
| `disabled`    | `boolean`                                                          | `false`         | Whether the element is disabled.            |
| `discrete`    | `boolean`                                                          | `false`         | Whether to show tick marks.                 |
| `labelled`    | `boolean`                                                          | `false`         | Whether to show value labels.               |
| `min`         | `number`                                                           | `0`             | The minimum allowable value.                |
| `max`         | `number`                                                           | `100`           | The maximum allowable value.                |
| `step`        | `number`                                                           | `1`             | The value at which the thumb will snap.     |
| `orientation` | `"horizontal"`, `"vertical"`                                       | `"horizontal"`  | The orientation of the slider.              |
| `size`        | `"extra-small"`, `"small"`, `"medium"`, `"large"`, `"extra-large"` | `"extra-small"` | The size of the slider.                     |

#### 🔔 Events

| Event         | Description                                     |
| ------------- | ----------------------------------------------- |
| `beforeinput` | Dispatched before the value of a thumb changes. |
| `input`       | Dispatched when the value of a thumb changes.   |
| `change`      | Dispatched when the value of a thumb changes.   |

#### 🎛️ CSS Custom Properties

| Property                                                     | Description                                                       |
| ------------------------------------------------------------ | ----------------------------------------------------------------- |
| `--m3e-slider-min-width`                                     | Minimum inline size of the slider host.                           |
| `--m3e-slider-icon-size`                                     | Size of inset icons.                                              |
| `--m3e-slider-icon-padding`                                  | Minimum space around inset icons along the track.                 |
| `--m3e-slider-small-height`                                  | Height of the slider when size is small or extra-small.           |
| `--m3e-slider-medium-height`                                 | Height of the slider when size is medium.                         |
| `--m3e-slider-large-height`                                  | Height of the slider when size is large.                          |
| `--m3e-slider-extra-large-height`                            | Height of the slider when size is extra-large.                    |
| `--m3e-slider-small-active-track-shape`                      | Corner shape of the active track for small sliders.               |
| `--m3e-slider-track-inside-corner-size`                      | Radius of interior track corners.                                 |
| `--m3e-slider-small-inactive-active-track-start-shape`       | Corner shape of the inactive track start for small sliders.       |
| `--m3e-slider-small-inactive-track-end-shape`                | Corner shape of the inactive track end for small sliders.         |
| `--m3e-slider-medium-active-track-shape`                     | Corner shape of the active track for medium sliders.              |
| `--m3e-slider-medium-inactive-active-track-start-shape`      | Corner shape of the inactive track start for medium sliders.      |
| `--m3e-slider-medium-inactive-track-end-shape`               | Corner shape of the inactive track end for medium sliders.        |
| `--m3e-slider-large-active-track-shape`                      | Corner shape of the active track for large sliders.               |
| `--m3e-slider-large-inactive-active-track-start-shape`       | Corner shape of the inactive track start for large sliders.       |
| `--m3e-slider-large-inactive-track-end-shape`                | Corner shape of the inactive track end for large sliders.         |
| `--m3e-slider-extra-large-active-track-shape`                | Corner shape of the active track for extra-large sliders.         |
| `--m3e-slider-extra-large-inactive-active-track-start-shape` | Corner shape of the inactive track start for extra-large sliders. |
| `--m3e-slider-extra-large-inactive-track-end-shape`          | Corner shape of the inactive track end for extra-large sliders.   |
| `--m3e-slider-extra-small-track-height`                      | Height of the track for extra-small sliders.                      |
| `--m3e-slider-small-track-height`                            | Height of the track for small sliders.                            |
| `--m3e-slider-medium-track-height`                           | Height of the track for medium sliders.                           |
| `--m3e-slider-large-track-height`                            | Height of the track for large sliders.                            |
| `--m3e-slider-extra-large-track-height`                      | Height of the track for extra-large sliders.                      |
| `--m3e-slider-tick-size`                                     | Size of each tick mark.                                           |
| `--m3e-slider-tick-shape`                                    | Corner shape of each tick mark.                                   |
| `--m3e-slider-inactive-track-color`                          | Background color of the inactive track when enabled.              |
| `--m3e-slider-disabled-inactive-track-color`                 | Base color of the inactive track when disabled.                   |
| `--m3e-slider-disabled-inactive-track-opacity`               | Opacity of the inactive track when disabled.                      |
| `--m3e-slider-active-track-color`                            | Background color of the active track when enabled.                |
| `--m3e-slider-disabled-active-track-color`                   | Base color of the active track when disabled.                     |
| `--m3e-slider-disabled-active-track-opacity`                 | Opacity of the active track when disabled.                        |
| `--m3e-slider-tick-active-color`                             | Color of active ticks when enabled.                               |
| `--m3e-slider-disabled-tick-active-color`                    | Color of active ticks when disabled.                              |
| `--m3e-slider-tick-inactive-color`                           | Color of inactive ticks when enabled.                             |
| `--m3e-slider-disabled-tick-inactive-color`                  | Color of inactive ticks when disabled.                            |

### 🗂️ Slider Thumb

This section details the attributes, events and CSS custom properties available for the `m3e-slider-thumb` component.

#### ⚙️ Attributes

| Attribute  | Type               | Default | Description                                                               |
| ---------- | ------------------ | ------- | ------------------------------------------------------------------------- |
| `disabled` | `boolean`          | `false` | Whether the element is disabled.                                          |
| `name`     | `string`           |         | The name that identifies the element when submitting the associated form. |
| `value`    | `number` \| `null` | `null`  | The value of the thumb.                                                   |

#### 🔔 Events

| Event         | Description                          |
| ------------- | ------------------------------------ |
| `beforeinput` | Dispatched before the value changes. |
| `input`       | Dispatched when the value changes.   |
| `change`      | Dispatched when the value changes.   |

#### 🎛️ CSS Custom Properties

| Property                              | Description                                     |
| ------------------------------------- | ----------------------------------------------- |
| `--m3e-slider-thumb-width`            | Width of the slider thumb.                      |
| `--m3e-slider-thumb-padding`          | Horizontal padding around the thumb.            |
| `--m3e-slider-thumb-color`            | Active color of the slider thumb when enabled.  |
| `--m3e-slider-thumb-pressed-width`    | Width of the thumb when pressed.                |
| `--m3e-slider-thumb-disabled-color`   | Color of the thumb when disabled.               |
| `--m3e-slider-thumb-disabled-opacity` | Opacity of the thumb when disabled.             |
| `--m3e-slider-label-width`            | Width of the floating label above the thumb.    |
| `--m3e-slider-label-height`           | Height of the floating label above the thumb.   |
| `--m3e-slider-label-margin`           | Space between the floating label and the thumb. |
| `--m3e-slider-label-container-color`  | Background color of the label container.        |
| `--m3e-slider-label-color`            | Text color of the label.                        |
| `--m3e-slider-label-font-size`        | Font size of the label text.                    |
| `--m3e-slider-label-font-weight`      | Font weight of the label text.                  |
| `--m3e-slider-label-line-height`      | Line height of the label text.                  |
| `--m3e-slider-label-tracking`         | Letter spacing of the label text.               |
