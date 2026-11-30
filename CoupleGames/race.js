/* Couple Games — Car Race (Duel room). Two lanes side by side, the very same course in both (so it is fair), and a finish line a long way down the road. Your car goes by itself; you only steer: slide your thumb
   left and right in your own lane. Cones and rocks slow you down, chevrons give you a burst of speed, and an oil can that you drive through drops a slick into the other lane a little way ahead of them.
   Whoever trails gets a small tow, so a mistake is never the end. A thumb each: Rose is the left lane, Sky the right. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2, LEN = 11000;
  function rnd(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  function course(seed) { // the same list of things for both lanes: { y: distance, x: 0..1, k: cone|rock|boost|oil }
    var r = rnd(seed), items = [], y = 700; while (y < LEN - 500) { var t = r(), x = 0.14 + r() * 0.72;
      if (t < 0.34) items.push({ y: y, x: x, k: 'cone' }); else if (t < 0.5) { items.push({ y: y, x: x, k: 'rock' }); } else if (t < 0.64) items.push({ y: y, x: x, k: 'boost' }); else if (t < 0.74) items.push({ y: y, x: x, k: 'oil' });
      else if (t < 0.9) { var gap = 0.2 + r() * 0.6; for (var i = 0; i < 5; i++) { var cx = 0.1 + i * 0.2; if (Math.abs(cx - gap) > 0.2) items.push({ y: y, x: cx, k: 'cone' }); } } else { items.push({ y: y, x: 0.3, k: 'rock' }); items.push({ y: y + 80, x: 0.7, k: 'rock' }); }
      y += 230 + r() * 260; }
    return items;
  }

  function make(host, api) {
    var nm = api.names, c = null, ctx = null, W = 0, H = 0, u = 1, S = null, stop = null, acc = 0, lw = 0, lx = {}, carY = 0;

    function lay() { c.size(); W = c.W; H = c.H; u = W / 393; lw = (W - 30 * u) / 2; lx.a = 10 * u; lx.b = 20 * u + lw; carY = H * 0.74; }
    function fresh() {
      var items = course(K.ri(1, 1e6)), lane = function () { return { x: 0.5, tx: 0.5, d: 0, v: 0, slow: 0, boost: 0, spin: 0, slick: 0, hit: 0, finished: 0, tow: 0, items: items.map(function (i) { return { y: i.y, x: i.x, k: i.k, done: 0 }; }), extra: [], tilt: 0, ps: [] }; };
      return { a: lane(), b: lane(), t: 0, phase: 'count', cd: 3.4, over: false, win: null, shake: 0, items: items };
    }
    function carW() { return lw * 0.16; }
    function stepLane(s, dt, other) {
      var L = S[s], base = 215 + (L.d / LEN) * 120, behind = Math.max(0, S[other].d - L.d), tow = Math.min(0.07, behind / 4500); // a small tow for the one trailing
      var target = base * (1 + tow) * (L.boost > 0 ? 1.7 : 1) * (L.slow > 0 ? 0.48 : 1); L.v += (target - L.v) * Math.min(1, dt * 3.5); L.d += L.v * u * dt; L.boost = Math.max(0, L.boost - dt); L.slow = Math.max(0, L.slow - dt); L.hit = Math.max(0, L.hit - dt); L.slick = Math.max(0, L.slick - dt);
      var follow = L.slick > 0 ? 1.6 : 11; L.x += (L.tx - L.x) * Math.min(1, dt * follow); if (L.slick > 0) L.x += Math.sin(S.t * 14) * 0.004; L.x = Math.max(0.09, Math.min(0.91, L.x)); L.tilt += ((L.tx - L.x) * 2.2 - L.tilt) * Math.min(1, dt * 10);
      var cw = 0.09, ch = 26;
      L.items.concat(L.extra).forEach(function (it) { if (it.done) return; var dy = it.y - L.d; if (Math.abs(dy) < ch + 16) { var dx = Math.abs(it.x - L.x), rad = it.k === 'rock' ? 0.12 : it.k === 'cone' ? 0.085 : it.k === 'oil' ? 0.1 : 0.12;
        if (dx < rad + cw * 0.5 * 0.7 && Math.abs(dy) < (it.k === 'rock' ? 30 : 24)) { it.done = 1; if (it.k === 'cone') { L.slow = 1.3; L.hit = 0.5; L.v *= 0.55; puff(L, it.x, 10); K.thump(0.5, 160); } else if (it.k === 'rock') { L.slow = 2.3; L.hit = 0.7; L.v *= 0.3; puff(L, it.x, 18); K.thump(0.9, 100); S.shake = 0.6; }
          else if (it.k === 'boost') { L.boost = 1.6; K.chime([784, 1175], 0.05, 'square'); } else if (it.k === 'oil') { // a can: drop a slick ahead of the other
            var o = S[other]; o.extra.push({ y: o.d + 560 + Math.random() * 120, x: Math.max(0.15, Math.min(0.85, o.x + (Math.random() - 0.5) * 0.3)), k: 'slick', done: 0 }); K.blip(440, 0.12, 'triangle', 1); L.msg = 'Slick sent!'; L.msgT = 1.2; }
          else if (it.k === 'slick') { L.slick = 1.4; L.slow = 0.6; K.noise(0.2, 300, 900, 0.5); } } } });
      L.ps = L.ps.filter(function (p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.l > 0; }); if (L.msgT > 0) L.msgT -= dt;
      if (L.d >= LEN && !L.finished) { L.finished = S.t; if (!S.win) { S.win = s; finish(s); } }
    }
    function puff(L, x, n) { for (var i = 0; i < n; i++) L.ps.push({ x: x * lw, y: carY - 10, vx: (Math.random() - 0.5) * 160, vy: -60 - Math.random() * 120, l: 0.6, m: 0.6, r: 2 + Math.random() * 3 }); }
    function finish(w) {
      S.over = false; K.bump('played'); K.chime([392, 523.25, 659.25, 783.99, 1046.5], 0.13, 'sine'); var l = w === 'a' ? 'b' : 'a'; api.status(nm[w].name + ' wins');
      setTimeout(function () { S.over = true; var gap = Math.max(0, S[w].d - S[l].d), gapTxt = Math.round(gap / 100) / 10;
        K.card(host, { title: nm[w].name + ' wins!', sub: nm[l].name + ' was ' + (S[l].d >= LEN ? 'right behind' : gapTxt + ' km back') + '. A fine bit of driving.', color: w === 'a' ? '#E9788A' : '#8FD3FF', delay: 0.3, buttons: [{ label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, go); } }, { label: 'Rematch', fn: go }, { label: 'Home', quiet: 1, fn: api.close }] }); }, 2200);
    }
    function step(dt) {
      if (S.phase === 'count') { var was = Math.ceil(S.cd); S.cd -= dt; if (Math.ceil(S.cd) !== was && S.cd > 0) K.blip(440, 0.12, 'triangle', 1); if (S.cd <= 0) { S.phase = 'race'; K.blip(880, 0.3, 'square', 1.2); } return; }
      if (S.over) return; S.t += dt; S.shake = Math.max(0, S.shake - dt * 3); if (!S.win || S.t < (S.a.finished || S.b.finished) + 2.3) { stepLane('a', dt, 'b'); stepLane('b', dt, 'a'); }
      if (!S.a.finished || !S.b.finished) { var d = Math.round(Math.max(S.a.d, S.b.d)); } api.status(Math.round(Math.min(100, Math.max(S.a.d, S.b.d) / LEN * 100)) + '%');
    }

    function laneDraw(s, t) {
      var L = S[s], x0 = lx[s], col = s === 'a' ? [233, 120, 138] : [143, 211, 255]; ctx.save(); ctx.beginPath(); ctx.rect(x0, 54, lw, H - 54); ctx.clip();
      // road and verge, scrolling with the distance
      ctx.fillStyle = '#1f6b3a'; ctx.fillRect(x0, 54, lw, H); var rw = lw * 0.88, rx = x0 + (lw - rw) / 2; ctx.fillStyle = '#3a3a46'; ctx.fillRect(rx, 54, rw, H); ctx.fillStyle = '#e8e8f0'; ctx.fillRect(rx, 54, 3, H); ctx.fillRect(rx + rw - 3, 54, 3, H);
      var off = (L.d * u) % 80; ctx.fillStyle = 'rgba(255,255,255,.55)'; for (var y = -80 + off; y < H; y += 80) { ctx.fillRect(x0 + lw / 2 - 2, y, 4, 36); }
      for (var q = -1; q < H / 120 + 1; q++) { var ty = ((q * 120 + (L.d * u) % 120) % (H + 120)); ctx.fillStyle = '#14502a'; ctx.beginPath(); ctx.arc(x0 + 7 * u, ty + 54, 7 * u, 0, TAU); ctx.arc(x0 + lw - 7 * u, ty + 90, 8 * u, 0, TAU); ctx.fill(); }
      var scale = u * 1;
      // things on the road
      L.items.concat(L.extra).forEach(function (it) { if (it.done && it.k !== 'oil') return; var dy = (it.y - L.d) * u, y = carY - dy; if (y < 40 || y > H + 40) return; var px = rx + it.x * rw / 1, a = it.k === 'slick' ? 0.9 : 1; ctx.globalAlpha = it.done ? 0.35 : a;
        if (it.k === 'cone') { ctx.fillStyle = '#ff8a3a'; ctx.beginPath(); ctx.moveTo(px, y - 15 * scale); ctx.lineTo(px + 11 * scale, y + 11 * scale); ctx.lineTo(px - 11 * scale, y + 11 * scale); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(px - 6 * scale, y - 2 * scale, 12 * scale, 4 * scale); }
        else if (it.k === 'rock') { ctx.fillStyle = '#7a7480'; ctx.beginPath(); ctx.moveTo(px - 22 * scale, y + 12 * scale); ctx.lineTo(px - 16 * scale, y - 12 * scale); ctx.lineTo(px + 2 * scale, y - 18 * scale); ctx.lineTo(px + 20 * scale, y - 8 * scale); ctx.lineTo(px + 24 * scale, y + 12 * scale); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(px - 8 * scale, y - 12 * scale, 14 * scale, 4 * scale); }
        else if (it.k === 'boost') { ctx.fillStyle = 'rgba(80,200,255,.35)'; ctx.fillRect(px - 20 * scale, y - 24 * scale, 40 * scale, 48 * scale); ctx.strokeStyle = '#7fe0ff'; ctx.lineWidth = 4 * scale; for (var k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(px - 12 * scale, y + (8 - k * 14) * scale); ctx.lineTo(px, y + (-4 - k * 14) * scale); ctx.lineTo(px + 12 * scale, y + (8 - k * 14) * scale); ctx.stroke(); } }
        else if (it.k === 'oil') { ctx.fillStyle = '#2a2a2e'; ctx.fillRect(px - 11 * scale, y - 15 * scale, 22 * scale, 28 * scale); ctx.fillStyle = '#F2C879'; ctx.fillRect(px - 11 * scale, y - 6 * scale, 22 * scale, 7 * scale); ctx.fillStyle = '#E9788A'; ctx.beginPath(); ctx.arc(px, y - 14 * scale, 5 * scale, 0, TAU); ctx.fill(); }
        else { ctx.fillStyle = 'rgba(10,10,14,.85)'; ctx.beginPath(); ctx.ellipse(px, y, 34 * scale, 20 * scale, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(120,100,200,.4)'; ctx.beginPath(); ctx.ellipse(px - 6 * scale, y - 3 * scale, 14 * scale, 7 * scale, 0, 0, TAU); ctx.fill(); }
        ctx.globalAlpha = 1; });
      // the finish: a chequered line
      var fy = carY - (LEN - L.d) * u; if (fy > 40 && fy < H + 40) { for (var i = 0; i < 14; i++) for (var j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? '#fff' : '#111'; ctx.fillRect(rx + i * rw / 14, fy - 10 + j * 10, rw / 14, 10); } }
      // the car
      var cx = rx + L.x * rw, cw2 = lw * 0.16; ctx.save(); ctx.translate(cx, carY); ctx.rotate(L.tilt * 0.45 + (L.slick > 0 ? Math.sin(S.t * 14) * 0.18 : 0)); if (L.boost > 0) { ctx.globalCompositeOperation = 'lighter'; var fg = ctx.createLinearGradient(0, 20, 0, 90); fg.addColorStop(0, 'rgba(120,220,255,.9)'); fg.addColorStop(1, 'rgba(120,220,255,0)'); ctx.fillStyle = fg; ctx.fillRect(-cw2 * 0.3, 20, cw2 * 0.6, 70); ctx.globalCompositeOperation = 'source-over'; }
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-cw2 / 2 + 3, -22 * scale + 5, cw2, 50 * scale); ctx.fillStyle = L.hit > 0 && Math.floor(S.t * 20) % 2 ? '#fff' : 'rgb(' + col + ')'; rr(-cw2 / 2, -24 * scale, cw2, 50 * scale, 8); ctx.fill(); ctx.fillStyle = 'rgba(10,12,24,.8)'; rr(-cw2 / 2 + 3, -12 * scale, cw2 - 6, 14 * scale, 4); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-cw2 / 2 + 3, -22 * scale, cw2 - 6, 3); ctx.fillStyle = '#0a0a12'; ctx.fillRect(-cw2 / 2 - 3, -16 * scale, 4, 12 * scale); ctx.fillRect(cw2 / 2 - 1, -16 * scale, 4, 12 * scale); ctx.fillRect(-cw2 / 2 - 3, 8 * scale, 4, 12 * scale); ctx.fillRect(cw2 / 2 - 1, 8 * scale, 4, 12 * scale); ctx.restore();
      L.ps.forEach(function (p) { ctx.fillStyle = 'rgba(220,210,200,' + Math.max(0, p.l / p.m) + ')'; ctx.beginPath(); ctx.arc(rx + p.x * rw / lw, p.y, p.r, 0, TAU); ctx.fill(); });
      if (L.msgT > 0) { ctx.fillStyle = '#F2C879'; ctx.font = '700 ' + 17 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(L.msg, x0 + lw / 2, carY - 90 * u); }
      if (L.finished) { ctx.fillStyle = 'rgba(8,10,24,.55)'; ctx.fillRect(x0, 54, lw, H); ctx.fillStyle = S.win === s ? '#F2C879' : '#EDE8DC'; ctx.font = '700 ' + 30 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(S.win === s ? 'Winner!' : 'Finished', x0 + lw / 2, H * 0.45); }
      ctx.restore(); ctx.fillStyle = 'rgb(' + col + ')'; ctx.font = '600 12px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(nm[s].name.toUpperCase(), x0 + lw / 2, 70);
    }
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function draw(t) {
      ctx.save(); if (S.shake > 0) ctx.translate((Math.random() - 0.5) * S.shake * 6, 0); ctx.fillStyle = '#080A18'; ctx.fillRect(0, 0, W, H); laneDraw('a', t); laneDraw('b', t);
      // the shared progress bar down the middle
      var gx = W / 2, top = 100, bot = H - 40; ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(gx - 2, top, 4, bot - top); ['a', 'b'].forEach(function (s) { var y = bot - (bot - top) * Math.min(1, S[s].d / LEN); ctx.fillStyle = s === 'a' ? '#E9788A' : '#8FD3FF'; ctx.beginPath(); ctx.arc(gx + (s === 'a' ? -6 : 6), y, 6, 0, TAU); ctx.fill(); }); ctx.fillStyle = '#F2C879'; ctx.fillRect(gx - 9, top - 2, 18, 4);
      if (S.phase === 'count') { ctx.fillStyle = 'rgba(8,10,24,.5)'; ctx.fillRect(0, 54, W, H); ctx.fillStyle = '#F2C879'; ctx.font = '700 ' + 110 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(S.cd > 3 ? '' : Math.ceil(S.cd) || 'GO', W / 2, H * 0.45); ctx.font = 'italic ' + 15 * u + 'px Georgia,serif'; ctx.fillStyle = '#EDE8DC'; ctx.textBaseline = 'alphabetic'; ctx.fillText('Slide your thumb left and right in your own lane', W / 2, H * 0.6); }
      ctx.restore();
    }
    function frame(dt, t) { acc += dt; var n = 0; while (acc >= 1 / 60 && n < 4) { step(1 / 60); acc -= 1 / 60; n++; } if (acc > 0.1) acc = 0; draw(t); }
    function go() {
      if (stop) stop(); host.innerHTML = ''; c = K.canvas(host); ctx = c.ctx; lay(); S = fresh(); api.status('Get ready');
      K.seats(c.cv, function (seat, type, x) { var L = S[seat]; if (type === 'up') return; var rx = lx[seat] + lw * 0.06, f = (x - rx) / (lw * 0.88); L.tx = Math.max(0.09, Math.min(0.91, f)); }, 'x'); stop = K.loop(frame);
    }
    go();
    return { stop: function () { if (stop) stop(); }, resize: function () { if (c && S) lay(); }, peek: function () { return { S: function () { return S; }, step: step, go: go, LEN: LEN }; } };
  }

  root.CoupleRace = { id: 'race', title: 'Car Race', blurb: 'Two lanes, one finish line, oil slicks.', music: 'play', make: make };
})(window);
