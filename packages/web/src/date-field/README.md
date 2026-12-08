# @m3e/web/date-field

The `m3e-date-field` component combines segmented date and time entry with form-field presentation and integrated
pickers. The `date`, `time`, and `datetime` modes provide a calendar, a timepicker, or both.

The `value` property is a `Date` or `null`. The `value`, `min-date`, and `max-date` attributes accept the same
ISO-style strings as [`m3e-date-input`](../date-input/README.md). Form submission uses an ISO timestamp.

```ts
import "@m3e/web/date-field";
```

## 🗂️ Elements

- `m3e-date-field` — A date and time field with integrated pickers.

## 🧪 Examples

Provide a label to create a date field with segmented entry and a calendar picker.

```html
<m3e-date-field label="Date"></m3e-date-field>
```

Set an initial value using the `value` attribute.

```html
<m3e-date-field label="Date" value="2026-01-15"></m3e-date-field>
```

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

Set `specialDates` to highlight dates in the calendar.

```html
<m3e-date-field id="special-dates" label="Date" datepicker-start-at="2026-01-15"></m3e-date-field>
```

```js
document.querySelector("#special-dates").specialDates = (date) =>
  date.getFullYear() === 2026 && date.getMonth() === 0 && date.getDate() === 20;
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

Use `clearable` to offer a clear action, `readonly` to prevent editing, or `disabled` to disable the field.

```html
<m3e-date-field label="Clearable date" value="2026-01-15" clearable></m3e-date-field>
<!-- Additional fields omitted for brevity -->
```

Use a date field in a form.

```html
<form id="date-field-form" class="date-field-form">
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
  <output id="date-field-result" aria-live="polite"></output>
</form>
```

```css
.date-field-form {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 16px;
}

.date-field-form output {
  flex-basis: 100%;
}
```

```js
const form = document.querySelector("#date-field-form");
const result = document.querySelector("#date-field-result");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  result.textContent = `Appointment: ${new FormData(form).get("appointment")}`;
});
form.addEventListener("reset", () => {
  result.textContent = "";
});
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

### ⚙️ Attributes and properties

| Attribute                                                    | Default                                      | Description                                                                         |
| ------------------------------------------------------------ | -------------------------------------------- | ----------------------------------------------------------------------------------- |
| `label`, `name`                                              | `""`                                         | Field label and form name.                                                          |
| `value`                                                      | `null`                                       | Selected date and time; the property is a `Date` or `null`.                         |
| `type`                                                       | `"date"`                                     | `date`, `time`, or `datetime` entry.                                                |
| `time-format`                                                | `"12"`                                       | `12`, `24`, or `auto` time format.                                                  |
| `show-seconds`                                               | `false`                                      | Allow editing seconds.                                                              |
| `picker-variant`                                             | `"auto"`                                     | Presentation for both pickers: `auto`, `docked`, or `modal`.                        |
| `datepicker-start-view`                                      | `"month"`                                    | Initial calendar view: `month`, `year`, or `multi-year`.                            |
| `datepicker-start-at`                                        | `null`                                       | Initial calendar period as an ISO-style date.                                       |
| `specialDates`                                               | `null`                                       | Property-only predicate identifying dates to highlight in the calendar.             |
| `timepicker-orientation`                                     | `"vertical"`                                 | Timepicker layout: `vertical`, `horizontal`, or `auto`.                             |
| `timepicker-mode`                                            | `"dial"`                                     | Initial timepicker mode: `dial` or `input`.                                         |
| `timepicker-hide-mode-toggle`                                | `false`                                      | Hide the timepicker mode toggle.                                                    |
| `min-date`, `max-date`                                       | `null`                                       | Earliest and latest permitted dates.                                                |
| `min-time`, `max-time`                                       | `null`                                       | Earliest and latest permitted times.                                                |
| `blackoutDates`, `blackoutTimes`                             | unset                                        | Predicates that identify unavailable dates or times; properties only.               |
| `required`, `readonly`, `disabled`                           | `false`                                      | Validation and interaction states.                                                  |
| `variant`                                                    | `"outlined"`                                 | `outlined` or `filled` form-field appearance.                                       |
| `float-label`                                                | `"auto"`                                     | `auto` or `always` floating label.                                                  |
| `hide-label`                                                 | `false`                                      | Visually hide the label while keeping it accessible.                                |
| `hide-required-marker`                                       | `false`                                      | Hide the required marker.                                                           |
| `hide-subscript`                                             | `"auto"`                                     | Control hint and error visibility.                                                  |
| `hint-text`, `error-text`                                    | `""`                                         | Supporting and validation text.                                                     |
| `error`                                                      | `false`                                      | Apply `error-text` as a custom validity error.                                      |
| `prefix-text`, `suffix-text`                                 | `""`                                         | Text displayed before or after the input.                                           |
| `clearable`                                                  | `false`                                      | Show a clear button when an editable field has any entered segments.                |
| `clear-label`                                                | `"Clear"`                                    | Accessible label for the clear button.                                              |
| `datepicker-label`                                           | `"Open calendar"`                            | Accessible label for the calendar button.                                           |
| `timepicker-label`                                           | `"Open time picker"`                         | Accessible label for the timepicker button.                                         |
| `confirm-label`, `dismiss-label`                             | `"OK"`, `"Cancel"`                           | Labels for both pickers' confirmation and dismissal buttons.                        |
| `calendar-label`                                             | `"Select date"`                              | Calendar picker header label.                                                       |
| `previous-month-label`, `next-month-label`                   | `"Previous month"`, `"Next month"`           | Calendar month navigation labels.                                                   |
| `previous-year-label`, `next-year-label`                     | `"Previous year"`, `"Next year"`             | Calendar year navigation labels.                                                    |
| `previous-multi-year-label`, `next-multi-year-label`         | `"Previous 24 years"`, `"Next 24 years"`     | Calendar multi-year navigation labels.                                              |
| `timepicker-dial-label`, `timepicker-input-label`            | `"Select time"`, `"Edit time"`               | Timepicker dial and input mode headers.                                             |
| `timepicker-mode-toggle-label`                               | `"Toggle input picker"`                      | Accessible label for the timepicker mode toggle.                                    |
| `timepicker-period-toggle-label`                             | `"AM or PM"`                                 | Accessible label for the timepicker period toggle.                                  |
| `month-label`, `day-label`, `year-label`                     | `"Month"`, `"Day"`, `"Year"`                 | Accessible date segment labels.                                                     |
| `hour-label`, `minute-label`, `second-label`, `period-label` | `"Hour"`, `"Minute"`, `"Second"`, `"Period"` | Accessible time segment labels; hour, minute, and second also label the timepicker. |

