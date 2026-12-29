# @m3e/web/list

The `@m3e/list` package provides expressive, accessible components for organizing and displaying lists of items. It includes list containers (`m3e-list`, `m3e-action-list`, `m3e-selection-list`), basic list items (`m3e-list-item`), interactive items (`m3e-list-action`, `m3e-list-option`), and hierarchical items (`m3e-expandable-list-item`). All components support rich content, flexible layout, and extensive theming via CSS custom properties following Material 3 design principles.

```ts
import "@m3e/web/list";
```

## 🗂️ Elements

- `m3e-list` — A list container for organizing and displaying multiple list items.
- `m3e-list-item` — A single item within a list with support for rich content and flexible layout.
- `m3e-list-action` — An interactive list item that performs a user-initiated action.
- `m3e-list-option` — A selectable option in a list with selection capabilities.
- `m3e-action-list` — A specialized list container for action-based interactions.
- `m3e-selection-list` — A list of selectable options with multi-select support.
- `m3e-expandable-list-item` — An item in a list that can be expanded to show nested items.

## 🧪 Examples

Use the `leading`, `overline`, `supporting-text`, and `trailing` slots to arrange item content.

```html
<m3e-list>
  <m3e-list-item>
    <m3e-icon slot="leading" name="person"></m3e-icon>
    <span slot="overline">Overline</span>
    Headline
    <span slot="supporting-text">Supporting text</span>
    <span slot="trailing">100+</span>
  </m3e-list-item>
</m3e-list>
```

Use the default `standard` variant to present a list of items.

```html
<m3e-list>
  <m3e-list-item>Item 1</m3e-list-item>
  <!-- Additional items omitted for brevity -->
</m3e-list>
```

Use `lines` to set the line style without measuring text.

```html
<m3e-list>
  <m3e-list-item lines="1">Label text</m3e-list-item>
  <m3e-list-item lines="2">
    Label text
    <span slot="supporting-text">Supporting text</span>
  </m3e-list-item>
  <m3e-list-item lines="3">
    <span slot="overline">Overline</span>
    Label text
    <span slot="supporting-text">Supporting text</span>
  </m3e-list-item>
</m3e-list>
```

By default, `lines="auto"` detects rendered text lines. Set `lines` to `1`, `2`, or `3` to select the line
style explicitly. These styles set a minimum height and do not limit the content.

Use `variant="segmented"` to separate the list items.

```html
<m3e-list variant="segmented">
  <m3e-list-item>Item 1</m3e-list-item>
  <!-- Additional items omitted for brevity -->
</m3e-list>
```

Use the `overline` and `supporting-text` slots to create two- or three-line items.

```html
<m3e-list>
  <m3e-list-item>Label text</m3e-list-item>
  <m3e-list-item>
    Label text
    <span slot="supporting-text">Supporting text</span>
  </m3e-list-item>
  <m3e-list-item>
    <span slot="overline">Overline</span>
    Label text
    <span slot="supporting-text">Supporting text</span>
  </m3e-list-item>
</m3e-list>
```

Use the `leading` and `trailing` slots for icons.

```html
<m3e-list>
  <m3e-list-item>
    <m3e-icon slot="leading" name="stars"></m3e-icon>
    Label text
    <m3e-icon slot="trailing" name="arrow_right"></m3e-icon>
  </m3e-list-item>
  <!-- Additional items omitted for brevity -->
</m3e-list>
```

Use the `leading` slot for an avatar and `trailing` for an icon.

```html
<m3e-list>
  <m3e-list-item>
    <m3e-avatar slot="leading">AB</m3e-avatar>
    Label text
    <m3e-icon slot="trailing" name="arrow_right"></m3e-icon>
  </m3e-list-item>
  <!-- Additional items omitted for brevity -->
</m3e-list>
```

Use the `leading` slot for an image and `trailing` for an icon.

```html
<m3e-list>
  <m3e-list-item>
    <img slot="leading" src="[YOUR IMAGE URL HERE]" />
    Label text
    <m3e-icon slot="trailing" name="arrow_right"></m3e-icon>
  </m3e-list-item>
  <!-- Additional items omitted for brevity -->
</m3e-list>
```

Use the `leading` slot for a video and `trailing` for an icon.

```html
<m3e-list>
  <m3e-list-item>
    <video slot="leading" autoplay loop poster="[YOUR IMAGE URL HERE]" preload="auto">
      <source src="[YOUR VIDEO URL HERE]" type="video/mp4" />
    </video>
    Label text
    <m3e-icon slot="trailing" name="arrow_right"></m3e-icon>
  </m3e-list-item>
  <!-- Additional items omitted for brevity -->
</m3e-list>
```

Use dividers to separate items in a standard list; dividers are hidden in segmented lists.

```html
<m3e-list>
  <m3e-list-item>Item 1</m3e-list-item>
  <m3e-divider></m3e-divider>
  <m3e-list-item>Item 2</m3e-list-item>
  <m3e-divider></m3e-divider>
  <m3e-list-item>Item 3</m3e-list-item>
</m3e-list>
```

Use `inset` on a divider to inset it within a standard list.

```html
<m3e-list>
  <m3e-list-item>Item 1</m3e-list-item>
  <m3e-divider inset></m3e-divider>
  <!-- Additional items omitted for brevity -->
</m3e-list>
```

Use `m3e-list-action` inside an action list to present actions.

```html
<m3e-action-list>
  <m3e-list-action>Action 1</m3e-list-action>
  <!-- Additional actions omitted for brevity -->
</m3e-action-list>
```

Use `variant="segmented"` to present actions as separated items.

```html
<m3e-action-list variant="segmented">
  <m3e-list-action>Action 1</m3e-list-action>
  <!-- Additional actions omitted for brevity -->
</m3e-action-list>
```

Use `disabled` on an individual list action.

```html
<m3e-action-list>
  <m3e-list-action disabled>Disabled action 1</m3e-list-action>
  <!-- Additional actions omitted for brevity -->
</m3e-action-list>
```

Use `disabled` on an action in a segmented action list.

```html
<m3e-action-list variant="segmented">
  <m3e-list-action disabled>Disabled action 1</m3e-list-action>
  <!-- Additional actions omitted for brevity -->
</m3e-action-list>
```

Use `href` to navigate to a destination.

```html
<m3e-action-list>
  <m3e-list-action href="https://www.google.com" target="_blank">Google</m3e-list-action>
</m3e-action-list>
```

Use `m3e-expandable-list-item` and its `items` slot to group nested actions.

