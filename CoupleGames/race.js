/* Couple Games — Car Race (Duel room), rebuilt as a pseudo-3D road. Two screens side by side (Rose left, Sky right), the very same course in both, seen from behind your car on a winding desert road at dusk with palms, mountains
   and a sun. Slide your thumb left and right in your own lane to steer: the car goes by itself. Cones and rocks slow you, blue chevrons on the road are a burst of speed, an oil can drives a slick into the other lane a little ahead of them,
   and a ghost of the other car shows when they are ahead of you, so you can see the gap close. The one trailing gets a small tow. About half a minute. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2, LEN = 7000, D0 = 150, VIEW = 1500;
  function rnd(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function curve(z, ph) { return Math.sin(z / 1500 + ph) * 0.9 + Math.sin(z / 620 + ph * 2) * 0.55 + Math.sin(z / 3100 + 1) * 0.4; }

  function course(seed) { // the same list of things for both lanes: { y: distance, x: 0.12..0.88, k: cone|rock|boost|oil }
    var r = rnd(seed), items = [], y = 600; while (y < LEN - 400) { var t = r(), x = 0.14 + r() * 0.72;
      if (t < 0.3) items.push({ y: y, x: x, k: 'cone' }); else if (t < 0.44) items.push({ y: y, x: x, k: 'rock' }); else if (t < 0.6) items.push({ y: y, x: x, k: 'boost' }); else if (t < 0.7) items.push({ y: y, x: x, k: 'oil' });
      else if (t < 0.9) { var gap = 0.2 + r() * 0.6; for (var i = 0; i < 5; i++) { var cx = 0.1 + i * 0.2; if (Math.abs(cx - gap) > 0.2) items.push({ y: y, x: cx, k: 'cone' }); } } else { items.push({ y: y, x: 0.3, k: 'rock' }); items.push({ y: y + 90, x: 0.7, k: 'rock' }); }
      y += 200 + r() * 230; }
    return items;
  }

  function make(host, api) {
    var nm = api.names, c = null, ctx = null, W = 0, H = 0, u = 1, S = null, stop = null, acc = 0, lw = 0, lx = {}, top = 8, hz = 0, bottom = 0, pnl = 0, ph = 0.7; top = 8;

    function lay() { c.size(); W = c.W; H = c.H; u = W / 393; lw = (W - 28 * u) / 2; lx.a = 10 * u; lx.b = 18 * u + lw; hz = top + (H - top) * 0.36; pnl = 104 * u; bottom = H - pnl; }
    function fresh() {
      var items = course(K.ri(1, 1e6)), lane = function () { return { x: 0.5, tx: 0.5, d: 0, v: 0, slow: 0, boost: 0, slick: 0, hit: 0, finished: 0, items: items.map(function (i) { return { y: i.y, x: i.x, k: i.k, done: 0 }; }), extra: [], tilt: 0, ps: [], bounce: 0, msg: '', msgT: 0, flash: 0, cam: 0, sx: 0 }; };
      ph = Math.random() * 6; return { a: lane(), b: lane(), t: 0, phase: 'count', cd: 3.4, over: false, win: null, shake: 0 };
    }
    function stepLane(s, dt, other) {
      var L = S[s], O = S[other], base = 215 + (L.d / LEN) * 110, behind = Math.max(0, O.d - L.d), tow = Math.min(0.07, behind / 4500);
      var target = base * (1 + tow) * (L.boost > 0 ? 1.7 : 1) * (L.slow > 0 ? 0.48 : 1); L.v += (target - L.v) * Math.min(1, dt * 3.5); L.d += L.v * u * dt; L.boost = Math.max(0, L.boost - dt); L.slow = Math.max(0, L.slow - dt); L.hit = Math.max(0, L.hit - dt); L.slick = Math.max(0, L.slick - dt); L.flash = Math.max(0, L.flash - dt * 3); L.bounce += dt * L.v * 0.05;
      var follow = L.slick > 0 ? 1.6 : 11, ox = L.x; L.x += (L.tx - L.x) * Math.min(1, dt * follow); if (L.slick > 0) L.x += Math.sin(S.t * 14) * 0.004; L.x = Math.max(0.1, Math.min(0.9, L.x)); L.tilt += (((L.x - ox) / Math.max(dt, 1e-3)) * 0.35 - L.tilt) * Math.min(1, dt * 10);
      L.wh = (L.wh || 0) + (((L.tx - 0.5) / 0.4) * 1.75 - (L.wh || 0)) * Math.min(1, dt * 16); L.cam += curve(L.d, ph) * L.v * dt * 0.00035; // the mountains drift as the road bends
      L.items.concat(L.extra).forEach(function (it) { if (it.done) return; var dy = it.y - L.d; if (Math.abs(dy) < 20) { var dx = Math.abs(it.x - L.x), rad = it.k === 'rock' ? 0.13 : it.k === 'cone' ? 0.09 : it.k === 'oil' ? 0.1 : it.k === 'boost' ? 0.16 : 0.12;
        if (dx < rad + 0.04) { it.done = 1; if (it.k === 'cone') { L.slow = 1.6; L.hit = 0.5; L.v *= 0.5; puff(L, 10); L.flash = 0.6; K.thump(0.5, 160); } else if (it.k === 'rock') { L.slow = 2.8; L.hit = 0.7; L.v *= 0.28; puff(L, 18); S.shake = 0.6; L.flash = 1; K.thump(0.9, 100); }
          else if (it.k === 'boost') { L.boost = 1.6; K.chime([784, 1175], 0.05, 'square'); L.msg = 'BOOST!'; L.msgT = 0.9; }
          else if (it.k === 'oil') { O.extra.push({ y: O.d + 440 + Math.random() * 100, x: Math.max(0.15, Math.min(0.85, O.x + (Math.random() - 0.5) * 0.3)), k: 'slick', done: 0 }); K.blip(440, 0.12, 'triangle', 1); L.msg = 'Slick sent!'; L.msgT = 1.3; O.msg = 'Oil ahead!'; O.msgT = 1.2; }
          else if (it.k === 'slick') { L.slick = 1.4; L.slow = 0.6; K.noise(0.2, 300, 900, 0.5); L.msg = 'Skid!'; L.msgT = 1; } } } });
      L.ps = L.ps.filter(function (p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 200 * dt; return p.l > 0; }); if (L.msgT > 0) L.msgT -= dt;
      if (L.d >= LEN && !L.finished) { L.finished = S.t; if (!S.win) { S.win = s; finish(s); } }
    }
    function puff(L, n) { for (var i = 0; i < n; i++) L.ps.push({ x: (Math.random() - 0.5) * 60, y: 0, vx: (Math.random() - 0.5) * 220, vy: -80 - Math.random() * 160, l: 0.6, m: 0.6, r: 2 + Math.random() * 4 }); }
    function finish(w) {
      K.bump('played'); K.chime([392, 523.25, 659.25, 783.99, 1046.5], 0.13, 'sine'); var l = w === 'a' ? 'b' : 'a'; api.status(nm[w].name + ' wins');
      setTimeout(function () { S.over = true; var gap = Math.max(0, S[w].d - S[l].d);
        K.card(host, { title: nm[w].name + ' wins!', sub: S[l].d >= LEN ? nm[l].name + ' was right behind. A photo finish.' : nm[l].name + ' was ' + Math.round(gap) + ' m back. A fine bit of driving.', color: w === 'a' ? '#E9788A' : '#8FD3FF', delay: 0.3, buttons: [{ label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, go); } }, { label: 'Rematch', fn: go }, { label: 'Home', quiet: 1, fn: api.close }] }); }, 2200);
    }
    function step(dt) {
      if (S.phase === 'count') { var was = Math.ceil(S.cd); S.cd -= dt; if (Math.ceil(S.cd) !== was && S.cd > 0) K.blip(440, 0.12, 'triangle', 1); if (S.cd <= 0) { S.phase = 'race'; K.blip(880, 0.3, 'square', 1.2); } return; }
      if (S.over) return; S.t += dt; S.shake = Math.max(0, S.shake - dt * 3); if (!S.win || S.t < (S.a.finished || S.b.finished) + 2.3) { stepLane('a', dt, 'b'); stepLane('b', dt, 'a'); }
      api.status(Math.round(Math.min(100, Math.max(S.a.d, S.b.d) / LEN * 100)) + '%');
    }

    // ----- the picture -----
    function lerp(a, b, t) { return a + (b - a) * t; }
    function laneDraw(s, t) {
      var L = S[s], x0 = lx[s], X = x0 + lw / 2, col = s === 'a' ? [233, 120, 138] : [143, 211, 255], Oth = S[s === 'a' ? 'b' : 'a'];
      ctx.save(); ctx.beginPath(); ctx.rect(x0, top, lw, H - top); ctx.clip(); var shk = S.shake > 0 ? (Math.random() - 0.5) * S.shake * 6 : 0, rum = (L.v > 120 ? Math.sin(L.bounce * 2.2) * 1.2 : 0); ctx.translate(shk, rum);
      // sky, sun, mountains that slide with the bends
      var sg = ctx.createLinearGradient(0, top, 0, hz); sg.addColorStop(0, '#120f2e'); sg.addColorStop(0.5, '#5a2d5e'); sg.addColorStop(1, '#f08a5a'); ctx.fillStyle = sg; ctx.fillRect(x0, top, lw, hz - top + 2);
      var sx = X + L.cam * lw * 6 % lw * 0.2 - lw * 0.12, sy = hz - (hz - top) * 0.22; var sun = ctx.createRadialGradient(sx, sy, 4, sx, sy, lw * 0.3); sun.addColorStop(0, 'rgba(255,240,190,1)'); sun.addColorStop(0.3, 'rgba(255,190,110,.9)'); sun.addColorStop(1, 'rgba(255,140,90,0)'); ctx.fillStyle = sun; ctx.fillRect(x0, top, lw, hz - top); ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(sx, sy, lw * 0.07, 0, TAU); ctx.fill();
      for (var m = 0; m < 2; m++) { ctx.fillStyle = m ? '#2a1838' : '#47264c'; ctx.beginPath(); ctx.moveTo(x0, hz); for (var xx = 0; xx <= lw; xx += 6) { var sh = xx + L.cam * lw * (m ? 14 : 8); ctx.lineTo(x0 + xx, hz - (6 + (Math.sin(sh / 36 + m * 2) + Math.sin(sh / 17 + m)) * (m ? 6 : 10) + (m ? 5 : 16)) * u); } ctx.lineTo(x0 + lw, hz); ctx.closePath(); ctx.fill(); }
      // the road, one scanline at a time, near to far; the centre line bends with the course
      var cxT = [], hwT = [], off = 0, slope = 0, prevD = 0, bandLen = 40, zc = L.d;
      var step = 2, rows = [];
      for (var y = bottom; y > hz + 2; y -= step) { var tt = (y - hz) / (bottom - hz), d = D0 * (1 / tt - 1), dd = d - prevD; prevD = d; slope += curve(zc + d, ph) * dd * 0.0011; off += slope * dd * 0.0011 * 90; var cx = X + off * lw * 0.045, hw = lw * 0.62 * tt; cxT[y | 0] = cx; hwT[y | 0] = hw; cxT[(y | 0) + 1] = cx; hwT[(y | 0) + 1] = hw; rows.push([y, tt, d, cx, hw]); }
      for (var i = 0; i < rows.length; i++) { var r = rows[i], yy = r[0], d2 = r[2], cx2 = r[3], hw2 = r[4], band = Math.floor((zc + d2) / bandLen) % 2, fade = Math.min(1, d2 / 1200);
        ctx.fillStyle = band ? '#1b5946' : '#164a3a'; ctx.fillRect(x0, yy, lw, step + 1);
        ctx.fillStyle = band ? '#d94a5a' : '#f4eadc'; ctx.fillRect(cx2 - hw2 * 1.12, yy, hw2 * 2.24, step + 1);
        ctx.fillStyle = band ? '#40404f' : '#3a3a49'; ctx.fillRect(cx2 - hw2 * 1.0, yy, hw2 * 2, step + 1);
        if (band) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(cx2 - hw2 * 0.02, yy, hw2 * 0.04, step + 1); }
        if (fade > 0.5) { ctx.fillStyle = 'rgba(240,138,90,' + (fade - 0.5) * 0.5 + ')'; ctx.fillRect(x0, yy, lw, step + 1); } }
      // roadside palms and posts
      var k0 = Math.floor(L.d / 85); var objs = [];
      for (var k = k0; k < k0 + 18; k++) { var dz = k * 85 - L.d; if (dz < 4) continue; objs.push({ d: dz, kind: 'palm', side: k % 2 ? 1 : -1, seed: k }); if (k % 5 === 0) objs.push({ d: dz, kind: 'sign', side: k % 2 ? -1 : 1, seed: k }); }
      L.items.concat(L.extra).forEach(function (it) { var dz = it.y - L.d; if (dz > -10 && dz < VIEW && (!it.done || it.k === 'oil' || it.k === 'slick' || it.k === 'boost')) objs.push({ d: dz, kind: it.k, lat: (it.x - 0.5) * 2, done: it.done }); });
      var rd = Oth.d - L.d; if (rd > 6 && rd < 1100) objs.push({ d: rd, kind: 'ghost', lat: (Oth.x - 0.5) * 2 });
      objs.sort(function (p, q) { return q.d - p.d; });
      objs.forEach(function (o) {
        var tt = D0 / (D0 + o.d), sy = hz + (bottom - hz) * tt, ix = Math.max(0, Math.min(H, sy | 0)); var cx = cxT[ix]; if (cx === undefined) return; var hw = hwT[ix] || lw * 0.62 * tt, sc = tt * lw / 150, al = Math.min(1, (VIEW - o.d) / 300);
        var px = o.lat !== undefined ? cx + o.lat * hw : cx + o.side * hw * 1.55; ctx.globalAlpha = al;
        if (o.kind === 'palm') { ctx.fillStyle = '#0c0a18'; ctx.fillRect(px - 2 * sc, sy - 70 * sc, 4 * sc, 70 * sc); ctx.strokeStyle = '#0c0a18'; ctx.lineWidth = 3.2 * sc; ctx.lineCap = 'round'; for (var f = 0; f < 5; f++) { var a = -Math.PI * (0.1 + f / 4 * 0.8); ctx.beginPath(); ctx.moveTo(px, sy - 70 * sc); ctx.quadraticCurveTo(px + Math.cos(a) * 22 * sc, sy - 70 * sc + Math.sin(a) * 14 * sc - 6 * sc, px + Math.cos(a) * 36 * sc, sy - 70 * sc + Math.sin(a) * 18 * sc + 12 * sc); ctx.stroke(); } }
        else if (o.kind === 'sign') { ctx.fillStyle = '#F2C879'; ctx.fillRect(px - 2 * sc, sy - 34 * sc, 4 * sc, 34 * sc); ctx.fillStyle = '#e8506a'; ctx.fillRect(px - 14 * sc, sy - 46 * sc, 28 * sc, 16 * sc); ctx.fillStyle = '#fff'; ctx.fillRect(px - 10 * sc, sy - 40 * sc, 20 * sc, 3 * sc); }
        else if (o.kind === 'cone') { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(px, sy, 13 * sc, 4 * sc, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ff8a3a'; ctx.beginPath(); ctx.moveTo(px, sy - 34 * sc); ctx.lineTo(px + 13 * sc, sy); ctx.lineTo(px - 13 * sc, sy); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(px - 8 * sc, sy - 17 * sc, 16 * sc, 6 * sc); ctx.fillStyle = '#c85a1a'; ctx.fillRect(px - 15 * sc, sy - 3 * sc, 30 * sc, 4 * sc); }
        else if (o.kind === 'rock') { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(px, sy, 30 * sc, 6 * sc, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#6f6980'; ctx.beginPath(); ctx.moveTo(px - 30 * sc, sy); ctx.lineTo(px - 24 * sc, sy - 22 * sc); ctx.lineTo(px - 6 * sc, sy - 40 * sc); ctx.lineTo(px + 16 * sc, sy - 30 * sc); ctx.lineTo(px + 30 * sc, sy - 8 * sc); ctx.lineTo(px + 32 * sc, sy); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.moveTo(px - 24 * sc, sy - 22 * sc); ctx.lineTo(px - 6 * sc, sy - 40 * sc); ctx.lineTo(px + 4 * sc, sy - 30 * sc); ctx.lineTo(px - 14 * sc, sy - 18 * sc); ctx.closePath(); ctx.fill(); }
        else if (o.kind === 'boost') { var bw = hw * 0.34, bh = 18 * sc + 2; ctx.fillStyle = 'rgba(70,190,255,.35)'; ctx.fillRect(px - bw, sy - bh, bw * 2, bh); ctx.strokeStyle = '#8fe6ff'; ctx.lineWidth = 3.2 * sc; for (var q = 0; q < 3; q++) { ctx.beginPath(); ctx.moveTo(px - bw * 0.6, sy - bh * (0.15 + q * 0.3)); ctx.lineTo(px, sy - bh * (0.4 + q * 0.3)); ctx.lineTo(px + bw * 0.6, sy - bh * (0.15 + q * 0.3)); ctx.stroke(); } }
        else if (o.kind === 'oil') { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(px, sy, 18 * sc, 5 * sc, 0, 0, TAU); ctx.fill(); ctx.fillStyle = o.done ? '#4a4a52' : '#2c3140'; ctx.fillRect(px - 15 * sc, sy - 32 * sc, 30 * sc, 32 * sc); ctx.fillStyle = '#F2C879'; ctx.fillRect(px - 15 * sc, sy - 20 * sc, 30 * sc, 8 * sc); ctx.fillStyle = '#E9788A'; ctx.beginPath(); ctx.arc(px, sy - 34 * sc, 6 * sc, 0, TAU); ctx.fill(); }
        else if (o.kind === 'slick') { ctx.fillStyle = 'rgba(8,8,14,.9)'; ctx.beginPath(); ctx.ellipse(px, sy - 3 * sc, hw * 0.4, 12 * sc + 1, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(150,110,230,.45)'; ctx.beginPath(); ctx.ellipse(px - hw * 0.1, sy - 5 * sc, hw * 0.2, 5 * sc + 1, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(80,200,200,.3)'; ctx.beginPath(); ctx.ellipse(px + hw * 0.12, sy - 2 * sc, hw * 0.14, 4 * sc + 1, 0, 0, TAU); ctx.fill(); }
        else if (o.kind === 'ghost') { ctx.globalAlpha = al * 0.55; car(px, sy, sc * 0.95, s === 'a' ? [143, 211, 255] : [233, 120, 138], 0, 0, true); }
        ctx.globalAlpha = 1; });
      // your car, from behind, with a bounce, a lean into the steer, tail lights and a flame
      var ct = D0 / (D0 + 14), cyy = hz + (bottom - hz) * ct, cix = Math.max(0, Math.min(H, cyy | 0)), cc = cxT[cix] !== undefined ? cxT[cix] : X, chw = hwT[cix] || lw * 0.5, cpx = cc + (L.x - 0.5) * 2 * chw, csc = ct * lw / 150 * 1.18;
      car(cpx, cyy + Math.sin(L.bounce) * 1.4, csc, col, L.tilt, L.hit, false, L);
      L.ps.forEach(function (p) { ctx.fillStyle = 'rgba(225,210,190,' + Math.max(0, p.l / p.m) + ')'; ctx.beginPath(); ctx.arc(cpx + p.x, cyy + p.y, p.r, 0, TAU); ctx.fill(); });
      if (L.boost > 0) { ctx.strokeStyle = 'rgba(180,235,255,.5)'; ctx.lineWidth = 1.5; for (var sl = 0; sl < 14; sl++) { var a = (sl / 14) * TAU + t * 0.5, rr0 = lw * (0.25 + (sl % 3) * 0.08 + ((t * 3 + sl) % 1) * 0.25); ctx.beginPath(); ctx.moveTo(X + Math.cos(a) * rr0, hz + 60 + Math.sin(a) * rr0 * 0.6); ctx.lineTo(X + Math.cos(a) * (rr0 + 26), hz + 60 + Math.sin(a) * (rr0 + 26) * 0.6); ctx.stroke(); } }
      if (L.flash > 0) { ctx.fillStyle = 'rgba(255,240,220,' + L.flash * 0.3 + ')'; ctx.fillRect(x0, top, lw, H - top); }
      // the dashboard: speed, the gap, a message
      ctx.fillStyle = 'rgba(10,12,26,.7)'; ctx.fillRect(x0 + 6, top + 24, lw - 12, 8); ctx.fillStyle = L.boost > 0 ? '#8fe6ff' : 'rgb(' + col + ')'; ctx.fillRect(x0 + 6, top + 24, (lw - 12) * Math.min(1, L.v / 380), 8);
      ctx.textAlign = 'center'; ctx.fillStyle = 'rgb(' + col + ')'; ctx.font = '700 12px -apple-system,sans-serif'; ctx.fillText(nm[s].name.toUpperCase(), X, top + 16);
      var gap = Oth.d - L.d; ctx.font = '700 ' + 13 * u + 'px -apple-system,sans-serif'; ctx.fillStyle = gap > 3 ? '#E9788A' : gap < -3 ? '#9BE8B5' : '#EDE8DC'; ctx.fillText(gap > 3 ? Math.round(gap) + ' m behind' : gap < -3 ? Math.round(-gap) + ' m ahead' : 'level', X, top + 50);
      if (L.msgT > 0) { ctx.globalAlpha = Math.min(1, L.msgT * 2); ctx.fillStyle = '#F2C879'; ctx.font = '700 ' + 22 * u + 'px Georgia,serif'; ctx.fillText(L.msg, X, hz + 40); ctx.globalAlpha = 1; }
      if (L.finished) { ctx.fillStyle = 'rgba(8,10,24,.55)'; ctx.fillRect(x0, top, lw, H - top); ctx.fillStyle = S.win === s ? '#F2C879' : '#EDE8DC'; ctx.font = '700 ' + 32 * u + 'px Georgia,serif'; ctx.fillText(S.win === s ? 'Winner!' : 'Finished', X, H * 0.45); }
      // the steering: a wheel that turns as the thumb slides along the rail under it
      var py = H - pnl, pg = ctx.createLinearGradient(0, py, 0, H); pg.addColorStop(0, '#171b36'); pg.addColorStop(1, '#090b1a'); ctx.fillStyle = pg; ctx.fillRect(x0, py, lw, pnl); ctx.fillStyle = 'rgba(' + col + ',.6)'; ctx.fillRect(x0, py, lw, 2);
      wheel(X, py + 40 * u, 31 * u, L.wh || 0, col);
      var rx0 = x0 + lw * 0.06, rw = lw * 0.88, ry = H - 19 * u, kx = rx0 + rw * Math.max(0.1, Math.min(0.9, L.tx));
      ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.13)'; ctx.lineWidth = 9 * u; ctx.beginPath(); ctx.moveTo(rx0 + rw * 0.1, ry); ctx.lineTo(rx0 + rw * 0.9, ry); ctx.stroke();
      ctx.strokeStyle = 'rgba(' + col + ',.45)'; ctx.lineWidth = 4 * u; ctx.beginPath(); ctx.moveTo(rx0 + rw * 0.5, ry); ctx.lineTo(kx, ry); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(rx0 + rw * 0.5 - 1, ry - 8 * u, 2, 16 * u);
      ctx.fillStyle = 'rgba(237,232,220,.55)'; ctx.font = '700 ' + 15 * u + 'px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('\u2039', rx0 + rw * 0.03, ry); ctx.fillText('\u203a', rx0 + rw * 0.97, ry); ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = 'rgb(' + col + ')'; ctx.beginPath(); ctx.arc(kx, ry, 13 * u, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(kx - 3 * u, ry - 3.5 * u, 3.5 * u, 0, TAU); ctx.fill();
      ctx.restore();
    }
    function car(x, y, sc, col, tilt, hit, ghost, L) {
      var w = 54 * sc, h = 34 * sc; ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * 0.01); var cl = 'rgb(' + col + ')', dk = 'rgb(' + col.map(function (v) { return Math.round(v * 0.55); }) + ')';
      if (!ghost) { ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(0, 2 * sc, w * 0.62, h * 0.18, 0, 0, TAU); ctx.fill(); }
      if (L && L.boost > 0) { ctx.globalCompositeOperation = 'lighter'; var fg = ctx.createLinearGradient(0, -2 * sc, 0, 38 * sc); fg.addColorStop(0, 'rgba(160,230,255,.9)'); fg.addColorStop(1, 'rgba(160,230,255,0)'); ctx.fillStyle = fg; ctx.fillRect(-w * 0.34, -4 * sc, w * 0.18, 40 * sc); ctx.fillRect(w * 0.16, -4 * sc, w * 0.18, 40 * sc); ctx.globalCompositeOperation = 'source-over'; }
      ctx.fillStyle = '#12121c'; ctx.fillRect(-w * 0.52, -h * 0.55, w * 0.18, h * 0.55); ctx.fillRect(w * 0.34, -h * 0.55, w * 0.18, h * 0.55);
      var g = ctx.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, ghost ? cl : '#fff'); g.addColorStop(0.2, cl); g.addColorStop(1, dk); ctx.fillStyle = hit > 0 && Math.floor(L ? L.hit * 22 : 0) % 2 ? '#fff' : g; ctx.beginPath(); ctx.moveTo(-w * 0.5, -h * 0.1); ctx.quadraticCurveTo(-w * 0.52, -h * 0.5, -w * 0.36, -h * 0.58); ctx.lineTo(w * 0.36, -h * 0.58); ctx.quadraticCurveTo(w * 0.52, -h * 0.5, w * 0.5, -h * 0.1); ctx.lineTo(w * 0.5, 0); ctx.lineTo(-w * 0.5, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(14,16,34,.85)'; ctx.beginPath(); ctx.moveTo(-w * 0.3, -h * 0.58); ctx.lineTo(-w * 0.22, -h * 0.98); ctx.lineTo(w * 0.22, -h * 0.98); ctx.lineTo(w * 0.3, -h * 0.58); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(-w * 0.2, -h * 0.94, w * 0.18, h * 0.12);
      ctx.fillStyle = dk; ctx.fillRect(-w * 0.44, -h * 1.08, w * 0.88, h * 0.1); ctx.fillRect(-w * 0.4, -h * 1.0, w * 0.06, h * 0.42); ctx.fillRect(w * 0.34, -h * 1.0, w * 0.06, h * 0.42);
      var tl = ctx.createRadialGradient(0, 0, 1, 0, 0, 12 * sc); ctx.fillStyle = '#ff3a4a'; ctx.fillRect(-w * 0.46, -h * 0.34, w * 0.2, h * 0.14); ctx.fillRect(w * 0.26, -h * 0.34, w * 0.2, h * 0.14); if (!ghost) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,60,70,.35)'; ctx.beginPath(); ctx.arc(-w * 0.36, -h * 0.27, 9 * sc, 0, TAU); ctx.arc(w * 0.36, -h * 0.27, 9 * sc, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
      ctx.fillStyle = '#EDE8DC'; ctx.fillRect(-w * 0.14, -h * 0.2, w * 0.28, h * 0.12); ctx.restore();
    }
    function wheel(cx, cy, r, a, col) {
      ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.arc(2, 4, r, 0, TAU); ctx.fill(); ctx.rotate(a); ctx.lineCap = 'round';
      ctx.strokeStyle = '#262b46'; ctx.lineWidth = r * 0.24; ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, TAU); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = r * 0.05; ctx.beginPath(); ctx.arc(0, 0, r * 0.97, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * 0.74, 0, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgb(' + col + ')'; ctx.lineWidth = r * 0.24; ctx.beginPath(); ctx.arc(0, 0, r * 0.86, -Math.PI / 2 - 0.3, -Math.PI / 2 + 0.3); ctx.stroke();
      ctx.strokeStyle = '#323859'; ctx.lineWidth = r * 0.17; ctx.beginPath(); ctx.moveTo(-r * 0.78, 0); ctx.lineTo(r * 0.78, 0); ctx.moveTo(0, 0); ctx.lineTo(0, r * 0.78); ctx.stroke();
      ctx.fillStyle = '#434a73'; ctx.beginPath(); ctx.arc(0, 0, r * 0.25, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgb(' + col + ')'; ctx.beginPath(); ctx.arc(0, 0, r * 0.11, 0, TAU); ctx.fill(); ctx.restore();
    }
    function draw(t) {
      ctx.fillStyle = '#080A18'; ctx.fillRect(0, 0, W, H); laneDraw('a', t); laneDraw('b', t);
      var gx = W / 2, tp = top + 70, bt = H - 30; ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(gx - 2, tp, 4, bt - tp); ['a', 'b'].forEach(function (s) { var y = bt - (bt - tp) * Math.min(1, S[s].d / LEN); ctx.fillStyle = s === 'a' ? '#E9788A' : '#8FD3FF'; ctx.beginPath(); ctx.arc(gx + (s === 'a' ? -6 : 6), y, 6, 0, TAU); ctx.fill(); }); ctx.fillStyle = '#F2C879'; ctx.fillRect(gx - 9, tp - 2, 18, 4);
      if (S.phase === 'count') { ctx.fillStyle = 'rgba(8,10,24,.5)'; ctx.fillRect(0, top, W, H); var n = Math.ceil(S.cd); ctx.fillStyle = '#F2C879'; ctx.font = '700 ' + 110 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(S.cd > 3 ? '' : n || 'GO', W / 2, H * 0.42); ctx.textBaseline = 'alphabetic';
        for (var i = 0; i < 3; i++) { ctx.fillStyle = S.cd <= 3 - i ? (S.cd <= 0.5 ? '#9BE8B5' : '#E9788A') : 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(W / 2 + (i - 1) * 30, H * 0.56, 10, 0, TAU); ctx.fill(); } ctx.font = 'italic ' + 15 * u + 'px Georgia,serif'; ctx.fillStyle = '#EDE8DC'; ctx.fillText('Slide your thumb along your rail. The wheel turns with you', W / 2, H * 0.64); }
    }
    function frame(dt, t) { acc += dt; var n = 0; while (acc >= 1 / 60 && n < 4) { step(1 / 60); acc -= 1 / 60; n++; } if (acc > 0.1) acc = 0; draw(t); }
    function go() {
      if (stop) stop(); host.innerHTML = ''; c = K.canvas(host); ctx = c.ctx; lay(); S = fresh(); api.status('Get ready');
      K.seats(c.cv, function (seat, type, x) { var L = S[seat]; if (type === 'up') return; var rx = lx[seat] + lw * 0.06, f = (x - rx) / (lw * 0.88); L.tx = Math.max(0.1, Math.min(0.9, f)); }, 'x'); stop = K.loop(frame);
    }
    go();
    return { stop: function () { if (stop) stop(); }, resize: function () { if (c && S) lay(); }, peek: function () { return { S: function () { return S; }, step: step, go: go, LEN: LEN }; } };
  }

  root.CoupleRace = { id: 'race', title: 'Car Race', blurb: 'Two lanes, one finish line, oil slicks.', music: 'play', make: make,
    how: ['Each of you has your own lane. The car drives itself. <b>Slide your thumb left and right</b> to steer.', 'Cones and rocks slow you down. <b>Blue chevrons</b> are a speed burst. Drive through an <b>oil can</b> and a slick lands in the other lane, just ahead of them.', 'A ghost shows when the other car is ahead. First across the line wins.'] };
})(window);