### 🧩 Slots

| Slot                                 | Description                        |
| ------------------------------------ | ---------------------------------- |
| `prefix`, `suffix`                   | Content before or after the input. |
| `clear-icon`                         | Overrides the default clear icon.  |
| `datepicker-icon`, `timepicker-icon` | Override the picker button icons.  |

### 🔔 Events

`beforeinput`, `input`, `change`, `clear`, and `invalid` are dispatched by the field. Canceling a cancelable
`beforeinput` prevents a segmented edit. Segment edits dispatch `input` even when the value is incomplete.
Clearing, including a partial entry, dispatches `input` followed by `clear`.
Timepicker editing events do not bubble from the field; confirming a changed selection dispatches `change`.
Capture listeners can still observe the timepicker's native composed editing events.

### 🛠️ Methods and properties

The field exposes `form`, `labels`, `willValidate`, `validity`, and `validationMessage`, and provides `focus()`,
`blur()`, `clear()`, `checkValidity()`, `reportValidity()`, and `setCustomValidity()`.

### 🎛️ CSS Custom Properties

Set these properties on the field to style its form field, input, and action buttons.

| Property                                      | Description                              |
| --------------------------------------------- | ---------------------------------------- |
| `--m3e-form-field-font-size`                  | Form field text size.                    |
| `--m3e-form-field-font-weight`                | Form field text weight.                  |
| `--m3e-form-field-line-height`                | Form field text line height.             |
| `--m3e-form-field-tracking`                   | Form field text letter spacing.          |
| `--m3e-form-field-label-font-size`            | Floating label size.                     |
| `--m3e-form-field-label-font-weight`          | Floating label weight.                   |
| `--m3e-form-field-label-line-height`          | Floating label line height.              |
| `--m3e-form-field-label-tracking`             | Floating label letter spacing.           |
| `--m3e-form-field-subscript-font-size`        | Hint and error text size.                |
| `--m3e-form-field-subscript-font-weight`      | Hint and error text weight.              |
| `--m3e-form-field-subscript-line-height`      | Hint and error text line height.         |
| `--m3e-form-field-subscript-tracking`         | Hint and error text letter spacing.      |
| `--m3e-form-field-color`                      | Form field text color.                   |
| `--m3e-form-field-subscript-color`            | Hint and error text color.               |
| `--m3e-form-field-invalid-color`              | Invalid control color.                   |
| `--m3e-form-field-focused-outline-color`      | Focused outline color.                   |
| `--m3e-form-field-focused-color`              | Focused label color.                     |
| `--m3e-form-field-outline-color`              | Outlined variant outline color.          |
| `--m3e-form-field-container-color`            | Filled variant background color.         |
| `--m3e-form-field-hover-container-color`      | Filled variant hover background color.   |
| `--m3e-form-field-width`                      | Form field width.                        |
| `--m3e-form-field-icon-size`                  | Prefix, suffix, and action icon size.    |
| `--m3e-outlined-form-field-container-shape`   | Outlined container corner radius.        |
| `--m3e-form-field-container-shape`            | Filled container corner radius.          |
| `--m3e-form-field-hover-container-opacity`    | Filled variant hover background opacity. |
| `--m3e-form-field-disabled-color`             | Disabled text color.                     |
| `--m3e-form-field-disabled-opacity`           | Disabled text opacity.                   |
| `--m3e-form-field-disabled-container-color`   | Disabled container background color.     |
| `--m3e-form-field-disabled-container-opacity` | Disabled container background opacity.   |
| `--m3e-date-input-color`                      | Date input text color.                   |
| `--m3e-date-input-disabled-color`             | Disabled date input text color.          |
| `--m3e-date-input-disabled-opacity`           | Disabled date input text opacity.        |
| `--m3e-date-input-focused-container-color`    | Focused segment background color.        |
| `--m3e-date-input-focused-color`              | Focused segment text color.              |
| `--m3e-calendar-item-special-container-color` | Highlighted date background color.       |
| `--m3e-calendar-item-special-color`           | Highlighted date text color.             |
| `--m3e-calendar-item-special-ripple-color`    | Highlighted date ripple color.           |
| `--m3e-calendar-item-special-hover-color`     | Highlighted date hover state layer.      |
| `--m3e-calendar-item-special-focus-color`     | Highlighted date focus state layer.      |
| `--m3e-icon-button-icon-color`                | Action icon color.                       |
| `--m3e-icon-button-hover-icon-color`          | Action icon color on hover.              |
| `--m3e-icon-button-focus-icon-color`          | Action icon color on focus.              |
| `--m3e-icon-button-pressed-icon-color`        | Action icon color when pressed.          |
