# Templates

Copy these into your own repo and change the placeholders (`my-pc.your-tailnet.ts.net`, `com.yourname.remote`, `My Remote`).

| File | What it is |
|---|---|
| `native-shell.js` | The iPhone app layer. Does nothing in Safari; in the app it plays haptics for every control (`data-haptic="light|medium|heavy|none"`), success or error feels for actions you start, and asks for Face ID again after 3 minutes away. Exposes `window.JRNative.tap(kind)`, `.notify(type)`, `.tick()`. |
| `ios-app/` | Capacitor app: `www/index.html` (Face ID lock, computer list, haptic settings), `capacitor.config.json`, `package.json` with pinned plugin versions, `ios-setup.sh` (Face ID text, app name, optional icon from `assets/AppIcon-1024.png`). |
| `github-workflow/ios-build.yml` | Builds an unsigned `.ipa` on a GitHub macOS runner on every pull request and comments the result. Put it in `.github/workflows/`. |

## Layout the workflow expects

```
your-repo/
  native-shell.js
  ios-app/              (the contents of templates/ios-app)
    assets/AppIcon-1024.png   (optional)
  .github/workflows/ios-build.yml
```

Run `npm install --package-lock-only --ignore-scripts` inside `ios-app/` once and commit the `package-lock.json`, so the build installs exactly the pinned versions.