```html
<m3e-action-list>
  <m3e-expandable-list-item open>
    <m3e-icon slot="leading" name="stars"></m3e-icon>
    List item
    <div slot="items">
      <m3e-list-action>
        <m3e-icon slot="leading" name="stars"></m3e-icon>
        List item
      </m3e-list-action>
      <!-- Additional actions omitted for brevity -->
    </div>
  </m3e-expandable-list-item>
  <!-- Additional items omitted for brevity -->
</m3e-action-list>
```

Use an expandable item in a `segmented` action list to group nested actions.

```html
<m3e-action-list variant="segmented">
  <m3e-expandable-list-item open>
    <m3e-icon slot="leading" name="stars"></m3e-icon>
    List item
    <div slot="items">
      <m3e-list-action>
        <m3e-icon slot="leading" name="stars"></m3e-icon>
        List item
      </m3e-list-action>
      <!-- Additional actions omitted for brevity -->
    </div>
  </m3e-expandable-list-item>
  <!-- Additional items omitted for brevity -->
</m3e-action-list>
```

Place `m3e-list-option` elements in a single-selection list.

```html
<m3e-selection-list>
  <m3e-list-option>Option 1</m3e-list-option>
  <!-- Additional options omitted for brevity -->
</m3e-selection-list>
```

Use `variant="segmented"` to present selectable list items separately.

```html
<m3e-selection-list variant="segmented">
  <m3e-list-option>Option 1</m3e-list-option>
  <!-- Additional options omitted for brevity -->
</m3e-selection-list>
```

Use `multi` to allow multiple selected list options.

```html
<m3e-selection-list multi>
  <m3e-list-option>Option 1</m3e-list-option>
  <!-- Additional options omitted for brevity -->
</m3e-selection-list>
```

Use `multi` with `variant="segmented"` to select multiple separated options.

```html
<m3e-selection-list variant="segmented" multi>
  <m3e-list-option>Option 1</m3e-list-option>
  <!-- Additional options omitted for brevity -->
</m3e-selection-list>
```

Use `hide-selection-indicator` to hide the selection indicator.

```html
<m3e-selection-list multi hide-selection-indicator>
  <m3e-list-option selected>Option 1<m3e-icon slot="trailing" name="bookmark"></m3e-icon></m3e-list-option>
  <m3e-list-option>Option 2<m3e-icon slot="trailing" name="bookmark"></m3e-icon></m3e-list-option>
  <m3e-list-option>Option 3<m3e-icon slot="trailing" name="bookmark"></m3e-icon></m3e-list-option>
</m3e-selection-list>
```

Use `disabled` on individual list options; a disabled option can also be selected.

```html
<m3e-selection-list multi>
  <m3e-list-option disabled>Option 1</m3e-list-option>
  <m3e-list-option selected disabled>Option 1</m3e-list-option>
  <!-- Additional options omitted for brevity -->
</m3e-selection-list>
```

Use `disabled` on options in a segmented selection list; a disabled option can also be selected.

```html
<m3e-selection-list variant="segmented" multi>
  <m3e-list-option disabled>Option 1</m3e-list-option>
  <m3e-list-option selected disabled>Option 1</m3e-list-option>
  <!-- Additional options omitted for brevity -->
</m3e-selection-list>
```

Apply a density scale of `-3` to adjust spacing.

```html
<m3e-selection-list class="density-3" variant="segmented" multi>
  <!-- Options omitted for brevity -->
</m3e-selection-list>
```

```css
.density-3 {
  --md-sys-density-scale: -3;
}
```

## 📖 API Reference

### 🗂️ m3e-list

This section details the attributes, slots and CSS custom properties available for the `m3e-list` component.

#### 🧩 Slots

| Slot        | Description                    |
| ----------- | ------------------------------ |
| _(default)_ | Renders the items of the list. |

#### ⚙️ Attributes

| Attribute | Type                          | Default      | Description                         |
| --------- | ----------------------------- | ------------ | ----------------------------------- |
| `variant` | `"standard"` \| `"segmented"` | `"standard"` | The appearance variant of the list. |

#### 🎛️ CSS Custom Properties

| Property                                                  | Description                                                  |
| --------------------------------------------------------- | ------------------------------------------------------------ |
| `--m3e-list-divider-inset-start-size`                     | Start inset for dividers within the list.                    |
| `--m3e-list-divider-inset-end-size`                       | End inset for dividers within the list.                      |
| `--m3e-segmented-list-segment-gap`                        | Gap between list items in segmented variant.                 |
| `--m3e-segmented-list-container-shape`                    | Border radius of the segmented list container.               |
| `--m3e-segmented-list-container-shape-family`             | Corner family of the segmented list's outer corners.         |
| `--m3e-segmented-list-container-shape-family-start-start` | Corner family of the block-start, inline-start outer corner. |
| `--m3e-segmented-list-container-shape-family-start-end`   | Corner family of the block-start, inline-end outer corner.   |
| `--m3e-segmented-list-container-shape-family-end-start`   | Corner family of the block-end, inline-start outer corner.   |
| `--m3e-segmented-list-container-shape-family-end-end`     | Corner family of the block-end, inline-end outer corner.     |
| `--m3e-segmented-list-item-container-color`               | Background color of items in segmented variant.              |
| `--m3e-segmented-list-item-container-shape`               | Border radius of items in segmented variant.                 |
| `--m3e-segmented-list-item-hover-container-shape`         | Border radius of items in segmented variant on hover.        |
| `--m3e-segmented-list-item-focus-container-shape`         | Border radius of items in segmented variant on focus.        |
| `--m3e-segmented-list-item-selected-container-shape`      | Border radius of items in segmented variant when selected.   |

### 🗂️ m3e-list-item

This section details the attributes, slots and CSS custom properties available for the `m3e-list-item` component.

#### ⚙️ Attributes

| Attribute | Type                          | Default  | Description                                                                          |
| --------- | ----------------------------- | -------- | ------------------------------------------------------------------------------------ |
| `lines`   | `"auto" \| "1" \| "2" \| "3"` | `"auto"` | Number of lines to use for layout, or `auto` to detect the count from rendered text. |

#### 🧩 Slots

| Slot              | Description                                    |
| ----------------- | ---------------------------------------------- |
| _(default)_       | Renders the content of the list item.          |
| `leading`         | Renders the leading content of the list item.  |
| `overline`        | Renders the overline of the list item.         |
| `supporting-text` | Renders the supporting text of the list item.  |
| `trailing`        | Renders the trailing content of the list item. |

#### 🎛️ CSS Custom Properties

