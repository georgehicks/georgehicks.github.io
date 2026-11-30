/* Couple Games — Call It Out. A ship with two control panels, one in front of each of you, covered in gizmos with ridiculous names. The instructions show on the OTHER person's side:
   the screen in front of you tells you what your partner must do on their panel. You can't touch it; they can't see it. So you shout it ("flip the Pickle Drive on!"), they find it and do it,
   at the same time as they're shouting yours. Meet the deadline and the ship flies on; miss it and the hull takes a bump. Reach the lighthouse. Phone flat between you (across, the top half
   is turned to face the other person) or upright (beside). Play it loud. Nobody loses alone: the ship's hull is shared. */
(function (root) {
  'use strict';
  var K = root.CoupleKit;
  var NAMES = ['Gravy Valve', 'Sprocket', 'Wobbler', 'Turbo Biscuit', 'Moon Pie', 'Gizmo', 'Noodle Valve', 'Banjo', 'Thunder Sock', 'Pickle Drive', 'Waffle Coil', 'Doohickey', 'Kazoo', 'Crumpet Core', 'Mumble Pump', 'Pigeon Switch',
    'Biscuit Brake', 'Rocket Soup', 'Gravity Hat', 'Puddle', 'Fizz Engine', 'Bongo', 'Sock Thruster', 'Marmalade', 'Giblet', 'Hiccup', 'Plank', 'Gherkin', 'Zibbler', 'Snorkel', 'Spatula', 'Yodel', 'Custard Cannon', 'Jiggler', 'Bumble Bar', 'Flapjack', 'Trombone', 'Muffin Lock', 'Tickle Beam', 'Sausage Dial', 'Cabbage Core', 'Pudding Pedal', 'Whisker', 'Nugget', 'Ding Dong', 'Banana Clutch', 'Pebble', 'Toaster'];
  var TAPV = ['Press', 'Boop', 'Poke', 'Smack', 'Tap', 'Whack'];
  var LV = {
    smooth: { t: 'Smooth flight', s: 'Ten calls. Plenty of time to find the right gizmo.', n: 10, t0: 9, t1: 6.2, hull: 6, hold: false },
    turbulence: { t: 'Turbulence', s: 'Sixteen calls, holds too, and the panels reshuffle.', n: 16, t0: 7.5, t1: 4.8, hull: 5, hold: true },
    meteors: { t: 'Meteor shower', s: 'Twenty-four calls and no time. Everyone is shouting.', n: 24, t0: 6, t1: 3.6, hull: 5, hold: true }
  };
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  K.css('callitout',
    '.ci{position:absolute;inset:0;display:flex}.ci.across{flex-direction:column}.ci.beside{flex-direction:row}' +
    '.ci-h{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;gap:.5rem;padding:.6rem .7rem;position:relative;overflow:hidden}.ci.across .ci-h.a{transform:rotate(180deg)}' +
    '.ci-h.a{background:linear-gradient(180deg,rgba(233,120,138,.1),rgba(233,120,138,.02))}.ci-h.b{background:linear-gradient(180deg,rgba(143,211,255,.1),rgba(143,211,255,.02))}' +
    '.ci-h.hit{animation:ciHit .5s}@keyframes ciHit{0%,100%{background-color:transparent}30%{background-color:rgba(233,90,90,.35)}}' +
    '.ci-ins{min-height:74px;border-radius:14px;padding:.5rem .75rem;border:1px solid var(--border);background:rgba(10,12,24,.6);position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:center}' +
    '.ci-ins small{font-size:.72rem;letter-spacing:.08em;text-transform:uppercase;font-weight:600}.ci-h.a .ci-ins small{color:var(--rose)}.ci-h.b .ci-ins small{color:var(--sky)}' +
    '.ci-ins b{font-family:var(--serif);font-weight:normal;font-size:1.28rem;line-height:1.2;color:var(--ink)}.ci.beside .ci-ins b{font-size:1.1rem}' +
    '.ci-bar{position:absolute;left:0;bottom:0;height:5px;background:var(--gold);transition:background .2s}.ci-bar.low{background:var(--rose)}' +
    '.ci-ok{animation:ciOk .5s ease-out}@keyframes ciOk{0%{background:rgba(155,232,181,.4)}100%{background:rgba(10,12,24,.6)}}' +
    '.ci-g{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:.45rem}' +
    '.ci-c{position:relative;border-radius:13px;border:1px solid var(--border);background:var(--surface);color:var(--ink);font-size:.86rem;line-height:1.15;padding:.2rem;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.25rem;text-align:center;touch-action:manipulation}' +
    '.ci-c:active{background:var(--surface-2)}.ci-c i{display:block;width:34px;height:14px;border-radius:8px;background:#2B3252;position:relative}.ci-c i:after{content:"";position:absolute;top:2px;left:2px;width:10px;height:10px;border-radius:50%;background:#7A83A6;transition:all .15s}' +
    '.ci-c.on i{background:#4a8a62}.ci-c.on i:after{left:22px;background:var(--sage)}.ci-c .ci-t{font-size:.66rem;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-faint)}' +
    '.ci-c .ci-hold{position:absolute;left:0;bottom:0;height:5px;background:var(--gold);width:0}' +
    '.ci-c.shake{animation:ciSh .25s}@keyframes ciSh{0%,100%{transform:none}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}' +
    '.ci-mid{flex:none;position:relative;background:#0A0C18;border:solid rgba(242,200,121,.25);border-width:1px 0}.ci.across .ci-mid{height:34px}.ci.beside .ci-mid{width:34px;border-width:0 1px}' +
    '.ci-ship{position:absolute;font-size:1.05rem;line-height:1;color:var(--gold)}.ci.across .ci-ship{top:6px;transform:translateX(-50%)}.ci.beside .ci-ship{left:6px;transform:translateY(-50%)}' +
    '.ci-hull{position:absolute;font-size:.72rem;color:var(--rose);letter-spacing:.1em}.ci.across .ci-hull{right:.5rem;top:9px}.ci.beside .ci-hull{left:2px;bottom:4px;writing-mode:vertical-rl}' +
    '.ci-fx{position:absolute;inset:0;z-index:20;pointer-events:none}');

  K.css('callitout-art',
    '.ci{background:#080a16}.ci-h{background:linear-gradient(180deg,#191e34,#0e1120)}' +
    '.ci-h.a{box-shadow:inset 0 0 40px rgba(233,120,138,.08)}.ci-h.b{box-shadow:inset 0 0 40px rgba(143,211,255,.08)}' +
    '.ci-h:before{content:"";position:absolute;inset:5px;border:1px solid rgba(255,255,255,.07);border-radius:16px;pointer-events:none;z-index:2}' +
    '.ci-h:after{content:"";position:absolute;inset:0;pointer-events:none;z-index:2;background:radial-gradient(circle at 11px 11px,#c9d2e8 0 1.6px,transparent 2.6px),radial-gradient(circle at calc(100% - 11px) 11px,#c9d2e8 0 1.6px,transparent 2.6px),radial-gradient(circle at 11px calc(100% - 11px),#c9d2e8 0 1.6px,transparent 2.6px),radial-gradient(circle at calc(100% - 11px) calc(100% - 11px),#c9d2e8 0 1.6px,transparent 2.6px);opacity:.55}' +
    '.ci-ins{background:linear-gradient(180deg,#04100e,#071a1a);border:1px solid #1d5a50;box-shadow:inset 0 0 18px rgba(0,255,200,.09),0 0 0 3px #0b0e1a,0 0 0 4px rgba(255,255,255,.08)}' +
    '.ci-ins:before{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.22) 0 1px,transparent 1px 3px)}' +
    '.ci-ins b{color:#c9fff1;text-shadow:0 0 10px rgba(110,255,220,.5)}' +
    '.ci-c{background:linear-gradient(180deg,#2c3454,#1a1f36);border:1px solid #3d466e;box-shadow:inset 0 1px 0 rgba(255,255,255,.14),inset 0 -2px 4px rgba(0,0,0,.35),0 3px 6px rgba(0,0,0,.5);transition:transform .08s,box-shadow .08s}' +
    '.ci-c:active{transform:translateY(2px);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 1px 2px rgba(0,0,0,.5)}' +
    '.ci-c:before{content:"";position:absolute;top:6px;left:7px;width:7px;height:7px;border-radius:50%;background:#3a2c32;box-shadow:inset 0 1px 1px rgba(0,0,0,.6)}.ci-c.on:before{background:#6ef2a0;box-shadow:0 0 8px #6ef2a0}' +
    '.ci-c.k-tap:after{content:"";position:absolute;right:8px;top:6px;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffc4b2,#e5534b 55%,#8a2323);box-shadow:0 2px 4px rgba(0,0,0,.6),0 0 8px rgba(229,83,75,.35)}' +
    '.ci-c.k-hold:after{content:"";position:absolute;right:7px;top:5px;width:18px;height:18px;border-radius:50%;background:conic-gradient(from 20deg,#8a93b0,#d6dcee,#6b7494,#d6dcee,#8a93b0);box-shadow:0 2px 4px rgba(0,0,0,.6)}' +
    '.ci-c i{width:38px;height:16px;border-radius:9px;background:#14182b;box-shadow:inset 0 2px 4px rgba(0,0,0,.7)}.ci-c i:after{top:2px;left:2px;width:12px;height:12px;background:linear-gradient(180deg,#d6dcee,#8a93b0);box-shadow:0 1px 3px rgba(0,0,0,.6)}.ci-c.on i:after{left:24px;background:linear-gradient(180deg,#b8ffd2,#4fcf86)}' +
    '.ci-mid{background:linear-gradient(90deg,#0a0c18,#14182b 50%,#0a0c18)}');

  function make(host, api) {
    var nm = api.names, layout = null, L = null, st = null, ui = null, stopFx = null, tm = null, last = 0;

    function pickLayout() { host.innerHTML = '';
      var lastL = K.get('ci.layout', null);
      K.picker(host, { title: 'Call It Out', sub: 'Their instructions are on your side. Shout them across.', opts: [
        { id: 'across', title: 'Across' + (lastL === 'across' ? '  ·  last time' : ''), sub: 'Phone flat between you. The top half is turned to face the other person.' },
        { id: 'beside', title: 'Side by side' + (lastL === 'beside' ? '  ·  last time' : ''), sub: 'Phone upright. One panel each, left and right.' }] }, function (id) { layout = id; K.set('ci.layout', id); pickLevel(); });
    }
    function pickLevel() { host.innerHTML = ''; var lastV = K.get('ci.last', 'smooth'); K.picker(host, { title: 'How rough is the sky?', sub: 'The lighthouse is a long way off.', opts: Object.keys(LV).map(function (k) { return { id: k, title: LV[k].t + (lastV === k ? '  ·  last time' : ''), sub: LV[k].s }; }) }, function (id) { L = LV[id]; K.set('ci.last', id); start(); }); }

    function panel(shuffleFrom) {
      var pool = K.shuffle(NAMES.slice()), p = { a: [], b: [] }, types = ['tap', 'tap', 'toggle', 'toggle', 'toggle', L.hold ? 'hold' : 'tap'];
      ['a', 'b'].forEach(function (s) { K.shuffle(types.slice()).forEach(function (ty) { p[s].push({ name: pool.pop(), type: ty, on: false }); }); }); return p;
    }
    function start() {
      if (stopFx) { stopFx(); stopFx = null; } host.innerHTML = '';
      st = { p: panel(), n: 0, hull: L.hull, ins: { a: null, b: null }, wait: { a: 0.5, b: 1.2 }, over: false, since: 0, calls: 0 };
      var box = K.el('div', 'ci ' + layout), mid = K.el('div', 'ci-mid', '<div class="ci-ship">▲</div><div class="ci-hull"></div>'); ui = { box: box, mid: mid, h: {} };
      ['a', 'b'].forEach(function (s) { var h = K.el('div', 'ci-h ' + s); ui.h[s] = h; h._ins = K.el('div', 'ci-ins'); h._g = K.el('div', 'ci-g'); h.appendChild(h._ins); h.appendChild(h._g); });
      box.appendChild(ui.h.a); box.appendChild(mid); box.appendChild(ui.h.b); host.appendChild(box); build(); hud(); last = performance.now(); if (tm) clearInterval(tm); tm = setInterval(tick, 100);
    }
    function build() {
      ['a', 'b'].forEach(function (s) { var g = ui.h[s]._g; g.innerHTML = '';
        st.p[s].forEach(function (c, i) { var b = K.el('button', 'ci-c k-' + c.type + (c.on ? ' on' : '')); b.type = 'button'; b.innerHTML = '<span>' + esc(c.name) + '</span>' + (c.type === 'toggle' ? '<i></i>' : '') + '<span class="ci-t">' + (c.type === 'hold' ? 'hold' : c.type === 'toggle' ? 'switch' : 'button') + '</span>' + (c.type === 'hold' ? '<div class="ci-hold"></div>' : '');
          c.el = b; var ht = 0, hs = 0;
          b.addEventListener('pointerdown', function (e) { if (st.over) return; e.preventDefault(); K.blip(520 + i * 40, 0.04, 'triangle', 0.8); if (c.type === 'hold') { hs = performance.now(); b._hold = setInterval(function () { var f = Math.min(1, (performance.now() - hs) / 1200); b.querySelector('.ci-hold').style.width = f * 100 + '%'; if (f >= 1) { clearInterval(b._hold); b.querySelector('.ci-hold').style.width = '0'; act(s, c, 'hold'); } }, 40); } else if (c.type === 'toggle') { c.on = !c.on; b.classList.toggle('on', c.on); act(s, c, 'toggle'); } else act(s, c, 'tap'); });
          var rel = function () { if (c.type === 'hold') { clearInterval(b._hold); var h = b.querySelector('.ci-hold'); if (h) h.style.width = '0'; } }; b.addEventListener('pointerup', rel); b.addEventListener('pointercancel', rel); b.addEventListener('pointerleave', rel); g.appendChild(b); }); });
    }
    function hud() { var h = ''; for (var i = 0; i < L.hull; i++) h += i < st.hull ? '♥' : '·'; ui.mid.querySelector('.ci-hull').textContent = h; var f = st.n / L.n, sh = ui.mid.querySelector('.ci-ship'); if (layout === 'across') sh.style.left = (6 + f * 80) + '%'; else sh.style.top = (6 + f * 88) + '%'; sh.style.transform = layout === 'across' ? 'translateX(-50%) rotate(90deg)' : 'translateY(-50%) rotate(180deg)'; api.status('Call ' + Math.min(st.n + 1, L.n) + ' of ' + L.n + '  ·  hull ' + st.hull); }
    function timeFor() { return L.t0 + (L.t1 - L.t0) * (st.n / L.n); }

    // the instruction on seat s's half is about a control on the OTHER panel
    function issue(s) {
      var o = s === 'a' ? 'b' : 'a', pan = st.p[o], taken = {}; ['a', 'b'].forEach(function (k) { if (st.ins[k]) taken[st.ins[k].tgt.name] = 1; });
      var cands = pan.filter(function (c) { return !taken[c.name]; }), c = cands[K.ri(0, cands.length - 1)], text, want;
      if (c.type === 'toggle') { want = !c.on; text = (want ? 'Switch the ' : 'Switch OFF the ') + c.name.toUpperCase() + (want ? ' ON' : ''); }
      else if (c.type === 'hold') { text = 'HOLD the ' + c.name.toUpperCase() + ' (one and a bit seconds)'; }
      else text = TAPV[K.ri(0, TAPV.length - 1)] + ' the ' + c.name.toUpperCase();
      var lim = timeFor() * (c.type === 'hold' ? 1.25 : 1); st.ins[s] = { tgt: c, want: want, text: text, lim: lim, t: lim, side: o }; st.calls++;
      var ins = ui.h[s]._ins; ins.innerHTML = '<small>Tell ' + esc(nm[o].name) + '</small><b>' + esc(text) + '!</b><div class="ci-bar" style="width:100%"></div>'; ins.classList.remove('ci-ok');
    }
    function act(seat, c, kind) { // the seat 'seat' touched control c on their own panel
      var s = seat === 'a' ? 'b' : 'a', i = st.ins[s]; if (!i || i.tgt !== c) { c.el.classList.add('shake'); setTimeout(function () { c.el.classList.remove('shake'); }, 260); if (kind === 'toggle' && (!i || i.tgt !== c)) { /* a wrong flip stays flipped: part of the chaos */ } return; }
      if (c.type === 'toggle' && c.on !== i.want) return; done(s);
    }
    function done(s) {
      var ins = ui.h[s]._ins; ins.classList.add('ci-ok'); ins.innerHTML = '<small>Nice</small><b>Got it!</b>'; st.ins[s] = null; st.wait[s] = 0.7 + Math.random() * 0.8; st.n++; K.chime([587.33, 783.99], 0.07, 'triangle'); hud();
      if (st.n % 8 === 0 && st.n < L.n && L.hold) reshuffle();
      if (st.n >= L.n) win();
    }
    function reshuffle() { ['a', 'b'].forEach(function (s) { var names = K.shuffle(st.p[s].map(function (c) { return c.name; })); st.p[s].forEach(function (c, i) { c.name = names[i]; c.on = false; }); }); ['a', 'b'].forEach(function (s) { st.ins[s] = null; st.wait[s] = 1.6; ui.h[s]._ins.innerHTML = '<small>Panels moved</small><b>Everything has been rearranged. Read the labels again!</b>'; }); build(); K.chime([330, 262], 0.15, 'triangle'); }
    function tick() {
      if (st.over) return; var now = performance.now(), dt = Math.min(0.3, (now - last) / 1000); last = now;
      ['a', 'b'].forEach(function (s) {
        var i = st.ins[s];
        if (i) { i.t -= dt; var b = ui.h[s]._ins.querySelector('.ci-bar'); if (b) { b.style.width = Math.max(0, i.t / i.lim * 100) + '%'; b.classList.toggle('low', i.t / i.lim < 0.3); } if (i.t <= 0) { miss(s); } }
        else { st.wait[s] -= dt; if (st.wait[s] <= 0 && !st.over && st.n + (st.ins.a ? 1 : 0) + (st.ins.b ? 1 : 0) < L.n) issue(s); }
      });
    }
    function miss(s) {
      var o = s === 'a' ? 'b' : 'a'; st.ins[s] = null; st.wait[s] = 1.1; st.hull--; hud(); ui.h[a_(o)].classList.add('hit'); ui.h[s].classList.add('hit'); setTimeout(function () { ui.h.a.classList.remove('hit'); ui.h.b.classList.remove('hit'); }, 550); K.thump(1, 90); K.noise(0.3, 150, 500, 0.8);
      ui.h[s]._ins.innerHTML = '<small>Missed</small><b>Too slow! The hull took a bump.</b>'; if (st.hull <= 0) lose();
    }
    function a_(x) { return x; }
    function win() {
      st.over = true; clearInterval(tm); K.bump('played'); api.status('The lighthouse!'); stopFx = fly(host); K.chime([392, 523.25, 659.25, 783.99, 1046.5, 1318.5], 0.2, 'sine');
      K.card(host, { title: 'The lighthouse!', sub: 'Hull at ' + st.hull + ' of ' + L.hull + '. You flew a ship by shouting at each other, which is what marriage is, mostly.', stars: st.hull >= L.hull - 1 ? 3 : st.hull >= Math.ceil(L.hull / 2) ? 2 : 1, color: '#F2C879', delay: 3,
        buttons: [{ label: 'Fly again', pri: 1, fn: start }, { label: 'Rougher sky', fn: pickLevel }, { label: 'Home', quiet: 1, fn: api.close }] });
    }
    function lose() {
      st.over = true; clearInterval(tm); api.status('Back to the dock'); K.blip(200, 0.4, 'triangle', 1.2);
      K.card(host, { title: 'Back to the dock', sub: 'The hull gave out at call ' + (st.n + 1) + ' of ' + L.n + '. The shouting was the best part. Try again, louder.', color: '#8FD3FF', delay: 0.6,
        buttons: [{ label: 'Try again', pri: 1, fn: start }, { label: 'Calmer sky', fn: pickLevel }, { label: 'Home', quiet: 1, fn: api.close }] });
    }
    pickLayout();
    return { stop: function () { clearInterval(tm); if (stopFx) stopFx(); }, peek: function () { return { st: function () { return st; }, ui: function () { return ui; }, tick: tick, act: act, setLevel: function (k) { L = LV[k]; }, setLayout: function (l) { layout = l; }, start: start }; } };
  }

  // Own celebration: stars streak past, the ship breaks into the light of a lighthouse that sweeps its beam across the sky.
  function fly(host) {
    var cv = document.createElement('canvas'); cv.className = 'ci-fx'; host.appendChild(cv); var r = host.getBoundingClientRect(), d = Math.min(2, root.devicePixelRatio || 1), W = r.width, H = r.height;
    cv.width = W * d; cv.height = H * d; cv.style.width = W + 'px'; cv.style.height = H + 'px'; var g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); var t0 = 0, stars = [];
    for (var i = 0; i < 70; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, z: 0.2 + Math.random() });
    var stop = K.loop(function (dt, t) {
      if (!t0) t0 = t; var e = t - t0; g.clearRect(0, 0, W, H); var al = e > 4 ? Math.max(0, 1 - (e - 4) / 1) : Math.min(1, e / 0.3); g.fillStyle = 'rgba(6,8,20,' + 0.82 * al + ')'; g.fillRect(0, 0, W, H);
      var speed = e < 2 ? 120 + e * 600 : Math.max(0, 1320 - (e - 2) * 640); g.strokeStyle = 'rgba(255,240,200,' + al + ')'; stars.forEach(function (s) { s.y += speed * s.z * dt; if (s.y > H) { s.y = -10; s.x = Math.random() * W; } g.lineWidth = s.z * 1.8; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x, s.y - Math.min(60, speed * s.z * 0.04)); g.stroke(); });
      if (e > 1.6) { var f = Math.min(1, (e - 1.6) / 1.2), lx = W / 2, ly = H * 0.6; g.fillStyle = 'rgba(30,26,46,' + f * al + ')'; g.beginPath(); g.moveTo(lx - 16, ly + 90); g.lineTo(lx - 9, ly); g.lineTo(lx + 9, ly); g.lineTo(lx + 16, ly + 90); g.fill(); g.fillStyle = 'rgba(255,220,140,' + f * al + ')'; g.beginPath(); g.arc(lx, ly - 6, 9, 0, 6.283); g.fill();
        var a = Math.sin(e * 2.2) * 0.9; g.globalCompositeOperation = 'lighter'; var gr = g.createLinearGradient(lx, ly - 6, lx + Math.cos(a) * W, ly - 6 + Math.sin(a) * W * 0.3 - 40); gr.addColorStop(0, 'rgba(255,230,160,' + 0.6 * f * al + ')'); gr.addColorStop(1, 'rgba(255,230,160,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(lx, ly - 6); g.lineTo(lx + Math.cos(a - 0.12) * W, ly - 6 + Math.sin(a - 0.12) * W * 0.3 - 40); g.lineTo(lx + Math.cos(a + 0.12) * W, ly - 6 + Math.sin(a + 0.12) * W * 0.3 - 40); g.closePath(); g.fill(); g.globalCompositeOperation = 'source-over'; }
      if (e > 5.2) { stop(); cv.remove(); }
    });
    return function () { stop(); cv.remove(); };
  }

  root.CoupleCall = { id: 'callitout', title: 'Call It Out', blurb: 'Your screen runs their controls. Shout it.', music: 'play', make: make };
})(window);
