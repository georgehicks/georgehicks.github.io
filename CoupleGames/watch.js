/* Couple Games — Oasis Watch. The horde walks in from the dark toward your oasis; you each have a gun in a bottom corner. Drag in your own half to aim, and hold to fire.
   What makes it a game for two:
   - Ammo is limited and only your partner can refill it: crates marked with your colour drift into the field, and you can only collect them by being shot at by the OTHER gun (shoot the crate
     marked for your partner; your own bullets pass through yours).
   - Brutes carry two shields, one in each of your colours. Rose bullets only break the rose shield, Sky bullets only the sky shield, and the brute is untouchable until both are down. So one of you
     can never do it alone: call it out, break yours, tell them to break theirs.
   Nights are waves; surviving the last one is dawn. No game over sting: if the spring runs dry the night begins again. After dawn, Endless asks how long you will stay (5, 10 or 15 minutes),
   and when it ends offers +5 more minutes, then +3, +2 and +1 forever after, or "Dawn comes". Bot-tested only; touch feel is untested on an iPhone. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2;
  var LV = {
    calm: { t: 'A calm night', s: 'Three nights. Room to breathe while you learn it.', n: 3, sc: 0.8, runner: 4, brute: 5 },
    long: { t: 'A long night', s: 'Five nights. The brutes come to the party.', n: 5, sc: 1, runner: 3, brute: 4 },
    black: { t: 'A black night', s: 'Seven nights. Fast and relentless. Talk constantly.', n: 7, sc: 1.15, runner: 2, brute: 3 }
  };
  var EXT = [5, 3, 2, 1];
  function rr(a, b) { return a + Math.random() * (b - a); }

  function make(host, api) {
    var nm = api.names, c = null, ctx = null, W = 0, H = 0, u = 1, cx = 0, cy = 0, bg = null, lvId = 'long', L = LV.long, S = null, stopLoop = null, seats = null, hintT = 0, keep = null;
    var GUN = {}, oR = 30;

    function lay() {
      c.size(); W = c.W; H = c.H; u = W / 393; cx = W / 2; cy = H * 0.66; oR = 30 * u;
      GUN.a = { x: W * 0.13, y: H - 74 * u, col: [233, 120, 138] }; GUN.b = { x: W * 0.87, y: H - 74 * u, col: [143, 211, 255] }; paintBg();
    }
    function paintBg() {
      bg = document.createElement('canvas'); var d = c.d; bg.width = Math.round(W * d); bg.height = Math.round(H * d); var g = bg.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      var sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#0B0D22'); sk.addColorStop(0.5, '#241A3C'); sk.addColorStop(1, '#3A2748'); g.fillStyle = sk; g.fillRect(0, 0, W, H);
      var rs = 11, r = function () { rs = (rs * 16807) % 2147483647; return rs / 2147483647; };
      for (var i = 0; i < 70; i++) { g.fillStyle = 'rgba(237,232,220,' + (0.05 + r() * 0.2) + ')'; g.beginPath(); g.arc(r() * W, r() * H * 0.35, 0.5 + r(), 0, TAU); g.fill(); }
      for (var k = 0; k < 6; k++) { g.fillStyle = k % 2 ? 'rgba(20,14,36,.55)' : 'rgba(60,40,70,.35)'; g.beginPath(); g.moveTo(0, H * (0.18 + k * 0.13)); for (var x = 0; x <= W; x += 8) g.lineTo(x, H * (0.18 + k * 0.13) + Math.sin(x / W * 4 + k * 1.7) * 14 + Math.sin(x / W * 11 + k) * 4); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill(); }
      var mgd = g.createRadialGradient(W * 0.8, H * 0.1, 3, W * 0.8, H * 0.1, 60 * u); mgd.addColorStop(0, 'rgba(255,236,190,.5)'); mgd.addColorStop(1, 'rgba(255,236,190,0)'); g.fillStyle = mgd; g.beginPath(); g.arc(W * 0.8, H * 0.1, 60 * u, 0, TAU); g.fill(); g.fillStyle = '#F6E2B0'; g.beginPath(); g.arc(W * 0.8, H * 0.1, 11 * u, 0, TAU); g.fill(); g.fillStyle = '#241A3C'; g.beginPath(); g.arc(W * 0.8 + 5 * u, H * 0.1 - 3 * u, 9.5 * u, 0, TAU); g.fill();
      for (var k2 = 0; k2 < 6; k2++) { g.strokeStyle = 'rgba(190,160,200,' + (0.10 + k2 * 0.02) + ')'; g.lineWidth = 1.4; g.beginPath(); for (var x2 = 0; x2 <= W; x2 += 8) { var yy3 = H * (0.18 + k2 * 0.13) + Math.sin(x2 / W * 4 + k2 * 1.7) * 14 + Math.sin(x2 / W * 11 + k2) * 4; if (x2) g.lineTo(x2, yy3); else g.moveTo(x2, yy3); } g.stroke(); }
      for (var j = 0; j < 40; j++) { g.fillStyle = 'rgba(10,8,22,.45)'; g.beginPath(); g.ellipse(r() * W, H * 0.25 + r() * H * 0.7, 2 + r() * 5, 1 + r() * 2.5, 0, 0, TAU); g.fill(); }
      var gr = g.createRadialGradient(cx, cy, 10, cx, cy, 150 * u); gr.addColorStop(0, 'rgba(60,110,90,.55)'); gr.addColorStop(1, 'rgba(60,110,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }

    // ---------- the game state ----------
    function fresh(wave0, hp) {
      var gun = { a: { ammo: 60, max: 60, aim: null, fire: false, cd: 0, idle: 0, ang: -Math.PI / 2 }, b: { ammo: 60, max: 60, aim: null, fire: false, cd: 0, idle: 0, ang: -Math.PI / 2 } };
      return { zs: [], bs: [], cr: [], ps: [], tx: [], gun: gun, hp: hp == null ? 10 : hp, hpMax: 10, wave: wave0 || 1, phase: 'play', q: [], qt: 0, t: 0, brk: 2.2, crT: 5, flash: 0, shake: 0, dawnT: 0, endless: null, kills: 0, over: false, bannerT: 2.5, best: 10 };
    }
    function plan(n) {
      var cnt = Math.round((4 + 2.3 * n) * L.sc * (S.endless ? 1 + (n - L.n) * 0.04 : 1)), list = [], t = 0, gap = Math.max(0.4, 1.5 - 0.09 * n), i;
      for (i = 0; i < cnt; i++) { list.push({ type: n >= L.runner && Math.random() < 0.3 ? 'runner' : 'grunt' }); }
      if (n >= L.brute) { var nb = Math.floor((n - L.brute) / 2) + 1; for (i = 0; i < nb; i++) list.splice(K.ri(2, Math.max(2, list.length)), 0, { type: 'brute' }); }
      list.forEach(function (e) { e.t = t; t += gap * (e.type === 'brute' ? 2.2 : 0.6 + Math.random() * 0.8); }); return list;
    }
    function startWave() { S.q = plan(S.wave); S.qt = 0; S.phase = 'play'; S.bannerT = 2.5; S.brk = 0; api.status('Night ' + S.wave + (S.endless ? '' : ' of ' + L.n)); K.chime([329.63, 392], 0.2, 'triangle'); }
    function spawn(type) {
      var side = Math.random(), x, y;
      if (side < 0.7) { x = rr(0.06, 0.94) * W; y = -24 * u; } else if (side < 0.85) { x = -24 * u; y = rr(0, 0.45) * H; } else { x = W + 24 * u; y = rr(0, 0.45) * H; }
      var base = { grunt: { hp: 2, sp: 34, r: 15 }, runner: { hp: 1, sp: 72, r: 12 }, brute: { hp: 4, sp: 21, r: 27 } }[type], z = { x: x, y: y, type: type, hp: base.hp, sp: base.sp * u * (1 + (S.wave - 1) * 0.03), r: base.r * u, ph: Math.random() * TAU, hit: 0, col: K.ri(0, 3), sh: type === 'brute' ? { a: 5, b: 5 } : null, shMax: 5 };
      S.zs.push(z);
    }
    function boom(x, y, col, n) { for (var i = 0; i < n; i++) { var a = Math.random() * TAU, v = rr(30, 170) * u; S.ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: rr(0.3, 0.8), m: 0.8, c: col, r: rr(1.5, 3.5) * u }); } }
    function say(x, y, t, col) { S.tx.push({ x: x, y: y, t: t, l: 1.1, c: col }); }

    // ---------- the step ----------
    function step(dt) {
      if (S.over) return; S.t += dt; S.flash = Math.max(0, S.flash - dt * 2.5); S.shake = Math.max(0, S.shake - dt * 3);
      if (S.phase === 'dawn') { S.dawnT += dt; return; } if (S.phase === 'timeup') return;
      if (S.endless && S.phase !== 'timeup') { S.endless.left -= dt; if (S.endless.left <= 0) { timeUp(); return; } }
      if (S.bannerT > 0) S.bannerT -= dt;
      // guns
      ['a', 'b'].forEach(function (s) {
        var g = S.gun[s], G = GUN[s]; g.cd -= dt;
        if (g.aim) g.ang = Math.atan2(g.aim.y - G.y, g.aim.x - G.x);
        if (g.fire && g.aim) { g.idle = 0; if (g.cd <= 0) { if (g.ammo >= 1) { g.ammo -= 1; g.cd = 1 / 7; var a = g.ang + rr(-0.025, 0.025); S.bs.push({ x: G.x + Math.cos(a) * 26 * u, y: G.y + Math.sin(a) * 26 * u, vx: Math.cos(a) * 640 * u, vy: Math.sin(a) * 640 * u, s: s, l: 1.6 }); boom(G.x + Math.cos(g.ang) * 30 * u, G.y + Math.sin(g.ang) * 30 * u, G.col, 1); if (Math.random() < 0.5) K.blip(rr(520, 760), 0.04, 'square', 0.5); } else if (g.cd <= -0.4) { g.cd = 0.5; say(G.x, G.y - 50 * u, 'empty', '#A2A9BE'); K.blip(180, 0.05, 'square', 0.6); } } }
        else { g.idle += dt; if (g.idle > 0.6) g.ammo = Math.min(g.max, g.ammo + 3 * dt); }
      });
      // spawning
      if (S.phase === 'play') { S.qt += dt; while (S.q.length && S.q[0].t <= S.qt) spawn(S.q.shift().type); if (!S.q.length && !S.zs.length) { if (!S.endless && S.wave >= L.n) { dawn(); return; } S.phase = 'between'; S.brk = 4.5; S.bannerT = 0; say(cx, H * 0.4, 'Quiet… catch your breath', '#9BE8B5'); S.wave++; S.best = Math.min(S.best, S.hp); } }
      else if (S.phase === 'between') { S.brk -= dt; if (S.brk <= 0) startWave(); }
      // crates: the one with less ammo gets one for them, to be shot by the other gun
      S.crT -= dt; if (S.crT <= 0) { S.crT = rr(5, 8); var lo = S.gun.a.ammo / S.gun.a.max <= S.gun.b.ammo / S.gun.b.max ? 'a' : 'b'; if (S.cr.length < 2 && S.gun[lo].ammo < S.gun[lo].max * 0.75) S.cr.push({ x: rr(0.16, 0.84) * W, y: rr(0.28, 0.54) * H, f: lo, l: 11, ph: Math.random() * TAU, vx: rr(-8, 8) * u }); }
      S.cr = S.cr.filter(function (r) { r.l -= dt; r.x += r.vx * dt; if (r.x < 24 * u || r.x > W - 24 * u) r.vx = -r.vx; return r.l > 0; });
      // bullets
      S.bs = S.bs.filter(function (b) {
        b.x += b.vx * dt; b.y += b.vy * dt; b.l -= dt; if (b.l <= 0 || b.x < -30 || b.x > W + 30 || b.y < -30 || b.y > H + 30) return false;
        for (var i = 0; i < S.cr.length; i++) { var r = S.cr[i]; if (r.f !== b.s && Math.hypot(b.x - r.x, b.y - r.y) < 20 * u) { var gg = S.gun[r.f]; gg.ammo = Math.min(gg.max, gg.ammo + 22); say(r.x, r.y - 12 * u, '+ ammo for ' + nm[r.f].name, 'rgb(' + GUN[r.f].col + ')'); boom(r.x, r.y, GUN[r.f].col, 14); K.chime([659.25, 880], 0.07, 'triangle'); S.cr.splice(i, 1); return false; } }
        for (var j = 0; j < S.zs.length; j++) { var z = S.zs[j]; if (Math.hypot(b.x - z.x, b.y - z.y) < z.r + 3 * u) { hit(z, b); return false; } } return true;
      });
      S.zs = S.zs.filter(function (z) {
        if (z.hp <= 0) return false; z.hit = Math.max(0, z.hit - dt * 6); z.ph += dt * (z.type === 'runner' ? 9 : 5);
        var dx = cx - z.x, dy = cy - z.y, d = Math.hypot(dx, dy) || 1, nx = dx / d, ny = dy / d, wob = Math.sin(z.ph * 0.5) * 0.35;
        z.x += (nx - ny * wob) * z.sp * dt; z.y += (ny + nx * wob) * z.sp * dt;
        if (d < oR + z.r * 0.6) { S.hp -= z.type === 'brute' ? 3 : 1; S.flash = 1; S.shake = 0.6; boom(z.x, z.y, [200, 70, 70], 12); K.thump(1, 70); say(cx, cy - 40 * u, z.type === 'brute' ? '−3 spring' : '−1 spring', '#E9788A'); if (S.hp <= 0) { lose(); } return false; }
        return true;
      });
      S.ps = S.ps.filter(function (p) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94; p.vy *= 0.94; return p.l > 0; });
      S.tx = S.tx.filter(function (t) { t.l -= dt; t.y -= 24 * u * dt; return t.l > 0; });
    }
    function hit(z, b) {
      if (z.type === 'brute') {
        if (z.sh[b.s] > 0) { z.sh[b.s]--; z.hit = 1; K.blip(rr(900, 1300), 0.06, 'triangle', 0.9); boom(b.x, b.y, GUN[b.s].col, 3); if (z.sh[b.s] === 0) { say(z.x, z.y - 40 * u, nm[b.s].name + '’s shield is down', 'rgb(' + GUN[b.s].col + ')'); K.chime([587.33, 880], 0.08, 'triangle'); boom(z.x, z.y, GUN[b.s].col, 20); } return; }
        if (z.sh.a > 0 || z.sh.b > 0) { boom(b.x, b.y, [200, 200, 200], 2); K.blip(220, 0.04, 'triangle', 0.5); if (!z.pinged || S.t - z.pinged > 2.5) { z.pinged = S.t; say(z.x, z.y - 38 * u, 'Needs ' + nm[z.sh.a > 0 ? 'a' : 'b'].name + '’s bullets', '#F2C879'); } return; }
      }
      z.hp--; z.hit = 1; boom(b.x, b.y, [150, 210, 120], 2);
      if (z.hp <= 0) { S.kills++; boom(z.x, z.y, [130, 190, 100], z.type === 'brute' ? 34 : 12); K.thump(0.4, 120); if (z.type === 'brute') { S.shake = 0.5; K.thump(0.9, 70); } S.ps.push({ x: z.x, y: z.y, vx: 0, vy: 0, l: 0.9, m: 0.9, c: [90, 130, 70], r: z.r * 1.1, splat: 1 }); }
    }
    function lose() { S.over = true; S.phase = 'lose'; api.status('The spring ran dry'); K.blip(200, 0.4, 'triangle', 1.2);
      K.card(host, { title: 'The spring ran dry', sub: 'You held ' + (S.wave - 1) + ' night' + (S.wave - 1 === 1 ? '' : 's') + '. The dark never wins for good. Talk about what you’d change, then try again at dusk.' + (S.endless ? '' : ''), color: '#8FD3FF', delay: 0.8,
        buttons: [{ label: S.endless ? 'Endless again' : 'Try again', pri: 1, fn: function () { if (S.endless) pickEndless(); else begin(); } }, { label: 'Change the night', fn: levels }, { label: 'Home', quiet: 1, fn: api.close }] }); }
    function dawn() { S.phase = 'dawn'; S.dawnT = 0; api.status('Dawn'); K.bump('played'); K.chime([392, 523.25, 659.25, 783.99, 1046.5, 1318.5], 0.2, 'sine'); var held = S.hp, stars = held >= 8 ? 3 : held >= 5 ? 2 : 1; S.stars = stars;
      setTimeout(function () { if (!S || S.phase !== 'dawn') return; S.over = true; K.card(host, { title: S.endless ? 'Dawn comes' : 'The oasis held', sub: 'Spring at ' + S.hp + ' of 10 after ' + (S.wave - (S.endless ? 0 : 0)) + ' night' + (S.wave === 1 ? '' : 's') + '. The sun is up and you’re still here, both of you.', stars: stars, delay: 0.2, color: '#F2C879',
        buttons: [{ label: S.endless ? 'Keep watch again' : 'Keep watch: Endless', pri: 1, fn: pickEndless }, { label: 'Play again', fn: begin }, { label: 'Home', quiet: 1, fn: api.close }] }); }, 4800); }
    function pickEndless() {
      K.picker(host, { title: 'Keep watch', sub: 'How long will you stay? It ends in dawn, and you can add more time if you’re still going.', opts: [{ id: 5, title: '5 minutes', sub: 'A short vigil.' }, { id: 10, title: '10 minutes', sub: 'A proper night.' }, { id: 15, title: '15 minutes', sub: 'The long watch.' }, { id: 0, title: 'Not now', sub: 'Back to the nights.' }] }, function (m) {
        if (!m) { levels(); return; } var w = L.n + 1; S = fresh(w, Math.min(10, (S ? S.hp : 7) + 3)); S.endless = { left: m * 60, ext: 0 }; if (S.hp < 4) S.hp = 4; hintT = 0; startWave(); });
    }
    function timeUp() { S.phase = 'timeup'; var add = EXT[Math.min(S.endless.ext, EXT.length - 1)]; K.chime([523.25, 392], 0.3, 'sine'); api.status('Your time is up');
      K.card(host, { title: 'Your time is up', sub: 'Night ' + S.wave + ' is still out there. Stay a little longer, or let the dawn come.', color: '#F2C879', buttons: [{ label: '+' + add + ' more minute' + (add === 1 ? '' : 's'), pri: 1, fn: function () { S.endless.left = add * 60; S.endless.ext++; S.phase = S.zs.length || S.q.length ? 'play' : 'between'; } }, { label: 'Dawn comes', fn: function () { S.endless = S.endless; S.hp = Math.max(S.hp, 1); S.over = false; dawn(); S.phase = 'dawn'; } }] }); }

    // ---------- drawing ----------
    function zombie(z, t) {
      var s = z.r, bob = Math.sin(z.ph) * 0.12, ang = Math.atan2(cy - z.y, cx - z.x), tone = [[118, 150, 96], [128, 140, 110], [104, 146, 118], [140, 150, 100]][z.col];
      ctx.save(); ctx.translate(z.x, z.y); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(0, s * 0.7, s * 0.95, s * 0.4, 0, 0, TAU); ctx.fill(); ctx.rotate(ang + Math.PI / 2);
      var sw = Math.sin(z.ph) * 0.5; ctx.strokeStyle = 'rgb(' + tone.map(function (v) { return Math.round(v * 0.8); }) + ')'; ctx.lineWidth = s * 0.34; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-s * 0.7, -s * 0.1); ctx.lineTo(-s * 0.95 + sw * s * 0.2, -s * 0.95 + sw * s * 0.3); ctx.moveTo(s * 0.7, -s * 0.1); ctx.lineTo(s * 0.95 - sw * s * 0.2, -s * 0.95 - sw * s * 0.3); ctx.stroke();
      ctx.fillStyle = z.hit > 0 ? '#fff' : z.type === 'brute' ? '#6a5a7a' : z.type === 'runner' ? '#7a3f3f' : ['#5a6a8a', '#7a6a4a', '#4a6a5a', '#6a4a6a'][z.col]; ctx.beginPath(); ctx.ellipse(0, s * (0.15 + bob), s * 0.85, s * 0.7, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = z.hit > 0 ? '#fff' : 'rgb(' + tone + ')'; ctx.beginPath(); ctx.arc(0, -s * (0.35 - bob), s * 0.56, 0, TAU); ctx.fill();
      ctx.fillStyle = '#10141c'; ctx.beginPath(); ctx.arc(-s * 0.2, -s * 0.5, s * 0.11, 0, TAU); ctx.arc(s * 0.2, -s * 0.5, s * 0.11, 0, TAU); ctx.fill(); ctx.fillStyle = z.type === 'runner' ? '#ff6a5a' : '#f0e8a0'; ctx.beginPath(); ctx.arc(-s * 0.2, -s * 0.52, s * 0.05, 0, TAU); ctx.arc(s * 0.2, -s * 0.52, s * 0.05, 0, TAU); ctx.fill();
      ctx.restore();
      if (z.type === 'brute') ['a', 'b'].forEach(function (k) { var sh = z.sh[k]; if (sh <= 0) return; var col = GUN[k].col; ctx.strokeStyle = 'rgba(' + col + ',' + (0.4 + 0.6 * sh / z.shMax) + ')'; ctx.lineWidth = (2 + 5 * sh / z.shMax) * u; ctx.beginPath(); ctx.arc(z.x, z.y, z.r + 6 * u, k === 'a' ? Math.PI * 0.55 : -Math.PI * 0.45, k === 'a' ? Math.PI * 1.45 : Math.PI * 0.45); ctx.stroke(); });
    }
    function gunDraw(s) {
      var g = S.gun[s], G = GUN[s], col = G.col, a = g.ang; ctx.save(); ctx.translate(G.x, G.y);
      var gl = ctx.createRadialGradient(0, 0, 4, 0, 0, 52 * u); gl.addColorStop(0, 'rgba(' + col + ',.35)'); gl.addColorStop(1, 'rgba(' + col + ',0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, 52 * u, 0, TAU); ctx.fill();
      ctx.fillStyle = '#14172b'; ctx.beginPath(); ctx.arc(0, 0, 22 * u, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(' + col + ',.9)'; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.arc(0, 0, 22 * u, 0, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 4 * u; ctx.beginPath(); ctx.arc(0, 0, 29 * u, -Math.PI / 2, -Math.PI / 2 + TAU, false); ctx.stroke(); ctx.strokeStyle = g.ammo < 12 ? 'rgba(255,120,100,.95)' : 'rgba(' + col + ',.95)'; ctx.beginPath(); ctx.arc(0, 0, 29 * u, -Math.PI / 2, -Math.PI / 2 + TAU * g.ammo / g.max, false); ctx.stroke();
      ctx.rotate(a); ctx.fillStyle = 'rgb(' + col + ')'; ctx.fillRect(4 * u, -4.5 * u, 28 * u, 9 * u); ctx.fillStyle = '#20243c'; ctx.fillRect(26 * u, -5.5 * u, 8 * u, 11 * u); ctx.restore();
      if (g.fire && g.cd > 1 / 7 - 0.04) { ctx.fillStyle = 'rgba(255,240,180,.9)'; ctx.beginPath(); ctx.arc(G.x + Math.cos(a) * 38 * u, G.y + Math.sin(a) * 38 * u, 7 * u, 0, TAU); ctx.fill(); }
      if (g.aim && g.fire) { ctx.strokeStyle = 'rgba(' + col + ',.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(g.aim.x, g.aim.y, 12 * u, 0, TAU); ctx.moveTo(g.aim.x - 18 * u, g.aim.y); ctx.lineTo(g.aim.x + 18 * u, g.aim.y); ctx.moveTo(g.aim.x, g.aim.y - 18 * u); ctx.lineTo(g.aim.x, g.aim.y + 18 * u); ctx.stroke(); }
      ctx.fillStyle = 'rgba(' + col + ',.9)'; ctx.font = '600 ' + 11 * u + 'px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(nm[s].name.toUpperCase(), G.x, G.y + 46 * u);
    }
    function oasis(t) {
      var sg2 = ctx.createRadialGradient(cx, cy, oR * 0.8, cx, cy, oR * 2); sg2.addColorStop(0, 'rgba(150,112,74,.6)'); sg2.addColorStop(1, 'rgba(150,112,74,0)'); ctx.fillStyle = sg2; ctx.beginPath(); ctx.ellipse(cx, cy, oR * 2, oR * 1.5, 0, 0, TAU); ctx.fill();
      var hp = S.hp / S.hpMax, pr = ctx.createRadialGradient(cx, cy, 4, cx, cy, oR * 1.25); pr.addColorStop(0, hp > 0.3 ? '#6EC0E8' : '#9A5A6A'); pr.addColorStop(1, hp > 0.3 ? '#1C3F6A' : '#3A2038'); ctx.fillStyle = pr; ctx.beginPath(); ctx.ellipse(cx, cy, oR * 1.3, oR * 0.95, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.15 + 0.1 * Math.sin(t * 2)) + ')'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.ellipse(cx, cy, oR * (0.5 + 0.2 * Math.sin(t * 1.5)), oR * 0.35, 0, 0, TAU); ctx.stroke();
      // reeds at the edge, a torch, and three palms
      ctx.lineCap = 'round'; for (var rd = 0; rd < 14; rd++) { var ra = rd / 14 * TAU + 0.3, rx = cx + Math.cos(ra) * oR * 1.28, ry = cy + Math.sin(ra) * oR * 0.93, sw = Math.sin(t * 1.6 + rd) * 2 * u; ctx.strokeStyle = rd % 2 ? '#1c3a2a' : '#2a5238'; ctx.lineWidth = 1.6 * u; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.quadraticCurveTo(rx + sw * 0.5, ry - 7 * u, rx + sw, ry - 13 * u - (rd % 3) * 3 * u); ctx.stroke(); }
      var tx = cx - oR * 1.55, ty = cy + oR * 0.5, fl = 0.75 + 0.25 * Math.sin(t * 13) * Math.sin(t * 7.3), tg = ctx.createRadialGradient(tx, ty - 6 * u, 1, tx, ty - 6 * u, 46 * u); tg.addColorStop(0, 'rgba(255,190,100,' + 0.5 * fl + ')'); tg.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(tx, ty - 6 * u, 46 * u, 0, TAU); ctx.fill(); ctx.fillStyle = '#2a1c12'; ctx.fillRect(tx - 1.5 * u, ty - 4 * u, 3 * u, 10 * u); ctx.fillStyle = 'rgba(255,170,70,' + (0.7 + 0.3 * fl) + ')'; ctx.beginPath(); ctx.ellipse(tx, ty - 8 * u, 3.2 * u, 5.5 * u * fl, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.ellipse(tx, ty - 7 * u, 1.4 * u, 2.8 * u * fl, 0, 0, TAU); ctx.fill();
      [[cx + oR * 0.62, cy, oR * 1.25, 0.12, 0], [cx - oR * 0.8, cy - oR * 0.12, oR * 0.95, -0.22, 1.3], [cx + oR * 0.08, cy - oR * 0.4, oR * 0.72, 0.04, 2.6]].forEach(function (pm) { var px = pm[0], py = pm[1], ph = pm[2], ln = pm[3], tp = [px + ln * ph, py - ph]; ctx.strokeStyle = '#120d0a'; ctx.lineWidth = 4.2 * u; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + ln * ph * 0.2, py - ph * 0.55, tp[0], tp[1]); ctx.stroke(); ctx.strokeStyle = 'rgba(120,84,50,.35)'; ctx.lineWidth = 1.3 * u; ctx.beginPath(); ctx.moveTo(px - 1 * u, py); ctx.quadraticCurveTo(px + ln * ph * 0.2 - 1 * u, py - ph * 0.55, tp[0] - 1 * u, tp[1]); ctx.stroke();
        for (var f = 0; f < 8; f++) { var fa = -Math.PI * (0.02 + f / 7 * 0.96) + Math.sin(t * 1.1 + f + pm[4]) * 0.05, L2 = (30 + (f % 3) * 5) * u; ctx.strokeStyle = '#0d2218'; ctx.lineWidth = 3.4 * u; ctx.beginPath(); ctx.moveTo(tp[0], tp[1]); ctx.quadraticCurveTo(tp[0] + Math.cos(fa) * L2 * 0.6, tp[1] + Math.sin(fa) * L2 * 0.6 - 8 * u, tp[0] + Math.cos(fa) * L2, tp[1] + Math.sin(fa) * L2 * 0.8 + 10 * u); ctx.stroke(); ctx.strokeStyle = 'rgba(70,130,90,.55)'; ctx.lineWidth = 1.1 * u; ctx.beginPath(); ctx.moveTo(tp[0], tp[1]); ctx.quadraticCurveTo(tp[0] + Math.cos(fa) * L2 * 0.6, tp[1] + Math.sin(fa) * L2 * 0.6 - 9 * u, tp[0] + Math.cos(fa) * L2, tp[1] + Math.sin(fa) * L2 * 0.8 + 9 * u); ctx.stroke(); } });
      if (S.flash > 0) { ctx.fillStyle = 'rgba(233,90,90,' + S.flash * 0.5 + ')'; ctx.beginPath(); ctx.ellipse(cx, cy, oR * 1.6, oR * 1.2, 0, 0, TAU); ctx.fill(); }
    }
    function sunrise(t) {
      var p = Math.min(1, S.dawnT / 4.2), ep = p * p * (3 - 2 * p), sk = ctx.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, 'rgba(40,50,110,' + 0.85 * ep + ')'); sk.addColorStop(0.6, 'rgba(240,150,110,' + 0.8 * ep + ')'); sk.addColorStop(1, 'rgba(255,214,130,' + 0.9 * ep + ')'); ctx.fillStyle = sk; ctx.fillRect(0, 0, W, H);
      var sy = H * (1.05 - 0.55 * ep); ctx.globalCompositeOperation = 'lighter'; for (var i = 0; i < 14; i++) { var a = (i / 14) * TAU + t * 0.1, g = ctx.createLinearGradient(cx, sy, cx + Math.cos(a) * H, sy + Math.sin(a) * H); g.addColorStop(0, 'rgba(255,230,160,' + 0.22 * ep + ')'); g.addColorStop(1, 'rgba(255,230,160,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx, sy); ctx.arc(cx, sy, H * 1.2, a, a + 0.12); ctx.closePath(); ctx.fill(); }
      var sg = ctx.createRadialGradient(cx, sy, 4, cx, sy, 100 * u); sg.addColorStop(0, 'rgba(255,250,210,' + ep + ')'); sg.addColorStop(0.4, 'rgba(255,210,120,' + ep * 0.7 + ')'); sg.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, sy, 100 * u, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = 'rgba(30,22,40,' + ep + ')'; ctx.lineWidth = 2; for (var b = 0; b < 5; b++) { var bx = ((t * 40 + b * 90) % (W + 60)) - 30, by = H * 0.22 + b * 18 + Math.sin(t * 3 + b) * 4; ctx.beginPath(); ctx.moveTo(bx - 8, by + 3); ctx.quadraticCurveTo(bx - 4, by - 4 + Math.sin(t * 9 + b) * 3, bx, by); ctx.quadraticCurveTo(bx + 4, by - 4 + Math.sin(t * 9 + b) * 3, bx + 8, by + 3); ctx.stroke(); }
    }
    function draw(t) {
      var sx = S.shake > 0 ? rr(-1, 1) * S.shake * 6 : 0, sy = S.shake > 0 ? rr(-1, 1) * S.shake * 6 : 0; ctx.save(); ctx.translate(sx, sy); ctx.drawImage(bg, 0, 0, W, H);
      S.cr.forEach(function (r) { var col = GUN[r.f].col, bob = Math.sin(t * 2 + r.ph) * 3 * u, al = Math.min(1, r.l / 2); ctx.save(); ctx.translate(r.x, r.y + bob); ctx.globalAlpha = al; var gl = ctx.createRadialGradient(0, 0, 4, 0, 0, 34 * u); gl.addColorStop(0, 'rgba(' + col + ',.5)'); gl.addColorStop(1, 'rgba(' + col + ',0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, 34 * u, 0, TAU); ctx.fill();
        ctx.fillStyle = '#3b2c1e'; ctx.fillRect(-13 * u, -10 * u, 26 * u, 20 * u); ctx.strokeStyle = 'rgb(' + col + ')'; ctx.lineWidth = 2.5 * u; ctx.strokeRect(-13 * u, -10 * u, 26 * u, 20 * u); ctx.beginPath(); ctx.moveTo(-13 * u, 0); ctx.lineTo(13 * u, 0); ctx.stroke();
        ctx.fillStyle = 'rgb(' + col + ')'; ctx.font = '600 ' + 10 * u + 'px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('FOR ' + nm[r.f].name.toUpperCase(), 0, -18 * u); ctx.restore(); });
      oasis(t); S.zs.slice().sort(function (p, q) { return p.y - q.y; }).forEach(function (z) { zombie(z, t); });
      S.ps.forEach(function (p) { var a = Math.max(0, p.l / p.m); if (p.splat) { ctx.fillStyle = 'rgba(' + p.c + ',' + a * 0.6 + ')'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * (1.3 - a * 0.3), p.r * 0.8, 0, 0, TAU); ctx.fill(); } else { ctx.fillStyle = 'rgba(' + p.c + ',' + a + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); } });
      ctx.globalCompositeOperation = 'lighter'; S.bs.forEach(function (b) { var col = GUN[b.s].col, g = ctx.createLinearGradient(b.x, b.y, b.x - b.vx * 0.05, b.y - b.vy * 0.05); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(' + col + ',0)'); ctx.strokeStyle = g; ctx.lineWidth = 3.2 * u; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * 0.05, b.y - b.vy * 0.05); ctx.stroke(); }); ctx.globalCompositeOperation = 'source-over';
      gunDraw('a'); gunDraw('b');
      S.tx.forEach(function (tx) { ctx.globalAlpha = Math.min(1, tx.l * 1.6); ctx.fillStyle = tx.c; ctx.font = '600 ' + 13 * u + 'px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(tx.t, tx.x, tx.y); ctx.globalAlpha = 1; });
      // the HUD: the spring, the night, the clock
      var py = 10 * u; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(14,17,32,.8)'; ctx.fillRect(W / 2 - 96 * u, py, 192 * u, 24 * u); var hpw = 180 * u * Math.max(0, S.hp) / S.hpMax; ctx.fillStyle = S.hp > 3 ? '#6EC0E8' : '#E9788A'; ctx.fillRect(W / 2 - 90 * u, py + 6 * u, hpw, 12 * u); ctx.strokeStyle = 'rgba(242,200,121,.5)'; ctx.strokeRect(W / 2 - 96 * u, py, 192 * u, 24 * u);
      ctx.fillStyle = '#EDE8DC'; ctx.font = '600 ' + 11 * u + 'px -apple-system,sans-serif'; ctx.fillText('SPRING', W / 2, py + 40 * u); if (S.endless) { var m = Math.max(0, Math.ceil(S.endless.left)); ctx.fillText(Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2) + ' left', W / 2, py + 54 * u); }
      if (S.bannerT > 0 && S.phase === 'play') { ctx.globalAlpha = Math.min(1, S.bannerT); ctx.font = (S.endless ? '' : 'italic ') + 30 * u + 'px Georgia,serif'; ctx.fillStyle = '#F2C879'; ctx.fillText('Night ' + S.wave + (S.endless ? '' : ' of ' + L.n), W / 2, H * 0.3); ctx.globalAlpha = 1; }
      if (hintT < 7 && S.wave === (S.endless ? S.wave : 1) && S.phase === 'play') { ctx.globalAlpha = Math.min(1, (7 - hintT) / 2); ctx.fillStyle = '#EDE8DC'; ctx.font = 'italic ' + 15 * u + 'px Georgia,serif'; ctx.fillText('Drag in your half to aim. Hold to fire.', W / 2, H * 0.43); ctx.font = 'italic ' + 13 * u + 'px Georgia,serif'; ctx.fillStyle = '#F2C879'; ctx.fillText('Shoot the crate marked for your partner.', W / 2, H * 0.43 + 22 * u); ctx.fillText('Brutes: break your own colour’s shield.', W / 2, H * 0.43 + 42 * u); ctx.globalAlpha = 1; }
      if (S.phase === 'dawn') sunrise(t);
      ctx.restore();
    }
    var gt = 0, acc = 0; function frame(dt, t) { hintT += dt; acc += dt; var n = 0; while (acc >= 1 / 60 && n < 4) { step(1 / 60); acc -= 1 / 60; n++; } if (acc > 0.1) acc = 0; draw(t); }

    // ---------- start, levels ----------
    function levels() { teardown(); K.picker(host, { title: 'Oasis Watch', sub: 'Hold the oasis against the horde. A gun each.', opts: Object.keys(LV).map(function (k) { return { id: k, title: LV[k].t + (K.get('wt.last', 'long') === k ? '  ·  last time' : ''), sub: LV[k].s }; }) }, function (id) { lvId = id; L = LV[id]; K.set('wt.last', id); begin(); }); }
    function teardown() { if (stopLoop) { stopLoop(); stopLoop = null; } host.querySelectorAll('canvas,.gc-shade').forEach(function (e) { e.remove(); }); }
    function begin() {
      teardown(); host.querySelectorAll('.pk').forEach(function (e) { e.remove(); }); c = K.canvas(host); ctx = c.ctx; lay(); S = fresh(1, 10); hintT = 0;
      seats = K.seats(c.cv, function (seat, type, x, y) { var g = S.gun[seat]; if (type === 'down') { g.aim = { x: x, y: y }; g.fire = true; } else if (type === 'move') { g.aim = { x: x, y: y }; } else { g.fire = false; } });
      startWave(); stopLoop = K.loop(frame);
    }
    levels();
    return { stop: function () { if (stopLoop) stopLoop(); }, resize: function () { if (!c || !S) return; var oc = [W, H]; lay(); /* keep the state; guns and oasis re-seat */ },
      peek: function () { return { S: function () { return S; }, step: step, GUN: GUN, setLevel: function (id) { lvId = id; L = LV[id]; }, begin: begin, aim: function (seat, x, y, fire) { var g = S.gun[seat]; g.aim = { x: x, y: y }; g.fire = fire; }, W: function () { return W; }, H: function () { return H; }, cx: function () { return cx; }, cy: function () { return cy; } }; } };
  }

  root.CoupleWatch = { id: 'oasiswatch', title: 'Oasis Watch', blurb: 'Hold the oasis against the horde, a gun each.', music: 'play', make: make };
})(window);