| Property                                             | Description                                             |
| ---------------------------------------------------- | ------------------------------------------------------- |
| `--m3e-list-item-between-space`                      | Horizontal gap between elements.                        |
| `--m3e-list-item-leading-space`                      | Horizontal padding for the leading side.                |
| `--m3e-list-item-trailing-space`                     | Horizontal padding for the trailing side.               |
| `--m3e-list-item-padding-inline`                     | Horizontal padding for the list item.                   |
| `--m3e-list-item-padding-block`                      | Vertical padding for the list item.                     |
| `--m3e-list-item-one-line-top-space`                 | Top padding for one-line items.                         |
| `--m3e-list-item-one-line-bottom-space`              | Bottom padding for one-line items.                      |
| `--m3e-list-item-two-line-top-space`                 | Top padding for two-line items.                         |
| `--m3e-list-item-two-line-bottom-space`              | Bottom padding for two-line items.                      |
| `--m3e-list-item-three-line-top-space`               | Top padding for three-line items.                       |
| `--m3e-list-item-three-line-bottom-space`            | Bottom padding for three-line items.                    |
| `--m3e-list-item-height`                             | Minimum height of the list item.                        |
| `--m3e-list-item-font-size`                          | Font size for main content.                             |
| `--m3e-list-item-font-weight`                        | Font weight for main content.                           |
| `--m3e-list-item-line-height`                        | Line height for main content.                           |
| `--m3e-list-item-tracking`                           | Letter spacing for main content.                        |
| `--m3e-list-item-overline-font-size`                 | Font size for overline slot.                            |
| `--m3e-list-item-overline-font-weight`               | Font weight for overline slot.                          |
| `--m3e-list-item-overline-line-height`               | Line height for overline slot.                          |
| `--m3e-list-item-overline-tracking`                  | Letter spacing for overline slot.                       |
| `--m3e-list-item-supporting-text-font-size`          | Font size for supporting text slot.                     |
| `--m3e-list-item-supporting-text-font-weight`        | Font weight for supporting text slot.                   |
| `--m3e-list-item-supporting-text-line-height`        | Line height for supporting text slot.                   |
| `--m3e-list-item-supporting-text-tracking`           | Letter spacing for supporting text slot.                |
| `--m3e-list-item-trailing-text-font-size`            | Font size for trailing supporting text slot.            |
| `--m3e-list-item-trailing-text-font-weight`          | Font weight for trailing supporting text slot.          |
| `--m3e-list-item-trailing-text-line-height`          | Line height for trailing supporting text slot.          |
| `--m3e-list-item-trailing-text-tracking`             | Letter spacing for trailing supporting text slot.       |
| `--m3e-list-item-icon-size`                          | Size for leading/trailing icons.                        |
| `--m3e-list-item-label-text-color`                   | Color for the main content.                             |
| `--m3e-list-item-overline-color`                     | Color for the overline slot.                            |
| `--m3e-list-item-supporting-text-color`              | Color for the supporting text slot.                     |
| `--m3e-list-item-leading-color`                      | Color for the leading content.                          |
| `--m3e-list-item-trailing-color`                     | Color for the trailing content.                         |
| `--m3e-list-item-container-color`                    | Background color of the list item.                      |
| `--m3e-list-item-container-shape`                    | Border radius of the list item.                         |
| `--m3e-list-item-container-shape-family`             | Corner family applied to all corners of the list item.  |
| `--m3e-list-item-container-shape-family-start-start` | Corner family of the block-start, inline-start corner.  |
| `--m3e-list-item-container-shape-family-start-end`   | Corner family of the block-start, inline-end corner.    |
| `--m3e-list-item-container-shape-family-end-start`   | Corner family of the block-end, inline-start corner.    |
| `--m3e-list-item-container-shape-family-end-end`     | Corner family of the block-end, inline-end corner.      |
| `--m3e-list-item-hover-container-shape`              | Border radius of the list item on hover.                |
| `--m3e-list-item-focus-container-shape`              | Border radius of the list item on focus.                |
| `--m3e-list-item-video-width`                        | Width of the video slot.                                |
| `--m3e-list-item-video-height`                       | Height of the video slot.                               |
| `--m3e-list-item-video-shape`                        | Border radius of the video slot.                        |
| `--m3e-list-item-video-shape-family`                 | Corner family applied to all corners of the video slot. |
| `--m3e-list-item-video-shape-family-start-start`     | Corner family of the block-start, inline-start corner.  |
| `--m3e-list-item-video-shape-family-start-end`       | Corner family of the block-start, inline-end corner.    |
| `--m3e-list-item-video-shape-family-end-start`       | Corner family of the block-end, inline-start corner.    |
| `--m3e-list-item-video-shape-family-end-end`         | Corner family of the block-end, inline-end corner.      |
| `--m3e-list-item-image-width`                        | Width of the image slot.                                |
| `--m3e-list-item-image-height`                       | Height of the image slot.                               |
| `--m3e-list-item-image-shape`                        | Border radius of the image slot.                        |
| `--m3e-list-item-image-shape-family`                 | Corner family applied to all corners of the image slot. |
| `--m3e-list-item-image-shape-family-start-start`     | Corner family of the block-start, inline-start corner.  |
| `--m3e-list-item-image-shape-family-start-end`       | Corner family of the block-start, inline-end corner.    |
| `--m3e-list-item-image-shape-family-end-start`       | Corner family of the block-end, inline-start corner.    |
| `--m3e-list-item-image-shape-family-end-end`         | Corner family of the block-end, inline-end corner.      |
| `--m3e-list-item-disabled-label-text-color`          | Color for the main content when disabled.               |
| `--m3e-list-item-disabled-label-text-opacity`        | Opacity for the main content when disabled.             |
| `--m3e-list-item-disabled-overline-color`            | Color for the overline slot when disabled.              |
| `--m3e-list-item-disabled-overline-opacity`          | Opacity for the overline slot when disabled.            |
| `--m3e-list-item-disabled-supporting-text-color`     | Color for the supporting text slot when disabled.       |
| `--m3e-list-item-disabled-supporting-text-opacity`   | Opacity for the supporting text slot when disabled.     |
| `--m3e-list-item-disabled-leading-color`             | Color for the leading content when disabled.            |
| `--m3e-list-item-disabled-leading-opacity`           | Opacity for the leading content when disabled.          |
| `--m3e-list-item-disabled-trailing-color`            | Color for the trailing content when disabled.           |
| `--m3e-list-item-disabled-trailing-opacity`          | Opacity for the trailing content when disabled.         |
| `--m3e-list-item-hover-state-layer-color`            | Color for the hover state layer.                        |
| `--m3e-list-item-hover-state-layer-opacity`          | Opacity for the hover state layer.                      |
| `--m3e-list-item-focus-state-layer-color`            | Color for the focus state layer.                        |
| `--m3e-list-item-focus-state-layer-opacity`          | Opacity for the focus state layer.                      |
| `--m3e-list-item-pressed-state-layer-color`          | Color for the pressed state layer.                      |
| `--m3e-list-item-pressed-state-layer-opacity`        | Opacity for the pressed state layer.                    |
| `--m3e-list-item-disabled-media-opacity`             | Opacity for media elements when disabled.               |
| `--m3e-list-item-three-line-top-offset`              | Top offset for media in three line items.               |

