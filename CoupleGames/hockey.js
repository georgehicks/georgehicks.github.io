/* Couple Games — Air Hockey (Duel room), replacing Ping Pong. The phone is the table: Rose defends the goal at the top, Sky the bottom. Put a thumb down in your half and your mallet sits just ahead of it (so your thumb does not hide it)
   and follows. The puck takes your mallet's speed: a flick is a shot, a slow touch is a pass, and it banks off the rails and kicks off the goal posts. First to five. Two ways to play: Classic (one puck), or Two Pucks (two at once, so you
   cannot just guard the middle). No menus, no meters: the physics is the whole game. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2, TARGET = 5, COL = { a: [233, 120, 138], b: [143, 211, 255] };

  function make(host, api) {
    var nm = api.names, c = null, ctx = null, W = 0, H = 0, u = 1, L = 0, R = 0, T = 0, B = 0, MID = 0, GW = 0, PR = 14, MR = 28, S = null, stop = null, mode = 'classic', ps = [], tt = 0, tex = null, ids = { a: null, b: null };
    function lay() { c.size(); W = c.W; H = c.H; u = W / 393; L = 12 * u; R = W - 12 * u; T = 66; B = H - 16; MID = (T + B) / 2; GW = (R - L) * 0.38; PR = 14 * u; MR = 28 * u; tex = null; }
    function puck(y) { return { x: W / 2, y: y === undefined ? MID : y, vx: 0, vy: 0, hot: 0, trail: [] }; }
    function fresh() { var m = function (s) { var y = s === 'a' ? T + (MID - T) * 0.42 : B - (B - MID) * 0.42; return { x: W / 2, y: y, tx: W / 2, ty: y, vx: 0, vy: 0 }; };
      return { score: { a: 0, b: 0 }, pucks: mode === 'two' ? [puck(MID - 40 * u), puck(MID + 40 * u)] : [puck()], m: { a: m('a'), b: m('b') }, freeze: 1.0, over: false, msg: '', msgT: 0, flash: 0, flashSeat: null, t: 0 }; }
    function status() { api.status(nm.a.name + ' ' + S.score.a + '  ·  ' + S.score.b + ' ' + nm.b.name); }
    function sparks(x, y, n, col, v0) { for (var i = 0; i < n; i++) { var a = Math.random() * TAU, v = (v0 || 160) * u * (0.3 + Math.random()); ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0.35 + Math.random() * 0.35, m: 0.7, r: (1.5 + Math.random() * 2.5) * u, c: col }); } }

    function clampT(seat, x, y) { var m = S.m[seat]; m.tx = Math.max(L + MR, Math.min(R - MR, x)); m.ty = seat === 'a' ? Math.max(T + MR, Math.min(MID - MR * 0.9, y)) : Math.max(MID + MR * 0.9, Math.min(B - MR, y)); }
    function goal(p, scorer) {
      S.score[scorer]++; S.flash = 1; S.flashSeat = scorer; var conc = scorer === 'a' ? 'b' : 'a'; sparks(p.x, scorer === 'a' ? B : T, 40, [255, 220, 120], 320); K.chime([523.25, 659.25, 783.99], 0.1, 'triangle'); K.thump(0.8, 120);
      S.msg = 'GOAL!  ' + nm[scorer].name; S.msgT = 1.3; status();
      if (S.score[scorer] >= TARGET) { win(scorer); return false; }
      p.x = W / 2; p.y = MID + (conc === 'a' ? -1 : 1) * 70 * u; p.vx = p.vy = 0; p.trail = []; S.freeze = 1.1; return true;
    }
    function win(w) {
      S.over = true; K.bump('played'); api.status(nm[w].name + ' wins'); K.chime([523.25, 659.25, 783.99, 1046.5], 0.12, 'sine'); var l = w === 'a' ? 'b' : 'a'; sparks(W / 2, MID, 70, [255, 220, 120], 380);
      setTimeout(function () { K.card(host, { title: nm[w].name + ' wins!', sub: nm[w].name + ' ' + S.score[w] + ', ' + nm[l].name + ' ' + S.score[l] + '.', color: 'rgb(' + COL[w] + ')', buttons: [{ label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, rematch); } }, { label: 'Rematch', fn: rematch }, { label: 'Change mode', fn: menu }, { label: 'Home', quiet: 1, fn: api.close }] }); }, 1300);
    }
    function rematch() { S = fresh(); ps = []; status(); }

    function sub(h) {
      ['a', 'b'].forEach(function (s) { var m = S.m[s], dx = m.tx - m.x, dy = m.ty - m.y, d = Math.hypot(dx, dy), mv = Math.min(d, 2800 * u * h); if (d > 0.01) { m.x += dx / d * mv; m.y += dy / d * mv; } m.vx = d > 0.01 ? dx / d * mv / h : 0; m.vy = d > 0.01 ? dy / d * mv / h : 0; });
      S.pucks.forEach(function (p, idx) {
        if (S.freeze > 0) return; p.x += p.vx * h; p.y += p.vy * h; var damp = 1 - 0.22 * h; p.vx *= damp; p.vy *= damp;
        if (p.x < L + PR) { p.x = L + PR; p.vx = Math.abs(p.vx) * 0.95; wall(p); } if (p.x > R - PR) { p.x = R - PR; p.vx = -Math.abs(p.vx) * 0.95; wall(p); }
        var gl = W / 2 - GW / 2, gr = W / 2 + GW / 2;
        [[T, 1], [B, -1]].forEach(function (e) { var edge = e[0], dir = e[1], top = dir > 0, inGap = p.x > gl + PR * 0.2 && p.x < gr - PR * 0.2;
          if (top ? p.y < edge + PR : p.y > edge - PR) { if (!inGap) { p.y = edge + dir * PR; p.vy = dir * Math.abs(p.vy) * 0.95; wall(p); } else if (top ? p.y < edge - PR : p.y > edge + PR) { goal(p, top ? 'b' : 'a'); } }
          [gl, gr].forEach(function (px) { var dx = p.x - px, dy = p.y - edge, d = Math.hypot(dx, dy); if (d < PR && d > 0.001) { var nx = dx / d, ny = dy / d, vn = p.vx * nx + p.vy * ny; p.x = px + nx * PR; p.y = edge + ny * PR; if (vn < 0) { p.vx -= 1.9 * vn * nx; p.vy -= 1.9 * vn * ny; K.thump(0.25, 260); sparks(p.x, p.y, 4, [255, 255, 255], 120); } } }); });
        ['a', 'b'].forEach(function (s) { var m = S.m[s], dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy), rr = MR + PR; if (d < rr && d > 0.001) { var nx = dx / d, ny = dy / d, rvx = p.vx - m.vx, rvy = p.vy - m.vy, vn = rvx * nx + rvy * ny; p.x = m.x + nx * rr; p.y = m.y + ny * rr;
            if (vn < 0) { p.vx -= 1.9 * vn * nx; p.vy -= 1.9 * vn * ny; var sp = Math.hypot(p.vx, p.vy); if (sp < 260 * u) { p.vx = nx * 260 * u; p.vy = ny * 260 * u; sp = 260 * u; } var cap = 1500 * u; if (sp > cap) { p.vx *= cap / sp; p.vy *= cap / sp; sp = cap; } p.hot = Math.min(1, sp / (1100 * u)); var st = Math.min(1, -vn / (900 * u)); K.thump(0.25 + st * 0.7, 190 - st * 50); sparks(p.x - nx * PR, p.y - ny * PR, 4 + Math.round(st * 10), COL[s], 140 + st * 220); } } });
        var sp2 = Math.hypot(p.vx, p.vy), cap2 = 1500 * u; if (sp2 > cap2) { p.vx *= cap2 / sp2; p.vy *= cap2 / sp2; }
      });
    }
    function wall(p) { var sp = Math.hypot(p.vx, p.vy); if (sp > 160 * u) { K.tick(1 + Math.min(1, sp / (900 * u))); sparks(p.x, p.y, 3, [220, 235, 255], 90); } }
    function step(dt) {
      tt += dt; S.t += dt; if (S.msgT > 0) S.msgT -= dt; S.flash = Math.max(0, S.flash - dt * 1.8); if (S.freeze > 0) S.freeze -= dt;
      var n = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / n; for (var i = 0; i < n && !S.over; i++) sub(h); if (S.over) { S.m.a.vx = S.m.a.vy = S.m.b.vx = S.m.b.vy = 0; }
      S.pucks.forEach(function (p) { p.hot = Math.max(0, p.hot - dt * 0.7); p.trail.push([p.x, p.y]); if (p.trail.length > 14) p.trail.shift(); });
      ps = ps.filter(function (q) { q.l -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.93; q.vy *= 0.93; return q.l > 0; });
    }

    // ----- drawing -----
    function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function table() {
      var d = c.d, cv = document.createElement('canvas'); cv.width = Math.round(W * d); cv.height = Math.round(H * d); var g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      g.fillStyle = '#120f1c'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#2a1f33'; g.beginPath(); (function (x, y, w, h, r) { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); })(L - 8 * u, T - 8 * u, R - L + 16 * u, B - T + 16 * u, 18 * u); g.fill();
      var gr = g.createLinearGradient(0, T, 0, B); gr.addColorStop(0, '#16688f'); gr.addColorStop(0.5, '#0f4e73'); gr.addColorStop(1, '#16688f'); g.fillStyle = gr; g.fillRect(L, T, R - L, B - T);
      var sh = g.createRadialGradient(W / 2, MID, 10, W / 2, MID, H * 0.55); sh.addColorStop(0, 'rgba(255,255,255,.16)'); sh.addColorStop(1, 'rgba(0,0,0,.22)'); g.fillStyle = sh; g.fillRect(L, T, R - L, B - T);
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3 * u; g.beginPath(); g.moveTo(L, MID); g.lineTo(R, MID); g.stroke(); g.beginPath(); g.arc(W / 2, MID, 46 * u, 0, TAU); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(W / 2, MID, 5 * u, 0, TAU); g.fill();
      [T, B].forEach(function (e, i) { var dir = i ? -1 : 1; g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2.5 * u; g.beginPath(); g.arc(W / 2, e, GW * 0.62, dir > 0 ? 0 : Math.PI, dir > 0 ? Math.PI : TAU); g.stroke(); g.fillStyle = '#07070d'; g.fillRect(W / 2 - GW / 2, i ? e : e - 18 * u, GW, 18 * u); g.fillStyle = 'rgba(' + COL[i ? 'b' : 'a'] + ',.9)'; g.fillRect(W / 2 - GW / 2 - 4 * u, i ? e - 3 * u : e - 1 * u, 8 * u, 4 * u); g.fillRect(W / 2 + GW / 2 - 4 * u, i ? e - 3 * u : e - 1 * u, 8 * u, 4 * u); });
      g.strokeStyle = '#dfe6f3'; g.lineWidth = 3.5 * u; g.beginPath(); g.moveTo(L, T); g.lineTo(W / 2 - GW / 2, T); g.moveTo(W / 2 + GW / 2, T); g.lineTo(R, T); g.moveTo(L, B); g.lineTo(W / 2 - GW / 2, B); g.moveTo(W / 2 + GW / 2, B); g.lineTo(R, B); g.moveTo(L, T); g.lineTo(L, B); g.moveTo(R, T); g.lineTo(R, B); g.stroke();
      tex = cv;
    }
    function mallet(s) {
      var m = S.m[s], col = COL[s], R0 = MR; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(m.x + 3 * u, m.y + 5 * u, R0, 0, TAU); ctx.fill();
      var g = ctx.createRadialGradient(m.x - R0 * 0.35, m.y - R0 * 0.4, 2, m.x, m.y, R0); g.addColorStop(0, 'rgb(' + col.map(function (v) { return Math.min(255, v + 70); }) + ')'); g.addColorStop(0.65, 'rgb(' + col + ')'); g.addColorStop(1, 'rgb(' + col.map(function (v) { return Math.round(v * 0.55); }) + ')'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(m.x, m.y, R0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(m.x, m.y, R0 * 0.62, 0, TAU); ctx.stroke(); var g2 = ctx.createRadialGradient(m.x - 5 * u, m.y - 6 * u, 1, m.x, m.y, R0 * 0.42); g2.addColorStop(0, 'rgba(255,255,255,.7)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(m.x, m.y, R0 * 0.45, 0, TAU); ctx.fill();
    }
    function draw() {
      if (!tex) table(); ctx.drawImage(tex, 0, 0, W, H);
      ctx.font = '700 ' + 64 * u + 'px Georgia,serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ['a', 'b'].forEach(function (s) { ctx.fillStyle = 'rgba(' + COL[s] + ',.22)'; ctx.fillText(S.score[s], R - 14 * u, s === 'a' ? MID - 52 * u : MID + 52 * u); });
      ctx.font = '600 ' + 12 * u + 'px -apple-system,sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillText(nm.a.name, L + 10 * u, T + 16 * u); ctx.fillText(nm.b.name, L + 10 * u, B - 16 * u); ctx.textBaseline = 'alphabetic';
      S.pucks.forEach(function (p) { ctx.strokeStyle = 'rgba(255,240,200,.35)'; ctx.lineWidth = PR * 0.9; ctx.lineCap = 'round'; ctx.beginPath(); p.trail.forEach(function (q, i) { if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.globalAlpha = 0.25 + p.hot * 0.4; ctx.stroke(); ctx.globalAlpha = 1;
        if (p.hot > 0.05) { var gl = ctx.createRadialGradient(p.x, p.y, PR * 0.5, p.x, p.y, PR * 2.6); gl.addColorStop(0, 'rgba(255,200,90,' + 0.55 * p.hot + ')'); gl.addColorStop(1, 'rgba(255,200,90,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(p.x, p.y, PR * 2.6, 0, TAU); ctx.fill(); }
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(p.x + 2 * u, p.y + 3 * u, PR, 0, TAU); ctx.fill(); var g = ctx.createRadialGradient(p.x - 4 * u, p.y - 4 * u, 1, p.x, p.y, PR); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#e9edf7'); g.addColorStop(1, '#8e96ad'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, PR, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1.5; ctx.stroke(); });
      mallet('a'); mallet('b');
      ps.forEach(function (q) { ctx.fillStyle = 'rgba(' + q.c + ',' + Math.max(0, q.l / q.m) + ')'; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, TAU); ctx.fill(); });
      if (S.flash > 0 && S.flashSeat) { var fy = S.flashSeat === 'a' ? B : T, fg = ctx.createRadialGradient(W / 2, fy, 5, W / 2, fy, GW); fg.addColorStop(0, 'rgba(' + COL[S.flashSeat] + ',' + S.flash * 0.8 + ')'); fg.addColorStop(1, 'rgba(' + COL[S.flashSeat] + ',0)'); ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H); }
      if (S.msgT > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, S.msgT * 2); ctx.translate(W / 2, MID); ctx.fillStyle = 'rgba(14,17,32,.8)'; ctx.font = '700 ' + 26 * u + 'px Georgia,serif'; var tw = ctx.measureText(S.msg).width; rrect(-tw / 2 - 16, -24 * u, tw + 32, 44 * u, 14); ctx.fill(); ctx.fillStyle = '#F2C879'; ctx.textAlign = 'center'; ctx.fillText(S.msg, 0, 8 * u); ctx.restore(); }
      if (S.t < 6 && !S.over) { ctx.fillStyle = 'rgba(237,232,220,' + Math.min(0.85, (6 - S.t)) + ')'; ctx.font = 'italic ' + 13 * u + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText('Put a thumb down in your half. Flick to shoot.', W / 2, MID - 70 * u); }
    }
    function pt(e) { var r = c.cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, h: r.height }; }
    function onDown(e) { e.preventDefault(); if (!S) return; var p = pt(e), seat = p.y < p.h / 2 ? 'a' : 'b'; if (ids[seat] !== null) return; ids[seat] = e.pointerId; try { c.cv.setPointerCapture(e.pointerId); } catch (x) {} follow(seat, p); }
    function follow(seat, p) { clampT(seat, p.x, p.y + (seat === 'a' ? 1 : -1) * 42 * u); }
    function onMove(e) { ['a', 'b'].forEach(function (s) { if (ids[s] === e.pointerId) follow(s, pt(e)); }); }
    function onUp(e) { ['a', 'b'].forEach(function (s) { if (ids[s] === e.pointerId) ids[s] = null; }); }
    function menu() { if (stop) { stop(); stop = null; } host.innerHTML = ''; var last = K.get('hk.mode', 'classic');
      K.picker(host, { title: 'Air Hockey', sub: 'A thumb each. First to five.', opts: [{ id: 'classic', title: 'Classic' + (last === 'classic' ? '  ·  last time' : ''), sub: 'One puck. Flick it, bank it, guard your goal.' }, { id: 'two', title: 'Two Pucks' + (last === 'two' ? '  ·  last time' : ''), sub: 'Two at once. You cannot guard the middle any more.' }] }, function (id) { mode = id; K.set('hk.mode', id); go(); }); }
    function go() { host.innerHTML = ''; c = K.canvas(host); ctx = c.ctx; lay(); S = fresh(); ps = []; ids = { a: null, b: null }; status(); c.cv.style.touchAction = 'none'; c.cv.addEventListener('pointerdown', onDown); c.cv.addEventListener('pointermove', onMove); c.cv.addEventListener('pointerup', onUp); c.cv.addEventListener('pointercancel', onUp); stop = K.loop(function (dt) { step(dt); draw(); }); }
    menu();
    return { stop: function () { if (stop) stop(); }, resize: function () { if (c && S) lay(); },
      peek: function () { return { S: function () { return S; }, step: step, go: function (m) { mode = m; go(); }, target: clampT, dims: function () { return { L: L, R: R, T: T, B: B, MID: MID, GW: GW, PR: PR, MR: MR, W: W, u: u }; }, rematch: rematch }; } };
  }

  root.CoupleHockey = { id: 'hockey', title: 'Air Hockey', blurb: 'A thumb each. Flick, bank, score. First to five.', music: null, make: make,
    how: ['The phone is the table. Rose defends the top goal, Sky the bottom. <b>Put a thumb down in your half</b> and your mallet follows, just ahead of your thumb so you can see it.', 'The puck takes the speed of your mallet: <b>a flick is a shot</b>, a gentle touch is a pass. It banks off the rails and kicks off the goal posts.', 'First to five. <b>Two Pucks</b> puts two on the table at once.'] };
})(window);
