/* Couple Games — The Spinner. Flick the wheel (or tap it); it lands on a topic and a question card slides up. Twelve wedges, ten topics with three rungs
   (Light, Closer, Deep) and two wildcards (Dare, Story Time). The wheel lands on Light or Closer only; Deep is reached by choosing "Go deeper".
   Reading alternates between the two of you. "We talked about it" sends a lantern up and adds a lantern and a star to Our Oasis; "Not tonight"
   costs nothing and counts for nothing. Questions are in spinner-content.js and are not repeated until the whole pool has been seen. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2, HALF = Math.PI / 2;
  var RUNG = { L: 'Light', C: 'Closer', D: 'Deep' }, NEXT = { L: 'C', C: 'D' };
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(h, to, k) { var a = rgb(h), t = to === 'black' ? [14, 17, 32] : [255, 244, 226]; return 'rgb(' + a.map(function (v, i) { return Math.round(v + (t[i] - v) * k); }).join(',') + ')'; }
  function wrap(a) { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; }
  function mod(a, n) { return ((a % n) + n) % n; }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  K.css('spinner',
    '.sp{position:absolute;inset:0;overflow:hidden}.sp canvas{position:absolute;inset:0}' +
    '.sp-shade{position:absolute;inset:0;background:rgba(6,8,20,.62);opacity:0;pointer-events:none;transition:opacity .35s}.sp-shade.on{opacity:1;pointer-events:auto}' +
    '.sp-card{position:absolute;left:.7rem;right:.7rem;bottom:calc(var(--bot) + .7rem);max-height:82%;overflow:auto;display:flex;flex-direction:column;gap:.7rem;padding:1.05rem 1.05rem .9rem;border-radius:22px;background:rgba(18,22,40,.97);border:1px solid var(--hue);box-shadow:0 14px 50px rgba(0,0,0,.65),0 0 44px color-mix(in srgb,var(--hue) 28%,transparent);transform:translateY(120%);transition:transform .5s cubic-bezier(.2,.9,.25,1)}' +
    '.sp-card.on{transform:none}' +
    '.sp-top{display:flex;align-items:center;justify-content:space-between;gap:.6rem}' +
    '.sp-tag{font-size:.78rem;letter-spacing:.1em;text-transform:uppercase;color:var(--hue);font-weight:600}' +
    '.sp-rung{font-size:.8rem;color:var(--ink-muted);white-space:nowrap}.sp-rung i{display:inline-block;width:.55em;height:.55em;border-radius:50%;margin-right:.22em;background:var(--border);vertical-align:baseline}.sp-rung i.f{background:var(--hue)}' +
    '.sp-q{font-family:var(--serif);font-size:1.38rem;line-height:1.38;color:var(--ink);padding:.15rem 0 .1rem}' +
    '.sp-who{font-size:.86rem;color:var(--ink-muted);line-height:1.5}' +
    '.sp-go{min-height:50px;border-radius:14px;border:none;background:linear-gradient(180deg,#f6d38e,#e8b85c);color:#241a06;font-weight:600;font-size:1.05rem}' +
    '.sp-row{display:flex;gap:.45rem}.sp-row button{flex:1;min-height:44px;border-radius:12px;border:1px solid var(--border);background:var(--surface);color:var(--ink);font-size:.92rem}.sp-row button:disabled{opacity:.35}' +
    '.sp-row button:active{background:var(--surface-2)}' +
    '@keyframes spLift{0%{transform:translate(0,0) scale(.6);opacity:0}12%{opacity:1}100%{transform:translate(var(--dx),-92vh) scale(1);opacity:0}}' +
    '@keyframes spBob{0%,100%{rotate:-4deg}50%{rotate:4deg}}' +
    '.sp-lan{position:absolute;bottom:18%;width:34px;height:46px;margin-left:-17px;border-radius:9px 9px 13px 13px;background:radial-gradient(circle at 50% 62%,#fff2c8,#ffc766 55%,#e8893a);box-shadow:0 0 30px 10px rgba(255,190,100,.55);animation:spLift var(--t) ease-out forwards;animation-delay:var(--dl);opacity:0;pointer-events:none}' +
    '.sp-lan:before{content:"";position:absolute;left:5px;right:5px;top:-5px;height:6px;border-radius:3px;background:#5a3a1a}.sp-lan:after{content:"";position:absolute;left:5px;right:5px;bottom:-5px;height:6px;border-radius:3px;background:#5a3a1a}' +
    '.sp-lan i{position:absolute;inset:0;animation:spBob 1.6s ease-in-out infinite}');

  function make(host, api) {
    var nm = api.names, C = root.CoupleContent.SPIN, byId = {}; C.forEach(function (w) { byId[w.id] = w; });
    var W = root.CoupleContent.SPIN_ORDER.map(function (id) { return byId[id]; }), N = W.length, seg = TAU / N;
    var wrap_ = K.el('div', 'sp'); host.appendChild(wrap_);
    var c = K.canvas(wrap_), ctx = c.ctx, shade = K.el('div', 'sp-shade'), card = K.el('div', 'sp-card');
    wrap_.appendChild(shade); wrap_.appendChild(card);
    var cx = 0, cy = 0, R = 0, bgImg = null, wheel = null, WS = 0;
    var th = -HALF - 0.5 * seg - seg * 2, om = 0, state = 'idle', lastIdx = -1, flap = 0, flapDir = 1, landed = -1, landT = 0;
    var drag = null, talkedNow = 0, turn = K.get('spin.turn', 0) | 0, cur = null, hint = K.get('spin.hint', 0) | 0, stopLoop = null, lanterns = [];

    // ---------- layout and the two cached images ----------
    function layout() {
      c.size(); cx = c.W / 2; R = Math.min(c.W * 0.44, c.H * 0.34); cy = Math.max(R + 52, c.H * 0.44); WS = Math.ceil(2 * (R + 8));
      var d = c.d, b = document.createElement('canvas'); b.width = Math.round(c.W * d); b.height = Math.round(c.H * d); var g = b.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      var rg = g.createRadialGradient(cx, cy, R * 0.3, cx, cy, Math.max(c.W, c.H) * 0.8); rg.addColorStop(0, '#1A1E3E'); rg.addColorStop(1, '#080A18'); g.fillStyle = rg; g.fillRect(0, 0, c.W, c.H);
      for (var i = 0; i < 46; i++) { g.fillStyle = 'rgba(237,232,220,' + (0.08 + Math.random() * 0.25) + ')'; g.beginPath(); g.arc(Math.random() * c.W, Math.random() * c.H, 0.5 + Math.random() * 1.1, 0, TAU); g.fill(); }
      bgImg = b;
      var w = document.createElement('canvas'); w.width = Math.round(WS * d); w.height = Math.round(WS * d); var h = w.getContext('2d'); h.setTransform(d, 0, 0, d, 0, 0); h.translate(WS / 2, WS / 2);
      var fs = Math.max(11, Math.min(14.5, R * 0.077));
      W.forEach(function (wd, i) {
        var a0 = i * seg, a1 = a0 + seg, gr = h.createRadialGradient(0, 0, R * 0.18, 0, 0, R);
        gr.addColorStop(0, mix(wd.hue, 'black', 0.62)); gr.addColorStop(0.55, mix(wd.hue, 'black', 0.28)); gr.addColorStop(1, wd.hue);
        h.beginPath(); h.moveTo(0, 0); h.arc(0, 0, R, a0, a1); h.closePath(); h.fillStyle = gr; h.fill();
        h.strokeStyle = 'rgba(8,10,24,.55)'; h.lineWidth = 1.5; h.stroke();
        h.save(); h.rotate(a0 + seg / 2); h.textAlign = 'right'; h.textBaseline = 'middle'; h.font = '600 ' + fs + 'px Georgia,serif'; h.shadowColor = 'rgba(0,0,0,.55)'; h.shadowBlur = 3;
        h.fillStyle = '#FFF8E8'; h.fillText(wd.title, R - 18, 0); h.restore();
      });
      h.beginPath(); h.arc(0, 0, R, 0, TAU); h.lineWidth = 5; h.strokeStyle = '#F2C879'; h.stroke();
      h.beginPath(); h.arc(0, 0, R - 5, 0, TAU); h.lineWidth = 1.2; h.strokeStyle = 'rgba(8,10,24,.5)'; h.stroke();
      for (var p = 0; p < N; p++) { var pa = p * seg; h.beginPath(); h.arc(Math.cos(pa) * (R - 1), Math.sin(pa) * (R - 1), 3.4, 0, TAU); h.fillStyle = '#FFE9B8'; h.shadowColor = 'rgba(0,0,0,.6)'; h.shadowBlur = 3; h.fill(); h.shadowBlur = 0; }
      wheel = w;
    }

    function under() { return Math.floor(mod(-HALF - th, TAU) / seg) % N; }
    function targetFor(i) { return -HALF - (i + 0.5) * seg; }

    // ---------- drawing ----------
    function draw(t) {
      ctx.drawImage(bgImg, 0, 0, c.W, c.H);
      var sg = ctx.createRadialGradient(cx, cy + R * 0.12, R * 0.85, cx, cy + R * 0.12, R * 1.22); sg.addColorStop(0, 'rgba(0,0,0,.5)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = sg; ctx.fillRect(cx - R * 1.3, cy - R * 1.2, R * 2.6, R * 2.6);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(th); ctx.drawImage(wheel, -WS / 2, -WS / 2, WS, WS); ctx.restore();
      if (landed >= 0 && state === 'card') { // the landed wedge glows
        var gl = 0.5 + 0.5 * Math.sin((t - landT) * 3); ctx.save(); ctx.translate(cx, cy); ctx.rotate(th); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R - 2, landed * seg, (landed + 1) * seg); ctx.closePath(); ctx.fillStyle = 'rgba(255,240,200,' + (0.1 + 0.12 * gl) + ')'; ctx.fill(); ctx.restore();
      }
      // the hub: you two, overlapping
      var hr = R * 0.17, pul = 1 + 0.03 * Math.sin(t * 2); ctx.save(); ctx.translate(cx, cy); ctx.scale(pul, pul);
      ctx.beginPath(); ctx.arc(0, 0, hr, 0, TAU); ctx.fillStyle = '#0E1120'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#F2C879'; ctx.stroke();
      ctx.globalAlpha = 0.95; ctx.fillStyle = '#E9788A'; ctx.beginPath(); ctx.arc(-hr * 0.26, 0, hr * 0.42, 0, TAU); ctx.fill(); ctx.fillStyle = '#8FD3FF'; ctx.beginPath(); ctx.arc(hr * 0.26, 0, hr * 0.42, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(255,230,180,.55)'; ctx.beginPath(); ctx.arc(0, 0, hr * 0.2, 0, TAU); ctx.fill(); ctx.restore(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      // the pointer, which flicks as pegs pass
      ctx.save(); ctx.translate(cx, cy - R - 6); ctx.rotate(flap * flapDir * 0.55); ctx.beginPath(); ctx.moveTo(-13, -16); ctx.lineTo(13, -16); ctx.lineTo(0, 22); ctx.closePath();
      ctx.fillStyle = '#F2C879'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 8; ctx.fill(); ctx.shadowBlur = 0; ctx.lineWidth = 2; ctx.strokeStyle = '#0E1120'; ctx.stroke(); ctx.restore();
      // the readout under the wheel
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var y = cy + R + Math.min(48, (c.H - cy - R) * 0.45);
      if (state === 'spin' || state === 'settle' || state === 'drag') { var wd = W[under()]; ctx.font = '22px Georgia,serif'; ctx.fillStyle = wd.hue; ctx.fillText(wd.title, cx, y); }
      else if (state === 'idle') { ctx.font = 'italic 16px Georgia,serif'; ctx.fillStyle = 'rgba(162,169,190,' + (hint < 3 ? 0.95 : 0.5) + ')'; ctx.fillText(hint < 3 ? 'Flick the wheel, or just tap it' : 'Spin again', cx, y); }
    }

    // ---------- motion ----------
    function step(dt, t) {
      if (state === 'spin') {
        th += om * dt; om *= Math.exp(-0.85 * dt); om -= (om > 0 ? 1 : -1) * 0.35 * dt;
        if (Math.abs(om) < 0.55) state = 'settle';
      } else if (state === 'settle') {
        var tg = targetFor(under()), diff = wrap(tg - th); th += diff * Math.min(1, dt * 7);
        if (Math.abs(diff) < 0.004) { th = tg; land(under(), t); }
      }
      var u = under();
      if (u !== lastIdx) { if (lastIdx >= 0 && (state === 'spin' || state === 'settle' || state === 'drag')) { K.tick(Math.min(1, Math.abs(om) / 9 + 0.35)); flap = 1; } lastIdx = u; }
      flap = Math.max(0, flap - dt * 7);
    }
    function frame(dt, t) { step(dt, t); draw(t); }

    // ---------- touch ----------
    function ang(e) { var r = c.cv.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - cy, e.clientX - r.left - cx); }
    c.cv.addEventListener('pointerdown', function (e) {
      if (state !== 'idle' && state !== 'spin') return; e.preventDefault(); try { c.cv.setPointerCapture(e.pointerId); } catch (x) {}
      drag = { id: e.pointerId, a: ang(e), t0: performance.now(), moved: 0, s: [{ t: performance.now(), th: th }] }; state = 'drag'; om = 0;
    });
    c.cv.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return; var a = ang(e), d = wrap(a - drag.a); drag.a = a; th += d; drag.moved += Math.abs(d); flapDir = d >= 0 ? 1 : -1;
      var n = performance.now(); drag.s.push({ t: n, th: th }); while (drag.s.length > 8) drag.s.shift();
    });
    function up(e) {
      if (!drag || e.pointerId !== drag.id) return; var n = performance.now(), s0 = drag.s[0];
      for (var i = 0; i < drag.s.length; i++) if (n - drag.s[i].t < 110) { s0 = drag.s[i]; break; }
      var v = (th - s0.th) / Math.max(0.016, (n - s0.t) / 1000), tap = drag.moved < 0.12 && n - drag.t0 < 380; drag = null;
      if (tap) v = (Math.random() < 0.5 ? 1 : -1) * K.rand(9, 14); else if (Math.abs(v) < 5) { if (Math.abs(v) < 1) { state = 'idle'; return; } v = (v > 0 ? 1 : -1) * 5.5; }
      om = Math.max(-22, Math.min(22, v)); flapDir = om > 0 ? 1 : -1; state = 'spin'; K.bump('spins'); hint++; K.set('spin.hint', hint);
    }
    c.cv.addEventListener('pointerup', up); c.cv.addEventListener('pointercancel', up);

    // ---------- questions ----------
    function pick(w, rung) {
      var pool = w.pool || w.rungs[rung], seen = K.get('spin.seen', []), set = {}; seen.forEach(function (h) { set[h] = 1; });
      var fresh = pool.filter(function (q) { return !set[K.hash(q)]; });
      if (!fresh.length) { var drop = {}; pool.forEach(function (q) { drop[K.hash(q)] = 1; }); seen = seen.filter(function (h) { return !drop[h]; }); fresh = pool.slice(); }
      var q = fresh[K.ri(0, fresh.length - 1)]; seen.push(K.hash(q)); K.set('spin.seen', seen.slice(-500)); return q;
    }
    function who(w) {
      var r = turn % 2 === 0 ? nm.a : nm.b, o = turn % 2 === 0 ? nm.b : nm.a, rd = '<span class="dot ' + r.cls + '"></span>' + esc(r.name), od = '<span class="dot ' + o.cls + '"></span>' + esc(o.name);
      if (w.how === 'together') return rd + ' counts you in. Do it together.';
      if (w.how === 'story') return rd + ' reads it out. ' + od + ' tells it first, then ' + rd + '.';
      return rd + ' reads it out. ' + od + ' answers first, then ' + rd + '.';
    }
    function showCard(w, rung, same) {
      if (!same) { turn++; K.set('spin.turn', turn); }
      cur = { w: w, rung: rung, q: pick(w, rung) }; if (api.faceSeat) api.faceSeat(turn % 2 === 0 ? 'a' : 'b'); render(); card.style.setProperty('--hue', w.hue);
      shade.classList.add('on'); requestAnimationFrame(function () { requestAnimationFrame(function () { card.classList.add('on'); }); });
    }
    function render() {
      var w = cur.w, lv = { L: 1, C: 2, D: 3 }[cur.rung] || 0;
      var ru = w.pool ? '' : '<span class="sp-rung">' + [1, 2, 3].map(function (n) { return '<i class="' + (n <= lv ? 'f' : '') + '"></i>'; }).join('') + RUNG[cur.rung] + '</span>';
      card.innerHTML = '<div class="sp-top"><span class="sp-tag">' + esc(w.title) + '</span>' + ru + '</div><div class="sp-q">' + esc(cur.q) + '</div><div class="sp-who">' + who(w) + '</div>';
      var go = K.btn('sp-go', w.how === 'together' ? 'We did it' : w.how === 'story' ? 'We told our stories' : 'We talked about it', talked), row = K.el('div', 'sp-row');
      var another = K.btn('', 'Another', function () { showCard(w, cur.rung, true); });
      var deeper = K.btn('', cur.rung === 'D' ? 'That’s the deepest' : 'Go deeper', function () { showCard(w, NEXT[cur.rung], true); });
      deeper.disabled = !!w.pool || cur.rung === 'D';
      if (w.pool) deeper.style.display = 'none';
      row.appendChild(another); row.appendChild(deeper); row.appendChild(K.btn('', 'Not tonight', close));
      card.appendChild(go); card.appendChild(row);
      api.flagItem({ g: 'The Spinner', t: cur.q, n: w.title + (w.pool ? ' (wildcard)' : ' · ' + RUNG[cur.rung]) });
    }
    function land(i, t) {
      state = 'card'; landed = i; landT = t || 0; var w = W[i], rung = w.pool ? null : (Math.random() < 0.5 ? 'L' : 'C');
      K.chime([659.25, 987.77], 0.11, 'sine'); showCard(w, rung);
    }
    function close() { api.flagItem(null); if (api.faceSeat) api.faceSeat((turn + 1) % 2 === 0 ? 'a' : 'b'); card.classList.remove('on'); shade.classList.remove('on'); landed = -1; state = 'idle'; cur = null; }
    function talked() {
      var s = K.bump('talked'); talkedNow++; api.status('Talked through tonight: ' + talkedNow); K.chime([523.25, 659.25, 783.99, 1046.5], 0.12, 'sine');
      var n = 3, i; for (i = 0; i < n; i++) {
        var l = K.el('div', 'sp-lan', '<i></i>'); l.style.left = (28 + i * 22 + K.rand(-5, 5)) + '%'; l.style.setProperty('--dx', K.rand(-40, 40) + 'px'); l.style.setProperty('--t', (3.2 + i * 0.5) + 's'); l.style.setProperty('--dl', (i * 0.28) + 's');
        wrap_.appendChild(l); (function (el) { setTimeout(function () { el.remove(); }, 5200); })(l);
      }
      close();
    }

    layout(); stopLoop = K.loop(frame); api.status('Flick to spin');
    return { stop: function () { if (stopLoop) stopLoop(); }, resize: layout, peek: function () { return { th: th, state: state, under: under, land: land, step: step, cur: function () { return cur; }, spin: function (v) { om = v; state = 'spin'; } }; } };
  }

  root.CoupleSpinner = { id: 'spinner', title: 'The Spinner', blurb: 'Flick the wheel. Land on a question.', music: null, make: make };
})(window);