### 🗂️ m3e-list-action

This section details the attributes, slots, events, CSS parts, and CSS custom properties available for the `m3e-list-action` component.

#### 🧩 Slots

| Slot              | Description                                    |
| ----------------- | ---------------------------------------------- |
| _(default)_       | Renders the content of the list item.          |
| `leading`         | Renders the leading content of the list item.  |
| `overline`        | Renders the overline of the list item.         |
| `supporting-text` | Renders the supporting text of the list item.  |
| `trailing`        | Renders the trailing content of the list item. |

#### ⚙️ Attributes

| Attribute  | Type                          | Default  | Description                                                                          |
| ---------- | ----------------------------- | -------- | ------------------------------------------------------------------------------------ |
| `disabled` | `boolean`                     | `false`  | Whether the element is disabled.                                                     |
| `download` | `string`                      | —        | Whether the link button will be downloaded.                                          |
| `href`     | `string`                      | —        | The URL to which the link button points.                                             |
| `lines`    | `"auto" \| "1" \| "2" \| "3"` | `"auto"` | Number of lines to use for layout, or `auto` to detect the count from rendered text. |
| `rel`      | `string`                      | —        | The relationship between the target of the link button and the document.             |
| `target`   | `string`                      | —        | The target of the link button.                                                       |

#### 📡 Events

| Event   | Description                             |
| ------- | --------------------------------------- |
| `click` | Dispatched when the element is clicked. |

#### 🧱 CSS Parts

| Part     | Description                |
| -------- | -------------------------- |
| `button` | The interactive list item. |

#### 🎛️ CSS Custom Properties

| Property                                             | Description                                             |
| ---------------------------------------------------- | ------------------------------------------------------- |
| `--m3e-list-item-between-space`                      | Horizontal gap between elements.                        |
| `--m3e-list-item-padding-inline`                     | Horizontal padding for the list item.                   |
| `--m3e-list-item-padding-block`                      | Vertical padding for the list item.                     |
| `--m3e-list-item-height`                             | Minimum height of the list item.                        |
| `--m3e-list-item-font-size`                          | Font size for main content.                             |
| `--m3e-list-item-font-weight`                        | Font weight for main content.                           |
| `--m3e-list-item-line-height`                        | Line height for main content.                           |
| `--m3e-list-item-tracking`                           | Letter spacing for main content.                        |
| `--m3e-list-item-overline-font-size`                 | Font size for overline slot.                            |
| `--m3e-list-item-overline-font-weight`               | Font weight for overline slot.                          |
| `--m3e-list-item-overline-line-height`               | Line height for overline slot.                          |
| `--m3e-list-item-overline-tracking`                  | Letter spacing for overline slot.                       |
| `--m3e-list-item-supporting-text-font-size`          | Font size for supporting text slot.                     |
| `--m3e-list-item-supporting-text-font-weight`        | Font weight for supporting text slot.                   |
| `--m3e-list-item-supporting-text-line-height`        | Line height for supporting text slot.                   |
| `--m3e-list-item-supporting-text-tracking`           | Letter spacing for supporting text slot.                |
| `--m3e-list-item-trailing-text-font-size`            | Font size for trailing supporting text slot.            |
| `--m3e-list-item-trailing-text-font-weight`          | Font weight for trailing supporting text slot.          |
| `--m3e-list-item-trailing-text-line-height`          | Line height for trailing supporting text slot.          |
| `--m3e-list-item-trailing-text-tracking`             | Letter spacing for trailing supporting text slot.       |
| `--m3e-list-item-icon-size`                          | Size for leading/trailing icons.                        |
| `--m3e-list-item-label-text-color`                   | Color for the main content.                             |
| `--m3e-list-item-overline-color`                     | Color for the overline slot.                            |
| `--m3e-list-item-supporting-text-color`              | Color for the supporting text slot.                     |
| `--m3e-list-item-leading-color`                      | Color for the leading content.                          |
| `--m3e-list-item-trailing-color`                     | Color for the trailing content.                         |
| `--m3e-list-item-container-color`                    | Background color of the list item.                      |
| `--m3e-list-item-container-shape`                    | Border radius of the list item.                         |
| `--m3e-list-item-container-shape-family`             | Corner family applied to all corners of the list item.  |
| `--m3e-list-item-container-shape-family-start-start` | Corner family of the block-start, inline-start corner.  |
| `--m3e-list-item-container-shape-family-start-end`   | Corner family of the block-start, inline-end corner.    |
| `--m3e-list-item-container-shape-family-end-start`   | Corner family of the block-end, inline-start corner.    |
| `--m3e-list-item-container-shape-family-end-end`     | Corner family of the block-end, inline-end corner.      |
| `--m3e-list-item-hover-container-shape`              | Border radius of the list item on hover.                |
| `--m3e-list-item-focus-container-shape`              | Border radius of the list item on focus.                |
| `--m3e-list-item-video-width`                        | Width of the video slot.                                |
| `--m3e-list-item-video-height`                       | Height of the video slot.                               |
| `--m3e-list-item-video-shape`                        | Border radius of the video slot.                        |
| `--m3e-list-item-video-shape-family`                 | Corner family applied to all corners of the video slot. |
| `--m3e-list-item-video-shape-family-start-start`     | Corner family of the block-start, inline-start corner.  |
| `--m3e-list-item-video-shape-family-start-end`       | Corner family of the block-start, inline-end corner.    |
| `--m3e-list-item-video-shape-family-end-start`       | Corner family of the block-end, inline-start corner.    |
| `--m3e-list-item-video-shape-family-end-end`         | Corner family of the block-end, inline-end corner.      |
| `--m3e-list-item-image-width`                        | Width of the image slot.                                |
| `--m3e-list-item-image-height`                       | Height of the image slot.                               |
| `--m3e-list-item-image-shape`                        | Border radius of the image slot.                        |
| `--m3e-list-item-image-shape-family`                 | Corner family applied to all corners of the image slot. |
| `--m3e-list-item-image-shape-family-start-start`     | Corner family of the block-start, inline-start corner.  |
| `--m3e-list-item-image-shape-family-start-end`       | Corner family of the block-start, inline-end corner.    |
| `--m3e-list-item-image-shape-family-end-start`       | Corner family of the block-end, inline-start corner.    |
| `--m3e-list-item-image-shape-family-end-end`         | Corner family of the block-end, inline-end corner.      |
| `--m3e-list-item-avatar-size`                        | Size of the avatar slot.                                |
| `--m3e-list-item-avatar-shape`                       | Border radius of the avatar slot.                       |
| `--m3e-list-item-avatar-font-size`                   | Font size for avatar slot.                              |
| `--m3e-list-item-avatar-font-weight`                 | Font weight for avatar slot.                            |
| `--m3e-list-item-avatar-line-height`                 | Line height for avatar slot.                            |
| `--m3e-list-item-avatar-tracking`                    | Letter spacing for avatar slot.                         |
| `--m3e-list-item-avatar-color`                       | Background color of the avatar slot.                    |
| `--m3e-list-item-avatar-label-color`                 | Text color of the avatar slot.                          |
| `--m3e-list-item-disabled-label-text-color`          | Color for the main content when disabled.               |
| `--m3e-list-item-disabled-label-text-opacity`        | Opacity for the main content when disabled.             |
| `--m3e-list-item-disabled-overline-color`            | Color for the overline slot when disabled.              |
| `--m3e-list-item-disabled-overline-opacity`          | Opacity for the overline slot when disabled.            |
| `--m3e-list-item-disabled-supporting-text-color`     | Color for the supporting text slot when disabled.       |
| `--m3e-list-item-disabled-supporting-text-opacity`   | Opacity for the supporting text slot when disabled.     |
| `--m3e-list-item-disabled-leading-color`             | Color for the leading content when disabled.            |
| `--m3e-list-item-disabled-leading-opacity`           | Opacity for the leading content when disabled.          |
| `--m3e-list-item-disabled-trailing-color`            | Color for the trailing content when disabled.           |
| `--m3e-list-item-disabled-trailing-opacity`          | Opacity for the trailing content when disabled.         |
| `--m3e-list-item-hover-state-layer-color`            | Color for the hover state layer.                        |
| `--m3e-list-item-hover-state-layer-opacity`          | Opacity for the hover state layer.                      |
| `--m3e-list-item-focus-state-layer-color`            | Color for the focus state layer.                        |
| `--m3e-list-item-focus-state-layer-opacity`          | Opacity for the focus state layer.                      |
| `--m3e-list-item-pressed-state-layer-color`          | Color for the pressed state layer.                      |
| `--m3e-list-item-pressed-state-layer-opacity`        | Opacity for the pressed state layer.                    |
| `--m3e-list-item-disabled-media-opacity`             | Opacity for media elements when disabled.               |
| `--m3e-list-item-three-line-top-offset`              | Top offset for media in three line items.               |

