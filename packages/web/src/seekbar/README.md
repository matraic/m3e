# @m3e/web/seekbar

The `m3e-seekbar` component provides an interactive playback timeline with played, buffered, and remaining tracks. Designed according to Material 3 principles, it supports an animated wavy track, customizable value labels, and pointer and keyboard seeking. It can synchronize with an audio or video element or use application-supplied timeline values.

```ts
import "@m3e/web/seekbar";
```

## 🗂️ Elements

- `m3e-seekbar` — An interactive playback timeline with optional buffered progress.

## 🧪 Examples

Set `value`, `buffer-value`, and `max` to show playback and buffered progress. Values use application-defined units, such as seconds. Buffered progress does not constrain seeking.

```html
<m3e-seekbar value="28" buffer-value="70" max="100" aria-label="Playback position"></m3e-seekbar>
```

Use `variant="wavy"` and `playing` for an animated wave. The wave flattens while paused or seeking.

```html
<m3e-seekbar variant="wavy" playing value="28" buffer-value="70" max="100" aria-label="Playback position"></m3e-seekbar>
```

Use `labelled` to show a floating value label on handle hover, pointer dragging, or keyboard focus. Standalone labels display numeric values; media-bound labels display elapsed time.

```html
<m3e-seekbar labelled value="28" max="100" aria-label="Playback position"></m3e-seekbar>
```

Set `displayWith` to customize the label. The label follows the seek preview and does not replace `aria-valuetext`.

```js
const seekbar = document.querySelector("m3e-seekbar");
seekbar.displayWith = (value) => `${value} seconds`;
```

Use `disabled` to prevent interaction. A disabled seekbar still shows its label on handle hover.

```html
<m3e-seekbar disabled labelled value="28" max="100" aria-label="Playback position"></m3e-seekbar>
```

Set `for` to the ID of an `<audio>` or `<video>` element in the same DOM root to synchronize its timeline and commit seeks to its `currentTime`. Play and pause controls remain application-owned.

```html
<video id="media" src="video.mp4" preload="metadata" playsinline></video>
<m3e-seekbar for="media" variant="wavy" step="0" aria-label="Video playback position"></m3e-seekbar>
```

Bound values use seconds. Seeking is unavailable until the media has a finite, positive duration, or when the media reports an error; live streams with infinite duration are not supported. This does not change the author-supplied `disabled` property. Playback updates do not emit seekbar `input` or `change` events. Removing `for` restores the standalone timeline values from before attachment.

Listen for `input` to preview a seek and `change` to commit it. Cancel `beforeinput` to prevent a user value change. During seeking, the preview remains visible despite incoming playback updates. Pointer cancellation restores the latest application-supplied value (or the value at the start of the seek), or the current media position when bound, without emitting `change`.

Set `step="0"` for continuous pointer seeking; keyboard arrows then seek by one unit. Home and End select the endpoints; Page Up and Page Down move by ten increments. Enter and Space do not change the value or trigger their default page actions while the seekbar is focused.

Supply an accessible name using `aria-label` or `aria-labelledby`. A bound seekbar supplies formatted `aria-valuetext` for the preview and duration unless custom text is provided. Without `for`, the application owns playback, buffering, seek commits, and time formatting, including updating `aria-valuetext`.

Animations honor reduced motion and pause offscreen. The control reserves a 48px-high interaction area.

## 📖 API Reference

This section details the attributes, properties, events, and CSS custom properties available for the `m3e-seekbar` component.

### ⚙️ Attributes

