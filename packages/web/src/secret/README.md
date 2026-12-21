# @m3e/web/secret

The `m3e-secret` is a security-aware component that obfuscates sensitive content until the application reveals it. When concealed, it displays the optional placeholder slot or falls back to the default slot. The masked presentation can be blurred, blacked out, covered with static noise, or shown without an effect. With `variant="none"` and no placeholder, the default content remains visible. Secrets with the same nonempty name in a document or shadow root form a group in which revealing one conceals the others. The component does not retrieve or protect content and applications must authorize access before supplying protected values.

```ts
import "@m3e/web/secret";
```

## 🗂️ Elements

- `m3e-secret` — Obfuscates sensitive content until the application reveals it.
- `m3e-secret-toggle` — An element, nested within a clickable element, used to toggle the revealed state of a secret.

## 🧪 Examples

Format a value for a concealed placeholder.

```ts
import { formatSecret } from "@m3e/web/secret";

const placeholder = formatSecret("123-45-6789", { mask: "show-last", preserveFormatting: true });
// "•••-••-6789"
```

`formatSecret` supports `full`, `show-first`, `show-last`, and `show-first-last`. Its `leading` and `trailing` options
default to 2 and 4 Unicode code points. If the requested visible count would reveal the whole value, all maskable
characters are concealed. `preserveFormatting` leaves non-letter, non-number, non-mark characters visible, including
potentially sensitive symbols. Values consisting only of those characters are fully masked. `fixedLength` replaces a
full value with a fixed number of mask characters. This formatter does not retrieve or protect the original value.

Display a safe masked value until content is shown.

```html
<m3e-secret id="account-content" class="account-value">
  <span slot="placeholder">0000 0000</span>
  <span>0000 1234</span>
</m3e-secret>
<m3e-button variant="tonal" id="account-toggle" toggle>
  Show account content
  <span slot="selected">Hide account content</span>
  <m3e-secret-toggle for="account-content"></m3e-secret-toggle>
</m3e-button>
```

```css
.account-value {
  font-variant-numeric: tabular-nums;
}
```

Apply a blackout to content when no placeholder slot is provided.

```html
<m3e-secret variant="blackout">Example content</m3e-secret>
```

Use static noise to conceal content.

```html
<m3e-secret variant="noise">Example content</m3e-secret>
```

Conceal a paragraph using block layout.

```html
<m3e-secret id="private-note" class="paragraph-content" variant="blur">
  <p>
    This is an illustrative private note. It contains example text rather than protected information and wraps onto
    additional lines when the available space is narrow.
  </p>
</m3e-secret>
<m3e-button id="private-note-toggle" variant="tonal" toggle>
  Show private note
  <span slot="selected">Hide private note</span>
  <m3e-secret-toggle for="private-note"></m3e-secret-toggle>
</m3e-button>
```

```css
.paragraph-content {
  display: block;
  margin-bottom: 16px;
}
.paragraph-content p {
  margin: 0;
}
```

Group secrets so revealing one conceals the others.

```html
<m3e-secret id="primary-account" name="account-details" variant="none">
  <span slot="placeholder">•••• 1234</span><span class="group-value"></span>
</m3e-secret>
<m3e-button id="primary-account-toggle" variant="tonal" toggle>
  Show primary account
  <span slot="selected">Hide primary account</span>
  <m3e-secret-toggle for="primary-account"></m3e-secret-toggle>
</m3e-button>
<!-- Additional items omitted for brevity -->
```

## 📖 API Reference

This section details the attributes, methods, events, slots, and CSS custom properties available for the secret components.

### 🗂️ m3e-secret

#### ⚙️ Attributes

| Attribute         | Type                                              | Default            | Description                                                                       |
| ----------------- | ------------------------------------------------- | ------------------ | --------------------------------------------------------------------------------- |
| `variant`         | `"blackout"` \| `"blur"` \| `"noise"` \| `"none"` | `"blackout"`       | The appearance of content while concealed.                                        |
| `open`            | `boolean`                                         | `false`            | Whether the default slot is revealed.                                             |
| `name`            | `string`                                          | `""`               | Groups secrets within the same document or shadow root so only one is revealed.   |
| `concealed-label` | `string`                                          | `"Content hidden"` | Text exposed to assistive technology when fallback content is visually concealed. |

#### 🧩 Slots

| Slot          | Description                                                                                     |
| ------------- | ----------------------------------------------------------------------------------------------- |
| _(default)_   | Content displayed when revealed and used as a fallback when no placeholder content is supplied. |
| `placeholder` | Safe content displayed while concealed.                                                         |

#### 🔔 Events

| Event          | Description                                                                                                |
| -------------- | ---------------------------------------------------------------------------------------------------------- |
| `beforetoggle` | Dispatched before a presentation change after the initial render. Opening can be canceled, closing cannot. |
| `toggle`       | Dispatched after the initial render when the presentation changes, with `oldState` and `newState`.         |

#### 🛠️ Methods

| Method         | Description                          |
| -------------- | ------------------------------------ |
| `show(): void` | Reveals the default slot.            |
| `hide(): void` | Restores the concealed presentation. |

#### 🎛️ CSS Custom Properties

| Property                           | Description                                               |
| ---------------------------------- | --------------------------------------------------------- |
| `--m3e-secret-blackout-color`      | Color of the blackout overlay.                            |
| `--m3e-secret-blur-radius`         | Blur radius applied to concealed content.                 |
| `--m3e-secret-noise-color`         | Opaque background color beneath the static noise overlay. |
| `--m3e-secret-noise-texture-color` | Color of the static noise texture.                        |

### 🗂️ m3e-secret-toggle

#### ⚙️ Attributes

| Attribute | Type     | Default | Description                             |
| --------- | -------- | ------- | --------------------------------------- |
| `for`     | `string` |         | The identifier of the secret to toggle. |
