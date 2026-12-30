# @m3e/web/date-field

The `m3e-date-field` component combines `m3e-date-input` with `m3e-form-field`, supports date and time entry with integrated pickers, and participates in form submission and constraint validation.

```ts
import "@m3e/web/date-field";
```

## 🗂️ Elements

- `m3e-date-field` — A segmented date and time field with integrated form-field presentation and picker support.

## 🧪 Examples

Provide a label to create a date field with segmented entry and a calendar picker.

```html
<m3e-date-field label="Date"></m3e-date-field>
```

Set `variant` to `outlined` or `filled`.

```html
<m3e-date-field label="Outlined"></m3e-date-field> <m3e-date-field label="Filled" variant="filled"></m3e-date-field>
```

Fields use the expressive appearance by default. Set `appearance="baseline"` to use the baseline treatment.

```html
<m3e-date-field label="Date" appearance="baseline"></m3e-date-field>
```

Set an initial value using the `value` attribute.

```html
<m3e-date-field label="Date" value="2026-01-15"></m3e-date-field>
```

Use `secret` to conceal sensitive content until it is revealed.

```html
<m3e-date-field
  label="Date of birth"
  value="1990-01-15"
  secret
  secret-variant="none"
  secret-placeholder="●●/●●/●●●●"
></m3e-date-field>
```

Generate a secret placeholder from the displayed segments.

```html
<m3e-date-field
  label="Date of birth"
  value="1990-01-15"
  secret
  secret-variant="none"
  secret-mask="full"
  secret-mask-preserve-formatting
></m3e-date-field>
```

Secret mode is visual presentation, not a security boundary. It does not change the value, form submission, or
validation. Segments and pickers cannot be used while concealed. The visibility button remains available when
read-only and is omitted when disabled. Applications must authorize access before supplying protected values.
Generated placeholders use the displayed locale-dependent segments, including partial entries. A nonempty
`secret-placeholder` takes precedence over `secretMaskFormatter`, which takes precedence over `secret-mask`.
With `secret-variant="none"` and no replacement, the value remains visible.

Use `type` to choose date, time, or combined date and time entry.

```html
<m3e-date-field label="Date"></m3e-date-field>
<m3e-date-field label="Time" type="time"></m3e-date-field>
<m3e-date-field label="Appointment" type="datetime"></m3e-date-field>
```

Choose a date or time with the integrated pickers.

```html
<m3e-date-field label="Appointment" type="datetime" value="2026-01-15T14:30:00"></m3e-date-field>
```

Configure the integrated pickers.

```html
<m3e-date-field label="Date" datepicker-start-view="year" datepicker-start-at="2026-01-15"></m3e-date-field>
<m3e-date-field label="Time" type="time" timepicker-mode="input" timepicker-hide-mode-toggle></m3e-date-field>
```

Set the variant, supporting text, and floating label.

```html
<m3e-date-field label="Outlined" hint-text="Choose a date" hide-subscript="never"></m3e-date-field>
<m3e-date-field label="Filled" variant="filled" float-label="always"></m3e-date-field>
```

Use `hide-label` to visually hide a label while keeping it accessible.

```html
<m3e-date-field label="Appointment date" hide-label></m3e-date-field>
```

Set `time-format` to `12`, `24`, or `auto`.

```html
<m3e-date-field label="Time" type="time" time-format="24" value="2026-01-15T14:30:00"></m3e-date-field>
```

Use `show-seconds` to edit seconds.

```html
<m3e-date-field label="Time" type="time" show-seconds value="2026-01-15T14:30:45"></m3e-date-field>
```

Use `min-date` and `max-date` to restrict dates.

```html
<m3e-date-field label="Date" value="2026-01-15" min-date="2026-01-01" max-date="2026-01-31"> </m3e-date-field>
```

Set `blackoutDates` to identify unavailable dates.

```html
<m3e-date-field id="blackout-dates" label="Weekday" value="2026-01-15"></m3e-date-field>
```

```js
document.querySelector("#blackout-dates").blackoutDates = (date) => date.getDay() === 0 || date.getDay() === 6;
```

Set `specialDates` to identify dates to highlight and `specialDateLabel` to
provide date-specific accessible descriptions. Dates without a custom
description use the localized generic description.

```html
<m3e-date-field id="special-dates" label="Date" datepicker-start-at="2026-01-15"></m3e-date-field>
```