### 🗂️ m3e-list-option

This section details the attributes, slots, events, and CSS custom properties available for the `m3e-list-option` component.

#### 🧩 Slots

| Slot              | Description                                    |
| ----------------- | ---------------------------------------------- |
| _(default)_       | Renders the content of the list item.          |
| `leading`         | Renders the leading content of the list item.  |
| `overline`        | Renders the overline of the list item.         |
| `supporting-text` | Renders the supporting text of the list item.  |
| `trailing`        | Renders the trailing content of the list item. |

#### ⚙️ Attributes

| Attribute  | Type                          | Default  | Description                                                                          |
| ---------- | ----------------------------- | -------- | ------------------------------------------------------------------------------------ |
| `disabled` | `boolean`                     | `false`  | Whether the element is disabled.                                                     |
| `lines`    | `"auto" \| "1" \| "2" \| "3"` | `"auto"` | Number of lines to use for layout, or `auto` to detect the count from rendered text. |
| `selected` | `boolean`                     | `false`  | Whether the element is selected.                                                     |

#### 📡 Events

| Event         | Description                                   |
| ------------- | --------------------------------------------- |
| `beforeinput` | Dispatched before the selected state changes. |
| `input`       | Dispatched when the selected state changes.   |
| `change`      | Dispatched when the selected state changes.   |
| `click`       | Dispatched when the element is clicked.       |

#### 🎛️ CSS Custom Properties

