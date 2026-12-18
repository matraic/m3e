# @m3e/web/autofill

The `m3e-autofill` element monitors a native input or textarea for browser autofill state changes.
It detects changes through browser autofill selectors and CSS animations and emits an `autofill`
event when the state changes.

It does not detect every password manager or programmatic value change, and styles that disable or override the
monitored control's animations can prevent detection. The monitor does not alter autofill colors or include the field
value in its event. When monitoring begins, an already-autofilled control reports its state. Detaching resets the state
without dispatching an event.

```ts
import "@m3e/web/autofill";
```

## 🗂️ Elements

- `m3e-autofill` — A non-visual element that monitors a native input or textarea for browser autofill.

## 🧪 Examples

```html
<label for="autofill-address">Street address</label>
<input id="autofill-address" name="address" type="text" autocomplete="street-address">
<m3e-autofill id="autofill-monitor" for="autofill-address"></m3e-autofill>
```

```js
const monitor = document.querySelector("#autofill-monitor");
monitor.addEventListener("autofill", (e) => {
  console.log("Autofilled:", e.detail.isAutofilled);
});
```

## 📖 API Reference

This section details the attributes and events available for the `m3e-autofill` component.

### ⚙️ Attributes

| Attribute | Type     | Description                                 |
| --------- | -------- | ------------------------------------------- |
| `for`     | `string` | The ID of the input or textarea to monitor. |

### 🔔 Events

| Event      | Description                                                                         |
| ---------- | ----------------------------------------------------------------------------------- |
| `autofill` | Dispatched when the autofill state changes. `detail.isAutofilled` is the new state. |