```js
const dateField = document.querySelector("#special-dates");
dateField.specialDates = (date) => date.getFullYear() === 2026 && date.getMonth() === 0 && date.getDate() === 20;
dateField.specialDateLabel = (date) =>
  date.getFullYear() === 2026 && date.getMonth() === 0 && date.getDate() === 20 ? "Public holiday" : null;
```

Use `min-time` and `max-time` to restrict times.

```html
<m3e-date-field
  label="Time"
  type="time"
  time-format="24"
  value="2026-01-15T10:30:00"
  min-time="09:00"
  max-time="17:00"
></m3e-date-field>
```

Set `blackoutTimes` to identify unavailable times.

```html
<m3e-date-field id="blackout-times" label="Time" type="time" time-format="24" value="2026-01-15T10:30:00">
</m3e-date-field>
```

```js
document.querySelector("#blackout-times").blackoutTimes = (time) => time.hour === 12;
```

Use `required` for a required value or `error` to apply a custom validity error.

```html
<m3e-date-field label="Date" required error-text="Choose a date"></m3e-date-field>
<m3e-date-field
  label="Appointment"
  type="datetime"
  value="2026-01-15T14:30:00"
  error
  error-text="This appointment is unavailable"
></m3e-date-field>
```

Use `clearable` to provide a clear button.

```html
<m3e-date-field label="Date" value="2026-01-15" clearable clear-label="Clear date"></m3e-date-field>
```

Use `prefix-text` and `suffix-text` for text adornments.

```html
<m3e-date-field label="Date" value="2026-01-15" prefix-text="From"></m3e-date-field>
```

Use `readonly` to prevent editing or `disabled` to disable the field.

```html
<m3e-date-field label="Read-only date" value="2026-01-15" readonly></m3e-date-field>
<m3e-date-field label="Disabled date" value="2026-01-15" disabled></m3e-date-field>
```

Use a date field in a form.

```html
<form>
  <m3e-date-field
    label="Appointment"
    name="appointment"
    type="datetime"
    required
    clearable
    error-text="Choose an appointment"
  ></m3e-date-field>
  <m3e-button variant="filled" type="submit">Submit</m3e-button>
  <m3e-button type="reset">Reset</m3e-button>
</form>
```

Set `--md-sys-density-scale` to adjust the field's density.

```html
<m3e-date-field label="Density -3" class="density-3"></m3e-date-field>
<!-- Additional fields omitted for brevity -->
```

```css
.density-3 {
  --md-sys-density-scale: -3;
}
```

Customize picker labels for localization.

```html
<m3e-date-field
  label="Appointment"
  type="datetime"
  calendar-label="Choose a date"
  timepicker-dial-label="Choose a time"
  confirm-label="Apply"
  dismiss-label="Back"
></m3e-date-field>
```

## 📖 API Reference

This section details the attributes, events, slots, and CSS custom properties available for the `m3e-date-field` component.

### ⚙️ Attributes

