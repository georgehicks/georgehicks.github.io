/* Couple Games — Block Tower (Duel room). A tower of wooden blocks, three to a row. Take turns pulling one block out from below the top and placing it on top; the tower grows, the base gets thinner, and whoever
   makes it fall owes the favour. To pull: touch a block and drag it DOWN, slowly (a quick yank shakes the whole tower). Then it goes on top by itself.
   The tower is drawn as a cutaway with the three blocks of every row side by side (in a real tower every other row is turned a quarter turn, so the three blocks of those rows sit one behind another). The physics is a stability check:
   for each row, the weight of everything above it, measured across the row's own direction, must sit over the blocks that are left in it. A row left with only an edge block cannot hold; a row of two or three, or just the middle one, can.
   The more it leans on the edge of what is left, the more the tower wobbles, and the less margin you have for a quick hand. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2, START = 15;
  var COL = { a: [233, 120, 138], b: [143, 211, 255] };

  // ----- the stability model (pure, so it can be tested) -----
  // layers[i] = [bool, bool, bool] for slots at positions -1, 0, +1. A row's own direction alternates: even rows are arranged front to back, odd rows left to right.
  function margins(layers) {
    var out = [], T = layers.length - 1;
    for (var i = 0; i <= T; i++) {
      var present = []; layers[i].forEach(function (p, k) { if (p) present.push(k - 1); });
      if (!present.length) { out.push(-9); continue; }
      if (i === T) { out.push(9); continue; }
      var lo = Math.min.apply(null, present) - 0.5, hi = Math.max.apply(null, present) + 0.5, M = 0, sum = 0;
      for (var j = i + 1; j <= T; j++) { var n = 0, s = 0; layers[j].forEach(function (p, k) { if (p) { n++; s += k - 1; } }); M += n; if ((j % 2) === (i % 2)) sum += s; }
      var com = M ? sum / M : 0; out.push(Math.min(com - lo, hi - com));
    }
    return out;
  }
  function minMargin(layers) { var m = margins(layers); return m.reduce(function (a, b) { return Math.min(a, b); }, 9); }
  function pullable(layers, i) { var T = layers.length - 1, full = layers[T].every(Boolean); return i < (full ? T : T - 1); }

  function make(host, api) {
    var nm = api.names, c = K.canvas(host), ctx = c.ctx, W = 0, H = 0, u = 1, bw = 60, bh = 24, bw0 = 60, bh0 = 24, bx0 = 0, base = 0, S = null, stop = null, drag = null, speedS = [], acc = 0;
    function lay() { c.size(); W = c.W; H = c.H; u = W / 393; bw0 = Math.min(W * 0.21, 84); bh0 = Math.min(26 * u, (H - 230) / 22); base = H - 96; fit(); }
    // as the tower grows past the top of the screen, everything shrinks a little so it all stays in view
    function fit() { var rows = (S ? S.layers.length : START) + 2, sc = Math.min(1, (base - 150) / (rows * bh0)); bw = bw0 * sc; bh = bh0 * sc; bx0 = W / 2 - bw * 1.5; }
    function fresh() { var layers = []; for (var i = 0; i < START; i++) layers.push([true, true, true]); return { layers: layers, turn: Math.random() < 0.5 ? 'a' : 'b', phase: 'pull', over: false, sway: 0, t: 0, flying: null, bricks: [], last: null, msg: '', msgT: 0, moves: 0, ps: [], shake: 0 }; }
    function status() { api.status(S.over ? '' : nm[S.turn].name + ' to pull'); }
    function ly(i) { return base - (i + 1) * bh; }
    function lx(k) { return bx0 + k * bw; }
    function blockAt(x, y) { for (var i = 0; i < S.layers.length; i++) { var yy = ly(i); if (y >= yy && y <= yy + bh) { var k = Math.floor((x - bx0) / bw); if (k >= 0 && k < 3 && S.layers[i][k]) return { i: i, k: k }; } } return null; }

    function risk() { // how close the tower is to the edge right now, 0 (solid) to 1 (about to go)
      var mm = minMargin(S.layers); return Math.max(0, Math.min(1, 1 - mm / 0.6));
    }
    function tryPull(i, k, speed) {
      var test = S.layers.map(function (r) { return r.slice(); }); test[i][k] = false; var mm = minMargin(test), pen = Math.min(0.5, speed / 1100);
      if (mm < 0 || mm - pen < 0) return { ok: false, why: mm < 0 ? 'The row couldn’t hold.' : 'Too quick: it shook the tower down.' };
      S.layers[i][k] = false; return { ok: true, mm: mm };
    }
    function place() {
      var T = S.layers.length - 1, row = S.layers[T]; if (row.every(Boolean)) { S.layers.push([false, false, false]); T++; row = S.layers[T]; } var slot = row.indexOf(false); row[slot] = true; S.flying = { i: T, k: slot, t: 0 }; K.thump(0.5, 200);
    }
    function pull(i, k, speed) {
      var r = tryPull(i, k, speed); S.last = S.turn; S.moves++;
      if (!r.ok) { S.layers[i][k] = false; collapse(r.why); return; }
      K.thump(0.4, 170); K.blip(180, 0.07, 'triangle', 0.8); place(); S.phase = 'settle'; S.t = 0;
      if (minMargin(S.layers) < 0) { setTimeout(function () { collapse('It leaned too far with that on top.'); }, 650); S.phase = 'doomed'; return; }
      setTimeout(function () { if (S.phase === 'settle') { S.turn = S.turn === 'a' ? 'b' : 'a'; S.phase = 'pull'; status(); } }, 700);
    }
    function collapse(why) {
      if (S.over) return; S.over = true; S.phase = 'down'; S.t = 0; S.msg = why; S.msgT = 3; K.noise(1.2, 100, 1200, 1); K.thump(1, 70); S.shake = 1;
      var T = S.layers.length; S.bricks = []; S.layers.forEach(function (r, i) { r.forEach(function (p, k) { if (p) S.bricks.push({ x: lx(k) + bw / 2, y: ly(i) + bh / 2, vx: (k - 1) * (30 + Math.random() * 90) * u + (Math.random() - 0.5) * 80, vy: -Math.random() * 60 - i * 6, r: (Math.random() - 0.5) * 0.2, a: 0, vr: (Math.random() - 0.5) * 7, i: i }); }); });
      var l = S.last, w = l === 'a' ? 'b' : 'a'; K.bump('played'); api.status(nm[l].name + ' toppled it');
      setTimeout(function () { K.card(host, { title: 'It fell!', sub: nm[l].name + ' brought it down. ' + why + ' ' + (T - 1) + ' rows high, ' + S.moves + ' pulls. ' + nm[w].name + ' wins.', color: 'rgb(' + COL[w] + ')', buttons: [{ label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, again); } }, { label: 'Build it again', fn: again }, { label: 'Home', quiet: 1, fn: api.close }] }); }, 2900);
    }
    function again() { var first = S.last === 'a' ? 'a' : 'b'; S = fresh(); S.turn = first; status(); }

    function step(dt) {
      fit(); S.t += dt; S.shake = Math.max(0, S.shake - dt * 2.5); if (S.msgT > 0) S.msgT -= dt; S.ps = S.ps.filter(function (p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; return p.l > 0; });
      if (S.flying) { S.flying.t += dt * 2.4; if (S.flying.t >= 1) S.flying = null; }
      var rk = S.over ? 0 : risk(), wob = rk * rk * 5 * u + (drag && drag.b ? Math.min(6, drag.speed / 160) * rk : 0); S.sway = Math.sin(S.t * 6.5) * wob;
      if (S.over) { S.bricks.forEach(function (b) { b.vy += 1700 * u * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vr * dt; var floor = base - 6; if (b.y > floor) { b.y = floor; b.vy *= -0.32; b.vx *= 0.7; b.vr *= 0.6; if (Math.abs(b.vy) > 80) K.thump(0.12, 220); } if (b.x < 14) { b.x = 14; b.vx = Math.abs(b.vx); } if (b.x > W - 14) { b.x = W - 14; b.vx = -Math.abs(b.vx); } }); }
    }
    function blockDraw(x, y, w, h, i, hi, a) {
      var even = i % 2 === 0, tone = even ? [196, 150, 96] : [176, 126, 74], col = 'rgb(' + tone + ')'; ctx.save(); if (a) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(a); ctx.translate(-(x + w / 2), -(y + h / 2)); }
      ctx.fillStyle = col; ctx.fillRect(x + 1, y + 1, w - 2, h - 2); ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(x + 1, y + 1, w - 2, 3); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(x + 1, y + h - 4, w - 2, 3);
      ctx.strokeStyle = 'rgba(80,48,20,.45)'; ctx.lineWidth = 1; if (even) { for (var g = 1; g < 4; g++) { ctx.beginPath(); ctx.moveTo(x + 3, y + g * h / 4); ctx.lineTo(x + w - 3, y + g * h / 4 + (g % 2 ? 1 : -1)); ctx.stroke(); } } else { ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, h * 0.3, 0, TAU); ctx.moveTo(x + w / 2 + h * 0.16, y + h / 2); ctx.arc(x + w / 2, y + h / 2, h * 0.16, 0, TAU); ctx.stroke(); }
      if (hi) { ctx.strokeStyle = 'rgba(' + hi + ',.95)'; ctx.lineWidth = 2.5; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2); } ctx.restore();
    }
    function draw(t) {
      ctx.save(); if (S.shake > 0) ctx.translate((Math.random() - 0.5) * S.shake * 8, (Math.random() - 0.5) * S.shake * 8);
      var sk = ctx.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#12152e'); sk.addColorStop(1, '#2a2040'); ctx.fillStyle = sk; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#3a2c20'; ctx.fillRect(0, base, W, H - base); ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(0, base, W, 3); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(W / 2, base + 4, bw * 1.9, 8, 0, 0, TAU); ctx.fill();
      var mg = margins(S.layers);
      if (!S.over) S.layers.forEach(function (row, i) { var off = S.sway * (i / S.layers.length); row.forEach(function (p, k) { if (!p) return; if (S.flying && S.flying.i === i && S.flying.k === k) return; var x = lx(k) + off, y = ly(i), hi = null, d = drag; if (d && d.b && d.b.i === i && d.b.k === k) { x += d.dx * 0.15; y += Math.max(0, d.dy) * 0.5; var sc = 1 + Math.max(0, d.dy) * 0.003; ctx.save(); ctx.translate(x + bw / 2, y + bh / 2); ctx.scale(sc, sc); ctx.translate(-(x + bw / 2), -(y + bh / 2)); blockDraw(x, y, bw, bh, i, '242,200,121'); ctx.restore(); return; } if (S.phase === 'pull' && pullable(S.layers, i) && false) hi = null; blockDraw(x, y, bw, bh, i, hi); });
        // slots that were emptied, drawn as dark gaps
        row.forEach(function (p, k) { if (!p && i < S.layers.length - 1) { ctx.fillStyle = 'rgba(8,8,16,.55)'; ctx.fillRect(lx(k) + off + 1, ly(i) + 1, bw - 2, bh - 2); } }); });
      if (S.flying) { var f = S.flying, e = f.t, x = lx(f.k) + (S.sway), y = ly(f.i) - (1 - e) * 90 * u * Math.sin(e * Math.PI * 0.5 + 0.3); blockDraw(x, y, bw, bh, f.i, '242,200,121'); }
      if (S.over) S.bricks.forEach(function (b) { blockDraw(b.x - bw / 2, b.y - bh / 2, bw, bh, b.i, null, b.a); });
      S.ps.forEach(function (p) { ctx.fillStyle = 'rgba(255,230,170,' + Math.max(0, p.l * 2) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, TAU); ctx.fill(); });
      // whose turn, and how nervous the tower is
      ['a', 'b'].forEach(function (s, i) { var x = i ? W - 12 - 118 : 12, on = !S.over && S.turn === s, col = COL[s]; ctx.fillStyle = on ? 'rgba(' + col + ',.25)' : 'rgba(23,27,46,.9)'; rr(x, 58, 118, 38, 19); ctx.fill(); ctx.strokeStyle = 'rgba(' + col + ',' + (on ? 0.95 : 0.35) + ')'; ctx.lineWidth = on ? 2.5 : 1.5; ctx.stroke(); ctx.fillStyle = 'rgb(' + col + ')'; ctx.beginPath(); ctx.arc(x + 19, 77, 8, 0, TAU); ctx.fill(); ctx.fillStyle = '#EDE8DC'; ctx.font = '600 14px -apple-system,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(nm[s].name, x + 34, 77); });
      if (!S.over) { var rk = risk(); ctx.fillStyle = 'rgba(14,17,32,.8)'; ctx.fillRect(W / 2 - 55, 108, 110, 8); ctx.fillStyle = rk < 0.4 ? '#9BE8B5' : rk < 0.75 ? '#F2C879' : '#E9788A'; ctx.fillRect(W / 2 - 55, 108, 110 * Math.max(0.05, rk), 8); ctx.fillStyle = 'rgba(237,232,220,.7)'; ctx.font = '11px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('wobble', W / 2, 128); }
      if (S.phase === 'pull' && !drag && !S.over) { ctx.fillStyle = 'rgba(237,232,220,.85)'; ctx.font = 'italic ' + 15 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(nm[S.turn].name + ': drag a block down, slowly', W / 2, H - 40); }
      if (S.msgT > 0 && S.over) { ctx.fillStyle = '#F2C879'; ctx.font = '700 ' + 30 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText('It fell!', W / 2, H * 0.3); }
      ctx.restore();
    }
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function frame(dt, t) { acc += dt; var n = 0; while (acc >= 1 / 60 && n < 4) { step(1 / 60); acc -= 1 / 60; n++; } if (acc > 0.1) acc = 0; draw(t); }

    c.cv.style.touchAction = 'none';
    c.cv.addEventListener('pointerdown', function (e) { if (S.phase !== 'pull' || S.over) return; e.preventDefault(); var r = c.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, b = blockAt(x, y); if (!b) return; if (!pullable(S.layers, b.i)) { K.blip(180, 0.1, 'square', 0.7); S.msg = 'Not from the top'; return; } try { c.cv.setPointerCapture(e.pointerId); } catch (z) {} drag = { id: e.pointerId, b: b, x0: x, y0: y, dx: 0, dy: 0, speed: 0, ts: [{ t: performance.now(), y: y }] }; K.tick(1); });
    c.cv.addEventListener('pointermove', function (e) { if (!drag || e.pointerId !== drag.id) return; var r = c.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, now = performance.now(); drag.dx = x - drag.x0; drag.dy = y - drag.y0; drag.ts.push({ t: now, y: y }); while (drag.ts.length > 2 && now - drag.ts[0].t > 160) drag.ts.shift(); var a = drag.ts[0], b = drag.ts[drag.ts.length - 1]; drag.speed = Math.abs(b.y - a.y) / Math.max(0.016, (b.t - a.t) / 1000); drag.maxSpeed = Math.max(drag.maxSpeed || 0, drag.speed); });
    var up = function (e) { if (!drag || e.pointerId !== drag.id) return; var d = drag; drag = null; if (d.dy > 60) pull(d.b.i, d.b.k, d.maxSpeed || d.speed); };
    c.cv.addEventListener('pointerup', up); c.cv.addEventListener('pointercancel', function () { drag = null; });
    lay(); S = fresh(); status(); stop = K.loop(frame);
    return { stop: function () { if (stop) stop(); }, resize: function () { lay(); },
      peek: function () { return { S: function () { return S; }, step: step, pull: pull, margins: function () { return margins(S.layers); }, risk: risk, pullable: function (i) { return pullable(S.layers, i); }, again: again }; } };
  }

  root.CoupleJenga = { id: 'jenga', title: 'Block Tower', blurb: 'Pull a block. Do not be the one it falls on.', music: null, make: make, margins: margins, minMargin: minMargin, pullable: pullable };
})(window);
