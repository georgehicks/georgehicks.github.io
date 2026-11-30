/* Couple Games — Same Page. Five statements. Each of you drags a thumb along your own slider (Not at all to Completely) at the same time, locks it, and the two marks are
   shown together with a thread between them. The gap is the conversation, never a score against anyone. At the end: how often you were on the same page, and the widest gap
   as something to talk about. Layouts as Mind Meld: "across" (top half faces the person opposite) or "beside". */
(function (root) {
  'use strict';
  var K = root.CoupleKit, ROUNDS = 5;
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  K.css('samepage',
    '.sg{position:absolute;inset:0;display:flex}.sg.across{flex-direction:column}.sg.beside{flex-direction:row}' +
    '.sg-h{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:.7rem;padding:.8rem 1rem;position:relative;overflow:hidden}' +
    '.sg-h.a{background:linear-gradient(180deg,rgba(233,120,138,.1),rgba(233,120,138,.03))}.sg-h.b{background:linear-gradient(180deg,rgba(143,211,255,.1),rgba(143,211,255,.03))}' +
    '.sg.across .sg-h.a{transform:rotate(180deg)}' +
    '.sg-hd{font-size:.78rem;letter-spacing:.06em;text-transform:uppercase;font-weight:600}.sg-h.a .sg-hd{color:var(--rose)}.sg-h.b .sg-hd{color:var(--sky)}' +
    '.sg-q{font-family:var(--serif);font-size:1.3rem;line-height:1.3}.sg.beside .sg-q{font-size:1.1rem}' +
    '.sg-s{position:relative;height:78px;margin:.2rem .3rem;touch-action:none}' +
    '.sg-tr{position:absolute;left:0;right:0;top:44px;height:8px;border-radius:4px;background:#2B3252}' +
    '.sg-fl{position:absolute;left:0;top:44px;height:8px;border-radius:4px;width:50%}.sg-h.a .sg-fl{background:var(--rose)}.sg-h.b .sg-fl{background:var(--sky)}' +
    '.sg-th{position:absolute;top:34px;width:28px;height:28px;margin-left:-14px;border-radius:50%;background:var(--ink);box-shadow:0 2px 10px rgba(0,0,0,.6)}' +
    '.sg-h.a .sg-th{border:4px solid var(--rose)}.sg-h.b .sg-th{border:4px solid var(--sky)}' +
    '.sg-n{position:absolute;top:0;width:44px;margin-left:-22px;text-align:center;font-family:var(--serif);font-size:1.7rem}' +
    '.sg-e{display:flex;justify-content:space-between;font-size:.74rem;color:var(--ink-faint);margin:-.3rem .3rem 0}' +
    '.sg-lk{min-height:46px;border-radius:13px;border:none;background:linear-gradient(180deg,#f6d38e,#e8b85c);color:#241a06;font-weight:600;font-size:1rem}' +
    '.sg-wait{text-align:center;color:var(--ink-muted);font-family:var(--serif);font-style:italic;padding:.6rem 0}' +
    '.sg-rv{display:flex;flex-direction:column;gap:.5rem;text-align:center}' +
    '.sg-v{font-family:var(--serif);font-size:1.45rem;color:var(--gold)}' +
    '.sg-sc{position:relative;height:70px;margin:.2rem .5rem}' +
    '.sg-ln{position:absolute;left:0;right:0;top:34px;height:2px;background:#3a4166}' +
    '.sg-tk{position:absolute;left:0;right:0;top:27px;height:16px;background:repeating-linear-gradient(90deg,#3a4166 0 2px,transparent 2px calc(10% - .2px))}' +
    '.sg-bar{position:absolute;top:31px;height:8px;border-radius:4px;background:linear-gradient(90deg,var(--rose),var(--gold),var(--sky));box-shadow:0 0 14px rgba(242,200,121,.5);animation:sgGrow .8s ease-out both;transform-origin:left}' +
    '@keyframes sgGrow{from{opacity:0;transform:scaleX(.2)}to{opacity:1;transform:none}}' +
    '.sg-mk{position:absolute;top:22px;width:24px;height:24px;margin-left:-12px;border-radius:50%;animation:sgPop .5s cubic-bezier(.2,1.6,.4,1) both}.sg-mk.a{background:var(--rose);box-shadow:0 0 14px var(--rose)}.sg-mk.b{background:var(--sky);box-shadow:0 0 14px var(--sky)}' +
    '@keyframes sgPop{from{transform:scale(0)}to{transform:none}}' +
    '.sg-mt{position:absolute;top:0;width:40px;margin-left:-20px;text-align:center;font-size:.95rem}.sg-mt.a{color:var(--rose)}.sg-mt.b{color:var(--sky)}' +
    '.sg-w{font-family:var(--serif);font-style:italic;color:var(--ink-muted);line-height:1.4}' +
    '.sg-nx{min-height:46px;border-radius:13px;border:1px solid var(--border);background:var(--surface);color:var(--ink);font-size:1rem}' +
    '.sg-mid{flex:none;display:flex;align-items:center;justify-content:center;gap:.32rem;background:#0A0C18;border:solid rgba(242,200,121,.25);border-width:1px 0}.sg.across .sg-mid{height:22px}.sg.beside .sg-mid{width:20px;flex-direction:column;border-width:0 1px}' +
    '.sg-mid i{width:7px;height:7px;border-radius:50%;background:#2B3252}.sg-mid i.done{background:var(--gold)}.sg-mid i.now{outline:1.5px solid var(--ink);outline-offset:1.5px}' +
    '.sg-fx{position:absolute;inset:0;z-index:20;pointer-events:none}');

  K.css('samepage-art',
    '.sg{background:#0b0d1c}.sg-h:before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 100%,rgba(255,255,255,.055),transparent 62%);pointer-events:none}' +
    '.sg-h>*:not(.sg-fx){position:relative}' +
    '.sg-q{padding:.7rem .9rem;border-radius:16px;background:linear-gradient(160deg,rgba(255,255,255,.075),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.08);box-shadow:0 6px 18px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.08)}' +
    '.sg-tr{top:42px;height:12px;border-radius:6px;background:linear-gradient(180deg,#171b38,#2e3560);box-shadow:inset 0 2px 4px rgba(0,0,0,.55)}' +
    '.sg-fl{top:42px;height:12px;border-radius:6px}.sg-h.a .sg-fl{background:linear-gradient(90deg,#b35365,var(--rose));box-shadow:0 0 12px rgba(233,120,138,.55)}.sg-h.b .sg-fl{background:linear-gradient(90deg,#4f88ad,var(--sky));box-shadow:0 0 12px rgba(143,211,255,.55)}' +
    '.sg-th{top:30px;width:36px;height:36px;margin-left:-18px;background:radial-gradient(circle at 35% 30%,#fff,#d9d4c4 72%);box-shadow:0 3px 12px rgba(0,0,0,.6),0 0 0 7px rgba(255,255,255,.06)}.sg-h.a .sg-th,.sg-h.b .sg-th{border-width:5px}' +
    '.sg-s:after{content:"";position:absolute;left:0;right:0;top:62px;height:8px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.28) 0 1.5px,transparent 1.5px calc(10% - .15px));opacity:.6;pointer-events:none}');

  function make(host, api) {
    var nm = api.names, S = root.CoupleContent.PAGE, layout = null, st = null, ui = null, stopFx = null;

    function begin() {
      var last = K.get('sg.layout', null);
      K.picker(host, { title: 'Same Page', sub: 'Slide at the same moment. The gap is the conversation.', opts: [
        { id: 'across', title: 'Across' + (last === 'across' ? '  ·  last time' : ''), sub: 'Phone flat between you. The top half is turned to face the other person.' },
        { id: 'beside', title: 'Side by side' + (last === 'beside' ? '  ·  last time' : ''), sub: 'Phone upright. One half each, left and right.' }] }, function (id) { layout = id; K.set('sg.layout', id); start(); });
    }
    function deck() {
      var seen = K.get('sg.seen', []), set = {}; seen.forEach(function (h) { set[h] = 1; });
      var fresh = S.filter(function (q) { return !set[K.hash(q)]; }); if (fresh.length < ROUNDS) { seen = []; fresh = S.slice(); }
      var d = K.shuffle(fresh).slice(0, ROUNDS); d.forEach(function (q) { seen.push(K.hash(q)); }); K.set('sg.seen', seen.slice(-200)); return d;
    }
    function start() {
      if (stopFx) { stopFx(); stopFx = null; }
      st = { deck: deck(), i: 0, v: { a: 5, b: 5 }, moved: { a: false, b: false }, lock: { a: false, b: false }, gaps: [], phase: 'pick' }; host.innerHTML = '';
      var box = K.el('div', 'sg ' + layout), mid = K.el('div', 'sg-mid'); ui = { box: box, mid: mid, h: {} };
      ['a', 'b'].forEach(function (s) { ui.h[s] = K.el('div', 'sg-h ' + s); }); box.appendChild(ui.h.a); box.appendChild(mid); box.appendChild(ui.h.b); host.appendChild(box); round();
    }
    function dots() { var h = ''; for (var i = 0; i < ROUNDS; i++) h += '<i class="' + (i < st.gaps.length ? 'done' : '') + (i === st.i && st.phase !== 'done' ? ' now' : '') + '"></i>'; ui.mid.innerHTML = h; }

    function round() {
      st.v = { a: 5, b: 5 }; st.moved = { a: false, b: false }; st.lock = { a: false, b: false }; st.phase = 'pick'; api.status('Statement ' + (st.i + 1) + ' of ' + ROUNDS); dots(); api.flagItem({ g: 'Same Page', t: st.deck[st.i] });
      ['a', 'b'].forEach(function (s) {
        var h = ui.h[s]; h.innerHTML = ''; h.appendChild(K.el('div', 'sg-hd', esc(nm[s].name) + ' · slide to how true this is for you')); h.appendChild(K.el('div', 'sg-q', esc(st.deck[st.i])));
        var sl = K.el('div', 'sg-s', '<div class="sg-tr"></div><div class="sg-fl"></div><div class="sg-n">5</div><div class="sg-th"></div>'), en = K.el('div', 'sg-e', '<span>Not at all</span><span>Completely</span>'), lk = K.btn('sg-lk', 'Lock it in', function () { lock(s); });
        lk.disabled = true; lk.style.opacity = '.4';
        function set(e) { var r = sl.getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); if (layout === 'across' && s === 'a') f = 1 - f; var v = Math.round(f * 10); st.v[s] = v; st.moved[s] = true; paint(s); lk.disabled = false; lk.style.opacity = ''; }
        sl.addEventListener('pointerdown', function (e) { if (st.lock[s]) return; e.preventDefault(); try { sl.setPointerCapture(e.pointerId); } catch (x) {} sl._d = 1; set(e); });
        sl.addEventListener('pointermove', function (e) { if (sl._d && !st.lock[s]) set(e); });
        sl.addEventListener('pointerup', function () { sl._d = 0; }); sl.addEventListener('pointercancel', function () { sl._d = 0; });
        h.appendChild(sl); h.appendChild(en); h.appendChild(lk); h._sl = sl; h._lk = lk; h._en = en; paint(s);
      });
    }
    function paint(s) { var sl = ui.h[s]._sl, p = st.v[s] * 10; sl.querySelector('.sg-fl').style.width = p + '%'; sl.querySelector('.sg-th').style.left = p + '%'; var n = sl.querySelector('.sg-n'); n.style.left = p + '%'; n.textContent = st.moved[s] ? st.v[s] : '·'; }
    function lock(s) {
      if (st.lock[s] || !st.moved[s]) return; st.lock[s] = true; var h = ui.h[s], o = s === 'a' ? 'b' : 'a'; K.chime([440, 554.37], 0.08, 'triangle');
      h._sl.style.display = 'none'; h._en.style.display = 'none'; h._lk.style.display = 'none'; h.appendChild(K.el('div', 'sg-wait', st.lock[o] ? 'Both locked…' : 'Locked in. Waiting for ' + esc(nm[o].name) + '…'));
      var w = ui.h[o].querySelector('.sg-wait'); if (w) w.textContent = 'Both locked…'; if (st.lock.a && st.lock.b) setTimeout(reveal, 750);
    }
    function msg(g) { return g === 0 ? 'Exactly the same page.' : g <= 1 ? 'Practically the same page.' : g <= 3 ? 'Close. A little room between you.' : g <= 5 ? 'Different spots. Ask each other why.' : 'A wide gap. That’s a good one to talk about, gently. Ask first, then listen.'; }
    function reveal() {
      var a = st.v.a, b = st.v.b, g = Math.abs(a - b), last = st.i === ROUNDS - 1; st.phase = 'rev'; st.gaps[st.i] = g; dots();
      ['a', 'b'].forEach(function (s) {
        var h = ui.h[s]; h.innerHTML = ''; var lo = Math.min(a, b), hi = Math.max(a, b);
        var rv = K.el('div', 'sg-rv');
        rv.innerHTML = '<div class="sg-q" style="font-size:1rem;color:var(--ink-muted)">' + esc(st.deck[st.i]) + '</div><div class="sg-sc"><div class="sg-ln"></div><div class="sg-tk"></div>' +
          '<div class="sg-bar" style="left:' + lo * 10 + '%;width:' + (g * 10) + '%;' + (g === 0 ? 'display:none' : '') + '"></div>' +
          '<div class="sg-mk a" style="left:' + a * 10 + '%"></div><div class="sg-mk b" style="left:' + b * 10 + '%;animation-delay:.12s"></div>' +
          '<div class="sg-mt a" style="left:' + a * 10 + '%;' + (a >= b && g ? 'top:0' : g ? 'top:46px' : 'top:0') + '">' + a + '</div><div class="sg-mt b" style="left:' + b * 10 + '%;' + (g === 0 ? 'top:46px' : b > a ? 'top:0' : 'top:46px') + '">' + b + '</div></div>' +
          '<div class="sg-v">' + (g === 0 ? 'Same page' : 'Gap of ' + g) + '</div><div class="sg-w">' + msg(g) + '</div>';
        h.appendChild(rv); h.appendChild(K.btn('sg-nx', last ? 'See how you did' : 'Next', next));
      });
      if (g <= 1) K.chime([523.25, 659.25, 783.99], 0.1, 'sine'); else if (g <= 3) K.chime([440, 523.25], 0.12, 'sine'); else K.blip(330, 0.2, 'triangle', 1.1);
    }
    function next() { if (st.phase !== 'rev') return; st.i++; if (st.i >= ROUNDS) finish(); else round(); }
    function finish() {
      st.phase = 'done'; api.flagItem(null); dots(); K.bump('played'); var same = st.gaps.filter(function (g) { return g <= 1; }).length, avg = st.gaps.reduce(function (x, y) { return x + y; }, 0) / ROUNDS, mx = 0, mi = 0;
      st.gaps.forEach(function (g, i) { if (g > mx) { mx = g; mi = i; } }); api.status(same + ' of ' + ROUNDS + ' on the same page');
      stopFx = braid(host, Math.max(0, 1 - avg / 5)); K.chime([392, 523.25, 659.25, 783.99, 1046.5], 0.16, 'sine');
      var talk = mx >= 3 ? 'The widest gap was: “' + st.deck[mi] + '” Worth a talk.' : 'No big gaps tonight. You’re remarkably close.';
      K.card(host, { title: same + ' of ' + ROUNDS, sub: 'on the same page. ' + talk, color: '#F2C879', delay: 2.4, stars: same / ROUNDS >= 0.7 ? 3 : same / ROUNDS >= 0.4 ? 2 : 1,
        buttons: [mx >= 3 ? { label: 'We talked about it', pri: 1, fn: function () { K.bump('talked'); K.toast('A lantern for the oasis'); start(); } } : { label: 'Play again', pri: 1, fn: start }, { label: 'Play again', fn: start, quiet: 1 }, { label: 'Home', quiet: 1, fn: api.close }].filter(function (b, i, a) { return !(i === 1 && mx < 3); }) });
    }
    begin();
    return { stop: function () { if (stopFx) stopFx(); }, peek: function () { return { st: function () { return st; }, ui: function () { return ui; } }; } };
  }

  // Own celebration: a rose thread and a sky thread wind towards each other; the closer you were, the more they braid into one gold rope.
  function braid(host, k) {
    var cv = document.createElement('canvas'); cv.className = 'sg-fx'; host.appendChild(cv); var r = host.getBoundingClientRect(), d = Math.min(2, root.devicePixelRatio || 1), W = r.width, H = r.height;
    cv.width = W * d; cv.height = H * d; cv.style.width = W + 'px'; cv.style.height = H + 'px'; var g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); var t0 = 0;
    var stop = K.loop(function (dt, t) {
      if (!t0) t0 = t; var e = t - t0, grow = Math.min(1, e / 1.8); g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      var amp = (1 - k * grow) * (H * 0.18) + 8, al = e > 3.4 ? Math.max(0, 1 - (e - 3.4) / 1.1) : 1;
      for (var pass = 0; pass < 3; pass++) {
        ['rgba(233,120,138,', 'rgba(143,211,255,'].forEach(function (col, si) {
          g.strokeStyle = col + (pass === 0 ? 0.18 : 0.8) * al + ')'; g.lineWidth = pass === 0 ? 14 : pass === 1 ? 3.2 : 1.4; g.beginPath();
          for (var x = 0; x <= W; x += 5) { var u = x / W, y = H / 2 + Math.sin(u * 9 + t * 2.4 + si * Math.PI) * amp * Math.sin(u * Math.PI) * (0.4 + 0.6 * grow); if (x === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke();
        });
      }
      if (k > 0.4) { var gl = g.createRadialGradient(W / 2, H / 2, 4, W / 2, H / 2, 40 + k * 140 * grow); gl.addColorStop(0, 'rgba(255,230,150,' + 0.7 * al * grow + ')'); gl.addColorStop(1, 'rgba(255,230,150,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H); }
      g.globalCompositeOperation = 'source-over'; if (e > 4.6) { stop(); cv.remove(); }
    });
    return function () { stop(); cv.remove(); };
  }

  root.CouplePage = { id: 'samepage', title: 'Same Page', blurb: 'Slide at the same moment. Talk about the gap.', music: null, make: make };
})(window);
