/* Couple Games — Hand Slap (Duel room), rebuilt. A big hand pad each, a table in the middle, first to five points. The RULE CHANGES every round, shown in a banner first, so you can't just get good at one trick:
     Quick Draw ...... the ring is red; when it turns gold, SLAP. Slap early (or on a purple feint) and the point goes to the other one.
     Snap ............ symbols flip faster and faster; the moment a symbol repeats, SLAP.
     Gold Only ....... coloured discs flash by; slap ONLY on gold. Any other colour is a trap.
     Count to Three .. numbers flash; slap the moment you see a 3.
   A slap at the wrong moment gives the point to the other one, and the screen says why. Your reaction time shows in milliseconds. Across (the top pad faces the other person) or beside. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TARGET = 5, TAU = Math.PI * 2;
  var SYMS = [['♠', '#EDE8DC'], ['♥', '#E9788A'], ['♦', '#F2C879'], ['♣', '#9BE8B5'], ['★', '#8FD3FF'], ['●', '#C9A0FF']];
  var DISCS = [['#8FD3FF', 'blue'], ['#E9788A', 'red'], ['#9BE8B5', 'green'], ['#F2C879', 'gold'], ['#C9A0FF', 'violet']];
  var RULES = { draw: { n: 'Quick Draw', d: 'Slap when the ring turns gold. Not before.', c: '#F2C879' }, snap: { n: 'Snap', d: 'Slap when a symbol repeats.', c: '#8FD3FF' }, gold: { n: 'Gold Only', d: 'Slap ONLY on gold. Every other colour is a trap.', c: '#F2C879' }, three: { n: 'Count to Three', d: 'Slap the moment you see a 3.', c: '#9BE8B5' } };
  var HAND = 'M12 46c-3-5-6-14-6-19 0-2 2-3 4-2l3 5V10c0-2 3-3 4-1l1 15V7c0-2 3-3 4-1l1 18V9c0-2 3-3 4-1l1 17V13c0-2 3-3 4-1v22c0 6-1 9-3 12z';

  K.css('slap',
    '.sl{position:absolute;inset:0;display:flex;background:radial-gradient(circle at 50% 50%,#262046,#0a0b1a)}.sl.across{flex-direction:column}.sl.beside{flex-direction:row}' +
    '.sl-h{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:.6rem;padding:.7rem .8rem 1rem;position:relative}.sl.across .sl-h.a{transform:rotate(180deg)}' +
    '.sl-nm{font-size:.78rem;letter-spacing:.08em;text-transform:uppercase;font-weight:600}.sl-h.a .sl-nm{color:var(--rose)}.sl-h.b .sl-nm{color:var(--sky)}' +
    '.sl-pips{display:flex;gap:.35rem}.sl-pips i{width:12px;height:12px;border-radius:50%;background:#2B3252;transition:all .2s}.sl-h.a .sl-pips i.f{background:var(--rose);box-shadow:0 0 10px var(--rose);transform:scale(1.15)}.sl-h.b .sl-pips i.f{background:var(--sky);box-shadow:0 0 10px var(--sky);transform:scale(1.15)}' +
    '.sl-pad{position:relative;width:min(40vw,176px);height:min(40vw,176px);flex:none;border-radius:50%;border:3px solid;display:flex;align-items:center;justify-content:center;touch-action:none;transition:transform .08s,background .15s,box-shadow .15s}' +
    '.sl-pad svg{width:56%;height:56%;fill:currentColor;opacity:.92;transition:transform .08s}' +
    '.sl-h.a .sl-pad{border-color:var(--rose);color:var(--rose);background:radial-gradient(circle,rgba(233,120,138,.38),rgba(233,120,138,.07));box-shadow:0 0 24px rgba(233,120,138,.25)}.sl-h.b .sl-pad{border-color:var(--sky);color:var(--sky);background:radial-gradient(circle,rgba(143,211,255,.38),rgba(143,211,255,.07));box-shadow:0 0 24px rgba(143,211,255,.25)}' +
    '.sl-pad.dn{transform:scale(.9)}.sl-pad.dn svg{transform:scale(.86) translateY(4%)}.sl-pad.bad{background:rgba(233,90,90,.55)!important;box-shadow:0 0 30px rgba(233,90,90,.7)!important}.sl-pad.hit{box-shadow:0 0 40px rgba(155,232,181,.9)!important}' +
    '.sl-ms{min-height:1.3rem;font-size:.95rem;color:var(--gold);font-family:var(--serif)}' +
    '.sl-mid{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(48vw,200px);aspect-ratio:1;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;pointer-events:none;z-index:3;border:7px solid #3a4166;background:radial-gradient(circle at 40% 35%,#171a38,#090b1c);font-family:var(--serif);line-height:1.1;transition:border-color .1s,background .1s,box-shadow .1s;box-shadow:0 0 30px rgba(0,0,0,.6)}' +
    '.sl-mid b{font-weight:normal;font-size:2.7rem}.sl-mid small{font-size:.8rem;color:var(--ink-muted);margin-top:.25rem;font-family:var(--sans);letter-spacing:.06em;text-transform:uppercase;max-width:80%}' +
    '.sl-mid.wait{border-color:#E9788A}.sl-mid.go{border-color:#F2C879;background:#3a2f10;box-shadow:0 0 60px rgba(242,200,121,.85)}.sl-mid.feint{border-color:#9b7fe0;background:#241a3c}.sl-mid.win{border-color:#9BE8B5;box-shadow:0 0 50px rgba(155,232,181,.7)}.sl-mid.rule{animation:slPop .4s ease-out}' +
    '@keyframes slPop{from{transform:translate(-50%,-50%) scale(.6);opacity:0}to{transform:translate(-50%,-50%) scale(1);opacity:1}}' +
    '.sl-rl{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;pointer-events:none;z-index:2;font-size:.74rem;letter-spacing:.18em;text-transform:uppercase;color:var(--ink-faint)}' +
    '.sl-fx{position:absolute;inset:0;z-index:20;pointer-events:none}');

  function make(host, api) {
    var nm = api.names, layout = null, st = null, ui = null, timers = [], stopFx = null;
    function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
    function clear() { timers.forEach(clearTimeout); timers = []; if (stopFx) { stopFx(); stopFx = null; } }

    function begin() { clear(); host.innerHTML = ''; var last = K.get('sl.layout', null);
      K.picker(host, { title: 'Hand Slap', sub: 'A pad each. The rule changes every round. First to five.', opts: [{ id: 'across', title: 'Across' + (last === 'across' ? '  ·  last time' : ''), sub: 'Phone flat between you. Your pad is at your edge.' }, { id: 'beside', title: 'Side by side' + (last === 'beside' ? '  ·  last time' : ''), sub: 'Phone upright. A pad each, left and right.' }] }, function (id) { layout = id; K.set('sl.layout', id); start(); }); }

    function start() {
      clear(); host.innerHTML = ''; st = { score: { a: 0, b: 0 }, phase: 'idle', t: 0, prev: null, matchAt: 0, over: false, lock: false, round: 0, rule: null, lastRule: null, n: 0, goldAt: 0, threeAt: 0, order: [] };
      var box = K.el('div', 'sl ' + layout); ui = { box: box, h: {}, pad: {} };
      ['a', 'b'].forEach(function (s) {
        var h = K.el('div', 'sl-h ' + s), pips = K.el('div', 'sl-pips'), pad = K.el('div', 'sl-pad', '<svg viewBox="0 0 48 52"><path d="' + HAND + '"/></svg>'), ms = K.el('div', 'sl-ms'); for (var i = 0; i < TARGET; i++) pips.appendChild(K.el('i'));
        h.appendChild(K.el('div', 'sl-nm', nm[s].name)); h.appendChild(pips); h.appendChild(ms); h.appendChild(pad); ui.h[s] = h; ui.pad[s] = pad; h._pips = pips; h._ms = ms; box.appendChild(h);
        pad.addEventListener('pointerdown', function (e) { e.preventDefault(); pad.classList.add('dn'); slap(s); }); var up = function () { pad.classList.remove('dn'); }; pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); pad.addEventListener('pointerleave', up);
      });
      ui.mid = K.el('div', 'sl-mid', '<b>·</b>'); box.appendChild(ui.mid); host.appendChild(box); api.status('Hand Slap'); say('Ready', 'first to ' + TARGET); later(round, 1500);
    }
    function say(big, small, cls, color) { ui.mid.className = 'sl-mid' + (cls ? ' ' + cls : ''); ui.mid.innerHTML = '<b' + (color ? ' style="color:' + color + '"' : '') + '>' + big + '</b>' + (small ? '<small>' + small + '</small>' : ''); }
    function pips() { ['a', 'b'].forEach(function (s) { [].forEach.call(ui.h[s]._pips.children, function (p, i) { p.classList.toggle('f', i < st.score[s]); }); }); }
    function pickRule() { var keys = Object.keys(RULES).filter(function (k) { return k !== st.lastRule; }); return keys[K.ri(0, keys.length - 1)]; }

    function round() {
      if (st.over) return; st.round++; st.lock = false; st.phase = 'rule'; ui.h.a._ms.textContent = ui.h.b._ms.textContent = ''; ['a', 'b'].forEach(function (s) { ui.pad[s].classList.remove('bad', 'hit'); });
      st.rule = pickRule(); st.lastRule = st.rule; var R = RULES[st.rule]; say(R.n, R.d, 'rule', R.c); K.chime([523.25, 659.25], 0.08, 'triangle'); api.status(R.n);
      later(function () { if (st.over) return; run(); }, 1500);
    }
    function run() {
      st.n = 0; st.prev = null; st.matchAt = 0; st.goldAt = 0; st.threeAt = 0;
      if (st.rule === 'draw') {
        st.phase = 'wait'; say('Wait…', 'not yet', 'wait'); var feint = Math.random() < 0.45, d = K.rand(1300, 3800);
        if (feint) { var fd = K.rand(700, d - 500); later(function () { if (st.phase !== 'wait') return; st.phase = 'feint'; say('Not yet!', 'a feint', 'feint'); K.blip(330, 0.12, 'triangle', 0.9); later(function () { if (st.phase === 'feint') { st.phase = 'wait'; say('Wait…', 'not yet', 'wait'); } }, 520); }, fd); }
        later(function () { if (st.over || st.lock) return; st.phase = 'go'; st.t = performance.now(); say('SLAP!', '', 'go'); K.chime([880, 1318.5], 0.04, 'square'); }, d);
      } else { st.phase = 'stream'; say('Watch…', ''); later(step, 600); }
    }
    function step() {
      if (st.over || st.lock || st.phase !== 'stream') return; st.n++; var delay = Math.max(430, 900 - st.n * 26), hit = false;
      if (st.rule === 'snap') { var s = SYMS[K.ri(0, SYMS.length - 1)]; if (st.prev && Math.random() < 0.42 + Math.min(0.15, st.n * 0.01)) s = st.prev; var rep = !!st.prev && s === st.prev; st.prev = s; ui.mid.className = 'sl-mid'; ui.mid.innerHTML = '<b style="color:' + s[1] + ';font-size:3.6rem">' + s[0] + '</b>'; st.matchAt = rep ? performance.now() : 0; hit = rep; }
      else if (st.rule === 'gold') { var dsc = Math.random() < 0.36 && st.n > 1 ? DISCS[3] : DISCS[K.ri(0, 4)]; if (dsc === DISCS[3] || Math.random() < 0.1) { } ui.mid.className = 'sl-mid'; ui.mid.innerHTML = '<b style="color:' + dsc[0] + ';font-size:4.4rem">●</b><small>' + (st.n > 6 ? '' : '') + '</small>'; st.goldAt = dsc[1] === 'gold' ? performance.now() : 0; hit = dsc[1] === 'gold'; }
      else { var num = Math.random() < 0.34 && st.n > 1 ? 3 : [1, 2, 4, 5, 6][K.ri(0, 4)]; ui.mid.className = 'sl-mid'; ui.mid.innerHTML = '<b style="font-size:4.2rem">' + num + '</b>'; st.threeAt = num === 3 ? performance.now() : 0; hit = num === 3; }
      K.tick(0.8);
      if (st.n >= 16) { st.phase = 'rest'; say('Nobody…', 'new rule next', ''); later(round, 1300); return; }
      later(step, delay);
    }
    function valid() { var now = performance.now(); if (st.rule === 'draw') return st.phase === 'go' ? now - st.t : -1; if (st.rule === 'snap') return st.matchAt && now - st.matchAt < 1100 ? now - st.matchAt : -1; if (st.rule === 'gold') return st.goldAt && now - st.goldAt < 1000 ? now - st.goldAt : -1; return st.threeAt && now - st.threeAt < 1000 ? now - st.threeAt : -1; }
    function point(seat, why, ms, good) {
      st.lock = true; st.phase = 'rest'; st.score[seat]++; pips(); ui.h[seat]._ms.textContent = ms ? Math.round(ms) + ' ms' : ''; if (good) ui.pad[seat].classList.add('hit'); say(nm[seat].name, why, 'win'); K.chime([523.25, 783.99], 0.07, 'triangle'); ring(seat, good);
      if (st.score[seat] >= TARGET) { later(function () { finish(seat); }, 700); return; } later(round, 1700);
    }
    function slap(seat) {
      if (st.over || st.lock) return; var other = seat === 'a' ? 'b' : 'a'; if (st.phase === 'idle' || st.phase === 'rest' || st.phase === 'rule') return;
      var ms = valid(); if (ms >= 0) { point(seat, st.rule === 'draw' ? 'quickest hand' : st.rule === 'snap' ? 'snap!' : st.rule === 'gold' ? 'gold!' : 'three!', ms, true); }
      else { ui.pad[seat].classList.add('bad'); K.blip(180, 0.25, 'sawtooth', 1.1); point(other, (st.rule === 'draw' ? 'false start' : st.rule === 'snap' ? 'false snap' : st.rule === 'gold' ? 'not gold' : 'not a three') + ' by ' + nm[seat].name, 0, false); }
    }
    function ring(seat, good) { // a shock ring from the pad that scored
      var cv = document.createElement('canvas'); cv.className = 'sl-fx'; ui.box.appendChild(cv); var r = ui.box.getBoundingClientRect(), d = Math.min(2, root.devicePixelRatio || 1), W = r.width, H = r.height; cv.width = W * d; cv.height = H * d; cv.style.width = W + 'px'; cv.style.height = H + 'px'; var g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      var pr = ui.pad[seat].getBoundingClientRect(), cx = pr.left + pr.width / 2 - r.left, cy = pr.top + pr.height / 2 - r.top, col = seat === 'a' ? [233, 120, 138] : [143, 211, 255], t0 = 0;
      var stop = K.loop(function (dt, t) { if (!t0) t0 = t; var e = t - t0; g.clearRect(0, 0, W, H); for (var k = 0; k < 3; k++) { var rr = e * 340 - k * 60; if (rr > 0) { g.strokeStyle = 'rgba(' + (good ? col : [233, 90, 90]) + ',' + Math.max(0, 1 - rr / 420) + ')'; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.stroke(); } } if (e > 1.2) { stop(); cv.remove(); } });
    }
    function finish(w) {
      st.over = true; K.bump('played'); api.status(nm[w].name + ' wins'); var l = w === 'a' ? 'b' : 'a'; K.chime([392, 523.25, 659.25, 783.99, 1046.5], 0.13, 'sine'); stopFx = burst(host, w);
      K.card(host, { title: nm[w].name + ' wins!', sub: nm[w].name + ' ' + st.score[w] + ', ' + nm[l].name + ' ' + st.score[l] + '. A very quick hand.', color: w === 'a' ? '#E9788A' : '#8FD3FF', delay: 1.6, buttons: [{ label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, start); } }, { label: 'Rematch', fn: start }, { label: 'Home', quiet: 1, fn: api.close }] });
    }
    function burst(h, w) {
      var cv = document.createElement('canvas'); cv.className = 'sl-fx'; h.appendChild(cv); var r = h.getBoundingClientRect(), d = Math.min(2, root.devicePixelRatio || 1), W = r.width, H = r.height; cv.width = W * d; cv.height = H * d; cv.style.width = W + 'px'; cv.style.height = H + 'px'; var g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      var pr = ui.pad[w].getBoundingClientRect(), cx = pr.left + pr.width / 2 - r.left, cy = pr.top + pr.height / 2 - r.top, col = w === 'a' ? [233, 120, 138] : [143, 211, 255], t0 = 0, sp = []; for (var i = 0; i < 50; i++) sp.push({ a: Math.random() * TAU, v: 80 + Math.random() * 300, s: 2 + Math.random() * 3 });
      var stop = K.loop(function (dt, t) { if (!t0) t0 = t; var e = t - t0; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; for (var k = 0; k < 4; k++) { var rr = (e * 260 - k * 70); if (rr > 0) { g.strokeStyle = 'rgba(' + col + ',' + Math.max(0, 1 - rr / 520) + ')'; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.stroke(); } }
        sp.forEach(function (s) { g.fillStyle = 'rgba(255,230,160,' + Math.max(0, 1 - e / 2.2) + ')'; g.beginPath(); g.arc(cx + Math.cos(s.a) * s.v * e, cy + Math.sin(s.a) * s.v * e + 120 * e * e, s.s, 0, TAU); g.fill(); }); g.globalCompositeOperation = 'source-over'; if (e > 3) { stop(); cv.remove(); } });
      return function () { stop(); cv.remove(); };
    }
    begin();
    return { stop: clear, peek: function () { return { st: function () { return st; }, slap: slap, round: round, start: function (l) { layout = l; start(); }, setRule: function (r) { st.rule = r; }, run: run }; } };
  }

  root.CoupleSlap = { id: 'slap', title: 'Hand Slap', blurb: 'Four rules that keep changing. Fastest hand wins.', music: null, make: make,
    how: ['Each of you has a <b>hand pad</b>. Tap it to slap. First to five points.', 'The <b>rule changes every round</b> and is shown first: <b>Quick Draw</b> (slap on gold), <b>Snap</b> (slap on a repeat), <b>Gold Only</b> (slap only on gold discs), <b>Count to Three</b> (slap on a 3).', 'A slap at the wrong moment gives the point to the other one. The screen tells you why.'] };
})(window);
