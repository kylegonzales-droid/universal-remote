# Security: private access with Tailscale

This remote controls a computer, so treat it like a key to your house.

## Setup

1. Install Tailscale on the computer and the phone, signed in to the **same account**.
2. Turn on HTTPS certificates in the Tailscale admin console (DNS → HTTPS Certificates).
3. On the computer, publish the local server privately (this is not public):
   ```
   tailscale serve --bg --https=<port> http://127.0.0.1:<local port>
   ```
   Your remote is now at `https://<computer-name>.<your-tailnet>.ts.net:<port>`, reachable only from your own tailnet.
4. Check that it is **not** public: `tailscale serve status` must not show Funnel for that port. Never use `tailscale funnel` for this.

## What the server must check on every request

`tailscale serve` adds identity headers for requests from your tailnet. Use them:

```js
const owner = process.env.REMOTE_OWNER;            // your Tailscale login
const origin = process.env.REMOTE_ORIGIN;          // https://<computer>.<tailnet>.ts.net:<port>
if (!owner || !origin?.startsWith('https://')) throw new Error('Owner and HTTPS origin required');
// on each request:
if (req.headers.host !== new URL(origin).host) return deny(403);
if (req.headers['tailscale-user-login'] !== owner) return deny(403);
if (req.method === 'POST' && req.headers.origin !== origin) return deny(403);
```

- A request on the loopback address that carries `tailscale-*` or `x-forwarded-*` headers is suspicious: refuse it.
- The `Origin` check stops other websites open on your phone from sending commands to your remote in the background.
- Rate-limit `/session` and anything sensitive.

## Why not a password or passkey?

Tailscale already proves which account and device is connecting. A passkey adds little here, and it does not work inside a wrapped iPhone app (iOS only allows passkeys for a site Apple's servers can verify, and a private Tailscale address is unreachable for them). Use **Face ID in the app** (see `iphone-app.md`) to cover a lost or borrowed phone.

## Never publish

- Your tailnet name, private hostnames, Tailscale login or email.
- Tokens, PINs, `.env` files, or the session secret.
- If you share your build, share the method and templates, not your live configuration.
