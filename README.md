# Universal Remote

**Turn your phone into a private remote for your computer, with a trackpad, keyboard and real haptic taps, from anywhere. No app store, no paid service, your own design.**

![Full-screen trackpad, keyboard sliding in from the left, a key lifting with its preview](media/remote-b1-preview.png)

I built this to control my AI workstation from my iPhone while away from home. This repo teaches the method, so you can build your own version in your own style. It's written as a **Claude skill**: hand it to Claude Code (or read it yourself) and build it stage by stage.

## What you get

- **Full-screen trackpad:** tap to click, hold to drag, two fingers to scroll.
- **Keyboard that slides in from the left,** with big keys that lift when you press them.
- **Private access from anywhere** over [Tailscale](https://tailscale.com): only your own devices can reach it. Nothing is on the public internet.
- **Optional iPhone app** with real Taptic Engine haptics and Face ID, **built without a Mac** (free GitHub macOS runner) and installed from Windows with Sideloadly.

## How it works

```
iPhone  --HTTPS over Tailscale-->  your computer: small Node.js server on 127.0.0.1  -->  mouse and keyboard input
```

## Start here

1. Read [`skills/universal-remote/SKILL.md`](skills/universal-remote/SKILL.md): five stages, each with a check.
2. Using Claude Code? Copy `skills/universal-remote/` into your project's `.claude/skills/` (or `~/.claude/skills/`) and ask: *"Build me a universal remote using the universal-remote skill."*
3. Reusable pieces are in [`templates/`](templates/): the haptics layer, the iPhone app start page, and the GitHub build workflow.

| Guide | What it covers |
|---|---|
| [architecture](skills/universal-remote/references/architecture.md) | Server, input protocol, input helper, auto-start, latency |
| [security](skills/universal-remote/references/security.md) | Tailscale serve, identity and origin checks, what never to publish |
| [phone-ui](skills/universal-remote/references/phone-ui.md) | Layout, edge-swipe drawer, lifting keys, no zoom, haptic map |
| [iphone-app](skills/universal-remote/references/iphone-app.md) | Capacitor app, Face ID, building with no Mac, Sideloadly |
| [updates](skills/universal-remote/references/updates.md) | Safe update packages, checksums, rollback |
| [troubleshooting](skills/universal-remote/references/troubleshooting.md) | Every problem from the first build, and the fix |
| [roadmap-tv](skills/universal-remote/references/roadmap-tv.md) | Next: control a TV through a USB device, no TV app needed |

## Coming next

A TV version: a small USB device the TV sees as a keyboard and mouse, driven by the same phone page, so you can control a TV with your phone without installing anything on it. Work in progress.

## Safety

This software controls a computer. Keep it private: bind to `127.0.0.1`, publish only with `tailscale serve` (never Funnel or port forwarding), check the Tailscale identity and request origin on every request, and never commit tokens, hostnames or emails.

## License

MIT © 2026 Kyle Gonzales. Use it, change it, build your own; keep the copyright notice.
