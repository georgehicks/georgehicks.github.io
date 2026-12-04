/* Couple Games — Cannon Duel (Duel room), real-time. Two cannons on opposite ground, wind between them, and ground that gets blown to pieces. There are no turns: you each own your half of the screen and fire whenever you are loaded.
   Pull back anywhere in your half like a slingshot (further is harder) and let go to fire. Pick a shell with the icons at the bottom of your half: Shell (unlimited), Heavy (a big crater and a big hit), Cluster (splits in three at the top), Digger (burrows, then blows up under the ground), Roller (bounces along).
   Every shell has its own reload time (the heavy ones take longest), shown as a bar on your cannon. A marker shows where YOUR last shot landed, with the angle and power you used; the arrows beside your cannon shuffle it along the ground (the fuel refills slowly);
   supply crates parachute down every little while and a shell that bursts near one gives you ammo and a repair; trees fall when the ground goes. The wind drifts all the time. After ninety seconds it is sudden death: double damage.
   Battlefields: Rolling hills, Canyon, Floating islands, Random. Weather: Calm, Breezy, Gale, Storm. 100 hearts each. The ground is a pixel mask, so craters are real. Bot-tested only. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2;
  var RELOAD = { shell: 1.5, heavy: 3.4, cluster: 2.4, digger: 2.8, roller: 2 };
  var AMMO = [
    { id: 'shell', n: 'Shell', R: 34, dmg: 30, inf: 1 },
    { id: 'heavy', n: 'Heavy', R: 58, dmg: 52 },
    { id: 'cluster', n: 'Cluster', R: 26, dmg: 20 },
    { id: 'digger', n: 'Digger', R: 38, dmg: 34 },
    { id: 'roller', n: 'Roller', R: 30, dmg: 28 }
  ];
  var FIELDS = { hills: 'Rolling hills', canyon: 'Canyon', islands: 'Floating islands', random: 'Random' };
  var WEATHER = { calm: { t: 'Calm', s: 'A whisper of wind.', w: 3, ch: 1, iv: 12 }, breezy: { t: 'Breezy', s: 'It matters.', w: 8, ch: 3, iv: 8 }, gale: { t: 'Gale', s: 'It matters a lot.', w: 14, ch: 4, iv: 6 }, storm: { t: 'Storm', s: 'The wind never settles.', w: 16, ch: 99, iv: 3 } };
  var COL = { a: [233, 120, 138], b: [143, 211, 255] };

  function make(host, api) {
    var nm = api.names, c = null, ctx = null, W = 0, H = 0, u = 1, field = null, weather = null, mask = null, terr = null, S = null, stop = null, acc = 0, drag = { a: null, b: null }, fieldId = 'hills', sky = null, hold = { a: 0, b: 0 }, holdId = { a: null, b: null };

    function lay() { c.size(); W = c.W | 0; H = c.H | 0; u = Math.max(0.75, Math.min(1.2, H / 340)); c.cv.style.width = '100%'; c.cv.style.height = '100%'; }
    // the shell icons: a row of five in each player's own bottom corner
    function tray(sd) { var bw = Math.min((W / 2 - 16) / 5, 58 * u); return { x: sd === 'a' ? 8 : W - 8 - bw * 5, bw: bw, y: H - 52 * u, h: 46 * u }; }
    // a touch in the game's own pixels, whichever way the game is turned
    function at(e) { var q = api.local(e, c.cv); return { x: q.x * W / c.cv.clientWidth, y: q.y * H / c.cv.clientHeight }; }
    // ----- the ground: a mask (1 = solid) plus a picture of it, both carved by the same circles -----
    function solidAt(x, y) { x |= 0; y |= 0; return x >= 0 && x < W && y >= 0 && y < H && mask[y * W + x] === 1; }
    function carve(cx, cy, r) {
      var x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(W - 1, Math.ceil(cx + r)), y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(H - 1, Math.ceil(cy + r)), r2 = r * r;
      for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) { var dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2) mask[y * W + x] = 0; }
      var g = terr.getContext('2d'); g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); g.restore();
      g.save(); g.globalCompositeOperation = 'source-atop'; g.strokeStyle = 'rgba(20,10,4,.45)'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r + 1.5, 0, TAU); g.stroke(); g.restore(); // a charred rim
    }
    function buildGround(kind) {
      mask = new Uint8Array(W * H); terr = document.createElement('canvas'); terr.width = W; terr.height = H; var g = terr.getContext('2d'), top = new Float32Array(W), x, y;
      var ph = Math.random() * 6, ph2 = Math.random() * 6;
      if (kind === 'hills') for (x = 0; x < W; x++) top[x] = H * 0.59 + Math.sin(x / W * 6 + ph) * H * 0.085 + Math.sin(x / W * 15 + ph2) * H * 0.03;
      else if (kind === 'canyon') for (x = 0; x < W; x++) { var t = Math.abs(x - W / 2) / (W / 2); top[x] = H * 0.52 + Math.pow(1 - Math.min(1, t * 1.15), 2) * H * 0.34 + Math.sin(x / W * 14 + ph) * H * 0.012; }
      else for (x = 0; x < W; x++) top[x] = H * 0.7;
      if (kind === 'islands') {
        var bw = Math.min(W * 0.17, H * 0.34), blobs = [[W * 0.14, H * 0.6, bw], [W * 0.5, H * 0.52, bw * 0.9], [W * 0.86, H * 0.6, bw]];
        for (y = 0; y < H; y++) for (x = 0; x < W; x++) { for (var i = 0; i < 3; i++) { var b = blobs[i], dx = (x - b[0]) / b[2], dy = (y - b[1]) / (b[2] * 0.62); if (dy > -0.35 && dx * dx + (dy < 0 ? dy * dy * 4 : dy * dy * 1.1) < 1 + Math.sin(x * 0.2 + i) * 0.04) { mask[y * W + x] = 1; break; } } }
      } else for (x = 0; x < W; x++) for (y = Math.max(0, top[x] | 0); y < H; y++) mask[y * W + x] = 1;
      var spots = { a: W * 0.12, b: W * 0.88 }; if (kind === 'islands') { spots.a = W * 0.14; spots.b = W * 0.86; }
      ['a', 'b'].forEach(function (s) { var cx = spots[s] | 0, gy = H; for (var yy = 0; yy < H; yy++) if (mask[yy * W + cx]) { gy = yy; break; } for (var xx = cx - 24; xx <= cx + 24; xx++) { if (xx < 0 || xx >= W) continue; for (var y2 = 0; y2 < H; y2++) mask[y2 * W + xx] = y2 >= gy ? 1 : 0; } });
      var img = g.createImageData(W, H), px = img.data;
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) { if (!mask[y * W + x]) continue; var up = y > 0 ? mask[(y - 1) * W + x] : 0, depth = 0; if (up) { var k = 0; while (k < 12 && y - k > 0 && mask[(y - k - 1) * W + x]) k++; depth = k; }
        var n = ((x * 7 + y * 13) % 11) / 11, i2 = (y * W + x) * 4, r, gg, bb;
        if (depth < 3) { r = 56 + n * 16; gg = 150 + n * 22; bb = 76; } else if (depth < 7) { r = 92 + n * 10; gg = 120; bb = 60; } else { var f = Math.min(1, (y / H)); r = 122 - f * 46 + n * 12; gg = 80 - f * 28 + n * 8; bb = 54 - f * 16; if (((y >> 4) + (x >> 6)) % 5 === 0) { r -= 12; gg -= 9; } if (n > 0.86) { r += 40; gg += 36; bb += 30; } }
        px[i2] = r; px[i2 + 1] = gg; px[i2 + 2] = bb; px[i2 + 3] = 255; }
      g.putImageData(img, 0, 0);
    }
    function groundY(x) { x |= 0; for (var y = 0; y < H; y++) if (solidAt(x, y)) return y; return H + 40; }
    function drawSky() {
      var d = c.d, b = document.createElement('canvas'); b.width = Math.round(W * d); b.height = Math.round(H * d); var g = b.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); var sg = g.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, '#0B0D22'); sg.addColorStop(0.45, '#2a1f55'); sg.addColorStop(0.8, '#8a4f78'); sg.addColorStop(1, '#e0905e'); g.fillStyle = sg; g.fillRect(0, 0, W, H);
      var r = 5, rn = function () { r = (r * 16807) % 2147483647; return r / 2147483647; }; for (var i = 0; i < 70; i++) { g.fillStyle = 'rgba(237,232,220,' + (0.1 + rn() * 0.4) + ')'; g.beginPath(); g.arc(rn() * W, rn() * H * 0.4, 0.6 + rn(), 0, TAU); g.fill(); }
      g.fillStyle = '#F2C879'; g.beginPath(); g.arc(W * 0.78, H * 0.16, 16 * u, 0, TAU); g.fill(); g.fillStyle = '#2a1f55'; g.beginPath(); g.arc(W * 0.78 + 6 * u, H * 0.16 - 4 * u, 14 * u, 0, TAU); g.fill();
      for (var m = 0; m < 3; m++) { g.fillStyle = ['#3a2a5c', '#2c2048', '#1f1636'][m]; g.beginPath(); g.moveTo(0, H); for (var x = 0; x <= W; x += 6) g.lineTo(x, H * (0.56 + m * 0.06) - (Math.sin(x / W * (3 + m) + m * 2) * 0.5 + 0.5) * H * (0.15 - m * 0.03) - Math.sin(x / 37 + m) * 6); g.lineTo(W, H); g.closePath(); g.fill(); }
      sky = b;
    }

    // ----- state -----
    function newWind() { var w = weather; return (Math.random() * 2 - 1) * w.w; }
    function fresh() {
      var kind = fieldId === 'random' ? ['hills', 'canyon', 'islands'][K.ri(0, 2)] : fieldId; field = kind; buildGround(kind);
      var mk = function (x) { var C = { x: x, hp: 100, hpMax: 100, ang: 0, ammo: [1e9, 3, 3, 3, 3], sel: 0, y: 0, recoil: 0, fuel: 1, last: null, lastAng: null, lastPow: null, reload: 0, rmax: 1 }; C.y = groundY(x); return C; };
      var trees = []; for (var i = 0; i < 9; i++) trees.push({ x: W * (0.1 + 0.8 * Math.random()), s: 0.8 + Math.random() * 0.6, k: Math.random() < 0.3 ? 'bush' : 'pine', alive: 1 });
      var clouds = []; for (var q = 0; q < 5; q++) clouds.push({ x: Math.random() * W, y: H * (0.08 + Math.random() * 0.25), s: 0.7 + Math.random() * 1.1, v: 4 + Math.random() * 8 });
      return { a: mk(kind === 'islands' ? W * 0.14 : W * 0.12), b: mk(kind === 'islands' ? W * 0.86 : W * 0.88), wind: newWind(), windT: 0, windN: 4, crateT: 9, clock: 0, lastOwner: null, sd: false, stT: 0, shots: [], ps: [], fx: [], phase: 'play', t: 0, msg: '', msgT: 0, over: false, round: 0, shake: 0, streaks: [], pops: [], crates: [], trees: trees, clouds: clouds, flash: 0 };
    }
    function status() { api.status(S.over ? '' : 'wind ' + (Math.abs(S.wind) < 0.5 ? 'still' : (S.wind > 0 ? '→ ' : '← ') + Math.abs(S.wind).toFixed(0)) + (S.sd ? '  ·  sudden death' : '')); }
    function pop(x, y, t, col) { S.pops.push({ x: x, y: y, t: t, c: col || '#F2C879', l: 1.3 }); }
    function boom(x, y, R, col) {
      var big = R / u / 34; for (var i = 0; i < R * 0.9; i++) { var a = Math.random() * TAU, v = (30 + Math.random() * 190) * u * big; S.ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, l: 0.5 + Math.random() * 0.6, m: 1.1, r: (2 + Math.random() * 4) * u, c: col || [255, 170 + Math.random() * 60 | 0, 70] }); }
      for (var j = 0; j < 8 + big * 6; j++) { var a2 = Math.random() * TAU, v2 = (60 + Math.random() * 160) * u; S.ps.push({ x: x, y: y, vx: Math.cos(a2) * v2, vy: Math.sin(a2) * v2 - 80, l: 1.1, m: 1.1, r: (2.5 + Math.random() * 3) * u, c: [96, 66, 40], grav: 1 }); } // clods of earth
      S.fx.push({ k: 'fire', x: x, y: y, R: R * 1.25, t: 0, l: 0.5 }); S.fx.push({ k: 'ring', x: x, y: y, R: R * 2.2, t: 0, l: 0.55 }); for (var s = 0; s < 4 + big * 3; s++) S.fx.push({ k: 'smoke', x: x + (Math.random() - 0.5) * R, y: y - Math.random() * R * 0.4, R: R * (0.4 + Math.random() * 0.5), t: -Math.random() * 0.25, l: 1.5 + Math.random() });
      S.shake = Math.min(1, R / 50); S.flash = Math.min(0.6, R / 90); K.thump(Math.min(1, R / 40), 150 - R); K.noise(0.35, 120, 700, Math.min(1, R / 40));
    }

    // ----- shots -----
    function fire(seat, power, ang) {
      if (S.phase !== 'play' || S.over) return; var ca = S[seat], am = AMMO[ca.sel]; if (ca.reload > 0) { K.blip(180, 0.06, 'square', 0.5); return; } if (!am.inf) { if (ca.ammo[ca.sel] <= 0) return; ca.ammo[ca.sel]--; }
      var v0 = (230 + power * 640) * u * (am.id === 'heavy' ? 0.86 : 1), x = ca.x + Math.cos(ang) * 26 * u, y = ca.y - 14 * u + Math.sin(ang) * 26 * u; ca.ang = ang; ca.lastAng = ang; ca.lastPow = power; ca.recoil = 1; ca.reload = ca.rmax = RELOAD[am.id];
      S.shots.push({ x: x, y: y, vx: Math.cos(ang) * v0, vy: Math.sin(ang) * v0, k: am.id, owner: seat, bounce: 0, life: 12, split: false, bore: 0, trail: [], first: true }); K.noise(0.2, 200, 1500, 0.6); K.blip(160, 0.12, 'sawtooth', 0.8);
      for (var i = 0; i < 8; i++) S.ps.push({ x: x, y: y, vx: Math.cos(ang) * 60 * u + (Math.random() - 0.5) * 60, vy: Math.sin(ang) * 60 * u - Math.random() * 40, l: 0.9, m: 0.9, r: (3 + Math.random() * 3) * u, c: [200, 200, 205], smoke: 1 });
    }
    function explode(s, x, y) {
      var am = AMMO.filter(function (a) { return a.id === s.k || (s.k === 'bit' && a.id === 'cluster'); })[0], R = (s.k === 'bit' ? 26 : am.R) * u, dmg = s.k === 'bit' ? 20 : am.dmg; carve(x, y, R); boom(x, y, R / u, null); if (S[s.owner]) S[s.owner].last = { x: x, y: y };
      ['a', 'b'].forEach(function (q) { var C = S[q], d = Math.hypot(C.x - x, C.y - 12 * u - y), rr = R + 18 * u; if (d < rr) { var hit = Math.max(0.3, 1 - d / rr) * dmg * (d < 18 * u ? 1.2 : 1); hit *= S.sd ? 2 : 1; S.lastOwner = s.owner; C.hp = Math.max(0, C.hp - Math.round(hit)); pop(C.x, C.y - 66 * u, '−' + Math.round(hit), 'rgb(' + COL[q] + ')'); K.blip(220, 0.2, 'sawtooth', 1); } });
      S.crates = S.crates.filter(function (cr) { if (Math.hypot(cr.x - x, cr.y - y) < R + 22 * u) { var C = S[s.owner]; var k = K.ri(1, 4); C.ammo[k]++; C.hp = Math.min(C.hpMax, C.hp + 15); pop(cr.x, cr.y - 30 * u, '+1 ' + AMMO[k].n + '  +15', '#9BE8B5'); K.chime([659.25, 880, 1175], 0.07, 'triangle'); for (var i = 0; i < 16; i++) S.ps.push({ x: cr.x, y: cr.y, vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 200, l: 0.9, m: 0.9, r: 3 * u, c: [155, 232, 181] }); return false; } return true; });
    }
    function stepShots(dt) {
      var g = 520 * u, live = [];
      S.shots.forEach(function (s) {
        s.life -= dt; var n = 3, h = dt / n, dead = false;
        for (var i = 0; i < n && !dead; i++) {
          s.vx += S.wind * 7 * u * h; s.vy += g * h; var oy = s.vy; s.x += s.vx * h; s.y += s.vy * h;
          if (s.k === 'cluster' && !s.split && oy < 0 && s.vy >= 0) { s.split = true; for (var k = -1; k <= 1; k++) live.push({ x: s.x, y: s.y, vx: s.vx + k * 70 * u, vy: s.vy + 10 * u, k: 'bit', owner: s.owner, bounce: 0, life: 6, trail: [] }); K.chime([880, 1175], 0.04, 'triangle'); dead = true; break; }
          if (s.x < -60 || s.x > W + 60 || s.y > H + 80) { dead = true; if (S[s.owner] && s.first) S[s.owner].last = { x: Math.max(8, Math.min(W - 8, s.x)), y: Math.min(H - 8, s.y), out: 1 }; break; }
          for (var q = 0; q < 2; q++) { var seat = q ? 'b' : 'a', C = S[seat]; if (seat === s.owner && s.life > 11.7) continue; if (Math.hypot(s.x - C.x, s.y - (C.y - 12 * u)) < 17 * u) { explode(s, s.x, s.y); dead = true; break; } }
          if (dead) break;
          if (solidAt(s.x, s.y)) {
            if (s.k === 'roller' && s.bounce < 3) { s.bounce++; s.vy = -Math.abs(s.vy) * 0.55; s.vx *= 0.85; s.y -= 3; K.thump(0.3, 200); if (s.bounce >= 3) { explode(s, s.x, s.y); dead = true; } }
            else if (s.k === 'digger' && s.bore < 1) { s.bore = 0.001; s.vx *= 0.1; s.vy = 140 * u; carve(s.x, s.y, 7 * u); }
            else if (s.k !== 'digger') { explode(s, s.x, s.y); dead = true; }
          }
          if (s.k === 'digger' && s.bore > 0) { s.bore += h; carve(s.x, s.y, 6 * u); if (s.bore > 0.5) { explode(s, s.x, s.y); dead = true; } }
        }
        if (!dead && s.life > 0) { s.trail.push([s.x, s.y]); if (s.trail.length > 22) s.trail.shift(); live.push(s); }
      });
      S.shots = live;
    }
    function settleCannons() { var moved = false; ['a', 'b'].forEach(function (q) { var C = S[q]; var gy = groundY(C.x); if (gy > C.y + 1) { C.y += Math.min(gy - C.y, 4); moved = true; if (C.y > H + 10) C.hp = 0; } else if (solidAt(C.x, C.y - 2)) { C.y -= 2; moved = true; } }); S.crates.forEach(function (cr) { var gy = groundY(cr.x); if (cr.landed && gy > cr.y + 2) cr.landed = false; }); return moved; }
    function tickWorld(dt) {
      S.clock += dt; S.windN -= dt; if (S.windN <= 0) { S.windT = newWind(); S.windN = weather.iv * (0.7 + Math.random() * 0.6); }
      var nw = S.wind + (S.windT - S.wind) * Math.min(1, dt * 0.7); nw = Math.max(-weather.w, Math.min(weather.w, nw)); S.wind = nw; S.stT -= dt; if (S.stT <= 0) { S.stT = 0.5; status(); }
      S.crateT -= dt; if (S.crateT <= 0) { S.crateT = 11; if (S.crates.length < 2) { var cx = W * (0.3 + Math.random() * 0.4); S.crates.push({ x: cx, y: -20, vy: 0, landed: false, ph: Math.random() * 6 }); pop(W / 2, H * 0.3, 'Supply drop!', '#9BE8B5'); K.chime([523.25, 784], 0.1, 'sine'); } }
      if (!S.sd && S.clock > 90) { S.sd = true; pop(W / 2, H * 0.34, 'Sudden death: double damage!', '#E9788A'); K.chime([330, 262], 0.15, 'sawtooth'); status(); }
      if (S.a.hp <= 0 || S.b.hp <= 0) win(S.a.hp <= 0 && S.b.hp <= 0 ? (S.lastOwner || 'a') : S.a.hp <= 0 ? 'b' : 'a');
    }
    function win(w) {
      S.over = true; S.phase = 'over'; K.bump('played'); var l = w === 'a' ? 'b' : 'a'; api.status(nm[w].name + ' wins'); K.chime([392, 523.25, 659.25, 783.99, 1046.5], 0.14, 'sine'); for (var i = 0; i < 12; i++) setTimeout(function () { S.ps.push.apply(S.ps, salute(S[w].x, H * 0.5)); K.noise(0.25, 800, 4000, 0.5); }, i * 220);
      setTimeout(function () { K.card(host, { title: nm[w].name + ' wins!', sub: nm[l].name + '’s cannon is silent. ' + nm[w].name + ' has ' + S[w].hp + ' hearts left. A fine bit of gunnery.', color: 'rgb(' + COL[w] + ')', buttons: [{ label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, again); } }, { label: 'Rematch', fn: again }, { label: 'New battlefield', fn: pickField }, { label: 'Home', quiet: 1, fn: api.close }] }); }, 2400);
    }
    function salute(x, y) { var out = [], cx = x + (Math.random() - 0.5) * 140, cy = y - Math.random() * 120, col = [[255, 220, 120], [233, 120, 138], [143, 211, 255]][K.ri(0, 2)]; for (var i = 0; i < 26; i++) { var a = Math.random() * TAU, v = 40 + Math.random() * 140; out.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1.1, m: 1.1, r: 2.2, c: col, grav: 1 }); } return out; }

    function step(dt) {
      S.shake = Math.max(0, S.shake - dt * 3); S.flash = Math.max(0, S.flash - dt * 2.5); ['a', 'b'].forEach(function (q) { S[q].recoil = Math.max(0, S[q].recoil - dt * 6); });
      S.ps = S.ps.filter(function (p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.grav) p.vy += 700 * u * dt; else if (p.smoke) { p.vy -= 20 * dt; p.r += 6 * dt; p.vx *= 0.97; } else { p.vx *= 0.96; p.vy *= 0.96; p.vy += 30 * dt; } return p.l > 0; });
      S.fx = S.fx.filter(function (f) { f.t += dt; return f.t < f.l; }); S.pops = S.pops.filter(function (p) { p.l -= dt; p.y -= 26 * u * dt; return p.l > 0; });
      S.streaks.forEach(function (st) { st.x += S.wind * 18 * u * dt; if (st.x > W + 20) st.x = -20; if (st.x < -20) st.x = W + 20; });
      S.clouds.forEach(function (cl) { cl.x += (cl.v + S.wind * 1.5) * dt; if (cl.x > W + 80) cl.x = -80; if (cl.x < -80) cl.x = W + 80; });
      S.crates.forEach(function (cr) { if (!cr.landed) { cr.vy = Math.min(cr.vy + 90 * u * dt, 70 * u); cr.y += cr.vy * dt; cr.x += Math.sin(S.t * 2 + cr.ph) * 12 * dt + S.wind * 1.2 * dt; if (solidAt(cr.x, cr.y + 10 * u)) { cr.landed = true; cr.vy = 0; } } });
      S.t += dt;
      if (S.over) { stepShots(dt); return; }
      ['a', 'b'].forEach(function (q) { var C = S[q]; C.reload = Math.max(0, C.reload - dt); var h = hold[q]; if (h && C.fuel > 0) { var nx = C.x + h * 50 * u * dt; if (nx > 20 * u && nx < W - 20 * u) { var ny = groundY(nx); if (Math.abs(ny - C.y) < 16 * u && ny < H) { C.x = nx; C.y = ny; C.fuel = Math.max(0, C.fuel - dt * 0.55); if (Math.random() < 0.2) S.ps.push({ x: C.x, y: C.y, vx: -h * 20, vy: -10, l: 0.4, m: 0.4, r: 2 * u, c: [180, 160, 120] }); } } } else if (!h) C.fuel = Math.min(1, C.fuel + dt * 0.12); });
      stepShots(dt); settleCannons(); S.crates.forEach(function (cr) { if (!cr.landed && solidAt(cr.x, cr.y + 10 * u)) cr.landed = true; }); tickWorld(dt);
    }
    function icon(i, x, y, r, on) {
      ctx.save(); ctx.translate(x, y); ctx.fillStyle = on ? '#fff' : '#cfd3e6'; ctx.strokeStyle = ctx.fillStyle;
      if (i === 0) { ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0, TAU); ctx.fill(); }
      else if (i === 1) { ctx.beginPath(); ctx.arc(0, 0, r * 0.7, 0, TAU); ctx.fill(); ctx.strokeStyle = '#222'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r * 0.4, 0, TAU); ctx.stroke(); }
      else if (i === 2) { [[-0.45, 0.2], [0.45, 0.2], [0, -0.45]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0] * r, p[1] * r, r * 0.28, 0, TAU); ctx.fill(); }); }
      else if (i === 3) { ctx.beginPath(); ctx.moveTo(0, r * 0.7); ctx.lineTo(-r * 0.4, -r * 0.35); ctx.lineTo(r * 0.4, -r * 0.35); ctx.closePath(); ctx.fill(); ctx.fillRect(-r * 0.12, -r * 0.7, r * 0.24, r * 0.4); }
      else { ctx.beginPath(); ctx.arc(r * 0.15, 0, r * 0.42, 0, TAU); ctx.fill(); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r * 0.7, -r * 0.2); ctx.lineTo(-r * 0.3, -r * 0.2); ctx.moveTo(-r * 0.8, r * 0.15); ctx.lineTo(-r * 0.3, r * 0.15); ctx.stroke(); }
      ctx.restore();
    }
    function cannon(seat) {
      var C = S[seat], col = COL[seat], a = C.ang || (seat === 'a' ? -0.7 : -Math.PI + 0.7); if (drag[seat]) a = drag[seat].ang; var rc = C.recoil * 6 * u, act = !S.over;
      ctx.save(); ctx.translate(C.x, C.y); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 1, 24 * u, 5 * u, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#242842'; [-12, 12].forEach(function (wx) { ctx.beginPath(); ctx.arc(wx * u, -7 * u, 8 * u, 0, TAU); ctx.fill(); ctx.strokeStyle = '#5b6196'; ctx.lineWidth = 1.5; ctx.stroke(); for (var sp = 0; sp < 4; sp++) { var sa = sp * Math.PI / 4; ctx.beginPath(); ctx.moveTo(wx * u + Math.cos(sa) * 7 * u, -7 * u + Math.sin(sa) * 7 * u); ctx.lineTo(wx * u - Math.cos(sa) * 7 * u, -7 * u - Math.sin(sa) * 7 * u); ctx.stroke(); } });
      var body = ctx.createLinearGradient(0, -24 * u, 0, -4 * u); body.addColorStop(0, 'rgb(' + col.map(function (v) { return Math.min(255, v + 40); }) + ')'); body.addColorStop(1, 'rgb(' + col.map(function (v) { return Math.round(v * 0.6); }) + ')'); ctx.fillStyle = body; ctx.beginPath(); ctx.arc(0, -12 * u, 13 * u, Math.PI, 0); ctx.fill(); ctx.fillRect(-13 * u, -12 * u, 26 * u, 7 * u);
      ctx.translate(0, -15 * u); ctx.rotate(a); var br = ctx.createLinearGradient(0, -5 * u, 0, 5 * u); br.addColorStop(0, '#5a5f86'); br.addColorStop(0.5, '#2b2f4c'); br.addColorStop(1, '#161829'); ctx.fillStyle = br; ctx.beginPath(); ctx.moveTo(-rc, -5.5 * u); ctx.lineTo(30 * u - rc, -4.2 * u); ctx.lineTo(30 * u - rc, 4.2 * u); ctx.lineTo(-rc, 5.5 * u); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgb(' + col + ')'; ctx.fillRect(24 * u - rc, -5 * u, 3 * u, 10 * u); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(2 * u - rc, -4 * u, 24 * u, 1.6 * u); ctx.restore();
      var w = 56 * u; ctx.fillStyle = 'rgba(14,17,32,.85)'; ctx.fillRect(C.x - w / 2, C.y - 56 * u, w, 7 * u); ctx.fillStyle = C.hp > 35 ? 'rgb(' + col + ')' : '#E9788A'; ctx.fillRect(C.x - w / 2 + 1, C.y - 55 * u, (w - 2) * C.hp / 100, 5 * u);
      ctx.fillStyle = 'rgba(14,17,32,.8)'; ctx.fillRect(C.x - w / 2, C.y - 47 * u, w, 4 * u); ctx.fillStyle = C.reload > 0 ? '#F2C879' : '#9BE8B5'; ctx.fillRect(C.x - w / 2 + 1, C.y - 46.5 * u, (w - 2) * (C.reload > 0 ? 1 - C.reload / C.rmax : 1), 3 * u);
      if (act) { ctx.fillStyle = 'rgb(' + col + ')'; var by = C.y - 72 * u + Math.sin(S.t * 5) * 3; ctx.beginPath(); ctx.moveTo(C.x, by + 8 * u); ctx.lineTo(C.x - 6 * u, by); ctx.lineTo(C.x + 6 * u, by); ctx.closePath(); ctx.fill();
        // move arrows and the fuel
        [[-1, C.x - 34 * u], [1, C.x + 34 * u]].forEach(function (z) { ctx.fillStyle = C.fuel > 0 ? 'rgba(14,17,32,.85)' : 'rgba(14,17,32,.4)'; ctx.beginPath(); ctx.arc(z[1], C.y + 20 * u, 13 * u, 0, TAU); ctx.fill(); ctx.strokeStyle = C.fuel > 0 ? 'rgba(' + col + ',.9)' : 'rgba(255,255,255,.2)'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = C.fuel > 0 ? 'rgb(' + col + ')' : 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.moveTo(z[1] + z[0] * 5 * u, C.y + 20 * u); ctx.lineTo(z[1] - z[0] * 4 * u, C.y + 14 * u); ctx.lineTo(z[1] - z[0] * 4 * u, C.y + 26 * u); ctx.closePath(); ctx.fill(); });
        ctx.fillStyle = 'rgba(14,17,32,.8)'; ctx.fillRect(C.x - 24 * u, C.y + 38 * u, 48 * u, 4 * u); ctx.fillStyle = '#F2C879'; ctx.fillRect(C.x - 24 * u, C.y + 38 * u, 48 * u * C.fuel, 4 * u); }
    }
    function trajectory() {
      if (S.phase !== 'play') return;
      ['a', 'b'].forEach(function (sd) {
        var dg = drag[sd]; if (!dg) return; var C = S[sd], am = AMMO[C.sel], v0 = (230 + dg.power * 640) * u * (am.id === 'heavy' ? 0.86 : 1), x = C.x + Math.cos(dg.ang) * 26 * u, y = C.y - 14 * u + Math.sin(dg.ang) * 26 * u, vx = Math.cos(dg.ang) * v0, vy = Math.sin(dg.ang) * v0, g = 520 * u;
        ctx.fillStyle = 'rgba(' + COL[sd] + ',.85)'; for (var i = 0; i < 60; i++) { for (var k = 0; k < 4; k++) { vx += S.wind * 7 * u / 60; vy += g / 60; x += vx / 60; y += vy / 60; } if (i < 26 && i % 2 === 0) { ctx.globalAlpha = 1 - i / 28; ctx.beginPath(); ctx.arc(x, y, 2.4 * u, 0, TAU); ctx.fill(); } } ctx.globalAlpha = 1;
        var raw = ((-dg.ang * 180 / Math.PI) + 360) % 360, deg = raw > 180 ? 180 - raw : raw; ctx.fillStyle = '#EDE8DC'; ctx.font = '600 ' + 12 * u + 'px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(Math.round(Math.abs(deg)) + '°  ·  power ' + Math.round(dg.power * 100) + '%', C.x, C.y - 78 * u);
      });
    }
    function draw(t) {
      ctx.save(); if (S.shake > 0) ctx.translate((Math.random() - 0.5) * S.shake * 9, (Math.random() - 0.5) * S.shake * 9); ctx.drawImage(sky, 0, 0, W, H);
      S.clouds.forEach(function (cl) { ctx.fillStyle = 'rgba(255,225,230,.18)'; [[0, 0, 26], [22, 4, 20], [-22, 5, 18], [40, 8, 14]].forEach(function (p) { ctx.beginPath(); ctx.arc(cl.x + p[0] * cl.s * u, cl.y + p[1] * cl.s * u, p[2] * cl.s * u, 0, TAU); ctx.fill(); }); });
      ctx.drawImage(terr, 0, 0, W, H);
      S.trees.forEach(function (tr) { if (!tr.alive) return; var gy = groundY(tr.x); if (gy > H) { tr.alive = 0; for (var i = 0; i < 8; i++) S.ps.push({ x: tr.x, y: H * 0.7, vx: (Math.random() - 0.5) * 80, vy: -Math.random() * 80, l: 0.8, m: 0.8, r: 3 * u, c: [60, 140, 80], grav: 1 }); return; } if (Math.abs(gy - (tr.gy || gy)) > 5 && tr.gy) { tr.alive = 0; return; } tr.gy = gy; var s = tr.s * u, sway = Math.sin(t * 1.6 + tr.x) * 1.2 * u * (1 + Math.abs(S.wind) * 0.15);
        if (tr.k === 'pine') { ctx.fillStyle = '#3b2a1c'; ctx.fillRect(tr.x - 2 * s, gy - 9 * s, 4 * s, 10 * s); ctx.fillStyle = '#1f6a44'; for (var j = 0; j < 3; j++) { var yy = gy - 9 * s - j * 11 * s; ctx.beginPath(); ctx.moveTo(tr.x + sway * (j + 1) * 0.5, yy - 16 * s); ctx.lineTo(tr.x + 11 * s - j * 2 * s, yy); ctx.lineTo(tr.x - 11 * s + j * 2 * s, yy); ctx.closePath(); ctx.fill(); } }
        else { ctx.fillStyle = '#2f8a52'; ctx.beginPath(); ctx.arc(tr.x, gy - 5 * s, 8 * s, Math.PI, 0); ctx.arc(tr.x + 8 * s, gy - 3 * s, 6 * s, Math.PI, 0); ctx.fill(); } });
      S.crates.forEach(function (cr) { ctx.save(); ctx.translate(cr.x, cr.y); if (!cr.landed) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-14 * u, -26 * u); ctx.lineTo(-7 * u, -2 * u); ctx.moveTo(14 * u, -26 * u); ctx.lineTo(7 * u, -2 * u); ctx.moveTo(0, -30 * u); ctx.lineTo(0, -2 * u); ctx.stroke(); ctx.fillStyle = '#F2C879'; ctx.beginPath(); ctx.arc(0, -26 * u, 16 * u, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#E9788A'; ctx.beginPath(); ctx.arc(0, -26 * u, 8 * u, Math.PI, 0); ctx.fill(); } ctx.fillStyle = '#7a5a34'; ctx.fillRect(-9 * u, -2 * u, 18 * u, 14 * u); ctx.strokeStyle = '#F2C879'; ctx.lineWidth = 2; ctx.strokeRect(-9 * u, -2 * u, 18 * u, 14 * u); ctx.beginPath(); ctx.moveTo(0, -2 * u); ctx.lineTo(0, 12 * u); ctx.stroke(); ctx.restore(); });
      ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1.4; S.streaks.forEach(function (st) { ctx.beginPath(); ctx.moveTo(st.x, st.y); ctx.lineTo(st.x + S.wind * 2.2 * u, st.y); ctx.stroke(); });
      cannon('a'); cannon('b');
      // where each of your last shots landed, and what it took to get there
      if (!S.over) ['a', 'b'].forEach(function (sd) { var C0 = S[sd]; if (C0.last) { var lx = C0.last.x, ly = C0.last.y; ctx.strokeStyle = 'rgba(' + COL[sd] + ',.9)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(lx - 7 * u, ly - 7 * u); ctx.lineTo(lx + 7 * u, ly + 7 * u); ctx.moveTo(lx + 7 * u, ly - 7 * u); ctx.lineTo(lx - 7 * u, ly + 7 * u); ctx.stroke(); ctx.beginPath(); ctx.arc(lx, ly, 11 * u + Math.sin(t * 4) * 1.5, 0, TAU); ctx.stroke(); }
        if (C0.lastPow != null && !drag[sd]) { var rw = ((-C0.lastAng * 180 / Math.PI) + 360) % 360, dd = rw > 180 ? 180 - rw : rw; ctx.fillStyle = 'rgba(237,232,220,.75)'; ctx.font = '11px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('last: ' + Math.round(Math.abs(dd)) + '° at ' + Math.round(C0.lastPow * 100) + '%', C0.x, C0.y - 78 * u); } });
      trajectory();
      S.shots.forEach(function (s) { ctx.strokeStyle = 'rgba(255,230,170,.55)'; ctx.lineWidth = 2.4 * u; ctx.lineCap = 'round'; ctx.beginPath(); s.trail.forEach(function (q, i) { if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.stroke(); var gl = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, 11 * u); gl.addColorStop(0, 'rgba(255,240,200,.6)'); gl.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(s.x, s.y, 11 * u, 0, TAU); ctx.fill(); ctx.fillStyle = s.k === 'heavy' ? '#ddd' : s.k === 'digger' ? '#c9a26a' : s.k === 'roller' ? '#9be8b5' : s.k === 'cluster' || s.k === 'bit' ? '#F2C879' : '#fff'; ctx.beginPath(); ctx.arc(s.x, s.y, (s.k === 'heavy' ? 6 : s.k === 'bit' ? 3 : 4.4) * u, 0, TAU); ctx.fill(); });
      // explosions in layers: smoke, the fireball, the shockwave
      S.fx.forEach(function (f) { var p = Math.max(0, f.t / f.l);
        if (f.k === 'smoke') { if (f.t < 0) return; ctx.fillStyle = 'rgba(70,64,76,' + 0.5 * (1 - p) + ')'; ctx.beginPath(); ctx.arc(f.x, f.y - p * f.R * 1.4, f.R * (0.5 + p * 0.8), 0, TAU); ctx.fill(); }
        else if (f.k === 'fire') { var g = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, f.R * (0.5 + p)); g.addColorStop(0, 'rgba(255,250,210,' + (1 - p) + ')'); g.addColorStop(0.4, 'rgba(255,170,60,' + 0.9 * (1 - p) + ')'); g.addColorStop(1, 'rgba(200,60,20,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.R * (0.5 + p), 0, TAU); ctx.fill(); }
        else { ctx.strokeStyle = 'rgba(255,235,200,' + 0.7 * (1 - p) + ')'; ctx.lineWidth = 3 * (1 - p) + 1; ctx.beginPath(); ctx.arc(f.x, f.y, f.R * p, 0, TAU); ctx.stroke(); } });
      S.ps.forEach(function (p) { var a = Math.max(0, p.l / p.m); ctx.fillStyle = 'rgba(' + p.c + ',' + a + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); });
      S.pops.forEach(function (p) { ctx.globalAlpha = Math.min(1, p.l * 1.5); ctx.fillStyle = p.c; ctx.font = '700 ' + 17 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(p.t, p.x, p.y); ctx.globalAlpha = 1; });
      var wx = W / 2, wy = 24; ctx.fillStyle = 'rgba(14,17,32,.8)'; ctx.fillRect(wx - 78, wy - 16, 156, 32); ctx.strokeStyle = 'rgba(242,200,121,.4)'; ctx.strokeRect(wx - 78, wy - 16, 156, 32); ctx.fillStyle = '#EDE8DC'; ctx.font = '600 12px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('WIND ' + (Math.abs(S.wind) < 0.5 ? 'still' : Math.abs(S.wind).toFixed(0)), wx, wy);
      if (Math.abs(S.wind) >= 0.5) { ctx.strokeStyle = '#F2C879'; ctx.lineWidth = 3; var L = Math.min(60, Math.abs(S.wind) * 4) * Math.sign(S.wind); ctx.beginPath(); ctx.moveTo(wx - L / 2, wy + 11); ctx.lineTo(wx + L / 2, wy + 11); ctx.lineTo(wx + L / 2 - 6 * Math.sign(S.wind), wy + 7); ctx.moveTo(wx + L / 2, wy + 11); ctx.lineTo(wx + L / 2 - 6 * Math.sign(S.wind), wy + 15); ctx.stroke(); }
      if (!S.over) { ctx.textBaseline = 'alphabetic'; ['a', 'b'].forEach(function (sd) { var C = S[sd], T = tray(sd), x0 = T.x, bw = T.bw, by = T.y;
          AMMO.forEach(function (am, i) { var on = C.sel === i, empty = !am.inf && C.ammo[i] <= 0, x = x0 + i * bw; ctx.fillStyle = on ? 'rgba(' + COL[sd] + ',.3)' : 'rgba(14,17,32,.88)'; rr(x + 1.5, by, bw - 3, T.h, 9); ctx.fill(); ctx.strokeStyle = on ? 'rgb(' + COL[sd] + ')' : 'rgba(255,255,255,.18)'; ctx.lineWidth = on ? 2.4 : 1; ctx.stroke(); ctx.globalAlpha = empty ? 0.35 : 1; icon(i, x + bw / 2, by + 18 * u, 10 * u, on); ctx.fillStyle = '#F2C879'; ctx.font = '600 ' + 12 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(am.inf ? '∞' : C.ammo[i], x + bw / 2, by + 40 * u); ctx.globalAlpha = 1; });
          ctx.fillStyle = 'rgba(237,232,220,.8)'; ctx.font = '600 ' + 11 * u + 'px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(AMMO[C.sel].n, x0 + bw * 2.5, by - 5 * u); }); }
      if (S.clock < 8 && !S.over) { ctx.font = 'italic ' + 14 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ['a', 'b'].forEach(function (sd) { ctx.fillStyle = 'rgba(' + COL[sd] + ',' + Math.min(1, (8 - S.clock)) * 0.95 + ')'; var cx = sd === 'a' ? W * 0.25 : W * 0.75; ctx.fillText(nm[sd].name + ': pull back anywhere', cx, H * 0.3); ctx.fillText('on your side to fire', cx, H * 0.3 + 18 * u); }); }
      if (S.flash > 0) { ctx.fillStyle = 'rgba(255,230,190,' + S.flash * 0.4 + ')'; ctx.fillRect(0, 0, W, H); }
      var vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.4, W / 2, H / 2, Math.max(W, H) * 0.8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function frame(dt, t) { acc += dt; var n = 0; while (acc >= 1 / 60 && n < 4) { step(1 / 60); acc -= 1 / 60; n++; } if (acc > 0.1) acc = 0; draw(t); }

    // ----- touch: choose a shell, shuffle with the arrows, or pull back anywhere to aim -----
    function seatOf(x) { return x < W / 2 ? 'a' : 'b'; }
    function onDown(e) {
      if (S.phase !== 'play' || S.over) return; e.preventDefault(); try { c.cv.setPointerCapture(e.pointerId); } catch (x) {} var q0 = at(e), x = q0.x, y = q0.y, sd = seatOf(x), C = S[sd];
      if (drag[sd] || holdId[sd] !== null) return;
      var T = tray(sd); if (y > T.y - 6 && x >= T.x && x < T.x + T.bw * 5) { var i = Math.floor((x - T.x) / T.bw); if (i >= 0 && i < 5 && (AMMO[i].inf || C.ammo[i] > 0)) { C.sel = i; K.tick(1); } return; }
      for (var d = -1; d <= 1; d += 2) { if (Math.hypot(x - (C.x + d * 34 * u), y - (C.y + 20 * u)) < 20 * u) { hold[sd] = d; holdId[sd] = e.pointerId; return; } }
      drag[sd] = { id: e.pointerId, seat: sd, x0: x, y0: y, ang: C.ang || (sd === 'a' ? -0.7 : -Math.PI + 0.7), power: 0 };
    }
    function onMove(e) { ['a', 'b'].forEach(function (sd) { var dg = drag[sd]; if (!dg || e.pointerId !== dg.id) return; var q1 = at(e), x = q1.x, y = q1.y, dx = dg.x0 - x, dy = dg.y0 - y, d = Math.hypot(dx, dy); if (d > 6) { dg.ang = Math.atan2(dy, dx); dg.power = Math.min(1, d / (130 * u)); } }); }
    function onUp(e) { ['a', 'b'].forEach(function (sd) { if (e.pointerId === holdId[sd]) { hold[sd] = 0; holdId[sd] = null; } var dg = drag[sd]; if (!dg || e.pointerId !== dg.id) return; drag[sd] = null; if (dg.power > 0.1) fire(sd, dg.power, dg.ang); }); }
    function clearInput() { drag = { a: null, b: null }; hold = { a: 0, b: 0 }; holdId = { a: null, b: null }; }
    function again() { clearInput(); S = fresh(); initWeather(); status(); }
    function initWeather() { S.streaks = []; for (var i = 0; i < 26; i++) S.streaks.push({ x: Math.random() * W, y: Math.random() * H * 0.7 }); S.wind = newWind(); S.windT = S.wind; }

    function begin() { host.innerHTML = ''; fieldPick(); }
    function pickField() { if (stop) { stop(); stop = null; } host.innerHTML = ''; fieldPick(); }
    function fieldPick() { var last = K.get('cn.field', 'hills');
      K.picker(host, { title: 'Cannon Duel', sub: 'Turn the phone sideways. Where will you fight?', opts: Object.keys(FIELDS).map(function (k) { return { id: k, title: FIELDS[k] + (last === k ? '  ·  last time' : ''), sub: k === 'hills' ? 'Open ground. Good for learning the wind.' : k === 'canyon' ? 'Shoot across a drop. Cliffs and a deep gap.' : k === 'islands' ? 'Three floating islands. Blow the ground away and they fall.' : 'A new place every game.' }; }) }, function (id) { fieldId = id; K.set('cn.field', id); weatherPick(); }); }
    function weatherPick() { host.innerHTML = ''; var last = K.get('cn.weather', 'breezy'); K.picker(host, { title: 'What’s the weather?', opts: Object.keys(WEATHER).map(function (k) { return { id: k, title: WEATHER[k].t + (last === k ? '  ·  last time' : ''), sub: WEATHER[k].s }; }) }, function (id) { weather = WEATHER[id]; K.set('cn.weather', id); go(); }); }
    function go() { if (stop) stop(); host.innerHTML = ''; c = K.canvas(host); ctx = c.ctx; lay(); drawSky(); clearInput(); S = fresh(); initWeather(); status(); c.cv.style.touchAction = 'none'; c.cv.addEventListener('pointerdown', onDown); c.cv.addEventListener('pointermove', onMove); c.cv.addEventListener('pointerup', onUp); c.cv.addEventListener('pointercancel', function (e) { clearInput(); }); stop = K.loop(frame); }
    begin();
    return { stop: function () { if (stop) stop(); }, resize: function () { },
      peek: function () { return { S: function () { return S; }, step: step, fire: fire, go: function (f, w) { fieldId = f; weather = WEATHER[w]; go(); }, solid: solidAt, W: function () { return W; }, H: function () { return H; }, carve: carve, groundY: groundY, field: function () { return field; } }; } };
  }

  root.CoupleCannon = { id: 'cannon', title: 'Cannon Duel', blurb: 'Both fire at once. Different shells, shifting wind.', music: 'play', landscape: true, make: make,
    how: ['<b>Turn the phone sideways</b> and sit side by side. <b>No turns.</b> Rose has the left half of the screen, Sky the right. Pull back anywhere in your half like a slingshot (further is more power) and let go to fire. A dotted arc shows the first part of the shot.', 'Each shell reloads in its own time: the bar on your cannon turns green when you are loaded. Heavy shells take longest. Pick a shell with the icons at the bottom of your half.', 'A <b>marker shows where your last shot landed</b>, with the angle and power you used. The <b>arrows</b> shuffle your cannon along the ground. The wind keeps drifting. Burst a shell near a <b>parachuting crate</b> for ammo and a repair. After ninety seconds, damage doubles.'] };
})(window);
