/* Couple Games — kit. Everything the games share: the selection lock, saved settings (keys all start "couple."), sound, a canvas helper,
   a frame loop, the game frame (back button, title, the two of you) and the Oasis counters that every game feeds.
   Two seats run through everything: seat "a" is Rose, seat "b" is Sky; gold is "us". There is no versus score anywhere. */
(function (root) {
  'use strict';
  var K = {}, P = 'couple.';

  // ---------- saved things ----------
  K.get = function (k, d) { try { var v = localStorage.getItem(P + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  K.set = function (k, v) { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} };
  K.KEYS = ['how.connect4', 'how.memory', 'how.slap', 'how.blackjack', 'how.hockey', 'how.darts', 'how.race', 'how.cannon', 'how.tanks', 'how.fight', 'names', 'named', 'sound', 'music', 'flip', 'oasis', 'spin.seen', 'spin.turn', 'spin.hint', 'lasterr'];
  K.reset = function () { K.KEYS.forEach(function (k) { try { localStorage.removeItem(P + k); } catch (e) {} }); };

  K.names = function () {
    var n = K.get('names', null) || {};
    return { a: { name: n.a || 'Rose', color: '#E9788A', cls: 'a' }, b: { name: n.b || 'Sky', color: '#8FD3FF', cls: 'b' } };
  };
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  K.stats = function () { var s = K.get('oasis', null) || {}; s.talked = s.talked || 0; s.spins = s.spins || 0; s.days = s.days || {}; return s; };
  // 'talked' = a question talked through; 'played' = a game won or finished together. Either one makes today an evening together.
  K.bump = function (what) { var s = K.stats(); s[what] = (s[what] || 0) + 1; if (what === 'talked' || what === 'played') { var d = today(); s.days[d] = (s.days[d] || 0) + 1; } K.set('oasis', s); return s; };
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
  // ---------- content flags: mark a question for refinement; Settings copies them all out ----------
  // Stored under couple.flags (deliberately NOT in K.KEYS, so "Start the oasis over" keeps them). item = { g: game title, t: the text, n: context }.
  K.flags = {
    all: function () { return K.get('flags', {}); },
    id: function (it) { return K.hash(it.g + '|' + it.t); },
    has: function (it) { return !!K.flags.all()[K.flags.id(it)]; },
    toggle: function (it) { var a = K.flags.all(), id = K.flags.id(it); if (a[id]) { delete a[id]; K.set('flags', a); return false; } a[id] = { g: it.g, t: it.t, n: it.n || '', at: Date.now() }; K.set('flags', a); return true; },
    remove: function (id) { var a = K.flags.all(); delete a[id]; K.set('flags', a); },
    clear: function () { K.set('flags', {}); },
    list: function () { var a = K.flags.all(); return Object.keys(a).map(function (k) { var x = a[k]; x.id = k; return x; }).sort(function (p, q) { return p.at - q.at; }); },
    text: function () {
      var l = K.flags.list(), by = {}, out = ['Couple Games: ' + l.length + ' flagged for refinement (' + new Date().toISOString().slice(0, 10) + ')', '']; l.forEach(function (x) { (by[x.g] = by[x.g] || []).push(x); });
      Object.keys(by).forEach(function (g) { out.push(g.toUpperCase() + ' (' + by[g].length + ')'); by[g].forEach(function (x) { out.push('- ' + x.t + (x.n ? '\n    [' + x.n + ']' : '')); }); out.push(''); });
      return out.join('\n').replace(/\s+$/, '') + '\n';
    },
    copy: function (txt) {
      return new Promise(function (resolve) {
        function fallback() { try { var ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, txt.length); var ok = document.execCommand('copy'); ta.remove(); resolve(!!ok); } catch (e) { resolve(false); } }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { resolve(true); }, fallback); else fallback();
      });
    }
  };

  K.toast = function (msg) { var t = K.el('div', 'toast', msg); document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2200); };

  K.canvas = function (host) {
    var cv = document.createElement('canvas'); host.appendChild(cv);
    var o = { cv: cv, ctx: cv.getContext('2d'), W: 0, H: 0, d: 1 };
    o.size = function () {
      var b = host.getBoundingClientRect(), r = { width: host.clientWidth || b.width, height: host.clientHeight || b.height }, d = Math.min(2, root.devicePixelRatio || 1); // layout size: a turned (rotated) game keeps its own width and height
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
  K.css('flags', '.gbar button.flagged{color:var(--gold);border-color:var(--gold);background:rgba(242,200,121,.14)}');
  K.openGame = function (def, onClose) {
    var ov = K.el('div', 'overlay'), bar = K.el('div', 'gbar'), host = K.el('div', 'ghost-host'), nm = K.names(), inst = null, closed = false, ro = null;
    var mid = K.el('div', 'gmid'), seats = K.el('div', 'seats', '<span class="dot a"></span>' + nm.a.name + ' <span class="dot b" style="margin-left:.4em"></span>' + nm.b.name);
    function close() {
      if (closed) return; closed = true; if (onTurn) root.removeEventListener('resize', onTurn); try { if (ro) ro.disconnect(); if (inst && inst.stop) inst.stop(); } catch (e) {}
      if (root.CoupleMusic) { try { root.CoupleMusic.fadeOut(1.5); } catch (e) {} }
      ov.remove(); if (onClose) onClose();
    }
    bar.appendChild(K.btn('', '‹ Home', close)); bar.appendChild(mid); bar.appendChild(seats);
    ov.appendChild(bar); ov.appendChild(host); document.body.appendChild(ov);
    // def.landscape: the whole game (header, menus, cards) is laid out sideways. While the screen is still portrait (a locked phone, or not turned yet) it is turned
    // a quarter here, so turning the phone sideways always shows it the right way up; once the screen itself is wide, nothing is rotated.
    var onTurn = null;
    if (def.landscape) { ov.classList.add('land'); onTurn = function () { var w = root.innerWidth, h = root.innerHeight, rot = h > w; ov.classList.toggle('rot', rot); ov.style.cssText = rot ? 'inset:auto;left:' + w + 'px;top:0;width:' + h + 'px;height:' + w + 'px;transform-origin:0 0;transform:rotate(90deg)' : ''; }; onTurn(); root.addEventListener('resize', onTurn); }
    var flagIt = null, fb = K.btn('', '⚐', function () { if (!flagIt) return; var on = K.flags.toggle(flagIt); paintFlag(); K.toast(on ? 'Flagged for refinement' : 'Flag removed'); K.tick(on ? 1.3 : 0.8); });
    fb.setAttribute('aria-label', 'Flag this question for refinement'); fb.style.cssText = 'min-width:40px;padding:0;display:none';
    function paintFlag() { fb.style.display = flagIt ? '' : 'none'; if (flagIt) { var on = K.flags.has(flagIt); fb.classList.toggle('flagged', on); fb.textContent = on ? '⚑' : '⚐'; } }
    var api = { host: host, names: nm, close: close, local: function (e, el) { var r = el.getBoundingClientRect(), rot = ov.classList.contains('rot'), x = rot ? e.clientY - r.top : e.clientX - r.left, y = rot ? r.right - e.clientX : e.clientY - r.top; return { x: x * el.clientWidth / (rot ? r.height : r.width), y: y * el.clientHeight / (rot ? r.width : r.height) }; }, status: function (t) { mid.textContent = t || ''; }, bump: K.bump, flipped: false, flipUntil: 0, busy: function () { return performance.now() < api.flipUntil; }, faceSeat: function (seat) { var on = seat === 'a' && K.get('flip', true) !== false; if (on === api.flipped) return; api.flipped = on; api.flipUntil = performance.now() + 700; host.classList.toggle('flip', on); }, flagItem: function (it) { flagIt = it && it.t ? it : null; paintFlag(); } };
    var mode = K.get('music', 'action'), want = mode === 'always' ? (def.music || 'calm') : mode === 'action' && def.music === 'play' ? 'play' : null;
    if (want && root.CoupleMusic) { try { root.CoupleMusic.start(want); } catch (e) {} }
    inst = def.make(host, api) || {};
    // a first-play lesson, and a ? in the bar to see it again
    if (def.how) {
      var showHow = function (first) { K.card(host, { title: 'How to play', sub: def.how.join('<br><br>'), color: '#F2C879', buttons: [{ label: first ? 'Got it. Let’s play' : 'Back to the game', pri: 1, fn: function () { K.set('how.' + def.id, 1); } }] }); };
      var hb = K.btn('', '?', function () { showHow(false); }); hb.setAttribute('aria-label', 'How to play'); hb.style.cssText = 'min-width:40px;padding:0'; bar.insertBefore(hb, mid);
      if (!K.get('how.' + def.id, 0)) showHow(true);
    }
    bar.insertBefore(fb, mid);
    K.inst = inst;
    if (root.ResizeObserver) { var t = 0; ro = new ResizeObserver(function () { clearTimeout(t); t = setTimeout(function () { if (!closed && inst.resize) inst.resize(); }, 60); }); ro.observe(host); }
    return { close: close, api: api };
  };

  // ---------- version detection and reload ----------
  // The one place the version lives is sw.js (CACHE = 'couplegames-vN'). The running version is read at load; later fetches of sw.js (no cache)
  // that say something newer, or a new service worker taking over, call onNew. A Home Screen app can stay open for days, so it is also checked
  // when the app comes back to the front and every five minutes while it is showing.
  K.version = { running: null, latest: null };
  K.fetchVersion = function () {
    return fetch('sw.js?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('sw'); return r.text(); })
      .then(function (t) { var m = /CACHE = 'couplegames-v(\d+)'/.exec(t); return m ? +m[1] : null; });
  };
  K.version.ready = K.fetchVersion().then(function (v) { K.version.running = v; K.version.latest = v; return v; }).catch(function () { return null; });
  K.watchUpdates = function (onNew) {
    var told = false;
    function fire(v) { if (told) return; told = true; onNew(v); }
    function check() {
      return K.version.ready.then(function () { return K.fetchVersion(); }).then(function (v) {
        if (v == null) return null; K.version.latest = v;
        if (K.version.running == null) K.version.running = v; else if (v !== K.version.running) fire(v);
        return v;
      }).catch(function () { return null; });
    }
    check();
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') check(); });
    setInterval(function () { if (document.visibilityState === 'visible') check(); }, 5 * 60 * 1000);
    if ('serviceWorker' in navigator) {
      // A new worker taking over proves nothing by itself (a fresh reload also triggers it), so ask sw.js what the latest is and compare.
      navigator.serviceWorker.addEventListener('controllerchange', function () { check(); });
    }
    return check;
  };
  K.reload = function () {
    function go() { location.reload(); }
    try {
      navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.update().catch(function () {}); })); })
        .then(function () { return caches.keys(); }).then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('couplegames-') === 0; }).map(function (k) { return caches.delete(k); })); }).then(go, go);
    } catch (e) { go(); }
  };

  // ---------- shared pieces for the games ----------
  // A card over the game: title, a line, optional stars, buttons [{ label, fn, pri }]. One look for every game (each game's own celebration is its own).
  K.css('card',
    '.gc-shade{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 45%,rgba(30,26,12,.5),rgba(4,6,14,.82));animation:gcIn .6s ease-out both;animation-delay:var(--wd,0s)}' +
    '@keyframes gcIn{from{opacity:0;transform:translateY(14px) scale(.96);visibility:hidden}1%{visibility:visible}to{opacity:1;transform:none;visibility:visible}}' +
    '@keyframes gcStar{from{opacity:0;transform:scale(.2) rotate(-40deg)}to{opacity:1;transform:none}}' +
    '.gc{width:min(88%,350px);display:flex;flex-direction:column;gap:.55rem;text-align:center;padding:1.25rem 1.05rem;border-radius:22px;border:1px solid var(--gc,#F2C879);background:rgba(14,18,34,.95);box-shadow:0 12px 44px rgba(0,0,0,.65)}' +
    '.gc h3{margin:0;font-size:1.65rem;color:var(--gc,#F2C879)}.gc p{margin:0;color:var(--ink-muted);font-family:var(--serif);font-style:italic;line-height:1.45}' +
    '.gc-stars{font-size:2rem;letter-spacing:.2em;color:#F2C879}.gc-stars b{display:inline-block;font-weight:normal;animation:gcStar .5s ease-out both}.gc-stars i{font-style:normal;opacity:.25}' +
    '.gc button{min-height:48px;border-radius:13px;border:1px solid var(--border);background:var(--surface);color:var(--ink);font-size:1rem}' +
    '.gc button.pri{border:none;background:linear-gradient(180deg,#f6d38e,#e8b85c);color:#241a06;font-weight:600}.gc button.quiet{border-color:transparent;background:none;color:var(--ink-muted);min-height:40px;font-size:.92rem}');
  K.card = function (host, o) {
    var old = host.querySelector('.gc-shade'); if (old) old.remove();
    var sh = K.el('div', 'gc-shade'), c = K.el('div', 'gc'); sh.style.setProperty('--wd', (o.delay || 0) + 's'); if (o.color) c.style.setProperty('--gc', o.color);
    c.appendChild(K.el('h3', '', o.title || ''));
    if (o.stars != null) { var s = '', i; for (i = 0; i < 3; i++) s += i < o.stars ? '<b style="animation-delay:' + (0.25 + i * 0.22) + 's">★</b>' : '<i>★</i>'; c.appendChild(K.el('div', 'gc-stars', s)); }
    if (o.sub) c.appendChild(K.el('p', '', o.sub));
    (o.buttons || []).forEach(function (b) { c.appendChild(K.btn(b.pri ? 'pri' : b.quiet ? 'quiet' : '', b.label, function () { sh.remove(); if (b.fn) b.fn(); })); });
    sh.appendChild(c); host.appendChild(sh); return sh;
  };
  // A picker of a few choices before a game starts: opts [{ id, title, sub }].
  // Versus games (the Duel room) stay friendly: nothing is kept between sessions, the loser never sees a sting, and the winner may claim a favour.
  // Small enough for a restaurant table: said aloud now, or promised for later.
  K.FAVOURS = ['gives {W} three honest compliments, in a row', 'says three things they admire about {W}, out loud, looking at them', 'owes {W} a two-minute shoulder rub when you get home', 'lets {W} pick the music for the drive home', 'does the washing up tonight', 'hums {W}’s favourite song until {W} guesses it',
    'tells {W} something they have never said', 'writes {W} a two-line poem on a napkin, right now', 'holds {W}’s hand under the table for the rest of the wait', 'takes {W}’s next boring chore', 'lets {W} choose the next thing you eat', 'gives {W} the best bite on their plate', 'does their best impression of {W} for a whole minute',
    'owes {W} a foot rub tonight', 'calls {W} their favourite nickname for the rest of the evening', 'plans the next date night, right here', 'brings {W} a hot drink in bed tomorrow', 'lets {W} have the good blanket tonight', 'tells {W} the moment they knew about them',
    'sings {W} one very quiet line of any song', 'lets {W} choose the film tonight', 'leaves {W} a note to find tomorrow', 'does a very small, very serious dance in their seat for {W}', 'lets {W} win the next small argument', 'tells {W} their favourite memory of the two of you'];
  K.favour = function (host, win, names, again) {
    var w = names[win], l = names[win === 'a' ? 'b' : 'a'], f = K.FAVOURS[K.ri(0, K.FAVOURS.length - 1)].replace(/\{W\}/g, w.name);
    return K.card(host, { title: l.name + ' owes…', sub: l.name + ' ' + f + '.', color: win === 'a' ? '#E9788A' : '#8FD3FF', buttons: [{ label: 'Done', pri: 1, fn: again }, { label: 'Pick another', fn: function () { K.favour(host, win, names, again); } }] });
  };

  K.css('pick', '.pk{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:.7rem;padding:1.2rem 1.3rem;overflow:auto;background:var(--bg);z-index:25}' +
    '.pk h2{text-align:center;font-size:1.7rem;color:var(--gold)}.pk>p{text-align:center;color:var(--ink-muted);font-family:var(--serif);font-style:italic;margin:0 0 .4rem}' +
    '.pk-o{display:block;width:100%;text-align:left;padding:.85rem 1.05rem;border-radius:16px;border:1px solid var(--border);background:var(--surface);color:var(--ink)}.pk-o:active{background:var(--surface-2);border-color:var(--gold)}' +
    '.pk-o b{display:block;font-family:var(--serif);font-weight:normal;font-size:1.15rem}.pk-o span{display:block;color:var(--ink-muted);font-size:.88rem;margin-top:.1rem}');
  K.picker = function (host, o, cb) {
    var p = K.el('div', 'pk'); p.appendChild(K.el('h2', '', o.title)); if (o.sub) p.appendChild(K.el('p', '', o.sub));
    o.opts.forEach(function (x) { var b = K.btn('pk-o', '<b>' + x.title + '</b><span>' + (x.sub || '') + '</span>', function () { p.remove(); cb(x.id); }); p.appendChild(b); });
    host.appendChild(p); return p;
  };
  // Two thumbs, two halves. Each pointer belongs to the seat whose half it first touched (a = left or top, b = right or bottom) until it lifts.
  // h(seat, type, x, y, e): type is 'down' | 'move' | 'up'; x, y are in the element's own pixels. axis = 'x' (left/right, the default) or 'y' (top/bottom).
  K.seats = function (el, h, axis) {
    var own = {}, last = {};
    function pos(e) { var r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, r: r }; }
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', function (e) {
      var p = pos(e), seat = (axis === 'y' ? p.y < p.r.height / 2 : p.x < p.r.width / 2) ? 'a' : 'b';
      e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) {} own[e.pointerId] = seat; last[e.pointerId] = { x: e.clientX, y: e.clientY }; h(seat, 'down', p.x, p.y, e);
    });
    el.addEventListener('pointermove', function (e) { var s = own[e.pointerId]; if (!s) return; last[e.pointerId] = { x: e.clientX, y: e.clientY }; var p = pos(e); h(s, 'move', p.x, p.y, e); });
    function up(e) { var s = own[e.pointerId]; if (!s) return; delete own[e.pointerId]; delete last[e.pointerId]; var p = pos(e); h(s, 'up', p.x, p.y, e); }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
    // With two people on one screen, four fingers can be down at once, and a phone sometimes drops a finger-up without saying so. The pointer then stays "held" for ever
    // and that seat is stuck (a driving finger that never lets go, a gun that fires on its own). Whenever any finger lifts, check the fingers still really on the glass
    // against the pointers we think are held, and let go of the ghosts (the ones farthest from every real touch).
    function reconcile(e) {
      var ids = Object.keys(own), n = e.touches ? e.touches.length : -1; if (n < 0) return;
      var pts = []; for (var i = 0; i < n; i++) pts.push({ x: e.touches[i].clientX, y: e.touches[i].clientY });
      while (ids.length > n) {
        var worst = null, wd = -1; ids.forEach(function (id) { var l = last[id] || { x: 0, y: 0 }, md = 1e9; pts.forEach(function (q) { md = Math.min(md, Math.hypot(q.x - l.x, q.y - l.y)); }); if (md > wd) { wd = md; worst = id; } });
        var s2 = own[worst]; delete own[worst]; var l2 = last[worst] || { x: 0, y: 0 }; delete last[worst]; ids.splice(ids.indexOf(worst), 1);
        var r = el.getBoundingClientRect(); h(s2, 'up', l2.x - r.left, l2.y - r.top, { pointerId: +worst, ghost: true });
      }
    }
    el.addEventListener('touchend', reconcile, { passive: true }); el.addEventListener('touchcancel', reconcile, { passive: true });
    function dropAll() { if (!el.isConnected) { window.removeEventListener('blur', dropAll); document.removeEventListener('visibilitychange', dropAll); return; } Object.keys(own).forEach(function (id) { var s2 = own[id], l2 = last[id] || { x: 0, y: 0 }, r = el.getBoundingClientRect(); delete own[id]; delete last[id]; h(s2, 'up', l2.x - r.left, l2.y - r.top, { pointerId: +id, ghost: true }); }); }
    window.addEventListener('blur', dropAll); document.addEventListener('visibilitychange', dropAll);
    return { reset: function () { own = {}; last = {}; } };
  };
  // soft sounds shared by games: a low thump (a heartbeat, a thud) and a pop
  K.thump = function (v, f) {
    if (!ac || ac.state !== 'running' || !K.soundOn()) return; var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(f || 90, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.16); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35 * (v || 1), t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.32);
  };
  K.blip = function (f, d, type, v) {
    if (!ac || ac.state !== 'running' || !K.soundOn()) return; var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07 * (v || 1), t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + (d || 0.08));
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + (d || 0.08) + 0.02);
  };
  // a burst of filtered noise: applause, dust, a shot
  K.noise = function (dur, lo, hi, v) {
    if (!ac || ac.state !== 'running' || !K.soundOn()) return; var n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), i;
    for (i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = (lo + hi) / 2; f.Q.value = (lo + hi) / 2 / Math.max(50, hi - lo); g.gain.value = 0.3 * (v || 1);
    s.connect(f); f.connect(g); g.connect(ac.destination); s.start();
  };

  root.CoupleKit = K;
})(window);
