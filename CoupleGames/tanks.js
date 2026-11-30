/* Couple Games — Tanks (Duel room). A walled arena seen from above, a tank at each end, a thumb each (Rose has the top half of the screen, Sky the bottom). Put a thumb down and drag: it is a floating stick that drives your
   tank. The turret swings round to the other tank by itself and fires when it has a clear shot, so the game is where you stand: round corners, behind bricks, into the gap. Shells ricochet off stone once. Shoot out bricks to
   open the arena. Hold still for a moment and your next shell is a big one that smashes bricks. Power-ups: Shield, Rapid fire, Triple shot, and a Heart. Five hearts each; first to two rounds. The layout is new each round and the same
   for both of you (turned round). Bot-tested only. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2, COLS = 9, WIN = 2;
  var COL = { a: [233, 120, 138], b: [143, 211, 255] };

  function make(host, api) {
    var nm = api.names, c = K.canvas(host), ctx = c.ctx, W = 0, H = 0, u = 1, T = 40, ox = 0, oy = 0, ROWS = 14, G = null, S = null, stop = null, acc = 0, bgImg = null, stick = { a: null, b: null };

    function lay() { c.size(); W = c.W; H = c.H; u = W / 393; T = W / COLS; ROWS = Math.max(10, Math.floor((H - 70) / T)); if (ROWS % 2) ROWS--; ox = 0; oy = 56 + (H - 70 - ROWS * T) / 2; }
    function maze() {
      for (var tries = 0; tries < 30; tries++) {
        var g = []; for (var r = 0; r < ROWS; r++) { g.push([]); for (var cc = 0; cc < COLS; cc++) g[r].push(0); }
        for (var r2 = 2; r2 < ROWS / 2; r2++) for (var c2 = 0; c2 < COLS; c2++) { var q = Math.random(); g[r2][c2] = q < 0.1 ? 1 : q < 0.34 ? 2 : 0; g[ROWS - 1 - r2][COLS - 1 - c2] = g[r2][c2]; }
        // keep the middle rows a little open, and the spawn cells clear
        for (var cx = 0; cx < COLS; cx++) { if (Math.random() < 0.6) { g[ROWS / 2 - 1][cx] = 0; g[ROWS / 2][COLS - 1 - cx] = 0; } }
        for (var s = 0; s < 3; s++) for (var x = 3; x <= 5; x++) { g[s][x] = 0; g[ROWS - 1 - s][x] = 0; } g[2][4] = 0; g[ROWS - 3][4] = 0;
        // connectivity ignoring bricks (they can be shot): can a reach b through non-stone cells?
        var seen = {}, q2 = [[0, 4]], k = function (r, c) { return r * COLS + c; }; seen[k(0, 4)] = 1; var ok = false;
        while (q2.length) { var cur = q2.shift(); if (cur[0] === ROWS - 1 && cur[1] === 4) { ok = true; break; } [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var nr = cur[0] + d[0], nc = cur[1] + d[1]; if (nr < 0 || nc < 0 || nr >= ROWS || nc >= COLS || seen[k(nr, nc)] || g[nr][nc] === 1) return; seen[k(nr, nc)] = 1; q2.push([nr, nc]); }); }
        if (ok) return g;
      }
      return g;
    }
    function paintBg() {
      var d = c.d, b = document.createElement('canvas'); b.width = Math.round(W * d); b.height = Math.round(H * d); var g = b.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#0A0B16'; g.fillRect(0, 0, W, H);
      var fg = g.createLinearGradient(0, oy, 0, oy + ROWS * T); fg.addColorStop(0, '#4a3f35'); fg.addColorStop(0.5, '#5a4d3f'); fg.addColorStop(1, '#4a3f35'); g.fillStyle = fg; g.fillRect(ox, oy, COLS * T, ROWS * T);
      for (var i = 0; i < 160; i++) { g.fillStyle = 'rgba(0,0,0,' + Math.random() * 0.1 + ')'; g.beginPath(); g.arc(ox + Math.random() * COLS * T, oy + Math.random() * ROWS * T, 1 + Math.random() * 3, 0, TAU); g.fill(); }
      g.strokeStyle = 'rgba(255,255,255,.05)'; for (var r = 0; r <= ROWS; r++) { g.beginPath(); g.moveTo(ox, oy + r * T); g.lineTo(ox + COLS * T, oy + r * T); g.stroke(); } for (var cc = 0; cc <= COLS; cc++) { g.beginPath(); g.moveTo(ox + cc * T, oy); g.lineTo(ox + cc * T, oy + ROWS * T); g.stroke(); }
      g.strokeStyle = 'rgba(242,200,121,.35)'; g.lineWidth = 3; g.strokeRect(ox, oy, COLS * T, ROWS * T); bgImg = b;
    }
    function tank(seat) { var y = seat === 'a' ? oy + T * 0.7 : oy + ROWS * T - T * 0.7; return { x: ox + T * 4.5, y: y, ang: seat === 'a' ? Math.PI / 2 : -Math.PI / 2, tur: seat === 'a' ? Math.PI / 2 : -Math.PI / 2, hp: 5, cd: 0.9, charge: 0, shield: 0, rapid: 0, spread: 0, flash: 0, big: false, still: 0 }; }
    function round(keep) { G = maze(); paintBg(); S = { a: tank('a'), b: tank('b'), bs: [], ps: [], pu: [], t: 0, puT: 4, shake: 0, phase: 'count', cd: 2.4, win: keep ? keep.win : { a: 0, b: 0 }, over: false, rn: keep ? keep.rn + 1 : 1, bricks: [], msg: '' }; stick = { a: null, b: null }; api.status('Round ' + S.rn + '  ·  ' + nm.a.name + ' ' + S.win.a + '-' + S.win.b + ' ' + nm.b.name); }
    function solid(x, y) { var cx = Math.floor((x - ox) / T), cy = Math.floor((y - oy) / T); if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS) return 1; return G[cy][cx]; }
    function boom(x, y, n, col, sp) { for (var i = 0; i < n; i++) { var a = Math.random() * TAU, v = (30 + Math.random() * (sp || 160)) * u; S.ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0.35 + Math.random() * 0.5, m: 0.85, c: col, r: (1.5 + Math.random() * 3) * u }); } }
    function los(a, b) { var dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), n = Math.ceil(d / (T * 0.2)); for (var i = 1; i < n; i++) { if (solid(a.x + dx * i / n, a.y + dy * i / n)) return false; } return true; }

    function moveTank(s, dt) {
      var t = S[s], st = stick[s], vx = 0, vy = 0; if (st) { var dx = st.cx - st.ax, dy = st.cy - st.ay, d = Math.hypot(dx, dy); if (d > 10) { var f = Math.min(1, (d - 10) / 50); vx = dx / d * f; vy = dy / d * f; } }
      var sp = 112 * u * (t.rapid > 0 ? 1.1 : 1); t.still = (st && !vx && !vy) ? t.still + dt : 0;
      if (vx || vy) { var want = Math.atan2(vy, vx), da = ((want - t.ang + Math.PI * 3) % TAU) - Math.PI; t.ang += da * Math.min(1, dt * 12); }
      var nx = t.x + vx * sp * dt, ny = t.y + vy * sp * dt, r = T * 0.36; // slide along walls, axis by axis
      if (!hitWall(nx, t.y, r)) t.x = nx; if (!hitWall(t.x, ny, r)) t.y = ny; var o = S[s === 'a' ? 'b' : 'a']; var ddx = t.x - o.x, ddy = t.y - o.y, dd = Math.hypot(ddx, ddy); if (dd < r * 2 && dd > 0) { t.x += ddx / dd * (r * 2 - dd) * 0.5; t.y += ddy / dd * (r * 2 - dd) * 0.5; }
      // the turret finds the other tank by itself
      var target = Math.atan2(o.y - t.y, o.x - t.x), dd2 = ((target - t.tur + Math.PI * 3) % TAU) - Math.PI; t.tur += Math.max(-5.5 * dt, Math.min(5.5 * dt, dd2)); t.cd -= dt; t.flash = Math.max(0, t.flash - dt * 6); t.shield = Math.max(0, t.shield - dt); t.rapid = Math.max(0, t.rapid - dt); t.spread = Math.max(0, t.spread - dt);
      t.big = t.still > 0.7; var clear = los(t, o), aligned = Math.abs(dd2) < 0.14;
      if (t.cd <= 0 && clear && aligned) { fire(s); }
    }
    function hitWall(x, y, r) { var pts = [[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r], [x, y - r], [x, y + r], [x - r, y], [x + r, y]]; for (var i = 0; i < pts.length; i++) if (solid(pts[i][0], pts[i][1])) return true; return false; }
    function fire(s) {
      var t = S[s], big = t.big, ang = t.tur, shots = t.spread > 0 ? [-0.22, 0, 0.22] : [0]; t.cd = t.rapid > 0 ? 0.38 : 0.85; t.flash = 1; if (big) t.still = 0;
      shots.forEach(function (da) { S.bs.push({ x: t.x + Math.cos(ang) * T * 0.55, y: t.y + Math.sin(ang) * T * 0.55, vx: Math.cos(ang + da) * (big ? 260 : 300) * u, vy: Math.sin(ang + da) * (big ? 260 : 300) * u, o: s, bn: 0, life: 3, big: big, age: 0 }); });
      boom(t.x + Math.cos(ang) * T * 0.6, t.y + Math.sin(ang) * T * 0.6, 6, [255, 230, 160], 90); K.noise(0.12, 300, 2200, big ? 0.7 : 0.4); K.blip(big ? 110 : 190, 0.08, 'sawtooth', 0.7);
    }
    function stepBullets(dt) {
      S.bs = S.bs.filter(function (b) {
        b.life -= dt; b.age += dt; var n = 2, h = dt / n; for (var i = 0; i < n; i++) {
          var px = b.x, py = b.y; b.x += b.vx * h; b.y += b.vy * h; var w = solid(b.x, b.y);
          if (w) { var cx = Math.floor((b.x - ox) / T), cy = Math.floor((b.y - oy) / T);
            if (w === 2 || (b.big && w === 1 && false)) { if (cx >= 0 && cy >= 0 && cx < COLS && cy < ROWS) { G[cy][cx] = 0; boom(ox + (cx + 0.5) * T, oy + (cy + 0.5) * T, 18, [200, 110, 70], 150); K.noise(0.2, 200, 1200, 0.5); S.shake = 0.3; } if (!b.big) return false; }
            else if (b.bn < 1) { b.bn++; var hx = solid(px, b.y), hy = solid(b.x, py); if (hx && !hy) b.vy = -b.vy; else if (hy && !hx) b.vx = -b.vx; else { b.vx = -b.vx; b.vy = -b.vy; } b.x = px; b.y = py; boom(b.x, b.y, 5, [255, 220, 150], 90); K.blip(520, 0.04, 'square', 0.5); }
            else { boom(b.x, b.y, 8, [255, 220, 150], 110); return false; } }
          for (var q = 0; q < 2; q++) { var s = q ? 'b' : 'a', t = S[s]; if (t.hp <= 0) continue; if (s === b.o && b.age < 0.25) continue; if (Math.hypot(b.x - t.x, b.y - t.y) < T * 0.4) { hurt(s, b.big ? 2 : 1, b); return false; } }
        }
        return b.life > 0;
      });
    }
    function hurt(s, dmg, b) {
      var t = S[s]; if (t.shield > 0) { boom(b.x, b.y, 14, [143, 211, 255], 140); K.blip(900, 0.08, 'triangle', 0.9); return; } t.hp = Math.max(0, t.hp - dmg); S.shake = 0.7; boom(t.x, t.y, 22, [255, 160, 80], 180); K.thump(1, 90); K.noise(0.3, 150, 800, 0.8);
      if (t.hp <= 0) { var w = s === 'a' ? 'b' : 'a'; boom(t.x, t.y, 70, [255, 190, 90], 260); S.phase = 'down'; S.cd = 1.8; S.winner = w; S.win[w]++; K.chime([330, 262], 0.2, 'triangle'); }
    }
    function powerups(dt) {
      S.puT -= dt; if (S.puT <= 0 && S.pu.length < 2) { S.puT = 7 + Math.random() * 3; for (var tries = 0; tries < 20; tries++) { var r = Math.floor(ROWS / 2 - 3 + Math.random() * 6), cc = Math.floor(Math.random() * COLS); if (!G[r][cc]) { S.pu.push({ x: ox + (cc + 0.5) * T, y: oy + (r + 0.5) * T, k: ['shield', 'rapid', 'spread', 'heart'][K.ri(0, 3)], l: 14 }); break; } } }
      S.pu = S.pu.filter(function (p) { p.l -= dt; if (p.l <= 0) return false; for (var q = 0; q < 2; q++) { var s = q ? 'b' : 'a', t = S[s]; if (Math.hypot(p.x - t.x, p.y - t.y) < T * 0.55) { if (p.k === 'shield') t.shield = 5; else if (p.k === 'rapid') t.rapid = 7; else if (p.k === 'spread') t.spread = 7; else t.hp = Math.min(5, t.hp + 1); K.chime([659.25, 987.77], 0.07, 'triangle'); boom(p.x, p.y, 16, [242, 200, 121], 120); return false; } } return true; });
    }
    function step(dt) {
      S.shake = Math.max(0, S.shake - dt * 3); S.ps = S.ps.filter(function (p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.95; p.vy *= 0.95; return p.l > 0; });
      if (S.phase === 'count') { S.cd -= dt; if (S.cd <= 0) S.phase = 'play'; return; }
      if (S.phase === 'down') { S.cd -= dt; stepBullets(dt); if (S.cd <= 0) { if (S.win[S.winner] >= WIN) finish(S.winner); else round({ win: S.win, rn: S.rn }); } return; }
      if (S.over) return; S.t += dt; moveTank('a', dt); moveTank('b', dt); stepBullets(dt); powerups(dt);
    }
    function finish(w) {
      S.over = true; S.phase = 'over'; K.bump('played'); var l = w === 'a' ? 'b' : 'a'; api.status(nm[w].name + ' wins'); K.chime([392, 523.25, 659.25, 783.99, 1046.5], 0.14, 'sine'); for (var i = 0; i < 90; i++) S.ps.push({ x: Math.random() * W, y: oy, vx: (Math.random() - 0.5) * 60, vy: 60 + Math.random() * 180, l: 2.6, m: 2.6, c: i % 3 === 0 ? [242, 200, 121] : COL[w], r: 3 + Math.random() * 4 });
      K.card(host, { title: nm[w].name + ' wins!', sub: nm[w].name + ' ' + S.win[w] + ' rounds, ' + nm[l].name + ' ' + S.win[l] + '. Well driven.', color: 'rgb(' + COL[w] + ')', delay: 1.2, buttons: [{ label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, function () { round(null); }); } }, { label: 'Rematch', fn: function () { round(null); } }, { label: 'Home', quiet: 1, fn: api.close }] });
    }

    // ----- drawing -----
    function drawTank(s) {
      var t = S[s], col = COL[s]; if (t.hp <= 0) return; ctx.save(); ctx.translate(t.x, t.y); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(3, 5, T * 0.42, T * 0.36, 0, 0, TAU); ctx.fill();
      ctx.rotate(t.ang); var L = T * 0.74, Wd = T * 0.62; ctx.fillStyle = '#1b1d28'; ctx.fillRect(-L / 2, -Wd / 2, L, Wd * 0.28); ctx.fillRect(-L / 2, Wd * 0.22, L, Wd * 0.28); ctx.fillStyle = '#2d303f'; for (var i = 0; i < 5; i++) { ctx.fillRect(-L / 2 + i * L / 5, -Wd / 2, 2, Wd * 0.28); ctx.fillRect(-L / 2 + i * L / 5, Wd * 0.22, 2, Wd * 0.28); }
      ctx.fillStyle = 'rgb(' + col + ')'; ctx.beginPath(); ctx.moveTo(-L * 0.42, -Wd * 0.32); ctx.lineTo(L * 0.4, -Wd * 0.28); ctx.lineTo(L * 0.46, 0); ctx.lineTo(L * 0.4, Wd * 0.28); ctx.lineTo(-L * 0.42, Wd * 0.32); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(t.tur); ctx.fillStyle = '#20243c'; ctx.fillRect(0, -T * 0.07, T * 0.62 - t.flash * 4, T * 0.14); ctx.fillStyle = 'rgb(' + col.map(function (v) { return Math.round(v * 0.75); }) + ')'; ctx.beginPath(); ctx.arc(0, 0, T * 0.22, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.5; ctx.stroke(); if (t.flash > 0.3) { ctx.fillStyle = 'rgba(255,240,180,' + t.flash + ')'; ctx.beginPath(); ctx.arc(T * 0.7, 0, T * 0.15, 0, TAU); ctx.fill(); } ctx.restore();
      if (t.shield > 0) { ctx.strokeStyle = 'rgba(143,211,255,' + (0.5 + 0.4 * Math.sin(S.t * 10)) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(t.x, t.y, T * 0.55, 0, TAU); ctx.stroke(); }
      if (t.big) { ctx.strokeStyle = 'rgba(255,200,120,.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(t.x, t.y, T * 0.5, 0, TAU * Math.min(1, (t.still - 0.7) * 3 + 0.2)); ctx.stroke(); }
      if (t.rapid > 0 || t.spread > 0) { ctx.fillStyle = '#F2C879'; ctx.font = '700 ' + 10 * u + 'px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.fillText((t.rapid > 0 ? 'RAPID ' : '') + (t.spread > 0 ? 'TRIPLE' : ''), t.x, t.y - T * 0.6); }
    }
    function heart(x, y, r) { ctx.beginPath(); ctx.moveTo(x, y + r * 0.9); ctx.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.9, y - r * 1.2, x, y - r * 0.35); ctx.bezierCurveTo(x + r * 0.9, y - r * 1.2, x + r * 1.5, y - r * 0.1, x, y + r * 0.9); ctx.fill(); }
    function hearts(s) {
      var t = S[s]; ctx.save(); ctx.textAlign = 'center'; ctx.font = '600 11px -apple-system,sans-serif'; ctx.fillStyle = 'rgb(' + COL[s] + ')'; var ty = s === 'a' ? 46 : H - 8; ctx.fillText(nm[s].name.toUpperCase() + '  ' + S.win[s] + ' / ' + WIN, W / 2, ty);
      for (var i = 0; i < 5; i++) { ctx.fillStyle = i < t.hp ? 'rgb(' + COL[s] + ')' : 'rgba(255,255,255,.18)'; heart(W / 2 + (i - 2) * 20, s === 'a' ? 60 : H - 24, 7); } ctx.restore();
    }
    function draw(t) {
      ctx.save(); if (S.shake > 0) ctx.translate((Math.random() - 0.5) * S.shake * 8, (Math.random() - 0.5) * S.shake * 8); ctx.drawImage(bgImg, 0, 0, W, H);
      for (var r = 0; r < ROWS; r++) for (var cc = 0; cc < COLS; cc++) { var v = G[r][cc]; if (!v) continue; var x = ox + cc * T, y = oy + r * T; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 4, y + 5, T, T);
        if (v === 1) { var g = ctx.createLinearGradient(x, y, x + T, y + T); g.addColorStop(0, '#9a9cac'); g.addColorStop(1, '#5c5e70'); ctx.fillStyle = g; ctx.fillRect(x + 1, y + 1, T - 2, T - 2); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(x + 1, y + 1, T - 2, 3); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.strokeRect(x + 3, y + 3, T - 6, T - 6); }
        else { ctx.fillStyle = '#b25a38'; ctx.fillRect(x + 1, y + 1, T - 2, T - 2); ctx.strokeStyle = 'rgba(40,16,8,.7)'; ctx.lineWidth = 1.5; for (var k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x + 1, y + k * T / 4); ctx.lineTo(x + T - 1, y + k * T / 4); ctx.stroke(); } for (var kk = 0; kk < 4; kk++) { var off = kk % 2 ? T / 2 : T / 4; ctx.beginPath(); ctx.moveTo(x + off, y + kk * T / 4); ctx.lineTo(x + off, y + (kk + 1) * T / 4); ctx.stroke(); } ctx.fillStyle = 'rgba(255,200,150,.2)'; ctx.fillRect(x + 1, y + 1, T - 2, 3); } }
      S.pu.forEach(function (p) { var cols = { shield: '#8FD3FF', rapid: '#F2C879', spread: '#C9A0FF', heart: '#E9788A' }, bob = Math.sin(S.t * 4 + p.x) * 2; ctx.fillStyle = 'rgba(' + (p.k === 'shield' ? '143,211,255' : p.k === 'rapid' ? '242,200,121' : p.k === 'spread' ? '201,160,255' : '233,120,138') + ',.35)'; ctx.beginPath(); ctx.arc(p.x, p.y + bob, T * 0.5, 0, TAU); ctx.fill(); ctx.fillStyle = cols[p.k]; ctx.beginPath(); ctx.arc(p.x, p.y + bob, T * 0.26, 0, TAU); ctx.fill(); ctx.fillStyle = '#0E1120'; ctx.font = '700 ' + T * 0.3 + 'px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.k === 'shield' ? 'S' : p.k === 'rapid' ? 'R' : p.k === 'spread' ? '3' : '♥', p.x, p.y + bob + 1); ctx.textBaseline = 'alphabetic'; });
      drawTank('a'); drawTank('b'); ctx.globalCompositeOperation = 'lighter'; S.bs.forEach(function (b) { var col = COL[b.o], rad = (b.big ? 6 : 3.6) * u, g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, rad * 3); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.3, 'rgba(' + col + ',.8)'); g.addColorStop(1, 'rgba(' + col + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, rad * 3, 0, TAU); ctx.fill(); }); ctx.globalCompositeOperation = 'source-over';
      S.ps.forEach(function (p) { ctx.fillStyle = 'rgba(' + p.c + ',' + Math.max(0, p.l / p.m) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); });
      hearts('a'); hearts('b');
      [['a', oy + T * 2.2], ['b', oy + ROWS * T - T * 2.2]].forEach(function (z) { var st = stick[z[0]]; if (!st) return; ctx.strokeStyle = 'rgba(' + COL[z[0]] + ',.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(st.ax, st.ay, 46, 0, TAU); ctx.stroke(); var dx = st.cx - st.ax, dy = st.cy - st.ay, d = Math.hypot(dx, dy), cl = Math.min(d, 46); ctx.fillStyle = 'rgba(' + COL[z[0]] + ',.55)'; ctx.beginPath(); ctx.arc(st.ax + (d ? dx / d * cl : 0), st.ay + (d ? dy / d * cl : 0), 18, 0, TAU); ctx.fill(); });
      if (S.phase === 'count') { ctx.fillStyle = 'rgba(8,10,22,.5)'; ctx.fillRect(0, oy, W, ROWS * T); ctx.fillStyle = '#F2C879'; ctx.font = '700 ' + 70 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(S.cd > 1.2 ? 'Round ' + S.rn : S.cd > 0.5 ? 'Ready' : 'Fight!', W / 2, H / 2); ctx.font = 'italic ' + 15 * u + 'px Georgia,serif'; ctx.fillStyle = '#EDE8DC'; ctx.fillText('Drag a thumb in your half to drive. The turret does the rest.', W / 2, H / 2 + 50 * u); ctx.textBaseline = 'alphabetic'; }
      if (S.phase === 'down' && !S.over) { ctx.fillStyle = '#F2C879'; ctx.font = '700 ' + 36 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(nm[S.winner].name + ' takes the round', W / 2, H / 2); }
      ctx.restore();
    }
    function frame(dt, t) { acc += dt; var n = 0; while (acc >= 1 / 60 && n < 4) { step(1 / 60); acc -= 1 / 60; n++; } if (acc > 0.1) acc = 0; draw(t); }

    lay(); round(null);
    K.seats(c.cv, function (seat, type, x, y) { if (type === 'down') stick[seat] = { ax: x, ay: y, cx: x, cy: y }; else if (type === 'move') { if (stick[seat]) { stick[seat].cx = x; stick[seat].cy = y; } } else stick[seat] = null; }, 'y');
    stop = K.loop(frame);
    return { stop: function () { if (stop) stop(); }, resize: function () { /* the arena is generated for this size */ },
      peek: function () { return { S: function () { return S; }, G: function () { return G; }, step: step, stick: function (seat, vx, vy) { stick[seat] = vx || vy ? { ax: 0, ay: 0, cx: vx * 60, cy: vy * 60 } : { ax: 0, ay: 0, cx: 0, cy: 0 }; }, release: function (seat) { stick[seat] = null; }, round: round, ROWS: function () { return ROWS; }, COLS: COLS, T: function () { return T; }, solid: solid }; } };
  }

  root.CoupleTanks = { id: 'tanks', title: 'Tanks', blurb: 'Ricochets, walls and a duel in the maze.', music: 'play', make: make };
})(window);
