# Natural Volume for YouTube

*[Česky](README.md)*

## What it does

An extension for Brave and other Chromium browsers (111+). YouTube's volume slider is linear, so the top half barely does anything and most of the change is crammed into the bottom. This extension turns it into a power curve that is closer to how we hear. It also applies to the arrow keys.

| Slider | Original (exponent 1) | Exponent 2 | Exponent 3 (default) |
|---|---|---|---|
| 75% | −2.5 dB | −5 dB | −7.5 dB |
| 50% | −6 dB | −12 dB | −18 dB |
| 25% | −12 dB | −24 dB | −36 dB |

Exponent 3 matches the system volume in PipeWire and PulseAudio.

## Installation

1. Open `brave://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select the `extension/` folder.
3. Reload any open YouTube tabs.

## Usage

Click the extension icon. The switch turns it on or off, and the slider below sets the exponent from 1 to 4. Changes apply immediately, without reloading the page. The language (Czech or English) follows the browser.

## If the volume still barely changes

Check your sound card's effects. On Linux, the Sound Blaster Z has a Smart Volume feature that cancels out the change:

```bash
amixer -c Creative sset 'FX: Smart Volume' off
sudo alsactl store
```

## License

[MIT](LICENSE). You are free to use, modify and share this extension as long as you keep the copyright notice and the license text.
