/* Couple Games — Hand Slap (Duel room). A big pad each, a signal in the middle, first to seven points.
   Quick Draw: the ring is red; when it turns gold, SLAP. Slap early, or on a purple feint, and the point goes to the other one. Snap: symbols flip faster and faster; the moment a symbol
   repeats, SLAP. A slap on a symbol that did not repeat gives the other one the point. Your reaction time is shown in milliseconds. Across (the top pad faces the other person) or beside. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TARGET = 7, TAU = Math.PI * 2;
  var SYMS = [['♠', '#EDE8DC'], ['♥', '#E9788A'], ['♦', '#F2C879'], ['♣', '#9BE8B5'], ['★', '#8FD3FF'], ['●', '#C9A0FF']];

  K.css('slap',
    '.sl{position:absolute;inset:0;display:flex;background:radial-gradient(circle at 50% 50%,#1b2038,#080a18)}.sl.across{flex-direction:column}.sl.beside{flex-direction:row}' +
    '.sl-h{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:.7rem;padding:.7rem .8rem 1.1rem;position:relative}.sl.across .sl-h.a{transform:rotate(180deg)}' +
    '.sl-nm{font-size:.78rem;letter-spacing:.08em;text-transform:uppercase;font-weight:600}.sl-h.a .sl-nm{color:var(--rose)}.sl-h.b .sl-nm{color:var(--sky)}' +
    '.sl-pips{display:flex;gap:.35rem}.sl-pips i{width:11px;height:11px;border-radius:50%;background:#2B3252}.sl-h.a .sl-pips i.f{background:var(--rose);box-shadow:0 0 8px var(--rose)}.sl-h.b .sl-pips i.f{background:var(--sky);box-shadow:0 0 8px var(--sky)}' +
    '.sl-pad{width:min(74%,230px);aspect-ratio:1.25;max-height:42%;border-radius:50%;border:3px solid;display:flex;align-items:center;justify-content:center;font-size:2.4rem;touch-action:none;transition:transform .08s,background .15s}' +
    '.sl-h.a .sl-pad{border-color:var(--rose);background:radial-gradient(circle,rgba(233,120,138,.35),rgba(233,120,138,.08))}.sl-h.b .sl-pad{border-color:var(--sky);background:radial-gradient(circle,rgba(143,211,255,.35),rgba(143,211,255,.08))}' +
    '.sl-pad.dn{transform:scale(.93)}.sl-pad.bad{background:rgba(233,90,90,.5)!important}' +
    '.sl-ms{min-height:1.3rem;font-size:.9rem;color:var(--gold);font-family:var(--serif)}' +
    '.sl-mid{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(46vw,190px);aspect-ratio:1;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;pointer-events:none;z-index:3;border:6px solid #3a4166;background:#0c0e1e;font-family:var(--serif);line-height:1.1;transition:border-color .1s,background .1s,box-shadow .1s}' +
    '.sl-mid b{font-weight:normal;font-size:2.7rem}.sl-mid small{font-size:.82rem;color:var(--ink-muted);margin-top:.2rem;font-family:var(--sans);letter-spacing:.08em;text-transform:uppercase}' +
    '.sl-mid.wait{border-color:#E9788A}.sl-mid.go{border-color:#F2C879;background:#3a2f10;box-shadow:0 0 50px rgba(242,200,121,.8)}.sl-mid.feint{border-color:#9b7fe0;background:#241a3c}.sl-mid.win{border-color:#9BE8B5;box-shadow:0 0 40px rgba(155,232,181,.6)}' +
    '.sl-fx{position:absolute;inset:0;z-index:20;pointer-events:none}');

  function make(host, api) {
    var nm = api.names, layout = null, mode = null, st = null, ui = null, timers = [], stopFx = null;
    function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
    function clear() { timers.forEach(clearTimeout); timers = []; if (stopFx) { stopFx(); stopFx = null; } }

    function begin() { clear(); host.innerHTML = ''; var last = K.get('sl.mode', null);
      K.picker(host, { title: 'Hand Slap', sub: 'A pad each. First to seven.', opts: [{ id: 'draw', title: 'Quick Draw' + (last === 'draw' ? '  ·  last time' : ''), sub: 'Slap the instant the ring turns gold. Not before. Watch for feints.' }, { id: 'snap', title: 'Snap' + (last === 'snap' ? '  ·  last time' : ''), sub: 'Symbols flip. Slap the moment one repeats.' }] }, function (id) { mode = id; K.set('sl.mode', id); seating(); }); }
    function seating() { host.innerHTML = ''; var last = K.get('sl.layout', null);
      K.picker(host, { title: 'How are you sitting?', opts: [{ id: 'across', title: 'Across' + (last === 'across' ? '  ·  last time' : ''), sub: 'Phone flat between you. Your pad is at your edge.' }, { id: 'beside', title: 'Side by side' + (last === 'beside' ? '  ·  last time' : ''), sub: 'Phone upright. A pad each, left and right.' }] }, function (id) { layout = id; K.set('sl.layout', id); start(); }); }

    function start() {
      clear(); host.innerHTML = ''; st = { score: { a: 0, b: 0 }, phase: 'idle', t: 0, prev: null, matchAt: 0, over: false, lock: false, round: 0 };
      var box = K.el('div', 'sl ' + layout); ui = { box: box, h: {}, pad: {} };
      ['a', 'b'].forEach(function (s) {
        var h = K.el('div', 'sl-h ' + s), pips = K.el('div', 'sl-pips'), pad = K.el('div', 'sl-pad', '✋'), ms = K.el('div', 'sl-ms'); for (var i = 0; i < TARGET; i++) pips.appendChild(K.el('i'));
        h.appendChild(K.el('div', 'sl-nm', nm[s].name)); h.appendChild(pips); h.appendChild(ms); h.appendChild(pad); ui.h[s] = h; ui.pad[s] = pad; h._pips = pips; h._ms = ms; box.appendChild(h);
        pad.addEventListener('pointerdown', function (e) { e.preventDefault(); pad.classList.add('dn'); slap(s); }); var up = function () { pad.classList.remove('dn'); }; pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); pad.addEventListener('pointerleave', up);
      });
      ui.mid = K.el('div', 'sl-mid', '<b>·</b>'); box.appendChild(ui.mid); host.appendChild(box); api.status(mode === 'draw' ? 'Quick Draw' : 'Snap'); say('Ready', 'first to ' + TARGET); later(round, 1600);
    }
    function say(big, small, cls) { ui.mid.className = 'sl-mid' + (cls ? ' ' + cls : ''); ui.mid.innerHTML = '<b>' + big + '</b>' + (small ? '<small>' + small + '</small>' : ''); }
    function pips() { ['a', 'b'].forEach(function (s) { [].forEach.call(ui.h[s]._pips.children, function (p, i) { p.classList.toggle('f', i < st.score[s]); }); }); }

    function round() {
      if (st.over) return; st.round++; st.lock = false; ui.h.a._ms.textContent = ui.h.b._ms.textContent = ''; ['a', 'b'].forEach(function (s) { ui.pad[s].classList.remove('bad'); });
      if (mode === 'draw') {
        st.phase = 'wait'; say('Wait…', 'not yet', 'wait'); var feint = Math.random() < 0.4, d = K.rand(1300, 3800);
        if (feint) { var fd = K.rand(700, d - 500); later(function () { if (st.phase !== 'wait') return; st.phase = 'feint'; say('Not yet!', 'a feint', 'feint'); K.blip(330, 0.12, 'triangle', 0.9); later(function () { if (st.phase === 'feint') { st.phase = 'wait'; say('Wait…', 'not yet', 'wait'); } }, 520); }, fd); }
        later(function () { if (st.over || st.lock) return; st.phase = 'go'; st.t = performance.now(); say('SLAP!', '', 'go'); K.chime([880, 1318.5], 0.04, 'square'); }, d);
      } else { st.phase = 'snap'; st.prev = null; st.matchAt = 0; st.n = 0; say('Watch…', 'for a repeat'); later(snapStep, 900); }
    }
    function snapStep() {
      if (st.over || st.lock) return; var s = SYMS[K.ri(0, SYMS.length - 1)]; if (st.prev && Math.random() < 0.3 + Math.min(0.15, st.n * 0.01)) s = st.prev; var rep = !!st.prev && s === st.prev; st.prev = s; st.n++;
      ui.mid.className = 'sl-mid'; ui.mid.innerHTML = '<b style="color:' + s[1] + ';font-size:3.6rem">' + s[0] + '</b>'; K.tick(0.8);
      if (rep) { st.matchAt = performance.now(); } else st.matchAt = 0;
      later(snapStep, Math.max(420, 900 - st.n * 28));
    }
    function point(seat, why, ms) {
      st.lock = true; st.phase = 'rest'; st.score[seat]++; pips(); var other = seat === 'a' ? 'b' : 'a'; ui.h[seat]._ms.textContent = ms ? Math.round(ms) + ' ms' : ''; say(nm[seat].name, why, 'win'); K.chime([523.25, 783.99], 0.07, 'triangle');
      if (st.score[seat] >= TARGET) { later(function () { finish(seat); }, 700); return; } later(round, 1700);
    }
    function slap(seat) {
      if (st.over || st.lock) return; var other = seat === 'a' ? 'b' : 'a', now = performance.now();
      if (st.phase === 'idle' || st.phase === 'rest') return;
      if (mode === 'draw') {
        if (st.phase === 'go') { point(seat, 'quickest hand', now - st.t); }
        else { ui.pad[seat].classList.add('bad'); K.blip(180, 0.25, 'sawtooth', 1.1); point(other, 'false start by ' + nm[seat].name); }
      } else {
        if (st.matchAt && now - st.matchAt < 1100) point(seat, 'snap!', now - st.matchAt); else { ui.pad[seat].classList.add('bad'); K.blip(180, 0.25, 'sawtooth', 1.1); point(other, 'false snap by ' + nm[seat].name); }
      }
    }
    function finish(w) {
      st.over = true; K.bump('played'); api.status(nm[w].name + ' wins'); var l = w === 'a' ? 'b' : 'a'; K.chime([392, 523.25, 659.25, 783.99, 1046.5], 0.13, 'sine'); stopFx = burst(host, w);
      K.card(host, { title: nm[w].name + ' wins!', sub: nm[w].name + ' ' + st.score[w] + ', ' + nm[l].name + ' ' + st.score[l] + '. A very quick hand.', color: w === 'a' ? '#E9788A' : '#8FD3FF', delay: 1.6, buttons: [{ label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, start); } }, { label: 'Rematch', fn: start }, { label: 'Other game', fn: begin }, { label: 'Home', quiet: 1, fn: api.close }] });
    }
    // own celebration: shockwave rings from the winning pad and stars flung across the table
    function burst(h, w) {
      var cv = document.createElement('canvas'); cv.className = 'sl-fx'; h.appendChild(cv); var r = h.getBoundingClientRect(), d = Math.min(2, root.devicePixelRatio || 1), W = r.width, H = r.height; cv.width = W * d; cv.height = H * d; cv.style.width = W + 'px'; cv.style.height = H + 'px'; var g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      var pr = ui.pad[w].getBoundingClientRect(), cx = pr.left + pr.width / 2 - r.left, cy = pr.top + pr.height / 2 - r.top, col = w === 'a' ? [233, 120, 138] : [143, 211, 255], t0 = 0, sp = []; for (var i = 0; i < 50; i++) sp.push({ a: Math.random() * TAU, v: 80 + Math.random() * 300, s: 2 + Math.random() * 3 });
      var stop = K.loop(function (dt, t) { if (!t0) t0 = t; var e = t - t0; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; for (var k = 0; k < 4; k++) { var rr = (e * 260 - k * 70); if (rr > 0) { g.strokeStyle = 'rgba(' + col + ',' + Math.max(0, 1 - rr / 520) + ')'; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.stroke(); } }
        sp.forEach(function (s) { g.fillStyle = 'rgba(255,230,160,' + Math.max(0, 1 - e / 2.2) + ')'; g.beginPath(); g.arc(cx + Math.cos(s.a) * s.v * e, cy + Math.sin(s.a) * s.v * e + 120 * e * e, s.s, 0, TAU); g.fill(); }); g.globalCompositeOperation = 'source-over'; if (e > 3) { stop(); cv.remove(); } });
      return function () { stop(); cv.remove(); };
    }
    begin();
    return { stop: clear, peek: function () { return { st: function () { return st; }, slap: slap, round: round, start: function (m, l) { mode = m; layout = l; start(); }, now: function () { return st; } }; } };
  }

  root.CoupleSlap = { id: 'slap', title: 'Hand Slap', blurb: 'Quick draw and snap. Fastest hand wins.', music: null, make: make };
})(window);
