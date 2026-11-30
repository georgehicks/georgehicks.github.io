/* Couple Games — Darts (Duel room), rebuilt. Two games, both quick, both with three darts a turn:
     Two-oh-one: count down from 201 to exactly zero (any dart may finish; go below zero and the turn is a bust and the score goes back). When you are close, a hint says what to aim at.
     Around the Clock: hit 1, then 2, then 3, up to 10. Any part of the number counts; a double jumps you two, a treble three. Fastest round the clock wins. (New, about two minutes.)
   Aim: put a thumb down and drag; the crosshair floats above your thumb so you can see it, and it shakes. The shake swells and fades like a breath, and settles when you hold still, so the trick is the timing. Let go to throw.
   The board is a real one: 20 numbers, doubles on the outer ring, trebles on the inner, 25 and 50 in the middle. It sits in a pub with a chalkboard for the score, and calls out the big ones. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2, ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5], START = 201, LEGS = 1, ATC_TO = 10;
  var RB = 0.037, RO = 0.094, TI = 0.582, TO = 0.629, DI = 0.953;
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
    function lay() { c.size(); W = c.W; H = c.H; u = W / 393; R = Math.min(W * 0.43, H * 0.29); bx = W / 2; by = H * 0.46; paint(); }
    function paint() {
      var d = c.d, w = document.createElement('canvas'); w.width = Math.round(W * d); w.height = Math.round(H * d); var g = w.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      g.fillStyle = '#1a1210'; g.fillRect(0, 0, W, H); for (var x = 0; x < W; x += 34 * u) { var tone = (x / (34 * u)) % 2 ? '#2a1c14' : '#231812'; g.fillStyle = tone; g.fillRect(x, 0, 34 * u, H); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, 0, 2, H); g.fillStyle = 'rgba(255,200,140,.05)'; g.fillRect(x + 3, 0, 3, H); }
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, H * 0.9, W, H * 0.1); g.fillStyle = '#3a2418'; g.fillRect(0, H * 0.905, W, 5); g.fillStyle = 'rgba(255,255,255,.03)'; for (var i = 0; i < 40; i++) g.fillRect(Math.random() * W, Math.random() * H, 2, 14 + Math.random() * 40);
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

    function wobble(t) { var breath = 0.55 + 0.45 * Math.sin(t * 1.7), still = aim ? Math.max(0.45, 1 - aim.still * 0.5) : 1, A = 11 * u * breath * still * (1 + S.thrown * 0.1); return { x: Math.sin(t * 3.1) * A + Math.sin(t * 7.3) * A * 0.35, y: Math.cos(t * 2.3) * A + Math.cos(t * 5.9) * A * 0.35, A: A }; }
    function aimPos() { var w = wobble(clock); return { x: aim.x + w.x, y: aim.y - 74 * u + w.y }; }
    function throwDart() { var p = aimPos(), rx = p.x + (Math.random() - 0.5) * 3 * u, ry = p.y + (Math.random() - 0.5) * 3 * u; S.phase = 'fly'; S.flights.push({ x: rx, y: ry, t: 0, from: { x: W / 2 + (S.turn === 'a' ? -50 : 50) * u, y: H - 80 * u }, rot: Math.random() * 0.5 - 0.25 }); K.noise(0.08, 800, 3000, 0.4); }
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
    function next() { S.turn = S.turn === 'a' ? 'b' : 'a'; S.darts = []; S.thrown = 0; S.startScore = S.score[S.turn]; S.totalTurn = 0; S.phase = 'aim'; S.turns++; status(); }
    function legWin(w) {
      S.legs[w]++; S.phase = 'rest2'; S.rest = 99; K.chime([392, 523.25, 659.25, 783.99], 0.12, 'sine'); sparkle(bx, by); sparkle(bx, by); var l = w === 'a' ? 'b' : 'a', done = S.legs[w] >= LEGS; call(mode === 'atc' ? 'AROUND THE CLOCK!' : 'GAME SHOT!', 'rgb(' + COL[w] + ')');
      if (done) { S.over = true; K.bump('played'); for (var i = 0; i < 90; i++) ps.push({ x: Math.random() * W, y: H * 0.5, vx: (Math.random() - 0.5) * 300, vy: -(100 + Math.random() * 360), l: 2.4, m: 2.4, r: 2 + Math.random() * 3, g: 1 }); }
      setTimeout(function () { K.card(host, { title: nm[w].name + ' wins!', sub: mode === 'atc' ? nm[w].name + ' went round the clock in ' + (S.turns + 1) + ' turns.' : nm[w].name + ' checked out. ' + nm[l].name + ' had ' + S.score[l] + ' left.', color: 'rgb(' + COL[w] + ')', buttons: [{ label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, newMatch); } }, { label: 'Rematch', fn: newMatch }, { label: 'Other game', fn: menu }, { label: 'Home', quiet: 1, fn: api.close }] }); }, 1500);
    }
    function newMatch() { S = fresh(); ps = []; S.turn = Math.random() < 0.5 ? 'a' : 'b'; status(); }

    function step(dt) {
      clock += dt; if (S.msgT > 0) S.msgT -= dt; S.wob = Math.max(0, S.wob - dt * 3); if (announce) { announce.l -= dt; if (announce.l <= 0) announce = null; } if (aim) { aim.still = Math.min(2, aim.still + dt * (Math.hypot(aim.dx, aim.dy) < 2 ? 1 : -3)); aim.dx = aim.dy = 0; }
      S.flights = S.flights.filter(function (f) { f.t += dt / 0.28; if (f.t >= 1) { land(f); return false; } return true; });
      if (S.phase === 'rest') { S.rest -= dt; if (S.rest <= 0) next(); }
      ps = ps.filter(function (p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += 400 * dt; else { p.vx *= 0.94; p.vy *= 0.94; } return p.l > 0; });
    }
    function dart(x, y, seat, sc, rot, stuck) {
      var col = COL[seat]; ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
      if (stuck) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(2, 3, 3 * u, 0, TAU); ctx.fill(); }
      ctx.strokeStyle = '#cfd2dc'; ctx.lineWidth = 2.2 * u; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(3 * u * sc, 11 * u * sc); ctx.stroke(); ctx.strokeStyle = 'rgb(' + col + ')'; ctx.lineWidth = 4 * u; ctx.beginPath(); ctx.moveTo(3 * u * sc, 11 * u * sc); ctx.lineTo(5 * u * sc, 21 * u * sc); ctx.stroke();
      ctx.fillStyle = 'rgba(' + col + ',.95)'; ctx.beginPath(); ctx.moveTo(5 * u * sc, 21 * u * sc); ctx.lineTo(-3 * u * sc, 33 * u * sc); ctx.lineTo(2 * u * sc, 35 * u * sc); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(5 * u * sc, 21 * u * sc); ctx.lineTo(13 * u * sc, 33 * u * sc); ctx.lineTo(8 * u * sc, 35 * u * sc); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#1b1b24'; ctx.beginPath(); ctx.arc(0, 0, 1.6 * u, 0, TAU); ctx.fill(); ctx.restore();
    }
    function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function draw(t) {
      ctx.drawImage(wallImg, 0, 0, W, H); var wx = Math.sin(t * 40) * S.wob * 2.5 * u, wy = Math.cos(t * 33) * S.wob * 1.5 * u; ctx.save(); ctx.translate(wx, wy); ctx.drawImage(boardImg, 0, 0, W, H);
      S.darts.forEach(function (d) { dart(bx + d.x, by + d.y, d.seat, 1, d.rot, true); }); ctx.restore();
      S.flights.forEach(function (f) { var e = f.t, x = f.from.x + (f.x - f.from.x) * e, y = f.from.y + (f.y - f.from.y) * e - Math.sin(e * Math.PI) * 60 * u, sc = 2.2 - e * 1.2; ctx.save(); ctx.globalAlpha = 0.95; dart(x, y, S.turn, sc, f.rot * (1 - e), false); ctx.restore(); });
      if (aim && S.phase === 'aim') { var p = aimPos(), col = COL[S.turn], w0 = wobble(clock); ctx.strokeStyle = 'rgba(' + col + ',.95)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(p.x, p.y, 13 * u, 0, TAU); ctx.moveTo(p.x - 20 * u, p.y); ctx.lineTo(p.x + 20 * u, p.y); ctx.moveTo(p.x, p.y - 20 * u); ctx.lineTo(p.x, p.y + 20 * u); ctx.stroke(); ctx.strokeStyle = 'rgba(' + col + ',.35)'; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.arc(aim.x, aim.y - 74 * u, w0.A * 1.6 + 4, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(aim.x, aim.y); ctx.lineTo(p.x, p.y); ctx.stroke(); ctx.setLineDash([]); }
      ps.forEach(function (q) { ctx.fillStyle = 'rgba(' + (q.g ? '255,220,140' : '255,240,180') + ',' + Math.max(0, q.l / q.m) + ')'; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, TAU); ctx.fill(); });
      // the chalkboard: whoever is up has the lit frame
      ['a', 'b'].forEach(function (s, i) { var x = i ? W - 12 - 156 : 12, on = S.turn === s && !S.over, col = COL[s]; ctx.fillStyle = '#6a4a2a'; rrect(x - 3, 51, 162, 72, 10); ctx.fill(); ctx.fillStyle = '#1c2b25'; rrect(x, 54, 156, 66, 8); ctx.fill(); if (on) { ctx.strokeStyle = 'rgba(' + col + ',.95)'; ctx.lineWidth = 2.5; rrect(x - 3, 51, 162, 72, 10); ctx.stroke(); }
        ctx.fillStyle = 'rgb(' + col + ')'; ctx.font = 'italic 600 13px Georgia,serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(nm[s].name, x + 10, 70); ctx.fillStyle = '#F2C879'; for (var l = 0; l < LEGS; l++) { ctx.beginPath(); ctx.arc(x + 146 - l * 14, 70, 4.5, 0, TAU); if (l < S.legs[s]) ctx.fill(); }
        ctx.fillStyle = '#F4F1E8'; ctx.font = '700 ' + (mode === 'atc' ? 26 : 30) + 'px Georgia,serif'; if (mode === 'atc') { ctx.fillText('on ' + Math.min(S.tgt[s], ATC_TO), x + 10, 99); ctx.font = '11px -apple-system,sans-serif'; ctx.fillStyle = 'rgba(244,241,232,.6)'; ctx.fillText('to ' + ATC_TO, x + 94, 102); } else ctx.fillText(S.score[s], x + 10, 99); });
      ctx.textAlign = 'center'; for (var k = 0; k < 3; k++) { ctx.fillStyle = k < S.thrown ? 'rgb(' + COL[S.turn] + ')' : 'rgba(255,255,255,.15)'; ctx.beginPath(); ctx.arc(W / 2 - 14 + k * 14, 70, 4.5, 0, TAU); ctx.fill(); }
      if (mode === 'x01' && !S.over && S.phase === 'aim') { var hn = hint(S.score[S.turn]); if (hn) { ctx.fillStyle = 'rgba(155,232,181,.95)'; ctx.font = 'italic 600 ' + 13 * u + 'px Georgia,serif'; ctx.fillText(hn, W / 2, H - 14); } }
      if (S.msgT > 0 && S.last && !announce) { ctx.globalAlpha = Math.min(1, S.msgT * 1.5); ctx.fillStyle = '#F2C879'; ctx.font = '700 ' + 22 * u + 'px Georgia,serif'; ctx.fillText(S.last, W / 2, by + R * 1.38); ctx.globalAlpha = 1; }
      else if (S.phase === 'aim' && !aim && !announce) { ctx.fillStyle = 'rgba(237,232,220,.85)'; ctx.font = 'italic ' + 16 * u + 'px Georgia,serif'; ctx.fillText(nm[S.turn].name + ': drag to aim, let go to throw', W / 2, by + R * 1.38); }
      if (announce) { var a = announce, sc = 1 + Math.max(0, a.l - 1.5) * 0.4; ctx.save(); ctx.translate(W / 2, by + R * 1.36); ctx.scale(sc, sc); ctx.globalAlpha = Math.min(1, a.l * 2); ctx.fillStyle = 'rgba(14,17,32,.7)'; var tw = ctx.measureText(a.t).width; ctx.font = '700 ' + 24 * u + 'px Georgia,serif'; tw = ctx.measureText(a.t).width; rrect(-tw / 2 - 14, -22 * u, tw + 28, 38 * u, 10); ctx.fill(); ctx.fillStyle = a.c; ctx.textBaseline = 'middle'; ctx.fillText(a.t, 0, -3 * u); ctx.restore(); ctx.textBaseline = 'alphabetic'; }
      ctx.textBaseline = 'alphabetic';
    }
    c = null;
    function menu() { if (stop) { stop(); stop = null; } host.innerHTML = ''; var last = K.get('dt.mode', 'x01');
      K.picker(host, { title: 'Darts', sub: 'Three darts a turn. Two quick ways to play.', opts: [{ id: 'x01', title: 'Two-oh-one' + (last === 'x01' ? '  ·  last time' : ''), sub: 'Count down from 201 to exactly zero. Hints when you are close.' }, { id: 'atc', title: 'Around the Clock' + (last === 'atc' ? '  ·  last time' : ''), sub: 'Hit 1, then 2, up to 10. Doubles and trebles jump you ahead. About two minutes.' }] }, function (id) { mode = id; K.set('dt.mode', id); startGame(); }); }
    function startGame() {
      host.innerHTML = ''; c = K.canvas(host); ctx = c.ctx; lay(); S = fresh(); S.turn = Math.random() < 0.5 ? 'a' : 'b'; ps = []; announce = null; status(); c.cv.style.touchAction = 'none';
      c.cv.addEventListener('pointerdown', function (e) { if (S.phase !== 'aim' || S.over) return; e.preventDefault(); try { c.cv.setPointerCapture(e.pointerId); } catch (x) {} var r = c.cv.getBoundingClientRect(); aim = { id: e.pointerId, x: e.clientX - r.left, y: e.clientY - r.top, still: 0, dx: 0, dy: 0 }; });
      c.cv.addEventListener('pointermove', function (e) { if (!aim || e.pointerId !== aim.id) return; var r = c.cv.getBoundingClientRect(), nx = e.clientX - r.left, ny = e.clientY - r.top; aim.dx += nx - aim.x; aim.dy += ny - aim.y; aim.x = nx; aim.y = ny; aim.still = Math.max(0, aim.still - 0.2); });
      c.cv.addEventListener('pointerup', function (e) { if (!aim || e.pointerId !== aim.id) return; if (S.phase === 'aim') throwDart(); aim = null; }); c.cv.addEventListener('pointercancel', function () { aim = null; });
      stop = K.loop(function (dt, t) { step(dt); draw(t); });
    }
    menu();
    return { stop: function () { if (stop) stop(); }, resize: function () { if (c && S) lay(); },
      peek: function () { return { S: function () { return S; }, step: step, score: function (dx, dy) { return score(dx, dy, R); }, R: function () { return R; }, bx: function () { return bx; }, by: function () { return by; }, throwAt: function (x, y) { aim = { x: x, y: y + 74 * u, still: 2, dx: 0, dy: 0 }; var w = wobble(clock); aim.x -= w.x; aim.y -= w.y; throwDart(); aim = null; }, start: function (m) { mode = m; startGame(); }, hint: hint }; } };
  }

  root.CoupleDarts = { id: 'darts', title: 'Darts', blurb: 'Two-oh-one down to zero, or around the clock.', music: null, make: make, score: score, ORDER: ORDER, hint: hint,
    how: ['<b>Press and drag</b> to aim: the crosshair floats above your thumb and shakes like a held breath. It calms when you hold still. <b>Let go to throw.</b>', '<b>Two-oh-one:</b> count down to exactly zero, three darts a turn. Go below zero and you bust. A hint appears when you are close.', '<b>Around the Clock:</b> hit 1, then 2, up to 10. A double jumps two, a treble three.'] };
})(window);
