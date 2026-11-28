# Architecture

```
iPhone (browser or app)  --HTTPS over Tailscale-->  tailscale serve :<port>  --HTTP-->  127.0.0.1:<local port>
                                                                                           |  remote server (Node.js)
                                                                                           v
                                                                                 input helper (OS-level mouse/keyboard)
```

## Pieces

**1. Remote server (Node.js, about 200 lines).**
- `http.createServer(...).listen(<local port>, '127.0.0.1')`. Never `0.0.0.0`.
- Serves a fixed list of files: `/` (index.html), `/remote.js`, `/remote.css`. Anything else is 404.
- Sends a strict Content-Security-Policy: `default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self' wss://<your address>; frame-ancestors 'none'; base-uri 'none'`.
- API (all `POST`, JSON, `Content-Type: application/json`, plus a custom header such as `X-Remote: 1`):
  - `/session` returns `{ token, target }`, where `target` is the host the token is for.
  - `/input` takes `X-Session: <token>` and a batch of up to 12 events.
  - `/presence` is a heartbeat every few seconds; no heartbeat means the session expires.
  - `/disconnect` ends the session.
- Optional: a WebSocket `/input-stream` for lower latency, with the token sent as the first message.

**2. Input events (the whole protocol).** Keep it small and validated:

| Event | Shape | Limits |
|---|---|---|
| move | `["move", dx, dy]` | integers, clamp to ±1024 |
| scroll | `["scroll", ticks]` | clamp to ±12 |
| click | `["click", "left" \| "right"]` | |
| button | `["button", "down" \| "up" \| "pulse"]` | for drag; auto-release if pulses stop |
| key | `["key", name, modifierMask]` | `name` from a fixed allow-list (letters, digits, F1–F12, arrows, Enter, Esc, Tab, media keys...) |
| text | `["text", string]` | up to 512 characters, typed as Unicode, never run |

**3. Input helper.** The part that actually moves the mouse and presses keys at OS level.
- **Windows:** a small helper program using `SendInput` (C#, C++ or Rust), started by the server and fed one validated JSON line per event on stdin. The server stays in JavaScript; only the helper touches the OS.
- **macOS:** `CGEventPost` (needs the Accessibility permission). **Linux:** `uinput` or `xdotool` (X11) / `ydotool` (Wayland).
- The helper should refuse anything that isn't one of the event shapes above.

**4. Phone page.** Plain HTML, CSS and JS. No framework needed. See `phone-ui.md`.

## Starting it automatically

- **Windows:** a Scheduled Task "At log on" that runs a small PowerShell script. The script checks Tailscale is running and the private route exists, then starts `node server.mjs` hidden. Log errors to a file you can read.
- Keep the owner login and the private origin in environment variables (`REMOTE_OWNER`, `REMOTE_ORIGIN`), set by that script, and have the server refuse to start without them.

## Latency tips

- Batch motion: add finger movement into a running total and send every 16–100 ms. Never send one request per pointer event.
- Keep only one request in flight; queue the rest in order (FIFO), so a click never overtakes the movement before it.
- Multiply finger movement by a pointer speed (1.6×, 2.2× and 2.8× work well on a phone).