| Property                                               | Description                                             |
| ------------------------------------------------------ | ------------------------------------------------------- |
| `--m3e-list-item-between-space`                        | Horizontal gap between elements.                        |
| `--m3e-list-item-padding-inline`                       | Horizontal padding for the list item.                   |
| `--m3e-list-item-padding-block`                        | Vertical padding for the list item.                     |
| `--m3e-list-item-height`                               | Minimum height of the list item.                        |
| `--m3e-list-item-font-size`                            | Font size for main content.                             |
| `--m3e-list-item-font-weight`                          | Font weight for main content.                           |
| `--m3e-list-item-line-height`                          | Line height for main content.                           |
| `--m3e-list-item-tracking`                             | Letter spacing for main content.                        |
| `--m3e-list-item-overline-font-size`                   | Font size for overline slot.                            |
| `--m3e-list-item-overline-font-weight`                 | Font weight for overline slot.                          |
| `--m3e-list-item-overline-line-height`                 | Line height for overline slot.                          |
| `--m3e-list-item-overline-tracking`                    | Letter spacing for overline slot.                       |
| `--m3e-list-item-supporting-text-font-size`            | Font size for supporting text slot.                     |
| `--m3e-list-item-supporting-text-font-weight`          | Font weight for supporting text slot.                   |
| `--m3e-list-item-supporting-text-line-height`          | Line height for supporting text slot.                   |
| `--m3e-list-item-supporting-text-tracking`             | Letter spacing for supporting text slot.                |
| `--m3e-list-item-trailing-text-font-size`              | Font size for trailing supporting text slot.            |
| `--m3e-list-item-trailing-text-font-weight`            | Font weight for trailing supporting text slot.          |
| `--m3e-list-item-trailing-text-line-height`            | Line height for trailing supporting text slot.          |
| `--m3e-list-item-trailing-text-tracking`               | Letter spacing for trailing supporting text slot.       |
| `--m3e-list-item-icon-size`                            | Size for leading/trailing icons.                        |
| `--m3e-list-item-label-text-color`                     | Color for the main content.                             |
| `--m3e-list-item-overline-color`                       | Color for the overline slot.                            |
| `--m3e-list-item-supporting-text-color`                | Color for the supporting text slot.                     |
| `--m3e-list-item-leading-color`                        | Color for the leading content.                          |
| `--m3e-list-item-trailing-color`                       | Color for the trailing content.                         |
| `--m3e-list-item-container-color`                      | Background color of the list item.                      |
| `--m3e-list-item-container-shape`                      | Border radius of the list item.                         |
| `--m3e-list-item-container-shape-family`               | Corner family applied to all corners of the list item.  |
| `--m3e-list-item-container-shape-family-start-start`   | Corner family of the block-start, inline-start corner.  |
| `--m3e-list-item-container-shape-family-start-end`     | Corner family of the block-start, inline-end corner.    |
| `--m3e-list-item-container-shape-family-end-start`     | Corner family of the block-end, inline-start corner.    |
| `--m3e-list-item-container-shape-family-end-end`       | Corner family of the block-end, inline-end corner.      |
| `--m3e-list-item-hover-container-shape`                | Border radius of the list item on hover.                |
| `--m3e-list-item-focus-container-shape`                | Border radius of the list item on focus.                |
| `--m3e-list-item-video-width`                          | Width of the video slot.                                |
| `--m3e-list-item-video-height`                         | Height of the video slot.                               |
| `--m3e-list-item-video-shape`                          | Border radius of the video slot.                        |
| `--m3e-list-item-video-shape-family`                   | Corner family applied to all corners of the video slot. |
| `--m3e-list-item-video-shape-family-start-start`       | Corner family of the block-start, inline-start corner.  |
| `--m3e-list-item-video-shape-family-start-end`         | Corner family of the block-start, inline-end corner.    |
| `--m3e-list-item-video-shape-family-end-start`         | Corner family of the block-end, inline-start corner.    |
| `--m3e-list-item-video-shape-family-end-end`           | Corner family of the block-end, inline-end corner.      |
| `--m3e-list-item-image-width`                          | Width of the image slot.                                |
| `--m3e-list-item-image-height`                         | Height of the image slot.                               |
| `--m3e-list-item-image-shape`                          | Border radius of the image slot.                        |
| `--m3e-list-item-image-shape-family`                   | Corner family applied to all corners of the image slot. |
| `--m3e-list-item-image-shape-family-start-start`       | Corner family of the block-start, inline-start corner.  |
| `--m3e-list-item-image-shape-family-start-end`         | Corner family of the block-start, inline-end corner.    |
| `--m3e-list-item-image-shape-family-end-start`         | Corner family of the block-end, inline-start corner.    |
| `--m3e-list-item-image-shape-family-end-end`           | Corner family of the block-end, inline-end corner.      |
| `--m3e-list-item-disabled-label-text-color`            | Color for the main content when disabled.               |
| `--m3e-list-item-disabled-label-text-opacity`          | Opacity for the main content when disabled.             |
| `--m3e-list-item-disabled-overline-color`              | Color for the overline slot when disabled.              |
| `--m3e-list-item-disabled-overline-opacity`            | Opacity for the overline slot when disabled.            |
| `--m3e-list-item-disabled-supporting-text-color`       | Color for the supporting text slot when disabled.       |
| `--m3e-list-item-disabled-supporting-text-opacity`     | Opacity for the supporting text slot when disabled.     |
| `--m3e-list-item-disabled-leading-color`               | Color for the leading content when disabled.            |
| `--m3e-list-item-disabled-leading-opacity`             | Opacity for the leading content when disabled.          |
| `--m3e-list-item-disabled-trailing-color`              | Color for the trailing content when disabled.           |
| `--m3e-list-item-disabled-trailing-opacity`            | Opacity for the trailing content when disabled.         |
| `--m3e-list-item-hover-state-layer-color`              | Color for the hover state layer.                        |
| `--m3e-list-item-hover-state-layer-opacity`            | Opacity for the hover state layer.                      |
| `--m3e-list-item-focus-state-layer-color`              | Color for the focus state layer.                        |
| `--m3e-list-item-focus-state-layer-opacity`            | Opacity for the focus state layer.                      |
| `--m3e-list-item-pressed-state-layer-color`            | Color for the pressed state layer.                      |
| `--m3e-list-item-pressed-state-layer-opacity`          | Opacity for the pressed state layer.                    |
| `--m3e-list-item-disabled-media-opacity`               | Opacity for media elements when disabled.               |
| `--m3e-list-item-three-line-top-offset`                | Top offset for media in three line items.               |
| `--m3e-list-item-selected-label-text-color`            | Selected color for the main content.                    |
| `--m3e-list-item-selected-overline-color`              | Selected color for the overline slot.                   |
| `--m3e-list-item-selected-supporting-text-color`       | Selected color for the supporting text slot.            |
| `--m3e-list-item-selected-leading-color`               | Selected color for the leading content.                 |
| `--m3e-list-item-selected-trailing-color`              | Selected color for the trailing content.                |
| `--m3e-list-item-selected-container-color`             | Selected background color of the list item.             |
| `--m3e-list-item-selected-container-shape`             | Selected border radius of the list item.                |
| `--m3e-list-item-selected-disabled-container-color`    | Selected background color when disabled.                |
| `--m3e-list-item-selected-disabled-container-opacity`  | Selected opacity when disabled.                         |
| `--m3e-list-item-selected-hover-state-layer-color`     | Color for the hover state layer when selected.          |
| `--m3e-list-item-selected-hover-state-layer-opacity`   | Opacity for the hover state layer when selected.        |
| `--m3e-list-item-selected-focus-state-layer-color`     | Color for the focus state layer when selected.          |
| `--m3e-list-item-selected-focus-state-layer-opacity`   | Opacity for the focus state layer when selected.        |
| `--m3e-list-item-selected-pressed-state-layer-color`   | Color for the pressed state layer when selected.        |
| `--m3e-list-item-selected-pressed-state-layer-opacity` | Opacity for the pressed state layer when selected.      |

### 🗂️ m3e-action-list

This section details the attributes, slots and CSS custom properties available for the `m3e-action-list` component.

#### 🧩 Slots

| Slot        | Description                    |
| ----------- | ------------------------------ |
| _(default)_ | Renders the items of the list. |

#### ⚙️ Attributes

| Attribute | Type                          | Default      | Description                         |
| --------- | ----------------------------- | ------------ | ----------------------------------- |
| `variant` | `"standard"` \| `"segmented"` | `"standard"` | The appearance variant of the list. |

#### 🎛️ CSS Custom Properties