| Attribute      | Type                 | Default  | Description                                                 |
| -------------- | -------------------- | -------- | ----------------------------------------------------------- |
| `buffer-value` | `number`             | `0`      | The buffered playback position.                             |
| `disabled`     | `boolean`            | `false`  | Whether the seekbar is disabled.                            |
| `for`          | `string`             |          | The ID of an audio or video element to control.             |
| `labelled`     | `boolean`            | `false`  | Whether to show a floating value label.                     |
| `max`          | `number`             | `100`    | The maximum playback position.                              |
| `min`          | `number`             | `0`      | The minimum playback position.                              |
| `playing`      | `boolean`            | `false`  | Whether playback is active.                                 |
| `step`         | `number`             | `1`      | The seek increment; zero allows continuous pointer seeking. |
| `value`        | `number`             | `0`      | The playback position.                                      |
| `variant`      | `"flat"` \| `"wavy"` | `"flat"` | The appearance of the played track.                         |

### 🔧 Properties

| Property      | Type                                  | Default | Description                                                      |
| ------------- | ------------------------------------- | ------- | ---------------------------------------------------------------- |
| `displayWith` | `((value: number) => string) \| null` | `null`  | Formats the value label; bound media defaults to formatted time. |
| `seeking`     | `boolean`                             |         | Whether the user is currently seeking. Read-only.                |

### 🔔 Events

| Event         | Description                                                  |
| ------------- | ------------------------------------------------------------ |
| `beforeinput` | Cancelable event dispatched before a user changes the value. |
| `input`       | Dispatched while the user seeks.                             |
| `change`      | Dispatched when the user commits a seek.                     |

### 🎛️ CSS Custom Properties

| Property                                | Description                                                |
| --------------------------------------- | ---------------------------------------------------------- |
| `--m3e-seekbar-min-width`               | Minimum inline size of the seekbar host.                   |
| `--m3e-seekbar-track-height`            | Thickness of the tracks.                                   |
| `--m3e-seekbar-track-color`             | Color of the remaining track.                              |
| `--m3e-seekbar-buffer-color`            | Color of the buffered track.                               |
| `--m3e-seekbar-active-color`            | Color of the played track and handle.                      |
| `--m3e-seekbar-disabled-track-color`    | Base color of the remaining track when disabled.           |
| `--m3e-seekbar-disabled-track-opacity`  | Opacity of the remaining track when disabled.              |
| `--m3e-seekbar-disabled-buffer-color`   | Base color of the buffered track when disabled.            |
| `--m3e-seekbar-disabled-buffer-opacity` | Opacity applied to the buffered track color when disabled. |
| `--m3e-seekbar-disabled-active-color`   | Base color of the played track and handle when disabled.   |
| `--m3e-seekbar-disabled-active-opacity` | Opacity of the played track and handle when disabled.      |
| `--m3e-seekbar-handle-width`            | Width of the handle.                                       |
| `--m3e-seekbar-handle-pressed-width`    | Width of the handle when seeking or keyboard-focused.      |
| `--m3e-seekbar-handle-height`           | Height of the handle.                                      |
| `--m3e-seekbar-handle-gap`              | Gap between the tracks and handle.                         |
| `--m3e-seekbar-wave-amplitude`          | Amplitude of the wave.                                     |
| `--m3e-seekbar-wave-wavelength`         | Wavelength of the wave.                                    |
| `--m3e-seekbar-label-width`             | Minimum width of the floating label.                       |
| `--m3e-seekbar-label-height`            | Height of the floating label.                              |
| `--m3e-seekbar-label-margin`            | Space between the floating label and handle.               |
| `--m3e-seekbar-label-shape`             | Corner shape of the floating label.                        |
| `--m3e-seekbar-label-container-color`   | Background color of the floating label.                    |
| `--m3e-seekbar-label-color`             | Text color of the floating label.                          |
| `--m3e-seekbar-label-font-size`         | Font size of the label text.                               |
| `--m3e-seekbar-label-font-weight`       | Font weight of the label text.                             |
| `--m3e-seekbar-label-line-height`       | Line height of the label text.                             |
| `--m3e-seekbar-label-tracking`          | Letter spacing of the label text.                          |

The disabled buffer color defaults to `--m3e-seekbar-buffer-color` when set, or the disabled active color at 50% opacity. The disabled buffer opacity defaults to 38% and is applied to that base color.