| Attribute                         | Type                                                                           | Default                 | Description                                               |
| --------------------------------- | ------------------------------------------------------------------------------ | ----------------------- | --------------------------------------------------------- |
| `label`                           | `string`                                                                       | `""`                    | Field label.                                              |
| `name`                            | `string`                                                                       | `""`                    | Name used in form submission.                             |
| `value`                           | `Date \| null`                                                                 | `null`                  | Selected date and time.                                   |
| `type`                            | `"date"` \| `"time"` \| `"datetime"`                                           | `"date"`                | Date and time entry mode.                                 |
| `time-format`                     | `"12"` \| `"24"` \| `"auto"`                                                   | `"12"`                  | Time format.                                              |
| `show-seconds`                    | `boolean`                                                                      | `false`                 | Allow editing seconds.                                    |
| `picker-variant`                  | `"auto"` \| `"docked"` \| `"modal"`                                            | `"auto"`                | Presentation for both pickers.                            |
| `datepicker-start-view`           | `"month"` \| `"year"` \| `"multi-year"`                                        | `"month"`               | Initial calendar view.                                    |
| `datepicker-start-at`             | `Date \| null`                                                                 | `null`                  | Initial calendar period.                                  |
| `timepicker-orientation`          | `"vertical"` \| `"horizontal"` \| `"auto"`                                     | `"vertical"`            | Timepicker layout.                                        |
| `timepicker-mode`                 | `"dial"` \| `"input"`                                                          | `"dial"`                | Initial timepicker mode.                                  |
| `timepicker-hide-mode-toggle`     | `boolean`                                                                      | `false`                 | Hide the timepicker mode toggle.                          |
| `min-date`                        | `Date \| null`                                                                 | `null`                  | Earliest permitted date.                                  |
| `max-date`                        | `Date \| null`                                                                 | `null`                  | Latest permitted date.                                    |
| `min-time`                        | `TimeParts \| null`                                                            | `null`                  | Earliest permitted time.                                  |
| `max-time`                        | `TimeParts \| null`                                                            | `null`                  | Latest permitted time.                                    |
| `required`                        | `boolean`                                                                      | `false`                 | Whether a value is required.                              |
| `readonly`                        | `boolean`                                                                      | `false`                 | Whether the field is read-only.                           |
| `disabled`                        | `boolean`                                                                      | `false`                 | Whether the field is disabled.                            |
| `secret`                          | `boolean`                                                                      | `false`                 | Visually conceal the value until revealed.                |
| `secret-variant`                  | `"blackout"` \| `"blur"` \| `"noise"` \| `"none"`                              | `"blackout"`            | Concealed presentation.                                   |
| `secret-placeholder`              | `string`                                                                       | `""`                    | Safe replacement text.                                    |
| `secret-mask`                     | `"none"` \| `"full"` \| `"show-first"` \| `"show-last"` \| `"show-first-last"` | `"none"`                | Generated placeholder pattern.                            |
| `secret-mask-leading`             | `number`                                                                       | `2`                     | Leading characters to show.                               |
| `secret-mask-trailing`            | `number`                                                                       | `4`                     | Trailing characters to show.                              |
| `secret-mask-preserve-formatting` | `boolean`                                                                      | `false`                 | Preserve non-letter, non-number, non-mark characters.     |
| `secret-mask-fixed-length`        | `number`                                                                       | `0`                     | Fixed full-mask length, or zero to match the value.       |
| `secret-revealed`                 | `boolean`                                                                      | `false`                 | Whether the secret is revealed.                           |
| `secret-conceal-on-blur`          | `boolean`                                                                      | `false`                 | Conceal secret content when focus leaves the field.       |
| `secret-loading`                  | `boolean`                                                                      | `false`                 | Whether secret content is loading.                        |
| `show-secret-label`               | `string`                                                                       | `"Show secret"`         | Accessible label for revealing.                           |
| `hide-secret-label`               | `string`                                                                       | `"Hide secret"`         | Accessible label for concealing.                          |
| `variant`                         | `"outlined"` \| `"filled"`                                                     | `"outlined"`            | Form-field appearance.                                    |
| `appearance`                      | `"baseline"` \| `"expressive"`                                                 | `"expressive"`          | Visual treatment of the field.                            |
| `float-label`                     | `"auto"` \| `"always"`                                                         | `"auto"`                | Whether the label floats always or only when needed.      |
| `hide-label`                      | `boolean`                                                                      | `false`                 | Visually hide the label while keeping it accessible.      |
| `hide-required-marker`            | `boolean`                                                                      | `false`                 | Hide the required marker.                                 |
| `hide-subscript`                  | `"auto"` \| `"always"` \| `"never"`                                            | `"auto"`                | Control hint and error visibility.                        |
| `hint-text`                       | `string`                                                                       | `""`                    | Supporting text displayed when valid.                     |
| `error-text`                      | `string`                                                                       | `""`                    | Text displayed when invalid.                              |
| `error`                           | `boolean`                                                                      | `false`                 | Apply `error-text` as a custom validity error.            |
| `prefix-text`                     | `string`                                                                       | `""`                    | Text displayed before the input.                          |
| `suffix-text`                     | `string`                                                                       | `""`                    | Text displayed after the input.                           |
| `clearable`                       | `boolean`                                                                      | `false`                 | Show a clear button when editable segments are populated. |
| `clear-label`                     | `string`                                                                       | `"Clear"`               | Accessible label for the clear button.                    |
| `datepicker-label`                | `string`                                                                       | `"Open calendar"`       | Accessible label for the calendar button.                 |
| `timepicker-label`                | `string`                                                                       | `"Open time picker"`    | Accessible label for the timepicker button.               |
| `confirm-label`                   | `string`                                                                       | `"OK"`                  | Picker confirmation button label.                         |
| `dismiss-label`                   | `string`                                                                       | `"Cancel"`              | Picker dismissal button label.                            |
| `calendar-label`                  | `string`                                                                       | `"Select date"`         | Calendar picker header label.                             |
| `previous-month-label`            | `string`                                                                       | `"Previous month"`      | Calendar previous-month button label.                     |
| `next-month-label`                | `string`                                                                       | `"Next month"`          | Calendar next-month button label.                         |
| `previous-year-label`             | `string`                                                                       | `"Previous year"`       | Calendar previous-year button label.                      |
| `next-year-label`                 | `string`                                                                       | `"Next year"`           | Calendar next-year button label.                          |
| `previous-multi-year-label`       | `string`                                                                       | `"Previous 24 years"`   | Calendar previous multi-year button label.                |
| `next-multi-year-label`           | `string`                                                                       | `"Next 24 years"`       | Calendar next multi-year button label.                    |
| `range-start-label`               | `string`                                                                       | `"Range start"`         | Calendar range-start date description.                    |
| `range-end-label`                 | `string`                                                                       | `"Range end"`           | Calendar range-end date description.                      |
| `timepicker-dial-label`           | `string`                                                                       | `"Select time"`         | Timepicker dial mode header.                              |
| `timepicker-input-label`          | `string`                                                                       | `"Edit time"`           | Timepicker input mode header.                             |
| `timepicker-mode-toggle-label`    | `string`                                                                       | `"Toggle input picker"` | Accessible label for the timepicker mode toggle.          |
| `timepicker-period-toggle-label`  | `string`                                                                       | `"AM or PM"`            | Accessible label for the timepicker period toggle.        |
| `month-label`                     | `string`                                                                       | `"Month"`               | Accessible label for the month segment.                   |
| `day-label`                       | `string`                                                                       | `"Day"`                 | Accessible label for the day segment.                     |
| `year-label`                      | `string`                                                                       | `"Year"`                | Accessible label for the year segment.                    |
| `hour-label`                      | `string`                                                                       | `"Hour"`                | Accessible label for the hour segment and timepicker.     |
| `minute-label`                    | `string`                                                                       | `"Minute"`              | Accessible label for the minute segment and timepicker.   |
| `second-label`                    | `string`                                                                       | `"Second"`              | Accessible label for the second segment and timepicker.   |
| `period-label`                    | `string`                                                                       | `"Period"`              | Accessible label for the period segment.                  |

