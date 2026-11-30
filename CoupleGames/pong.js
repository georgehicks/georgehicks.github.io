/* Couple Games — Ping Pong (Duel room). A table between you, a paddle at each end, a thumb each. Slide your thumb along your end of the screen and your paddle follows; hit the ball with the edge of
   the paddle to send it across at an angle (and the paddle's own movement adds spin). The ball gets faster each rally. First to seven. Or play Rally: no scores, you are on the same side, and the only
   question is how many returns you can keep going before it gets away. Rose is the top paddle, Sky the bottom. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2, TARGET = 7;

  function make(host, api) {
    var nm = api.names, c = null, ctx = null, W = 0, H = 0, u = 1, mode = null, S = null, stop = null, tableImg = null, acc = 0, seats = null;
    var PY = {};

    function lay() { c.size(); W = c.W; H = c.H; u = W / 393; PY.a = 64 * u + 20; PY.b = H - 64 * u - 20; paint(); }
    function paint() {
      var d = c.d, b = document.createElement('canvas'); b.width = Math.round(W * d); b.height = Math.round(H * d); var g = b.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      g.fillStyle = '#080A18'; g.fillRect(0, 0, W, H); var tg = g.createLinearGradient(0, 0, 0, H); tg.addColorStop(0, '#1e4a7a'); tg.addColorStop(0.5, '#256096'); tg.addColorStop(1, '#1e4a7a'); g.fillStyle = tg; rr(g, 14 * u, 62, W - 28 * u, H - 74, 14); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; rr(g, 20 * u, 68, W - 40 * u, H - 86, 10); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2, 68); g.lineTo(W / 2, H - 18); g.stroke(); g.setLineDash([8, 8]); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(20 * u, H / 2 + 31); g.lineTo(W - 20 * u, H / 2 + 31); g.stroke(); g.setLineDash([]);
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(14 * u, H / 2 + 28, W - 28 * u, 7); tableImg = b;
    }
    function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

    function fresh(m) { return { mode: m, score: { a: 0, b: 0 }, p: { a: { x: W / 2, tx: W / 2, v: 0 }, b: { x: W / 2, tx: W / 2, v: 0 } }, ball: null, serve: Math.random() < 0.5 ? 'a' : 'b', phase: 'serve', t: 1.2, rally: 0, best: 0, trail: [], ps: [], flash: 0, shake: 0, over: false, speed: 0, pw: 40 * u, msg: '' }; }
    function launch() { var s = S.serve, dir = s === 'a' ? 1 : -1; S.ball = { x: W / 2 + (Math.random() - 0.5) * 60 * u, y: H / 2, vx: (Math.random() - 0.5) * 120 * u, vy: dir * 250 * u, r: 9 * u, hitBy: null }; S.speed = 250 * u; S.phase = 'play'; S.rally = 0; S.trail = []; }
    function boom(x, y, col, n) { for (var i = 0; i < n; i++) { var a = Math.random() * TAU, v = 40 + Math.random() * 200 * u; S.ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0.5 + Math.random() * 0.4, m: 0.9, c: col, r: 1.5 + Math.random() * 2.5 }); } }

    function step(dt) {
      if (S.over) { S.ps = S.ps.filter(function (p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; return p.l > 0; }); return; }
      S.flash = Math.max(0, S.flash - dt * 3); S.shake = Math.max(0, S.shake - dt * 4);
      ['a', 'b'].forEach(function (s) { var p = S.p[s], old = p.x, k = Math.min(1, dt * 26); p.x += (p.tx - p.x) * k; p.x = Math.max(S.pw + 22 * u, Math.min(W - S.pw - 22 * u, p.x)); p.v = (p.x - old) / Math.max(dt, 1e-3); });
      if (S.phase === 'serve') { S.t -= dt; if (S.t <= 0) launch(); S.ps = S.ps.filter(function (p) { p.l -= dt; return p.l > 0; }); return; }
      var b = S.ball; S.trail.push([b.x, b.y]); if (S.trail.length > 14) S.trail.shift();
      b.x += b.vx * dt; b.y += b.vy * dt; var lo = 28 * u, hi = W - 28 * u; if (b.x < lo + b.r) { b.x = lo + b.r; b.vx = Math.abs(b.vx); K.blip(500, 0.03, 'square', 0.5); } if (b.x > hi - b.r) { b.x = hi - b.r; b.vx = -Math.abs(b.vx); K.blip(500, 0.03, 'square', 0.5); }
      ['a', 'b'].forEach(function (s) {
        var p = S.p[s], py = PY[s], dir = s === 'a' ? 1 : -1; if (b.vy * dir > 0) return; // only when moving toward this paddle
        if (Math.abs(b.y - py) < 12 * u + b.r && Math.abs(b.x - p.x) < S.pw + b.r) {
          var off = (b.x - p.x) / S.pw; S.speed = Math.min(S.speed * 1.055, 640 * u); b.vy = dir * Math.sqrt(Math.max(1, S.speed * S.speed - b.vx * b.vx)); b.vx = off * 300 * u + p.v * 0.35; var sp = Math.hypot(b.vx, b.vy), cap = S.speed * 1.25; if (sp > cap) { b.vx *= cap / sp; b.vy *= cap / sp; }
          if (Math.abs(b.vy) < S.speed * 0.55) b.vy = dir * S.speed * 0.55; b.y = py + dir * (12 * u + b.r); b.hitBy = s; S.rally++; S.best = Math.max(S.best, S.rally); boom(b.x, b.y, s === 'a' ? [233, 120, 138] : [143, 211, 255], 8); K.blip(660 + Math.min(500, S.rally * 14), 0.05, 'triangle', 0.9);
        }
      });
      if (b.y < PY.a - 40 * u || b.y > PY.b + 40 * u) { // it got past
        var loser = b.y < PY.a - 40 * u ? 'a' : 'b'; miss(loser);
      }
      S.ps = S.ps.filter(function (p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.95; p.vy *= 0.95; return p.l > 0; });
    }
    function miss(loser) {
      var winner = loser === 'a' ? 'b' : 'a'; S.shake = 1; S.flash = 1; K.thump(1, 90); boom(S.ball.x, S.ball.y, [255, 230, 160], 26);
      if (S.mode === 'rally') { S.over = true; K.bump('played'); api.status('Rally of ' + S.rally); K.chime(S.rally >= 20 ? [523.25, 659.25, 783.99, 1046.5] : [392, 330], 0.14, 'sine');
        K.card(host, { title: S.rally + ' returns', sub: S.rally >= 30 ? 'That’s a proper rally. You’re in perfect rhythm.' : S.rally >= 12 ? 'A lovely long rally. The ball only got away at the end.' : 'It got away. The next one will go longer.', stars: S.rally >= 30 ? 3 : S.rally >= 12 ? 2 : 1, color: '#F2C879', delay: 0.5, buttons: [{ label: 'Again', pri: 1, fn: function () { go('rally'); } }, { label: 'Play for points', fn: function () { go('duel'); } }, { label: 'Home', quiet: 1, fn: api.close }] }); return; }
      S.score[winner]++; S.serve = loser; S.ball = null; S.phase = 'serve'; S.t = 1.3; S.rally = 0; K.chime([523.25, 783.99], 0.07, 'triangle'); status();
      if (S.score[winner] >= TARGET) { S.over = true; K.bump('played'); K.chime([392, 523.25, 659.25, 783.99, 1046.5], 0.13, 'sine'); for (var i = 0; i < 80; i++) S.ps.push({ x: Math.random() * W, y: -Math.random() * 200, vx: (Math.random() - 0.5) * 80, vy: 60 + Math.random() * 160, l: 3, m: 3, c: i % 3 === 0 ? [242, 200, 121] : winner === 'a' ? [233, 120, 138] : [143, 211, 255], r: 4 + Math.random() * 5 });
        var l2 = winner === 'a' ? 'b' : 'a'; K.card(host, { title: nm[winner].name + ' wins!', sub: nm[winner].name + ' ' + S.score[winner] + ', ' + nm[l2].name + ' ' + S.score[l2] + '. A very clean game.', color: winner === 'a' ? '#E9788A' : '#8FD3FF', delay: 1.4, buttons: [{ label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, winner, nm, function () { go('duel'); }); } }, { label: 'Rematch', fn: function () { go('duel'); } }, { label: 'Rally together', fn: function () { go('rally'); } }, { label: 'Home', quiet: 1, fn: api.close }] }); }
    }
    function status() { api.status(S.mode === 'rally' ? 'Rally ' + S.rally : nm.a.name + ' ' + S.score.a + ' · ' + S.score.b + ' ' + nm.b.name); }

    function draw(t) {
      ctx.save(); if (S.shake > 0) ctx.translate((Math.random() - 0.5) * S.shake * 8, (Math.random() - 0.5) * S.shake * 8); ctx.drawImage(tableImg, 0, 0, W, H);
      // big faint scores, each the right way up for its player
      if (S.mode === 'duel') { ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 ' + 110 * u + 'px Georgia,serif'; ctx.fillStyle = 'rgba(233,120,138,.2)'; ctx.save(); ctx.translate(W / 2, H * 0.27); ctx.rotate(Math.PI); ctx.fillText(S.score.a, 0, 0); ctx.restore(); ctx.fillStyle = 'rgba(143,211,255,.2)'; ctx.fillText(S.score.b, W / 2, H * 0.73); }
      else { ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 ' + 120 * u + 'px Georgia,serif'; ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillText(S.rally, W / 2, H * 0.73); ctx.save(); ctx.translate(W / 2, H * 0.27); ctx.rotate(Math.PI); ctx.fillText(S.rally, 0, 0); ctx.restore(); }
      ['a', 'b'].forEach(function (s) { var p = S.p[s], y = PY[s], col = s === 'a' ? [233, 120, 138] : [143, 211, 255]; var g = ctx.createRadialGradient(p.x, y, 4, p.x, y, S.pw * 1.4); g.addColorStop(0, 'rgba(' + col + ',.4)'); g.addColorStop(1, 'rgba(' + col + ',0)'); ctx.fillStyle = g; ctx.fillRect(p.x - S.pw * 1.5, y - S.pw, S.pw * 3, S.pw * 2);
        ctx.fillStyle = 'rgb(' + col + ')'; rr(ctx, p.x - S.pw, y - 7 * u, S.pw * 2, 14 * u, 7 * u); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(p.x - S.pw + 6, y - (s === 'a' ? -1 : 5) * u, S.pw * 2 - 12, 3 * u); });
      if (S.ball) { var b = S.ball; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(b.x + 4, b.y + 8, b.r, b.r * 0.6, 0, 0, TAU); ctx.fill(); S.trail.forEach(function (q, i) { ctx.fillStyle = 'rgba(255,240,200,' + i / S.trail.length * 0.35 + ')'; ctx.beginPath(); ctx.arc(q[0], q[1], b.r * (0.4 + i / S.trail.length * 0.5), 0, TAU); ctx.fill(); });
        var g2 = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, 1, b.x, b.y, b.r); g2.addColorStop(0, '#fff'); g2.addColorStop(1, '#f2d28a'); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill(); }
      S.ps.forEach(function (p) { var al = Math.max(0, p.l / p.m); ctx.fillStyle = 'rgba(' + p.c + ',' + al + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); });
      if (S.phase === 'serve' && !S.over) { ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.font = 'italic ' + 22 * u + 'px Georgia,serif'; ctx.fillText(Math.ceil(S.t) > 1 || S.mode === 'rally' ? 'Slide your thumb along your end' : 'Ready…', W / 2, H / 2); }
      ctx.restore();
    }
    function frame(dt, t) { acc += dt; var n = 0; while (acc >= 1 / 120 && n < 8) { step(1 / 120); acc -= 1 / 120; n++; } if (acc > 0.1) acc = 0; if (S.ball || S.mode) status(); draw(t); }

    function go(m) {
      if (stop) stop(); host.innerHTML = ''; c = K.canvas(host); ctx = c.ctx; lay(); S = fresh(m); S.pw = (m === 'rally' ? 52 : 44) * u;
      seats = K.seats(c.cv, function (seat, type, x) { if (type !== 'up') S.p[seat].tx = x; }, 'y'); stop = K.loop(frame);
    }
    function menu() { if (stop) { stop(); stop = null; } host.innerHTML = ''; var last = K.get('pg.mode', null);
      K.picker(host, { title: 'Ping Pong', sub: 'A thumb each, one at each end of the table.', opts: [{ id: 'duel', title: 'Play for points' + (last === 'duel' ? '  ·  last time' : ''), sub: 'First to seven. Hit the ball with the edge of the paddle to change its angle.' }, { id: 'rally', title: 'Rally together' + (last === 'rally' ? '  ·  last time' : ''), sub: 'Same side. How many returns before it gets away?' }] }, function (id) { K.set('pg.mode', id); go(id); }); }
    menu();
    return { stop: function () { if (stop) stop(); }, resize: function () { if (c && S) { var keep = [S.p.a.x, S.p.b.x]; lay(); } },
      peek: function () { return { S: function () { return S; }, step: step, go: go, PY: PY, W: function () { return W; }, H: function () { return H; } }; } };
  }

  root.CouplePong = { id: 'pong', title: 'Ping Pong', blurb: 'A thumb each. First to seven.', music: null, make: make };
})(window);
