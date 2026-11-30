/* Couple Games — Connect Four (Duel room), rebuilt. Seven columns, six rows. Tap a column to drop your disc; Rose is rose, Sky is sky. First to four in a row, any direction. The tally lives only in this session.
   Two ways to play: Classic, and Pop Out, where each of you may, ONCE, pop the bottom disc of your own colour out of any column instead of dropping a new one: everything above it falls one place, which can build your line,
   break theirs, or hand them a win (if the fall makes both lines, you drew). Whoever lost starts the next game. A win rains discs down every column and offers a favour. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2, COLS = 7, ROWS = 6;
  var COL = { a: [233, 120, 138], b: [143, 211, 255] };

  function make(host, api) {
    var nm = api.names, c = K.canvas(host), ctx = c.ctx, W = 0, H = 0, cell = 40, bx = 0, by = 0, grid = null, turn = 'a', fall = null, over = false, win = null, tally = { a: 0, b: 0, d: 0 }, hover = -1, ps = [], boardImg = null, roomImg = null, stop = null, startSeat = 'a', pops = { a: 1, b: 1 }, popMode = false, mode = 'classic', offs = null, lastMove = null, tt = 0, shine = 0;

    function lay() {
      c.size(); W = c.W; H = c.H; cell = Math.floor(Math.min((W - 24) / COLS, (H - 200) / (ROWS + 0.9))); bx = (W - cell * COLS) / 2; by = Math.max(118, (H - cell * ROWS) / 2 + 24);
      var d = c.d, r = document.createElement('canvas'); r.width = Math.round(W * d); r.height = Math.round(H * d); var rg = r.getContext('2d'); rg.setTransform(d, 0, 0, d, 0, 0);
      rg.fillStyle = '#16101a'; rg.fillRect(0, 0, W, H); for (var x = 0; x < W; x += 30) { rg.fillStyle = (x / 30) % 2 ? 'rgba(255,200,140,.03)' : 'rgba(0,0,0,.18)'; rg.fillRect(x, 0, 30, H); } var lg = rg.createRadialGradient(W / 2, by + cell * 2, 30, W / 2, by + cell * 2, Math.max(W, H) * 0.75); lg.addColorStop(0, 'rgba(255,214,150,.26)'); lg.addColorStop(1, 'rgba(0,0,0,.55)'); rg.fillStyle = lg; rg.fillRect(0, 0, W, H);
      rg.fillStyle = '#3a2618'; rg.fillRect(0, by + cell * ROWS + 26, W, H); rg.fillStyle = 'rgba(255,255,255,.07)'; rg.fillRect(0, by + cell * ROWS + 26, W, 3); roomImg = r;
      var b = document.createElement('canvas'); b.width = Math.round(W * d); b.height = Math.round(H * d); var g = b.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, bx - 6, by - 4, cell * COLS + 22, cell * ROWS + 30, 20); g.fill();
      var gr = g.createLinearGradient(0, by, 0, by + cell * ROWS); gr.addColorStop(0, '#3050a8'); gr.addColorStop(0.5, '#243a84'); gr.addColorStop(1, '#1a2a66'); g.fillStyle = gr; rr(g, bx - 9, by - 9, cell * COLS + 18, cell * ROWS + 22, 18); g.fill();
      g.globalCompositeOperation = 'destination-out'; for (var rw = 0; rw < ROWS; rw++) for (var cc = 0; cc < COLS; cc++) { g.beginPath(); g.arc(bx + (cc + 0.5) * cell, by + (rw + 0.5) * cell, cell * 0.4, 0, TAU); g.fill(); }
      g.globalCompositeOperation = 'source-over'; var shn = g.createLinearGradient(bx, by, bx + cell * COLS, by + cell * ROWS); shn.addColorStop(0, 'rgba(255,255,255,.22)'); shn.addColorStop(0.3, 'rgba(255,255,255,0)'); shn.addColorStop(0.8, 'rgba(255,255,255,0)'); shn.addColorStop(1, 'rgba(255,255,255,.08)'); g.fillStyle = shn; rr(g, bx - 9, by - 9, cell * COLS + 18, cell * ROWS + 22, 18); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; for (var r2 = 0; r2 < ROWS; r2++) for (var c2 = 0; c2 < COLS; c2++) { g.beginPath(); g.arc(bx + (c2 + 0.5) * cell, by + (r2 + 0.5) * cell, cell * 0.4, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(bx + (c2 + 0.5) * cell, by + (r2 + 0.5) * cell, cell * 0.43, 0.3, 2.6); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.18)'; }
      g.fillStyle = '#111634'; g.fillRect(bx - 4, by + cell * ROWS + 12, 16, 16); g.fillRect(bx + cell * COLS - 10, by + cell * ROWS + 12, 16, 16); boardImg = b;
    }
    function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function reset(first) { grid = []; offs = []; for (var r = 0; r < ROWS; r++) { grid.push([]); offs.push([]); for (var cc = 0; cc < COLS; cc++) { grid[r].push(0); offs[r].push(0); } } turn = first; startSeat = first; fall = null; over = false; win = null; ps = []; pops = { a: 1, b: 1 }; popMode = false; lastMove = null; status(); }
    function status() { api.status(over ? '' : nm[turn].name + (popMode ? ' to pop' : ' to drop')); if (api.faceSeat) api.faceSeat(over ? (win ? win.seat : null) : turn); }
    function lowest(col) { for (var r = ROWS - 1; r >= 0; r--) if (!grid[r][col]) return r; return -1; }
    function drop(col) {
      if (over || fall) return false; if (popMode) return pop(col); var r = lowest(col); if (r < 0) { K.blip(160, 0.1, 'square', 0.8); return false; }
      fall = { col: col, row: r, y: by - cell * 0.6, vy: 0, seat: turn, bounced: 0 }; K.tick(1); return true;
    }
    function pop(col) {
      var v = turn === 'a' ? 1 : 2; if (grid[ROWS - 1][col] !== v || pops[turn] < 1) { K.blip(160, 0.1, 'square', 0.8); return false; }
      pops[turn]--; popMode = false; K.chime([392, 587.33], 0.08, 'triangle'); K.thump(0.6, 140); for (var i = 0; i < 14; i++) ps.push({ x: bx + (col + 0.5) * cell, y: by + (ROWS - 0.5) * cell, vx: (Math.random() - 0.5) * 220, vy: 60 + Math.random() * 180, c: COL[turn], r: cell * 0.08, a: 0, pop: 1, l: 1.2 });
      for (var r = ROWS - 1; r > 0; r--) { grid[r][col] = grid[r - 1][col]; offs[r][col] = grid[r][col] ? -cell : 0; } grid[0][col] = 0; offs[0][col] = 0; lastMove = { r: ROWS - 1, c: col, pop: 1 };
      var a = lines(1), b = lines(2); if (a || b) { if (a && b) { over = true; tally.d++; finish(); return true; } var wseat = a ? 'a' : 'b'; win = { seat: wseat, cells: (a || b) }; over = true; tally[wseat]++; finish(); return true; }
      if (grid[0].every(function (v) { return v; })) { over = true; tally.d++; finish(); return true; } turn = turn === 'a' ? 'b' : 'a'; status(); return true;
    }
    function lines(v) { var dirs = [[0, 1], [1, 0], [1, 1], [1, -1]]; for (var r = 0; r < ROWS; r++) for (var cc = 0; cc < COLS; cc++) { if (grid[r][cc] !== v) continue; for (var i = 0; i < 4; i++) { var d = dirs[i], cells = [[r, cc]]; for (var k = 1; k < 4; k++) { var r2 = r + d[0] * k, c2 = cc + d[1] * k; if (r2 < 0 || r2 >= ROWS || c2 < 0 || c2 >= COLS || grid[r2][c2] !== v) break; cells.push([r2, c2]); } if (cells.length === 4) return cells; } } return null; }
    function settle() {
      var f = fall; grid[f.row][f.col] = f.seat === 'a' ? 1 : 2; fall = null; K.thump(0.5, 160); lastMove = { r: f.row, c: f.col }; shine = 1;
      var line = lines(f.seat === 'a' ? 1 : 2); if (line) { win = { seat: f.seat, cells: line }; over = true; tally[f.seat]++; finish(); return; }
      if (grid[0].every(function (v) { return v; })) { over = true; tally.d++; finish(); return; } turn = turn === 'a' ? 'b' : 'a'; popMode = false; status();
    }
    function finish() {
      K.bump('played'); api.status(nm.a.name + ' ' + tally.a + '  ·  ' + tally.b + ' ' + nm.b.name);
      if (win) { for (var i = 0; i < 80; i++) ps.push({ x: bx + Math.random() * cell * COLS, y: by - Math.random() * 300, vy: 40 + Math.random() * 120, vx: (Math.random() - 0.5) * 40, c: i % 3 === 0 ? [242, 200, 121] : COL[win.seat], r: cell * (0.12 + Math.random() * 0.2), a: Math.random() * TAU, l: 9 }); K.chime([523.25, 659.25, 783.99, 1046.5], 0.12, 'sine'); }
      else K.chime([392, 440], 0.2, 'triangle');
      var w = win && win.seat, loser = w ? (w === 'a' ? 'b' : 'a') : (startSeat === 'a' ? 'b' : 'a');
      setTimeout(function () {
        K.card(host, { title: w ? nm[w].name + ' wins!' : 'A draw', sub: w ? 'Four in a row. Tally: ' + nm.a.name + ' ' + tally.a + ', ' + nm.b.name + ' ' + tally.b + '.' : 'A full board, or a pop that built both lines. You are well matched. Tally: ' + nm.a.name + ' ' + tally.a + ', ' + nm.b.name + ' ' + tally.b + '.', color: w ? 'rgb(' + COL[w] + ')' : '#F2C879',
          buttons: [w ? { label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, function () { reset(loser); }); } } : { label: 'Rematch', pri: 1, fn: function () { reset(loser); } }, w ? { label: 'Rematch', fn: function () { reset(loser); } } : { label: 'Change mode', fn: menu }, { label: 'Home', quiet: 1, fn: api.close }] });
      }, win ? 1900 : 700);
    }

    function disc(x, y, seat, glow, sc) {
      var col = COL[seat], R0 = cell * 0.385 * (sc || 1), g = ctx.createRadialGradient(x - cell * 0.12, y - cell * 0.14, 2, x, y, R0 * 1.05); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.22, 'rgb(' + col.map(function (v) { return Math.min(255, v + 30); }) + ')'); g.addColorStop(0.7, 'rgb(' + col + ')'); g.addColorStop(1, 'rgb(' + col.map(function (v) { return Math.round(v * 0.5); }) + ')');
      if (glow) { ctx.fillStyle = 'rgba(255,230,150,' + glow + ')'; ctx.beginPath(); ctx.arc(x, y, R0 * 1.3, 0, TAU); ctx.fill(); }
      ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.arc(x + 2, y + 3, R0, 0, TAU); ctx.fill(); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, R0 * 0.7, 0, TAU); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.arc(x, y, R0 * 0.7, 3.6, 5.2); ctx.stroke();
    }
    function step(dt) {
      tt += dt; shine = Math.max(0, shine - dt * 2);
      if (fall) { var f = fall, ty = by + (f.row + 0.5) * cell; f.vy += cell * 38 * dt; f.y += f.vy * dt; if (f.y >= ty) { f.y = ty; if (f.bounced < 1 && f.vy > cell * 4) { f.vy = -f.vy * 0.28; f.bounced++; K.thump(0.35, 180); } else settle(); } }
      for (var r = 0; r < ROWS; r++) for (var cc = 0; cc < COLS; cc++) if (offs[r][cc] < 0) offs[r][cc] = Math.min(0, offs[r][cc] + cell * 6 * dt);
      ps = ps.filter(function (p) { p.y += p.vy * dt; p.x += (p.vx || 0) * dt; p.vy += 300 * dt; p.a += dt * 3; return p.y < H + 40; });
    }
    function draw(t) {
      ctx.drawImage(roomImg, 0, 0, W, H);
      ['a', 'b'].forEach(function (s, i) { var x = i ? W - 12 - 132 : 12, on = !over && turn === s, col = COL[s]; ctx.fillStyle = on ? 'rgba(' + col + ',.25)' : 'rgba(23,27,46,.9)'; rr(ctx, x, 56, 132, 40, 20); ctx.fill(); ctx.strokeStyle = 'rgba(' + col + ',' + (on ? 0.95 : 0.35) + ')'; ctx.lineWidth = on ? 2.5 : 1.5; ctx.stroke();
        ctx.fillStyle = 'rgb(' + col + ')'; ctx.beginPath(); ctx.arc(x + 20, 76, 9, 0, TAU); ctx.fill(); ctx.fillStyle = '#EDE8DC'; ctx.font = '600 14px -apple-system,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(nm[s].name, x + 36, 76); ctx.textAlign = 'right'; ctx.fillStyle = '#F2C879'; ctx.font = '600 16px Georgia,serif'; ctx.fillText(tally[s], x + 120, 76);
        if (mode === 'pop') { var avail = pops[s] > 0, pm = on && popMode; ctx.fillStyle = pm ? 'rgba(' + col + ',.95)' : avail ? 'rgba(14,17,32,.85)' : 'rgba(14,17,32,.4)'; rr(ctx, x + (i ? 0 : 0), 100, 60, 24, 12); ctx.fill(); ctx.strokeStyle = avail ? 'rgb(' + col + ')' : 'rgba(255,255,255,.2)'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.fillStyle = pm ? '#10121c' : avail ? 'rgb(' + col + ')' : 'rgba(255,255,255,.3)'; ctx.font = '700 11px -apple-system,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(avail ? (pm ? 'POPPING' : 'POP ×1') : 'POPPED', x + 30, 112); } });
      ctx.textBaseline = 'alphabetic';
      if (!over && !fall && hover >= 0 && (popMode ? true : lowest(hover) >= 0)) { var gx = bx + (hover + 0.5) * cell, bm = ctx.createLinearGradient(0, by - cell, 0, by + cell * ROWS); bm.addColorStop(0, 'rgba(' + COL[turn] + ',.0)'); bm.addColorStop(1, 'rgba(' + COL[turn] + ',.14)'); ctx.fillStyle = bm; ctx.fillRect(gx - cell / 2, by - cell, cell, cell * (ROWS + 1)); ctx.globalAlpha = 0.6; disc(gx, by - cell * 0.55, turn); ctx.globalAlpha = 1; }
      if (!over && popMode) for (var cc0 = 0; cc0 < COLS; cc0++) if (grid[ROWS - 1][cc0] === (turn === 'a' ? 1 : 2)) { ctx.strokeStyle = 'rgba(' + COL[turn] + ',' + (0.5 + 0.4 * Math.sin(t * 6)) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bx + (cc0 + 0.5) * cell, by + (ROWS - 0.5) * cell, cell * 0.46, 0, TAU); ctx.stroke(); }
      for (var r = 0; r < ROWS; r++) for (var cc = 0; cc < COLS; cc++) { var v = grid[r][cc]; if (v) { var gl = 0; if (win && win.cells.some(function (q) { return q[0] === r && q[1] === cc; })) gl = 0.35 + 0.3 * Math.sin(t * 8); disc(bx + (cc + 0.5) * cell, by + (r + 0.5) * cell + offs[r][cc], v === 1 ? 'a' : 'b', gl); } }
      if (fall) { var tr = ctx.createLinearGradient(0, fall.y - cell * 1.4, 0, fall.y); tr.addColorStop(0, 'rgba(' + COL[fall.seat] + ',0)'); tr.addColorStop(1, 'rgba(' + COL[fall.seat] + ',.35)'); ctx.fillStyle = tr; ctx.fillRect(bx + (fall.col + 0.5) * cell - cell * 0.3, fall.y - cell * 1.4, cell * 0.6, cell * 1.4); disc(bx + (fall.col + 0.5) * cell, fall.y, fall.seat); }
      ctx.drawImage(boardImg, 0, 0, W, H);
      if (lastMove && !over) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.35 + 0.25 * Math.sin(t * 4)) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx + (lastMove.c + 0.5) * cell, by + (lastMove.r + 0.5) * cell, cell * 0.43, 0, TAU); ctx.stroke(); }
      ps.forEach(function (p) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = 'rgb(' + p.c + ')'; ctx.beginPath(); ctx.arc(0, 0, p.r, 0, TAU); ctx.fill(); ctx.restore(); });
      if (win) { var a = win.cells[0], b = win.cells[win.cells.length - 1]; ctx.strokeStyle = 'rgba(255,240,180,.95)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx + (a[1] + 0.5) * cell, by + (a[0] + 0.5) * cell); ctx.lineTo(bx + (b[1] + 0.5) * cell, by + (b[0] + 0.5) * cell); ctx.stroke(); ctx.fillStyle = 'rgba(255,240,180,' + 0.5 * Math.abs(Math.sin(t * 5)) + ')'; ctx.fillRect(0, 0, W, 0); }
      if (!over && !fall && mode === 'classic' && !lastMove) { ctx.fillStyle = 'rgba(237,232,220,.8)'; ctx.font = 'italic ' + 15 + 'px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(nm[turn].name + ': tap a column', W / 2, by + cell * ROWS + 58); }
      if (!over && !fall && mode === 'pop' && !popMode && pops[turn] > 0) { ctx.fillStyle = 'rgba(237,232,220,.75)'; ctx.font = 'italic 14px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText('Tap POP, then a column with your colour at the bottom', W / 2, by + cell * ROWS + 58); }
    }
    c.cv.style.touchAction = 'none';
    function loc(e) { var r = c.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return api.flipped ? { x: c.W - x, y: c.H - y } : { x: x, y: y }; }
    function colAt(e) { var x = loc(e).x - bx; return x < 0 || x >= cell * COLS ? -1 : Math.floor(x / cell); }
    c.cv.addEventListener('pointermove', function (e) { hover = colAt(e); }); c.cv.addEventListener('pointerleave', function () { hover = -1; });
    c.cv.addEventListener('pointerdown', function (e) {
      e.preventDefault(); if (api.busy && api.busy()) return; var lc = loc(e), x = lc.x, y = lc.y;
      if (mode === 'pop' && !over && y > 96 && y < 128) { var side = x < W / 2 ? 'a' : 'b'; if (side === turn && pops[turn] > 0 && !fall) { popMode = !popMode; K.tick(1); status(); } return; }
      hover = colAt(e); if (hover >= 0) drop(hover);
    });
    function menu() { if (api.faceSeat) api.faceSeat(null); host.innerHTML = ''; var last = K.get('c4.mode', 'classic'); host.appendChild(c.cv); K.picker(host, { title: 'Connect Four', sub: 'Four in a row wins.', opts: [{ id: 'classic', title: 'Classic' + (last === 'classic' ? '  ·  last time' : ''), sub: 'Drop discs. Four in a row.' }, { id: 'pop', title: 'Pop Out' + (last === 'pop' ? '  ·  last time' : ''), sub: 'Once each, pop the bottom disc of your colour out of a column. Everything above falls.' }] }, function (id) { mode = id; K.set('c4.mode', id); reset(Math.random() < 0.5 ? 'a' : 'b'); }); }
    lay(); reset('a'); stop = K.loop(function (dt, t) { step(dt); draw(t); }); menu();
    return { stop: function () { if (stop) stop(); }, resize: function () { lay(); }, peek: function () { return { drop: drop, step: step, grid: function () { return grid; }, over: function () { return over; }, win: function () { return win; }, turn: function () { return turn; }, reset: reset, tally: function () { return tally; }, setMode: function (m) { mode = m; }, setPop: function (v) { popMode = v; }, pops: function () { return pops; } }; } };
  }

  root.CoupleConnect = { id: 'connect4', title: 'Connect Four', blurb: 'Classic, or Pop Out for a bit of strategy.', music: null, make: make,
    how: ['Take turns tapping a column to drop your disc. <b>Four in a row</b> wins, in any direction.', '<b>Pop Out:</b> once each, tap your POP chip, then a column whose bottom disc is your colour. It pops out and everything above falls one place. Useful, and risky.', 'Whoever lost starts the next game. The winner can claim a favour.'] };
})(window);