### Properties

| Property              | Type                        | Description                                                                     |
| --------------------- | --------------------------- | ------------------------------------------------------------------------------- |
| `secretMaskFormatter` | `(value: string) => string` | Pure function that formats a concealed placeholder from the displayed segments. |

### 🧩 Slots

| Slot                       | Description                           |
| -------------------------- | ------------------------------------- |
| `prefix`                   | Content before the input.             |
| `suffix`                   | Content after the input.              |
| `clear-icon`               | Overrides the default clear icon.     |
| `datepicker-icon`          | Overrides the calendar button icon.   |
| `timepicker-icon`          | Overrides the timepicker button icon. |
| `show-secret-icon`         | Overrides the reveal icon.            |
| `hide-secret-icon`         | Overrides the conceal icon.           |
| `secret-loading-indicator` | Content shown while loading.          |

### 🔔 Events

| Event         | Description                                                             |
| ------------- | ----------------------------------------------------------------------- |
| `beforeinput` | Before a segmented edit. Cancel the event to prevent a cancelable edit. |
| `input`       | Dispatched after an edit, including an incomplete entry or a clear.     |
| `change`      | Dispatched when the user commits a change.                              |
| `clear`       | Dispatched when the field is cleared, following `input`.                |
| `invalid`     | Dispatched when constraint validation fails.                            |
| `revealing`   | A cancelable `Event` before secret content is revealed.                 |
| `revealed`    | An `Event` dispatched after secret content is revealed.                 |
| `concealed`   | An `Event` dispatched after secret content is concealed.                |

Timepicker editing events do not bubble from the field, but confirming a changed selection dispatches `change`.
Capture listeners can still observe the timepicker's native composed editing events.

### 🎛️ CSS Custom Properties

Set these properties on the field to style its form field, input, and action buttons.

