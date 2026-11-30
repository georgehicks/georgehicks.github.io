/* Couple Games — Haul. Carry something awkward together: a sofa up a stairwell, a Christmas tree through a door, a ladder round two corners, a piano round a landing. From above, the load is a rigid rod
   with one end each. Drag a thumb anywhere on your half like a floating stick to push your end that way; hold still on the glass to PIN your end. Pin yours and your partner swings theirs round it:
   that is the pivot, and the game is talking each other through it ("pin! swing! now slide!"). Bumping a wall costs nothing but a thud and a count. Stars are for few bumps, never for speed.
   Each level is a union of rectangles (units are 100 wide by 170 tall) and is checked solvable by a search over every position and angle (CoupleHaul.check, run by tests.html). */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2, UW = 100, UH = 170;
  var LEVELS = [
    { id: 'sofa', title: 'The sofa', sub: 'Up the stairwell and round the landing. Floor 3, no lift.', kind: 'sofa', L: 44, T: 14, theme: 'stairs',
      free: [[10, 50, 28, 115], [10, 10, 52, 52], [10, 14, 88, 28]], goal: [54, 14, 18, 28], orient: 'h', start: { x: 25, y: 128, a: 90 }, par: 'Push up, pin one end on the landing, swing the other round, then slide right.' },
    { id: 'tree', title: 'The Christmas tree', sub: 'The door is narrower than it looks. Point it, then through.', kind: 'tree', L: 52, T: 16, theme: 'room',
      free: [[4, 20, 44, 130], [48, 62, 12, 52], [60, 20, 36, 130]], goal: [68, 30, 22, 100], orient: null, ghost: 'h', start: { x: 25, y: 70, a: 70 }, par: 'Swing it level with the door, then push both right, all the way through.' },
    { id: 'ladder', title: 'The ladder', sub: 'Long, thin and two corners. Nothing to pin on, only each other.', kind: 'ladder', L: 50, T: 8, theme: 'stairs',
      free: [[6, 110, 32, 55], [6, 98, 90, 32], [62, 36, 34, 68], [14, 36, 82, 32]], goal: [34, 36, 30, 32], orient: 'h', start: { x: 22.5, y: 132.5, a: 90 }, par: 'Swing the end into the corner as you turn it. It fits, just.' },
    { id: 'piano', title: 'The piano', sub: 'Heavy, wide, and it has to turn right round on the landing.', kind: 'piano', L: 40, T: 22, theme: 'room',
      free: [[6, 58, 36, 107], [6, 14, 88, 50], [58, 58, 36, 107]], goal: [66, 100, 20, 36], orient: 'v', start: { x: 24, y: 128, a: 90 }, par: 'Up to the landing, a full half-turn, then down the other side.' }
  ];


  // ----- geometry -----
  function inRect(r, x, y) { return x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]; }
  function free(lv, x, y) { for (var i = 0; i < lv.free.length; i++) if (inRect(lv.free[i], x, y)) return true; return false; }
  var RING = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7071, 0.7071], [-0.7071, 0.7071], [0.7071, -0.7071], [-0.7071, -0.7071]];
  function discOK(lv, x, y, r) { if (!free(lv, x, y)) return false; for (var i = 0; i < 8; i++) if (!free(lv, x + RING[i][0] * r, y + RING[i][1] * r)) return false; return true; }
  // rodOK samples a disc every ~1.6 units along the rod so a wall corner cannot slip between them
  function rodOK(lv, p1x, p1y, p2x, p2y) { var r = lv.T / 2, n = Math.max(8, Math.ceil(lv.L / 1.6)); for (var i = 0; i <= n; i++) { var t = i / n; if (!discOK(lv, p1x + (p2x - p1x) * t, p1y + (p2y - p1y) * t, r)) return false; } return true; }
  function ends(lv, x, y, a) { var c = Math.cos(a) * lv.L / 2, s = Math.sin(a) * lv.L / 2; return [x - c, y - s, x + c, y + s]; }
  function inGoal(lv, e) { var mx = (e[0] + e[2]) / 2, my = (e[1] + e[3]) / 2, dx = e[2] - e[0], dy = e[3] - e[1], d = Math.hypot(dx, dy) || 1, ca = Math.abs(dx) / d; if (!inRect(lv.goal, mx, my)) return false; return lv.orient === 'h' ? ca > 0.9 : lv.orient === 'v' ? ca < 0.42 : true; }

  // Search every (x, y, angle) the rod can reach by small moves (breadth first); ok if some reachable pose is in the goal. withPath adds the poses to walk, as { x, y, a } in units and radians.
  function check(lv0, withPath, margin) {
    var lv = margin ? Object.assign({}, lv0, { T: lv0.T + 2 * margin }) : lv0; // a margin asks for that much clearance on every side, so a person can do it, not just a search
    var st = 2.5, na = 18, seen = {}, par = {}, q = [], qi = 0, sa = Math.round(((lv.start.a * Math.PI / 180) % Math.PI + Math.PI) % Math.PI / (Math.PI / na)) % na, sx = Math.round(lv.start.x / st), sy = Math.round(lv.start.y / st);
    function ok(ix, iy, ia) { var a = ia * Math.PI / na, e = ends(lv, ix * st, iy * st, a); return rodOK(lv, e[0], e[1], e[2], e[3]); }
    function key(ix, iy, ia) { return (ix * 1000 + iy) * 100 + ia; }
    if (!ok(sx, sy, sa)) return { ok: false, why: 'start is blocked' }; q.push([sx, sy, sa]); seen[key(sx, sy, sa)] = 1;
    while (qi < q.length) {
      var s = q[qi++], a = s[2] * Math.PI / na, e = ends(lv, s[0] * st, s[1] * st, a);
      if (inGoal(lv, e)) { var r = { ok: true, states: qi }; if (withPath) { var path = [], k = key(s[0], s[1], s[2]), cur = s; while (cur) { path.push({ x: cur[0] * st, y: cur[1] * st, a: cur[2] * Math.PI / na }); cur = par[key(cur[0], cur[1], cur[2])]; } r.path = path.reverse(); } return r; }
      [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(function (d) {
        var ix = s[0] + d[0], iy = s[1] + d[1], ia = (s[2] + d[2] + na) % na, k = key(ix, iy, ia); if (seen[k] || ix < 0 || iy < 0 || ix > UW / st || iy > UH / st) return; seen[k] = 1; if (ok(ix, iy, ia)) { par[k] = s; q.push([ix, iy, ia]); }
      });
    }
    return { ok: false, why: 'goal not reachable', states: qi };
  }

  K.css('haul', '.hl{position:absolute;inset:0}');

  function make(host, api) {
    var nm = api.names, c = null, ctx = null, W = 0, H = 0, s = 1, ox = 0, oy = 0, li = 0, lv = null, stopLoop = null, S = null, floor = null, stairs = false;

    function lay() { c.size(); W = c.W; H = c.H; s = Math.min(W / UW, H / UH); ox = (W - UW * s) / 2; oy = (H - UH * s) / 2; paintFloor(); }
    function X(u) { return ox + u * s; } function Y(u) { return oy + u * s; }
    function paintFloor() {
      floor = document.createElement('canvas'); var d = c.d; floor.width = Math.round(W * d); floor.height = Math.round(H * d); var g = floor.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); stairs = lv.theme === 'stairs';
      // the wall: striped wallpaper with a little diamond motif
      var wgr = g.createLinearGradient(0, 0, 0, H); wgr.addColorStop(0, '#2d2543'); wgr.addColorStop(1, '#1b162d'); g.fillStyle = wgr; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,.035)'; for (var wx = 0; wx < W; wx += 24) g.fillRect(wx, 0, 11, H);
      for (var yy2 = 14; yy2 < H; yy2 += 42) for (var xx2 = ((yy2 / 42) % 2 ? 0 : 21) + 6; xx2 < W; xx2 += 42) { g.fillStyle = 'rgba(242,200,121,.06)'; g.beginPath(); g.moveTo(xx2, yy2 - 4); g.lineTo(xx2 + 3, yy2); g.lineTo(xx2, yy2 + 4); g.lineTo(xx2 - 3, yy2); g.closePath(); g.fill(); }
      // a wooden skirting round the floor, and a shadow the wall throws
      lv.free.forEach(function (r) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(X(r[0]) - 7, Y(r[1]) - 5, r[2] * s + 14, r[3] * s + 14); });
      lv.free.forEach(function (r) { g.fillStyle = '#5b3d26'; g.fillRect(X(r[0]) - 4, Y(r[1]) - 4, r[2] * s + 8, r[3] * s + 8); g.fillStyle = 'rgba(255,220,170,.18)'; g.fillRect(X(r[0]) - 4, Y(r[1]) - 4, r[2] * s + 8, 1.5); });
      // the floor itself: stair carpet or planks, laid on one global grid so overlapping rectangles read as one surface
      lv.free.forEach(function (r) {
        var x = X(r[0]), y = Y(r[1]), w = r[2] * s, h = r[3] * s; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
        if (stairs) { g.fillStyle = '#6b3c52'; g.fillRect(x, y, w, h); for (var sy = Math.floor(r[1] / 4) * 4; sy < r[1] + r[3] + 4; sy += 4) { var ty = Y(sy), th = 4 * s, tone = ((sy / 4) | 0) % 2; g.fillStyle = tone ? '#733f58' : '#66384d'; g.fillRect(x, ty, w, th); g.fillStyle = 'rgba(255,225,200,.22)'; g.fillRect(x, ty, w, 1.4); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, ty + th - 1.6, w, 1.6); } g.fillStyle = 'rgba(242,200,121,.07)'; for (var px = Math.floor(r[0] / 5) * 5; px < r[0] + r[2] + 5; px += 5) for (var py = Math.floor(r[1] / 5) * 5; py < r[1] + r[3] + 5; py += 5) { g.beginPath(); g.arc(X(px + 2.5), Y(py + 2.5), s * 0.5, 0, TAU); g.fill(); } }
        else { var tones = ['#8d6541', '#825c3a', '#946a42', '#7a5535']; for (var px2 = Math.floor(r[0] / 6) * 6; px2 < r[0] + r[2] + 6; px2 += 6) { g.fillStyle = tones[(((px2 / 6) | 0) * 7 + 3) % 4]; g.fillRect(X(px2), y, 6 * s, h); g.fillStyle = 'rgba(40,22,8,.45)'; g.fillRect(X(px2), y, 1.2, h); g.fillStyle = 'rgba(255,230,190,.1)'; g.fillRect(X(px2) + 1.2, y, 1, h); for (var kn = 0; kn < 3; kn++) { var ky = y + ((px2 * 53 + kn * 97) % 1000) / 1000 * h; g.strokeStyle = 'rgba(50,28,10,.18)'; g.beginPath(); g.moveTo(X(px2) + 1.5, ky); g.lineTo(X(px2) + 6 * s - 1.5, ky + 2); g.stroke(); } } }
        g.restore(); });
      // soft inner shadow where the floor meets the wall (the union of the floor rectangles, so no seams)
      var m = document.createElement('canvas'); m.width = floor.width; m.height = floor.height; var mg = m.getContext('2d'); mg.setTransform(d, 0, 0, d, 0, 0); mg.fillStyle = '#000'; mg.fillRect(-60, -60, W + 120, H + 120); mg.globalCompositeOperation = 'destination-out'; lv.free.forEach(function (r) { mg.fillRect(X(r[0]), Y(r[1]), r[2] * s, r[3] * s); });
      g.save(); g.beginPath(); lv.free.forEach(function (r) { g.rect(X(r[0]), Y(r[1]), r[2] * s, r[3] * s); }); g.clip(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 16; g.shadowOffsetY = 4; g.drawImage(m, 0, 0, W, H); g.restore();
      var gr = lv.goal; g.fillStyle = 'rgba(242,200,121,.16)'; g.fillRect(X(gr[0]), Y(gr[1]), gr[2] * s, gr[3] * s); g.setLineDash([8, 6]); g.strokeStyle = 'rgba(242,200,121,.85)'; g.lineWidth = 2; g.strokeRect(X(gr[0]) + 1, Y(gr[1]) + 1, gr[2] * s - 2, gr[3] * s - 2); g.setLineDash([]);
      g.fillStyle = 'rgba(242,200,121,.9)'; g.font = '600 ' + Math.max(10, 3.1 * s) + 'px -apple-system,sans-serif'; g.textAlign = 'center'; g.fillText('CENTRE IT HERE', X(gr[0] + gr[2] / 2), Y(gr[1]) - 1.2 * s);
    }

    function pose(a, p1, p2) { S.p1 = p1; S.p2 = p2; }
    function fresh() {
      var st = lv.start, e = ends(lv, st.x, st.y, st.a * Math.PI / 180);
      return { p1: { x: e[0], y: e[1] }, p2: { x: e[2], y: e[3] }, v1: { x: 0, y: 0 }, v2: { x: 0, y: 0 }, st: { a: null, b: null }, bumps: 0, bumpCd: 0, t: 0, done: false, doneT: 0, shake: 0, pivotCd: 0, pivotT: 0, ps: [], hint: 8, ang: st.a * Math.PI / 180, goalT: 0, last: { x: 0, y: 0 } };
    }
    function ang() { return Math.atan2(S.p2.y - S.p1.y, S.p2.x - S.p1.x); }

    var VMAX = 58, PX = 70;
    function want(seat) { var k = S.st[seat]; if (!k || !k.cur) return { x: 0, y: 0, pin: false, down: false }; var dx = k.cur.x - k.anc.x, dy = k.cur.y - k.anc.y, d = Math.hypot(dx, dy), dead = 7; if (d < dead) return { x: 0, y: 0, pin: true, down: true }; var f = Math.min(1, (d - dead) / (PX - dead)); return { x: dx / d * f * VMAX, y: dy / d * f * VMAX, pin: false, down: true }; }

    function step(dt) {
      if (S.done) { S.doneT += dt; S.ps = S.ps.filter(function (p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; return p.l > 0; }); return; }
      S.t += dt; S.hint -= dt; S.shake = Math.max(0, S.shake - dt * 4); S.bumpCd -= dt; S.pivotCd -= dt; S.pivotT = Math.max(0, S.pivotT - dt);
      var w1 = want('a'), w2 = want('b'), m1 = w1.pin ? 14 : 1, m2 = w2.pin ? 14 : 1, k = Math.min(1, dt * 14), n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n;
      S.v1.x += (w1.x - S.v1.x) * k; S.v1.y += (w1.y - S.v1.y) * k; S.v2.x += (w2.x - S.v2.x) * k; S.v2.y += (w2.y - S.v2.y) * k;
      var a0 = ang();
      for (var i = 0; i < n; i++) {
        var o1 = { x: S.p1.x, y: S.p1.y }, o2 = { x: S.p2.x, y: S.p2.y };
        var q1 = { x: o1.x + S.v1.x * h, y: o1.y + S.v1.y * h }, q2 = { x: o2.x + S.v2.x * h, y: o2.y + S.v2.y * h };
        var dx = q2.x - q1.x, dy = q2.y - q1.y, d = Math.hypot(dx, dy) || 1, err = d - lv.L, sh1 = (1 / m1) / (1 / m1 + 1 / m2), sh2 = 1 - sh1, ux = dx / d, uy = dy / d;
        q1.x += ux * err * sh1; q1.y += uy * err * sh1; q2.x -= ux * err * sh2; q2.y -= uy * err * sh2;
        if (rodOK(lv, q1.x, q1.y, q2.x, q2.y)) { S.p1 = q1; S.p2 = q2; }
        else { // blocked: try each end alone, otherwise hold still and take the bump
          var moved = false, c1 = { x: o1.x + S.v1.x * h, y: o1.y + S.v1.y * h }, d1 = Math.hypot(o2.x - c1.x, o2.y - c1.y) || 1; c1 = { x: o2.x + (c1.x - o2.x) / d1 * lv.L, y: o2.y + (c1.y - o2.y) / d1 * lv.L };
          if (rodOK(lv, c1.x, c1.y, o2.x, o2.y)) { S.p1 = c1; moved = true; } else { var c2 = { x: o2.x + S.v2.x * h, y: o2.y + S.v2.y * h }, d2 = Math.hypot(c2.x - o1.x, c2.y - o1.y) || 1; c2 = { x: o1.x + (c2.x - o1.x) / d2 * lv.L, y: o1.y + (c2.y - o1.y) / d2 * lv.L }; if (rodOK(lv, o1.x, o1.y, c2.x, c2.y)) { S.p2 = c2; moved = true; } }
          if (!moved && (Math.hypot(S.v1.x, S.v1.y) > 8 || Math.hypot(S.v2.x, S.v2.y) > 8) && S.bumpCd <= 0) { S.bumps++; S.bumpCd = 0.5; S.shake = 1; K.thump(0.9, 110); K.noise(0.12, 200, 700, 0.5); var mx = (S.p1.x + S.p2.x) / 2, my = (S.p1.y + S.p2.y) / 2; puff(mx, my, 6); api.status(S.bumps + (S.bumps === 1 ? ' bump' : ' bumps')); S.v1 = { x: 0, y: 0 }; S.v2 = { x: 0, y: 0 }; }
        }
      }
      // PIVOT: one end pinned on the glass while the other swings it round
      var da = ang() - a0; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; S.ang += da;
      if ((w1.pin || w2.pin) && !(w1.pin && w2.pin) && Math.abs(da) / dt > 0.45 && S.pivotCd <= 0) { S.pivotCd = 2.4; S.pivotT = 1.1; K.chime([523.25, 783.99], 0.08, 'triangle'); }
      // delivered?
      var e = [S.p1.x, S.p1.y, S.p2.x, S.p2.y]; if (inGoal(lv, e)) { S.goalT += dt; if (S.goalT > 0.5) deliver(); } else S.goalT = 0;
      S.ps = S.ps.filter(function (p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94; p.vy *= 0.94; return p.l > 0; });
    }
    function puff(x, y, n) { for (var i = 0; i < n; i++) { var a = Math.random() * TAU, v = 6 + Math.random() * 18; S.ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0.7, m: 0.7, r: 1 + Math.random() * 1.6 }); } }
    function deliver() {
      S.done = true; S.doneT = 0; K.bump('played'); var stars = S.bumps <= 3 ? 3 : S.bumps <= 9 ? 2 : 1, bb = K.get('hl.best', {}); bb[lv.id] = Math.max(bb[lv.id] || 0, stars); K.set('hl.best', bb); var mx = (S.p1.x + S.p2.x) / 2, my = (S.p1.y + S.p2.y) / 2; puff(mx, my, 40); for (var i = 0; i < 26; i++) { var a = Math.random() * TAU, v = 10 + Math.random() * 40; S.ps.push({ x: mx, y: my, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1.6, m: 1.6, r: 1.4, star: 1 }); }
      K.thump(1, 70); K.chime([392, 523.25, 659.25, 783.99, 1046.5], 0.14, 'sine'); K.noise(0.5, 3000, 7000, 0.35); api.status('Delivered. ' + S.bumps + ' bump' + (S.bumps === 1 ? '' : 's'));
      setTimeout(function () { var last = li === LEVELS.length - 1;
        K.card(host, { title: 'Delivered!', sub: stars === 3 ? 'Barely a scratch on the wall. You two are removal professionals.' : S.bumps ? S.bumps + ' bump' + (S.bumps === 1 ? '' : 's') + ' along the way. The paint will forgive you.' : 'Not one bump.', stars: stars, color: '#F2C879',
          buttons: [last ? { label: 'Again from the start', pri: 1, fn: function () { go(0); } } : { label: 'Next load', pri: 1, fn: function () { go(li + 1); } }, { label: 'Same load again', fn: function () { go(li); } }, { label: 'All loads', quiet: 1, fn: menu }] }); }, 2300);
    }

    // ----- drawing -----
    function shape(mx, my, a, alpha) {
      var L = lv.L * s, T = lv.T * s;
      ctx.save(); ctx.globalAlpha = alpha; ctx.translate(X(mx), Y(my)); ctx.rotate(a);
      if (alpha >= 1) { ctx.fillStyle = 'rgba(0,0,0,.35)'; rr(-L / 2 - T * 0.1 + 3, -T / 2 + 5, L + T * 0.2, T, T * 0.3); ctx.fill(); }
      var k = lv.kind;
      if (k === 'sofa') { ctx.fillStyle = '#2f6f7a'; rr(-L / 2, -T / 2, L, T, T * 0.28); ctx.fill(); ctx.fillStyle = '#3f8f9c'; for (var i = 0; i < 3; i++) { rr(-L / 2 + T * 0.55 + i * (L - T * 1.1) / 3, -T / 2 + T * 0.14, (L - T * 1.1) / 3 - 2, T * 0.72, T * 0.18); ctx.fill(); } ctx.fillStyle = '#245862'; rr(-L / 2, -T / 2, T * 0.5, T, T * 0.22); ctx.fill(); rr(L / 2 - T * 0.5, -T / 2, T * 0.5, T, T * 0.22); ctx.fill(); var lg = ctx.createLinearGradient(0, -T / 2, 0, T / 2); lg.addColorStop(0, 'rgba(255,255,255,.2)'); lg.addColorStop(0.5, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,.25)'); ctx.fillStyle = lg; rr(-L / 2, -T / 2, L, T, T * 0.28); ctx.fill(); ctx.strokeStyle = 'rgba(8,40,48,.55)'; ctx.lineWidth = 1; for (var i2 = 0; i2 < 3; i2++) { rr(-L / 2 + T * 0.55 + i2 * (L - T * 1.1) / 3, -T / 2 + T * 0.14, (L - T * 1.1) / 3 - 2, T * 0.72, T * 0.18); ctx.stroke(); } }
      else if (k === 'tree') { ctx.fillStyle = '#2f7a46'; ctx.beginPath(); ctx.moveTo(-L / 2, 0); ctx.lineTo(L / 2 - T * 0.2, -T / 2); ctx.lineTo(L / 2 - T * 0.2, T / 2); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#3d9a5a'; ctx.beginPath(); ctx.moveTo(-L / 2 + L * 0.2, 0); ctx.lineTo(L / 2 - T * 0.4, -T * 0.32); ctx.lineTo(L / 2 - T * 0.4, T * 0.32); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#6b4a2a'; ctx.fillRect(L / 2 - T * 0.2, -T * 0.16, T * 0.35, T * 0.32);
        var cols = ['#E9788A', '#F2C879', '#8FD3FF', '#fff']; for (var j = 0; j < 8; j++) { ctx.fillStyle = cols[j % 4]; ctx.beginPath(); ctx.arc(-L / 2 + L * (0.18 + j * 0.1), ((j * 37) % 9 - 4) / 4 * T * 0.22, 1.5 + s * 0.3, 0, TAU); ctx.fill(); } ctx.fillStyle = '#F2C879'; star(-L / 2 + 2, 0, T * 0.28); }
      else if (k === 'ladder') { ctx.strokeStyle = '#c3cde0'; ctx.lineWidth = Math.max(2, T * 0.22); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-L / 2, -T / 2 + 1); ctx.lineTo(L / 2, -T / 2 + 1); ctx.moveTo(-L / 2, T / 2 - 1); ctx.lineTo(L / 2, T / 2 - 1); ctx.stroke(); ctx.lineWidth = Math.max(1.5, T * 0.14); for (var r = 0; r <= 9; r++) { var x = -L / 2 + L * (0.06 + r * 0.098); ctx.beginPath(); ctx.moveTo(x, -T / 2); ctx.lineTo(x, T / 2); ctx.stroke(); } }
      else { ctx.fillStyle = '#16141f'; rr(-L / 2, -T / 2, L, T, T * 0.2); ctx.fill(); ctx.fillStyle = '#f2ece0'; ctx.fillRect(-L / 2 + L * 0.04, -T / 2 + T * 0.62, L * 0.92, T * 0.3); ctx.fillStyle = '#16141f'; for (var q = 0; q < 14; q++) ctx.fillRect(-L / 2 + L * (0.07 + q * 0.0645), -T / 2 + T * 0.62, L * 0.018, T * 0.18); ctx.strokeStyle = '#3a3550'; ctx.lineWidth = 1.5; rr(-L / 2, -T / 2, L, T, T * 0.2); ctx.stroke(); }
      ctx.restore();
    }
    function load(t) {
      var p1 = S.p1, p2 = S.p2, a = ang(), mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2; shape(mx, my, a, 1);
      // the two ends: a hand each, glowing when the thumb is down, ringed when pinned
      [[p1, 'a', [233, 120, 138], 'a'], [p2, 'b', [143, 211, 255], 'b']].forEach(function (e) { var p = e[0], k = S.st[e[1]], col = e[2], pin = want(e[1]).pin, r = Math.max(7, Math.min(11, lv.T * s * 0.3));
        var gl = ctx.createRadialGradient(X(p.x), Y(p.y), 2, X(p.x), Y(p.y), r * 3); gl.addColorStop(0, 'rgba(' + col + ',' + (k ? 0.6 : 0.25) + ')'); gl.addColorStop(1, 'rgba(' + col + ',0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), r * 3, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgb(' + col + ')'; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), r, 0, TAU); ctx.fill(); ctx.strokeStyle = '#0E1120'; ctx.lineWidth = 2; ctx.stroke();
        if (pin) { ctx.strokeStyle = 'rgba(' + col + ',' + (0.6 + 0.4 * Math.sin(t * 8)) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), r * 1.9 + Math.sin(t * 8) * 2, 0, TAU); ctx.stroke(); } });
    }
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function star(x, y, r) { ctx.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); } ctx.closePath(); ctx.fill(); }
    function sticks() { [['a', [233, 120, 138]], ['b', [143, 211, 255]]].forEach(function (z) { var k = S.st[z[0]]; if (!k || !k.cur) return; var col = z[1], dx = k.cur.x - k.anc.x, dy = k.cur.y - k.anc.y, d = Math.hypot(dx, dy), cl = Math.min(d, 56); ctx.strokeStyle = 'rgba(' + col + ',.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(k.anc.x, k.anc.y, 58, 0, TAU); ctx.stroke(); ctx.fillStyle = 'rgba(' + col + ',.55)'; ctx.beginPath(); ctx.arc(k.anc.x + (d ? dx / d * cl : 0), k.anc.y + (d ? dy / d * cl : 0), 20, 0, TAU); ctx.fill(); }); }
    function draw(t) {
      ctx.save(); if (S.shake > 0) ctx.translate((Math.random() - 0.5) * S.shake * 7, (Math.random() - 0.5) * S.shake * 7); ctx.drawImage(floor, 0, 0, W, H);
      var gg = lv.goal; shape(gg[0] + gg[2] / 2, gg[1] + gg[3] / 2, lv.orient === 'v' ? Math.PI / 2 : 0, 0.22);
      load(t); S.ps.forEach(function (p) { var al = Math.max(0, p.l / p.m); if (p.star) { ctx.fillStyle = 'rgba(255,226,140,' + al + ')'; star(X(p.x), Y(p.y), 4 * s * 0.5 + 2); } else { ctx.fillStyle = 'rgba(210,200,190,' + al * 0.7 + ')'; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), p.r * s * 0.5 * (2 - al), 0, TAU); ctx.fill(); } });
      sticks();
      if (S.pivotT > 0) { ctx.globalAlpha = Math.min(1, S.pivotT * 2); ctx.fillStyle = '#F2C879'; ctx.font = '700 ' + Math.round(W * 0.17 * (1 + (1.1 - S.pivotT) * 0.2)) + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText('PIVOT!', W / 2, H * 0.5); ctx.globalAlpha = 1; }
      if (S.hint > 0 && !S.done) { ctx.globalAlpha = Math.min(1, S.hint / 2); ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(14,17,32,.82)'; ctx.fillRect(10, H - 112, W - 20, 100); ctx.fillStyle = '#EDE8DC'; ctx.font = 'italic ' + Math.max(13, W * 0.04) + 'px Georgia,serif'; wrapT('Each thumb pushes your own end, like a floating stick. Hold still to PIN your end and your partner swings theirs round it.', W / 2, H - 88, W - 44, 19); ctx.fillStyle = '#F2C879'; wrapT(lv.par, W / 2, H - 38, W - 44, 18); ctx.globalAlpha = 1; }
      ctx.restore();
    }
    function wrapT(txt, x, y, mw, lh) { var w = txt.split(' '), line = '', yy = y; w.forEach(function (word) { var tst = line ? line + ' ' + word : word; if (ctx.measureText(tst).width > mw && line) { ctx.fillText(line, x, yy); line = word; yy += lh; } else line = tst; }); ctx.fillText(line, x, yy); }
    var acc = 0; function frame(dt, t) { acc += dt; var n = 0; while (acc >= 1 / 60 && n < 4) { step(1 / 60); acc -= 1 / 60; n++; } if (acc > 0.1) acc = 0; draw(t); }

    function go(i) {
      if (stopLoop) { stopLoop(); stopLoop = null; } host.innerHTML = ''; li = i; lv = LEVELS[i]; c = K.canvas(host); ctx = c.ctx; lay(); S = fresh(); K.set('hl.last', i); api.status(lv.title);
      K.seats(c.cv, function (seat, type, x, y) { if (S.done) return; if (type === 'down') S.st[seat] = { anc: { x: x, y: y }, cur: { x: x, y: y } }; else if (type === 'move') { if (S.st[seat]) S.st[seat].cur = { x: x, y: y }; } else S.st[seat] = null; });
      stopLoop = K.loop(frame);
    }
    function menu() {
      if (stopLoop) { stopLoop(); stopLoop = null; } host.innerHTML = ''; var best = K.get('hl.best', {});
      K.picker(host, { title: 'Haul', sub: 'Carry it together. One end each. Pin one, swing the other: pivot.', opts: LEVELS.map(function (l, i) { return { id: i, title: (i + 1) + '. ' + l.title + (best[l.id] ? '  ·  ' + '★'.repeat(best[l.id]) : ''), sub: l.sub }; }) }, function (i) { go(i); });
    }
    menu();
    return { stop: function () { if (stopLoop) stopLoop(); }, resize: function () { if (c && S) { var keepS = S; lay(); } },
      peek: function () { return { S: function () { return S; }, step: step, go: go, push: function (seat, vx, vy) { S.st[seat] = { anc: { x: 0, y: 0 }, cur: { x: vx, y: vy } }; }, pin: function (seat) { S.st[seat] = { anc: { x: 0, y: 0 }, cur: { x: 0, y: 0 } }; }, release: function (seat) { S.st[seat] = null; }, lv: function () { return lv; } }; } };
  }

  root.CoupleHaul = { id: 'haul', title: 'Haul', blurb: 'Carry a sofa up the stairs. One end each. Pivot!', music: 'play', make: make, levels: LEVELS, check: function (i, withPath, margin) { return check(LEVELS[i], withPath, margin); }, geom: { ends: ends, rodOK: rodOK, inGoal: inGoal, free: free, discOK: discOK } };
})(window);