| Property                                                  | Description                                                  |
| --------------------------------------------------------- | ------------------------------------------------------------ |
| `--m3e-list-divider-inset-start-size`                     | Start inset for dividers within the list.                    |
| `--m3e-list-divider-inset-end-size`                       | End inset for dividers within the list.                      |
| `--m3e-segmented-list-segment-gap`                        | Gap between list items in segmented variant.                 |
| `--m3e-segmented-list-container-shape`                    | Border radius of the segmented list container.               |
| `--m3e-segmented-list-container-shape-family`             | Corner family of the segmented list's outer corners.         |
| `--m3e-segmented-list-container-shape-family-start-start` | Corner family of the block-start, inline-start outer corner. |
| `--m3e-segmented-list-container-shape-family-start-end`   | Corner family of the block-start, inline-end outer corner.   |
| `--m3e-segmented-list-container-shape-family-end-start`   | Corner family of the block-end, inline-start outer corner.   |
| `--m3e-segmented-list-container-shape-family-end-end`     | Corner family of the block-end, inline-end outer corner.     |
| `--m3e-segmented-list-item-container-color`               | Background color of items in segmented variant.              |
| `--m3e-segmented-list-item-container-shape`               | Border radius of items in segmented variant.                 |
| `--m3e-segmented-list-item-hover-container-shape`         | Border radius of items in segmented variant on hover.        |
| `--m3e-segmented-list-item-focus-container-shape`         | Border radius of items in segmented variant on focus.        |
| `--m3e-segmented-list-item-selected-container-shape`      | Border radius of items in segmented variant when selected.   |

### 🗂️ m3e-selection-list

This section details the attributes, slots and CSS custom properties available for the `m3e-selection-list` component.

#### 🧩 Slots

| Slot        | Description                    |
| ----------- | ------------------------------ |
| _(default)_ | Renders the items of the list. |

#### ⚙️ Attributes

| Attribute                  | Type                          | Default      | Description                              |
| -------------------------- | ----------------------------- | ------------ | ---------------------------------------- |
| `variant`                  | `"standard"` \| `"segmented"` | `"standard"` | The appearance variant of the list.      |
| `multi`                    | `boolean`                     | `false`      | Whether multiple items can be selected.  |
| `hide-selection-indicator` | `boolean`                     | `false`      | Whether to hide the selection indicator. |

#### 📡 Events

| Event         | Description                                                |
| ------------- | ---------------------------------------------------------- |
| `beforeinput` | Dispatched before the selected state of an option changes. |
| `input`       | Dispatched when the selected state of an option changes.   |
| `change`      | Dispatched when the selected state of an option changes.   |

#### 🎛️ CSS Custom Properties

| Property                                                  | Description                                                  |
| --------------------------------------------------------- | ------------------------------------------------------------ |
| `--m3e-list-divider-inset-start-size`                     | Start inset for dividers within the list.                    |
| `--m3e-list-divider-inset-end-size`                       | End inset for dividers within the list.                      |
| `--m3e-segmented-list-segment-gap`                        | Gap between list items in segmented variant.                 |
| `--m3e-segmented-list-container-shape`                    | Border radius of the segmented list container.               |
| `--m3e-segmented-list-container-shape-family`             | Corner family of the segmented list's outer corners.         |
| `--m3e-segmented-list-container-shape-family-start-start` | Corner family of the block-start, inline-start outer corner. |
| `--m3e-segmented-list-container-shape-family-start-end`   | Corner family of the block-start, inline-end outer corner.   |
| `--m3e-segmented-list-container-shape-family-end-start`   | Corner family of the block-end, inline-start outer corner.   |
| `--m3e-segmented-list-container-shape-family-end-end`     | Corner family of the block-end, inline-end outer corner.     |
| `--m3e-segmented-list-item-container-color`               | Background color of items in segmented variant.              |
| `--m3e-segmented-list-item-container-shape`               | Border radius of items in segmented variant.                 |
| `--m3e-segmented-list-item-hover-container-shape`         | Border radius of items in segmented variant on hover.        |
| `--m3e-segmented-list-item-focus-container-shape`         | Border radius of items in segmented variant on focus.        |
| `--m3e-segmented-list-item-selected-container-shape`      | Border radius of items in segmented variant when selected.   |

### 🗂️ m3e-expandable-list-item

This section details the attributes, slots, events, CSS parts, and CSS custom properties available for the `m3e-expandable-list-item` component.

#### 🧩 Slots

| Slot              | Description                                             |
| ----------------- | ------------------------------------------------------- |
| _(default)_       | Renders the content of the list item.                   |
| `leading`         | Renders the leading content of the list item.           |
| `overline`        | Renders the overline of the list item.                  |
| `supporting-text` | Renders the supporting text of the list item.           |
| `toggle-icon`     | Renders a custom icon for the expand/collapse toggle.   |
| `items`           | Container for child list items displayed when expanded. |

#### ⚙️ Attributes

| Attribute  | Type                          | Default  | Description                                                                          |
| ---------- | ----------------------------- | -------- | ------------------------------------------------------------------------------------ |
| `disabled` | `boolean`                     | `false`  | Whether the element is disabled.                                                     |
| `lines`    | `"auto" \| "1" \| "2" \| "3"` | `"auto"` | Number of lines to use for layout, or `auto` to detect the count from rendered text. |
| `open`     | `boolean`                     | `false`  | Whether the item is expanded.                                                        |

#### 📡 Events

| Event     | Description                               |
| --------- | ----------------------------------------- |
| `opening` | Dispatched when the item begins to open.  |
| `opened`  | Dispatched when the item has opened.      |
| `closing` | Dispatched when the item begins to close. |
| `closed`  | Dispatched when the item has closed.      |

#### 🧱 CSS Parts

| Part     | Description                                     |
| -------- | ----------------------------------------------- |
| `button` | The button that expands and collapses the item. |

#### 🎛️ CSS Custom Properties