| Property                                      | Description                                  |
| --------------------------------------------- | -------------------------------------------- |
| `--m3e-form-field-font-size`                  | Form field text size.                        |
| `--m3e-form-field-font-weight`                | Form field text weight.                      |
| `--m3e-form-field-line-height`                | Form field text line height.                 |
| `--m3e-form-field-tracking`                   | Form field text letter spacing.              |
| `--m3e-form-field-label-font-size`            | Floating label size.                         |
| `--m3e-form-field-label-font-weight`          | Floating label weight.                       |
| `--m3e-form-field-label-line-height`          | Floating label line height.                  |
| `--m3e-form-field-label-tracking`             | Floating label letter spacing.               |
| `--m3e-form-field-subscript-font-size`        | Hint and error text size.                    |
| `--m3e-form-field-subscript-font-weight`      | Hint and error text weight.                  |
| `--m3e-form-field-subscript-line-height`      | Hint and error text line height.             |
| `--m3e-form-field-subscript-tracking`         | Hint and error text letter spacing.          |
| `--m3e-form-field-color`                      | Form field text color.                       |
| `--m3e-form-field-subscript-color`            | Hint and error text color.                   |
| `--m3e-form-field-invalid-color`              | Invalid control color.                       |
| `--m3e-form-field-invalid-container-color`    | Filled expressive container color when invalid. |
| `--m3e-form-field-invalid-state-layer-color`  | Expressive state layer color when invalid.       |
| `--m3e-form-field-focus-state-layer-color`    | Expressive state layer color when focused.       |
| `--m3e-form-field-focus-state-layer-opacity`  | Expressive state layer opacity when focused.     |
| `--m3e-form-field-focused-outline-color`      | Focused outline color.                       |
| `--m3e-form-field-focused-color`              | Focused label color.                         |
| `--m3e-form-field-outline-color`              | Outlined variant outline color.              |
| `--m3e-form-field-container-color`            | Filled variant background color.             |
| `--m3e-form-field-hover-container-color`      | Hover state layer color.                     |
| `--m3e-form-field-width`                      | Form field width.                            |
| `--m3e-form-field-icon-size`                  | Prefix, suffix, and action icon size.        |
| `--m3e-form-field-prefix-text-trailing-space` | Space between prefix text and the control.   |
| `--m3e-form-field-suffix-text-leading-space`  | Space between the control and suffix text.   |
| `--m3e-outlined-form-field-container-shape`   | Outlined container corner radius.            |
| `--m3e-form-field-container-shape`            | Filled container corner radius.              |
| `--m3e-form-field-hover-container-opacity`    | Hover state layer opacity.                   |
| `--m3e-form-field-disabled-color`             | Disabled text color.                         |
| `--m3e-form-field-disabled-opacity`           | Disabled text opacity.                       |
| `--m3e-form-field-disabled-container-color`   | Disabled container background color.         |
| `--m3e-form-field-disabled-container-opacity` | Disabled container background opacity.       |
| `--m3e-date-input-color`                      | Date input text color.                       |
| `--m3e-date-input-disabled-color`             | Disabled date input text color.              |
| `--m3e-date-input-disabled-opacity`           | Disabled date input text opacity.            |
| `--m3e-date-input-focused-container-color`    | Focused segment background color.            |
| `--m3e-date-input-focused-color`              | Focused segment text color.                  |
| `--m3e-calendar-item-special-container-color` | Highlighted date background color.           |
| `--m3e-calendar-item-special-color`           | Highlighted date text color.                 |
| `--m3e-calendar-item-special-ripple-color`    | Highlighted date ripple color.               |
| `--m3e-calendar-item-special-hover-color`     | Highlighted date hover state layer.          |
| `--m3e-calendar-item-special-focus-color`     | Highlighted date focus state layer.          |
| `--m3e-icon-button-icon-color`                | Action icon color.                           |
| `--m3e-icon-button-hover-icon-color`          | Action icon color on hover.                  |
| `--m3e-icon-button-focus-icon-color`          | Action icon color on focus.                  |
| `--m3e-icon-button-pressed-icon-color`        | Action icon color when pressed.              |
| `--m3e-secret-blackout-color`                 | Color of the blackout overlay.               |
| `--m3e-secret-blur-radius`                    | Blur radius applied to concealed content.    |
| `--m3e-secret-noise-color`                    | Opaque background beneath the noise overlay. |
| `--m3e-secret-noise-texture-color`            | Color of the static noise texture.           |
