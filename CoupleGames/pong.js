/* Couple Games — Ping Pong (Duel room), rebuilt. A table between you, a racket at each end, a thumb each (Rose at the top, Sky at the bottom). Slide your thumb along your end and your racket follows.
   Hit the ball with the edge of the racket to angle it; the racket's own sideways movement puts spin on it, and spin makes the ball CURVE. Every return charges your SMASH meter; when it glows, TAP (a quick tap with a second
   finger, or just a quick tap) as the ball reaches you and it comes back 40% faster. Modes: Classic (first to five), Chaos (the same, with pickups the ball can collect for whoever last hit it: a Big racket, a Shrink on
   the other racket, or a Slow on the other racket), and Rally (no scores, same side: how many returns can you keep going?). Serve with a tap. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2, TARGET = 5;
  var COL = { a: [233, 120, 138], b: [143, 211, 255] };

  function make(host, api) {
    var nm = api.names, c = null, ctx = null, W = 0, H = 0, u = 1, mode = null, S = null, stop = null, tableImg = null, acc = 0, PY = {}, ty0 = 70, ty1 = 0, taps = {};

    function lay() { c.size(); W = c.W; H = c.H; u = W / 393; ty0 = 64; ty1 = H - 14; PY.a = ty0 + 40 * u; PY.b = ty1 - 40 * u; paint(); }
    function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function paint() {
      var d = c.d, b = document.createElement('canvas'); b.width = Math.round(W * d); b.height = Math.round(H * d); var g = b.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      var bg = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, Math.max(W, H) * 0.8); bg.addColorStop(0, '#2a2040'); bg.addColorStop(1, '#0a0a18'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      for (var i = 0; i < H; i += 26) { g.fillStyle = 'rgba(255,255,255,' + ((i / 26) % 2 ? 0.012 : 0.03) + ')'; g.fillRect(0, i, W, 26); }
      var tx0 = 16 * u, tw = W - 32 * u, th = ty1 - ty0; g.fillStyle = 'rgba(0,0,0,.45)'; rr(g, tx0 + 4, ty0 + 8, tw, th, 16); g.fill();
      var tg = g.createLinearGradient(0, ty0, 0, ty1); tg.addColorStop(0, '#1b4f86'); tg.addColorStop(0.5, '#2468ad'); tg.addColorStop(1, '#1b4f86'); g.fillStyle = tg; rr(g, tx0, ty0, tw, th, 16); g.fill();
      var sh = g.createLinearGradient(tx0, ty0, tx0 + tw, ty0 + th); sh.addColorStop(0, 'rgba(255,255,255,.12)'); sh.addColorStop(0.35, 'rgba(255,255,255,0)'); sh.addColorStop(0.75, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(255,255,255,.06)'); g.fillStyle = sh; rr(g, tx0, ty0, tw, th, 16); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 3; rr(g, tx0 + 7 * u, ty0 + 7 * u, tw - 14 * u, th - 14 * u, 10); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2, ty0 + 7 * u); g.lineTo(W / 2, ty1 - 7 * u); g.stroke();
      g.fillStyle = 'rgba(242,200,121,.5)'; g.font = '700 ' + 14 * u + 'px Georgia,serif'; g.textAlign = 'center'; g.fillText('OASIS', W / 2, ty0 + th * 0.28); g.save(); g.translate(W / 2, ty0 + th * 0.72); g.rotate(Math.PI); g.fillText('OASIS', 0, 0); g.restore();
      tableImg = b;
    }
    function net(t) { var y = (ty0 + ty1) / 2, x0 = 8 * u, x1 = W - 8 * u; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x0, y + 4, x1 - x0, 6); ctx.fillStyle = 'rgba(245,245,250,.18)'; ctx.fillRect(x0, y - 7, x1 - x0, 14); ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1; for (var x = x0; x < x1; x += 9) { ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 7); ctx.stroke(); } ctx.fillStyle = '#f4f4f8'; ctx.fillRect(x0, y - 8, x1 - x0, 3); ctx.fillStyle = '#c9c9d4'; ctx.fillRect(x0 - 5, y - 11, 6, 22); ctx.fillRect(x1 - 1, y - 11, 6, 22); }

    function fresh(m) { var pl = function () { return { x: W / 2, tx: W / 2, v: 0, big: 0, small: 0, slow: 0 }; }; return { mode: m, score: { a: 0, b: 0 }, p: { a: pl(), b: pl() }, ball: null, serve: Math.random() < 0.5 ? 'a' : 'b', phase: 'serve', t: 0, rally: 0, best: 0, trail: [], ps: [], rings: [], pops: [], pick: [], pickT: 5, shake: 0, flash: 0, over: false, pw: (m === 'rally' ? 52 : 44) * u, meter: { a: 0, b: 0 }, q: { a: 0, b: 0 }, banner: null, hitT: { a: 0, b: 0 } }; }
    function pwOf(s) { var p = S.p[s]; return S.pw * (p.big > 0 ? 1.55 : 1) * (p.small > 0 ? 0.6 : 1); }
    function launch() { var s = S.serve, dir = s === 'a' ? 1 : -1; S.ball = { x: W / 2 + (Math.random() - 0.5) * 60 * u, y: (PY.a + PY.b) / 2, vx: (Math.random() - 0.5) * 120 * u, vy: dir * 250 * u, r: 9 * u, hitBy: S.mode === 'rally' ? s : null, spin: 0, y0: (PY.a + PY.b) / 2, y1: dir > 0 ? PY.b : PY.a, sq: 0 }; S.speed = 250 * u; S.phase = 'play'; S.rally = 0; S.trail = []; }
    function boom(x, y, col, n, sp) { for (var i = 0; i < n; i++) { var a = Math.random() * TAU, v = 40 + Math.random() * (sp || 200) * u; S.ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0.5 + Math.random() * 0.4, m: 0.9, c: col, r: 1.5 + Math.random() * 2.5 }); } }
    function pop(x, y, t, col) { S.pops.push({ x: x, y: y, t: t, c: col || '#F2C879', l: 1.1 }); }

    function step(dt) {
      S.shake = Math.max(0, S.shake - dt * 4); S.flash = Math.max(0, S.flash - dt * 3); ['a', 'b'].forEach(function (s) { S.q[s] = Math.max(0, S.q[s] - dt); S.hitT[s] = Math.max(0, S.hitT[s] - dt * 6); });
      S.ps = S.ps.filter(function (p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.grav) p.vy += 260 * dt; p.vx *= 0.95; p.vy *= 0.95; return p.l > 0; }); S.rings = S.rings.filter(function (r) { r.l -= dt; r.r += 160 * u * dt; return r.l > 0; }); S.pops = S.pops.filter(function (p) { p.l -= dt; p.y -= 28 * u * dt; return p.l > 0; });
      if (S.banner) { S.banner.l -= dt; if (S.banner.l <= 0) S.banner = null; }
      if (S.over) return;
      ['a', 'b'].forEach(function (s) { var p = S.p[s], old = p.x, k = Math.min(1, dt * (p.slow > 0 ? 7 : 26)); p.big = Math.max(0, p.big - dt); p.small = Math.max(0, p.small - dt); p.slow = Math.max(0, p.slow - dt); p.x += (p.tx - p.x) * k; var w = pwOf(s); p.x = Math.max(w + 22 * u, Math.min(W - w - 22 * u, p.x)); p.v = (p.x - old) / Math.max(dt, 1e-3); });
      if (S.phase === 'serve') { S.t += dt; if (S.mode === 'rally' && S.t > 1.2) launch(); else if (S.t > 3.2) launch(); return; }
      var b = S.ball; S.trail.push([b.x, b.y]); if (S.trail.length > 16) S.trail.shift();
      b.vx += b.spin * S.speed * 0.9 * dt; b.spin *= Math.exp(-0.7 * dt); b.x += b.vx * dt; b.y += b.vy * dt; b.sq = Math.max(0, b.sq - dt * 8);
      var lo = 26 * u, hi = W - 26 * u; if (b.x < lo + b.r) { b.x = lo + b.r; b.vx = Math.abs(b.vx); b.spin *= -0.5; K.blip(500, 0.03, 'square', 0.5); } if (b.x > hi - b.r) { b.x = hi - b.r; b.vx = -Math.abs(b.vx); b.spin *= -0.5; K.blip(500, 0.03, 'square', 0.5); }
      ['a', 'b'].forEach(function (s) {
        var p = S.p[s], py = PY[s], dir = s === 'a' ? 1 : -1, w = pwOf(s); if (b.vy * dir > 0) return;
        if (Math.abs(b.y - py) < 12 * u + b.r && Math.abs(b.x - p.x) < w + b.r) {
          var off = (b.x - p.x) / w, smash = S.q[s] > 0 && S.meter[s] >= 1; S.speed = Math.min(S.speed * 1.05, 600 * u); var sp = S.speed * (smash ? 1.4 : 1);
          b.vy = dir * Math.sqrt(Math.max(1, sp * sp - b.vx * b.vx)); b.vx = off * 300 * u + p.v * 0.3; b.spin = Math.max(-1, Math.min(1, p.v * 0.0011)); var spd = Math.hypot(b.vx, b.vy), cap = sp * 1.25; if (spd > cap) { b.vx *= cap / spd; b.vy *= cap / spd; } if (Math.abs(b.vy) < sp * 0.55) b.vy = dir * sp * 0.55;
          b.y = py + dir * (12 * u + b.r); b.hitBy = s; b.y0 = b.y; b.y1 = dir > 0 ? PY.b : PY.a; b.sq = 1; S.hitT[s] = 1; S.rally++; S.best = Math.max(S.best, S.rally); S.meter[s] = smash ? 0 : Math.min(1, S.meter[s] + 0.2); S.meter[s === 'a' ? 'b' : 'a'] = Math.min(1, S.meter[s === 'a' ? 'b' : 'a'] + 0.04);
          boom(b.x, b.y, COL[s], 8); S.rings.push({ x: b.x, y: b.y, r: 6, l: 0.25, c: COL[s] }); K.blip(660 + Math.min(500, S.rally * 14), 0.05, 'triangle', 0.9);
          if (smash) { S.q[s] = 0; S.shake = 0.9; S.flash = 0.35; boom(b.x, b.y, [255, 220, 120], 24, 320); S.rings.push({ x: b.x, y: b.y, r: 8, l: 0.4, c: [255, 220, 120] }); pop(b.x, b.y + dir * 26 * u, 'SMASH!', '#FFD36A'); K.thump(1, 120); K.noise(0.18, 600, 3000, 0.7); }
          else if (Math.abs(b.spin) > 0.45) pop(b.x, b.y + dir * 22 * u, 'SPIN', 'rgb(' + COL[s] + ')');
          if (S.rally === 10 || S.rally === 20 || S.rally === 30) pop(W / 2, (PY.a + PY.b) / 2, S.rally + ' IN A ROW', '#F2C879');
        }
      });
      // chaos pickups: the ball collects them for whoever last hit it
      if (S.mode === 'chaos') { S.pickT -= dt; if (S.pickT <= 0 && S.pick.length < 2) { S.pickT = 5 + Math.random() * 3; S.pick.push({ x: W * (0.25 + Math.random() * 0.5), y: (PY.a + PY.b) / 2 + (Math.random() - 0.5) * (PY.b - PY.a) * 0.45, k: ['big', 'shrink', 'slow'][K.ri(0, 2)], l: 12 }); }
        S.pick = S.pick.filter(function (q) { q.l -= dt; if (q.l <= 0) return false; if (b.hitBy && Math.hypot(b.x - q.x, b.y - q.y) < 28 * u) { var me = b.hitBy, op = me === 'a' ? 'b' : 'a'; if (q.k === 'big') { S.p[me].big = 8; pop(S.p[me].x, PY[me] + (me === 'a' ? 30 : -30) * u, 'BIG RACKET', '#9BE8B5'); } else if (q.k === 'shrink') { S.p[op].small = 6; pop(S.p[op].x, PY[op] + (op === 'a' ? 30 : -30) * u, 'SHRUNK', '#E9788A'); } else { S.p[op].slow = 3; pop(S.p[op].x, PY[op] + (op === 'a' ? 30 : -30) * u, 'SLOWED', '#8FD3FF'); } K.chime([659.25, 987.77], 0.07, 'triangle'); boom(q.x, q.y, [242, 200, 121], 16); return false; } return true; }); }
      if (b.y < PY.a - 40 * u || b.y > PY.b + 40 * u) miss(b.y < PY.a - 40 * u ? 'a' : 'b');
    }
    function miss(loser) {
      var winner = loser === 'a' ? 'b' : 'a'; S.shake = 1; S.flash = 0.4; K.thump(1, 90); boom(S.ball.x, S.ball.y, [255, 230, 160], 26); S.rings.push({ x: S.ball.x, y: S.ball.y, r: 8, l: 0.45, c: [255, 230, 160] });
      if (S.mode === 'rally') { S.over = true; K.bump('played'); api.status('Rally of ' + S.rally); K.chime(S.rally >= 20 ? [523.25, 659.25, 783.99, 1046.5] : [392, 330], 0.14, 'sine');
        K.card(host, { title: S.rally + ' returns', sub: S.rally >= 30 ? 'That’s a proper rally. You’re in perfect rhythm.' : S.rally >= 12 ? 'A lovely long rally. The ball only got away at the end.' : 'It got away. The next one will go longer.', stars: S.rally >= 30 ? 3 : S.rally >= 12 ? 2 : 1, color: '#F2C879', delay: 0.5, buttons: [{ label: 'Again', pri: 1, fn: function () { go('rally'); } }, { label: 'Play for points', fn: menu }, { label: 'Home', quiet: 1, fn: api.close }] }); return; }
      S.score[winner]++; S.serve = loser; S.ball = null; S.phase = 'serve'; S.t = 0; var was = S.rally; S.rally = 0; K.chime([523.25, 783.99], 0.07, 'triangle'); status();
      S.banner = { l: 1.6, t: nm[loser].name + ' missed it' + (was >= 8 ? '  ·  ' + was + ' rally' : ''), c: 'rgb(' + COL[winner] + ')' };
      if (S.score[winner] >= TARGET) { S.over = true; K.bump('played'); K.chime([392, 523.25, 659.25, 783.99, 1046.5], 0.13, 'sine'); for (var i = 0; i < 80; i++) S.ps.push({ x: Math.random() * W, y: -Math.random() * 200, vx: (Math.random() - 0.5) * 80, vy: 60 + Math.random() * 160, l: 3, m: 3, c: i % 3 === 0 ? [242, 200, 121] : COL[winner], r: 4 + Math.random() * 5, grav: 1 });
        var l2 = winner === 'a' ? 'b' : 'a'; K.card(host, { title: nm[winner].name + ' wins!', sub: nm[winner].name + ' ' + S.score[winner] + ', ' + nm[l2].name + ' ' + S.score[l2] + '. A very clean game.', color: 'rgb(' + COL[winner] + ')', delay: 1.4, buttons: [{ label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, winner, nm, function () { go(S.mode); }); } }, { label: 'Rematch', fn: function () { go(S.mode); } }, { label: 'Another mode', fn: menu }, { label: 'Home', quiet: 1, fn: api.close }] }); }
      else if (S.score[winner] === TARGET - 1) S.banner.t += '  ·  MATCH POINT';
    }
    function status() { api.status(S.mode === 'rally' ? 'Rally ' + S.rally : nm.a.name + ' ' + S.score.a + ' · ' + S.score.b + ' ' + nm.b.name); }

    function racket(s, t) {
      var p = S.p[s], y = PY[s], col = COL[s], w = pwOf(s), dir = s === 'a' ? 1 : -1, tilt = Math.max(-0.35, Math.min(0.35, p.v * 0.0005)), sq = S.hitT[s] * 3;
      ctx.save(); ctx.translate(p.x, y); ctx.rotate(tilt); var g = ctx.createRadialGradient(0, 0, 4, 0, 0, w * 1.4); g.addColorStop(0, 'rgba(' + col + ',.4)'); g.addColorStop(1, 'rgba(' + col + ',0)'); ctx.fillStyle = g; ctx.fillRect(-w * 1.5, -w, w * 3, w * 2);
      var hy = -dir * 12 * u; ctx.fillStyle = '#8a5a30'; ctx.fillRect(-4.5 * u, dir > 0 ? -34 * u : 6 * u, 9 * u, 28 * u); ctx.fillStyle = '#b07a44'; ctx.fillRect(-4.5 * u, dir > 0 ? -34 * u : 6 * u, 3 * u, 28 * u);
      ctx.fillStyle = '#1b1b24'; ctx.beginPath(); ctx.ellipse(0, 0, w + 3, 15 * u + 3 - sq, 0, 0, TAU); ctx.fill(); var rub = ctx.createLinearGradient(0, -14 * u, 0, 14 * u); rub.addColorStop(0, 'rgb(' + col.map(function (v) { return Math.min(255, v + 30); }) + ')'); rub.addColorStop(1, 'rgb(' + col.map(function (v) { return Math.round(v * 0.65); }) + ')'); ctx.fillStyle = rub; ctx.beginPath(); ctx.ellipse(0, 0, w, 14 * u - sq, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-w * 0.25, -dir * 5 * u, w * 0.45, 3 * u, 0, 0, TAU); ctx.fill(); ctx.restore();
      var rdy = S.meter[s] >= 1; ctx.fillStyle = 'rgba(14,17,32,.8)'; ctx.fillRect(p.x - 26 * u, y + dir * 28 * u, 52 * u, 5 * u); ctx.fillStyle = rdy ? 'rgba(255,214,110,' + (0.7 + 0.3 * Math.sin(t * 10)) + ')' : 'rgb(' + col + ')'; ctx.fillRect(p.x - 26 * u, y + dir * 28 * u, 52 * u * S.meter[s], 5 * u); if (rdy) { ctx.fillStyle = '#FFD36A'; ctx.font = '700 ' + 10 * u + 'px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.save(); ctx.translate(p.x, y + dir * 42 * u); if (s === 'a') ctx.rotate(Math.PI); ctx.fillText('TAP TO SMASH', 0, 0); ctx.restore(); }
      if (p.big > 0 || p.small > 0 || p.slow > 0) { ctx.fillStyle = p.small > 0 ? '#E9788A' : p.slow > 0 ? '#8FD3FF' : '#9BE8B5'; ctx.font = '700 ' + 10 * u + 'px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(p.small > 0 ? 'SHRUNK' : p.slow > 0 ? 'SLOWED' : 'BIG', p.x, y - dir * 24 * u); }
    }
    function draw(t) {
      ctx.save(); if (S.shake > 0) ctx.translate((Math.random() - 0.5) * S.shake * 9, (Math.random() - 0.5) * S.shake * 9); ctx.drawImage(tableImg, 0, 0, W, H);
      if (S.mode !== 'rally') { ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 ' + 110 * u + 'px Georgia,serif'; ctx.fillStyle = 'rgba(233,120,138,.2)'; ctx.save(); ctx.translate(W / 2, H * 0.27); ctx.rotate(Math.PI); ctx.fillText(S.score.a, 0, 0); ctx.restore(); ctx.fillStyle = 'rgba(143,211,255,.2)'; ctx.fillText(S.score.b, W / 2, H * 0.73); }
      else { ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 ' + 120 * u + 'px Georgia,serif'; ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillText(S.rally, W / 2, H * 0.73); ctx.save(); ctx.translate(W / 2, H * 0.27); ctx.rotate(Math.PI); ctx.fillText(S.rally, 0, 0); ctx.restore(); }
      ctx.textBaseline = 'alphabetic';
      S.pick.forEach(function (q) { var cols = { big: '#9BE8B5', shrink: '#E9788A', slow: '#8FD3FF' }, rg = { big: '155,232,181', shrink: '233,120,138', slow: '143,211,255' }, bob = Math.sin(t * 4 + q.x) * 2; ctx.fillStyle = 'rgba(' + rg[q.k] + ',.3)'; ctx.beginPath(); ctx.arc(q.x, q.y + bob, 24 * u + Math.sin(t * 5) * 2, 0, TAU); ctx.fill(); ctx.fillStyle = cols[q.k]; ctx.beginPath(); ctx.arc(q.x, q.y + bob, 13 * u, 0, TAU); ctx.fill(); ctx.fillStyle = '#0E1120'; ctx.font = '700 ' + 11 * u + 'px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(q.k === 'big' ? '+' : q.k === 'shrink' ? '−' : 'Z', q.x, q.y + bob + 1); ctx.textBaseline = 'alphabetic'; });
      racket('a', t); racket('b', t);
      if (S.ball) { var b = S.ball, pp = Math.max(0, Math.min(1, (b.y - b.y0) / ((b.y1 - b.y0) || 1))), A = 30 * u, z = pp < 0.7 ? Math.sin(Math.PI * pp / 0.7) * A : Math.sin(Math.PI * (pp - 0.7) / 0.6) * A * 0.35, big = 1 + z / (A * 3), by = b.y - z;
        S.trail.forEach(function (q, i) { var f = i / S.trail.length; ctx.fillStyle = 'rgba(255,240,200,' + f * 0.3 + ')'; ctx.beginPath(); ctx.arc(q[0], q[1] - z * f, b.r * (0.35 + f * 0.55), 0, TAU); ctx.fill(); });
        ctx.fillStyle = 'rgba(0,0,0,' + (0.38 - z / A * 0.15) + ')'; ctx.beginPath(); ctx.ellipse(b.x + 3, b.y + 7, b.r * (0.9 - z / A * 0.2), b.r * 0.5, 0, 0, TAU); ctx.fill();
        var gl = ctx.createRadialGradient(b.x, by, 1, b.x, by, b.r * 3); gl.addColorStop(0, 'rgba(255,230,160,' + (0.25 + Math.abs(b.spin) * 0.3) + ')'); gl.addColorStop(1, 'rgba(255,230,160,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(b.x, by, b.r * 3, 0, TAU); ctx.fill();
        var sqx = 1 + b.sq * 0.25, sqy = 1 - b.sq * 0.2; ctx.save(); ctx.translate(b.x, by); ctx.scale(big * sqx, big * sqy); var g2 = ctx.createRadialGradient(-b.r * 0.3, -b.r * 0.3, 1, 0, 0, b.r); g2.addColorStop(0, '#fff8e8'); g2.addColorStop(0.6, '#ffb45a'); g2.addColorStop(1, '#e07a22'); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(0, 0, b.r, 0, TAU); ctx.fill(); ctx.restore(); }
      net(t);
      S.rings.forEach(function (r) { ctx.strokeStyle = 'rgba(' + r.c + ',' + Math.max(0, r.l * 3) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, TAU); ctx.stroke(); });
      S.ps.forEach(function (p) { var al = Math.max(0, p.l / p.m); ctx.fillStyle = 'rgba(' + p.c + ',' + al + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); });
      S.pops.forEach(function (p) { ctx.globalAlpha = Math.min(1, p.l * 1.6); ctx.fillStyle = p.c; ctx.font = '700 ' + 18 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(p.t, p.x, p.y); ctx.globalAlpha = 1; });
      if (S.phase === 'serve' && !S.over) { ctx.textAlign = 'center'; var sy = S.serve === 'a' ? H * 0.34 : H * 0.66; ctx.save(); ctx.translate(W / 2, sy); if (S.serve === 'a') ctx.rotate(Math.PI); ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.font = 'italic ' + 20 * u + 'px Georgia,serif'; ctx.fillText(S.mode === 'rally' ? 'Ready…' : nm[S.serve].name + ', tap to serve', 0, 0); ctx.restore(); }
      if (S.banner) { ctx.globalAlpha = Math.min(1, S.banner.l * 2); ctx.fillStyle = S.banner.c; ctx.font = '700 ' + 17 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(S.banner.t, W / 2, H / 2 - 24 * u); ctx.save(); ctx.translate(W / 2, H / 2 + 24 * u); ctx.rotate(Math.PI); ctx.fillText(S.banner.t, 0, 0); ctx.restore(); ctx.globalAlpha = 1; }
      if (S.flash > 0) { ctx.fillStyle = 'rgba(255,240,200,' + S.flash * 0.35 + ')'; ctx.fillRect(0, 0, W, H); }
      ctx.restore();
    }
    function frame(dt, t) { acc += dt; var n = 0; while (acc >= 1 / 120 && n < 8) { step(1 / 120); acc -= 1 / 120; n++; } if (acc > 0.1) acc = 0; status(); draw(t); }

    function go(m) {
      if (stop) stop(); host.innerHTML = ''; c = K.canvas(host); ctx = c.ctx; lay(); S = fresh(m); taps = {};
      K.seats(c.cv, function (seat, type, x, y, e) {
        var id = e ? e.pointerId : 0, now = performance.now();
        if (type === 'down') { S.p[seat].tx = x; taps[id] = { t: now, x: x, y: y, mv: 0, seat: seat }; }
        else if (type === 'move') { S.p[seat].tx = x; if (taps[id]) taps[id].mv = Math.max(taps[id].mv, Math.hypot(x - taps[id].x, y - taps[id].y)); }
        else { var tp = taps[id]; delete taps[id]; if (tp && now - tp.t < 190 && tp.mv < 18) { if (S.phase === 'serve' && S.serve === seat) launch(); else S.q[seat] = 0.3; } }
      }, 'y'); stop = K.loop(frame);
    }
    function menu() { if (stop) { stop(); stop = null; } host.innerHTML = ''; var last = K.get('pg.mode', null);
      K.picker(host, { title: 'Ping Pong', sub: 'A thumb each, one at each end of the table.', opts: [{ id: 'duel', title: 'Classic' + (last === 'duel' ? '  ·  last time' : ''), sub: 'First to five. Spin, curves and a smash.' }, { id: 'chaos', title: 'Chaos' + (last === 'chaos' ? '  ·  last time' : ''), sub: 'Classic, plus pickups: a Big racket, a Shrink or a Slow on the other one.' }, { id: 'rally', title: 'Rally together' + (last === 'rally' ? '  ·  last time' : ''), sub: 'Same side. How many returns before it gets away?' }] }, function (id) { K.set('pg.mode', id); go(id); }); }
    menu();
    return { stop: function () { if (stop) stop(); }, resize: function () { if (c && S) lay(); },
      peek: function () { return { S: function () { return S; }, step: step, go: go, PY: PY, W: function () { return W; }, H: function () { return H; }, launch: launch, smash: function (s) { S.q[s] = 0.3; } }; } };
  }

  root.CouplePong = { id: 'pong', title: 'Ping Pong', blurb: 'A thumb each. First to five.', music: null, make: make,
    how: ['Slide your thumb along <b>your end</b> of the table and your racket follows. Hit the ball with the <b>edge</b> of the racket to angle it.', 'Moving sideways as you hit puts <b>spin</b> on the ball, so it curves. Every return charges your <b>smash</b> bar.', 'When it glows, <b>tap</b> as the ball arrives for a 40% faster smash. Tap to serve. In <b>Chaos</b>, the ball can pick up Big, Shrink and Slow for you.'] };
})(window);
