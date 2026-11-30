/* Couple Games — Street Fight (Duel room). Two fighters on a night street, a thumb each on its own half of the screen (Rose on the left, Sky on the right). Gestures, all in your own half:
     drag left or right ........... walk (a floating stick, like the other games)
     tap .......................... punch (quick, light)
     flick toward your opponent ... kick (slow, heavy)
     flick up ..................... jump (flick away from them to hop back)
     hold still ................... block (hands up, only for as long as you hold)
     double-tap ................... fireball (takes a moment, then every few seconds)
   A hundred health each, sixty seconds a round, first to two rounds. Blocked hits barely hurt; a fireball can be jumped. There are no combos, only reading the other one. Bot-tested only; the gestures are the
   thing to try on the phone. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2, WIN = 2, ROUND = 60;
  var COL = { a: [233, 120, 138], b: [143, 211, 255] };
  var MOVES = { punch: { t: 0.3, hit0: 0.08, hit1: 0.16, dmg: 7, reach: 58, stun: 0.28, kb: 110, h: 0 }, kick: { t: 0.56, hit0: 0.16, hit1: 0.28, dmg: 13, reach: 82, stun: 0.42, kb: 220, h: -8 } };

  function make(host, api) {
    var nm = api.names, c = K.canvas(host), ctx = c.ctx, W = 0, H = 0, u = 1, gy = 0, S = null, stop = null, acc = 0, bgImg = null, G = { a: null, b: null };

    function lay() { c.size(); W = c.W; H = c.H; u = W / 393; gy = H * 0.74; paint(); }
    function paint() {
      var d = c.d, b = document.createElement('canvas'); b.width = Math.round(W * d); b.height = Math.round(H * d); var g = b.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      var sg = g.createLinearGradient(0, 0, 0, gy); sg.addColorStop(0, '#0B0D26'); sg.addColorStop(0.7, '#3a2650'); sg.addColorStop(1, '#a85a6c'); g.fillStyle = sg; g.fillRect(0, 0, W, gy);
      var r = 3, rn = function () { r = (r * 16807) % 2147483647; return r / 2147483647; }; for (var i = 0; i < 50; i++) { g.fillStyle = 'rgba(237,232,220,' + (0.15 + rn() * 0.4) + ')'; g.beginPath(); g.arc(rn() * W, rn() * gy * 0.45, 0.6 + rn(), 0, TAU); g.fill(); }
      g.fillStyle = '#F2C879'; g.beginPath(); g.arc(W * 0.8, gy * 0.22, 20 * u, 0, TAU); g.fill();
      for (var layer = 0; layer < 2; layer++) { g.fillStyle = layer ? '#161228' : '#241a3c'; var x = -10; while (x < W) { var bw = (30 + rn() * 50) * u, bh = (layer ? 60 + rn() * 70 : 110 + rn() * 90) * u; g.fillRect(x, gy - bh - layer * 0, bw, bh + 4); g.fillStyle = 'rgba(255,215,140,' + (layer ? 0.5 : 0.3) + ')'; for (var wy = gy - bh + 10 * u; wy < gy - 20 * u; wy += 16 * u) for (var wx = x + 6 * u; wx < x + bw - 8 * u; wx += 12 * u) if (rn() < 0.35) g.fillRect(wx, wy, 5 * u, 7 * u); g.fillStyle = layer ? '#161228' : '#241a3c'; x += bw + 3 * u; } }
      var fg = g.createLinearGradient(0, gy, 0, H); fg.addColorStop(0, '#2b2438'); fg.addColorStop(1, '#14101e'); g.fillStyle = fg; g.fillRect(0, gy, W, H - gy); g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2; for (var k = 1; k < 5; k++) { g.beginPath(); g.moveTo(0, gy + k * k * 4 * u); g.lineTo(W, gy + k * k * 4 * u); g.stroke(); } g.fillStyle = '#F2C879'; for (var lx = W * 0.08; lx < W; lx += W * 0.84) { g.fillRect(lx - 2, gy - 90 * u, 4 * u, 90 * u); g.beginPath(); g.arc(lx, gy - 92 * u, 6 * u, 0, TAU); g.fill(); }
      bgImg = b;
    }
    function fighter(seat) { return { x: seat === 'a' ? W * 0.3 : W * 0.7, y: gy, vx: 0, vy: 0, face: seat === 'a' ? 1 : -1, hp: 100, st: 'idle', t: 0, hit: false, walk: 0, block: false, fcd: 0, air: false, stun: 0, phase: 0, lean: 0, dash: 0 }; }
    function newRound(keep) { S = { a: fighter('a'), b: fighter('b'), fb: [], ps: [], t: ROUND, phase: 'intro', cd: 2.2, win: keep ? keep.win : { a: 0, b: 0 }, rn: keep ? keep.rn + 1 : 1, shake: 0, slow: 1, over: false, msg: '', msgT: 0, hs: 0 }; status(); }
    function status() { api.status(nm.a.name + ' ' + S.win.a + ' · ' + S.win.b + ' ' + nm.b.name); }
    function spark(x, y, n, col) { for (var i = 0; i < n; i++) { var a = Math.random() * TAU, v = (60 + Math.random() * 260) * u; S.ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0.18 + Math.random() * 0.25, m: 0.45, c: col, r: (1.5 + Math.random() * 3) * u }); } }

    // ----- actions (gestures and tests both come through here) -----
    function can(F) { return S.phase === 'play' && F.st !== 'ko' && F.st !== 'hit' && F.st !== 'punch' && F.st !== 'kick' && F.st !== 'fire'; }
    function act(seat, kind, dir) {
      var F = S[seat]; if (S.phase !== 'play' || F.st === 'ko') return false;
      if (kind === 'punch' || kind === 'kick') { if (!can(F)) return false; F.st = kind; F.t = 0; F.hit = false; K.blip(kind === 'kick' ? 150 : 260, 0.05, 'triangle', 0.7); return true; }
      if (kind === 'jump') { if (F.air || !can(F)) return false; F.vy = -650 * u; F.vx = (dir || 0) * 150 * u; F.air = true; F.st = 'jump'; K.blip(400, 0.08, 'triangle', 0.6); return true; }
      if (kind === 'fire') { if (!can(F) || F.fcd > 0 || F.air) return false; F.st = 'fire'; F.t = 0; F.hit = false; F.fcd = 2.8; K.chime([392, 587.33], 0.08, 'triangle'); return true; }
      if (kind === 'dash') { if (!can(F) || F.air) return false; F.vx = (dir || 0) * 340 * u; F.dash = 0.22; return true; }
      return false;
    }
    function hurt(seat, atk, from, blockable) {
      var F = S[seat], O = S[from], blocked = F.block && F.st !== 'hit' && F.st !== 'ko' && !F.air && blockable !== false, dmg = atk.dmg;
      if (blocked) { dmg = Math.max(1, Math.round(dmg * 0.14)); F.vx = -F.face * 60 * u; F.dash = 0.1; spark(F.x + F.face * 18 * u, F.y - 78 * u, 8, [143, 211, 255]); K.blip(900, 0.06, 'square', 0.6); F.hp = Math.max(0, F.hp - dmg); }
      else { F.hp = Math.max(0, F.hp - dmg); F.st = 'hit'; F.t = 0; F.stun = atk.stun; F.vx = -F.face * atk.kb * u; F.dash = 0.16; F.lean = 1; spark(F.x + F.face * 14 * u, F.y - 74 * u, 14 + dmg, [255, 220, 120]); K.thump(Math.min(1, dmg / 12), 160 - dmg * 4); K.noise(0.1, 300, 1500, 0.4); S.shake = Math.min(1, dmg / 12); S.hs = 0.05; }
      if (F.hp <= 0) { F.st = 'ko'; F.t = 0; F.vx = -F.face * 150 * u; F.vy = -280 * u; F.air = true; var w = seat === 'a' ? 'b' : 'a'; S.phase = 'ko'; S.cd = 2.4; S.slow = 0.3; S.winner = w; S.win[w]++; S.msg = 'K.O.'; S.msgT = 2; K.chime([220, 165], 0.2, 'sawtooth'); S.shake = 1; }
    }

    function stepF(seat, dt) {
      var F = S[seat], O = S[seat === 'a' ? 'b' : 'a']; F.fcd = Math.max(0, F.fcd - dt); F.lean = Math.max(0, F.lean - dt * 4); F.phase += dt * (Math.abs(F.vx) > 20 ? 9 : 2);
      if (F.st !== 'ko' && F.st !== 'hit' && !F.air && F.st !== 'punch' && F.st !== 'kick' && F.st !== 'fire') F.face = O.x >= F.x ? 1 : -1;
      if (F.st === 'ko') { F.vy += 1900 * u * dt; F.x += F.vx * dt; F.y += F.vy * dt; F.vx *= 0.97; if (F.y >= gy) { F.y = gy; F.vy = 0; F.vx *= 0.8; F.air = false; } return; }
      if (F.st === 'hit') { F.t += dt; if (F.t >= F.stun) { F.st = F.air ? 'jump' : 'idle'; F.block = F.block && S.hold && S.hold[seat]; } }
      else if (F.st === 'punch' || F.st === 'kick') { var m = MOVES[F.st]; F.t += dt; if (!F.hit && F.t >= m.hit0 && F.t <= m.hit1) { var rx = F.x + F.face * m.reach * u, hy = F.y - (78 + m.h) * u; var tx = O.x, within = Math.abs(rx - tx) < 26 * u + (m.reach * u) * 0.0 && Math.abs(F.x - O.x) < (m.reach + 24) * u && Math.abs(hy - (O.y - 70 * u)) < 70 * u; if (within && O.st !== 'ko') { F.hit = true; hurt(O === S.a ? 'a' : 'b', m, seat); } } if (F.t >= m.t) { F.st = F.air ? 'jump' : 'idle'; } if (!F.air) F.vx *= 0.8; }
      else if (F.st === 'fire') { F.t += dt; if (!F.hit && F.t >= 0.22) { F.hit = true; S.fb.push({ x: F.x + F.face * 40 * u, y: F.y - 76 * u, vx: F.face * 330 * u, o: seat, l: 3 }); K.noise(0.25, 400, 2500, 0.5); } if (F.t >= 0.36) F.st = 'idle'; F.vx = 0; }
      else if (F.st === 'jump' || F.air) { /* handled below */ }
      else { // idle / walk / block
        if (F.block) { F.st = 'idle'; F.vx = 0; } else if (F.walk && F.dash <= 0) { F.vx = F.walk * 150 * u; F.st = 'idle'; } else if (F.dash <= 0) F.vx *= 0.6;
      }
      F.dash = Math.max(0, F.dash - dt);
      if (F.air) { F.vy += 1900 * u * dt; if (F.st === 'jump' || F.st === 'punch' || F.st === 'kick' || F.st === 'hit') { } }
      F.x += F.vx * dt; F.y += F.vy * dt; if (F.y >= gy) { if (F.air) { spark(F.x, gy, 6, [200, 190, 220]); K.thump(0.25, 200); } F.y = gy; F.vy = 0; F.air = false; if (F.st === 'jump') { F.st = 'idle'; F.vx = 0; } }
      F.x = Math.max(34 * u, Math.min(W - 34 * u, F.x));
    }
    function step(dt) {
      if (S.msgT > 0) S.msgT -= dt; S.shake = Math.max(0, S.shake - dt * 3);
      if (S.hs > 0) { S.hs -= dt; return; } // a hit freezes the game for a blink
      var sdt = dt * S.slow;
      S.ps = S.ps.filter(function (p) { p.l -= sdt; p.x += p.vx * sdt; p.y += p.vy * sdt; p.vx *= 0.93; p.vy *= 0.93; return p.l > 0; });
      if (S.phase === 'intro') { S.cd -= dt; if (S.cd <= 0) { S.phase = 'play'; K.blip(700, 0.25, 'square', 1); } return; }
      if (S.phase === 'ko') { S.cd -= dt; S.slow = Math.min(1, S.slow + dt * 0.25); stepF('a', sdt); stepF('b', sdt); if (S.cd <= 0) { if (S.win[S.winner] >= WIN) finish(S.winner); else newRound({ win: S.win, rn: S.rn }); } return; }
      if (S.over) return;
      S.t -= dt; if (S.t <= 0) { S.t = 0; var w = S.a.hp === S.b.hp ? null : S.a.hp > S.b.hp ? 'a' : 'b'; S.phase = 'ko'; S.cd = 2; S.slow = 1; S.winner = w; if (w) S.win[w]++; S.msg = w ? 'Time!' : 'Draw'; S.msgT = 2; S.draw = !w; if (w) K.chime([523.25, 659.25], 0.15, 'sine'); }
      stepF('a', sdt); stepF('b', sdt);
      // the fighters cannot stand inside each other
      var A = S.a, B = S.b, ov = 44 * u - Math.abs(A.x - B.x); if (ov > 0 && !A.air && !B.air) { var dir = A.x <= B.x ? 1 : -1; A.x -= dir * ov / 2; B.x += dir * ov / 2; }
      // fireballs
      S.fb = S.fb.filter(function (f) { f.l -= sdt; f.x += f.vx * sdt; if (f.x < -30 || f.x > W + 30 || f.l <= 0) return false; var tgt = S[f.o === 'a' ? 'b' : 'a'], ts = f.o === 'a' ? 'b' : 'a'; if (tgt.st !== 'ko' && Math.abs(f.x - tgt.x) < 28 * u && Math.abs(f.y - (tgt.y - 70 * u)) < 56 * u) { hurt(ts, { dmg: 11, stun: 0.32, kb: 160 }, f.o); spark(f.x, f.y, 16, [255, 160, 60]); return false; } return true; });
      for (var i = 0; i < S.fb.length; i++) for (var j = i + 1; j < S.fb.length; j++) if (S.fb[i].o !== S.fb[j].o && Math.abs(S.fb[i].x - S.fb[j].x) < 20 * u) { spark(S.fb[i].x, S.fb[i].y, 12, [255, 230, 160]); S.fb[i].l = S.fb[j].l = 0; }
    }
    function finish(w) {
      S.over = true; S.phase = 'over'; K.bump('played'); var l = w === 'a' ? 'b' : 'a'; api.status(nm[w].name + ' wins'); K.chime([392, 523.25, 659.25, 783.99, 1046.5], 0.14, 'sine'); for (var i = 0; i < 80; i++) S.ps.push({ x: Math.random() * W, y: -Math.random() * 100, vx: (Math.random() - 0.5) * 80, vy: 80 + Math.random() * 200, l: 3, m: 3, c: i % 3 === 0 ? [242, 200, 121] : COL[w], r: 3 + Math.random() * 4 });
      K.card(host, { title: nm[w].name + ' wins!', sub: nm[w].name + ' takes it ' + S.win[w] + ' to ' + S.win[l] + '. Hands up, both of you: that was a proper fight.', color: 'rgb(' + COL[w] + ')', delay: 1.4, buttons: [{ label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, function () { newRound(null); }); } }, { label: 'Rematch', fn: function () { newRound(null); } }, { label: 'Home', quiet: 1, fn: api.close }] });
    }

    // ----- drawing a fighter out of lines -----
    function limb(x0, y0, x1, y1, w, col) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
    function drawF(seat) {
      var F = S[seat], col = COL[seat], cs = 'rgb(' + col + ')', dk = 'rgb(' + col.map(function (v) { return Math.round(v * 0.55); }) + ')', f = F.face, X = F.x, Y = F.y, w = 9 * u, lean = F.lean * 10 * u * -f;
      ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(X, gy + 2, 34 * u * (F.air ? 0.6 : 1), 7 * u, 0, 0, TAU); ctx.fill();
      if (F.st === 'ko') { ctx.translate(X, Y); ctx.rotate(-f * 1.4 * Math.min(1, F.t * 3 + 0.5)); ctx.translate(-X, -Y); }
      var hipY = Y - 52 * u, hx = X + lean * 0.4, shY = Y - 90 * u, hdY = Y - 106 * u, wp = Math.sin(F.phase) * 14 * u, ang = F.st;
      var legF = [hx + f * (6 * u + wp), Y], legB = [hx - f * (6 * u + wp), Y]; if (F.air) { legF = [hx + f * 14 * u, Y - 12 * u]; legB = [hx - f * 8 * u, Y - 4 * u]; }
      if (ang === 'kick') { var p = Math.min(1, F.t / 0.16), q = F.t > 0.28 ? Math.max(0, 1 - (F.t - 0.28) / 0.28) : 1; legF = [hx + f * 62 * u * Math.min(p, q), Y - (46 + 4 * Math.min(p, q)) * u]; }
      limb(hx, hipY, legB[0], legB[1], w * 1.25, dk); limb(hx, hipY, legF[0], legF[1], w * 1.25, cs); limb(hx, hipY, hx + lean * 0.6, shY, w * 2.1, cs);
      ctx.fillStyle = '#EDE2D2'; ctx.beginPath(); ctx.arc(hx + lean, hdY, 13 * u, 0, TAU); ctx.fill(); ctx.strokeStyle = '#1b1530'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#F2C879'; ctx.fillRect(hx + lean - 13 * u, hdY - 6 * u, 26 * u, 5 * u); ctx.fillStyle = '#1b1530'; ctx.beginPath(); ctx.arc(hx + lean + f * 6 * u, hdY - 1 * u, 2 * u, 0, TAU); ctx.fill();
      var shx = hx + lean * 0.6, a1 = [shx + f * 22 * u, shY + 14 * u], a2 = [shx + f * 14 * u, shY + 20 * u];
      if (ang === 'punch') { var pp = Math.min(1, F.t / 0.08), qq = F.t > 0.16 ? Math.max(0, 1 - (F.t - 0.16) / 0.14) : 1, e = Math.min(pp, qq); a1 = [shx + f * (22 + 36 * e) * u, shY + (14 - 6 * e) * u]; }
      if (ang === 'fire') { var e2 = Math.min(1, F.t / 0.2); a1 = [shx + f * (20 + 26 * e2) * u, shY + 6 * u]; a2 = [shx + f * (16 + 22 * e2) * u, shY + 10 * u]; ctx.fillStyle = 'rgba(255,170,70,' + 0.8 * e2 + ')'; ctx.beginPath(); ctx.arc(shx + f * 52 * u, shY + 8 * u, 8 * u * e2, 0, TAU); ctx.fill(); }
      if (F.block && F.st !== 'ko') { a1 = [shx + f * 22 * u, shY + 2 * u]; a2 = [shx + f * 24 * u, shY - 8 * u]; ctx.strokeStyle = 'rgba(143,211,255,.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X + f * 14 * u, Y - 76 * u, 40 * u, -1.2, 1.2); ctx.stroke(); }
      limb(shx, shY + 2 * u, a2[0], a2[1], w, dk); limb(shx, shY + 2 * u, a1[0], a1[1], w, cs); ctx.fillStyle = '#EDE2D2'; ctx.beginPath(); ctx.arc(a1[0], a1[1], 5.5 * u, 0, TAU); ctx.fill(); ctx.restore();
    }
    function draw(t) {
      ctx.save(); if (S.shake > 0) ctx.translate((Math.random() - 0.5) * S.shake * 10, (Math.random() - 0.5) * S.shake * 6); ctx.drawImage(bgImg, 0, 0, W, H);
      drawF('a'); drawF('b'); S.fb.forEach(function (f) { var g = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, 26 * u); g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(0.4, 'rgba(255,170,60,.9)'); g.addColorStop(1, 'rgba(255,100,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, 26 * u, 0, TAU); ctx.fill(); });
      S.ps.forEach(function (p) { ctx.fillStyle = 'rgba(' + p.c + ',' + Math.max(0, p.l / p.m) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); });
      // health, names, rounds, the clock
      [['a', 12, 1], ['b', W - 12, -1]].forEach(function (z) { var s = z[0], x = z[1], dir = z[2], bw = W * 0.38, hp = S[s].hp / 100, col = COL[s]; ctx.fillStyle = 'rgba(14,17,32,.85)'; ctx.fillRect(dir > 0 ? x : x - bw, 58, bw, 16); ctx.fillStyle = hp > 0.3 ? 'rgb(' + col + ')' : '#E9788A'; var fw = (bw - 4) * hp; ctx.fillRect(dir > 0 ? x + 2 : x - 2 - fw, 60, fw, 12); ctx.strokeStyle = 'rgba(242,200,121,.5)'; ctx.strokeRect(dir > 0 ? x : x - bw, 58, bw, 16);
        ctx.fillStyle = 'rgb(' + col + ')'; ctx.font = '600 11px -apple-system,sans-serif'; ctx.textAlign = dir > 0 ? 'left' : 'right'; ctx.fillText(nm[s].name.toUpperCase(), x, 88); for (var i = 0; i < WIN; i++) { ctx.beginPath(); ctx.arc(dir > 0 ? x + 60 + i * 14 : x - 60 - i * 14, 84, 4.5, 0, TAU); if (i < S.win[s]) { ctx.fillStyle = '#F2C879'; ctx.fill(); } else { ctx.strokeStyle = 'rgba(242,200,121,.5)'; ctx.stroke(); } } });
      ctx.fillStyle = '#EDE8DC'; ctx.font = '700 26px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(Math.ceil(S.t), W / 2, 76);
      if (S.phase === 'intro') { ctx.fillStyle = '#F2C879'; ctx.font = '700 ' + 54 * u + 'px Georgia,serif'; ctx.fillText(S.cd > 1.1 ? 'Round ' + S.rn : 'Fight!', W / 2, H * 0.4); if (S.rn === 1) { ctx.fillStyle = 'rgba(237,232,220,.9)'; ctx.font = 'italic ' + 13 * u + 'px Georgia,serif'; ctx.fillText('Tap punch · flick toward them kick · flick up jump · hold block · double-tap fireball', W / 2, H * 0.4 + 34 * u); } }
      if (S.msgT > 0) { ctx.fillStyle = '#F2C879'; ctx.font = '700 ' + 70 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.globalAlpha = Math.min(1, S.msgT); ctx.fillText(S.msg, W / 2, H * 0.42); ctx.globalAlpha = 1; }
      ctx.restore();
    }
    function frame(dt, t) { acc += dt; var n = 0; while (acc >= 1 / 60 && n < 4) { step(1 / 60); acc -= 1 / 60; n++; } if (acc > 0.1) acc = 0; draw(t); }

    // ----- one thumb, one fighter: the gestures -----
    function gesture(seat, type, x, y) {
      if (!S) return; var F = S[seat], g = G[seat], now = performance.now(); S.hold = S.hold || {};
      if (type === 'down') { G[seat] = g = { x0: x, y0: y, t0: now, moved: false, fl: false, last: g ? g.last : 0, bt: setTimeout(function () { if (G[seat] === g && !g.moved && !g.fl) { F.block = true; S.hold[seat] = true; } }, 240) }; }
      else if (type === 'move' && g) {
        var dx = x - g.x0, dy = y - g.y0, toward = (dx > 0) === (F.face > 0);
        if (!g.fl && now - g.t0 < 230) { if (dy < -46 && Math.abs(dx) < 70) { act(seat, 'jump', 0); g.fl = true; g.moved = true; } else if (Math.abs(dx) > 62 && Math.abs(dy) < 50) { if (toward) act(seat, 'kick'); else act(seat, 'dash', -F.face); g.fl = true; g.moved = true; } }
        if (!g.fl && Math.abs(dx) > 18) { g.moved = true; F.walk = dx > 0 ? 1 : -1; F.block = false; S.hold[seat] = false; clearTimeout(g.bt); } else if (!g.fl && Math.abs(dx) < 10 && F.walk && g.moved) F.walk = 0;
      } else if (type === 'up' && g) {
        clearTimeout(g.bt); F.walk = 0; F.block = false; S.hold[seat] = false;
        if (!g.moved && !g.fl && now - g.t0 < 260) { if (now - g.last < 330) { act(seat, 'fire'); g.last = 0; } else { act(seat, 'punch'); g.last = now; } }
        else if (g.fl || g.moved) { /* done */ }
        var keep = g.last; G[seat] = { last: keep, x0: 0, y0: 0, t0: 0, moved: true, fl: true, bt: 0 };
      }
    }
    lay(); newRound(null); K.seats(c.cv, gesture, 'x'); stop = K.loop(frame);
    return { stop: function () { if (stop) stop(); }, resize: function () { lay(); },
      peek: function () { return { S: function () { return S; }, step: step, act: act, newRound: newRound, gesture: gesture, set: function (seat, o) { Object.assign(S[seat], o); }, W: function () { return W; } }; } };
  }

  root.CoupleFight = { id: 'fight', title: 'Street Fight', blurb: 'Punch, kick, block, fireball.', music: 'play', make: make };
})(window);
