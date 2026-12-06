# @m3e/web/autofill

The `m3e-autofill` element monitors a native input or textarea for browser autofill state changes.

```ts
import "@m3e/web/autofill";
```

## 🗂️ Elements

- `m3e-autofill` — A non-visual autofill monitor.

## 🧪 Examples

Associate the monitor with an input in the same document or shadow root.

```html
<input id="email" type="email" autocomplete="email">
<m3e-autofill for="email"></m3e-autofill>
```

```js
const monitor = document.querySelector("m3e-autofill");
monitor.addEventListener("autofill", (e) => {
  console.log("Autofilled:", e.detail.isAutofilled);
});
```

## 📖 API Reference

### ⚙️ Attributes

| Attribute | Type     | Description                                     |
| --------- | -------- | ----------------------------------------------- |
| `for`     | `string` | The ID of the input or textarea to monitor.     |

### 🔧 Properties

| Property       | Description                                               |
| -------------- | --------------------------------------------------------- |
| `control`      | The associated input or textarea, or `null` if none.       |
| `isAutofilled` | Whether the attached control is currently autofilled.      |

### 🔔 Events

| Event      | Description                                                          |
| ---------- | -------------------------------------------------------------------- |
| `autofill` | Dispatched when the autofill state changes. `detail.isAutofilled` is the new state. |

### 🛠️ Methods

| Method            | Description                                |
| ----------------- | ------------------------------------------ |
| `attach(control)` | Attaches the monitor to an input or textarea. |
| `detach()`        | Stops monitoring the attached control.     |

Detection relies on browser autofill selectors and CSS animations. It does not detect every password manager or
programmatic value change, and styles that disable or override the monitored control's animations can prevent
detection. The monitor does not alter autofill colors or include the field value in its event. When monitoring begins,
an already-autofilled control reports its state. Detaching resets the state without dispatching an event.
