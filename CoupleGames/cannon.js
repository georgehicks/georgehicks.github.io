/* Couple Games — Cannon Duel (Duel room). Two cannons on opposite ground, wind between them, and ground that gets blown to pieces. Take turns: pull back from your own cannon like a slingshot (further is harder),
   let go to fire. Pick a shell first: Shell (unlimited), Heavy (a big crater and a big hit), Cluster (splits in three at the top of its arc), Digger (burrows into the ground then blows up under it), Roller (bounces along the
   ground). Wind pushes every shell sideways, and it changes. Battlefields: Rolling hills, Canyon, Floating islands (lose the ground under your cannon and you fall), or Random. Weather: Calm, Breezy, Gale, Storm (wind
   changes every turn, hard). 100 hearts each. Terrain is a pixel mask, so craters are real: shells stop where the ground really is. Bot-tested only. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2;
  var AMMO = [
    { id: 'shell', n: 'Shell', R: 34, dmg: 30, inf: 1, sub: 'Reliable.' },
    { id: 'heavy', n: 'Heavy', R: 58, dmg: 52, c: 3, sub: 'A big crater. Slower.' },
    { id: 'cluster', n: 'Cluster', R: 26, dmg: 20, c: 3, sub: 'Splits in three at the top.' },
    { id: 'digger', n: 'Digger', R: 38, dmg: 34, c: 3, sub: 'Burrows, then blows up.' },
    { id: 'roller', n: 'Roller', R: 30, dmg: 28, c: 3, sub: 'Bounces along.' }
  ];
  var FIELDS = { hills: 'Rolling hills', canyon: 'Canyon', islands: 'Floating islands', random: 'Random' };
  var WEATHER = { calm: { t: 'Calm', s: 'A whisper of wind.', w: 3, ch: 1 }, breezy: { t: 'Breezy', s: 'It matters.', w: 8, ch: 3 }, gale: { t: 'Gale', s: 'It matters a lot.', w: 14, ch: 4 }, storm: { t: 'Storm', s: 'The wind changes every turn.', w: 16, ch: 99 } };

  function make(host, api) {
    var nm = api.names, c = null, ctx = null, W = 0, H = 0, u = 1, field = null, weather = null, mask = null, terr = null, S = null, stop = null, acc = 0, drag = null, fieldId = 'hills', sky = null;
    var COL = { a: [233, 120, 138], b: [143, 211, 255] };

    function lay() { c.size(); W = c.W | 0; H = c.H | 0; u = W / 393; }
    // ----- the ground: a mask (1 = solid) plus a picture of it, both carved by the same circles -----
    function solidAt(x, y) { x |= 0; y |= 0; return x >= 0 && x < W && y >= 0 && y < H && mask[y * W + x] === 1; }
    function carve(cx, cy, r) {
      var x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(W - 1, Math.ceil(cx + r)), y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(H - 1, Math.ceil(cy + r)), r2 = r * r;
      for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) { var dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2) mask[y * W + x] = 0; }
      var g = terr.getContext('2d'); g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); g.restore();
    }
    function buildGround(kind) {
      mask = new Uint8Array(W * H); terr = document.createElement('canvas'); var d = 1; terr.width = W; terr.height = H; var g = terr.getContext('2d'), top = new Float32Array(W), x, y;
      var ph = Math.random() * 6, ph2 = Math.random() * 6;
      if (kind === 'hills') for (x = 0; x < W; x++) top[x] = H * 0.64 + Math.sin(x / W * 5 + ph) * H * 0.07 + Math.sin(x / W * 11 + ph2) * H * 0.025;
      else if (kind === 'canyon') for (x = 0; x < W; x++) { var t = Math.abs(x - W / 2) / (W / 2); top[x] = H * 0.52 + Math.pow(1 - Math.min(1, t * 1.15), 2) * H * 0.34 + Math.sin(x / W * 14 + ph) * H * 0.012; }
      else for (x = 0; x < W; x++) top[x] = H * 0.7; // islands drawn as blobs below
      if (kind === 'islands') {
        var blobs = [[W * 0.16, H * 0.6, W * 0.17], [W * 0.5, H * 0.5, W * 0.15], [W * 0.84, H * 0.6, W * 0.17]];
        for (y = 0; y < H; y++) for (x = 0; x < W; x++) { for (var i = 0; i < 3; i++) { var b = blobs[i], dx = (x - b[0]) / b[2], dy = (y - b[1]) / (b[2] * 0.62); if (dy > -0.35 && dx * dx + (dy < 0 ? dy * dy * 4 : dy * dy * 1.1) < 1 + Math.sin(x * 0.2 + i) * 0.04) { mask[y * W + x] = 1; break; } } }
      } else for (x = 0; x < W; x++) for (y = Math.max(0, top[x] | 0); y < H; y++) mask[y * W + x] = 1;
      // flatten a ledge for each cannon
      var spots = { a: W * 0.12, b: W * 0.88 }; if (kind === 'islands') { spots.a = W * 0.16; spots.b = W * 0.84; }
      ['a', 'b'].forEach(function (s) { var cx = spots[s] | 0, gy = H; for (var yy = 0; yy < H; yy++) if (mask[yy * W + cx]) { gy = yy; break; } for (var xx = cx - 22; xx <= cx + 22; xx++) { if (xx < 0 || xx >= W) continue; for (var y2 = 0; y2 < H; y2++) mask[y2 * W + xx] = y2 >= gy ? 1 : 0; } });
      // paint: dirt, strata, grass lip
      var img = g.createImageData(W, H), px = img.data;
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) { if (!mask[y * W + x]) continue; var up = y > 0 ? mask[(y - 1) * W + x] : 0, depth = 0; if (!up) depth = 0; else { var k = 0; while (k < 12 && y - k > 0 && mask[(y - k - 1) * W + x]) k++; depth = k; }
        var n = ((x * 7 + y * 13) % 11) / 11, i2 = (y * W + x) * 4, r, gg, bb;
        if (depth < 4) { r = 70 + n * 14; gg = 150 + n * 18; bb = 80; } else { var f = Math.min(1, (y / H)); r = 118 - f * 42 + n * 10; gg = 78 - f * 26 + n * 8; bb = 52 - f * 14; if (((y >> 4) + (x >> 6)) % 5 === 0) { r -= 10; gg -= 8; } }
        px[i2] = r; px[i2 + 1] = gg; px[i2 + 2] = bb; px[i2 + 3] = 255; }
      g.putImageData(img, 0, 0);
    }
    function groundY(x) { x |= 0; for (var y = 0; y < H; y++) if (solidAt(x, y)) return y; return H + 40; }
    function drawSky() {
      var d = c.d, b = document.createElement('canvas'); b.width = Math.round(W * d); b.height = Math.round(H * d); var g = b.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); var sg = g.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, '#0B0D22'); sg.addColorStop(0.55, '#2a1f45'); sg.addColorStop(1, '#8a4f60'); g.fillStyle = sg; g.fillRect(0, 0, W, H);
      var r = 5, rn = function () { r = (r * 16807) % 2147483647; return r / 2147483647; }; for (var i = 0; i < 70; i++) { g.fillStyle = 'rgba(237,232,220,' + (0.1 + rn() * 0.4) + ')'; g.beginPath(); g.arc(rn() * W, rn() * H * 0.5, 0.6 + rn(), 0, TAU); g.fill(); }
      g.fillStyle = '#F2C879'; g.beginPath(); g.arc(W * 0.78, H * 0.17, 16 * u, 0, TAU); g.fill(); g.fillStyle = '#2a1f45'; g.beginPath(); g.arc(W * 0.78 + 6 * u, H * 0.17 - 4 * u, 14 * u, 0, TAU); g.fill(); sky = b;
    }

    // ----- state -----
    function newWind() { var w = weather; return (Math.random() * 2 - 1) * w.w; }
    function fresh() {
      var kind = fieldId === 'random' ? ['hills', 'canyon', 'islands'][K.ri(0, 2)] : fieldId; field = kind; buildGround(kind);
      var ca = { x: kind === 'islands' ? W * 0.16 : W * 0.12, hp: 100, ang: 0, ammo: [1e9, 3, 3, 3, 3], sel: 0, y: 0 }, cb = { x: kind === 'islands' ? W * 0.84 : W * 0.88, hp: 100, ang: 0, ammo: [1e9, 3, 3, 3, 3], sel: 0, y: 0 };
      ca.y = groundY(ca.x); cb.y = groundY(cb.x); return { a: ca, b: cb, turn: Math.random() < 0.5 ? 'a' : 'b', wind: newWind(), shots: [], ps: [], phase: 'aim', t: 0, msg: '', msgT: 0, over: false, round: 0, shake: 0, streaks: [], falling: false };
    }
    function status() { api.status(S.over ? '' : nm[S.turn].name + ' to fire  ·  wind ' + (S.wind > 0 ? '→ ' : '← ') + Math.abs(S.wind).toFixed(0)); }
    function boom(x, y, R, col) { for (var i = 0; i < R * 1.2; i++) { var a = Math.random() * TAU, v = (30 + Math.random() * 150) * u * (R / 34); S.ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, l: 0.5 + Math.random() * 0.6, m: 1.1, r: (2 + Math.random() * 4) * u, c: col || [255, 170 + Math.random() * 60 | 0, 70] }); } S.shake = Math.min(1, R / 50); K.thump(Math.min(1, R / 40), 150 - R); K.noise(0.35, 120, 700, Math.min(1, R / 40)); }

    // ----- shots -----
    function fire(seat, power, ang) {
      if (S.phase !== 'aim' || S.turn !== seat) return; var ca = S[seat], am = AMMO[ca.sel]; if (!am.inf) { if (ca.ammo[ca.sel] <= 0) return; ca.ammo[ca.sel]--; }
      var v0 = (230 + power * 640) * u * (am.id === 'heavy' ? 0.86 : 1), x = ca.x + Math.cos(ang) * 26 * u, y = ca.y - 14 * u + Math.sin(ang) * 26 * u; ca.ang = ang;
      S.shots.push({ x: x, y: y, vx: Math.cos(ang) * v0, vy: Math.sin(ang) * v0, k: am.id, owner: seat, bounce: 0, life: 12, split: false, bore: 0, trail: [] }); S.phase = 'fly'; S.t = 0; K.noise(0.2, 200, 1500, 0.6); K.blip(160, 0.12, 'sawtooth', 0.8); boom(x, y, 12, [255, 240, 200]);
    }
    function explode(s, x, y) {
      var am = AMMO.filter(function (a) { return a.id === s.k || (s.k === 'bit' && a.id === 'cluster'); })[0], R = (s.k === 'bit' ? 26 : am.R) * u, dmg = s.k === 'bit' ? 20 : am.dmg; carve(x, y, R); boom(x, y, R / u, null);
      ['a', 'b'].forEach(function (q) { var C = S[q], d = Math.hypot(C.x - x, C.y - 12 * u - y), rr = R + 18 * u; if (d < rr) { var hit = Math.max(0.3, 1 - d / rr) * dmg * (d < 18 * u ? 1.2 : 1); C.hp = Math.max(0, C.hp - Math.round(hit)); S.msg = nm[q].name + ' −' + Math.round(hit); S.msgT = 1.4; K.blip(220, 0.2, 'sawtooth', 1); } });
    }
    function stepShots(dt) {
      var g = 520 * u * (S.grav || 1), live = [];
      S.shots.forEach(function (s) {
        s.life -= dt; var n = 3, h = dt / n, dead = false;
        for (var i = 0; i < n && !dead; i++) {
          s.vx += S.wind * 7 * u * h; s.vy += g * h; var oy = s.vy; s.x += s.vx * h; s.y += s.vy * h;
          if (s.k === 'cluster' && !s.split && oy < 0 && s.vy >= 0) { s.split = true; for (var k = -1; k <= 1; k++) live.push({ x: s.x, y: s.y, vx: s.vx + k * 70 * u, vy: s.vy + 10 * u, k: 'bit', owner: s.owner, bounce: 0, life: 6, trail: [] }); K.chime([880, 1175], 0.04, 'triangle'); dead = true; break; }
          if (s.x < -60 || s.x > W + 60 || s.y > H + 80) { dead = true; break; }
          // a direct hit on a cannon
          for (var q = 0; q < 2; q++) { var seat = q ? 'b' : 'a', C = S[seat]; if (seat === s.owner && s.life > 11.7) continue; if (Math.hypot(s.x - C.x, s.y - (C.y - 12 * u)) < 17 * u) { explode(s, s.x, s.y); dead = true; break; } }
          if (dead) break;
          if (solidAt(s.x, s.y)) {
            if (s.k === 'roller' && s.bounce < 3) { s.bounce++; s.vy = -Math.abs(s.vy) * 0.55; s.vx *= 0.85; s.y -= 3; K.thump(0.3, 200); if (s.bounce >= 3) { explode(s, s.x, s.y); dead = true; } }
            else if (s.k === 'digger' && s.bore < 1) { s.bore = 0.001; s.vx *= 0.1; s.vy = 140 * u; carve(s.x, s.y, 7 * u); }
            else if (s.k !== 'digger') { explode(s, s.x, s.y); dead = true; }
          }
          if (s.k === 'digger' && s.bore > 0) { s.bore += h; carve(s.x, s.y, 6 * u); if (s.bore > 0.5) { explode(s, s.x, s.y); dead = true; } }
        }
        if (!dead && s.life > 0) { s.trail.push([s.x, s.y]); if (s.trail.length > 18) s.trail.shift(); live.push(s); } else if (!dead) { }
      });
      S.shots = live;
    }
    function settleCannons() { var moved = false; ['a', 'b'].forEach(function (q) { var C = S[q]; var gy = groundY(C.x); if (gy > C.y + 1) { C.y += Math.min(gy - C.y, 4); moved = true; if (C.y > H + 10) { C.hp = 0; } } else if (gy < C.y - 2 && !solidAt(C.x, C.y + 2)) { } else if (solidAt(C.x, C.y - 2)) { C.y -= 2; moved = true; } }); return moved; }
    function endTurn() {
      if (S.a.hp <= 0 || S.b.hp <= 0) { win(S.a.hp <= 0 && S.b.hp <= 0 ? (S.turn === 'a' ? 'b' : 'a') : S.a.hp <= 0 ? 'b' : 'a'); return; }
      S.turn = S.turn === 'a' ? 'b' : 'a'; S.round++; if (S.round % weather.ch === 0 || weather.ch === 99) S.wind = newWind(); else S.wind += (Math.random() - 0.5) * 2; S.wind = Math.max(-weather.w, Math.min(weather.w, S.wind)); S.phase = 'aim'; status();
    }
    function win(w) {
      S.over = true; S.phase = 'over'; K.bump('played'); var l = w === 'a' ? 'b' : 'a'; api.status(nm[w].name + ' wins'); K.chime([392, 523.25, 659.25, 783.99, 1046.5], 0.14, 'sine'); for (var i = 0; i < 12; i++) setTimeout(function () { S.ps.push.apply(S.ps, salute(S[w].x, H * 0.5)); K.noise(0.25, 800, 4000, 0.5); }, i * 220);
      setTimeout(function () { K.card(host, { title: nm[w].name + ' wins!', sub: nm[l].name + '’s cannon is silent. ' + nm[w].name + ' has ' + S[w].hp + ' hearts left. A fine bit of gunnery.', color: 'rgb(' + COL[w] + ')', buttons: [{ label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, again); } }, { label: 'Rematch', fn: again }, { label: 'New battlefield', fn: pickField }, { label: 'Home', quiet: 1, fn: api.close }] }); }, 2400);
    }
    function salute(x, y) { var out = [], cx = x + (Math.random() - 0.5) * 140, cy = y - Math.random() * 120, col = [[255, 220, 120], [233, 120, 138], [143, 211, 255]][K.ri(0, 2)]; for (var i = 0; i < 26; i++) { var a = Math.random() * TAU, v = 40 + Math.random() * 140; out.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1.1, m: 1.1, r: 2.2, c: col, grav: 1 }); } return out; }

    function step(dt) {
      S.shake = Math.max(0, S.shake - dt * 3); if (S.msgT > 0) S.msgT -= dt;
      S.ps = S.ps.filter(function (p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.grav) p.vy += 160 * dt; else { p.vx *= 0.96; p.vy *= 0.96; p.vy += 30 * dt; } return p.l > 0; });
      S.streaks.forEach(function (st) { st.x += S.wind * 18 * u * dt; if (st.x > W + 20) st.x = -20; if (st.x < -20) st.x = W + 20; });
      if (S.phase === 'fly') { stepShots(dt); S.t += dt; if (!S.shots.length) { S.phase = 'settle'; S.t = 0; } }
      else if (S.phase === 'settle') { S.t += dt; var m = settleCannons(); if (!m && S.t > 0.35) endTurn(); if (S.t > 3) endTurn(); }
    }
    function cannon(seat) {
      var C = S[seat], col = COL[seat], dir = seat === 'a' ? 1 : -1, a = C.ang || (seat === 'a' ? -0.7 : -Math.PI + 0.7); if (drag && drag.seat === seat) a = drag.ang;
      ctx.save(); ctx.translate(C.x, C.y); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 1, 22 * u, 5 * u, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#2b2f4a'; ctx.beginPath(); ctx.arc(-11 * u, -6 * u, 7 * u, 0, TAU); ctx.arc(11 * u, -6 * u, 7 * u, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgb(' + col + ')'; ctx.beginPath(); ctx.arc(0, -12 * u, 12 * u, Math.PI, 0); ctx.fill(); ctx.fillRect(-12 * u, -12 * u, 24 * u, 6 * u);
      ctx.translate(0, -14 * u); ctx.rotate(a); ctx.fillStyle = '#20243c'; ctx.fillRect(0, -4.5 * u, 28 * u, 9 * u); ctx.fillStyle = 'rgb(' + col + ')'; ctx.fillRect(0, -3.5 * u, 24 * u, 3 * u); ctx.restore();
      var w = 56 * u; ctx.fillStyle = 'rgba(14,17,32,.85)'; ctx.fillRect(C.x - w / 2, C.y - 52 * u, w, 7 * u); ctx.fillStyle = C.hp > 35 ? 'rgb(' + col + ')' : '#E9788A'; ctx.fillRect(C.x - w / 2 + 1, C.y - 51 * u, (w - 2) * C.hp / 100, 5 * u);
    }
    function trajectory() {
      if (!drag || S.phase !== 'aim') return; var C = S[drag.seat], am = AMMO[C.sel], v0 = (230 + drag.power * 640) * u * (am.id === 'heavy' ? 0.86 : 1), x = C.x + Math.cos(drag.ang) * 26 * u, y = C.y - 14 * u + Math.sin(drag.ang) * 26 * u, vx = Math.cos(drag.ang) * v0, vy = Math.sin(drag.ang) * v0, g = 520 * u * (S.grav || 1);
      ctx.fillStyle = 'rgba(' + COL[drag.seat] + ',.8)'; for (var i = 0; i < 60; i++) { for (var k = 0; k < 4; k++) { vx += S.wind * 7 * u / 60; vy += g / 60; x += vx / 60; y += vy / 60; } if (i < 26 && i % 2 === 0) { ctx.globalAlpha = 1 - i / 28; ctx.beginPath(); ctx.arc(x, y, 2.4 * u, 0, TAU); ctx.fill(); } } ctx.globalAlpha = 1;
    }
    function draw(t) {
      ctx.save(); if (S.shake > 0) ctx.translate((Math.random() - 0.5) * S.shake * 9, (Math.random() - 0.5) * S.shake * 9); ctx.drawImage(sky, 0, 0, W, H); ctx.drawImage(terr, 0, 0, W, H);
      // wind streaks
      ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1.4; S.streaks.forEach(function (st) { ctx.beginPath(); ctx.moveTo(st.x, st.y); ctx.lineTo(st.x + S.wind * 2.2 * u, st.y); ctx.stroke(); });
      cannon('a'); cannon('b'); trajectory();
      S.shots.forEach(function (s) { ctx.strokeStyle = 'rgba(255,230,170,.5)'; ctx.lineWidth = 2 * u; ctx.beginPath(); s.trail.forEach(function (q, i) { if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.stroke(); ctx.fillStyle = s.k === 'heavy' ? '#ddd' : s.k === 'digger' ? '#c9a26a' : s.k === 'roller' ? '#9be8b5' : s.k === 'cluster' || s.k === 'bit' ? '#F2C879' : '#fff'; ctx.beginPath(); ctx.arc(s.x, s.y, (s.k === 'heavy' ? 6 : s.k === 'bit' ? 3 : 4.4) * u, 0, TAU); ctx.fill(); });
      S.ps.forEach(function (p) { var a = Math.max(0, p.l / p.m); ctx.fillStyle = 'rgba(' + p.c + ',' + a + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); });
      // the wind, the weather, whose turn
      var wx = W / 2, wy = 66; ctx.fillStyle = 'rgba(14,17,32,.8)'; ctx.fillRect(wx - 78, wy - 16, 156, 32); ctx.strokeStyle = 'rgba(242,200,121,.4)'; ctx.strokeRect(wx - 78, wy - 16, 156, 32); ctx.fillStyle = '#EDE8DC'; ctx.font = '600 12px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('WIND ' + (Math.abs(S.wind) < 0.5 ? 'still' : Math.abs(S.wind).toFixed(0)), wx, wy);
      if (Math.abs(S.wind) >= 0.5) { ctx.strokeStyle = '#F2C879'; ctx.lineWidth = 3; var L = Math.min(60, Math.abs(S.wind) * 4) * Math.sign(S.wind); ctx.beginPath(); ctx.moveTo(wx - L / 2, wy + 11); ctx.lineTo(wx + L / 2, wy + 11); ctx.lineTo(wx + L / 2 - 6 * Math.sign(S.wind), wy + 7); ctx.moveTo(wx + L / 2, wy + 11); ctx.lineTo(wx + L / 2 - 6 * Math.sign(S.wind), wy + 15); ctx.stroke(); }
      // the shell chooser for whoever is up
      if (S.phase === 'aim' && !S.over) { var bw = (W - 24) / 5, by = H - 62 * u; ctx.textBaseline = 'alphabetic'; AMMO.forEach(function (am, i) { var C = S[S.turn], on = C.sel === i, empty = !am.inf && C.ammo[i] <= 0, x = 12 + i * bw; ctx.fillStyle = on ? 'rgba(' + COL[S.turn] + ',.3)' : 'rgba(14,17,32,.88)'; rrect(x + 2, by, bw - 4, 50 * u, 10); ctx.fill(); ctx.strokeStyle = on ? 'rgb(' + COL[S.turn] + ')' : 'rgba(255,255,255,.18)'; ctx.lineWidth = on ? 2.4 : 1; ctx.stroke(); ctx.globalAlpha = empty ? 0.35 : 1; ctx.fillStyle = '#EDE8DC'; ctx.font = '600 ' + 12 * u + 'px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(am.n, x + bw / 2, by + 19 * u); ctx.fillStyle = '#F2C879'; ctx.font = '600 ' + 13 * u + 'px Georgia,serif'; ctx.fillText(am.inf ? '∞' : C.ammo[i], x + bw / 2, by + 39 * u); ctx.globalAlpha = 1; }); }
      if (S.msgT > 0) { ctx.globalAlpha = Math.min(1, S.msgT); ctx.fillStyle = '#F2C879'; ctx.font = '700 ' + 22 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(S.msg, W / 2, H * 0.36); ctx.globalAlpha = 1; }
      if (S.phase === 'aim' && !drag && !S.over) { ctx.fillStyle = 'rgba(237,232,220,.85)'; ctx.font = 'italic ' + 15 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(nm[S.turn].name + ': pull back from your cannon, let go to fire', W / 2, H * 0.28); }
      ctx.restore();
    }
    function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function frame(dt, t) { acc += dt; var n = 0; while (acc >= 1 / 60 && n < 4) { step(1 / 60); acc -= 1 / 60; n++; } if (acc > 0.1) acc = 0; draw(t); }

    // ----- touch: choose a shell, or pull back anywhere to aim -----
    function onDown(e) {
      if (S.phase !== 'aim' || S.over) return; e.preventDefault(); try { c.cv.setPointerCapture(e.pointerId); } catch (x) {} var r = c.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, C = S[S.turn];
      var bw = (W - 24) / 5, by = H - 62 * u; if (y > by - 6 && y < by + 56 * u) { var i = Math.floor((x - 12) / bw); if (i >= 0 && i < 5 && (AMMO[i].inf || C.ammo[i] > 0)) { C.sel = i; K.tick(1); } return; }
      drag = { id: e.pointerId, seat: S.turn, x0: x, y0: y, ang: C.ang || (S.turn === 'a' ? -0.7 : -Math.PI + 0.7), power: 0 };
    }
    function onMove(e) { if (!drag || e.pointerId !== drag.id) return; var r = c.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, dx = drag.x0 - x, dy = drag.y0 - y, d = Math.hypot(dx, dy); if (d > 6) { drag.ang = Math.atan2(dy, dx); drag.power = Math.min(1, d / (130 * u)); } }
    function onUp(e) { if (!drag || e.pointerId !== drag.id) return; var d = drag; drag = null; if (d.power > 0.1) { var C = S[d.seat]; fire(d.seat, d.power, d.ang); } }
    function again() { S = fresh(); initWeather(); status(); }
    function initWeather() { S.grav = 1; S.streaks = []; for (var i = 0; i < 26; i++) S.streaks.push({ x: Math.random() * W, y: Math.random() * H * 0.7 }); S.wind = newWind(); }

    function begin() { host.innerHTML = ''; fieldPick(); }
    function pickField() { if (stop) { stop(); stop = null; } host.innerHTML = ''; fieldPick(); }
    function fieldPick() { var last = K.get('cn.field', 'hills');
      K.picker(host, { title: 'Cannon Duel', sub: 'Where will you fight?', opts: Object.keys(FIELDS).map(function (k) { return { id: k, title: FIELDS[k] + (last === k ? '  ·  last time' : ''), sub: k === 'hills' ? 'Open ground. Good for learning the wind.' : k === 'canyon' ? 'Shoot across a drop. Cliffs and a deep gap.' : k === 'islands' ? 'Three floating islands. Blow the ground away and they fall.' : 'A new place every game.' }; }) }, function (id) { fieldId = id; K.set('cn.field', id); weatherPick(); }); }
    function weatherPick() { host.innerHTML = ''; var last = K.get('cn.weather', 'breezy'); K.picker(host, { title: 'What’s the weather?', opts: Object.keys(WEATHER).map(function (k) { return { id: k, title: WEATHER[k].t + (last === k ? '  ·  last time' : ''), sub: WEATHER[k].s }; }) }, function (id) { weather = WEATHER[id]; K.set('cn.weather', id); go(); }); }
    function go() { if (stop) stop(); host.innerHTML = ''; c = K.canvas(host); ctx = c.ctx; lay(); drawSky(); S = fresh(); initWeather(); status(); c.cv.style.touchAction = 'none'; c.cv.addEventListener('pointerdown', onDown); c.cv.addEventListener('pointermove', onMove); c.cv.addEventListener('pointerup', onUp); c.cv.addEventListener('pointercancel', function () { drag = null; }); stop = K.loop(frame); }
    begin();
    return { stop: function () { if (stop) stop(); }, resize: function () { /* the ground is a mask of this size; keep it */ },
      peek: function () { return { S: function () { return S; }, step: step, fire: fire, go: function (f, w) { fieldId = f; weather = WEATHER[w]; go(); }, solid: solidAt, W: function () { return W; }, H: function () { return H; }, carve: carve, groundY: groundY, field: function () { return field; } }; } };
  }

  root.CoupleCannon = { id: 'cannon', title: 'Cannon Duel', blurb: 'Different shells, shifting wind, wrecked ground.', music: 'play', make: make };
})(window);
