# Troubleshooting

Every one of these happened during the first build.

| Symptom | Cause | Fix |
|---|---|---|
| App shows a **black screen** after picking a computer | It opened the wrong port (another service, or nothing) | Point the app at the remote's exact `https://host:<port>/`; check the PC answers before navigating |
| Sideloadly: **"no device detected"** | iTunes from the Microsoft Store (no Apple Mobile Device driver), a charge-only cable, or the phone isn't trusted | Install iTunes and iCloud from apple.com, restart, use a data cable, unlock the phone and tap Trust; check iTunes shows the phone |
| Installed app **isn't on the home screen** | iOS put it in the App Library | Swipe down and search the app name, or look in App Library → Recently Added; long-press → Add to Home Screen |
| App says **Untrusted Developer** | Free signing needs trust | Developer Mode on, then VPN & Device Management → Trust |
| App **stops opening after a week** | A free Apple ID signs for 7 days | Re-run Sideloadly, or use the paid developer program |
| **Double-tap zooms** the page | Default touch behaviour | Viewport `maximum-scale=1, user-scalable=no`, `touch-action: manipulation`, block `gesturestart` (see phone-ui.md) |
| Page **zooms when typing** | Text box under 16 px | Use `font-size: 16px` on inputs |
| **First tap after load does nothing** | A "swallow click after swipe" timer started at 0 | Start it at `-Infinity` |
| A **success buzz on every key** | The fetch-outcome haptic also fires for background input requests | Skip haptics for `/input`, `/presence`, `/session` and the like |
| **Updater opened in Notepad** | Double-clicked the `.ps1` | Run `powershell -ExecutionPolicy Bypass -File .\Update-Remote.ps1` from that folder |
| Update ran but the phone **still shows the old page** | Browser cache, or the server keeps files in memory | The updater must restart the server; then pull down to refresh |
| **Passkey login fails** inside the app | iOS checks passkeys through Apple's servers, which can't reach a private address | Use Tailscale identity plus Face ID in the app instead |
| GitHub **iOS build runs twice** | Workflow triggered on both push and pull request | Trigger on `pull_request` only |
| Agent or terminal **"stuck", replies never come** | A very old resumed session or a hidden window waiting on a prompt | Start a fresh session in a visible window; keep notes in the repo |
