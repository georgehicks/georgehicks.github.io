/* Couple Games — Connect Four (Duel room). Seven columns, six rows. Tap a column to drop your disc; Rose is rose, Sky is sky. First to four in a row, any direction. The tally lives only in this session.
   Whoever lost starts the next game. A win rains discs down every column and offers a favour; a full board is "well matched". */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2, COLS = 7, ROWS = 6;

  function make(host, api) {
    var nm = api.names, c = K.canvas(host), ctx = c.ctx, W = 0, H = 0, cell = 40, bx = 0, by = 0, grid = null, turn = 'a', fall = null, over = false, win = null, tally = { a: 0, b: 0, d: 0 }, hover = -1, ps = [], boardImg = null, stop = null, t0 = 0, startSeat = 'a', cardT = 0;
    var COL = { a: [233, 120, 138], b: [143, 211, 255] };

    function lay() {
      c.size(); W = c.W; H = c.H; cell = Math.floor(Math.min((W - 24) / COLS, (H - 190) / (ROWS + 0.9))); bx = (W - cell * COLS) / 2; by = Math.max(110, (H - cell * ROWS) / 2 + 20);
      var d = c.d, b = document.createElement('canvas'); b.width = Math.round(W * d); b.height = Math.round(H * d); var g = b.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      var gr = g.createLinearGradient(0, by, 0, by + cell * ROWS); gr.addColorStop(0, '#2A3A78'); gr.addColorStop(1, '#1B2656'); g.fillStyle = gr; rr(g, bx - 8, by - 8, cell * COLS + 16, cell * ROWS + 22, 18); g.fill();
      g.globalCompositeOperation = 'destination-out'; for (var r = 0; r < ROWS; r++) for (var cc = 0; cc < COLS; cc++) { g.beginPath(); g.arc(bx + (cc + 0.5) * cell, by + (r + 0.5) * cell, cell * 0.4, 0, TAU); g.fill(); }
      g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; for (var r2 = 0; r2 < ROWS; r2++) for (var c2 = 0; c2 < COLS; c2++) { g.beginPath(); g.arc(bx + (c2 + 0.5) * cell, by + (r2 + 0.5) * cell, cell * 0.4, 0, TAU); g.stroke(); }
      g.fillStyle = '#10163a'; g.fillRect(bx - 4, by + cell * ROWS + 8, 14, 14); g.fillRect(bx + cell * COLS - 10, by + cell * ROWS + 8, 14, 14); boardImg = b;
    }
    function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function reset(first) { grid = []; for (var r = 0; r < ROWS; r++) { grid.push([]); for (var cc = 0; cc < COLS; cc++) grid[r].push(0); } turn = first; startSeat = first; fall = null; over = false; win = null; ps = []; cardT = 0; status(); }
    function status() { api.status(over ? '' : nm[turn].name + ' to drop'); }
    function lowest(col) { for (var r = ROWS - 1; r >= 0; r--) if (!grid[r][col]) return r; return -1; }
    function drop(col) {
      if (over || fall) return false; var r = lowest(col); if (r < 0) { K.blip(160, 0.1, 'square', 0.8); return false; }
      fall = { col: col, row: r, y: by - cell * 0.6, vy: 0, seat: turn, bounced: 0 }; K.tick(1); return true;
    }
    function settle() {
      var f = fall; grid[f.row][f.col] = f.seat === 'a' ? 1 : 2; fall = null; K.thump(0.5, 160);
      var line = check(f.row, f.col, grid[f.row][f.col]);
      if (line) { win = { seat: f.seat, cells: line }; over = true; tally[f.seat]++; finish(); return; }
      var full = grid[0].every(function (v) { return v; }); if (full) { over = true; tally.d++; finish(); return; }
      turn = turn === 'a' ? 'b' : 'a'; status();
    }
    function check(r, cc, v) {
      var dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
      for (var i = 0; i < dirs.length; i++) { var d = dirs[i], cells = [[r, cc]], k;
        for (k = 1; k < 4; k++) { var rr_ = r + d[0] * k, cc_ = cc + d[1] * k; if (rr_ < 0 || rr_ >= ROWS || cc_ < 0 || cc_ >= COLS || grid[rr_][cc_] !== v) break; cells.push([rr_, cc_]); }
        for (k = 1; k < 4; k++) { var r2 = r - d[0] * k, c2 = cc - d[1] * k; if (r2 < 0 || r2 >= ROWS || c2 < 0 || c2 >= COLS || grid[r2][c2] !== v) break; cells.push([r2, c2]); }
        if (cells.length >= 4) return cells; }
      return null;
    }
    function finish() {
      K.bump('played'); api.status(nm.a.name + ' ' + tally.a + '  ·  ' + tally.b + ' ' + nm.b.name);
      if (win) { for (var i = 0; i < 70; i++) ps.push({ x: bx + Math.random() * cell * COLS, y: by - Math.random() * 300, vy: 40 + Math.random() * 120, c: i % 3 === 0 ? [242, 200, 121] : COL[win.seat], r: cell * (0.12 + Math.random() * 0.2), a: Math.random() * TAU }); K.chime([523.25, 659.25, 783.99, 1046.5], 0.12, 'sine'); }
      else K.chime([392, 440], 0.2, 'triangle');
      var w = win && win.seat, loser = w ? (w === 'a' ? 'b' : 'a') : (startSeat === 'a' ? 'b' : 'a');
      setTimeout(function () {
        K.card(host, { title: w ? nm[w].name + ' wins!' : 'A draw', sub: w ? 'Four in a row. Tally: ' + nm.a.name + ' ' + tally.a + ', ' + nm.b.name + ' ' + tally.b + '.' : 'The board is full. You are well matched. Tally: ' + nm.a.name + ' ' + tally.a + ', ' + nm.b.name + ' ' + tally.b + '.', color: w ? 'rgb(' + COL[w] + ')' : '#F2C879',
          buttons: [w ? { label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, function () { reset(loser); }); } } : { label: 'Rematch', pri: 1, fn: function () { reset(loser); } }, w ? { label: 'Rematch', fn: function () { reset(loser); } } : { label: 'Home', quiet: 1, fn: api.close }, w ? { label: 'Home', quiet: 1, fn: api.close } : null].filter(Boolean) });
      }, win ? 1800 : 700);
    }

    function disc(x, y, seat, glow) {
      var col = COL[seat], g = ctx.createRadialGradient(x - cell * 0.12, y - cell * 0.12, 2, x, y, cell * 0.42); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.25, 'rgb(' + col + ')'); g.addColorStop(1, 'rgb(' + col.map(function (v) { return Math.round(v * 0.6); }) + ')');
      if (glow) { ctx.fillStyle = 'rgba(255,230,150,' + glow + ')'; ctx.beginPath(); ctx.arc(x, y, cell * 0.5, 0, TAU); ctx.fill(); } ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, cell * 0.38, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, cell * 0.27, 0, TAU); ctx.stroke();
    }
    function step(dt) {
      if (fall) { var f = fall, ty = by + (f.row + 0.5) * cell; f.vy += cell * 38 * dt; f.y += f.vy * dt; if (f.y >= ty) { f.y = ty; if (f.bounced < 1 && f.vy > cell * 4) { f.vy = -f.vy * 0.28; f.bounced++; K.thump(0.35, 180); } else { settle(); } } }
      ps = ps.filter(function (p) { p.y += p.vy * dt; p.vy += 300 * dt; p.a += dt * 3; return p.y < H + 40; });
    }
    function draw(t) {
      ctx.fillStyle = '#0A0C1C'; ctx.fillRect(0, 0, W, H); var bg = ctx.createRadialGradient(W / 2, H * 0.45, 20, W / 2, H * 0.45, Math.max(W, H) * 0.7); bg.addColorStop(0, '#1A1F44'); bg.addColorStop(1, '#080A18'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      // the two of you at the top, the one whose turn it is glowing
      ['a', 'b'].forEach(function (s, i) { var x = i ? W - 12 - 118 : 12, on = !over && turn === s, col = COL[s]; ctx.fillStyle = on ? 'rgba(' + col + ',.25)' : 'rgba(23,27,46,.9)'; rr(ctx, x, 56, 118, 40, 20); ctx.fill(); ctx.strokeStyle = 'rgba(' + col + ',' + (on ? 0.95 : 0.35) + ')'; ctx.lineWidth = on ? 2.5 : 1.5; ctx.stroke();
        ctx.fillStyle = 'rgb(' + col + ')'; ctx.beginPath(); ctx.arc(x + 20, 76, 9, 0, TAU); ctx.fill(); ctx.fillStyle = '#EDE8DC'; ctx.font = '600 14px -apple-system,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(nm[s].name, x + 36, 76); ctx.textAlign = 'right'; ctx.fillStyle = '#F2C879'; ctx.font = '600 16px Georgia,serif'; ctx.fillText(tally[s], x + 106, 76); });
      if (!over && !fall && hover >= 0 && lowest(hover) >= 0) { ctx.globalAlpha = 0.55; disc(bx + (hover + 0.5) * cell, by - cell * 0.55, turn); ctx.globalAlpha = 1; }
      for (var r = 0; r < ROWS; r++) for (var cc = 0; cc < COLS; cc++) { var v = grid[r][cc]; if (v) { var gl = 0; if (win && win.cells.some(function (q) { return q[0] === r && q[1] === cc; })) gl = 0.35 + 0.3 * Math.sin(t * 8); disc(bx + (cc + 0.5) * cell, by + (r + 0.5) * cell, v === 1 ? 'a' : 'b', gl); } }
      if (fall) disc(bx + (fall.col + 0.5) * cell, fall.y, fall.seat);
      ctx.drawImage(boardImg, 0, 0, W, H);
      ps.forEach(function (p) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = 'rgb(' + p.c + ')'; ctx.beginPath(); ctx.arc(0, 0, p.r, 0, TAU); ctx.fill(); ctx.restore(); });
      if (win) { var a = win.cells[0], b = win.cells[win.cells.length - 1]; ctx.strokeStyle = 'rgba(255,240,180,.9)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx + (a[1] + 0.5) * cell, by + (a[0] + 0.5) * cell); ctx.lineTo(bx + (b[1] + 0.5) * cell, by + (b[0] + 0.5) * cell); ctx.stroke(); }
    }
    c.cv.style.touchAction = 'none';
    function colAt(e) { var r = c.cv.getBoundingClientRect(), x = e.clientX - r.left - bx; return x < 0 || x >= cell * COLS ? -1 : Math.floor(x / cell); }
    c.cv.addEventListener('pointermove', function (e) { hover = colAt(e); }); c.cv.addEventListener('pointerleave', function () { hover = -1; });
    c.cv.addEventListener('pointerdown', function (e) { e.preventDefault(); hover = colAt(e); if (hover >= 0) drop(hover); });
    reset('a'); lay(); stop = K.loop(function (dt, t) { step(dt); draw(t); });
    return { stop: function () { if (stop) stop(); }, resize: function () { lay(); }, peek: function () { return { drop: drop, step: step, grid: function () { return grid; }, over: function () { return over; }, win: function () { return win; }, turn: function () { return turn; }, reset: reset, tally: function () { return tally; } }; } };
  }

  root.CoupleConnect = { id: 'connect4', title: 'Connect Four', blurb: 'Drop discs. Four in a row wins.', music: null, make: make };
})(window);
