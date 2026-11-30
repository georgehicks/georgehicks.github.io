/* Couple Games — Hand Slap (Duel room), the real game. One of you is the slapper, the other holds out a hand, palm down, and tries not to get slapped. The only control is a tap on your own half of the screen.
   Slapper: tap to slap. The hand takes a moment to land and cannot be called back. Defender: tap to pull your hand away. They are safe for a third of a second, then come back, and you are tired for a little longer before you can pull again.
   So the whole game is nerve: pull too early and a patient slapper waits for your hand to come back; wait too long and you get smacked. Hit and the slapper scores and slaps again. Miss, and you swap places. First to five. A slapper who dithers for four seconds swaps too. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2, TARGET = 5, SLAP_T = 0.17, SAFE0 = 0.04, SAFE1 = 0.34, LOCK = 0.65, CLOCK = 4;
  var COL = { a: [233, 120, 138], b: [143, 211, 255] }, SKIN = { a: [246, 210, 184], b: [224, 174, 128] };
  function ret(e) { return e < 0 ? 0 : e < SAFE0 ? e / SAFE0 : e <= SAFE1 ? 1 : e < SAFE1 + 0.12 ? 1 - (e - SAFE1) / 0.12 : 0; }
  function safe(tc, pull) { var e = tc - pull; return pull >= 0 && e >= SAFE0 && e <= SAFE1; }

  function make(host, api) {
    var nm = api.names, c = K.canvas(host), ctx = c.ctx, W = 0, H = 0, u = 1, S = null, stop = null, ps = [], tt = 0;
    function lay() { c.size(); W = c.W; H = c.H; u = W / 393; }
    function fresh(first) { return { att: first, score: { a: 0, b: 0 }, phase: 'banner', t: 0, clk: CLOCK, swing: null, pull: -9, pullFree: 0, rec: 0.9, msg: nm[first].name + ' slaps first', msgT: 1.3, hit: 0, flash: 0, over: false, whiff: 0, shown: 0 }; }
    function def() { return S.att === 'a' ? 'b' : 'a'; }
    function status() { api.status(nm.a.name + ' ' + S.score.a + '  ·  ' + S.score.b + ' ' + nm.b.name); }
    function say(t, ms) { S.msg = t; S.msgT = ms || 1.1; }
    function burst(x, y, n, col, v0) { for (var i = 0; i < n; i++) { var a = Math.random() * TAU, v = (v0 || 160) * (0.4 + Math.random()); ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0.5 + Math.random() * 0.4, m: 0.9, r: (2 + Math.random() * 3.5) * u, c: col }); } }

    // ----- the rules -----
    function ready() { S.phase = 'ready'; S.clk = CLOCK; S.pull = -9; S.pullFree = 0; S.swing = null; }
    function slap() {
      if (!S || S.over || S.phase !== 'ready') { return false; } S.phase = 'swing'; S.swing = { t0: S.t, tc: S.t + SLAP_T }; K.noise(0.12, 600, 2600, 0.5); return true;
    }
    function pullAway() {
      if (!S || S.over || S.phase === 'banner' || S.phase === 'recover') return false; if (S.t < S.pullFree) { K.blip(170, 0.06, 'square', 0.4); S.shown = 0.4; return false; }
      S.pull = S.t; S.pullFree = S.t + LOCK; K.tick(1.5); return true;
    }
    function contact() {
      var d = def(), a = S.att, pt = hands(d);
      if (safe(S.swing.tc, S.pull)) { // missed: swap
        S.whiff = 1; K.blip(330, 0.14, 'triangle', 0.7); K.noise(0.18, 400, 1800, 0.4); burst(W / 2, pt.y - (a === 'a' ? -1 : 1) * 6 * u, 10, [255, 255, 255], 110);
        S.att = d; S.phase = 'recover'; S.rec = 0.85; say('Missed!  ' + nm[d].name + ' slaps now', 1.2);
      } else {
        S.score[a]++; S.hit = 1; S.flash = 0.35; K.thump(1, 110); K.noise(0.1, 2000, 6000, 0.9); burst(W / 2, pt.y - (a === 'a' ? -1 : 1) * 14 * u, 22, [255, 220, 120], 260); burst(W / 2, pt.y, 10, [233, 80, 80], 160);
        say('SMACK!', 0.8); status();
        if (S.score[a] >= TARGET) { win(a); return; } S.phase = 'recover'; S.rec = 0.8;
      }
      S.swing = null;
    }
    function win(w) {
      S.over = true; S.phase = 'over'; K.bump('played'); api.status(nm[w].name + ' wins'); K.chime([523.25, 659.25, 783.99, 1046.5], 0.12, 'sine'); burst(W / 2, H / 2, 60, [255, 220, 120], 320); var l = w === 'a' ? 'b' : 'a';
      setTimeout(function () { K.card(host, { title: nm[w].name + ' wins!', sub: nm[w].name + ' ' + S.score[w] + ', ' + nm[l].name + ' ' + S.score[l] + '. Red hands all round.', color: 'rgb(' + COL[w] + ')', buttons: [{ label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, function () { again(l); }); } }, { label: 'Rematch', fn: function () { again(l); } }, { label: 'Home', quiet: 1, fn: api.close }] }); }, 1300);
    }
    function again(first) { S = fresh(first); initHands(); ps = []; status(); }
    function step(dt) {
      tt += dt; S.t += dt; S.hit = Math.max(0, S.hit - dt * 2.2); S.flash = Math.max(0, S.flash - dt * 2.5); S.whiff = Math.max(0, S.whiff - dt * 2); S.shown = Math.max(0, S.shown - dt); if (S.msgT > 0) S.msgT -= dt;
      ps = ps.filter(function (p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94; p.vy *= 0.94; return p.l > 0; });
      moveHands(dt);
      if (S.over) return;
      if (S.phase === 'banner') { S.rec -= dt; if (S.rec <= 0) ready(); }
      else if (S.phase === 'ready') { S.clk -= dt; if (S.clk <= 0) { var d = def(); S.att = d; S.phase = 'recover'; S.rec = 0.9; say('Too slow!  ' + nm[d].name + ' slaps now', 1.2); K.blip(200, 0.2, 'sawtooth', 0.6); } }
      else if (S.phase === 'swing') { if (S.t >= S.swing.tc) contact(); }
      else if (S.phase === 'recover') { S.rec -= dt; if (S.rec <= 0) ready(); }
    }

    // ----- drawing -----
    function geoDir(seat) { return seat === 'b' ? 1 : -1; } // b sits at the bottom
    function hands(d) { var dir = geoDir(d), mid = H * 0.5; return { y: mid + dir * H * 0.12, x: W / 2, dir: dir }; }
    // Each seat's hand has its own position that glides to where its role needs it, so a hit, a dodge or a swap never teleports a hand.
    function geoRest(att) { var d = att === 'a' ? 'b' : 'a', dir = geoDir(d), hy = hands(d).y; return { d: d, dir: dir, rest: H * 0.5 - dir * H * 0.2, hand: hy, contact: hy - dir * 26 * u }; }
    function initHands() { S.hy = {}; var g = geoRest(S.att); ['a', 'b'].forEach(function (q) { S.hy[q] = { y: S.att === q ? g.rest : g.hand, x: 0, rt: 0, v: 0 }; }); }
    function moveHands(dt) {
      if (!S.hy) return; var g = geoRest(S.att), bob = Math.sin(tt * 3) * 4 * u;
      ['a', 'b'].forEach(function (q) {
        var h = S.hy[q], isAtt = S.att === q, ty;
        if (isAtt && S.phase === 'swing' && S.swing) { var p = Math.min(1, (S.t - S.swing.t0) / SLAP_T); h.y = g.rest + (g.contact - g.rest) * p * p; h.v = 0; h.x = 0; h.rt = 0; return; }
        ty = isAtt ? g.rest + (S.phase === 'ready' || S.phase === 'banner' ? bob : 0) : g.hand; var dist = ty - h.y, K2 = isAtt && S.phase === 'recover' ? 150 : 240, C2 = 2 * Math.sqrt(K2); h.v += (dist * K2 - h.v * C2) * dt; h.v = Math.max(-1400 * u, Math.min(1400 * u, h.v)); h.y += h.v * dt;
        var bulge = (q === 'a' ? -1 : 1) * Math.min(34 * u, Math.abs(dist) * 0.22); h.x += (bulge - h.x) * (1 - Math.exp(-16 * dt));
        var rtT = !isAtt && S.pull >= 0 ? ret(S.t - S.pull) : 0; h.rt += (rtT - h.rt) * (1 - Math.exp(-40 * dt));
      });
    }
    function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function hand(x, y, seat, sc, tint, tilt) {
      var sk = SKIN[seat], r = Math.round(sk[0] + (225 - sk[0]) * tint), g = Math.round(sk[1] + (70 - sk[1]) * tint), b = Math.round(sk[2] + (70 - sk[2]) * tint), fill = 'rgb(' + r + ',' + g + ',' + b + ')', edge = 'rgba(110,60,30,.55)';
      ctx.save(); ctx.translate(x, y); ctx.rotate((seat === 'a' ? Math.PI : 0) + (tilt || 0)); ctx.scale(sc, sc); ctx.lineWidth = 1.6; ctx.strokeStyle = edge; ctx.fillStyle = fill;
      [[-18, 22], [-6, 29], [6, 27], [18, 20]].forEach(function (f) { rrect(f[0] - 5.2, -4 - f[1], 10.4, f[1] + 10, 5.2); ctx.fill(); ctx.stroke(); });
      ctx.save(); ctx.translate(-24, 20); ctx.rotate(-0.95); rrect(-5.5, -22, 11, 28, 5.5); ctx.fill(); ctx.stroke(); ctx.restore();
      rrect(-23, -6, 46, 48, 14); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(130,70,40,.3)'; ctx.lineWidth = 1.2; [-18, -6, 6, 18].forEach(function (fx) { ctx.beginPath(); ctx.arc(fx, -2, 4.2, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.beginPath(); ctx.moveTo(fx * 0.8, 4); ctx.lineTo(fx * 0.6, 28); ctx.stroke(); });
      ctx.fillStyle = 'rgba(255,240,230,.55)'; [[-18, 22], [-6, 29], [6, 27], [18, 20]].forEach(function (f) { ctx.beginPath(); ctx.ellipse(f[0], -4 - f[1] + 5.5, 3.6, 4.6, 0, 0, TAU); ctx.fill(); }); ctx.restore();
    }
    function arm(x, y, seat, sc) { var dir = seat === 'a' ? -1 : 1, base = y + dir * 38 * sc, w = 36 * u, g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0), col = COL[seat]; g.addColorStop(0, 'rgb(' + col.map(function (v) { return Math.round(v * 0.55); }) + ')'); g.addColorStop(0.5, 'rgb(' + col + ')'); g.addColorStop(1, 'rgb(' + col.map(function (v) { return Math.round(v * 0.55); }) + ')'); ctx.fillStyle = g; var y2 = dir > 0 ? H + 20 : -20; ctx.fillRect(x - w / 2, Math.min(base, y2), w, Math.abs(y2 - base)); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x - w / 2, base - (dir > 0 ? 0 : 5 * u), w, 5 * u); }
    function draw() {
      var bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2a1d2e'); bg.addColorStop(0.5, '#3b2a38'); bg.addColorStop(1, '#2a1d2e'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      for (var x = 0; x < W; x += 30 * u) { ctx.fillStyle = ((x / (30 * u)) | 0) % 2 ? 'rgba(255,200,150,.035)' : 'rgba(0,0,0,.08)'; ctx.fillRect(x, 0, 30 * u, H); }
      var lg = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, H * 0.7); lg.addColorStop(0, 'rgba(255,214,150,.22)'); lg.addColorStop(1, 'rgba(0,0,0,.45)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
      var d = def(), a = S.att, sc = 1.3 * u, shake = S.hit * Math.sin(tt * 60) * 4 * u, tint = S.hit * 0.85;
      [d, a].forEach(function (q) { var h = S.hy[q], isAtt = q === a, off = geoDir(q) * h.rt * 78 * u, hs = sc * (1 - 0.14 * h.rt) * (isAtt && S.phase === 'swing' ? 1.12 : 1), x = W / 2 + h.x + (isAtt ? 0 : shake);
        arm(x, h.y + off, q, hs); hand(x, h.y + off, q, hs, isAtt ? 0 : tint, isAtt && S.phase !== 'swing' ? Math.sin(tt * 3) * 0.05 : 0); });
      if (S.phase === 'swing') { var dirA = geoDir(d), p = Math.min(1, (S.t - S.swing.t0) / SLAP_T), ay = S.hy[a].y; ctx.strokeStyle = 'rgba(255,255,255,' + 0.4 * p + ')'; ctx.lineWidth = 3 * u; for (var k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(W / 2 + k * 18 * u, ay - dirA * 40 * u); ctx.lineTo(W / 2 + k * 18 * u, ay - dirA * (70 + 40 * p) * u); ctx.stroke(); } }
      ps.forEach(function (q) { ctx.fillStyle = 'rgba(' + q.c + ',' + Math.max(0, q.l / q.m) + ')'; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, TAU); ctx.fill(); });
      if (S.flash > 0) { ctx.fillStyle = 'rgba(255,240,200,' + S.flash * 0.5 + ')'; ctx.fillRect(0, 0, W, H); }
      // the two sides: name, points, and what a tap does for you now
      ['a', 'b'].forEach(function (s) { var top = s === 'a', y0 = top ? 58 : H - 44, col = COL[s], slapper = S.att === s && !S.over, label = S.over ? '' : slapper ? (S.phase === 'ready' ? 'TAP TO SLAP' : 'SLAP!') : (S.t < S.pullFree && S.phase !== 'banner' ? 'tired…' : 'TAP TO PULL AWAY');
        ctx.fillStyle = 'rgba(14,17,32,.82)'; rrect(12, y0 - 14, W - 24, 34, 17); ctx.fill(); ctx.strokeStyle = 'rgba(' + col + ',' + (slapper ? 0.95 : 0.4) + ')'; ctx.lineWidth = slapper ? 2.4 : 1.4; ctx.stroke();
        ctx.fillStyle = 'rgb(' + col + ')'; ctx.beginPath(); ctx.arc(30, y0 + 3, 7, 0, TAU); ctx.fill(); ctx.fillStyle = '#EDE8DC'; ctx.font = '600 14px -apple-system,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(nm[s].name, 44, y0 + 3);
        for (var i = 0; i < TARGET; i++) { ctx.fillStyle = i < S.score[s] ? '#F2C879' : 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(W - 30 - i * 16, y0 + 3, 5.5, 0, TAU); ctx.fill(); }
        ctx.textAlign = 'center'; ctx.font = '700 ' + 13 * u + 'px -apple-system,sans-serif'; ctx.fillStyle = slapper ? 'rgb(' + col + ')' : 'rgba(237,232,220,.7)'; ctx.fillText(label, W / 2 + 10, y0 + 3);
        if (slapper && S.phase === 'ready') { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(24, y0 + (top ? 22 : -20), W - 48, 3); ctx.fillStyle = S.clk < 1.2 ? '#E9788A' : 'rgb(' + col + ')'; ctx.fillRect(24, y0 + (top ? 22 : -20), (W - 48) * Math.max(0, S.clk / CLOCK), 3); } });
      ctx.textBaseline = 'alphabetic'; if (S.msgT > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, S.msgT * 2); ctx.translate(W / 2, H * 0.3); var pop = 1 + Math.max(0, S.msgT - 0.8) * 0.5; ctx.scale(pop, pop); ctx.fillStyle = 'rgba(14,17,32,.78)'; ctx.font = '700 ' + 26 * u + 'px Georgia,serif'; var tw = ctx.measureText(S.msg).width; rrect(-tw / 2 - 16, -26 * u, tw + 32, 46 * u, 14); ctx.fill(); ctx.fillStyle = S.msg === 'SMACK!' ? '#F2C879' : '#EDE8DC'; ctx.textAlign = 'center'; ctx.fillText(S.msg, 0, 8 * u); ctx.restore(); }
    }
    function down(e) { e.preventDefault(); if (!S) return; var r = c.cv.getBoundingClientRect(), y = e.clientY - r.top, seat = y < r.height / 2 ? 'a' : 'b'; if (seat === S.att) slap(); else pullAway(); }
    c.cv.style.touchAction = 'none'; c.cv.addEventListener('pointerdown', down);
    lay(); S = fresh(Math.random() < 0.5 ? 'a' : 'b'); initHands(); status(); stop = K.loop(function (dt) { step(dt); draw(); });
    return { stop: function () { if (stop) stop(); }, resize: function () { lay(); }, peek: function () { return { S: function () { return S; }, step: step, slap: slap, pull: pullAway, again: again, def: def, safe: safe, ready: ready }; } };
  }

  root.CoupleSlap = { id: 'slap', title: 'Hand Slap', blurb: 'Slap the hand. Miss, and you swap.', music: null, make: make,
    how: ['One of you slaps, the other holds out a hand and tries to pull it away. <b>The only control is a tap on your half of the screen.</b>', '<b>Slapper:</b> tap to slap. It lands a moment later and cannot be called back. <b>Defender:</b> tap to pull your hand away. You are safe for a moment, then you are tired for a little while, so do not pull too early.', 'A hit scores and the slapper slaps again. <b>A miss swaps you.</b> First to five. Dither for four seconds and you swap too.'] };
})(window);
