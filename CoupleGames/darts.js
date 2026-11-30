/* Couple Games — Darts (Duel room), rebuilt. Two games, both quick, both with three darts a turn:
     Two-oh-one: count down from 201 to exactly zero (any dart may finish; go below zero and the turn is a bust and the score goes back). When you are close, a hint says what to aim at.
     Around the Clock: hit 1, then 2, then 3, up to 10. Any part of the number counts; a double jumps you two, a treble three. Fastest round the clock wins. (New, about two minutes.)
   Aim: swing and lock. A line sweeps across the board; tap to lock it where you want it. Then a second line sweeps up and down; tap to lock that. The dart lands where the two lines cross. The sweep is slow at the edges and quick through the middle, so the bull is the hardest place to stop and the timing is everything.
   The board is a real one: 20 numbers, doubles on the outer ring, trebles on the inner, 25 and 50 in the middle. It sits in a pub with a chalkboard for the score, and calls out the big ones. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2, ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5], START = 201, LEGS = 1, ATC_TO = 10;
  var RB = 0.055, RO = 0.125, TI = 0.55, TO = 0.66, DI = 0.9; // generous rings: the treble and double bands are about a tenth of the radius wide, the bull is easy to see
  var COL = { a: [233, 120, 138], b: [143, 211, 255] };
  function score(dx, dy, R) {
    var r = Math.hypot(dx, dy) / R; if (r > 1) return { pts: 0, label: 'miss' }; if (r <= RB) return { pts: 50, label: 'Bullseye', bull: 1 }; if (r <= RO) return { pts: 25, label: 'Outer bull', bull: 1 };
    var th = Math.atan2(dx, -dy), idx = Math.floor(((th + Math.PI / 20 + TAU) % TAU) / (TAU / 20)), n = ORDER[idx % 20], m = r >= DI ? 2 : r >= TI && r <= TO ? 3 : 1;
    return { pts: n * m, label: (m === 3 ? 'Treble ' : m === 2 ? 'Double ' : '') + n, n: n, m: m };
  }
  // what to aim at when you are within reach of finishing (any dart may finish)
  function one(r) { if (r === 50) return 'Bull'; if (r === 25) return 'Outer bull'; if (r >= 1 && r <= 20) return String(r); if (r <= 40 && r % 2 === 0) return 'Double ' + r / 2; if (r <= 60 && r % 3 === 0) return 'Treble ' + r / 3; return ''; }
  function hint(r) { if (r > 120 || r < 1) return ''; var o = one(r); if (o) return 'Need ' + r + ': ' + o; for (var d = 60; d >= 1; d--) { var a = one(d); if (a && r - d >= 1 && one(r - d)) return 'Need ' + r + ': ' + a + ', then ' + one(r - d); } return ''; }

  function make(host, api) {
    var nm = api.names, c = null, ctx = null, W = 0, H = 0, u = 1, bx = 0, by = 0, R = 100, boardImg = null, wallImg = null, stop = null, S = null, aim = null, ps = [], mode = 'x01', clock = 0, announce = null;
    function lay() { c.size(); W = c.W; H = c.H; u = W / 393; R = Math.min(W * 0.39, H * 0.27); bx = W / 2; by = H * 0.46; paint(); }
    function paint() {
      var d = c.d, w = document.createElement('canvas'); w.width = Math.round(W * d); w.height = Math.round(H * d); var g = w.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      g.fillStyle = '#1a1210'; g.fillRect(0, 0, W, H); for (var x = 0; x < W; x += 34 * u) { var tone = (x / (34 * u)) % 2 ? '#2a1c14' : '#231812'; g.fillStyle = tone; g.fillRect(x, 0, 34 * u, H); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, 0, 2, H); g.fillStyle = 'rgba(255,200,140,.05)'; g.fillRect(x + 3, 0, 3, H); }
      var fy = by + R * 1.3; g.fillStyle = '#4a2f1d'; g.fillRect(0, fy, W, H - fy); var fl = g.createLinearGradient(0, fy, 0, H); fl.addColorStop(0, 'rgba(0,0,0,.55)'); fl.addColorStop(1, 'rgba(0,0,0,.05)'); g.fillStyle = fl; g.fillRect(0, fy, W, H - fy); g.fillStyle = '#2a1a10'; g.fillRect(0, fy - 4, W, 6);
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (var pl = -8; pl <= 8; pl++) { g.beginPath(); g.moveTo(bx + pl * 14 * u, fy); g.lineTo(bx + pl * 90 * u, H); g.stroke(); } for (var ln = 1; ln < 6; ln++) { var yy = fy + (H - fy) * (ln * ln / 36); g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); }
      g.fillStyle = 'rgba(237,232,220,.55)'; g.fillRect(W * 0.18, H - 34 * u, W * 0.64, 4 * u); // the oche you throw from g.fillStyle = 'rgba(255,255,255,.03)'; for (var i = 0; i < 40; i++) g.fillRect(Math.random() * W, Math.random() * H, 2, 14 + Math.random() * 40);
      var lg = g.createRadialGradient(bx, by - R * 0.2, R * 0.4, bx, by, Math.max(W, H) * 0.75); lg.addColorStop(0, 'rgba(255,214,140,.30)'); lg.addColorStop(0.5, 'rgba(255,200,120,.08)'); lg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
      g.fillStyle = '#3a2f26'; g.fillRect(bx - 4 * u, 0, 8 * u, by - R * 1.4); g.fillStyle = '#6a5a4a'; g.beginPath(); g.moveTo(bx - 40 * u, by - R * 1.4); g.lineTo(bx + 40 * u, by - R * 1.4); g.lineTo(bx + 24 * u, by - R * 1.4 - 22 * u); g.lineTo(bx - 24 * u, by - R * 1.4 - 22 * u); g.closePath(); g.fill();
      wallImg = w;
      var b = document.createElement('canvas'); b.width = Math.round(W * d); b.height = Math.round(H * d); var h = b.getContext('2d'); h.setTransform(d, 0, 0, d, 0, 0);
      h.fillStyle = 'rgba(0,0,0,.5)'; h.beginPath(); h.arc(bx + 5, by + 9, R * 1.2, 0, TAU); h.fill(); h.fillStyle = '#4a2c1a'; h.beginPath(); h.arc(bx, by, R * 1.19, 0, TAU); h.fill(); var wg = h.createRadialGradient(bx - R * 0.4, by - R * 0.5, R * 0.2, bx, by, R * 1.2); wg.addColorStop(0, 'rgba(255,200,140,.25)'); wg.addColorStop(1, 'rgba(0,0,0,.2)'); h.fillStyle = wg; h.beginPath(); h.arc(bx, by, R * 1.19, 0, TAU); h.fill(); h.strokeStyle = '#1b110b'; h.lineWidth = 3; h.stroke();
      h.fillStyle = '#111'; h.beginPath(); h.arc(bx, by, R * 1.045, 0, TAU); h.fill();
      function ring(r0, r1, a0, a1, col) { h.fillStyle = col; h.beginPath(); h.arc(bx, by, r1 * R, a0, a1); h.arc(bx, by, r0 * R, a1, a0, true); h.closePath(); h.fill(); }
      for (var k = 0; k < 20; k++) { var a0 = -Math.PI / 2 - Math.PI / 20 + k * TAU / 20, a1 = a0 + TAU / 20, dark = k % 2 === 0, base = dark ? '#16161e' : '#efe6cc', col = dark ? '#c8283c' : '#1f8a52'; ring(RO, TI, a0, a1, base); ring(TI, TO, a0, a1, col); ring(TO, DI, a0, a1, base); ring(DI, 1, a0, a1, col); }
      ring(RB, RO, 0, TAU, '#1f8a52'); ring(0, RB, 0, TAU, '#c8283c'); h.strokeStyle = 'rgba(200,200,205,.8)'; h.lineWidth = 1; for (var j = 0; j < 20; j++) { var an = -Math.PI / 2 - Math.PI / 20 + j * TAU / 20; h.beginPath(); h.moveTo(bx + Math.cos(an) * RO * R, by + Math.sin(an) * RO * R); h.lineTo(bx + Math.cos(an) * R, by + Math.sin(an) * R); h.stroke(); }
      [RB, RO, TI, TO, DI, 1].forEach(function (r) { h.beginPath(); h.arc(bx, by, r * R, 0, TAU); h.stroke(); });
      var sh = h.createRadialGradient(bx - R * 0.45, by - R * 0.5, R * 0.1, bx, by, R * 1.1); sh.addColorStop(0, 'rgba(255,255,255,.14)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); h.fillStyle = sh; h.beginPath(); h.arc(bx, by, R, 0, TAU); h.fill();
      h.fillStyle = '#EDE8DC'; h.font = '700 ' + Math.max(12, R * 0.11) + 'px Georgia,serif'; h.textAlign = 'center'; h.textBaseline = 'middle'; for (var q = 0; q < 20; q++) { var ang = -Math.PI / 2 + q * TAU / 20; h.fillText(ORDER[q], bx + Math.cos(ang) * R * 1.09, by + Math.sin(ang) * R * 1.09); }
      boardImg = b;
    }
    function fresh() { return { score: { a: START, b: START }, tgt: { a: 1, b: 1 }, legs: { a: 0, b: 0 }, turn: 'a', darts: [], thrown: 0, startScore: START, phase: 'aim', last: '', rest: 0, over: false, flights: [], msgT: 0, totalTurn: 0, wob: 0, turns: 0 }; }
    function status() { api.status(mode === 'atc' ? nm.a.name + ' on ' + S.tgt.a + ' · ' + S.tgt.b + ' on ' + nm.b.name : nm.a.name + ' ' + S.score.a + '  ·  ' + S.score.b + ' ' + nm.b.name); }

    var WX = 2.1, WY = 2.5;
    function amp() { return R * 1.12; }
    function fresh2() { return { stage: 'x', ph: Math.random() * TAU, lx: null, ly: null, gap: 0.3 }; }
    function sweep() { return Math.sin(aim.ph) * amp(); }
    function lock() {
      if (!aim || S.phase !== 'aim' || S.over || aim.gap > 0) return;
      if (aim.stage === 'x') { aim.lx = bx + sweep(); aim.stage = 'y'; aim.ph = Math.random() * TAU; aim.gap = 0.25; K.tick(1.2); return; }
      aim.ly = by + sweep(); K.tick(1.5); throwDart(aim.lx, aim.ly); aim = null;
    }
    function throwDart(x, y) { var rx = x + (Math.random() - 0.5) * 2 * u, ry = y + (Math.random() - 0.5) * 2 * u; S.phase = 'fly'; S.flights.push({ x: rx, y: ry, t: 0, from: { x: W / 2 + (S.turn === 'a' ? -50 : 50) * u, y: H - 80 * u }, rot: Math.random() * 0.5 - 0.25 }); K.noise(0.08, 800, 3000, 0.4); }
    function call(text, col) { announce = { t: text, c: col || '#F2C879', l: 1.8 }; }
    function land(f) {
      var sc = score(f.x - bx, f.y - by, R); S.darts.push({ x: f.x - bx, y: f.y - by, seat: S.turn, rot: f.rot, pts: sc.pts }); S.thrown++; K.thump(0.5, 200); S.wob = 1; S.totalTurn += sc.pts; S.last = sc.label + (sc.pts ? ' = ' + sc.pts : ''); S.msgT = 1.6; K.noise(0.06, 1500, 5000, 0.3);
      if (sc.pts >= 50 || (sc.m === 3 && sc.n === 20)) { K.chime([659.25, 987.77, 1318.5], 0.07, 'triangle'); sparkle(f.x, f.y); call(sc.bull ? 'BULLSEYE!' : 'TREBLE TWENTY!'); } else if (sc.pts >= 40) K.chime([523.25, 783.99], 0.07, 'triangle'); else if (sc.m === 2 && mode === 'x01') K.blip(520, 0.06, 'triangle', 0.6);
      if (mode === 'atc') { var T = S.tgt[S.turn]; if (sc.n === T && !sc.bull) { S.tgt[S.turn] += sc.m; call(sc.m === 3 ? 'TREBLE! +3' : sc.m === 2 ? 'DOUBLE! +2' : 'On to ' + S.tgt[S.turn], 'rgb(' + COL[S.turn] + ')'); sparkle(f.x, f.y); K.chime([587.33, 880], 0.06, 'triangle'); if (S.tgt[S.turn] > ATC_TO) { legWin(S.turn); return; } } status(); if (S.thrown >= 3) endTurn(); else S.phase = 'aim'; return; }
      var rem = S.score[S.turn] - sc.pts; S.score[S.turn] = rem;
      if (rem === 0) { legWin(S.turn); return; } if (rem < 0) { bust(); return; }
      status(); if (S.thrown >= 3) endTurn(); else S.phase = 'aim';
    }
    function sparkle(x, y) { for (var i = 0; i < 24; i++) { var a = Math.random() * TAU, v = 60 + Math.random() * 180; ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0.8, m: 0.8, r: 2 + Math.random() * 2 }); } }
    function bust() { S.score[S.turn] = S.startScore; S.last = 'Bust. Score back to ' + S.startScore; S.msgT = 2; call('BUST', '#E9788A'); K.blip(200, 0.3, 'sawtooth', 1); status(); endTurn(); }
    function endTurn() { S.phase = 'rest'; S.rest = 1.5; if (mode === 'x01' && S.totalTurn >= 100 && S.score[S.turn] !== S.startScore) call(S.totalTurn === 180 ? 'ONE HUNDRED AND EIGHTY!' : S.totalTurn + '!', '#F2C879'); }
    function next() { S.turn = S.turn === 'a' ? 'b' : 'a'; S.darts = []; S.thrown = 0; S.startScore = S.score[S.turn]; S.totalTurn = 0; S.phase = 'aim'; S.turns++; status(); face(); }
    function face() { if (!api.faceSeat) return; var was = api.flipped; api.faceSeat(S.over ? null : S.turn); if (api.flipped !== was) { aim = null; ps = []; S.gapHold = 0.75; } }
    function legWin(w) {
      S.legs[w]++; S.phase = 'rest2'; S.rest = 99; K.chime([392, 523.25, 659.25, 783.99], 0.12, 'sine'); sparkle(bx, by); sparkle(bx, by); var l = w === 'a' ? 'b' : 'a', done = S.legs[w] >= LEGS; call(mode === 'atc' ? 'AROUND THE CLOCK!' : 'GAME SHOT!', 'rgb(' + COL[w] + ')');
      if (done) { S.over = true; if (api.faceSeat) api.faceSeat(w); K.bump('played'); for (var i = 0; i < 90; i++) ps.push({ x: Math.random() * W, y: H * 0.5, vx: (Math.random() - 0.5) * 300, vy: -(100 + Math.random() * 360), l: 2.4, m: 2.4, r: 2 + Math.random() * 3, g: 1 }); }
      setTimeout(function () { K.card(host, { title: nm[w].name + ' wins!', sub: mode === 'atc' ? nm[w].name + ' went round the clock in ' + (S.turns + 1) + ' turns.' : nm[w].name + ' checked out. ' + nm[l].name + ' had ' + S.score[l] + ' left.', color: 'rgb(' + COL[w] + ')', buttons: [{ label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, newMatch); } }, { label: 'Rematch', fn: newMatch }, { label: 'Other game', fn: menu }, { label: 'Home', quiet: 1, fn: api.close }] }); }, 1500);
    }
    function newMatch() { S = fresh(); ps = []; S.turn = Math.random() < 0.5 ? 'a' : 'b'; status(); face(); }

    function step(dt) {
      clock += dt; if (S.msgT > 0) S.msgT -= dt; S.wob = Math.max(0, S.wob - dt * 3); if (announce) { announce.l -= dt; if (announce.l <= 0) announce = null; } if (S.phase === 'aim' && !S.over && !aim) { aim = fresh2(); if (S.gapHold) { aim.gap = S.gapHold; S.gapHold = 0; } } if (aim && S.phase === 'aim') { aim.gap -= dt; aim.ph += dt * (aim.stage === 'x' ? WX : WY); }
      S.flights = S.flights.filter(function (f) { f.t += dt / 0.28; if (f.t >= 1) { land(f); return false; } return true; });
      if (S.phase === 'rest') { S.rest -= dt; if (S.rest <= 0) next(); }
      ps = ps.filter(function (p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += 400 * dt; else { p.vx *= 0.94; p.vy *= 0.94; } return p.l > 0; });
    }
    function dart(x, y, seat, sc, rot, stuck, roll, dx, dy) {
      // a dart in perspective: the tip is at (x, y); the back of the dart points (dx, dy) toward the viewer. Metal barrel with a lit edge, a coloured shaft, and four fins that spin and foreshorten.
      var col = COL[seat], k = u * sc, l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; var px = -dy, py = dx;
      function P(t, o) { o = o || 0; return [x + (dx * t + px * o) * k, y + (dy * t + py * o) * k]; }
      function seg(t0, t1, w, style, o) { var a = P(t0, o), b = P(t1, o); ctx.strokeStyle = style; ctx.lineWidth = w * k; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (stuck) { var so = 6 * k, sy = 8 * k, a0 = P(0), b0 = P(32); ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 5 * k; ctx.beginPath(); ctx.moveTo(a0[0] + so, a0[1] + sy); ctx.lineTo(b0[0] + so, b0[1] + sy); ctx.stroke(); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.arc(b0[0] + so, b0[1] + sy, 11 * k, 0, TAU); ctx.fill(); }
      else { var t0 = P(36), t1 = P(80); ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 6 * k; ctx.beginPath(); ctx.moveTo(t0[0], t0[1]); ctx.lineTo(t1[0], t1[1]); ctx.stroke(); }
      seg(0, 7, 1.5, '#e9ecf4'); seg(6, 21, 6.6, '#3d4152'); seg(6, 21, 5, '#8c92a6'); seg(6, 21, 2.2, '#f3f5fb', -1.3);
      ctx.strokeStyle = 'rgba(20,22,32,.55)'; ctx.lineWidth = 0.9 * k; [9, 12, 15, 18].forEach(function (t) { var a = P(t, -3.4), b = P(t, 3.4); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); });
      seg(21, 30, 2.8, 'rgb(' + col + ')'); seg(21, 30, 1, 'rgba(255,255,255,.45)', -0.7);
      var fins = []; for (var f = 0; f < 4; f++) { var phi = (roll || 0) + f * Math.PI / 2; fins.push({ phi: phi, depth: Math.sin(phi) }); } fins.sort(function (a, b) { return a.depth - b.depth; });
      fins.forEach(function (fn, idx) { var cx = Math.cos(fn.phi), sx = Math.sin(fn.phi), A = P(26), F = P(33, 0), B = P(38); F[0] += cx * 12 * k; F[1] += sx * 10 * k; var C = P(31); C[0] += cx * 3 * k; C[1] += sx * 3 * k;
        var lit = 0.72 + 0.28 * (0.5 + 0.5 * cx * 0.6 - 0.5 * sx * 0.4); ctx.fillStyle = 'rgba(' + col.map(function (v) { return Math.round(Math.min(255, v * lit + (idx % 2 ? 0 : 18))); }) + ',.96)'; ctx.strokeStyle = 'rgba(40,20,28,.5)'; ctx.lineWidth = 1 * k; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(C[0] + (F[0] - C[0]) * 0.55, C[1] + (F[1] - C[1]) * 0.55); ctx.lineTo(F[0], F[1]); ctx.lineTo(B[0], B[1]); ctx.closePath(); ctx.fill(); ctx.stroke(); });
      var hub = P(33); ctx.fillStyle = '#2a2d3b'; ctx.beginPath(); ctx.arc(hub[0], hub[1], 2.4 * k, 0, TAU); ctx.fill(); ctx.restore();
    }
    function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function draw(t) {
      ctx.drawImage(wallImg, 0, 0, W, H); var wx = Math.sin(t * 40) * S.wob * 2.5 * u, wy = Math.cos(t * 33) * S.wob * 1.5 * u; ctx.save(); ctx.translate(wx, wy); ctx.drawImage(boardImg, 0, 0, W, H);
      S.darts.forEach(function (d) { dart(bx + d.x, by + d.y, d.seat, 0.8, d.rot, true, d.rot * 25, Math.sin(d.rot * 1.5) * 0.5, 1); }); ctx.restore();
      S.flights.forEach(function (f) { var e = f.t, x = f.from.x + (f.x - f.from.x) * e, y = f.from.y + (f.y - f.from.y) * e - Math.sin(e * Math.PI) * 80 * u, sc = 3.4 - e * 2.6; ctx.save(); ctx.globalAlpha = 0.95; dart(x, y, S.turn, sc, f.rot * (1 - e), false, e * 14 + f.rot * 5, f.from.x - x, f.from.y - y + 40 * u); ctx.restore(); });
      if (aim && S.phase === 'aim' && !S.over) { var col = COL[S.turn], A = amp(), ex = aim.lx !== null ? aim.lx : bx + sweep(), ey = by + sweep();
        ctx.save(); ctx.shadowColor = 'rgb(' + col + ')'; ctx.shadowBlur = 10; ctx.lineWidth = 3; ctx.lineCap = 'round';
        if (aim.stage === 'x') { ctx.strokeStyle = 'rgba(' + col + ',.95)'; ctx.beginPath(); ctx.moveTo(ex, by - A); ctx.lineTo(ex, by + A); ctx.stroke(); ctx.fillStyle = 'rgb(' + col + ')'; ctx.beginPath(); ctx.moveTo(ex - 9 * u, by - A - 12 * u); ctx.lineTo(ex + 9 * u, by - A - 12 * u); ctx.lineTo(ex, by - A - 1); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(ex - 9 * u, by + A + 12 * u); ctx.lineTo(ex + 9 * u, by + A + 12 * u); ctx.lineTo(ex, by + A + 1); ctx.closePath(); ctx.fill(); }
        else { ctx.strokeStyle = 'rgba(242,200,121,.9)'; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(ex, by - A); ctx.lineTo(ex, by + A); ctx.stroke(); ctx.setLineDash([]); ctx.strokeStyle = 'rgba(' + col + ',.95)'; ctx.beginPath(); ctx.moveTo(bx - A, ey); ctx.lineTo(bx + A, ey); ctx.stroke(); ctx.fillStyle = 'rgb(' + col + ')'; ctx.beginPath(); ctx.moveTo(bx - A - 12 * u, ey - 9 * u); ctx.lineTo(bx - A - 12 * u, ey + 9 * u); ctx.lineTo(bx - A - 1, ey); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(bx + A + 12 * u, ey - 9 * u); ctx.lineTo(bx + A + 12 * u, ey + 9 * u); ctx.lineTo(bx + A + 1, ey); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ex, ey, 9 * u, 0, TAU); ctx.stroke(); }
        ctx.restore(); }
      ps.forEach(function (q) { ctx.fillStyle = 'rgba(' + (q.g ? '255,220,140' : '255,240,180') + ',' + Math.max(0, q.l / q.m) + ')'; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, TAU); ctx.fill(); });
      // the chalkboard: whoever is up has the lit frame
      ['a', 'b'].forEach(function (s, i) { var x = i ? W - 12 - 156 : 12, on = S.turn === s && !S.over, col = COL[s]; ctx.fillStyle = '#6a4a2a'; rrect(x - 3, 51, 162, 72, 10); ctx.fill(); ctx.fillStyle = '#1c2b25'; rrect(x, 54, 156, 66, 8); ctx.fill(); if (on) { ctx.strokeStyle = 'rgba(' + col + ',.95)'; ctx.lineWidth = 2.5; rrect(x - 3, 51, 162, 72, 10); ctx.stroke(); }
        ctx.fillStyle = 'rgb(' + col + ')'; ctx.font = 'italic 600 13px Georgia,serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(nm[s].name, x + 10, 70); ctx.fillStyle = '#F2C879'; for (var l = 0; l < LEGS; l++) { ctx.beginPath(); ctx.arc(x + 146 - l * 14, 70, 4.5, 0, TAU); if (l < S.legs[s]) ctx.fill(); }
        ctx.fillStyle = '#F4F1E8'; ctx.font = '700 ' + (mode === 'atc' ? 26 : 30) + 'px Georgia,serif'; if (mode === 'atc') { ctx.fillText('on ' + Math.min(S.tgt[s], ATC_TO), x + 10, 99); ctx.font = '11px -apple-system,sans-serif'; ctx.fillStyle = 'rgba(244,241,232,.6)'; ctx.fillText('to ' + ATC_TO, x + 94, 102); } else ctx.fillText(S.score[s], x + 10, 99); });
      ctx.textAlign = 'center'; for (var k = 0; k < 3; k++) { ctx.fillStyle = k < S.thrown ? 'rgb(' + COL[S.turn] + ')' : 'rgba(255,255,255,.15)'; ctx.beginPath(); ctx.arc(W / 2 - 14 + k * 14, 70, 4.5, 0, TAU); ctx.fill(); }
      if (mode === 'x01' && !S.over && S.phase === 'aim') { var hn = hint(S.score[S.turn]); if (hn) { ctx.fillStyle = 'rgba(155,232,181,.95)'; ctx.font = 'italic 600 ' + 13 * u + 'px Georgia,serif'; ctx.fillText(hn, W / 2, H - 14); } }
      if (S.msgT > 0 && S.last && !announce) { ctx.globalAlpha = Math.min(1, S.msgT * 1.5); ctx.fillStyle = '#F2C879'; ctx.font = '700 ' + 22 * u + 'px Georgia,serif'; ctx.fillText(S.last, W / 2, by + R * 1.38); ctx.globalAlpha = 1; }
      else if (S.phase === 'aim' && aim && !announce && S.thrown === 0 && S.turns < 2) { ctx.fillStyle = 'rgba(237,232,220,.9)'; ctx.font = 'italic ' + 16 * u + 'px Georgia,serif'; ctx.fillText(nm[S.turn].name + ': tap to lock ' + (aim.stage === 'x' ? 'across' : 'up and down'), W / 2, by + R * 1.38); }
      if (announce) { var a = announce, sc = 1 + Math.max(0, a.l - 1.5) * 0.4; ctx.save(); ctx.translate(W / 2, by + R * 1.36); ctx.scale(sc, sc); ctx.globalAlpha = Math.min(1, a.l * 2); ctx.fillStyle = 'rgba(14,17,32,.7)'; var tw = ctx.measureText(a.t).width; ctx.font = '700 ' + 24 * u + 'px Georgia,serif'; tw = ctx.measureText(a.t).width; rrect(-tw / 2 - 14, -22 * u, tw + 28, 38 * u, 10); ctx.fill(); ctx.fillStyle = a.c; ctx.textBaseline = 'middle'; ctx.fillText(a.t, 0, -3 * u); ctx.restore(); ctx.textBaseline = 'alphabetic'; }
      ctx.textBaseline = 'alphabetic';
    }
    c = null;
    function menu() { if (api.faceSeat) api.faceSeat(null); if (stop) { stop(); stop = null; } host.innerHTML = ''; var last = K.get('dt.mode', 'x01');
      K.picker(host, { title: 'Darts', sub: 'Three darts a turn. Two quick ways to play.', opts: [{ id: 'x01', title: 'Two-oh-one' + (last === 'x01' ? '  ·  last time' : ''), sub: 'Count down from 201 to exactly zero. Hints when you are close.' }, { id: 'atc', title: 'Around the Clock' + (last === 'atc' ? '  ·  last time' : ''), sub: 'Hit 1, then 2, up to 10. Doubles and trebles jump you ahead. About two minutes.' }] }, function (id) { mode = id; K.set('dt.mode', id); startGame(); }); }
    function startGame() {
      host.innerHTML = ''; c = K.canvas(host); ctx = c.ctx; lay(); S = fresh(); S.turn = Math.random() < 0.5 ? 'a' : 'b'; ps = []; announce = null; status(); face(); c.cv.style.touchAction = 'none';
      c.cv.addEventListener('pointerdown', function (e) { e.preventDefault(); if (api.busy && api.busy()) return; lock(); }); aim = null;
      stop = K.loop(function (dt, t) { step(dt); draw(t); });
    }
    menu();
    return { stop: function () { if (stop) stop(); }, resize: function () { if (c && S) lay(); },
      peek: function () { return { S: function () { return S; }, step: step, score: function (dx, dy) { return score(dx, dy, R); }, R: function () { return R; }, bx: function () { return bx; }, by: function () { return by; }, throwAt: function (x, y) { aim = null; throwDart(x, y); }, lock: lock, aim: function () { return aim; }, sweepPos: function () { return aim ? sweep() : null; }, start: function (m) { mode = m; startGame(); }, hint: hint }; } };
  }

  root.CoupleDarts = { id: 'darts', title: 'Darts', blurb: 'Two-oh-one down to zero, or around the clock.', music: null, make: make, score: score, ORDER: ORDER, hint: hint,
    how: ['<b>Swing and lock.</b> A line sweeps across the board: <b>tap</b> to lock it. A second line sweeps up and down: <b>tap</b> again. The dart lands where they cross. The middle is fast, so the bull is hard to stop on.', '<b>Two-oh-one:</b> count down to exactly zero, three darts a turn. Go below zero and you bust. A hint appears when you are close.', '<b>Around the Clock:</b> hit 1, then 2, up to 10. A double jumps two, a treble three.'] };
})(window);
