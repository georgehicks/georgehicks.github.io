/* Couple Games — Tanks (Duel room), rebuilt. A walled arena from above, a tank at each end (Rose at the top, Sky at the bottom), your own half of the screen to drive in. Two ways to play, chosen at the start:
     Two fingers: one finger drives (a floating stick), and a SECOND finger in your half fires. Tap for a normal shell, hold and let go for a big one that smashes bricks. (A quick tap with the driving finger also fires.)
     One thumb: drive with your thumb and the tank fires by itself when it has a clear line, a big shell if you hold still.
   The turret turns to face the other tank on its own, and a dotted line shows where your shell would go, including ONE ricochet, so the skill is where you stand: round corners, behind bricks, off a wall.
   Bricks take two hits and crack. After thirty seconds a storm closes in from the edges so nobody can hide. Power-ups: Shield, Rapid fire, Triple shot, Bounce (shells ricochet three times), and a Heart. Five hearts each; first to two rounds. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2, COLS = 9, WIN = 2, STORM_AT = 30;
  var COL = { a: [233, 120, 138], b: [143, 211, 255] };
  var THEMES = [{ n: 'Desert', g0: '#5a4a38', g1: '#6b5944', br: '#b25a38', st: ['#a8a9b8', '#62647a'], dot: 'rgba(0,0,0,.1)' }, { n: 'Frost', g0: '#3d4c66', g1: '#4d5f80', br: '#6f8fc0', st: ['#c9d6ea', '#7388a8'], dot: 'rgba(255,255,255,.08)' }, { n: 'Ember', g0: '#3a2424', g1: '#4a2c2a', br: '#a8402a', st: ['#7a6a6a', '#3e3030'], dot: 'rgba(255,120,60,.06)' }];

  function make(host, api) {
    var nm = api.names, c = null, ctx = null, W = 0, H = 0, u = 1, T = 40, ox = 0, oy = 0, ROWS = 14, G = null, BH = null, S = null, stop = null, acc = 0, bgImg = null, decal = null, dctx = null, stick = { a: null, b: null }, manual = true, theme = THEMES[0], th = 0;

    function lay() { c.size(); W = c.W; H = c.H; u = W / 393; T = W / COLS; ROWS = Math.max(10, Math.floor((H - 70) / T)); if (ROWS % 2) ROWS--; ox = 0; oy = 56 + (H - 70 - ROWS * T) / 2; }
    function maze() {
      var g, bh;
      for (var tries = 0; tries < 30; tries++) {
        g = []; bh = []; for (var r = 0; r < ROWS; r++) { g.push([]); bh.push([]); for (var cc = 0; cc < COLS; cc++) { g[r].push(0); bh[r].push(0); } }
        for (var r2 = 2; r2 < ROWS / 2; r2++) for (var c2 = 0; c2 < COLS; c2++) { var q = Math.random(); g[r2][c2] = q < 0.1 ? 1 : q < 0.34 ? 2 : 0; g[ROWS - 1 - r2][COLS - 1 - c2] = g[r2][c2]; }
        for (var cx = 0; cx < COLS; cx++) { if (Math.random() < 0.6) { g[ROWS / 2 - 1][cx] = 0; g[ROWS / 2][COLS - 1 - cx] = 0; } }
        for (var s = 0; s < 3; s++) for (var x = 3; x <= 5; x++) { g[s][x] = 0; g[ROWS - 1 - s][x] = 0; } g[2][4] = 0; g[ROWS - 3][4] = 0;
        for (var r3 = 0; r3 < ROWS; r3++) for (var c3 = 0; c3 < COLS; c3++) if (g[r3][c3] === 2) bh[r3][c3] = 2;
        var seen = {}, q2 = [[0, 4]], k = function (r, c) { return r * COLS + c; }; seen[k(0, 4)] = 1; var ok = false;
        while (q2.length) { var cur = q2.shift(); if (cur[0] === ROWS - 1 && cur[1] === 4) { ok = true; break; } [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var nr = cur[0] + d[0], nc = cur[1] + d[1]; if (nr < 0 || nc < 0 || nr >= ROWS || nc >= COLS || seen[k(nr, nc)] || g[nr][nc] === 1) return; seen[k(nr, nc)] = 1; q2.push([nr, nc]); }); }
        if (ok) break;
      }
      BH = bh; return g;
    }
    function paintBg() {
      var d = c.d, b = document.createElement('canvas'); b.width = Math.round(W * d); b.height = Math.round(H * d); var g = b.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#080A14'; g.fillRect(0, 0, W, H);
      var fg = g.createLinearGradient(0, oy, 0, oy + ROWS * T); fg.addColorStop(0, theme.g0); fg.addColorStop(0.5, theme.g1); fg.addColorStop(1, theme.g0); g.fillStyle = fg; g.fillRect(ox, oy, COLS * T, ROWS * T);
      for (var i = 0; i < 220; i++) { g.fillStyle = theme.dot; g.beginPath(); g.arc(ox + Math.random() * COLS * T, oy + Math.random() * ROWS * T, 1 + Math.random() * 3, 0, TAU); g.fill(); }
      g.strokeStyle = 'rgba(255,255,255,.045)'; for (var r = 0; r <= ROWS; r++) { g.beginPath(); g.moveTo(ox, oy + r * T); g.lineTo(ox + COLS * T, oy + r * T); g.stroke(); } for (var cc = 0; cc <= COLS; cc++) { g.beginPath(); g.moveTo(ox + cc * T, oy); g.lineTo(ox + cc * T, oy + ROWS * T); g.stroke(); }
      g.strokeStyle = 'rgba(242,200,121,.18)'; g.setLineDash([10, 10]); g.beginPath(); g.moveTo(ox, oy + ROWS * T / 2); g.lineTo(ox + COLS * T, oy + ROWS * T / 2); g.stroke(); g.setLineDash([]);
      ['a', 'b'].forEach(function (s) { g.fillStyle = 'rgba(' + COL[s] + ',.12)'; g.fillRect(ox + 3 * T, s === 'a' ? oy : oy + (ROWS - 3) * T, 3 * T, 3 * T); });
      var vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(242,200,121,.4)'; g.lineWidth = 3; g.strokeRect(ox, oy, COLS * T, ROWS * T); bgImg = b;
      decal = document.createElement('canvas'); decal.width = Math.round(W); decal.height = Math.round(H); dctx = decal.getContext('2d');
    }
    function tank(seat) { var y = seat === 'a' ? oy + T * 0.7 : oy + ROWS * T - T * 0.7; return { x: ox + T * 4.5, y: y, ang: seat === 'a' ? Math.PI / 2 : -Math.PI / 2, tur: seat === 'a' ? Math.PI / 2 : -Math.PI / 2, hp: 5, cd: 0.9, shield: 0, rapid: 0, spread: 0, bounce: 0, flash: 0, big: false, still: 0, fireId: null, fireDown: 0, tread: 0, lx: 0, ly: 0, smoke: 0, stormT: 0, recoil: 0 }; }
    function round(keep) {
      th = keep ? (th + 1) % THEMES.length : 0; theme = THEMES[th]; G = maze(); paintBg(); S = { a: tank('a'), b: tank('b'), bs: [], ps: [], pu: [], tx: [], t: 0, puT: 4, shake: 0, phase: 'count', cd: 2.4, win: keep ? keep.win : { a: 0, b: 0 }, over: false, rn: keep ? keep.rn + 1 : 1, ring: 0, ringT: 0, flash: 0 };
      stick = { a: null, b: null }; api.status('Round ' + S.rn + '  ·  ' + nm.a.name + ' ' + S.win.a + '-' + S.win.b + ' ' + nm.b.name);
    }
    function solid(x, y) { var cx = Math.floor((x - ox) / T), cy = Math.floor((y - oy) / T); if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS) return 1; return G[cy][cx]; }
    function boom(x, y, n, col, sp) { for (var i = 0; i < n; i++) { var a = Math.random() * TAU, v = (30 + Math.random() * (sp || 160)) * u; S.ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0.35 + Math.random() * 0.5, m: 0.85, c: col, r: (1.5 + Math.random() * 3) * u }); } }
    function pop(x, y, txt, col) { S.tx.push({ x: x, y: y, t: txt, c: col || '#F2C879', l: 1.1 }); }
    function scorch(x, y, r) { dctx.fillStyle = 'rgba(0,0,0,.28)'; dctx.beginPath(); dctx.arc(x, y, r, 0, TAU); dctx.fill(); dctx.fillStyle = 'rgba(0,0,0,.18)'; dctx.beginPath(); dctx.arc(x, y, r * 1.5, 0, TAU); dctx.fill(); }
    function los(a, b) { var dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), n = Math.ceil(d / (T * 0.2)); for (var i = 1; i < n; i++) { if (solid(a.x + dx * i / n, a.y + dy * i / n)) return false; } return true; }
    function hitWall(x, y, r) { var pts = [[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r], [x, y - r], [x, y + r], [x - r, y], [x + r, y]]; for (var i = 0; i < pts.length; i++) if (solid(pts[i][0], pts[i][1])) return true; return false; }
    function ringOf(x, y) { var cx = Math.floor((x - ox) / T), cy = Math.floor((y - oy) / T); return Math.min(cx, COLS - 1 - cx, cy, ROWS - 1 - cy); }

    function moveTank(s, dt) {
      var t = S[s], st = stick[s], vx = 0, vy = 0; if (st) { var dx = st.cx - st.ax, dy = st.cy - st.ay, d = Math.hypot(dx, dy); if (d > 10) { var f = Math.min(1, (d - 10) / 50); vx = dx / d * f; vy = dy / d * f; } }
      var sp = 112 * u * (t.rapid > 0 ? 1.1 : 1); t.still = (st && !vx && !vy) ? t.still + dt : 0;
      if (vx || vy) { var want = Math.atan2(vy, vx), da = ((want - t.ang + Math.PI * 3) % TAU) - Math.PI; t.ang += da * Math.min(1, dt * 12); }
      var nx = t.x + vx * sp * dt, ny = t.y + vy * sp * dt, r = T * 0.36; if (!hitWall(nx, t.y, r)) t.x = nx; if (!hitWall(t.x, ny, r)) t.y = ny;
      var o = S[s === 'a' ? 'b' : 'a'], ddx = t.x - o.x, ddy = t.y - o.y, dd = Math.hypot(ddx, ddy); if (dd < r * 2 && dd > 0) { t.x += ddx / dd * (r * 2 - dd) * 0.5; t.y += ddy / dd * (r * 2 - dd) * 0.5; }
      if (Math.hypot(t.x - t.lx, t.y - t.ly) > T * 0.22) { dctx.save(); dctx.translate(t.x, t.y); dctx.rotate(t.ang); dctx.fillStyle = 'rgba(0,0,0,.16)'; dctx.fillRect(-T * 0.18, -T * 0.3, T * 0.1, T * 0.1); dctx.fillRect(-T * 0.18, T * 0.2, T * 0.1, T * 0.1); dctx.restore(); t.lx = t.x; t.ly = t.y; t.tread += 1; }
      var target = Math.atan2(o.y - t.y, o.x - t.x), dd2 = ((target - t.tur + Math.PI * 3) % TAU) - Math.PI; t.tur += Math.max(-5.5 * dt, Math.min(5.5 * dt, dd2)); t.cd -= dt; t.flash = Math.max(0, t.flash - dt * 6); t.shield = Math.max(0, t.shield - dt); t.rapid = Math.max(0, t.rapid - dt); t.spread = Math.max(0, t.spread - dt); t.bounce = Math.max(0, t.bounce - dt);
      t.big = !manual && t.still > 0.7; var clear = los(t, o), aligned = Math.abs(dd2) < 0.14;
      if (!manual && t.cd <= 0 && clear && aligned) fire(s, t.big);
      if (t.hp <= 2 && t.hp > 0) { t.smoke -= dt; if (t.smoke <= 0) { t.smoke = 0.12; S.ps.push({ x: t.x + (Math.random() - 0.5) * 8, y: t.y - 4, vx: (Math.random() - 0.5) * 20, vy: -30 - Math.random() * 30, l: 0.8, m: 0.8, c: [60, 60, 66], r: (3 + Math.random() * 3) * u }); } }
      if (S.ring > 0 && ringOf(t.x, t.y) < S.ring) { t.stormT -= dt; if (t.stormT <= 0) { t.stormT = 1.3; hurt(s, 1, { x: t.x, y: t.y }, true); pop(t.x, t.y - 20, 'storm!', '#E9788A'); } }
    }
    function fire(s, big) {
      var t = S[s]; if (t.cd > 0 || S.phase !== 'play' || t.hp <= 0) return; var ang = t.tur, shots = t.spread > 0 ? [-0.22, 0, 0.22] : [0]; t.cd = t.rapid > 0 ? 0.32 : 0.6; t.flash = 1;
      shots.forEach(function (da) { S.bs.push({ x: t.x + Math.cos(ang) * T * 0.55, y: t.y + Math.sin(ang) * T * 0.55, vx: Math.cos(ang + da) * (big ? 270 : 320) * u, vy: Math.sin(ang + da) * (big ? 270 : 320) * u, o: s, bn: 0, maxb: t.bounce > 0 ? 3 : 1, life: 3.2, big: big, age: 0 }); });
      boom(t.x + Math.cos(ang) * T * 0.6, t.y + Math.sin(ang) * T * 0.6, 7, [255, 230, 160], 90); K.noise(0.12, 300, 2200, big ? 0.7 : 0.4); K.blip(big ? 110 : 190, 0.08, 'sawtooth', 0.7); t.recoil = 1;
    }
    function stepBullets(dt) {
      S.bs = S.bs.filter(function (b) {
        b.life -= dt; b.age += dt; var n = 2, h = dt / n; for (var i = 0; i < n; i++) {
          var px = b.x, py = b.y; b.x += b.vx * h; b.y += b.vy * h; var w = solid(b.x, b.y);
          if (w) { var cx = Math.floor((b.x - ox) / T), cy = Math.floor((b.y - oy) / T), inb = cx >= 0 && cy >= 0 && cx < COLS && cy < ROWS;
            if (w === 2 && inb) { BH[cy][cx] -= b.big ? 2 : 1; boom(b.x, b.y, 6, [210, 120, 80], 120); if (BH[cy][cx] <= 0) { G[cy][cx] = 0; boom(ox + (cx + 0.5) * T, oy + (cy + 0.5) * T, 22, [200, 110, 70], 170); K.noise(0.25, 200, 1200, 0.5); S.shake = 0.35; scorch(ox + (cx + 0.5) * T, oy + (cy + 0.5) * T, T * 0.4); } else { K.blip(300, 0.06, 'square', 0.6); } if (!b.big || BH[cy][cx] > 0) return false; }
            else if (b.bn < b.maxb) { b.bn++; var hx = solid(px, b.y), hy = solid(b.x, py); if (hx && !hy) b.vy = -b.vy; else if (hy && !hx) b.vx = -b.vx; else { b.vx = -b.vx; b.vy = -b.vy; } b.x = px; b.y = py; boom(b.x, b.y, 6, [255, 220, 150], 100); K.blip(520 + b.bn * 120, 0.05, 'square', 0.5); }
            else { boom(b.x, b.y, 9, [255, 220, 150], 120); return false; } }
          for (var q = 0; q < 2; q++) { var s = q ? 'b' : 'a', t = S[s]; if (t.hp <= 0) continue; if (s === b.o && b.age < 0.25) continue; if (Math.hypot(b.x - t.x, b.y - t.y) < T * 0.4) { hurt(s, b.big ? 2 : 1, b); if (b.bn > 0) pop(t.x, t.y - 24, 'RICOCHET!', '#F2C879'); return false; } }
        }
        return b.life > 0;
      });
    }
    function hurt(s, dmg, b, storm) {
      if (S.phase !== 'play') return; var t = S[s]; if (t.shield > 0 && !storm) { boom(b.x, b.y, 14, [143, 211, 255], 140); K.blip(900, 0.08, 'triangle', 0.9); pop(t.x, t.y - 22, 'blocked', '#8FD3FF'); return; } t.hp = Math.max(0, t.hp - dmg); S.shake = 0.7; boom(t.x, t.y, 24, [255, 160, 80], 190); K.thump(1, 90); K.noise(0.3, 150, 800, 0.8); pop(t.x, t.y - 20, '−' + dmg, 'rgb(' + COL[s] + ')'); scorch(t.x, t.y, T * 0.3); S.flash = 0.35;
      if (t.hp <= 0) { var w = s === 'a' ? 'b' : 'a'; boom(t.x, t.y, 80, [255, 190, 90], 280); boom(t.x, t.y, 40, [70, 70, 76], 140); scorch(t.x, t.y, T * 0.7); S.phase = 'down'; S.cd = 1.8; S.winner = w; S.win[w]++; K.chime([330, 262], 0.2, 'triangle'); S.shake = 1; }
    }
    function powerups(dt) {
      S.puT -= dt; if (S.puT <= 0 && S.pu.length < 2) { S.puT = 6 + Math.random() * 3; for (var tries = 0; tries < 20; tries++) { var r = Math.floor(ROWS / 2 - 3 + Math.random() * 6), cc = Math.floor(Math.random() * COLS); if (!G[r][cc] && ringOf(ox + (cc + 0.5) * T, oy + (r + 0.5) * T) >= S.ring) { S.pu.push({ x: ox + (cc + 0.5) * T, y: oy + (r + 0.5) * T, k: ['shield', 'rapid', 'spread', 'bounce', 'heart'][K.ri(0, 4)], l: 14 }); break; } } }
      var names = { shield: 'SHIELD', rapid: 'RAPID', spread: 'TRIPLE', bounce: 'BOUNCE', heart: '+1 HEART' };
      S.pu = S.pu.filter(function (p) { p.l -= dt; if (p.l <= 0) return false; for (var q = 0; q < 2; q++) { var s = q ? 'b' : 'a', t = S[s]; if (Math.hypot(p.x - t.x, p.y - t.y) < T * 0.55) { if (p.k === 'shield') t.shield = 5; else if (p.k === 'rapid') t.rapid = 7; else if (p.k === 'spread') t.spread = 7; else if (p.k === 'bounce') t.bounce = 8; else t.hp = Math.min(5, t.hp + 1); K.chime([659.25, 987.77], 0.07, 'triangle'); boom(p.x, p.y, 16, [242, 200, 121], 120); pop(p.x, p.y - 16, names[p.k], '#F2C879'); return false; } } return true; });
    }
    function storm(dt) {
      if (S.t < STORM_AT) return; S.ringT -= dt; if (S.ringT <= 0 && S.ring < 4) { S.ringT = 3; S.ring++; K.noise(0.5, 100, 600, 0.6); S.shake = 0.5; pop(W / 2, oy + T * 1.4, 'THE STORM CLOSES IN', '#E9788A');
        for (var r = 0; r < ROWS; r++) for (var cc = 0; cc < COLS; cc++) if (Math.min(cc, COLS - 1 - cc, r, ROWS - 1 - r) < S.ring && G[r][cc]) { G[r][cc] = 0; BH[r][cc] = 0; boom(ox + (cc + 0.5) * T, oy + (r + 0.5) * T, 6, [200, 110, 70], 100); } }
    }
    function step(dt) {
      S.shake = Math.max(0, S.shake - dt * 3); S.flash = Math.max(0, S.flash - dt * 2); S.ps = S.ps.filter(function (p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.95; p.vy *= 0.95; return p.l > 0; }); S.tx = S.tx.filter(function (x) { x.l -= dt; x.y -= 22 * u * dt; return x.l > 0; });
      ['a', 'b'].forEach(function (s) { S[s].recoil = Math.max(0, (S[s].recoil || 0) - dt * 8); });
      if (S.phase === 'count') { S.cd -= dt; if (S.cd <= 0) S.phase = 'play'; return; }
      if (S.phase === 'down') { S.cd -= dt; stepBullets(dt); if (S.cd <= 0) { if (S.win[S.winner] >= WIN) finish(S.winner); else round({ win: S.win, rn: S.rn }); } return; }
      if (S.over) return; S.t += dt; moveTank('a', dt); moveTank('b', dt); stepBullets(dt); powerups(dt); storm(dt);
    }
    function finish(w) {
      S.over = true; S.phase = 'over'; K.bump('played'); var l = w === 'a' ? 'b' : 'a'; api.status(nm[w].name + ' wins'); K.chime([392, 523.25, 659.25, 783.99, 1046.5], 0.14, 'sine'); for (var i = 0; i < 90; i++) S.ps.push({ x: Math.random() * W, y: oy, vx: (Math.random() - 0.5) * 60, vy: 60 + Math.random() * 180, l: 2.6, m: 2.6, c: i % 3 === 0 ? [242, 200, 121] : COL[w], r: 3 + Math.random() * 4 });
      K.card(host, { title: nm[w].name + ' wins!', sub: nm[w].name + ' ' + S.win[w] + ' rounds, ' + nm[l].name + ' ' + S.win[l] + '. Well driven.', color: 'rgb(' + COL[w] + ')', delay: 1.2, buttons: [{ label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, function () { round(null); }); } }, { label: 'Rematch', fn: function () { round(null); } }, { label: 'Home', quiet: 1, fn: api.close }] });
    }

    // ----- drawing -----
    function preview(s) {
      var t = S[s]; if (t.hp <= 0) return; var x = t.x + Math.cos(t.tur) * T * 0.6, y = t.y + Math.sin(t.tur) * T * 0.6, dx = Math.cos(t.tur), dy = Math.sin(t.tur), bn = 0, maxb = t.bounce > 0 ? 3 : 1, pts = [[x, y]], len = 0;
      for (var i = 0; i < 160 && len < T * 11; i++) { var nx = x + dx * 4 * u, ny = y + dy * 4 * u, w = solid(nx, ny); len += 4 * u; if (w) { if (w === 2) { pts.push([nx, ny]); break; } if (bn >= maxb) { pts.push([nx, ny]); break; } bn++; var hx = solid(x, ny), hy = solid(nx, y); pts.push([x, y]); if (hx && !hy) dy = -dy; else if (hy && !hx) dx = -dx; else { dx = -dx; dy = -dy; } continue; } x = nx; y = ny; }
      pts.push([x, y]); ctx.strokeStyle = 'rgba(' + COL[s] + ',' + (manual ? 0.5 : 0.28) + ')'; ctx.lineWidth = 2; ctx.setLineDash([5, 6]); ctx.beginPath(); pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.stroke(); ctx.setLineDash([]);
    }
    function drawTank(s) {
      var t = S[s], col = COL[s]; if (t.hp <= 0) return; ctx.save(); ctx.translate(t.x, t.y); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(3, 6, T * 0.46, T * 0.38, 0, 0, TAU); ctx.fill();
      ctx.rotate(t.ang); var L = T * 0.78, Wd = T * 0.66, ph = (t.tread % 2) * 3; ctx.fillStyle = '#16171f'; ctx.fillRect(-L / 2, -Wd / 2, L, Wd * 0.3); ctx.fillRect(-L / 2, Wd * 0.2, L, Wd * 0.3); ctx.fillStyle = '#2f3243'; for (var i = 0; i < 6; i++) { ctx.fillRect(-L / 2 + i * L / 6 + ph * 0.3, -Wd / 2, 2, Wd * 0.3); ctx.fillRect(-L / 2 + i * L / 6 + ph * 0.3, Wd * 0.2, 2, Wd * 0.3); }
      var bg = ctx.createLinearGradient(0, -Wd / 2, 0, Wd / 2); bg.addColorStop(0, 'rgb(' + col.map(function (v) { return Math.min(255, v + 40); }) + ')'); bg.addColorStop(0.5, 'rgb(' + col + ')'); bg.addColorStop(1, 'rgb(' + col.map(function (v) { return Math.round(v * 0.55); }) + ')'); ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(-L * 0.42, -Wd * 0.34); ctx.lineTo(L * 0.38, -Wd * 0.3); ctx.lineTo(L * 0.48, 0); ctx.lineTo(L * 0.38, Wd * 0.3); ctx.lineTo(-L * 0.42, Wd * 0.34); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-L * 0.38, -Wd * 0.3, L * 0.6, 3); ctx.restore();
      ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(t.tur); var rc = (t.recoil || 0) * 6; var barrel = ctx.createLinearGradient(0, -T * 0.08, 0, T * 0.08); barrel.addColorStop(0, '#4a4e6a'); barrel.addColorStop(1, '#1c1f30'); ctx.fillStyle = barrel; ctx.fillRect(-rc, -T * 0.075, T * 0.66 - rc, T * 0.15); ctx.fillStyle = '#10121c'; ctx.fillRect(T * 0.6 - rc, -T * 0.095, T * 0.08, T * 0.19); ctx.fillStyle = 'rgb(' + col.map(function (v) { return Math.round(v * 0.8); }) + ')'; ctx.beginPath(); ctx.arc(0, 0, T * 0.23, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.arc(-T * 0.05, -T * 0.06, T * 0.08, 0, TAU); ctx.fill(); if (t.flash > 0.3) { ctx.fillStyle = 'rgba(255,240,180,' + t.flash + ')'; ctx.beginPath(); ctx.arc(T * 0.76, 0, T * 0.17, 0, TAU); ctx.fill(); } ctx.restore();
      if (t.shield > 0) { ctx.strokeStyle = 'rgba(143,211,255,' + (0.5 + 0.4 * Math.sin(S.t * 10)) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(t.x, t.y, T * 0.55, 0, TAU); ctx.stroke(); }
      if (t.fireId != null) { var ch = Math.min(1, (performance.now() - t.fireDown) / 650); ctx.strokeStyle = ch >= 1 ? '#F2C879' : 'rgba(255,200,120,.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(t.x, t.y, T * 0.5, -Math.PI / 2, -Math.PI / 2 + TAU * ch); ctx.stroke(); }
      if (t.big) { ctx.strokeStyle = 'rgba(255,200,120,.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(t.x, t.y, T * 0.5, 0, TAU * Math.min(1, (t.still - 0.7) * 3 + 0.2)); ctx.stroke(); }
    }
    function heart(x, y, r) { ctx.beginPath(); ctx.moveTo(x, y + r * 0.9); ctx.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.9, y - r * 1.2, x, y - r * 0.35); ctx.bezierCurveTo(x + r * 0.9, y - r * 1.2, x + r * 1.5, y - r * 0.1, x, y + r * 0.9); ctx.fill(); }
    function hud(s) { var t = S[s]; ctx.save(); ctx.textAlign = 'center'; ctx.font = '600 11px -apple-system,sans-serif'; ctx.fillStyle = 'rgb(' + COL[s] + ')'; ctx.fillText(nm[s].name.toUpperCase() + '  ' + S.win[s] + ' / ' + WIN + (t.rapid > 0 ? '  ·  RAPID' : '') + (t.spread > 0 ? '  ·  TRIPLE' : '') + (t.bounce > 0 ? '  ·  BOUNCE' : ''), W / 2, s === 'a' ? 46 : H - 8); for (var i = 0; i < 5; i++) { ctx.fillStyle = i < t.hp ? 'rgb(' + COL[s] + ')' : 'rgba(255,255,255,.18)'; heart(W / 2 + (i - 2) * 20, s === 'a' ? 60 : H - 24, 7); } ctx.restore(); }
    function draw(t) {
      ctx.save(); if (S.shake > 0) ctx.translate((Math.random() - 0.5) * S.shake * 8, (Math.random() - 0.5) * S.shake * 8); ctx.drawImage(bgImg, 0, 0, W, H); ctx.drawImage(decal, 0, 0, W, H);
      if (S.ring > 0) { ctx.fillStyle = 'rgba(230,70,70,' + (0.22 + 0.1 * Math.sin(t * 4)) + ')'; for (var r = 0; r < ROWS; r++) for (var cc = 0; cc < COLS; cc++) if (Math.min(cc, COLS - 1 - cc, r, ROWS - 1 - r) < S.ring) ctx.fillRect(ox + cc * T, oy + r * T, T, T); }
      for (var r2 = 0; r2 < ROWS; r2++) for (var c2 = 0; c2 < COLS; c2++) { var v = G[r2][c2]; if (!v) continue; var x = ox + c2 * T, y = oy + r2 * T; ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.fillRect(x + 4, y + 5, T, T);
        if (v === 1) { var g = ctx.createLinearGradient(x, y, x + T, y + T); g.addColorStop(0, theme.st[0]); g.addColorStop(1, theme.st[1]); ctx.fillStyle = g; ctx.fillRect(x + 1, y + 1, T - 2, T - 2); ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(x + 1, y + 1, T - 2, 3); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.strokeRect(x + 3, y + 3, T - 6, T - 6); ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(x + T - 6, y + 1, 5, T - 2); }
        else { var cracked = BH[r2][c2] === 1; ctx.fillStyle = cracked ? '#8a4630' : theme.br; ctx.fillRect(x + 1, y + 1, T - 2, T - 2); ctx.strokeStyle = 'rgba(40,16,8,.7)'; ctx.lineWidth = 1.5; for (var k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x + 1, y + k * T / 4); ctx.lineTo(x + T - 1, y + k * T / 4); ctx.stroke(); } for (var kk = 0; kk < 4; kk++) { var off = kk % 2 ? T / 2 : T / 4; ctx.beginPath(); ctx.moveTo(x + off, y + kk * T / 4); ctx.lineTo(x + off, y + (kk + 1) * T / 4); ctx.stroke(); } ctx.fillStyle = 'rgba(255,200,150,.2)'; ctx.fillRect(x + 1, y + 1, T - 2, 3);
          if (cracked) { ctx.strokeStyle = 'rgba(20,8,4,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + T * 0.3, y + 2); ctx.lineTo(x + T * 0.45, y + T * 0.4); ctx.lineTo(x + T * 0.35, y + T * 0.62); ctx.lineTo(x + T * 0.6, y + T - 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + T * 0.45, y + T * 0.4); ctx.lineTo(x + T * 0.75, y + T * 0.5); ctx.stroke(); } } }
      if (S.phase === 'play' || S.phase === 'count') { preview('a'); preview('b'); }
      S.pu.forEach(function (p) { var cols = { shield: '#8FD3FF', rapid: '#F2C879', spread: '#C9A0FF', bounce: '#9BE8B5', heart: '#E9788A' }, rg = { shield: '143,211,255', rapid: '242,200,121', spread: '201,160,255', bounce: '155,232,181', heart: '233,120,138' }, bob = Math.sin(S.t * 4 + p.x) * 2; ctx.fillStyle = 'rgba(' + rg[p.k] + ',.35)'; ctx.beginPath(); ctx.arc(p.x, p.y + bob, T * 0.5 + Math.sin(S.t * 5) * 2, 0, TAU); ctx.fill(); ctx.fillStyle = cols[p.k]; ctx.beginPath(); ctx.arc(p.x, p.y + bob, T * 0.26, 0, TAU); ctx.fill(); ctx.fillStyle = '#0E1120'; ctx.font = '700 ' + T * 0.3 + 'px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.k === 'shield' ? 'S' : p.k === 'rapid' ? 'R' : p.k === 'spread' ? '3' : p.k === 'bounce' ? 'B' : '♥', p.x, p.y + bob + 1); ctx.textBaseline = 'alphabetic'; });
      drawTank('a'); drawTank('b'); ctx.globalCompositeOperation = 'lighter'; S.bs.forEach(function (b) { var col = COL[b.o], rad = (b.big ? 6.5 : 3.8) * u, g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, rad * 3.2); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.3, 'rgba(' + col + ',.8)'); g.addColorStop(1, 'rgba(' + col + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, rad * 3.2, 0, TAU); ctx.fill(); }); ctx.globalCompositeOperation = 'source-over';
      S.ps.forEach(function (p) { ctx.fillStyle = 'rgba(' + p.c + ',' + Math.max(0, p.l / p.m) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); });
      S.tx.forEach(function (x) { ctx.globalAlpha = Math.min(1, x.l * 1.5); ctx.fillStyle = x.c; ctx.font = '700 ' + 15 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(x.t, x.x, x.y); ctx.globalAlpha = 1; });
      hud('a'); hud('b');
      ['a', 'b'].forEach(function (z) { var st = stick[z]; if (!st) return; ctx.strokeStyle = 'rgba(' + COL[z] + ',.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(st.ax, st.ay, 46, 0, TAU); ctx.stroke(); var dx = st.cx - st.ax, dy = st.cy - st.ay, d = Math.hypot(dx, dy), cl = Math.min(d, 46); ctx.fillStyle = 'rgba(' + COL[z] + ',.55)'; ctx.beginPath(); ctx.arc(st.ax + (d ? dx / d * cl : 0), st.ay + (d ? dy / d * cl : 0), 18, 0, TAU); ctx.fill(); });
      if (S.flash > 0) { ctx.fillStyle = 'rgba(255,230,200,' + S.flash * 0.25 + ')'; ctx.fillRect(0, 0, W, H); }
      if (S.phase === 'count') { ctx.fillStyle = 'rgba(8,10,22,.5)'; ctx.fillRect(0, oy, W, ROWS * T); ctx.fillStyle = '#F2C879'; ctx.font = '700 ' + 70 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(S.cd > 1.2 ? 'Round ' + S.rn : S.cd > 0.5 ? 'Ready' : 'Fight!', W / 2, H / 2); ctx.font = 'italic ' + 14 * u + 'px Georgia,serif'; ctx.fillStyle = '#EDE8DC'; ctx.fillText(theme.n + ' arena. ' + (manual ? 'One finger drives, a second finger fires.' : 'Drag to drive. The tank fires by itself.'), W / 2, H / 2 + 50 * u); ctx.textBaseline = 'alphabetic'; }
      if (S.phase === 'down' && !S.over) { ctx.fillStyle = '#F2C879'; ctx.font = '700 ' + 36 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(nm[S.winner].name + ' takes the round', W / 2, H / 2); }
      if (S.t > STORM_AT - 6 && S.t < STORM_AT && S.phase === 'play') { ctx.fillStyle = 'rgba(230,90,90,' + (0.5 + 0.4 * Math.sin(t * 8)) + ')'; ctx.font = '700 ' + 14 * u + 'px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('STORM IN ' + Math.ceil(STORM_AT - S.t), W / 2, oy + T * 1.1); }
      ctx.restore();
    }
    function frame(dt, t) { acc += dt; var n = 0; while (acc >= 1 / 60 && n < 4) { step(1 / 60); acc -= 1 / 60; n++; } if (acc > 0.1) acc = 0; draw(t); }

    function onSeat(seat, type, x, y, e) {
      if (!S) return; var id = e ? e.pointerId : 0, st = stick[seat], T2 = S[seat], now = performance.now();
      if (type === 'down') { if (!st) stick[seat] = { id: id, ax: x, ay: y, cx: x, cy: y, t0: now, mv: 0 }; else if (manual) { T2.fireId = id; T2.fireDown = now; } }
      else if (type === 'move') { if (st && st.id === id) { st.cx = x; st.cy = y; st.mv = Math.max(st.mv, Math.hypot(x - st.ax, y - st.ay)); } }
      else { if (st && st.id === id) { stick[seat] = null; if (manual && now - st.t0 < 220 && st.mv < 14) fire(seat, false); } else if (T2.fireId === id) { var held = now - T2.fireDown; T2.fireId = null; if (manual) fire(seat, held > 650); } }
    }
    function begin() { if (stop) { stop(); stop = null; } host.innerHTML = ''; var last = K.get('tk.manual', true);
      K.picker(host, { title: 'Tanks', sub: 'A duel in a walled arena.', opts: [{ id: 'two', title: 'Two fingers' + (last ? '  ·  last time' : ''), sub: 'One finger drives, a second finger fires: four fingers on the glass at once. Tap for a shell, hold for a big one.' }, { id: 'one', title: 'One thumb' + (!last ? '  ·  last time' : ''), sub: 'Just drive, one thumb each. The tank fires by itself when it has a clear shot; stand still a moment for a big one.' }] }, function (id) { manual = id === 'two'; K.set('tk.manual', manual); go(); }); }
    function go() { host.innerHTML = ''; c = K.canvas(host); ctx = c.ctx; lay(); round(null); K.seats(c.cv, onSeat, 'y'); stop = K.loop(frame); }
    begin();
    return { stop: function () { if (stop) stop(); }, resize: function () { /* the arena is generated for this size */ },
      peek: function () { return { S: function () { return S; }, G: function () { return G; }, step: step, setManual: function (m) { manual = m; }, go: go, fire: fire, stick: function (seat, vx, vy) { stick[seat] = vx || vy ? { id: 1, ax: 0, ay: 0, cx: vx * 60, cy: vy * 60, t0: 0, mv: 99 } : { id: 1, ax: 0, ay: 0, cx: 0, cy: 0, t0: 0, mv: 99 }; }, release: function (seat) { stick[seat] = null; }, round: round, ROWS: function () { return ROWS; }, COLS: COLS, T: function () { return T; }, solid: solid }; } };
  }

  root.CoupleTanks = { id: 'tanks', title: 'Tanks', blurb: 'Ricochets, walls and a duel in the maze.', music: 'play', make: make,
    how: ['Drive your tank in your half of the screen. <b>Two-finger mode:</b> one finger drives, a second finger fires (tap for a shell, hold and let go for a big one).', 'The turret turns to the other tank by itself. The <b>dotted line</b> shows your shell’s path, including one ricochet. Bricks crack, then break.', 'After thirty seconds a red <b>storm</b> closes in. Grab power-ups. First to two rounds.'] };
})(window);
