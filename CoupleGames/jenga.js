/* Couple Games — Block Tower (Duel room), rebuilt. A tower of wooden blocks, three to a row. Take turns pulling one block from below the top and putting it on top; the base gets thinner, the tower taller, and whoever makes it fall owes the favour.
   NEW: touch a block (without moving) and it tells you how risky pulling it is: SAFE, SHAKY or DEADLY. Rows that are already under stress show a coloured mark on the side, and the tower leans and wobbles as it gets nervous.
   To pull: touch a block and drag it DOWN, slowly (a quick yank shakes the whole tower down). It arcs up to the top by itself. You have fifteen seconds a turn; run out and the tower makes a pull for you.
   The tower is drawn as a cutaway with the three blocks of every row side by side (in a real tower every other row is turned a quarter turn, so the three blocks of those rows sit one behind another). The physics is a stability check: for each row,
   the weight of everything above it, measured across that row's own direction, must sit over the blocks that are left in it. A row left with only an edge block cannot hold; a row of two or three, or just the middle one, can. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2, START = 12, CLOCK = 15;
  var COL = { a: [233, 120, 138], b: [143, 211, 255] };

  // ----- the stability model (pure, so it can be tested) -----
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
    var nm = api.names, c = K.canvas(host), ctx = c.ctx, W = 0, H = 0, u = 1, bw = 60, bh = 24, bw0 = 60, bh0 = 24, bx0 = 0, base = 0, S = null, stop = null, drag = null, acc = 0, spr = [null, null], peekT = null;
    function lay() { c.size(); W = c.W; H = c.H; u = W / 393; bw0 = Math.min(W * 0.21, 84); bh0 = Math.min(26 * u, (H - 230) / 22); base = H - 96; fit(); sprites(); }
    function fit() { var rows = (S ? S.layers.length : START) + 2, sc = Math.min(1, (base - 150) / (rows * bh0)); bw = bw0 * sc; bh = bh0 * sc; bx0 = W / 2 - bw * 1.5; }
    function sprites() { // wood sprites: long grain for one row direction, end grain for the other
      [0, 1].forEach(function (par) { var cv = document.createElement('canvas'), d = c.d; cv.width = Math.round(bw0 * d); cv.height = Math.round(bh0 * d); var g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); var tone = par ? [176, 124, 72] : [200, 152, 98];
        var gr = g.createLinearGradient(0, 0, 0, bh0); gr.addColorStop(0, 'rgb(' + tone.map(function (v) { return Math.min(255, v + 26); }) + ')'); gr.addColorStop(0.5, 'rgb(' + tone + ')'); gr.addColorStop(1, 'rgb(' + tone.map(function (v) { return Math.round(v * 0.74); }) + ')'); g.fillStyle = gr; g.fillRect(0, 0, bw0, bh0);
        g.strokeStyle = 'rgba(90,52,22,.35)'; g.lineWidth = 1; if (!par) { for (var k = 0; k < 7; k++) { var yy = 2 + k * bh0 / 7; g.beginPath(); g.moveTo(0, yy); for (var x = 0; x <= bw0; x += 8) g.lineTo(x, yy + Math.sin(x * 0.3 + k * 2) * 0.9); g.stroke(); } } else { var cx = bw0 / 2, cy = bh0 / 2; for (var r = 2; r < bh0 * 0.5; r += 2.6) { g.beginPath(); g.ellipse(cx, cy, r * 1.6, r, 0, 0, TAU); g.stroke(); } }
        g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(0, 0, bw0, 2.4); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, bh0 - 3, bw0, 3); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(bw0 - 3, 0, 3, bh0); g.strokeStyle = 'rgba(50,28,10,.6)'; g.strokeRect(0.5, 0.5, bw0 - 1, bh0 - 1); spr[par] = cv; });
    }
    function fresh() { var layers = []; for (var i = 0; i < START; i++) layers.push([true, true, true]); return { layers: layers, turn: Math.random() < 0.5 ? 'a' : 'b', phase: 'pull', over: false, sway: 0, t: 0, flying: null, bricks: [], last: null, msg: '', msgT: 0, moves: 0, ps: [], shake: 0, clock: CLOCK, dust: [], lean: 0 }; }
    function status() { api.status(S.over ? '' : nm[S.turn].name + ' to pull  ·  ' + S.layers.length + ' rows'); }
    function ly(i) { return base - (i + 1) * bh; }
    function lx(k) { return bx0 + k * bw; }
    function blockAt(x, y) { for (var i = 0; i < S.layers.length; i++) { var yy = ly(i); if (y >= yy && y <= yy + bh) { var k = Math.floor((x - bx0) / bw); if (k >= 0 && k < 3 && S.layers[i][k]) return { i: i, k: k }; } } return null; }
    function riskNow() { return Math.max(0, Math.min(1, 1 - minMargin(S.layers) / 0.6)); }
    function riskOf(i, k) { var test = S.layers.map(function (r) { return r.slice(); }); test[i][k] = false; var mm = minMargin(test); return { mm: mm, label: mm < 0 ? 'DEADLY' : mm < 0.5 ? 'SHAKY' : 'SAFE', col: mm < 0 ? '#E9788A' : mm < 0.5 ? '#F2C879' : '#9BE8B5' }; }
    function tryPull(i, k, speed) {
      var r = riskOf(i, k), pen = Math.min(0.5, speed / 1100);
      if (r.mm < 0 || r.mm - pen < 0) return { ok: false, why: r.mm < 0 ? 'The row couldn’t hold.' : 'Too quick: it shook the tower down.' };
      S.layers[i][k] = false; return { ok: true, mm: r.mm };
    }
    function place(from) {
      var T = S.layers.length - 1, row = S.layers[T]; if (row.every(Boolean)) { S.layers.push([false, false, false]); T++; row = S.layers[T]; fit(); } var slot = row.indexOf(false); row[slot] = true; S.flying = { i: T, k: slot, t: 0, from: from }; K.thump(0.5, 200);
    }
    function pull(i, k, speed, from) {
      var r = tryPull(i, k, speed); S.last = S.turn; S.moves++; S.clock = CLOCK;
      if (!r.ok) { S.layers[i][k] = false; collapse(r.why); return; }
      K.thump(0.4, 170); K.blip(180, 0.07, 'triangle', 0.8); for (var d = 0; d < 6; d++) S.dust.push({ x: lx(k) + bw / 2, y: ly(i) + bh, vx: (Math.random() - 0.5) * 60, vy: Math.random() * 30, l: 0.7, m: 0.7, r: 3 * u }); place(from || { x: lx(k) + bw / 2, y: ly(i) + bh / 2, sc: 1 }); S.phase = 'settle'; S.t = 0;
      if (minMargin(S.layers) < 0) { setTimeout(function () { collapse('It leaned too far with that on top.'); }, 700); S.phase = 'doomed'; return; }
      setTimeout(function () { if (S.phase === 'settle') { S.turn = S.turn === 'a' ? 'b' : 'a'; S.phase = 'pull'; S.clock = CLOCK; status(); } }, 800);
    }
    function collapse(why) {
      if (S.over) return; S.over = true; S.phase = 'down'; S.t = 0; S.msg = why; S.msgT = 3; K.noise(1.3, 100, 1200, 1); K.thump(1, 70); S.shake = 1;
      var T = S.layers.length; S.bricks = []; S.layers.forEach(function (r, i) { r.forEach(function (p, k) { if (p) S.bricks.push({ x: lx(k) + bw / 2, y: ly(i) + bh / 2, vx: (k - 1) * (30 + Math.random() * 90) * u + (Math.random() - 0.5) * 80, vy: -Math.random() * 60 - i * 6, a: 0, vr: (Math.random() - 0.5) * 7, i: i }); }); });
      for (var d = 0; d < 40; d++) S.dust.push({ x: W / 2 + (Math.random() - 0.5) * bw * 3, y: base - Math.random() * bh * T * 0.8, vx: (Math.random() - 0.5) * 160, vy: -Math.random() * 60, l: 1.6, m: 1.6, r: (6 + Math.random() * 10) * u });
      var l = S.last, w = l === 'a' ? 'b' : 'a'; K.bump('played'); api.status(nm[l].name + ' toppled it');
      setTimeout(function () { K.card(host, { title: 'It fell!', sub: nm[l].name + ' brought it down. ' + why + ' ' + (T - 1) + ' rows high, ' + S.moves + ' pulls. ' + nm[w].name + ' wins.', color: 'rgb(' + COL[w] + ')', buttons: [{ label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, again); } }, { label: 'Build it again', fn: again }, { label: 'Home', quiet: 1, fn: api.close }] }); }, 2900);
    }
    function again() { var first = S.last === 'a' ? 'a' : 'b'; S = fresh(); S.turn = first; fit(); status(); }
    function autoPull() { var cand = []; S.layers.forEach(function (row, i) { if (pullable(S.layers, i)) row.forEach(function (p, k) { if (p) cand.push([i, k]); }); }); if (!cand.length) return; var pick = cand[K.ri(0, cand.length - 1)]; S.msg = 'Time’s up!'; S.msgT = 1.2; drag = null; pull(pick[0], pick[1], 200, null); }

    function step(dt) {
      fit(); S.t += dt; S.shake = Math.max(0, S.shake - dt * 2.5); if (S.msgT > 0) S.msgT -= dt; S.ps = S.ps.filter(function (p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; return p.l > 0; }); S.dust = S.dust.filter(function (p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.97; p.r += 5 * dt; return p.l > 0; });
      if (S.flying) { S.flying.t += dt * 1.9; if (S.flying.t >= 1) { S.flying = null; K.blip(260, 0.05, 'triangle', 0.7); } }
      var rk = S.over ? 0 : riskNow(); S.lean += ((rk * 0.012) - S.lean) * Math.min(1, dt * 3); var wob = rk * rk * 5 * u + (drag && drag.b ? Math.min(6, drag.speed / 160) * rk : 0); S.sway = Math.sin(S.t * 6.5) * wob;
      if (S.phase === 'pull' && !S.over && !drag) { S.clock -= dt; if (S.clock <= 0) autoPull(); }
      if (S.over) { S.bricks.forEach(function (b) { b.vy += 1700 * u * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vr * dt; var floor = base - 6; if (b.y > floor) { b.y = floor; b.vy *= -0.32; b.vx *= 0.7; b.vr *= 0.6; if (Math.abs(b.vy) > 80) K.thump(0.12, 220); } if (b.x < 14) { b.x = 14; b.vx = Math.abs(b.vx); } if (b.x > W - 14) { b.x = W - 14; b.vx = -Math.abs(b.vx); } }); }
    }
    function blockDraw(x, y, w, h, i, hi, a, tint) {
      ctx.save(); if (a) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(a); ctx.translate(-(x + w / 2), -(y + h / 2)); } ctx.drawImage(spr[i % 2], x, y, w, h);
      if (tint) { ctx.fillStyle = tint; ctx.fillRect(x, y, w, h); } if (hi) { ctx.strokeStyle = 'rgba(' + hi + ',.95)'; ctx.lineWidth = 2.5; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2); } ctx.restore();
    }
    function draw(t) {
      ctx.save(); if (S.shake > 0) ctx.translate((Math.random() - 0.5) * S.shake * 8, (Math.random() - 0.5) * S.shake * 8);
      var sk = ctx.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#13162f'); sk.addColorStop(0.7, '#3a2848'); sk.addColorStop(1, '#6a4050'); ctx.fillStyle = sk; ctx.fillRect(0, 0, W, H);
      var lamp = ctx.createRadialGradient(W / 2, base - bh * 8, 20, W / 2, base - bh * 6, Math.max(W, H) * 0.7); lamp.addColorStop(0, 'rgba(255,214,150,.22)'); lamp.addColorStop(1, 'rgba(0,0,0,.35)'); ctx.fillStyle = lamp; ctx.fillRect(0, 0, W, H);
      var tb = ctx.createLinearGradient(0, base, 0, H); tb.addColorStop(0, '#4a3322'); tb.addColorStop(1, '#2a1c12'); ctx.fillStyle = tb; ctx.fillRect(0, base, W, H - base); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(0, base, W, 3); for (var g = 0; g < 8; g++) { ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(0, base + 10 + g * 11, W, 1.5); }
      ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(W / 2, base + 5, bw * 1.9, 9, 0, 0, TAU); ctx.fill();
      var mg = margins(S.layers), T = S.layers.length;
      if (!S.over) { ctx.save(); ctx.translate(W / 2, base); ctx.rotate(S.lean * (S.last === 'a' ? 1 : -1)); ctx.translate(-W / 2, -base);
        S.layers.forEach(function (row, i) { var off = S.sway * (i / T); row.forEach(function (p, k) { if (!p) { if (i < T - 1) { ctx.fillStyle = 'rgba(8,6,12,.6)'; ctx.fillRect(lx(k) + off + 1, ly(i) + 1, bw - 2, bh - 2); } return; } if (S.flying && S.flying.i === i && S.flying.k === k) return; var x = lx(k) + off, y = ly(i);
            if (drag && drag.b && drag.b.i === i && drag.b.k === k) { var rk0 = riskOf(i, k); x += drag.dx * 0.15; y += Math.max(0, drag.dy) * 0.5; var sc = 1 + Math.max(0, drag.dy) * 0.003; ctx.save(); ctx.translate(x + bw / 2, y + bh / 2); ctx.scale(sc, sc); ctx.translate(-(x + bw / 2), -(y + bh / 2)); blockDraw(x, y, bw, bh, i, '242,200,121', 0, rk0.mm < 0 ? 'rgba(233,90,100,.25)' : null); ctx.restore(); return; }
            var hi = null; if (peekT && peekT.i === i && peekT.k === k) hi = '255,255,255'; blockDraw(x, y, bw, bh, i, hi); });
          // a mark on the side of a row that is under stress
          if (i < T - 1 && mg[i] < 0.65 && mg[i] > -5) { var col = mg[i] < 0.2 ? '#E9788A' : '#F2C879'; ctx.fillStyle = col; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5 + i); ctx.fillRect(bx0 - 9 * u + off, ly(i) + 2, 4 * u, bh - 4); ctx.fillRect(bx0 + bw * 3 + 5 * u + off, ly(i) + 2, 4 * u, bh - 4); ctx.globalAlpha = 1; } });
        ctx.restore(); }
      if (S.flying) { var f = S.flying, e = f.t, ee = e * e * (3 - 2 * e), tx = lx(f.k) + S.sway, ty = ly(f.i), fx = f.from.x - bw / 2, fy = f.from.y - bh / 2, x2 = fx + (tx - fx) * ee, arc = Math.sin(ee * Math.PI) * 70 * u, y2 = fy + (ty - fy) * ee - arc; blockDraw(x2, y2, bw, bh, f.i, '242,200,121', (1 - ee) * 0.4); }
      if (S.over) S.bricks.forEach(function (b) { blockDraw(b.x - bw / 2, b.y - bh / 2, bw, bh, b.i, null, b.a); });
      S.dust.forEach(function (p) { ctx.fillStyle = 'rgba(210,190,160,' + Math.max(0, p.l / (p.m || 0.7)) * 0.4 + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); });
      // who is up, the clock, and how nervous the tower is
      ['a', 'b'].forEach(function (s, i) { var x = i ? W - 12 - 118 : 12, on = !S.over && S.turn === s, col = COL[s]; ctx.fillStyle = on ? 'rgba(' + col + ',.25)' : 'rgba(23,27,46,.9)'; rr(x, 58, 118, 38, 19); ctx.fill(); ctx.strokeStyle = 'rgba(' + col + ',' + (on ? 0.95 : 0.35) + ')'; ctx.lineWidth = on ? 2.5 : 1.5; ctx.stroke(); ctx.fillStyle = 'rgb(' + col + ')'; ctx.beginPath(); ctx.arc(x + 19, 77, 8, 0, TAU); ctx.fill(); ctx.fillStyle = '#EDE8DC'; ctx.font = '600 14px -apple-system,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(nm[s].name, x + 34, 77); if (on && S.phase === 'pull') { ctx.strokeStyle = S.clock < 5 ? '#E9788A' : '#F2C879'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x + 19, 77, 12, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0, S.clock) / CLOCK); ctx.stroke(); } });
      if (!S.over) { var rk = riskNow(); ctx.fillStyle = 'rgba(14,17,32,.8)'; ctx.fillRect(W / 2 - 55, 108, 110, 8); ctx.fillStyle = rk < 0.4 ? '#9BE8B5' : rk < 0.75 ? '#F2C879' : '#E9788A'; ctx.fillRect(W / 2 - 55, 108, 110 * Math.max(0.05, rk), 8); ctx.fillStyle = 'rgba(237,232,220,.7)'; ctx.font = '11px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText('wobble', W / 2, 128); }
      // the risk read-out for a touched block
      var tb2 = drag && drag.b ? drag.b : peekT; if (tb2 && !S.over) { var rr0 = riskOf(tb2.i, tb2.k), px = lx(tb2.k) + bw / 2, py = ly(tb2.i) - 8 * u; ctx.fillStyle = 'rgba(14,17,32,.92)'; rr(px - 38, py - 24, 76, 22, 11); ctx.fill(); ctx.strokeStyle = rr0.col; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = rr0.col; ctx.font = '700 12px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(rr0.label, px, py - 13); ctx.textBaseline = 'alphabetic'; }
      if (S.phase === 'pull' && !drag && !peekT && !S.over) { ctx.fillStyle = 'rgba(237,232,220,.85)'; ctx.font = 'italic ' + 15 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(nm[S.turn].name + ': touch a block to check it, drag it down to pull', W / 2, H - 40); }
      if (S.msgT > 0) { ctx.fillStyle = '#F2C879'; ctx.font = '700 ' + 30 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.globalAlpha = Math.min(1, S.msgT); ctx.fillText(S.over ? 'It fell!' : S.msg, W / 2, H * 0.3); ctx.globalAlpha = 1; }
      ctx.restore();
    }
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function frame(dt, t) { acc += dt; var n = 0; while (acc >= 1 / 60 && n < 4) { step(1 / 60); acc -= 1 / 60; n++; } if (acc > 0.1) acc = 0; draw(t); }

    c.cv.style.touchAction = 'none';
    c.cv.addEventListener('pointerdown', function (e) { if (S.phase !== 'pull' || S.over) return; e.preventDefault(); var r = c.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, b = blockAt(x, y); if (!b) return; if (!pullable(S.layers, b.i)) { K.blip(180, 0.1, 'square', 0.7); S.msg = 'Not from the top'; S.msgT = 1; return; } try { c.cv.setPointerCapture(e.pointerId); } catch (z) {} drag = { id: e.pointerId, b: b, x0: x, y0: y, dx: 0, dy: 0, speed: 0, maxSpeed: 0, ts: [{ t: performance.now(), y: y }] }; peekT = b; K.tick(1); });
    c.cv.addEventListener('pointermove', function (e) { if (!drag || e.pointerId !== drag.id) return; var r = c.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, now = performance.now(); drag.dx = x - drag.x0; drag.dy = y - drag.y0; drag.ts.push({ t: now, y: y }); while (drag.ts.length > 2 && now - drag.ts[0].t > 160) drag.ts.shift(); var a = drag.ts[0], b = drag.ts[drag.ts.length - 1]; drag.speed = Math.abs(b.y - a.y) / Math.max(0.016, (b.t - a.t) / 1000); drag.maxSpeed = Math.max(drag.maxSpeed, drag.speed); });
    var up = function (e) { if (!drag || e.pointerId !== drag.id) return; var d = drag; drag = null; if (d.dy > 60) { peekT = null; pull(d.b.i, d.b.k, d.maxSpeed || d.speed, { x: lx(d.b.k) + bw / 2 + d.dx * 0.15, y: ly(d.b.i) + bh / 2 + d.dy * 0.5, sc: 1 }); } else { peekT = d.b; setTimeout(function () { if (peekT === d.b && !drag) peekT = null; }, 2200); } };
    c.cv.addEventListener('pointerup', up); c.cv.addEventListener('pointercancel', function () { drag = null; });
    lay(); S = fresh(); fit(); status(); stop = K.loop(frame);
    return { stop: function () { if (stop) stop(); }, resize: function () { lay(); },
      peek: function () { return { S: function () { return S; }, step: step, pull: pull, margins: function () { return margins(S.layers); }, risk: riskNow, riskOf: riskOf, pullable: function (i) { return pullable(S.layers, i); }, again: again, autoPull: autoPull }; } };
  }

  root.CoupleJenga = { id: 'jenga', title: 'Block Tower', blurb: 'Pull a block. Do not be the one it falls on.', music: null, make: make, margins: margins, minMargin: minMargin, pullable: pullable,
    how: ['Take turns pulling a block from below the top and stacking it on top. <b>Touch a block</b> first: it says <b>SAFE, SHAKY or DEADLY</b>.', '<b>Drag it down slowly</b> to pull. A quick yank shakes the tower down. Rows marked red or amber on the side are under stress.', 'You have fifteen seconds a turn. Whoever knocks it over owes the favour.'] };
})(window);
