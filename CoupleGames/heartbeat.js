/* Couple Games — Heartbeat. Each of you holds a thumb on your own light. Your two pulses start at different speeds; while you both hold, they slowly pull toward each other until they beat as one.
   Then, looking at each other and not the screen, you let go together. How close your two releases are is the result: never a loss, only how together you were. About a minute.
   Rose is the left light, Sky the right; each pulse is a lub-dub. Needs both thumbs down; lifting early just lets the pulses drift apart again. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, TAU = Math.PI * 2;
  function wrap(a) { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; }
  function beat(p) { // lub-dub: two soft bumps in one cycle, p in 0..1
    var a = Math.exp(-Math.pow((p - 0.05) * 9, 2)), b = 0.6 * Math.exp(-Math.pow((p - 0.27) * 10, 2)); return a + b;
  }

  function make(host, api) {
    var nm = api.names, c = K.canvas(host), ctx = c.ctx, W = 0, H = 0, stop = null, resultCard = null;
    var P = { a: null, b: null }, ph = { a: 0, b: 2.4 }, wn = { a: 2 * Math.PI * 56 / 60, b: 2 * Math.PI * 76 / 60 };
    var held = { a: false, b: false }, bothT = 0, syncT = 0, synced = false, rel = { a: 0, b: 0 }, state = 'wait', msg = '', msgT = 0, rings = [], flash = 0, lastBeat = { a: 0, b: 0 }, burst = null, t0 = 0;
    var sp = [];

    function lay() { c.size(); W = c.W; H = c.H; P.a = { x: W * 0.25, y: H * 0.5, r: Math.min(W * 0.2, H * 0.17) }; P.b = { x: W * 0.75, y: H * 0.5, r: P.a.r }; }
    lay();

    K.seats(c.cv, function (seat, type, x, y) {
      if (state === 'done') return;
      if (type === 'down') { held[seat] = true; rel[seat] = 0; if (state === 'wait' || state === 'fail') { state = 'hold'; msg = ''; } K.tick(0.8); }
      else if (type === 'up') {
        held[seat] = false; var now = performance.now(); rel[seat] = now;
        if (state === 'hold' || state === 'sync') {
          var o = seat === 'a' ? 'b' : 'a';
          if (synced) { // a release while in step: wait a moment for the other
            if (!held[o] && rel[o] && Math.abs(now - rel[o]) < 1500) result(Math.abs(now - rel[o]));
            else if (!held[o]) { /* both up but the other lifted long ago */ fail('One of you lifted early. Hold again.'); }
            else setTimeout(function () { if (state === 'sync' && held[o] && !held[seat]) fail('You let go alone. Try again, together.'); }, 1500);
          } else if (!held[o]) { state = 'wait'; bothT = 0; syncT = 0; msg = 'Hold your light. Both of you.'; }
        }
      }
    });
    function fail(t) { state = 'fail'; synced = false; bothT = 0; syncT = 0; msg = t; msgT = performance.now(); rel = { a: 0, b: 0 }; K.blip(260, 0.22, 'triangle', 1.2); }
    function result(ms) {
      state = 'done'; var stars = ms < 130 ? 3 : ms < 330 ? 2 : 1, line = ms < 130 ? 'One heart.' : ms < 330 ? 'Together.' : 'Close. Nearly.'; K.bump('played'); api.status(Math.round(ms) + ' ms apart');
      burst = { t: 0, k: stars / 3 }; K.thump(1, 80); setTimeout(function () { K.thump(0.8, 100); }, 180); K.chime(stars === 3 ? [392, 523.25, 659.25, 783.99, 1046.5] : [440, 587.33, 739.99], 0.16, 'sine');
      setTimeout(function () {
        resultCard = K.card(host, { title: line, sub: 'You let go ' + Math.round(ms) + ' milliseconds apart. ' + (stars === 3 ? 'That’s one heartbeat.' : 'Look at each other and say the first thing that comes.'), stars: stars, color: '#F2C879',
          buttons: [{ label: 'Again', pri: 1, fn: reset }, { label: 'Home', quiet: 1, fn: api.close }] });
      }, 2600);
    }
    function reset() { state = 'wait'; held = { a: false, b: false }; bothT = 0; syncT = 0; synced = false; rel = { a: 0, b: 0 }; burst = null; msg = ''; ph = { a: Math.random() * TAU, b: Math.random() * TAU }; api.status('Hold your light'); }

    function pulse(seat, amt, hot) {
      var p = P[seat], col = seat === 'a' ? [233, 120, 138] : [143, 211, 255], rr = p.r * (1 + amt * 0.32);
      var g = ctx.createRadialGradient(p.x, p.y, rr * 0.2, p.x, p.y, rr * 2.4); g.addColorStop(0, 'rgba(' + col + ',' + (0.35 + amt * 0.4 + (hot ? 0.15 : 0)) + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, rr * 2.4, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(' + col + ',' + (held[seat] ? 0.95 : 0.55) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, rr * 0.82, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,240,220,' + (held[seat] ? 0.9 : 0.35) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, rr * 0.82, 0, TAU); ctx.stroke();
    }

    var tr = { a: [], b: [] }, TRN = 200, stars = null, tacc = 0;
    function frame(dt, t) {
      if (!t0) t0 = t; var both = held.a && held.b && (state === 'hold' || state === 'sync');
      // coupling grows the longer you both hold; one thumb alone slows its own light a little (a held breath)
      if (both) bothT = Math.min(8, bothT + dt); else bothT = Math.max(0, bothT - dt * 1.5);
      // two pulls: the phases attract (so they meet), and the two natural speeds ease towards one shared speed (so they meet at zero, not at a fixed offset)
      var k = both ? Math.min(2.6, bothT * 0.45) : 0, d = wrap(ph.b - ph.a), pull = both ? Math.min(1, bothT / 4.5) : 0, mw = (wn.a + wn.b) / 2;
      ph.a += (wn.a + (mw - wn.a) * pull + k * Math.sin(d)) * dt; ph.b += (wn.b + (mw - wn.b) * pull - k * Math.sin(d)) * dt;
      if (state === 'done') { var m = (ph.a + ph.b) / 2; ph.a = ph.b = m + 6.4 * dt; }
      var dd = Math.abs(wrap(ph.b - ph.a));
      if (both && dd < 0.22) syncT += dt; else if (!both || dd > 0.5) syncT = Math.max(0, syncT - dt * 2);
      if (state === 'hold' && syncT > 1.6) { state = 'sync'; synced = true; msg = 'In step. Look at each other. Let go together.'; K.chime([523.25, 783.99], 0.2, 'sine'); }
      if ((state === 'sync') && (!held.a && !held.b) && !synced) state = 'wait';
      // lub-dub sounds and rings
      ['a', 'b'].forEach(function (s) { var cyc = Math.floor(ph[s] / TAU); if (cyc !== lastBeat[s]) { lastBeat[s] = cyc; K.thump(synced || state === 'done' ? 0.7 : 0.35, s === 'a' ? 80 : 100); rings.push({ s: s, r: P[s].r, a: 0.5 }); } });
      ctx.fillStyle = '#080A18'; ctx.fillRect(0, 0, W, H);
      var bg = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, Math.max(W, H) * 0.7); bg.addColorStop(0, synced || state === 'done' ? '#2A2038' : '#161A34'); bg.addColorStop(1, '#080A18'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      // the thread between your two lights, thicker as you draw together
      var th = Math.min(1, bothT / 5); if (th > 0.02 || synced) { ctx.globalCompositeOperation = 'lighter'; var gr = ctx.createLinearGradient(P.a.x, 0, P.b.x, 0); gr.addColorStop(0, 'rgba(233,120,138,' + th + ')'); gr.addColorStop(0.5, 'rgba(255,225,150,' + th + ')'); gr.addColorStop(1, 'rgba(143,211,255,' + th + ')'); ctx.strokeStyle = gr; ctx.lineWidth = 2 + th * 10 * (0.6 + 0.4 * Math.sin(t * 3)); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(P.a.x + P.a.r, P.a.y); ctx.lineTo(P.b.x - P.b.r, P.b.y); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
      rings = rings.filter(function (r) { r.r += dt * 120; r.a -= dt * 0.55; return r.a > 0; });
      rings.forEach(function (r) { var p = P[r.s]; ctx.strokeStyle = (r.s === 'a' ? 'rgba(233,120,138,' : 'rgba(143,211,255,') + r.a + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, r.r, 0, TAU); ctx.stroke(); });
      if (!stars) { stars = []; for (var si = 0; si < 70; si++) stars.push([Math.random(), Math.random(), 0.4 + Math.random() * 1.2, Math.random() * 6]); }
      stars.forEach(function (q) { ctx.fillStyle = 'rgba(237,232,220,' + (0.12 + 0.18 * Math.sin(t * 0.8 + q[3])) + ')'; ctx.beginPath(); ctx.arc(q[0] * W, q[1] * H, q[2], 0, TAU); ctx.fill(); });
      // two live pulse traces that slide together into one gold line as you fall into step
      tacc = Math.min(0.2, tacc + dt); while (tacc >= 1 / 60) { tacc -= 1 / 60; ['a', 'b'].forEach(function (s2) { var arr = tr[s2]; arr.push(beat(mod1(ph[s2] / TAU))); if (arr.length > TRN) arr.shift(); }); }
      var close = state === 'done' ? 1 : Math.max(0, 1 - dd / Math.PI), baseY = H * 0.74, x0 = W * 0.08, x1 = W * 0.92;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ['a', 'b'].forEach(function (s2, idx) { var arr = tr[s2], y0 = baseY + (idx ? 1 : -1) * 18 * (1 - close) * (1 - close), col = close > 0.93 ? '255,225,150' : s2 === 'a' ? '233,120,138' : '143,211,255';
        ctx.strokeStyle = 'rgba(' + col + ',' + (0.22 + 0.5 * (held[s2] ? 1 : 0.4)) + ')'; ctx.lineWidth = 2.2; ctx.shadowColor = 'rgb(' + col + ')'; ctx.shadowBlur = 8; ctx.beginPath(); arr.forEach(function (v, i) { var x = x0 + (i / TRN) * (x1 - x0), y = y0 - v * 46; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke(); ctx.shadowBlur = 0;
        if (arr.length) { var lx = x1, ly = y0 - arr[arr.length - 1] * 46; ctx.fillStyle = 'rgb(' + col + ')'; ctx.beginPath(); ctx.arc(lx, ly, 4, 0, TAU); ctx.fill(); } });
      if (state !== 'done') { pulse('a', beat(mod1(ph.a / TAU)), held.a); pulse('b', beat(mod1(ph.b / TAU)), held.b); }
      else if (burst) { // the two lights come together into one gold heart that keeps beating
        burst.t += dt; var f = Math.min(1, burst.t / 1.2), cx = P.a.x + (W / 2 - P.a.x) * f, cx2 = P.b.x + (W / 2 - P.b.x) * f, amt = beat(mod1(ph.a / TAU));
        P.a.x = cx; P.b.x = cx2; ctx.globalCompositeOperation = 'lighter'; pulse('a', amt, 1); pulse('b', amt, 1);
        var big = 60 + burst.k * 160, al = Math.max(0, 1 - burst.t / 3); var gl = ctx.createRadialGradient(W / 2, H / 2, 4, W / 2, H / 2, big * (0.5 + f)); gl.addColorStop(0, 'rgba(255,236,170,' + 0.8 * al + ')'); gl.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(W / 2, H / 2, big * (0.5 + f), 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
        if (!sp.length) for (var i = 0; i < 60; i++) sp.push({ a: Math.random() * TAU, v: 60 + Math.random() * 220, c: i % 3 });
        sp.forEach(function (s) { var x = W / 2 + Math.cos(s.a) * s.v * burst.t, y = H / 2 + Math.sin(s.a) * s.v * burst.t; ctx.fillStyle = (s.c === 0 ? 'rgba(233,120,138,' : s.c === 1 ? 'rgba(143,211,255,' : 'rgba(255,230,160,') + Math.max(0, 1 - burst.t / 2.4) + ')'; ctx.beginPath(); ctx.arc(x, y, 2, 0, TAU); ctx.fill(); });
      }
      // words
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (state !== 'done') {
        ctx.font = '600 13px -apple-system,sans-serif'; ctx.fillStyle = 'rgba(233,120,138,.85)'; ctx.fillText(nm.a.name.toUpperCase(), P.a.x, P.a.y + P.a.r * 1.9); ctx.fillStyle = 'rgba(143,211,255,.85)'; ctx.fillText(nm.b.name.toUpperCase(), P.b.x, P.b.y + P.b.r * 1.9);
        ctx.font = 'italic 17px Georgia,serif'; ctx.fillStyle = synced ? '#F2C879' : 'rgba(237,232,220,.85)';
        var line = msg || (state === 'wait' ? 'Each of you, put a thumb on your light and hold.' : both ? 'Keep holding. Breathe. Feel them draw together.' : 'Hold your light. Both of you.');
        wrapText(line, W / 2, H * 0.17, W - 50, 24);
        if (both && !synced) { ctx.fillStyle = 'rgba(162,169,190,.7)'; ctx.font = '13px -apple-system,sans-serif'; ctx.fillText('drawing together  ' + Math.round(Math.max(0, 1 - dd / Math.PI) * 100) + '%', W / 2, H * 0.84); }
      }
      if (synced && state === 'sync') { ctx.fillStyle = 'rgba(242,200,121,' + (0.5 + 0.5 * Math.sin(t * 4)) + ')'; ctx.font = '600 15px -apple-system,sans-serif'; ctx.fillText('LET GO TOGETHER', W / 2, H * 0.84); }
    }
    function mod1(x) { return x - Math.floor(x); }
    function wrapText(txt, x, y, mw, lh) { var w = txt.split(' '), line = '', yy = y; w.forEach(function (word) { var tst = line ? line + ' ' + word : word; if (ctx.measureText(tst).width > mw && line) { ctx.fillText(line, x, yy); line = word; yy += lh; } else line = tst; }); ctx.fillText(line, x, yy); }

    api.status('Hold your light'); reset(); stop = K.loop(frame);
    return { stop: function () { if (stop) stop(); }, resize: lay, peek: function () { return { frame: frame, s: function () { return { state: state, synced: synced, bothT: bothT, ph: ph, held: held }; }, setHeld: function (a, b) { held.a = a; held.b = b; if (a && b && state === 'wait') state = 'hold'; }, release: function (seat, ms) { held[seat] = false; rel[seat] = ms; } }; } };
  }

  root.CoupleHeartbeat = { id: 'heartbeat', title: 'Heartbeat', blurb: 'Hold, drift together, let go on the same beat.', music: null, make: make };
})(window);
