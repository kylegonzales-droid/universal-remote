# The iPhone app: real haptics and Face ID, no Mac

Safari doesn't let web pages use the iPhone's vibration motor. An app does. Capacitor wraps your existing web remote into a real iPhone app, so you write no Swift.

## What the app is

- A small **start page** bundled in the app: Face ID lock, a list of your computers, and haptic settings (on/off, soft/normal/strong, a "feel it" test row).
- Tapping a computer first checks it answers (a `no-cors` fetch with a 5 s timeout), then opens its remote page inside the app. If it can't be reached, show "turn on Tailscale and check the remote is running" instead of a black screen.
- A **native layer** script (`templates/native-shell.js`) that does nothing in Safari and, inside the app, plays haptics for every control (using `data-haptic`), plays success or error feels for actions you start, and asks for Face ID again after 3 minutes away.

## Plugins (pin exact versions)

- `@capacitor/core`, `@capacitor/cli`, `@capacitor/ios`
- `@capacitor/haptics`: `impact({style: LIGHT|MEDIUM|HEAVY})`, `notification({type: SUCCESS|ERROR})`, `selectionChanged()`
- `@capacitor/preferences`: haptic settings
- `@capacitor/app`: detect returning to the app, for the Face ID re-lock
- A biometric plugin for Face ID (for example `@aparajita/capacitor-biometric-auth`); add `NSFaceIDUsageDescription` to Info.plist

## Let the remote pages use the plugins

In `capacitor.config.json`, list your private hostnames in `server.allowNavigation`, so they open inside the app with the native bridge available:

```json
{ "appId": "com.yourname.remote", "appName": "My Remote", "webDir": "www",
  "server": { "allowNavigation": ["<computer>.<tailnet>.ts.net"] } }
```

If your remote server only runs scripts it serves itself (`script-src 'self'`), bundle the native layer into the front of `remote.js` when you build the page, rather than adding a new script or route.

## Build it without a Mac (free GitHub macOS runner)

Use `templates/github-workflow/ios-build.yml`. On every pull request it:
1. installs the pinned packages (`npm ci --ignore-scripts`);
2. runs `npx cap add ios`, then a setup script (Face ID text, app name, your app icon);
3. builds with `xcodebuild ... CODE_SIGNING_ALLOWED=NO`;
4. zips `Payload/App.app` into an unsigned `.ipa` and attaches it to the run;
5. comments pass or fail on the pull request.

On a private repo, macOS minutes count 10× against the free allowance, so build on pull requests only, not on every push too.

## Install it from Windows (Sideloadly)

1. Install **iTunes and iCloud from apple.com** (not the Microsoft Store versions: those lack the driver Sideloadly needs), then restart.
2. Install Sideloadly. Plug in the iPhone with a data cable and tap **Trust**.
3. Drag in the `.ipa`, enter an Apple ID, and press Start. A spare Apple ID works if you'd rather not use your main one.
4. On the iPhone: Settings → Privacy & Security → **Developer Mode** on (restarts), then Settings → General → VPN & Device Management → **Trust** your Apple ID.
5. A free Apple ID signs the app for **7 days**; re-run Sideloadly weekly. The Apple Developer Program (£79/$99 a year) gives 90-day TestFlight builds.

## Typing haptics

The phone's own keyboard has its own setting: Settings → Sounds & Haptics → Keyboard Feedback → **Haptic**.
