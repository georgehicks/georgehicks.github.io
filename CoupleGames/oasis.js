/* Couple Games — Our Oasis. The home scene, drawn in code: dusk sky, dunes, a pond, three palms, a cabin, a fire, lanterns on a string.
   It only ever grows (no streaks, no decay): stars come with every question you talk through, lanterns hang for the first fourteen, and
   fireflies come with spins. The still parts are painted once into an offscreen canvas; the fire, fronds, stars and fireflies move on top. */
(function (root) {
  'use strict';
  var O = {};
  function seeded(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  O.mount = function (host, stats) {
    var K = root.CoupleKit, c = K.canvas(host), ctx = c.ctx, W = 0, H = 0, bg = null, stars = [], flies = [], stop = null, hz = 0, st = stats || {};

    function layout() {
      c.size(); W = c.W; H = c.H; hz = H * 0.56;
      var r = seeded(7), n = 60 + Math.min(((st.talked || 0) + (st.played || 0)) * 3, 100); stars = [];
      for (var i = 0; i < n; i++) stars.push({ x: r() * W, y: r() * hz * 0.92, r: 0.4 + r() * 1.1, p: r() * 6.28, gold: i >= 60 });
      var f = 5 + Math.min(Math.floor((st.spins || 0) / 3), 22); flies = [];
      for (var j = 0; j < f; j++) flies.push({ cx: W * (0.2 + r() * 0.6), cy: H * (0.68 + r() * 0.2), ax: 18 + r() * 50, ay: 8 + r() * 24, sp: 0.2 + r() * 0.4, ph: r() * 6.28 });
      paintStatic();
    }

    function paintStatic() {
      bg = document.createElement('canvas'); var d = c.d; bg.width = Math.round(W * d); bg.height = Math.round(H * d);
      var g = bg.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      var sky = g.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, '#060818'); sky.addColorStop(0.55, '#1B1F44'); sky.addColorStop(0.85, '#6A3F5E'); sky.addColorStop(1, '#E39A6A');
      g.fillStyle = sky; g.fillRect(0, 0, W, hz + 2);
      // moon: a gold disc with a sky-coloured bite taken out
      var mc = document.createElement('canvas'); mc.width = mc.height = 80; var m = mc.getContext('2d');
      m.fillStyle = '#F2C879'; m.beginPath(); m.arc(40, 40, 17, 0, 6.283); m.fill();
      m.globalCompositeOperation = 'destination-out'; m.beginPath(); m.arc(47, 35, 15, 0, 6.283); m.fill();
      var mg = g.createRadialGradient(W * 0.82, H * 0.16, 4, W * 0.82, H * 0.16, 46); mg.addColorStop(0, 'rgba(242,200,121,.18)'); mg.addColorStop(1, 'rgba(242,200,121,0)'); g.fillStyle = mg; g.fillRect(W * 0.82 - 46, H * 0.16 - 46, 92, 92);
      g.drawImage(mc, W * 0.82 - 40, H * 0.16 - 40);
      // dunes
      function dune(y0, amp, ph, col) { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (var x = 0; x <= W; x += 6) g.lineTo(x, y0 + Math.sin(x / W * 5 + ph) * amp + Math.sin(x / W * 11 + ph * 2) * amp * 0.3); g.lineTo(W, H); g.closePath(); g.fill(); }
      dune(hz - 6, 8, 0.6, '#3A2748'); dune(hz + 6, 10, 2.1, '#241A3C'); dune(hz + H * 0.1, 8, 4, '#171230');
      // pond, with the moon and sky in it
      var px = W * 0.5, py = H * 0.8, rx = W * 0.34, ry = H * 0.065;
      var pg = g.createLinearGradient(0, py - ry, 0, py + ry); pg.addColorStop(0, '#5A5E9A'); pg.addColorStop(1, '#1D2447');
      g.fillStyle = pg; g.beginPath(); g.ellipse(px, py, rx, ry, 0, 0, 6.283); g.fill();
      g.strokeStyle = 'rgba(242,200,121,.22)'; g.lineWidth = 1.2; for (var k = 0; k < 4; k++) { g.beginPath(); g.moveTo(px + rx * 0.4 - k * 6, py - ry * 0.4 + k * 4); g.lineTo(px + rx * 0.4 + k * 6 + 14, py - ry * 0.4 + k * 4); g.stroke(); }
      // foreground sand
      var fg = g.createLinearGradient(0, H * 0.86, 0, H); fg.addColorStop(0, 'rgba(10,8,22,0)'); fg.addColorStop(1, 'rgba(10,8,22,.9)'); g.fillStyle = fg; g.fillRect(0, H * 0.86, W, H * 0.14 + 1);
      // cabin
      var cx = W * 0.14, cy = H * 0.7; g.fillStyle = '#0B0A18'; g.fillRect(cx - 22, cy - 18, 44, 26); g.beginPath(); g.moveTo(cx - 28, cy - 17); g.lineTo(cx, cy - 36); g.lineTo(cx + 28, cy - 17); g.closePath(); g.fill();
      // logs for the fire
      var fx = W * 0.72, fy = H * 0.86; g.strokeStyle = '#2B1B12'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(fx - 14, fy + 4); g.lineTo(fx + 12, fy - 3); g.moveTo(fx - 12, fy - 3); g.lineTo(fx + 14, fy + 4); g.stroke();
    }

    var palms = [{ x: 0.3, h: 0.34, lean: -0.1 }, { x: 0.86, h: 0.4, lean: 0.12 }, { x: 0.56, h: 0.27, lean: 0.06 }];
    function palm(p, t, i) {
      var bx = W * p.x, by = H * (i === 2 ? 0.72 : 0.78), tx = bx + p.lean * H, ty = by - p.h * H;
      ctx.strokeStyle = '#0A0914'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + p.lean * H * 0.2, (by + ty) / 2, tx, ty); ctx.stroke();
      ctx.fillStyle = '#0A0914';
      for (var f = 0; f < 7; f++) {
        var a = -Math.PI * (0.05 + f / 6 * 0.9) + Math.sin(t * 0.8 + i + f) * 0.04, L = 38 + (f % 2) * 8, ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.8 + 12 + Math.abs(Math.cos(a)) * 10;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + Math.cos(a) * L * 0.55, ty + Math.sin(a) * L * 0.8 - 8, ex, ey); ctx.quadraticCurveTo(tx + Math.cos(a) * L * 0.5, ty + Math.sin(a) * L * 0.8 - 1, tx, ty + 1); ctx.fill();
      }
      return { x: tx, y: ty + 6 };
    }

    function frame(dt, t) {
      ctx.drawImage(bg, 0, 0, W, H);
      stars.forEach(function (s) { var a = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.9 + s.p)); ctx.fillStyle = s.gold ? 'rgba(242,200,121,' + a + ')' : 'rgba(237,232,220,' + a * 0.9 + ')'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill(); });
      var tops = palms.map(function (p, i) { return palm(p, t, i); });
      // lanterns on a string between the first two palms: one for each question talked through, up to fourteen
      var n = Math.min(st.talked || 0, 14), a = tops[0], b = tops[1];
      if (n) {
        ctx.strokeStyle = 'rgba(30,24,40,.9)'; ctx.lineWidth = 1.2; ctx.beginPath();
        for (var i = 0; i <= 24; i++) { var u = i / 24, x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u + Math.sin(u * Math.PI) * 26; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke();
        for (var k = 0; k < n; k++) {
          var v = (k + 1) / (n + 1), lx = a.x + (b.x - a.x) * v, ly = a.y + (b.y - a.y) * v + Math.sin(v * Math.PI) * 26 + Math.sin(t * 1.3 + k) * 1.2, fl = 0.8 + 0.2 * Math.sin(t * 3 + k * 2);
          var gl = ctx.createRadialGradient(lx, ly + 6, 1, lx, ly + 6, 18); gl.addColorStop(0, 'rgba(255,205,120,' + 0.55 * fl + ')'); gl.addColorStop(1, 'rgba(255,205,120,0)'); ctx.fillStyle = gl; ctx.fillRect(lx - 18, ly - 12, 36, 36);
          ctx.fillStyle = 'rgba(255,214,140,' + (0.85 * fl) + ')'; ctx.beginPath(); ctx.ellipse(lx, ly + 6, 3.2, 4.4, 0, 0, 6.283); ctx.fill();
        }
      }
      // the cabin window and the fire
      var cx = W * 0.14, cy = H * 0.7, ww = 0.75 + 0.25 * Math.sin(t * 5.1) * Math.sin(t * 2.3); ctx.fillStyle = 'rgba(255,196,110,' + ww + ')'; ctx.fillRect(cx - 5, cy - 9, 10, 9);
      var fx = W * 0.72, fy = H * 0.86, fh = 1 + 0.18 * Math.sin(t * 9) + 0.1 * Math.sin(t * 15.3);
      var halo = ctx.createRadialGradient(fx, fy - 6, 2, fx, fy - 6, 70); halo.addColorStop(0, 'rgba(255,170,80,.35)'); halo.addColorStop(1, 'rgba(255,170,80,0)'); ctx.fillStyle = halo; ctx.fillRect(fx - 70, fy - 76, 140, 140);
      [['#E8501F', 11, 26], ['#F2A33A', 8, 19], ['#FFE19A', 4.5, 11]].forEach(function (f, i) { ctx.fillStyle = f[0]; ctx.beginPath(); ctx.moveTo(fx - f[1], fy); ctx.quadraticCurveTo(fx - f[1] * 0.6 + Math.sin(t * 7 + i) * 2, fy - f[2] * fh * 0.6, fx + Math.sin(t * 8 + i) * 2, fy - f[2] * fh); ctx.quadraticCurveTo(fx + f[1] * 0.6 + Math.sin(t * 6 + i) * 2, fy - f[2] * fh * 0.6, fx + f[1], fy); ctx.closePath(); ctx.fill(); });
      // fireflies
      flies.forEach(function (f) {
        var x = f.cx + Math.sin(t * f.sp + f.ph) * f.ax, y = f.cy + Math.sin(t * f.sp * 1.7 + f.ph) * f.ay, al = 0.25 + 0.75 * Math.max(0, Math.sin(t * 1.4 + f.ph * 3));
        var g = ctx.createRadialGradient(x, y, 0, x, y, 7); g.addColorStop(0, 'rgba(210,255,170,' + al + ')'); g.addColorStop(1, 'rgba(210,255,170,0)'); ctx.fillStyle = g; ctx.fillRect(x - 7, y - 7, 14, 14);
      });
    }

    layout(); stop = K.loop(frame);
    return { stop: function () { if (stop) stop(); stop = null; }, resize: layout, refresh: function (s) { st = s || st; layout(); } };
  };
  root.CoupleOasis = O;
})(window);
