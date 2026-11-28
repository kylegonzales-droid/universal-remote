# Shipping updates safely

Update the phone page without breaking a remote you depend on.

## Package shape

```
My-Remote-Update/
  Update-Remote.ps1     the updater
  SHA256.json           a checksum for every file
  ui/                   index.html, remote.css, remote.js (and any other page files)
```

Build the package with a script, so `remote.js` is always assembled the same way (for example with the native haptics layer in front) and the checksums are always fresh.

## What the updater does, in order

1. Finds the **running** remote (the process listening on the local port) and its folder. If it isn't running, it stops with "start the remote first".
2. Verifies every package file against `SHA256.json`.
3. Checks this is the right machine and the private route is unchanged (`tailscale serve status` points at the local port and is **not** Funnel).
4. Backs up the current files to `backups/ui-<timestamp>/`.
5. Copies the new files, stops the server and its input helper, and starts it again.
6. Waits for the port to listen again (up to 15 s), then re-checks the installed checksums.
7. Prints the backup path and "refresh the page on your phone".

## Getting the package to the computer

- **Taildrop:** `tailscale file cp My-Remote-Update.zip <computer>:` sends it privately to the computer's Downloads.
- Extract it, then run it so the window stays open:
  ```
  powershell -ExecutionPolicy Bypass -File .\Update-Remote.ps1
  ```
  Double-clicking a `.ps1` file opens it in Notepad instead of running it.

## Check from another device

Fetch `/`, `/remote.css` and `/remote.js` over the private address and compare their SHA-256 with the package. All three matching means the update is live.

## Test before shipping

- Run the page against a mock server at phone size (390 × 844, touch on): tap the trackpad, swipe the drawer, press keys, and check exactly the right events arrive.
- Keep one test that compares input order and total movement with the previous version, so a redesign never changes what the computer receives.
