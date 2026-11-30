/* Couple Games — Darts (Duel room). Three-oh-one, taking turns with three darts each, down to exactly zero (any dart may finish; go below zero and the turn is a bust and the score goes back). First to win two legs.
   Aim: put a thumb down anywhere and drag; the crosshair floats above your thumb so you can see it, and it shakes. Release to throw. The shake is calmer when you hold still and swells and fades like a breath, so the
   trick is the timing. The board is a real one: 20 numbers, doubles on the outer ring, trebles on the inner, 25 and 50 in the middle. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2, ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5], START = 201, LEGS = 1;
  // the real board proportions (outer double edge = 1)
  var RB = 0.037, RO = 0.094, TI = 0.582, TO = 0.629, DI = 0.953;
  function score(dx, dy, R) {
    var r = Math.hypot(dx, dy) / R; if (r > 1) return { pts: 0, label: 'miss' }; if (r <= RB) return { pts: 50, label: 'Bullseye', bull: 1 }; if (r <= RO) return { pts: 25, label: 'Outer bull', bull: 1 };
    var th = Math.atan2(dx, -dy), idx = Math.floor(((th + Math.PI / 20 + TAU) % TAU) / (TAU / 20)), n = ORDER[idx % 20], m = r >= DI ? 2 : r >= TI && r <= TO ? 3 : 1;
    return { pts: n * m, label: (m === 3 ? 'Treble ' : m === 2 ? 'Double ' : '') + n, n: n, m: m };
  }

  function make(host, api) {
    var nm = api.names, c = K.canvas(host), ctx = c.ctx, W = 0, H = 0, u = 1, bx = 0, by = 0, R = 100, boardImg = null, stop = null, S = null, aim = null, ps = [];
    function lay() { c.size(); W = c.W; H = c.H; u = W / 393; R = Math.min(W * 0.45, H * 0.3); bx = W / 2; by = H * 0.43; paint(); }
    function paint() {
      var d = c.d, b = document.createElement('canvas'); b.width = Math.round(W * d); b.height = Math.round(H * d); var g = b.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); var sg = g.createRadialGradient(bx, by, R * 0.9, bx, by, R * 1.5); sg.addColorStop(0, '#2a1c14'); sg.addColorStop(1, '#0a0a14'); g.fillStyle = '#0a0b18'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#3a2418'; g.beginPath(); g.arc(bx, by, R * 1.18, 0, TAU); g.fill(); g.strokeStyle = '#1b110b'; g.lineWidth = 3; g.stroke();
      function ring(r0, r1, a0, a1, col) { g.fillStyle = col; g.beginPath(); g.arc(bx, by, r1 * R, a0, a1); g.arc(bx, by, r0 * R, a1, a0, true); g.closePath(); g.fill(); }
      for (var i = 0; i < 20; i++) { var a0 = -Math.PI / 2 - Math.PI / 20 + i * TAU / 20, a1 = a0 + TAU / 20, dark = i % 2 === 0, base = dark ? '#16161e' : '#efe6cc', col = dark ? '#c8283c' : '#1f8a52';
        ring(RO, TI, a0, a1, base); ring(TI, TO, a0, a1, col); ring(TO, DI, a0, a1, base); ring(DI, 1, a0, a1, col); }
      ring(RB, RO, 0, TAU, '#1f8a52'); ring(0, RB, 0, TAU, '#c8283c'); g.strokeStyle = 'rgba(190,190,190,.7)'; g.lineWidth = 1; for (var k = 0; k < 20; k++) { var a = -Math.PI / 2 - Math.PI / 20 + k * TAU / 20; g.beginPath(); g.moveTo(bx + Math.cos(a) * RO * R, by + Math.sin(a) * RO * R); g.lineTo(bx + Math.cos(a) * R, by + Math.sin(a) * R); g.stroke(); }
      [RB, RO, TI, TO, DI, 1].forEach(function (r) { g.beginPath(); g.arc(bx, by, r * R, 0, TAU); g.stroke(); });
      g.fillStyle = '#EDE8DC'; g.font = '700 ' + Math.max(12, R * 0.11) + 'px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (var j = 0; j < 20; j++) { var an = -Math.PI / 2 + j * TAU / 20; g.fillText(ORDER[j], bx + Math.cos(an) * R * 1.09, by + Math.sin(an) * R * 1.09); }
      boardImg = b;
    }
    function fresh() { return { score: { a: START, b: START }, legs: { a: 0, b: 0 }, turn: 'a', darts: [], thrown: 0, startScore: START, phase: 'aim', last: '', rest: 0, over: false, legStart: 'a', flights: [], wob: 0, msg: '', msgT: 0, totalTurn: 0 }; }
    function status() { api.status(nm.a.name + ' ' + S.score.a + '  ·  ' + S.score.b + ' ' + nm.b.name); }

    function wobble(t) { // the shake: a small Lissajous that swells and fades like a breath, and settles when the thumb is still
      var breath = 0.55 + 0.45 * Math.sin(t * 1.7), still = aim ? Math.max(0.45, 1 - aim.still * 0.5) : 1, A = 11 * u * breath * still * (1 + S.thrown * 0.1); return { x: Math.sin(t * 3.1) * A + Math.sin(t * 7.3) * A * 0.35, y: Math.cos(t * 2.3) * A + Math.cos(t * 5.9) * A * 0.35 };
    }
    var clock = 0;
    function aimPos() { var w = wobble(clock); return { x: aim.x + w.x, y: aim.y - 74 * u + w.y }; }
    function throwDart() {
      var p = aimPos(), rx = p.x + (Math.random() - 0.5) * 3 * u, ry = p.y + (Math.random() - 0.5) * 3 * u; S.phase = 'fly'; S.flights.push({ x: rx, y: ry, t: 0, from: { x: W / 2 + (S.turn === 'a' ? -40 : 40) * u, y: H - 90 * u } }); K.noise(0.08, 800, 3000, 0.4);
    }
    function land(f) {
      var sc = score(f.x - bx, f.y - by, R); S.darts.push({ x: f.x, y: f.y, seat: S.turn, pts: sc.pts, label: sc.label }); S.thrown++; K.thump(0.5, 200); S.totalTurn += sc.pts; S.last = sc.label + (sc.pts ? ' = ' + sc.pts : ''); S.msgT = 1.6;
      if (sc.pts >= 50 || (sc.m === 3 && sc.n === 20)) { K.chime([659.25, 987.77, 1318.5], 0.07, 'triangle'); sparkle(f.x, f.y); } else if (sc.pts >= 40) K.chime([523.25, 783.99], 0.07, 'triangle');
      var rem = S.score[S.turn] - sc.pts; S.score[S.turn] = rem;
      if (rem === 0) { legWin(S.turn); return; } if (rem < 0) { bust(); return; }
      status(); if (S.thrown >= 3) endTurn(); else S.phase = 'aim';
    }
    function sparkle(x, y) { for (var i = 0; i < 24; i++) { var a = Math.random() * TAU, v = 60 + Math.random() * 180; ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0.8, m: 0.8, r: 2 + Math.random() * 2 }); } }
    function bust() { S.score[S.turn] = S.startScore; S.last = 'Bust. Score back to ' + S.startScore; S.msgT = 2; K.blip(200, 0.3, 'sawtooth', 1); status(); endTurn(); }
    function endTurn() { S.phase = 'rest'; S.rest = 1.6; }
    function next() { S.turn = S.turn === 'a' ? 'b' : 'a'; S.darts = []; S.thrown = 0; S.startScore = S.score[S.turn]; S.totalTurn = 0; S.phase = 'aim'; status(); }
    function legWin(w) {
      S.legs[w]++; S.phase = 'rest2'; S.rest = 99; K.chime([392, 523.25, 659.25, 783.99], 0.12, 'sine'); sparkle(bx, by); sparkle(bx, by); var l = w === 'a' ? 'b' : 'a'; var done = S.legs[w] >= LEGS;
      if (done) { S.over = true; K.bump('played'); for (var i = 0; i < 90; i++) ps.push({ x: Math.random() * W, y: H * 0.5, vx: (Math.random() - 0.5) * 300, vy: -(100 + Math.random() * 360), l: 2.4, m: 2.4, r: 2 + Math.random() * 3, g: 1 }); }
      setTimeout(function () {
        K.card(host, { title: done ? nm[w].name + ' wins!' : nm[w].name + ' takes the leg', sub: done ? nm[w].name + ' ' + S.legs[w] + ' legs, ' + nm[l].name + ' ' + S.legs[l] + '. Checked out clean.' : 'Legs: ' + nm.a.name + ' ' + S.legs.a + ', ' + nm.b.name + ' ' + S.legs.b + '. Next leg starts with ' + nm[l].name + '.', color: w === 'a' ? '#E9788A' : '#8FD3FF',
          buttons: done ? [{ label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, newMatch); } }, { label: 'Rematch', fn: newMatch }, { label: 'Home', quiet: 1, fn: api.close }] : [{ label: 'Next leg', pri: 1, fn: function () { newLeg(l); } }] });
      }, 1400);
    }
    function newLeg(first) { S.score = { a: START, b: START }; S.turn = first; S.darts = []; S.thrown = 0; S.startScore = START; S.totalTurn = 0; S.phase = 'aim'; S.over = false; ps = []; status(); }
    function newMatch() { S = fresh(); status(); }

    function step(dt) {
      clock += dt; if (S.msgT > 0) S.msgT -= dt; if (aim) aim.still = Math.min(2, aim.still + dt * (Math.hypot(aim.dx, aim.dy) < 2 ? 1 : -3)), aim.dx = aim.dy = 0;
      S.flights = S.flights.filter(function (f) { f.t += dt / 0.28; if (f.t >= 1) { land(f); return false; } return true; });
      if (S.phase === 'rest') { S.rest -= dt; if (S.rest <= 0) next(); }
      ps = ps.filter(function (p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += 400 * dt; else { p.vx *= 0.94; p.vy *= 0.94; } return p.l > 0; });
    }
    function dart(x, y, seat, sc) { var col = seat === 'a' ? [233, 120, 138] : [143, 211, 255]; ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.arc(2, 2, 3 * u, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgb(' + col + ')'; ctx.lineWidth = 3 * u; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(6 * u * sc, 22 * u * sc); ctx.stroke(); ctx.fillStyle = 'rgb(' + col + ')'; ctx.beginPath(); ctx.moveTo(6 * u * sc, 22 * u * sc); ctx.lineTo(1 * u * sc, 30 * u * sc); ctx.lineTo(11 * u * sc, 30 * u * sc); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ddd'; ctx.beginPath(); ctx.arc(0, 0, 2 * u, 0, TAU); ctx.fill(); ctx.restore(); }
    function draw(t) {
      ctx.drawImage(boardImg, 0, 0, W, H);
      S.darts.forEach(function (d) { dart(d.x, d.y, d.seat, 1); });
      S.flights.forEach(function (f) { var e = f.t, x = f.from.x + (f.x - f.from.x) * e, y = f.from.y + (f.y - f.from.y) * e - Math.sin(e * Math.PI) * 60 * u, sc = 2.2 - e * 1.2; ctx.save(); ctx.globalAlpha = 0.95; dart(x, y, S.turn, sc); ctx.restore(); });
      if (aim && S.phase === 'aim') { var p = aimPos(), col = S.turn === 'a' ? [233, 120, 138] : [143, 211, 255]; ctx.strokeStyle = 'rgba(' + col + ',.95)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(p.x, p.y, 13 * u, 0, TAU); ctx.moveTo(p.x - 20 * u, p.y); ctx.lineTo(p.x + 20 * u, p.y); ctx.moveTo(p.x, p.y - 20 * u); ctx.lineTo(p.x, p.y + 20 * u); ctx.stroke(); ctx.strokeStyle = 'rgba(' + col + ',.3)'; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(aim.x, aim.y); ctx.lineTo(p.x, p.y); ctx.stroke(); ctx.setLineDash([]); }
      ps.forEach(function (q) { ctx.fillStyle = 'rgba(' + (q.g ? '255,220,140' : '255,240,180') + ',' + Math.max(0, q.l / q.m) + ')'; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, TAU); ctx.fill(); });
      // the scoreboard, whoever is up glowing
      ['a', 'b'].forEach(function (s, i) { var x = i ? W - 12 - 150 : 12, on = S.turn === s && !S.over, col = s === 'a' ? [233, 120, 138] : [143, 211, 255]; ctx.fillStyle = on ? 'rgba(' + col + ',.22)' : 'rgba(23,27,46,.92)'; rrect(x, 54, 150, 62, 14); ctx.fill(); ctx.strokeStyle = 'rgba(' + col + ',' + (on ? 0.95 : 0.3) + ')'; ctx.lineWidth = on ? 2.5 : 1.3; ctx.stroke();
        ctx.fillStyle = 'rgb(' + col + ')'; ctx.font = '600 12px -apple-system,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(nm[s].name.toUpperCase(), x + 12, 71); ctx.fillStyle = '#F2C879'; for (var l = 0; l < LEGS; l++) { ctx.beginPath(); ctx.arc(x + 138 - l * 14, 71, 4.5, 0, TAU); if (l < S.legs[s]) ctx.fill(); else { ctx.strokeStyle = 'rgba(242,200,121,.5)'; ctx.lineWidth = 1.2; ctx.stroke(); } }
        ctx.fillStyle = '#EDE8DC'; ctx.font = '700 28px Georgia,serif'; ctx.fillText(S.score[s], x + 12, 98); });
      // the three darts of this turn, the last throw
      ctx.textAlign = 'center'; for (var k = 0; k < 3; k++) { ctx.fillStyle = k < S.thrown ? (S.turn === 'a' ? '#E9788A' : '#8FD3FF') : 'rgba(255,255,255,.15)'; ctx.beginPath(); ctx.arc(W / 2 - 14 + k * 14, 70, 4.5, 0, TAU); ctx.fill(); }
      if (S.msgT > 0 && S.last) { ctx.globalAlpha = Math.min(1, S.msgT * 1.5); ctx.fillStyle = '#F2C879'; ctx.font = '700 ' + 22 * u + 'px Georgia,serif'; ctx.fillText(S.last, W / 2, by + R * 1.35); ctx.globalAlpha = 1; }
      else if (S.phase === 'aim' && !aim) { ctx.fillStyle = 'rgba(237,232,220,.8)'; ctx.font = 'italic ' + 16 * u + 'px Georgia,serif'; ctx.fillText(nm[S.turn].name + ': drag to aim, let go to throw', W / 2, by + R * 1.35); }
    }
    function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

    c.cv.style.touchAction = 'none';
    c.cv.addEventListener('pointerdown', function (e) { if (S.phase !== 'aim' || S.over) return; e.preventDefault(); try { c.cv.setPointerCapture(e.pointerId); } catch (x) {} var r = c.cv.getBoundingClientRect(); aim = { id: e.pointerId, x: e.clientX - r.left, y: e.clientY - r.top, still: 0, dx: 0, dy: 0 }; });
    c.cv.addEventListener('pointermove', function (e) { if (!aim || e.pointerId !== aim.id) return; var r = c.cv.getBoundingClientRect(), nx = e.clientX - r.left, ny = e.clientY - r.top; aim.dx += nx - aim.x; aim.dy += ny - aim.y; aim.x = nx; aim.y = ny; aim.still = Math.max(0, aim.still - 0.2); });
    var rel = function (e) { if (!aim || e.pointerId !== aim.id) return; var a = aim; aim = null; if (S.phase === 'aim' && e.type === 'pointerup') { aim = a; throwDart(); aim = null; } };
    c.cv.addEventListener('pointerup', rel); c.cv.addEventListener('pointercancel', function () { aim = null; });
    lay(); S = fresh(); status(); stop = K.loop(function (dt, t) { step(dt); draw(t); });
    return { stop: function () { if (stop) stop(); }, resize: function () { lay(); },
      peek: function () { return { S: function () { return S; }, step: step, score: function (dx, dy) { return score(dx, dy, R); }, R: function () { return R; }, bx: function () { return bx; }, by: function () { return by; }, throwAt: function (x, y) { aim = { x: x, y: y + 74 * u, still: 2, dx: 0, dy: 0 }; var w = wobble(clock); aim.x -= w.x; aim.y -= w.y; throwDart(); aim = null; } }; } };
  }

  root.CoupleDarts = { id: 'darts', title: 'Darts', blurb: 'Three-oh-one down to exactly zero.', music: null, make: make, score: score, ORDER: ORDER };
})(window);
