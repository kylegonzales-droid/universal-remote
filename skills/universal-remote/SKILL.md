---
name: universal-remote
description: Build your own private phone remote for a computer (and later a TV) - a full-screen trackpad and keyboard in the phone's browser, reachable from anywhere over Tailscale, optionally wrapped as an iPhone app with real haptics and Face ID, built without a Mac. Use when someone wants to control their PC from their phone, make their own remote control, add haptics to a web remote, or ship a personal iPhone app from Windows.
---

# Universal Remote

Turn your phone into a private remote for your computer: trackpad, keyboard, shortcuts, and real haptic taps, from anywhere. No app store, no paid service, your own design.

It was first built by Kyle Gonzales for his AI workstation ("Jibril Remote"). This skill teaches the method so anyone can build their own version in their own style.

## What you end up with

1. **A tiny server on the computer** that turns phone taps into mouse and keyboard input. It only listens on `127.0.0.1`.
2. **A phone page** served by that server: full-screen trackpad, a keyboard that slides in from the left, keys that lift when pressed.
3. **Private access from anywhere** through Tailscale. Only your own devices, signed in to your own account, can reach it. Nothing is on the public internet.
4. **Optional: an iPhone app** around the page, for real Taptic Engine haptics and Face ID. Built on a free GitHub macOS machine and installed from Windows, so no Mac is needed.

## How to use this skill

Work through the stages in order. Each stage ends with a check; don't start the next stage until the check passes. Read the reference file named in each stage before building it.

| Stage | Build | Read first | Check |
|---|---|---|---|
| 1 | Server that moves the mouse and types | `references/architecture.md` | From the computer's own browser at `http://127.0.0.1:<port>`, a test tap moves the pointer |
| 2 | Private access with Tailscale | `references/security.md` | Phone (on mobile data) opens `https://<computer>.<tailnet>.ts.net:<port>`; a device on another account gets 403 |
| 3 | The phone interface | `references/phone-ui.md` | Full-screen trackpad, drawer keyboard, no double-tap zoom, buttons at least 44 px |
| 4 | iPhone app with haptics (optional) | `references/iphone-app.md` | App installed with Sideloadly; every press is felt once |
| 5 | Ship updates safely | `references/updates.md` | Updater backs up, swaps files, restarts, verifies checksums |

When something goes wrong, check `references/troubleshooting.md` first; every problem listed there happened during the first build.

## Rules (keep these in every version)

- **Private by default.** The server binds to `127.0.0.1` only. Remote access goes through `tailscale serve` (private), never `tailscale funnel` (public) and never router port forwarding.
- **Check identity on every request.** Accept only requests whose `Tailscale-User-Login` header is the owner's login and whose `Host` and `Origin` match the private HTTPS address. Refuse forwarded headers on the loopback address.
- **Sessions are short.** A "Connect" button starts a session token; input without a valid token is refused; the session ends when the page is hidden or idle.
- **Allow-list input.** The server accepts a fixed set of events (move, click, scroll, key from a named list, text up to a length limit) and rejects everything else. Never pass phone text to a shell.
- **No secrets in the page or the repo.** No tokens, passwords, emails or private hostnames committed. Put the owner login and address in environment variables.
- **Dangerous actions need a second step.** Things like restart need their own confirmation (for example a PIN checked on the computer) and should be limited to the machine they run on.

## Make it yours

The design in `references/phone-ui.md` is a starting point, not a rule: change colours, layout, key sets, gestures and haptic strengths. Keep the rules above, and keep the input protocol stable so the server never has to trust new kinds of input.

## Coming next: the TV

The next step is a TV remote that needs no app on the TV: a small USB device plugged into the TV that the TV sees as a keyboard and mouse, controlled from the same phone page. See `references/roadmap-tv.md`.