| Property                                                                    | Description                                                        |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `--m3e-expandable-list-item-toggle-icon-container-width`                    | Width of the toggle icon container.                                |
| `--m3e-expandable-list-item-toggle-icon-container-shape`                    | Border radius of the toggle icon container.                        |
| `--m3e-expandable-list-item-toggle-icon-container-shape-family`             | Corner family applied to all corners of the toggle icon container. |
| `--m3e-expandable-list-item-toggle-icon-container-shape-family-start-start` | Corner family of the block-start, inline-start corner.             |
| `--m3e-expandable-list-item-toggle-icon-container-shape-family-start-end`   | Corner family of the block-start, inline-end corner.               |
| `--m3e-expandable-list-item-toggle-icon-container-shape-family-end-start`   | Corner family of the block-end, inline-start corner.               |
| `--m3e-expandable-list-item-toggle-icon-container-shape-family-end-end`     | Corner family of the block-end, inline-end corner.                 |
| `--m3e-expandable-list-item-toggle-icon-size`                               | Size of the toggle icon.                                           |
| `--m3e-expandable-list-item-expanded-toggle-icon-container-color`           | Background color of the toggle icon container when expanded.       |
| `--m3e-list-item-between-space`                                             | Horizontal gap between elements.                                   |
| `--m3e-list-item-padding-inline`                                            | Horizontal padding for the list item.                              |
| `--m3e-list-item-padding-block`                                             | Vertical padding for the list item.                                |
| `--m3e-list-item-height`                                                    | Minimum height of the list item.                                   |
| `--m3e-list-item-font-size`                                                 | Font size for main content.                                        |
| `--m3e-list-item-font-weight`                                               | Font weight for main content.                                      |
| `--m3e-list-item-line-height`                                               | Line height for main content.                                      |
| `--m3e-list-item-tracking`                                                  | Letter spacing for main content.                                   |
| `--m3e-list-item-overline-font-size`                                        | Font size for overline slot.                                       |
| `--m3e-list-item-overline-font-weight`                                      | Font weight for overline slot.                                     |
| `--m3e-list-item-overline-line-height`                                      | Line height for overline slot.                                     |
| `--m3e-list-item-overline-tracking`                                         | Letter spacing for overline slot.                                  |
| `--m3e-list-item-supporting-text-font-size`                                 | Font size for supporting text slot.                                |
| `--m3e-list-item-supporting-text-font-weight`                               | Font weight for supporting text slot.                              |
| `--m3e-list-item-supporting-text-line-height`                               | Line height for supporting text slot.                              |
| `--m3e-list-item-supporting-text-tracking`                                  | Letter spacing for supporting text slot.                           |
| `--m3e-list-item-trailing-text-font-size`                                   | Font size for trailing supporting text slot.                       |
| `--m3e-list-item-trailing-text-font-weight`                                 | Font weight for trailing supporting text slot.                     |
| `--m3e-list-item-trailing-text-line-height`                                 | Line height for trailing supporting text slot.                     |
| `--m3e-list-item-trailing-text-tracking`                                    | Letter spacing for trailing supporting text slot.                  |
| `--m3e-list-item-icon-size`                                                 | Size for leading/trailing icons.                                   |
| `--m3e-list-item-label-text-color`                                          | Color for the main content.                                        |
| `--m3e-list-item-overline-color`                                            | Color for the overline slot.                                       |
| `--m3e-list-item-supporting-text-color`                                     | Color for the supporting text slot.                                |
| `--m3e-list-item-leading-color`                                             | Color for the leading content.                                     |
| `--m3e-list-item-trailing-color`                                            | Color for the trailing content.                                    |
| `--m3e-list-item-container-color`                                           | Background color of the list item.                                 |
| `--m3e-list-item-container-shape`                                           | Border radius of the list item.                                    |
| `--m3e-list-item-container-shape-family`                                    | Corner family applied to all corners of the list item.             |
| `--m3e-list-item-container-shape-family-start-start`                        | Corner family of the block-start, inline-start corner.             |
| `--m3e-list-item-container-shape-family-start-end`                          | Corner family of the block-start, inline-end corner.               |
| `--m3e-list-item-container-shape-family-end-start`                          | Corner family of the block-end, inline-end corner.                 |
| `--m3e-list-item-container-shape-family-end-end`                            | Corner family of the block-end, inline-end corner.                 |
| `--m3e-list-item-hover-container-shape`                                     | Border radius of the list item on hover.                           |
| `--m3e-list-item-focus-container-shape`                                     | Border radius of the list item on focus.                           |
| `--m3e-list-item-video-width`                                               | Width of the video slot.                                           |
| `--m3e-list-item-video-height`                                              | Height of the video slot.                                          |
| `--m3e-list-item-video-shape`                                               | Border radius of the video slot.                                   |
| `--m3e-list-item-video-shape-family`                                        | Corner family applied to all corners of the video slot.            |
| `--m3e-list-item-video-shape-family-start-start`                            | Corner family of the block-start, inline-start corner.             |
| `--m3e-list-item-video-shape-family-start-end`                              | Corner family of the block-start, inline-end corner.               |
| `--m3e-list-item-video-shape-family-end-start`                              | Corner family of the block-end, inline-start corner.               |
| `--m3e-list-item-video-shape-family-end-end`                                | Corner family of the block-end, inline-end corner.                 |
| `--m3e-list-item-image-width`                                               | Width of the image slot.                                           |
| `--m3e-list-item-image-height`                                              | Height of the image slot.                                          |
| `--m3e-list-item-image-shape`                                               | Border radius of the image slot.                                   |
| `--m3e-list-item-image-shape-family`                                        | Corner family applied to all corners of the image slot.            |
| `--m3e-list-item-image-shape-family-start-start`                            | Corner family of the block-start, inline-start corner.             |
| `--m3e-list-item-image-shape-family-start-end`                              | Corner family of the block-start, inline-end corner.               |
| `--m3e-list-item-image-shape-family-end-start`                              | Corner family of the block-end, inline-start corner.               |
| `--m3e-list-item-image-shape-family-end-end`                                | Corner family of the block-end, inline-end corner.                 |
| `--m3e-list-item-disabled-label-text-color`                                 | Color for the main content when disabled.                          |
| `--m3e-list-item-disabled-label-text-opacity`                               | Opacity for the main content when disabled.                        |
| `--m3e-list-item-disabled-overline-color`                                   | Color for the overline slot when disabled.                         |
| `--m3e-list-item-disabled-overline-opacity`                                 | Opacity for the overline slot when disabled.                       |
| `--m3e-list-item-disabled-supporting-text-color`                            | Color for the supporting text slot when disabled.                  |
| `--m3e-list-item-disabled-supporting-text-opacity`                          | Opacity for the supporting text slot when disabled.                |
| `--m3e-list-item-disabled-leading-color`                                    | Color for the leading content when disabled.                       |
| `--m3e-list-item-disabled-leading-opacity`                                  | Opacity for the leading content when disabled.                     |
| `--m3e-list-item-disabled-trailing-color`                                   | Color for the trailing content when disabled.                      |
| `--m3e-list-item-disabled-trailing-opacity`                                 | Opacity for the trailing content when disabled.                    |
| `--m3e-list-item-hover-state-layer-color`                                   | Color for the hover state layer.                                   |
| `--m3e-list-item-hover-state-layer-opacity`                                 | Opacity for the hover state layer.                                 |
| `--m3e-list-item-focus-state-layer-color`                                   | Color for the focus state layer.                                   |
| `--m3e-list-item-focus-state-layer-opacity`                                 | Opacity for the focus state layer.                                 |
| `--m3e-list-item-pressed-state-layer-color`                                 | Color for the pressed state layer.                                 |
| `--m3e-list-item-pressed-state-layer-opacity`                               | Opacity for the pressed state layer.                               |
| `--m3e-list-item-three-line-top-offset`                                     | Top offset for media in three line items.                          |
| `--m3e-list-item-disabled-media-opacity`                                    | Opacity for media when disabled.                                   |
