/* Couple Games — Street Fight (Duel room), rebuilt. Two fighters in a rainy neon alley, a thumb each on its own half of the screen (Rose on the left, Sky on the right). Each of you first picks a fighter:
     Ember (balanced), Gale (fast and light), Stone (slow, heavy, tough). Gestures, all in your own half:
     drag left or right ... walk        tap ............... punch (quick, light)       flick toward them ... kick (slow, heavy)
     flick up .............. jump        flick away ........ hop back                 hold still ......... block
     double-tap ............ fireball    flick DOWN with a full super meter ... SUPER (a huge fireball)
   Hits and blocks fill your super meter. Hit again quickly and it is a combo, each hit a little harder. Forty seconds a round, first to two rounds. Fighters are drawn with jointed limbs, so a punch really is an arm.
   Bot-tested only; the gestures are the thing to try on the phone. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2, WIN = 2, ROUND = 40;
  var COL = { a: [233, 120, 138], b: [143, 211, 255] };
  var KINDS = {
    ember: { n: 'Ember', tag: 'Balanced', spd: 1, dmg: 1, hp: 100, jump: 1, st: [3, 3, 3] },
    gale: { n: 'Gale', tag: 'Fast and light', spd: 1.28, dmg: 0.86, hp: 88, jump: 1.15, st: [5, 2, 2] },
    stone: { n: 'Stone', tag: 'Slow, heavy, tough', spd: 0.82, dmg: 1.28, hp: 118, jump: 0.9, st: [2, 5, 5] }
  };
  var MOVES = { punch: { t: 0.3, hit0: 0.08, hit1: 0.16, dmg: 7, reach: 58, stun: 0.28, kb: 110, h: 0 }, kick: { t: 0.56, hit0: 0.16, hit1: 0.28, dmg: 13, reach: 82, stun: 0.42, kb: 220, h: -8 } };

  function ik(ax, ay, bx, by, l1, l2, bend) { var dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1, dd = Math.min(d, l1 + l2 - 0.5), a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), ux = dx / d, uy = dy / d, ex = ax + ux * a, ey = ay + uy * a; return { j: [ex + bend * -uy * h, ey + bend * ux * h], e: [ax + ux * dd, ay + uy * dd] }; }

  function make(host, api) {
    var Z = 1.45, RA = 1; // the whole scene is drawn zoomed by Z (the game itself runs in unzoomed units)
    var nm = api.names, c = null, ctx = null, W = 0, H = 0, u = 1, gy = 0, S = null, stop = null, acc = 0, bgImg = null, G = { a: null, b: null }, pick = { a: null, b: null }, rain = [];

    function lay() { c.size(); W = c.W / Z; H = c.H / Z; u = W / 393; gy = H * 0.7; paint(); rain = []; for (var i = 0; i < 70; i++) rain.push({ x: Math.random() * W, y: Math.random() * H, v: 500 + Math.random() * 400 }); }
    function paint() {
      var d = c.d, b = document.createElement('canvas'); b.width = Math.round(W * Z * d); b.height = Math.round(H * Z * d); var g = b.getContext('2d'); g.setTransform(d * Z, 0, 0, d * Z, 0, 0);
      var sg = g.createLinearGradient(0, 0, 0, gy); sg.addColorStop(0, '#080a22'); sg.addColorStop(0.65, '#2a1c4a'); sg.addColorStop(1, '#7a3e62'); g.fillStyle = sg; g.fillRect(0, 0, W, gy);
      var r = 3, rn = function () { r = (r * 16807) % 2147483647; return r / 2147483647; }; for (var i = 0; i < 40; i++) { g.fillStyle = 'rgba(237,232,220,' + (0.12 + rn() * 0.3) + ')'; g.beginPath(); g.arc(rn() * W, rn() * gy * 0.35, 0.6 + rn(), 0, TAU); g.fill(); }
      var mg = g.createRadialGradient(W * 0.7, gy * 0.34, 4, W * 0.7, gy * 0.34, 60 * u); mg.addColorStop(0, 'rgba(255,236,190,.55)'); mg.addColorStop(1, 'rgba(255,236,190,0)'); g.fillStyle = mg; g.beginPath(); g.arc(W * 0.7, gy * 0.34, 60 * u, 0, TAU); g.fill(); g.fillStyle = '#F6E2B0'; g.beginPath(); g.arc(W * 0.7, gy * 0.34, 13 * u, 0, TAU); g.fill();
      for (var layer = 0; layer < 3; layer++) { var x = -10; while (x < W) { var bw = (34 + rn() * 60) * u, bh = (layer === 0 ? 150 + rn() * 130 : layer === 1 ? 100 + rn() * 90 : 56 + rn() * 50) * u; g.fillStyle = ['#150f2c', '#1c1438', '#261a46'][layer]; g.fillRect(x, gy - bh, bw, bh + 4);
        g.fillStyle = 'rgba(255,214,140,' + [0.28, 0.4, 0.5][layer] + ')'; for (var wy = gy - bh + 10 * u; wy < gy - 20 * u; wy += 16 * u) for (var wx = x + 6 * u; wx < x + bw - 8 * u; wx += 12 * u) if (rn() < 0.32) g.fillRect(wx, wy, 5 * u, 7 * u); x += bw + 3 * u; } }
      // neon signs
      [[0.15, 0.58, 'ROSE', '233,120,138'], [0.85, 0.54, 'SKY', '143,211,255'], [0.5, 0.46, 'BAR', '242,200,121']].forEach(function (s) { var sx = W * s[0], sy = gy * s[1]; g.fillStyle = 'rgba(' + s[3] + ',.16)'; g.beginPath(); g.arc(sx, sy, 56 * u, 0, TAU); g.fill(); g.strokeStyle = 'rgba(' + s[3] + ',.95)'; g.lineWidth = 3; g.strokeRect(sx - 30 * u, sy - 13 * u, 60 * u, 26 * u); g.fillStyle = 'rgba(' + s[3] + ',1)'; g.font = '700 ' + 15 * u + 'px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s[2], sx, sy); });
      var fg = g.createLinearGradient(0, gy, 0, H); fg.addColorStop(0, '#2c2440'); fg.addColorStop(1, '#100c1c'); g.fillStyle = fg; g.fillRect(0, gy, W, H - gy); g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(0, gy, W, 3);
      for (var k = 1; k < 6; k++) { g.strokeStyle = 'rgba(255,255,255,.06)'; g.beginPath(); g.moveTo(0, gy + k * k * 4 * u); g.lineTo(W, gy + k * k * 4 * u); g.stroke(); }
      [W * 0.05, W * 0.95].forEach(function (lx) { g.fillStyle = '#3a3050'; g.fillRect(lx - 2.5 * u, gy - 110 * u, 5 * u, 110 * u); var lg = g.createRadialGradient(lx, gy - 112 * u, 2, lx, gy - 112 * u, 60 * u); lg.addColorStop(0, 'rgba(255,220,150,.9)'); lg.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = lg; g.beginPath(); g.arc(lx, gy - 112 * u, 60 * u, 0, TAU); g.fill(); });
      // a crosswalk, the kerb, the middle of the road, and props at the edges for depth
      g.fillStyle = 'rgba(235,230,215,.07)'; for (var cz = 0; cz < 9; cz++) { var cx0 = W * (0.06 + cz * 0.11); g.beginPath(); g.moveTo(cx0, gy + 14 * u); g.lineTo(cx0 + 26 * u, gy + 14 * u); g.lineTo(cx0 + 40 * u, H); g.lineTo(cx0 + 4 * u, H); g.closePath(); g.fill(); }
      g.fillStyle = '#3a2f55'; g.fillRect(0, gy - 3 * u, W, 6 * u); g.strokeStyle = 'rgba(242,200,121,.22)'; g.lineWidth = 2 * u; g.setLineDash([16 * u, 14 * u]); g.beginPath(); g.moveTo(0, gy + (H - gy) * 0.66); g.lineTo(W, gy + (H - gy) * 0.66); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#17122a'; g.fillRect(-4, gy + 26 * u, 40 * u, 54 * u); g.fillStyle = '#231a3c'; g.fillRect(-4, gy + 22 * u, 44 * u, 8 * u); g.fillStyle = '#7a2e3a'; g.fillRect(W - 26 * u, gy + 40 * u, 14 * u, 24 * u); g.beginPath(); g.arc(W - 19 * u, gy + 40 * u, 7 * u, Math.PI, 0); g.fill();
      // puddle reflections of the neon
      g.fillStyle = 'rgba(233,120,138,.10)'; g.fillRect(W * 0.08, gy + 10 * u, W * 0.22, 5 * u); g.fillStyle = 'rgba(143,211,255,.10)'; g.fillRect(W * 0.7, gy + 18 * u, W * 0.2, 5 * u); bgImg = b;
    }
    function fighter(seat) { var K0 = KINDS[pick[seat]]; return { kind: pick[seat], hpMax: K0.hp, x: seat === 'a' ? W * 0.3 : W * 0.7, y: gy, vx: 0, vy: 0, face: seat === 'a' ? 1 : -1, hp: K0.hp, st: 'idle', t: 0, hit: false, walk: 0, block: false, fcd: 0, air: false, stun: 0, phase: 0, lean: 0, dash: 0, meter: 0, combo: 0, comboT: 0, trail: [], superT: 0, flashT: 0 }; }
    function newRound(keep) { S = { a: fighter('a'), b: fighter('b'), fb: [], ps: [], rings: [], t: ROUND, phase: 'intro', cd: 2.2, win: keep ? keep.win : { a: 0, b: 0 }, rn: keep ? keep.rn + 1 : 1, shake: 0, slow: 1, over: false, msg: '', msgT: 0, hs: 0, hold: {}, pops: [], flash: 0, superName: '' }; status(); }
    function status() { api.status(nm.a.name + ' ' + S.win.a + ' · ' + S.win.b + ' ' + nm.b.name); }
    function spark(x, y, n, col) { for (var i = 0; i < n; i++) { var a = Math.random() * TAU, v = (60 + Math.random() * 260) * u; S.ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0.18 + Math.random() * 0.25, m: 0.45, c: col, r: (1.5 + Math.random() * 3) * u }); } }
    function pop(x, y, t, col, big) { S.pops.push({ x: x, y: y, t: t, c: col || '#F2C879', l: 1.0, big: big }); }

    function can(F) { return S.phase === 'play' && F.st !== 'ko' && F.st !== 'hit' && F.st !== 'punch' && F.st !== 'kick' && F.st !== 'fire' && F.st !== 'super'; }
    function act(seat, kind, dir) {
      var F = S[seat], K0 = KINDS[F.kind]; if (S.phase !== 'play' || F.st === 'ko') return false;
      if (kind === 'punch' || kind === 'kick') { if (!can(F)) return false; F.st = kind; F.t = 0; F.hit = false; K.blip(kind === 'kick' ? 150 : 260, 0.05, 'triangle', 0.7); pop(F.x, F.y - 130 * u, kind === 'kick' ? 'KICK' : 'PUNCH', 'rgba(' + COL[seat] + ',.9)'); return true; }
      if (kind === 'jump') { if (F.air || !can(F)) return false; F.vy = -650 * u * K0.jump; F.vx = (dir || 0) * 150 * u * K0.spd; F.air = true; F.st = 'jump'; K.blip(400, 0.08, 'triangle', 0.6); return true; }
      if (kind === 'fire') { if (!can(F) || F.fcd > 0 || F.air) return false; F.st = 'fire'; F.t = 0; F.hit = false; F.fcd = 2.8; K.chime([392, 587.33], 0.08, 'triangle'); pop(F.x, F.y - 130 * u, 'FIREBALL', '#FFB060'); return true; }
      if (kind === 'dash') { if (!can(F) || F.air) return false; F.vx = (dir || 0) * 340 * u * K0.spd; F.dash = 0.22; return true; }
      if (kind === 'super') { if (!can(F) || F.meter < 100) return false; F.meter = 0; F.st = 'super'; F.t = 0; F.hit = false; S.hs = 0.4; S.flash = 1; S.superName = KINDS[F.kind].n; S.msg = KINDS[F.kind].n.toUpperCase() + '!'; S.msgT = 1; K.chime([392, 523.25, 784, 1046.5], 0.07, 'sawtooth'); return true; }
      return false;
    }
    function hurt(seat, atk, from, blockable) {
      var F = S[seat], O = S[from], blocked = F.block && F.st !== 'hit' && F.st !== 'ko' && !F.air && blockable !== false;
      O.comboT > 0 && !blocked ? O.combo++ : (O.combo = blocked ? 0 : 1); O.comboT = 0.9; var scale = 1 + 0.1 * Math.min(O.combo - 1, 4), dmg = Math.round(atk.dmg * KINDS[O.kind].dmg * scale);
      if (blocked) { dmg = Math.max(1, Math.round(dmg * (atk.sup ? 0.4 : 0.14))); F.vx = -F.face * 60 * u; F.dash = 0.1; F.meter = Math.min(100, F.meter + 3); spark(F.x + F.face * 18 * u, F.y - 78 * u, 8, [143, 211, 255]); K.blip(900, 0.06, 'square', 0.6); F.hp = Math.max(0, F.hp - dmg); S.rings.push({ x: F.x + F.face * 20 * u, y: F.y - 78 * u, r: 6, l: 0.3, c: '143,211,255' }); pop(F.x, F.y - 120 * u, 'BLOCKED', '#8FD3FF'); }
      else { F.hp = Math.max(0, F.hp - dmg); F.st = 'hit'; F.t = 0; F.stun = atk.stun; F.vx = -F.face * atk.kb * u; F.dash = 0.16; F.lean = 1; O.meter = Math.min(100, O.meter + Math.min(26, dmg * 1.5)); F.meter = Math.min(100, F.meter + Math.min(20, dmg * 0.9));
        spark(F.x + F.face * 14 * u, F.y - 74 * u, 14 + dmg, [255, 220, 120]); S.rings.push({ x: F.x + F.face * 14 * u, y: F.y - 74 * u, r: 6, l: 0.35, c: '255,230,150' }); K.thump(Math.min(1, dmg / 12), 160 - dmg * 4); K.noise(0.1, 300, 1500, 0.4); S.shake = Math.min(1, dmg / 12); S.hs = atk.sup ? 0.12 : 0.05; if (O.combo >= 2) pop(O.x, O.y - 150 * u, O.combo + ' HIT COMBO', '#F2C879', true); }
      if (F.hp <= 0) { F.st = 'ko'; F.t = 0; F.vx = -F.face * 150 * u; F.vy = -280 * u; F.air = true; var w = seat === 'a' ? 'b' : 'a'; S.phase = 'ko'; S.cd = 2.4; S.slow = 0.3; S.winner = w; S.win[w]++; S.msg = 'K.O.'; S.msgT = 2; K.chime([220, 165], 0.2, 'sawtooth'); S.shake = 1; S.flash = 0.8; }
    }

    function stepF(seat, dt) {
      var F = S[seat], O = S[seat === 'a' ? 'b' : 'a'], K0 = KINDS[F.kind]; F.fcd = Math.max(0, F.fcd - dt); F.lean = Math.max(0, F.lean - dt * 4); F.comboT = Math.max(0, F.comboT - dt); F.phase += dt * (Math.abs(F.vx) > 20 ? 9 * K0.spd : 2.2); F.flashT = Math.max(0, F.flashT - dt);
      if (F.st !== 'ko' && F.st !== 'hit' && !F.air && F.st !== 'punch' && F.st !== 'kick' && F.st !== 'fire' && F.st !== 'super') F.face = O.x >= F.x ? 1 : -1;
      if (F.st === 'ko') { F.vy += 1900 * u * dt; F.x += F.vx * dt; F.y += F.vy * dt; F.vx *= 0.97; if (F.y >= gy) { F.y = gy; F.vy = 0; F.vx *= 0.8; F.air = false; } return; }
      if (F.st === 'kick') { F.trail.push([F.x, F.y, F.t]); } if (F.trail.length > 6) F.trail.shift(); if (F.st !== 'kick' && F.trail.length) F.trail.shift();
      if (F.st === 'hit') { F.t += dt; if (F.t >= F.stun) { F.st = F.air ? 'jump' : 'idle'; F.block = F.block && S.hold[seat]; } }
      else if (F.st === 'punch' || F.st === 'kick') { var m = MOVES[F.st], slowK = F.kind === 'stone' ? 1.2 : F.kind === 'gale' ? 0.85 : 1; F.t += dt / slowK; if (!F.hit && F.t >= m.hit0 && F.t <= m.hit1) { var rr = m.reach * (F.kind === 'gale' && F.st === 'kick' ? 0.9 : 1); var hy = F.y - (78 + m.h) * u; var within = Math.abs(F.x - O.x) < (rr + 24) * u && Math.abs(hy - (O.y - 70 * u)) < 70 * u && ((O.x - F.x) * F.face > -10); if (within && O.st !== 'ko') { F.hit = true; hurt(O === S.a ? 'a' : 'b', m, seat); } } if (F.t >= m.t) { F.st = F.air ? 'jump' : 'idle'; } if (!F.air) F.vx *= 0.8; }
      else if (F.st === 'fire') { F.t += dt; if (!F.hit && F.t >= 0.22) { F.hit = true; S.fb.push({ x: F.x + F.face * 40 * u, y: F.y - 76 * u, vx: F.face * 330 * u, o: seat, l: 3, sup: false }); K.noise(0.25, 400, 2500, 0.5); } if (F.t >= 0.36) F.st = 'idle'; F.vx = 0; }
      else if (F.st === 'super') { F.t += dt; F.vx = 0; if (!F.hit && F.t >= 0.3) { F.hit = true; S.fb.push({ x: F.x + F.face * 40 * u, y: F.y - 76 * u, vx: F.face * 470 * u, o: seat, l: 3, sup: true }); K.noise(0.5, 200, 3000, 0.9); S.shake = 0.8; } if (F.t >= 0.7) F.st = 'idle'; }
      else if (F.st === 'jump' || F.air) { }
      else { if (F.block) { F.st = 'idle'; F.vx = 0; } else if (F.walk && F.dash <= 0) { F.vx = F.walk * 150 * u * K0.spd; F.st = 'idle'; } else if (F.dash <= 0) F.vx *= 0.6; }
      F.dash = Math.max(0, F.dash - dt);
      if (F.air) F.vy += 1900 * u * dt;
      F.x += F.vx * dt; F.y += F.vy * dt; if (F.y >= gy) { if (F.air) { spark(F.x, gy, 8, [200, 190, 220]); K.thump(0.25, 200); } F.y = gy; F.vy = 0; F.air = false; if (F.st === 'jump') { F.st = 'idle'; F.vx = 0; } }
      if (!F.air && Math.abs(F.vx) > 80 * u && Math.random() < 0.3) S.ps.push({ x: F.x, y: gy, vx: -F.face * 30 * u, vy: -20 * u, l: 0.3, m: 0.3, c: [200, 190, 220], r: 2 * u });
      F.x = Math.max(34 * u, Math.min(W - 34 * u, F.x));
    }
    function step(dt) {
      if (S.msgT > 0) S.msgT -= dt; S.shake = Math.max(0, S.shake - dt * 3); S.flash = Math.max(0, S.flash - dt * 2.5);
      rain.forEach(function (r) { r.y += r.v * dt; r.x -= 60 * dt; if (r.y > H) { r.y = -10; r.x = Math.random() * W; } });
      S.pops = S.pops.filter(function (p) { p.l -= dt; p.y -= 30 * u * dt; return p.l > 0; }); S.rings = S.rings.filter(function (r) { r.l -= dt; r.r += 140 * u * dt; return r.l > 0; });
      if (S.hs > 0) { S.hs -= dt; return; }
      var sdt = dt * S.slow; S.ps = S.ps.filter(function (p) { p.l -= sdt; p.x += p.vx * sdt; p.y += p.vy * sdt; p.vx *= 0.93; p.vy *= 0.93; return p.l > 0; });
      if (S.phase === 'intro') { S.cd -= dt; if (S.cd <= 0) { S.phase = 'play'; K.blip(700, 0.25, 'square', 1); } return; }
      if (S.phase === 'ko') { S.cd -= dt; S.slow = Math.min(1, S.slow + dt * 0.25); stepF('a', sdt); stepF('b', sdt); if (S.cd <= 0) { if (S.win[S.winner] >= WIN) finish(S.winner); else newRound({ win: S.win, rn: S.rn }); } return; }
      if (S.over) return;
      S.t -= dt; if (S.t <= 0) { S.t = 0; var w = S.a.hp / S.a.hpMax === S.b.hp / S.b.hpMax ? null : S.a.hp / S.a.hpMax > S.b.hp / S.b.hpMax ? 'a' : 'b'; S.phase = 'ko'; S.cd = 2; S.slow = 1; S.winner = w; if (w) S.win[w]++; S.msg = w ? 'Time!' : 'Draw'; S.msgT = 2; if (w) K.chime([523.25, 659.25], 0.15, 'sine'); }
      stepF('a', sdt); stepF('b', sdt);
      var A = S.a, B = S.b, ov = 44 * u - Math.abs(A.x - B.x); if (ov > 0 && !A.air && !B.air) { var dir = A.x <= B.x ? 1 : -1; A.x -= dir * ov / 2; B.x += dir * ov / 2; }
      S.fb = S.fb.filter(function (f) { f.l -= sdt; f.x += f.vx * sdt; if (f.x < -30 || f.x > W + 30 || f.l <= 0) return false; var tgt = S[f.o === 'a' ? 'b' : 'a'], ts = f.o === 'a' ? 'b' : 'a'; if (tgt.st !== 'ko' && Math.abs(f.x - tgt.x) < (f.sup ? 40 : 28) * u && Math.abs(f.y - (tgt.y - 70 * u)) < (f.sup ? 80 : 56) * u) { hurt(ts, { dmg: f.sup ? 26 : 11, stun: f.sup ? 0.6 : 0.32, kb: f.sup ? 340 : 160, sup: f.sup }, f.o); spark(f.x, f.y, f.sup ? 40 : 16, [255, 160, 60]); return false; } return true; });
      for (var i = 0; i < S.fb.length; i++) for (var j = i + 1; j < S.fb.length; j++) if (S.fb[i].o !== S.fb[j].o && Math.abs(S.fb[i].x - S.fb[j].x) < 24 * u) { spark(S.fb[i].x, S.fb[i].y, 14, [255, 230, 160]); S.fb[i].l = S.fb[j].l = 0; }
    }
    function finish(w) {
      S.over = true; S.phase = 'over'; K.bump('played'); var l = w === 'a' ? 'b' : 'a'; api.status(nm[w].name + ' wins'); K.chime([392, 523.25, 659.25, 783.99, 1046.5], 0.14, 'sine'); for (var i = 0; i < 80; i++) S.ps.push({ x: Math.random() * W, y: -Math.random() * 100, vx: (Math.random() - 0.5) * 80, vy: 80 + Math.random() * 200, l: 3, m: 3, c: i % 3 === 0 ? [242, 200, 121] : COL[w], r: 3 + Math.random() * 4 });
      K.card(host, { title: nm[w].name + ' wins!', sub: nm[w].name + ' (' + KINDS[S[w].kind].n + ') takes it ' + S.win[w] + ' to ' + S.win[l] + '. Hands up, both of you: that was a proper fight.', color: 'rgb(' + COL[w] + ')', delay: 1.4, buttons: [{ label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, function () { newRound(null); }); } }, { label: 'Rematch', fn: function () { newRound(null); } }, { label: 'New fighters', fn: select }, { label: 'Home', quiet: 1, fn: api.close }] });
    }

    // ----- drawing a fighter: a jointed body -----
    function limb(pts, w, col) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.stroke(); }
    function drawF(seat) {
      var F = S[seat], col = COL[seat], cs = 'rgb(' + col + ')', dk = 'rgb(' + col.map(function (v) { return Math.round(v * 0.55); }) + ')', f = F.face, X = F.x, Y = F.y, s = u, lean = F.lean * 9 * s * -f, st = F.st, K0 = F.kind;
      ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(X, gy + 3, 34 * s * (F.air ? 0.55 : 1), 7 * s, 0, 0, TAU); ctx.fill();
      F.trail.forEach(function (tr, i) { ctx.globalAlpha = 0.07 * (i + 1); ctx.fillStyle = cs; ctx.beginPath(); ctx.ellipse(tr[0] + f * 20 * s, tr[1] - 36 * s, 12 * s, 24 * s, 0, 0, TAU); ctx.fill(); }); ctx.globalAlpha = RA;
      if (st === 'ko') { ctx.translate(X, Y); ctx.rotate(-f * 1.45 * Math.min(1, F.t * 3 + 0.5)); ctx.translate(-X, -Y); }
      var bob = (st === 'idle' && !F.air && Math.abs(F.vx) < 20) ? Math.sin(F.phase) * 1.8 * s : 0, crouch = F.block ? 8 * s : 0, hip = [X + lean * 0.3, Y - 52 * s + bob + crouch], sh = [X + lean + f * (st === 'punch' || st === 'kick' ? 2 * s : 0), Y - 90 * s + bob + crouch * 0.8], head = [sh[0] + lean * 0.4 + f * 2 * s, sh[1] - 17 * s];
      var wp = Math.sin(F.phase), ft = [[hip[0] + f * (14 * s + wp * 12 * s), Y - Math.max(0, Math.cos(F.phase)) * 5 * s], [hip[0] - f * (12 * s + wp * 12 * s), Y - Math.max(0, -Math.cos(F.phase)) * 5 * s]];
      if (Math.abs(F.vx) < 20 && st === 'idle') ft = [[hip[0] + f * 16 * s, Y], [hip[0] - f * 14 * s, Y]];
      var hf = [sh[0] + f * 26 * s, sh[1] + 8 * s + bob], hb = [sh[0] + f * 14 * s, sh[1] + 20 * s];
      if (F.air) { ft = [[hip[0] + f * 16 * s, Y - 14 * s], [hip[0] - f * 6 * s, Y - 6 * s]]; hf = [sh[0] + f * 20 * s, sh[1] - 8 * s]; hb = [sh[0] - f * 4 * s, sh[1] - 2 * s]; }
      if (st === 'punch') { var pp = Math.min(1, F.t / 0.08), qq = F.t > 0.16 ? Math.max(0, 1 - (F.t - 0.16) / 0.14) : 1, e = Math.min(pp, qq); hf = [sh[0] + f * (26 + 44 * e) * s, sh[1] + (8 - 8 * e) * s]; hb = [sh[0] + f * 10 * s, sh[1] + 20 * s]; }
      if (st === 'kick') { var p2 = Math.min(1, F.t / 0.16), q2 = F.t > 0.28 ? Math.max(0, 1 - (F.t - 0.28) / 0.28) : 1, e2 = Math.min(p2, q2); ft[0] = [hip[0] + f * (18 + 62 * e2) * s, Y - (20 + 36 * e2) * s]; hf = [sh[0] + f * 16 * s, sh[1] + 10 * s]; hb = [sh[0] - f * 6 * s, sh[1] + 14 * s]; }
      if (st === 'fire' || st === 'super') { var e3 = Math.min(1, F.t / 0.2); hf = [sh[0] + f * (22 + 24 * e3) * s, sh[1] + 6 * s]; hb = [sh[0] + f * (18 + 20 * e3) * s, sh[1] + 12 * s]; ctx.fillStyle = 'rgba(255,170,70,' + 0.8 * e3 + ')'; ctx.beginPath(); ctx.arc(sh[0] + f * 54 * s, sh[1] + 8 * s, (st === 'super' ? 16 : 8) * s * e3, 0, TAU); ctx.fill(); if (st === 'super') { ctx.globalCompositeOperation = 'lighter'; var ag = ctx.createRadialGradient(X, Y - 60 * s, 4, X, Y - 60 * s, 90 * s); ag.addColorStop(0, 'rgba(255,230,160,.6)'); ag.addColorStop(1, 'rgba(255,230,160,0)'); ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(X, Y - 60 * s, 90 * s, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; } }
      if (F.block && st !== 'ko') { hf = [sh[0] + f * 22 * s, sh[1] - 6 * s]; hb = [sh[0] + f * 18 * s, sh[1] + 4 * s]; ctx.strokeStyle = 'rgba(143,211,255,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X + f * 14 * s, Y - 76 * s, 40 * s, f > 0 ? -1.2 : Math.PI - 1.2, f > 0 ? 1.2 : Math.PI + 1.2); ctx.stroke(); }
      if (st === 'hit') { hf = [sh[0] - f * 8 * s, sh[1] - 6 * s]; hb = [sh[0] - f * 16 * s, sh[1] + 6 * s]; }
      var skin = '#EDD2B6', pants = K0 === 'stone' ? '#2d2b3c' : '#EFEAE0', pdk = K0 === 'stone' ? '#1f1e2c' : '#cfc9bc', LEG = 28 * s, ARM = 21 * s, bk = ik(hip[0], hip[1], ft[1][0], ft[1][1], LEG, LEG, -f), fr = ik(hip[0], hip[1], ft[0][0], ft[0][1], LEG, LEG, -f), ab = ik(sh[0], sh[1] + 4 * s, hb[0], hb[1], ARM, ARM, f), af = ik(sh[0], sh[1] + 4 * s, hf[0], hf[1], ARM, ARM, f);
      limb([[hip[0], hip[1]], bk.j, bk.e], 10.5 * s, pdk); ctx.fillStyle = '#16151f'; ctx.beginPath(); ctx.ellipse(bk.e[0] + f * 4 * s, bk.e[1] - 1, 9 * s, 4.5 * s, 0, 0, TAU); ctx.fill();
      limb([[sh[0], sh[1] + 4 * s], ab.j, ab.e], 8 * s, skin); limb([[sh[0], sh[1] + 4 * s], ab.j], 9.5 * s, dk);
      // torso: a gi in your colour, with a belt
      ctx.fillStyle = cs; ctx.beginPath(); ctx.moveTo(sh[0] - 14 * s, sh[1]); ctx.lineTo(sh[0] + 14 * s, sh[1]); ctx.lineTo(hip[0] + 12 * s, hip[1] + 2 * s); ctx.lineTo(hip[0] - 12 * s, hip[1] + 2 * s); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(sh[0] - 14 * s, sh[1], 10 * s, 5 * s); ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(sh[0] - 3 * s, sh[1]); ctx.lineTo(sh[0] + f * 6 * s, hip[1]); ctx.lineTo(sh[0] + f * 10 * s, hip[1]); ctx.lineTo(sh[0] + 4 * s, sh[1]); ctx.fill(); ctx.fillStyle = K0 === 'stone' ? '#111' : '#F2C879'; ctx.fillRect(hip[0] - 13 * s, hip[1] - 4 * s, 26 * s, 6 * s);
      limb([[hip[0], hip[1]], fr.j, fr.e], 11 * s, pants); ctx.fillStyle = '#16151f'; ctx.beginPath(); ctx.ellipse(fr.e[0] + f * 4 * s, fr.e[1] - 1, 10 * s, 5 * s, 0, 0, TAU); ctx.fill();
      limb([[sh[0], sh[1] + 4 * s], af.j, af.e], 8 * s, skin); limb([[sh[0], sh[1] + 4 * s], af.j], 10 * s, cs); ctx.fillStyle = '#F4F0E6'; ctx.beginPath(); ctx.arc(af.e[0], af.e[1], 6 * s, 0, TAU); ctx.fill();
      // the head: hair by fighter, a headband that flutters
      ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(head[0], head[1], 12 * s, 0, TAU); ctx.fill();
      if (K0 === 'ember') { ctx.fillStyle = '#3a1d18'; for (var i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(head[0] - 12 * s + i * 7 * s, head[1] - 5 * s); ctx.lineTo(head[0] - 8 * s + i * 7 * s - f * 3 * s, head[1] - 22 * s); ctx.lineTo(head[0] - 4 * s + i * 7 * s, head[1] - 6 * s); ctx.fill(); } }
      else if (K0 === 'gale') { ctx.fillStyle = '#20243a'; ctx.beginPath(); ctx.arc(head[0], head[1] - 3 * s, 12.5 * s, Math.PI, TAU); ctx.fill(); ctx.strokeStyle = '#20243a'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(head[0] - f * 10 * s, head[1] - 4 * s); ctx.quadraticCurveTo(head[0] - f * 26 * s, head[1] + Math.sin(F.phase * 1.2) * 6 * s, head[0] - f * 30 * s, head[1] + 14 * s + Math.sin(F.phase * 1.2) * 4 * s); ctx.stroke(); }
      else { ctx.fillStyle = '#16151f'; ctx.beginPath(); ctx.arc(head[0], head[1] + 4 * s, 12.5 * s, 0.2, Math.PI - 0.2); ctx.fill(); }
      ctx.fillStyle = cs; ctx.fillRect(head[0] - 12 * s, head[1] - 6 * s, 24 * s, 5 * s); ctx.strokeStyle = cs; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(head[0] - f * 12 * s, head[1] - 4 * s); ctx.lineTo(head[0] - f * (22 + Math.sin(F.phase * 2) * 3) * s, head[1] + 3 * s); ctx.stroke();
      ctx.fillStyle = '#1b1530'; ctx.beginPath(); ctx.arc(head[0] + f * 6 * s, head[1] - 0.5 * s, 1.8 * s, 0, TAU); ctx.fill(); ctx.strokeStyle = '#1b1530'; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(head[0] + f * 3 * s, head[1] - 4 * s); ctx.lineTo(head[0] + f * 10 * s, head[1] - 3 * s); ctx.stroke(); ctx.beginPath(); ctx.arc(head[0] + f * 6 * s, head[1] + 6 * s, (st === 'punch' || st === 'kick' || st === 'hit' ? 3 : 1.5) * s, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    function draw(t) {
      ctx.save(); ctx.scale(Z, Z); if (S.shake > 0) ctx.translate((Math.random() - 0.5) * S.shake * 10, (Math.random() - 0.5) * S.shake * 6); ctx.drawImage(bgImg, 0, 0, W, H);
      var fl = 0.8 + 0.2 * Math.sin(t * 17) * Math.sin(t * 5.3); ctx.fillStyle = 'rgba(255,200,160,' + (0.025 * fl) + ')'; ctx.fillRect(0, 0, W, gy);
      ctx.strokeStyle = 'rgba(190,210,255,.18)'; ctx.lineWidth = 1; ctx.beginPath(); rain.forEach(function (r) { ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - 3, r.y + 12); }); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.rect(0, gy + 2, W, H); ctx.clip(); RA = 0.17; ['a', 'b'].forEach(function (sd) { ctx.save(); ctx.translate(0, 2 * gy + 3 * u); ctx.scale(1, -1); drawF(sd); ctx.restore(); }); RA = 1; ctx.restore();
      drawF('a'); drawF('b');
      S.fb.forEach(function (f) { var R = (f.sup ? 44 : 26) * u, g = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, R); g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(0.4, 'rgba(255,170,60,.9)'); g.addColorStop(1, 'rgba(255,100,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, R, 0, TAU); ctx.fill(); if (f.sup) { ctx.strokeStyle = 'rgba(255,230,160,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - Math.sign(f.vx) * 110 * u, f.y); ctx.stroke(); } });
      S.rings.forEach(function (r) { ctx.strokeStyle = 'rgba(' + r.c + ',' + Math.max(0, r.l * 3) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, TAU); ctx.stroke(); });
      S.ps.forEach(function (p) { ctx.fillStyle = 'rgba(' + p.c + ',' + Math.max(0, p.l / p.m) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); });
      S.pops.forEach(function (p) { ctx.globalAlpha = Math.min(1, p.l * 2); ctx.fillStyle = p.c; ctx.font = '700 ' + (p.big ? 22 : 13) * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(p.t, p.x, p.y); ctx.globalAlpha = 1; });
      // health, super meter, names, rounds, the clock
      [['a', 12, 1], ['b', W - 12, -1]].forEach(function (z) { var s = z[0], x = z[1], dir = z[2], bw = W * 0.38, F = S[s], hp = F.hp / F.hpMax, col = COL[s]; ctx.fillStyle = 'rgba(14,17,32,.88)'; ctx.fillRect(dir > 0 ? x : x - bw, 58, bw, 16); var hg = ctx.createLinearGradient(0, 60, 0, 72); hg.addColorStop(0, hp > 0.3 ? 'rgb(' + col.map(function (v) { return Math.min(255, v + 30); }) + ')' : '#ff8a96'); hg.addColorStop(1, hp > 0.3 ? 'rgb(' + col + ')' : '#c94a5a'); ctx.fillStyle = hg; var fw = (bw - 4) * hp; ctx.fillRect(dir > 0 ? x + 2 : x - 2 - fw, 60, fw, 12); ctx.strokeStyle = 'rgba(242,200,121,.5)'; ctx.strokeRect(dir > 0 ? x : x - bw, 58, bw, 16);
        var mw = bw * F.meter / 100; ctx.fillStyle = 'rgba(14,17,32,.88)'; ctx.fillRect(dir > 0 ? x : x - bw, 77, bw, 7); ctx.fillStyle = F.meter >= 100 ? 'rgba(255,220,120,' + (0.7 + 0.3 * Math.sin(t * 10)) + ')' : '#c9a0ff'; ctx.fillRect(dir > 0 ? x : x - mw, 77, mw, 7);
        ctx.fillStyle = 'rgb(' + col + ')'; ctx.font = '600 ' + Math.max(8, Math.min(11, 11 * W / 262)) + 'px -apple-system,sans-serif'; ctx.textAlign = dir > 0 ? 'left' : 'right'; ctx.fillText(nm[s].name.toUpperCase() + (W >= 250 ? ' · ' + KINDS[F.kind].n : ''), x, 98); for (var i = 0; i < WIN; i++) { ctx.beginPath(); ctx.arc(dir > 0 ? x + bw - 6 - i * 14 : x - bw + 6 + i * 14, 98 - 3, 4.5, 0, TAU); if (i < S.win[s]) { ctx.fillStyle = '#F2C879'; ctx.fill(); } else { ctx.strokeStyle = 'rgba(242,200,121,.5)'; ctx.stroke(); } }
        if (F.meter >= 100) { ctx.fillStyle = '#F2C879'; ctx.font = '700 10px -apple-system,sans-serif'; ctx.textAlign = dir > 0 ? 'left' : 'right'; ctx.fillText('SUPER READY: FLICK DOWN', x, 114); } });
      ctx.fillStyle = '#EDE8DC'; ctx.font = '700 26px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(Math.ceil(S.t), W / 2, 76);
      if (S.phase === 'intro') { var sc = 1 + Math.max(0, S.cd - 1.1) * 0.15; ctx.fillStyle = '#F2C879'; ctx.font = '700 ' + 54 * u * sc + 'px Georgia,serif'; ctx.fillText(S.cd > 1.1 ? 'Round ' + S.rn : 'Fight!', W / 2, H * 0.36); }
      if (S.msgT > 0) { ctx.fillStyle = '#F2C879'; ctx.font = '700 ' + 70 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.globalAlpha = Math.min(1, S.msgT); ctx.fillText(S.msg, W / 2, H * 0.42); ctx.globalAlpha = 1; }
      if (S.flash > 0) { ctx.fillStyle = 'rgba(255,240,210,' + S.flash * 0.5 + ')'; ctx.fillRect(0, 0, W, H); }
      var vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.4, W / 2, H / 2, Math.max(W, H) * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.4)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      ctx.restore(); legend('a', t); legend('b', t);
    }
    // ----- the moves, always on screen: one card at the foot of each half, in screen pixels (not the zoomed scene) -----
    function legend(seat, t) {
      if (!S) return; var F = S[seat], sw = c.W, sh = c.H, hw = sw / 2, k = Math.max(0.82, Math.min(1.2, sw / 393)), pw = hw - 12, ph = 132 * k, px = seat === 'a' ? 6 : hw + 6, py = sh - ph - 6, col = COL[seat];
      var tw = F.face > 0 ? '\u2192' : '\u2190', aw = F.face > 0 ? '\u2190' : '\u2192', ready = F.meter >= 100;
      var M = [['Drag \u2194', 'Walk'], ['Tap', 'Punch'], ['Flick toward ' + tw, 'Kick'], ['Flick away ' + aw, 'Hop back'], ['Flick up \u2191', 'Jump'], ['Hold still', 'Block'], ['Tap twice', 'Fireball'], [ready ? 'Flick down \u2193' : 'Flick \u2193, full bar', 'SUPER']];
      ctx.save(); ctx.fillStyle = 'rgba(10,11,28,.78)'; ctx.strokeStyle = 'rgba(' + col + ',.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px + 10, py); ctx.arcTo(px + pw, py, px + pw, py + ph, 10); ctx.arcTo(px + pw, py + ph, px, py + ph, 10); ctx.arcTo(px, py + ph, px, py, 10); ctx.arcTo(px, py, px + pw, py, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.fillStyle = 'rgb(' + col + ')'; ctx.font = '700 ' + 9.5 * k + 'px -apple-system,sans-serif'; ctx.fillText((nm[seat].name + ' \u00b7 your thumb, your half').toUpperCase(), px + 9, py + 14 * k);
      var cw = (pw - 18) / 2, rh = 26 * k, y0 = py + 20 * k;
      M.forEach(function (m, i) {
        var cx = px + 9 + (i % 2) * cw, cy = y0 + Math.floor(i / 2) * rh, sup = i === 7, glow = sup && ready ? 0.65 + 0.35 * Math.sin(t * 9) : 0;
        ctx.fillStyle = sup ? 'rgba(242,200,121,' + (ready ? 0.12 + 0.2 * glow : 0.06) + ')' : 'rgba(255,255,255,.05)'; ctx.beginPath(); ctx.rect(cx - 2, cy, cw - 3, rh - 3); ctx.fill();
        if (sup) { ctx.strokeStyle = 'rgba(242,200,121,' + (ready ? 0.9 : 0.3) + ')'; ctx.lineWidth = 1; ctx.strokeRect(cx - 1.5, cy + 0.5, cw - 4, rh - 4); }
        var sz = 9 * k; ctx.font = sz + 'px -apple-system,sans-serif'; while (sz > 6.5 && ctx.measureText(m[0]).width > cw - 10) { sz -= 0.5; ctx.font = sz + 'px -apple-system,sans-serif'; }
        ctx.fillStyle = 'rgba(237,232,220,.7)'; ctx.fillText(m[0], cx + 3, cy + 9.5 * k);
        ctx.font = '700 ' + 12 * k + 'px Georgia,serif'; ctx.fillStyle = sup ? (ready ? '#F2C879' : 'rgba(242,200,121,.6)') : '#F4F1E8'; ctx.fillText(m[1], cx + 3, cy + 21 * k);
      });
      ctx.restore();
    }
    function frame(dt, t) { acc += dt; var n = 0; while (acc >= 1 / 60 && n < 4) { step(1 / 60); acc -= 1 / 60; n++; } if (acc > 0.1) acc = 0; draw(t); }

    // ----- one thumb, one fighter: the gestures -----
    function gesture(seat, type, x, y) {
      if (!S) return; var F = S[seat], g = G[seat], now = performance.now(); S.hold = S.hold || {};
      if (type === 'down') { G[seat] = g = { x0: x, y0: y, t0: now, moved: false, fl: false, last: g ? g.last : 0, bt: setTimeout(function () { if (G[seat] === g && !g.moved && !g.fl) { F.block = true; S.hold[seat] = true; pop(F.x, F.y - 130 * u, 'BLOCK', '#8FD3FF'); } }, 240) }; S.rings.push({ x: seatPos(x) / Z, y: y / Z, r: 4, l: 0.25, c: COL[seat] }); }
      else if (type === 'move' && g) {
        var dx = x - g.x0, dy = y - g.y0, toward = (dx > 0) === (F.face > 0);
        if (!g.fl && now - g.t0 < 230) { if (dy > 46 && Math.abs(dx) < 70) { act(seat, 'super'); g.fl = true; g.moved = true; } else if (dy < -46 && Math.abs(dx) < 70) { act(seat, 'jump', 0); g.fl = true; g.moved = true; } else if (Math.abs(dx) > 62 && Math.abs(dy) < 50) { if (toward) act(seat, 'kick'); else act(seat, 'dash', -F.face); g.fl = true; g.moved = true; } }
        if (!g.fl && Math.abs(dx) > 18) { g.moved = true; F.walk = dx > 0 ? 1 : -1; F.block = false; S.hold[seat] = false; clearTimeout(g.bt); } else if (!g.fl && Math.abs(dx) < 10 && F.walk && g.moved) F.walk = 0;
      } else if (type === 'up' && g) {
        clearTimeout(g.bt); F.walk = 0; F.block = false; S.hold[seat] = false;
        if (!g.moved && !g.fl && now - g.t0 < 260) { if (now - g.last < 330) { act(seat, 'fire'); g.last = 0; } else { act(seat, 'punch'); g.last = now; } }
        var keep = g.last; G[seat] = { last: keep, x0: 0, y0: 0, t0: 0, moved: true, fl: true, bt: 0 };
      }
    }
    function seatPos(x) { return x; }

    // ----- choosing a fighter -----
    K.css('fighter', '.fs{position:absolute;inset:0;display:flex;background:#0a0b1c;z-index:26}.fs-h{flex:1;min-width:0;padding:.7rem .6rem;display:flex;flex-direction:column;gap:.5rem;justify-content:center}.fs-h.a{background:linear-gradient(180deg,rgba(233,120,138,.1),transparent)}.fs-h.b{background:linear-gradient(180deg,rgba(143,211,255,.1),transparent)}' +
      '.fs-t{text-align:center;font-size:.8rem;letter-spacing:.08em;text-transform:uppercase;font-weight:600}.fs-h.a .fs-t{color:var(--rose)}.fs-h.b .fs-t{color:var(--sky)}' +
      '.fs-c{border-radius:14px;border:1.5px solid var(--border);background:var(--surface);padding:.6rem .6rem;color:var(--ink);text-align:left}.fs-h.a .fs-c.on{border-color:var(--rose);background:rgba(233,120,138,.18)}.fs-h.b .fs-c.on{border-color:var(--sky);background:rgba(143,211,255,.18)}' +
      '.fs-c b{display:block;font-family:var(--serif);font-weight:normal;font-size:1.1rem}.fs-c span{display:block;color:var(--ink-muted);font-size:.78rem;margin-bottom:.3rem}.fs-s{display:flex;gap:.25rem;align-items:center;font-size:.64rem;color:var(--ink-faint);letter-spacing:.06em;text-transform:uppercase}.fs-s i{flex:1;height:5px;border-radius:3px;background:#2B3252;position:relative;overflow:hidden}.fs-s i u{position:absolute;inset:0;width:var(--w);background:var(--gold);text-decoration:none}' +
      '.fs-go{position:absolute;left:50%;bottom:calc(var(--bot) + 1rem);transform:translateX(-50%);min-height:50px;padding:0 2rem;border-radius:15px;border:none;background:linear-gradient(180deg,#f6d38e,#e8b85c);color:#241a06;font-weight:600;font-size:1.05rem}.fs-go:disabled{opacity:.3}');
    function select() {
      if (stop) { stop(); stop = null; } host.innerHTML = ''; pick = { a: null, b: null }; var box = K.el('div', 'fs'), go = K.btn('fs-go', 'Fight!', function () { if (pick.a && pick.b) { box.remove(); start(); } }); go.disabled = true;
      ['a', 'b'].forEach(function (s) { var h = K.el('div', 'fs-h ' + s); h.appendChild(K.el('div', 'fs-t', nm[s].name + ', choose'));
        Object.keys(KINDS).forEach(function (k) { var Q = KINDS[k], d = K.el('div', 'fs-c'); d.innerHTML = '<b>' + Q.n + '</b><span>' + Q.tag + '</span>' + ['Speed', 'Power', 'Health'].map(function (n, i) { return '<div class="fs-s">' + n + '<i><u style="--w:' + Q.st[i] * 20 + '%"></u></i></div>'; }).join(''); d.addEventListener('click', function () { pick[s] = k; [].forEach.call(h.querySelectorAll('.fs-c'), function (x) { x.classList.remove('on'); }); d.classList.add('on'); K.tick(1); go.disabled = !(pick.a && pick.b); }); h.appendChild(d); });
        box.appendChild(h); }); box.appendChild(go); host.appendChild(box);
    }
    function start() { host.innerHTML = ''; c = K.canvas(host); ctx = c.ctx; lay(); newRound(null); K.seats(c.cv, gesture, 'x'); stop = K.loop(frame); }
    select();
    return { stop: function () { if (stop) stop(); }, resize: function () { if (c && S) lay(); },
      peek: function () { return { S: function () { return S; }, step: step, act: act, newRound: newRound, gesture: gesture, set: function (seat, o) { Object.assign(S[seat], o); }, W: function () { return W; }, pick: function (a, b) { pick = { a: a, b: b }; host.innerHTML = ''; start(); } }; } };
  }

  root.CoupleFight = { id: 'fight', title: 'Street Fight', blurb: 'Punch, kick, block, fireball.', music: 'play', make: make,
    how: ['Pick a fighter each. Then use your thumb on <b>your half</b> (the moves are listed at the foot of your half the whole fight): <b>drag</b> to walk, <b>tap</b> to punch, <b>flick toward them</b> to kick, <b>flick away</b> to hop back, <b>flick up</b> to jump, <b>hold still</b> to block, <b>tap twice</b> for a fireball.', 'Hits and blocks fill your purple <b>super meter</b>. When it glows gold, <b>flick down</b> for your SUPER. Chain hits for a combo.', 'Forty seconds a round. First to two rounds wins.'] };
})(window);
