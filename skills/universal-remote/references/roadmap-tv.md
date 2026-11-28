# Coming next: controlling a TV with no app on the TV

**Status: planned, being built by Kyle. Not finished yet.**

## The idea

Most smart TVs, game consoles and streaming boxes accept a plain **USB keyboard and mouse**. So instead of installing an app on the TV, plug in a tiny USB device that *pretends to be* a keyboard and mouse, and drive it from the same phone page.

```
Phone page  --Wi-Fi-->  small USB device (acts as keyboard + mouse)  --USB-->  TV
```

## Likely build

- A microcontroller with native USB (for example an ESP32-S3 or a Raspberry Pi Pico W) running USB HID (keyboard, mouse and media keys) plus Wi-Fi.
- It serves (or connects to) the same phone interface, and uses the same small input protocol: move, click, scroll, key, text.
- Media keys (play/pause, volume, back, home) matter more on a TV than on a PC.

## Open questions

- **Private access:** a Wi-Fi network you control, with pairing; the device should never be reachable from the internet.
- Which TVs accept HID mouse and keyboard input, and what each key does on each platform.
- Power: run from the TV's USB port.

Contributions and test reports for specific TVs are welcome once the first version is published.
