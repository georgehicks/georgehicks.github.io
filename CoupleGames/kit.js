/* Couple Games — kit. Everything the games share: the selection lock, saved settings (keys all start "couple."), sound, a canvas helper,
   a frame loop, the game frame (back button, title, the two of you) and the Oasis counters that every game feeds.
   Two seats run through everything: seat "a" is Rose, seat "b" is Sky; gold is "us". There is no versus score anywhere. */
(function (root) {
  'use strict';
  var K = {}, P = 'couple.';

  // ---------- saved things ----------
  K.get = function (k, d) { try { var v = localStorage.getItem(P + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  K.set = function (k, v) { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} };
  K.KEYS = ['names', 'named', 'sound', 'music', 'oasis', 'spin.seen', 'spin.turn', 'spin.hint', 'lasterr'];
  K.reset = function () { K.KEYS.forEach(function (k) { try { localStorage.removeItem(P + k); } catch (e) {} }); };

  K.names = function () {
    var n = K.get('names', null) || {};
    return { a: { name: n.a || 'Rose', color: '#E9788A', cls: 'a' }, b: { name: n.b || 'Sky', color: '#8FD3FF', cls: 'b' } };
  };
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  K.stats = function () { var s = K.get('oasis', null) || {}; s.talked = s.talked || 0; s.spins = s.spins || 0; s.days = s.days || {}; return s; };
  K.bump = function (what) { var s = K.stats(); s[what] = (s[what] || 0) + 1; if (what === 'talked') { var d = today(); s.days[d] = (s.days[d] || 0) + 1; } K.set('oasis', s); return s; };
  K.evenings = function (s) { return Object.keys((s || K.stats()).days).length; };

  // ---------- small helpers ----------
  K.rand = function (a, b) { return a + Math.random() * (b - a); };
  K.ri = function (a, b) { return Math.floor(a + Math.random() * (b - a + 1)); };
  K.shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  K.el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  K.btn = function (cls, text, fn) { var b = K.el('button', cls, text); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; };
  K.hash = function (s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  var styled = {};
  K.css = function (id, text) { if (styled[id]) return; styled[id] = 1; var s = document.createElement('style'); s.textContent = text; document.head.appendChild(s); };
  K.toast = function (msg) { var t = K.el('div', 'toast', msg); document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2200); };

  K.canvas = function (host) {
    var cv = document.createElement('canvas'); host.appendChild(cv);
    var o = { cv: cv, ctx: cv.getContext('2d'), W: 0, H: 0, d: 1 };
    o.size = function () {
      var r = host.getBoundingClientRect(), d = Math.min(2, root.devicePixelRatio || 1);
      o.d = d; o.W = Math.max(200, r.width); o.H = Math.max(200, r.height);
      cv.width = Math.round(o.W * d); cv.height = Math.round(o.H * d); cv.style.width = o.W + 'px'; cv.style.height = o.H + 'px';
      o.ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    o.size(); return o;
  };
  K.loop = function (fn) {
    var raf = 0, last = 0, on = true;
    function tick(t) { if (!on) return; var dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; fn(dt, t / 1000); raf = requestAnimationFrame(tick); }
    raf = requestAnimationFrame(tick);
    return function () { on = false; cancelAnimationFrame(raf); };
  };

  // ---------- THE SELECTION LOCK ----------
  // CSS (base.css) sets user-select:none and touch-callout:none on everything. This is the second layer: whatever iOS tries anyway
  // (a long-press, a two-finger touch, a drag of text or an image, a pinch) is refused, and any selection that slips through is cleared.
  function inField(t) { var el = t && (t.nodeType === 1 ? t : t.parentElement); return !!(el && el.closest && el.closest('input,textarea,[data-selectable]')); }
  K.lock = function () {
    ['selectstart', 'contextmenu', 'dragstart'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (!inField(e.target)) e.preventDefault(); }, true); });
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) { document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false }); });
    document.addEventListener('touchmove', function (e) { if (e.touches && e.touches.length > 1 && !inField(e.target)) e.preventDefault(); }, { passive: false });
    document.addEventListener('selectionchange', function () {
      var s = root.getSelection && root.getSelection();
      if (s && !s.isCollapsed && !inField(document.activeElement)) { try { s.removeAllRanges(); } catch (e) {} }
    });
  };
  // Lists elements that could still be selected. Used by tests.html and Settings > About. Name fields are the one intended exception.
  K.audit = function (rootEl) {
    var bad = [];
    (rootEl || document.body).querySelectorAll('*').forEach(function (el) {
      if (el.closest('input,textarea,[data-selectable]') || /^(SCRIPT|STYLE|LINK|META)$/.test(el.tagName)) return;
      var cs = getComputedStyle(el), us = cs.userSelect || cs.webkitUserSelect;
      if (us !== 'none') bad.push(el);
    });
    return bad;
  };

  // ---------- sound (own context; the music engine has its own) ----------
  var ac = null;
  K.unlock = function () {
    try { if (!ac) { var C = root.AudioContext || root.webkitAudioContext; if (!C) return; ac = new C(); } if (ac.state !== 'running') ac.resume(); } catch (e) {}
  };
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(function (ev) { document.addEventListener(ev, K.unlock, { capture: true, passive: true }); });
  K.audioState = function () { return ac ? ac.state : 'none'; };
  K.soundOn = function () { return K.get('sound', true) !== false; };
  K.tick = function (v) {
    if (!ac || ac.state !== 'running' || !K.soundOn()) return;
    var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
    o.type = 'triangle'; o.frequency.setValueAtTime(1500 + Math.random() * 250, t); o.frequency.exponentialRampToValueAtTime(680, t + 0.03);
    f.type = 'highpass'; f.frequency.value = 500; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.1 * (v || 1), t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    o.connect(f); f.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.07);
  };
  // A soft bell for a moment that matters. Each game passes its own notes (Hz), the gap between them, and a tone.
  K.chime = function (notes, step, type) {
    if (!ac || ac.state !== 'running' || !K.soundOn()) return;
    notes = notes && notes.length ? notes : [523.25, 659.25, 783.99]; step = step || 0.13; type = type || 'sine';
    var t0 = ac.currentTime + 0.03, out = ac.createGain(); out.gain.value = 0.9; out.connect(ac.destination);
    notes.forEach(function (fq, i) {
      var t = t0 + i * step, o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain();
      o.type = type; o.frequency.value = fq; o2.type = 'triangle'; o2.frequency.value = fq * 2.005;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
      g2.gain.value = 0.18; o2.connect(g2); g2.connect(g); o.connect(g); g.connect(out); o.start(t); o2.start(t); o.stop(t + 1.6); o2.stop(t + 1.6);
    });
    setTimeout(function () { try { out.disconnect(); } catch (e) {} }, notes.length * step * 1000 + 2400);
  };

  // ---------- the game frame ----------
  // def = { id, title, music: 'calm'|'play'|null, make(host, api) -> { stop(), resize() } }.  Music: Settings > Music is Off / Action games / Always.
  K.openGame = function (def, onClose) {
    var ov = K.el('div', 'overlay'), bar = K.el('div', 'gbar'), host = K.el('div', 'ghost-host'), nm = K.names(), inst = null, closed = false, ro = null;
    var mid = K.el('div', 'gmid'), seats = K.el('div', 'seats', '<span class="dot a"></span>' + nm.a.name + ' <span class="dot b" style="margin-left:.4em"></span>' + nm.b.name);
    function close() {
      if (closed) return; closed = true; try { if (ro) ro.disconnect(); if (inst && inst.stop) inst.stop(); } catch (e) {}
      if (root.CoupleMusic) { try { root.CoupleMusic.fadeOut(1.5); } catch (e) {} }
      ov.remove(); if (onClose) onClose();
    }
    bar.appendChild(K.btn('', '‹ Home', close)); bar.appendChild(mid); bar.appendChild(seats);
    ov.appendChild(bar); ov.appendChild(host); document.body.appendChild(ov);
    var api = { host: host, names: nm, close: close, status: function (t) { mid.textContent = t || ''; }, bump: K.bump };
    var mode = K.get('music', 'action'), want = mode === 'always' ? (def.music || 'calm') : mode === 'action' && def.music === 'play' ? 'play' : null;
    if (want && root.CoupleMusic) { try { root.CoupleMusic.start(want); } catch (e) {} }
    inst = def.make(host, api) || {};
    if (root.ResizeObserver) { var t = 0; ro = new ResizeObserver(function () { clearTimeout(t); t = setTimeout(function () { if (!closed && inst.resize) inst.resize(); }, 60); }); ro.observe(host); }
    return { close: close, api: api };
  };

  root.CoupleKit = K;
})(window);
