# The phone interface

The goal is a remote that is fun to touch: big targets, instant feedback, nothing to aim at.

![Trackpad, keyboard drawer, key lifting](../../../media/remote-b1-preview.png)

## Layout (portrait)

- **Header:** name, a status dot (grey off, green pulsing when live, red on error), one large Connect button.
- **Quick keys row:** Alt-Tab, Esc, Tab, Enter. Always visible, at least 48 px tall.
- **Trackpad fills the rest of the screen.** Tap = click, hold 320 ms = drag, two fingers = scroll.
- **Click bar at the bottom:** a Keys button, then a wide Left click and a Right click, about 68 px tall.
- **Keyboard drawer** slides in from the left over everything: back button, text box plus Send (for the phone's own keyboard), then a full key grid (two 5-column banks side by side make a 10-key row), and "More keys" for F1–F12 and media keys.
- **Landscape:** put the key banks either side of the trackpad; no drawer needed.

## Interactions that make it feel good

- **Edge swipe:** a touch starting within 26 px of the left edge opens the drawer and follows the finger (`transform: translateX(...)`); release past 28% of the width to open. Swipe left on the drawer to close. Stop the trackpad from seeing edge swipes (handle `pointerdown` in the capture phase and call `stopPropagation`).
- **Keys lift:** on `pointerdown` add a class that does `translateY(-4px) scale(1.05)` plus a glow; remove it 70 ms after release.
- **Key preview bubble:** show the key's label large above the finger while it's pressed, like the iPhone keyboard.
- **Trackpad glow and ripple:** a soft radial glow follows the finger; each touch sends out a ripple ring.
- **A swipe must not press a key:** after a drawer swipe, swallow the next click for about 350 ms. Initialise that timer to `-Infinity`, not `0`, or the first tap after load is swallowed too.

## Stop the page zooming

```html
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
```
```css
html, body { touch-action: manipulation; overscroll-behavior: none; }
.pad { touch-action: none; }
body { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
input { font-size: 16px; } /* smaller makes iPhone zoom in when the box is focused */
```
```js
document.addEventListener('gesturestart', e => e.preventDefault()); // pinch on iOS
```
Don't cancel `touchend` to block double-tap zoom: it also cancels fast repeated key presses.

## Haptic map (used by the iPhone app)

| Action | Feel |
|---|---|
| Letter or number key | light |
| Shift, Ctrl, Alt, Esc, Backspace, Delete, Keys button, right click | medium |
| Enter, Space, Send, Connect, start of a drag | heavy |
| Trackpad tap (click sent) | medium |
| Two-finger scroll | a selection tick per scroll step |
| Connected / connection failed | success / error notification |

Mark buttons with `data-haptic="light|medium|heavy|none"` so the app layer knows how hard to tap.

## Design freedom

Pick your own palette, fonts, key sets and gestures. Keep: big targets (44 px or more), visible pressed states, `prefers-reduced-motion` support, and the input protocol from `architecture.md`.
