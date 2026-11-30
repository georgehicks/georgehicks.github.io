/* Couple Games — Tilt Together. Hold the phone flat between you, a hand each, and tilt it as one to roll a glass marble through a maze to the light at the far end, round the holes.
   You have to agree where it is going, because the marble goes where the two of you tip it. The phone's tilt sensors do the steering (iOS asks permission the first time, from the tap that starts the game);
   if there are none, or you say no, drag a finger anywhere to tip the tray instead. The live tilt shows at the top so you can see the sensor is working. Falling in a hole puts the marble back at the start with a plop, never a loss.
   Mazes are made fresh each time (depth first, then a few walls knocked out) and every one is solvable. Not tested on an iPhone's sensors yet. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2;
  var LV = {
    easy: { t: 'A shallow tray', s: 'Small maze, no holes. Learn how it moves.', cw: 5, ch: 7, holes: 0 },
    normal: { t: 'A proper tray', s: 'A bigger maze, a few holes to avoid.', cw: 6, ch: 9, holes: 4 },
    hard: { t: 'A tricky tray', s: 'Big maze, holes everywhere. Slow hands.', cw: 7, ch: 11, holes: 9 }
  };

  function maze(cw, ch) { // walls: right[y][x] = wall between (x,y) and (x+1,y); down[y][x] = wall between (x,y) and (x,y+1)
    var seen = [], right = [], down = [], x, y; for (y = 0; y < ch; y++) { seen.push([]); right.push([]); down.push([]); for (x = 0; x < cw; x++) { seen[y].push(0); right[y].push(1); down[y].push(1); } }
    var stack = [[0, 0]]; seen[0][0] = 1;
    while (stack.length) { var c = stack[stack.length - 1], nb = []; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var nx = c[0] + d[0], ny = c[1] + d[1]; if (nx >= 0 && ny >= 0 && nx < cw && ny < ch && !seen[ny][nx]) nb.push([nx, ny, d]); });
      if (!nb.length) { stack.pop(); continue; } var n = nb[K.ri(0, nb.length - 1)]; if (n[2][0] === 1) right[c[1]][c[0]] = 0; else if (n[2][0] === -1) right[n[1]][n[0]] = 0; else if (n[2][1] === 1) down[c[1]][c[0]] = 0; else down[n[1]][n[0]] = 0; seen[n[1]][n[0]] = 1; stack.push([n[0], n[1]]); }
    var extra = Math.round(cw * ch * 0.12); while (extra--) { var ex = K.ri(0, cw - 2), ey = K.ri(0, ch - 2); if (Math.random() < 0.5) right[ey][ex] = 0; else down[ey][ex] = 0; }
    return { cw: cw, ch: ch, right: right, down: down };
  }
  function far(m, sx, sy) { // the cell furthest (by steps) from the start, plus distance map
    var cw = m.cw, ch = m.ch, dist = {}, q = [[sx, sy]], k = function (x, y) { return y * cw + x; }; dist[k(sx, sy)] = 0; var last = [sx, sy];
    while (q.length) { var c = q.shift(), d = dist[k(c[0], c[1])]; last = c; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (v) { var nx = c[0] + v[0], ny = c[1] + v[1]; if (nx < 0 || ny < 0 || nx >= cw || ny >= ch || dist[k(nx, ny)] != null) return;
      var blocked = v[0] === 1 ? m.right[c[1]][c[0]] : v[0] === -1 ? m.right[ny][nx] : v[1] === 1 ? m.down[c[1]][c[0]] : m.down[ny][nx]; if (!blocked) { dist[k(nx, ny)] = d + 1; q.push([nx, ny]); } }); }
    // far in steps AND far on the tray: among the cells at least 70% as many steps away as the furthest, take the one furthest across the board
    var maxD = dist[k(last[0], last[1])], best = last, bm = -1; Object.keys(dist).forEach(function (key) { var id = +key, x = id % cw, y = Math.floor(id / cw); if (dist[key] >= maxD * 0.7) { var man = Math.abs(x - sx) + Math.abs(y - sy); if (man > bm) { bm = man; best = [x, y]; } } });
    return { cell: best, dist: dist };
  }

  // the cells on a shortest route from (sx, sy) to (gx, gy), as a set of "x,y" keys, so holes can be kept off the way through
  function route(m, sx, sy, gx, gy) {
    var cw = m.cw, ch = m.ch, prev = {}, q = [[sx, sy]], k = function (x, y) { return x + ',' + y; }; prev[k(sx, sy)] = null;
    while (q.length) { var c = q.shift(); if (c[0] === gx && c[1] === gy) break; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (v) { var nx = c[0] + v[0], ny = c[1] + v[1]; if (nx < 0 || ny < 0 || nx >= cw || ny >= ch || (k(nx, ny) in prev)) return;
      var blocked = v[0] === 1 ? m.right[c[1]][c[0]] : v[0] === -1 ? m.right[ny][nx] : v[1] === 1 ? m.down[c[1]][c[0]] : m.down[ny][nx]; if (!blocked) { prev[k(nx, ny)] = c; q.push([nx, ny]); } }); }
    var set = {}, cur = [gx, gy]; while (cur) { set[k(cur[0], cur[1])] = 1; cur = prev[k(cur[0], cur[1])]; } return set;
  }

  K.css('tilt', '.tl{position:absolute;inset:0;background:radial-gradient(circle at 50% 40%,#1b2038,#07080f)}.tl canvas{position:absolute;inset:0}');

  function make(host, api) {
    var nm = api.names, c = null, ctx = null, W = 0, H = 0, cell = 20, ox = 0, oy = 0, M = null, lv = null, stopLoop = null, tray = null;
    var tilt = { x: 0, y: 0 }, base = { b: 0, g: 0 }, raw = { b: 0, g: 0 }, sensor = 'none', gotAt = 0, dragT = null, ball = null, holes = [], goal = null, drops = 0, t0 = 0, won = false, lastStatus = 0, ripple = [], plop = 0;

    function sensorOn() {
      function on(e) { if (e.beta == null && e.gamma == null) return; raw.b = e.beta || 0; raw.g = e.gamma || 0; gotAt = performance.now(); if (sensor !== 'motion') { sensor = 'motion'; base = { b: raw.b, g: raw.g }; } }
      root.addEventListener('deviceorientation', on); return function () { root.removeEventListener('deviceorientation', on); };
    }
    var offSensor = null;
    function ask(cb) {
      var D = root.DeviceOrientationEvent;
      if (D && typeof D.requestPermission === 'function') { D.requestPermission().then(function (r) { if (r === 'granted') { offSensor = sensorOn(); } cb(); }).catch(function () { cb(); }); } else { offSensor = sensorOn(); cb(); }
    }

    function begin() { teardown(); host.innerHTML = ''; var last = K.get('tl.last', 'easy');
      K.picker(host, { title: 'Tilt Together', sub: 'Hold the phone flat between you, a hand each. Tip it as one.', opts: Object.keys(LV).map(function (k) { return { id: k, title: LV[k].t + (last === k ? '  ·  last time' : ''), sub: LV[k].s }; }) }, function (id) { lv = LV[id]; K.set('tl.last', id); ask(start); }); }
    function teardown() { if (stopLoop) stopLoop(); stopLoop = null; host.querySelectorAll('.tl,.gc-shade').forEach(function (e) { e.remove(); }); }

    function layout() { c.size(); W = c.W; H = c.H; cell = Math.floor(Math.min((W - 40) / M.cw, (H - 156) / M.ch)); ox = (W - cell * M.cw) / 2; oy = 88 + (H - 156 - cell * M.ch) / 2; paintTray(); }
    function rrp(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function paintTray() {
      tray = document.createElement('canvas'); var d = c.d; tray.width = Math.round(W * d); tray.height = Math.round(H * d); var g = tray.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      var tw = cell * M.cw, th = cell * M.ch, fr = 13, k, bgd = g.createRadialGradient(W / 2, H * 0.45, 40, W / 2, H * 0.5, Math.max(W, H) * 0.8); bgd.addColorStop(0, '#2a2438'); bgd.addColorStop(1, '#0b0a13'); g.fillStyle = bgd; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(0,0,0,.5)'; rrp(g, ox - fr + 4, oy - fr + 9, tw + fr * 2, th + fr * 2, 18); g.fill();
      var wg = g.createLinearGradient(0, oy - fr, 0, oy + th + fr); wg.addColorStop(0, '#94653b'); wg.addColorStop(0.5, '#6d4727'); wg.addColorStop(1, '#4a2f19'); g.fillStyle = wg; rrp(g, ox - fr, oy - fr, tw + fr * 2, th + fr * 2, 18); g.fill();
      g.strokeStyle = 'rgba(30,16,6,.25)'; g.lineWidth = 1; for (k = 0; k < 46; k++) { var y0 = oy - fr + Math.random() * (th + fr * 2); g.beginPath(); g.moveTo(ox - fr + 4, y0); g.bezierCurveTo(ox + tw * 0.3, y0 + Math.random() * 5 - 2.5, ox + tw * 0.7, y0 + Math.random() * 5 - 2.5, ox + tw + fr - 4, y0 + Math.random() * 4 - 2); g.stroke(); }
      g.strokeStyle = 'rgba(255,232,190,.28)'; g.lineWidth = 1.5; rrp(g, ox - fr + 1, oy - fr + 1, tw + fr * 2 - 2, th + fr * 2 - 2, 17); g.stroke();
      var fg = g.createLinearGradient(0, oy, 0, oy + th); fg.addColorStop(0, '#20395b'); fg.addColorStop(1, '#142845'); g.fillStyle = fg; g.fillRect(ox, oy, tw, th);
      for (k = 0; k < 700; k++) { g.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '255,255,255' : '0,0,0') + ',' + (0.02 + Math.random() * 0.035) + ')'; g.fillRect(ox + Math.random() * tw, oy + Math.random() * th, 1.5, 1.5); }
      var sh1 = g.createLinearGradient(0, oy, 0, oy + 16); sh1.addColorStop(0, 'rgba(0,0,0,.5)'); sh1.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh1; g.fillRect(ox, oy, tw, 16); var sh2 = g.createLinearGradient(ox, 0, ox + 14, 0); sh2.addColorStop(0, 'rgba(0,0,0,.4)'); sh2.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh2; g.fillRect(ox, oy, 14, th);
      [[ox - fr / 2, oy - fr / 2], [ox + tw + fr / 2, oy - fr / 2], [ox - fr / 2, oy + th + fr / 2], [ox + tw + fr / 2, oy + th + fr / 2]].forEach(function (b) { var bg = g.createRadialGradient(b[0] - 1.2, b[1] - 1.5, 0.5, b[0], b[1], 4.2); bg.addColorStop(0, '#fff2c4'); bg.addColorStop(0.5, '#c9a257'); bg.addColorStop(1, '#6a4f1d'); g.fillStyle = bg; g.beginPath(); g.arc(b[0], b[1], 4.2, 0, TAU); g.fill(); });
    }
    function walls() { // list of rectangles in pixels (the maze walls and the frame)
      var w = [], t = Math.max(4, cell * 0.12), x, y; w.push([ox - t, oy - t, cell * M.cw + 2 * t, t], [ox - t, oy + cell * M.ch, cell * M.cw + 2 * t, t], [ox - t, oy, t, cell * M.ch], [ox + cell * M.cw, oy, t, cell * M.ch]);
      for (y = 0; y < M.ch; y++) for (x = 0; x < M.cw; x++) { if (x < M.cw - 1 && M.right[y][x]) w.push([ox + (x + 1) * cell - t / 2, oy + y * cell - t / 2, t, cell + t]); if (y < M.ch - 1 && M.down[y][x]) w.push([ox + x * cell - t / 2, oy + (y + 1) * cell - t / 2, cell + t, t]); } return w;
    }
    var WALLS = [];
    function start() {
      teardown(); M = maze(lv.cw, lv.ch); var f = far(M, 0, 0); var tl = K.el('div', 'tl'); host.appendChild(tl); c = K.canvas(tl); ctx = c.ctx; layout(); WALLS = walls();
      goal = { x: ox + (f.cell[0] + 0.5) * cell, y: oy + (f.cell[1] + 0.5) * cell, cx: f.cell[0], cy: f.cell[1] }; ball = { x: ox + 0.5 * cell, y: oy + 0.5 * cell, vx: 0, vy: 0, r: cell * 0.26 }; holes = []; drops = 0; won = false; t0 = 0; ripple = [];
      // holes go in the cells off the way through (dead ends and side branches), so they punish a wrong turn or an overshoot, never the route itself
      var way = route(M, 0, 0, goal.cx, goal.cy), cand = []; for (var y = 0; y < M.ch; y++) for (var x = 0; x < M.cw; x++) { if (way[x + ',' + y]) continue; cand.push([x, y]); }
      K.shuffle(cand).slice(0, lv.holes).forEach(function (p) { holes.push({ x: ox + (p[0] + 0.5) * cell + K.rand(-0.1, 0.1) * cell, y: oy + (p[1] + 0.5) * cell + K.rand(-0.1, 0.1) * cell, r: cell * 0.17 }); });
      base = { b: raw.b, g: raw.g }; dragT = null;
      c.cv.style.touchAction = 'none';
      c.cv.addEventListener('pointerdown', function (e) { var r = c.cv.getBoundingClientRect(); dragT = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0, moved: 0 }; try { c.cv.setPointerCapture(e.pointerId); } catch (x) {} });
      c.cv.addEventListener('pointermove', function (e) { if (!dragT || e.pointerId !== dragT.id) return; dragT.x = Math.max(-1, Math.min(1, (e.clientX - dragT.x0) / 90)); dragT.y = Math.max(-1, Math.min(1, (e.clientY - dragT.y0) / 90)); dragT.moved = Math.max(dragT.moved, Math.hypot(dragT.x, dragT.y)); });
      var up = function (e) { if (!dragT || e.pointerId !== dragT.id) return; var tap = dragT.moved < 0.06; dragT = null; if (tap && sensor === 'motion') { base = { b: raw.b, g: raw.g }; K.toast('Level set. This is flat now.'); } };
      c.cv.addEventListener('pointerup', up); c.cv.addEventListener('pointercancel', up); stopLoop = K.loop(frame); api.status('Tip the tray');
    }
    function hit(w) { // circle against one rectangle
      var nx = Math.max(w[0], Math.min(ball.x, w[0] + w[2])), ny = Math.max(w[1], Math.min(ball.y, w[1] + w[3])), dx = ball.x - nx, dy = ball.y - ny, d = Math.hypot(dx, dy);
      if (d < ball.r) { if (d < 1e-6) { dx = 0; dy = -1; d = 1; } var ux = dx / d, uy = dy / d, pen = ball.r - d; ball.x += ux * pen; ball.y += uy * pen; var vn = ball.vx * ux + ball.vy * uy; if (vn < 0) { ball.vx -= (1 + 0.35) * vn * ux; ball.vy -= (1 + 0.35) * vn * uy; if (-vn > cell * 1.5) { K.blip(220 + Math.random() * 60, 0.03, 'triangle', Math.min(1, -vn / (cell * 6))); } } }
    }
    function readTilt() {
      var live = sensor === 'motion' && performance.now() - gotAt < 1500;
      if (live) { tilt.x = Math.max(-1, Math.min(1, (raw.g - base.g) / 22)); tilt.y = Math.max(-1, Math.min(1, (raw.b - base.b) / 22)); }
      else if (dragT) { tilt.x = dragT.x; tilt.y = dragT.y; } else { tilt.x *= 0.9; tilt.y *= 0.9; }
      return live;
    }
    function step(dt) {
      if (won) { plop += dt; return; } var live = readTilt(), n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n, acc = cell * 22;
      for (var i = 0; i < n; i++) { ball.vx += tilt.x * acc * h; ball.vy += tilt.y * acc * h; var fr = Math.exp(-1.15 * h); ball.vx *= fr; ball.vy *= fr; var sp = Math.hypot(ball.vx, ball.vy), mx = cell * 11; if (sp > mx) { ball.vx *= mx / sp; ball.vy *= mx / sp; } ball.x += ball.vx * h; ball.y += ball.vy * h; for (var k = 0; k < WALLS.length; k++) hit(WALLS[k]); }
      for (var j = 0; j < holes.length; j++) { var o = holes[j]; if (Math.hypot(ball.x - o.x, ball.y - o.y) < o.r + ball.r * 0.2 && Math.hypot(ball.vx, ball.vy) < cell * 8) { drops++; ripple.push({ x: o.x, y: o.y, t: 0 }); K.thump(0.6, 140); K.blip(180, 0.2, 'triangle', 1); ball.x = ox + 0.5 * cell; ball.y = oy + 0.5 * cell; ball.vx = ball.vy = 0; api.status(drops + (drops === 1 ? ' drop' : ' drops')); break; } }
      if (Math.hypot(ball.x - goal.x, ball.y - goal.y) < cell * 0.3) win();
      var now = performance.now(); if (now - lastStatus > 400) { lastStatus = now; api.status(live ? 'tilt ' + (tilt.x * 22 | 0) + '° ' + (tilt.y * 22 | 0) + '°' + (drops ? '  ·  ' + drops + ' drops' : '') : 'drag to tip the tray' + (drops ? '  ·  ' + drops + ' drops' : '')); }
    }
    function win() {
      won = true; plop = 0; K.bump('played'); K.chime([392, 523.25, 659.25, 783.99, 1046.5], 0.16, 'sine'); K.thump(0.8, 120); api.status('Together!'); var stars = drops === 0 ? 3 : drops <= 3 ? 2 : 1;
      setTimeout(function () { K.card(host, { title: 'Together!', sub: drops ? 'Rolled home after ' + drops + ' drop' + (drops === 1 ? '' : 's') + '. Not one marble was harmed.' : 'Not a single drop. You steered as one.', stars: stars, color: '#F2C879', buttons: [{ label: 'New tray', pri: 1, fn: start }, { label: 'Change tray', fn: begin }, { label: 'Home', quiet: 1, fn: api.close }] }); }, 2000);
    }

    function frame(dt, t) { if (!t0) t0 = t; step(dt); draw(t); }
    function draw(t) {
      ctx.clearRect(0, 0, W, H); ctx.drawImage(tray, 0, 0, W, H);
      // the goal, a glowing bowl
      var pul = 1 + 0.06 * Math.sin(t * 3), gl = ctx.createRadialGradient(goal.x, goal.y, 2, goal.x, goal.y, cell * 0.9); gl.addColorStop(0, 'rgba(255,225,140,.95)'); gl.addColorStop(0.45, 'rgba(242,200,121,.35)'); gl.addColorStop(1, 'rgba(242,200,121,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(goal.x, goal.y, cell * 0.9 * pul, 0, TAU); ctx.fill();
      ctx.fillStyle = '#0a0b16'; ctx.beginPath(); ctx.arc(goal.x, goal.y, cell * 0.3, 0, TAU); ctx.fill(); ctx.strokeStyle = '#F2C879'; ctx.lineWidth = 3.5; ctx.stroke(); ctx.strokeStyle = 'rgba(138,106,46,.9)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(goal.x, goal.y, cell * 0.3 + 3, 0, TAU); ctx.stroke();
      holes.forEach(function (o) { var hg = ctx.createRadialGradient(o.x, o.y, 1, o.x, o.y, o.r * 1.3); hg.addColorStop(0, '#000'); hg.addColorStop(0.7, '#05060c'); hg.addColorStop(1, 'rgba(60,70,100,.6)'); ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(o.x, o.y, o.r * 1.15, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(o.x, o.y, o.r * 1.15, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.strokeStyle = 'rgba(190,205,235,.4)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(o.x, o.y, o.r * 1.18, Math.PI + 0.3, TAU - 0.3); ctx.stroke(); });
      ripple = ripple.filter(function (r) { r.t += 0.02; return r.t < 1; }); ripple.forEach(function (r) { ctx.strokeStyle = 'rgba(143,211,255,' + (1 - r.t) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(r.x, r.y, cell * 0.15 + r.t * cell * 0.6, 0, TAU); ctx.stroke(); });
      // walls, raised, with a shadow that leans away from the way the tray is tipped
      var sx = tilt.x * 3, sy = tilt.y * 3 + 2; ctx.fillStyle = 'rgba(0,0,0,.42)'; WALLS.forEach(function (w) { ctx.fillRect(w[0] + sx + 3, w[1] + sy + 4, w[2], w[3]); }); ctx.fillStyle = '#8a6a44'; WALLS.forEach(function (w) { ctx.fillRect(w[0], w[1] + 2.5, w[2], w[3]); }); ctx.fillStyle = '#e0c294'; WALLS.forEach(function (w) { ctx.fillRect(w[0], w[1], w[2], w[3]); }); ctx.fillStyle = 'rgba(255,255,255,.4)'; WALLS.forEach(function (w) { ctx.fillRect(w[0], w[1], w[2], Math.min(1.6, w[3])); }); ctx.fillStyle = 'rgba(90,55,20,.28)'; WALLS.forEach(function (w) { ctx.fillRect(w[0] + w[2] - Math.min(1.6, w[2]), w[1], Math.min(1.6, w[2]), w[3]); });
      // the marble
      var bx = ball.x, by = ball.y, br = ball.r * (won ? Math.max(0, 1 - plop * 1.3) : 1); if (won) { bx += (goal.x - bx) * Math.min(1, plop * 4); by += (goal.y - by) * Math.min(1, plop * 4); }
      if (br > 0.5) { ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(bx + tilt.x * 3 + 2, by + tilt.y * 3 + 3, br, br * 0.85, 0, 0, TAU); ctx.fill(); var mg = ctx.createRadialGradient(bx - br * 0.35, by - br * 0.4, 1, bx, by, br); mg.addColorStop(0, '#ffffff'); mg.addColorStop(0.25, '#cfe6ff'); mg.addColorStop(0.7, '#5b86c9'); mg.addColorStop(1, '#233a73'); ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.fill(); }
      if (won) { ctx.globalCompositeOperation = 'lighter'; for (var i = 0; i < 4; i++) { var rr = (plop * 120 + i * 40) % 200, al = Math.max(0, 1 - rr / 200); ctx.strokeStyle = 'rgba(255,225,140,' + al + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(goal.x, goal.y, rr, 0, TAU); ctx.stroke(); } ctx.globalCompositeOperation = 'source-over'; }
      // a little bubble level at the top: where you are tipping the tray
      var lx = W / 2, ly = 44, lr = 26; ctx.fillStyle = 'rgba(8,10,20,.8)'; ctx.beginPath(); ctx.arc(lx, ly, lr + 4, 0, TAU); ctx.fill(); ctx.strokeStyle = '#c9a257'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(lx, ly, lr + 4, 0, TAU); ctx.stroke(); ctx.strokeStyle = 'rgba(162,169,190,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(lx, ly, lr, 0, TAU); ctx.moveTo(lx - lr, ly); ctx.lineTo(lx + lr, ly); ctx.moveTo(lx, ly - lr); ctx.lineTo(lx, ly + lr); ctx.stroke(); ctx.fillStyle = '#F2C879'; ctx.beginPath(); ctx.arc(lx + tilt.x * lr * 0.8, ly + tilt.y * lr * 0.8, 6, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(162,169,190,.8)'; ctx.font = 'italic 13px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(sensor === 'motion' && performance.now() - gotAt < 1500 ? 'Tap the glass to set flat' : 'No motion sensor: drag to tip the tray', W / 2, H - 14);
    }
    begin();
    return { stop: function () { teardown(); if (offSensor) offSensor(); }, resize: function () { if (c && M) { layout(); WALLS = walls(); } },
      peek: function () { return { step: step, ball: function () { return ball; }, goal: function () { return goal; }, M: function () { return M; }, setTilt: function (x, y) { dragT = { id: -1, x: x, y: y, x0: 0, y0: 0, moved: 1 }; }, start: start, lv: function (k) { lv = LV[k]; }, WALLS: function () { return WALLS; }, won: function () { return won; }, holes: function () { return holes; } }; } };
  }

  root.CoupleTilt = { id: 'tilt', title: 'Tilt Together', blurb: 'Hold the phone between you and steer as one.', music: 'calm', make: make, maze: maze, far: far };
})(window);
