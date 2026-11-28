/*NativeShell:start*/
// Universal Remote iPhone app layer. In Safari it does nothing. Inside the Capacitor app (templates/ios-app) it adds native
// Taptic Engine haptics to every control and re-locks with Face ID after time away. Login is unchanged: the bridge
// still requires the owner's Tailscale identity and checks the request origin.
// Load it on your remote page (or bundle it in front of remote.js) and in the app start page.
(function (root) {
  'use strict';
  var cap = root.Capacitor;
  var native = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
  var STRENGTH = {
    soft: { light: 'LIGHT', medium: 'LIGHT', heavy: 'MEDIUM' },
    normal: { light: 'LIGHT', medium: 'MEDIUM', heavy: 'HEAVY' },
    strong: { light: 'MEDIUM', medium: 'HEAVY', heavy: 'HEAVY' }
  };
  var CONTROL = 'button,a[href],[role=button],[role=tab],[role=switch],[role=menuitem],[role=option],summary,label,input[type=checkbox],input[type=radio],select';
  var HEAVY = /^(send|run|approve|allow|start|go|save|unlock|continue|submit)\b/;
  var MEDIUM = /^(delete|remove|stop|cancel|reject|deny|close|back|lock|×|✕)/;
  var RELOCK_MS = 3 * 60 * 1000; // same 3-minute grace as the old phone lock

  // Which tap a control gets: 'heavy' (send, approve...), 'medium' (stop, delete, close...), 'light' (everything else).
  function classify(target) {
    var el = target && target.closest ? target.closest(CONTROL) : null;
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return null;
    var set = el.getAttribute('data-haptic');
    if (set === 'none') return null;
    if (set === 'light' || set === 'medium' || set === 'heavy') return set;
    var text = String(el.getAttribute('aria-label') || el.textContent || '').trim().toLowerCase();
    if (el.type === 'submit' || HEAVY.test(text)) return 'heavy';
    if (MEDIUM.test(text)) return 'medium';
    return 'light';
  }
  function styleFor(kind, strength) { return (STRENGTH[strength] || STRENGTH.normal)[kind] || null; }
  // A write request started by a tap (within 2.5 s) ends with a success or error feel; reads, background polls and the
  // trackpad remote's constant input/presence traffic stay silent.
  var QUIET = /\/(input|presence|disconnect|input-stream|session)(\?|$)/; // the trackpad remote announces its own connect result
  function outcome(method, ok, sinceTapMs, url) {
    if (!method || /^(GET|HEAD|OPTIONS)$/i.test(method) || !(sinceTapMs <= 2500)) return null;
    if (url && QUIET.test(String(url))) return null;
    return ok ? 'SUCCESS' : 'ERROR';
  }
  function needsRelock(hiddenAt, now) { return hiddenAt > 0 && now - hiddenAt >= RELOCK_MS; }
  function parsePrefs(value) {
    var p = { on: true, strength: 'normal' };
    try { var v = JSON.parse(value || '{}'); if (typeof v.on === 'boolean') p.on = v.on; if (STRENGTH[v.strength]) p.strength = v.strength; } catch (e) {}
    return p;
  }

  var api = { native: native, classify: classify, styleFor: styleFor, outcome: outcome, needsRelock: needsRelock, parsePrefs: parsePrefs, prefs: parsePrefs(null), RELOCK_MS: RELOCK_MS };
  root.JRNative = api;
  if (!native || !root.document) return;

  // Native plugins: the injected bridge lists them on Capacitor.Plugins; registerPlugin is the fallback.
  var plugin = function (name) { var p = cap.Plugins && cap.Plugins[name]; if (!p && typeof cap.registerPlugin === 'function') { try { p = cap.registerPlugin(name); } catch (e) {} } return p || null; };
  var H = plugin('Haptics'), Prefs = plugin('Preferences'), App = plugin('App'), Bio = plugin('BiometricAuthNative');
  var safe = function (p) { if (p && typeof p.catch === 'function') p.catch(function () {}); };
  api.tap = function (kind) { var s = api.prefs.on && styleFor(kind, api.prefs.strength); if (s && H) safe(H.impact({ style: s })); };
  api.notify = function (type) { if (api.prefs.on && H && type) safe(H.notification({ type: type })); };
  api.tick = function () { if (api.prefs.on && H) safe(H.selectionChanged()); };
  api.loadPrefs = function () { return Prefs ? Prefs.get({ key: 'remote-haptics' }).then(function (r) { api.prefs = parsePrefs(r && r.value); return api.prefs; }, function () { return api.prefs; }) : Promise.resolve(api.prefs); };
  api.savePrefs = function (p) { api.prefs = parsePrefs(JSON.stringify(p)); return Prefs ? Prefs.set({ key: 'remote-haptics', value: JSON.stringify(api.prefs) }) : Promise.resolve(); };
  api.unlock = function (reason) {
    if (!Bio) return Promise.resolve(true);
    return Bio.internalAuthenticate({ reason: reason || 'Unlock your remote', cancelTitle: 'Cancel', allowDeviceCredential: true }).then(function () { return true; }, function () { return false; });
  };
  safe(api.loadPrefs());

  var lastTap = 0;
  var doc = root.document;
  doc.addEventListener('pointerdown', function (e) { var k = classify(e.target); if (k) { lastTap = Date.now(); api.tap(k); } }, true);
  doc.addEventListener('keydown', function (e) {
    var t = e.target;
    if (e.key === 'Enter' && !e.shiftKey && t && t.matches && t.matches('input:not([type=checkbox]):not([type=radio]),textarea')) { lastTap = Date.now(); api.tap('heavy'); }
  }, true);
  var lastTick = 0;
  doc.addEventListener('input', function (e) {
    if (e.target && e.target.matches && e.target.matches('input[type=range]')) { var n = Date.now(); if (n - lastTick > 45) { lastTick = n; api.tick(); } }
  }, true);
  if (typeof root.fetch === 'function') {
    var realFetch = root.fetch.bind(root);
    root.fetch = function (input, init) {
      var method = (init && init.method) || (input && input.method) || 'GET', since = Date.now() - lastTap;
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      return realFetch(input, init).then(function (r) { api.notify(outcome(method, r.ok, since, url)); return r; },
        function (err) { api.notify(outcome(method, false, since, url)); throw err; });
    };
  }

  // Face ID again after 3 minutes away; a failed or cancelled check goes back to the app's own lock screen.
  var hiddenAt = 0;
  if (App && App.addListener) safe(App.addListener('appStateChange', function (s) {
    if (!s.isActive) { hiddenAt = Date.now(); return; }
    if (!needsRelock(hiddenAt, Date.now())) return;
    hiddenAt = 0;
    var cover = doc.createElement('div');
    cover.setAttribute('style', 'position:fixed;inset:0;z-index:2147483647;background:#060912');
    doc.body.appendChild(cover);
    api.unlock('Unlock your remote').then(function (ok) { if (ok) cover.remove(); else root.location.href = 'capacitor://localhost/'; });
  }));
})(typeof window !== 'undefined' ? window : globalThis);
/*NativeShell:end*/
