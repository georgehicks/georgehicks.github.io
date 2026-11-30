/* Couple Games — Stage. The phone is only the director; the acting is all yours. A scene comes up with a part for each of you. Hold your half of the screen to read yours while the other looks away
   (it disappears the moment you let go), tap Ready, and after a 3-2-1 you have sixty seconds to play it while the screen sits under a spotlight. Halfway, the Director's Note drops in and you
   have to keep going with it. "Cut!" ends the scene with applause. Nothing is scored. Encore swaps the parts. Layouts as the other two-sided games: across (the top half faces the other person) or beside. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, LEN = 60, NOTE_AT = 30;
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  K.css('stage',
    '.sx{position:absolute;inset:0;display:flex;background:#090a14}.sx canvas{position:absolute;inset:0;z-index:0}.sx.across{flex-direction:column}.sx.beside{flex-direction:row}' +
    '.sx-h{position:relative;z-index:1;flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.6rem;padding:.8rem 1.1rem;text-align:center}.sx.across .sx-h.a{transform:rotate(180deg)}' +
    '.sx-g{font-size:.74rem;letter-spacing:.14em;text-transform:uppercase;color:var(--gold)}.sx-t{font-family:var(--serif);font-size:1.55rem;line-height:1.2;color:var(--ink)}' +
    '.sx-w{font-family:var(--serif);font-style:italic;color:var(--ink-muted);line-height:1.4}' +
    '.sx-hold{width:100%;max-width:340px;min-height:96px;border-radius:18px;border:1.5px dashed;display:flex;align-items:center;justify-content:center;padding:.8rem 1rem;font-size:1rem;color:var(--ink);background:rgba(10,12,24,.55);touch-action:none}' +
    '.sx-h.a .sx-hold{border-color:var(--rose)}.sx-h.b .sx-hold{border-color:var(--sky)}.sx-hold.open{border-style:solid;font-family:var(--serif);font-size:1.12rem;line-height:1.4;background:rgba(10,12,24,.92);text-align:left}' +
    '.sx-hd{font-size:.76rem;letter-spacing:.06em;text-transform:uppercase;font-weight:600}.sx-h.a .sx-hd{color:var(--rose)}.sx-h.b .sx-hd{color:var(--sky)}' +
    '.sx-go{min-height:48px;padding:0 1.6rem;border-radius:14px;border:none;background:linear-gradient(180deg,#f6d38e,#e8b85c);color:#241a06;font-weight:600;font-size:1.02rem}.sx-go:disabled{opacity:.3}' +
    '.sx-cd{font-family:var(--serif);font-size:5rem;color:var(--gold);line-height:1;animation:sxPop .9s ease-out}@keyframes sxPop{from{transform:scale(1.6);opacity:0}to{transform:none;opacity:1}}' +
    '.sx-note{font-family:var(--serif);font-size:1.3rem;line-height:1.35;color:var(--gold);animation:sxNote .6s ease-out}@keyframes sxNote{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}' +
    '.sx-nl{font-size:.74rem;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-muted)}' +
    '.sx-fx{position:absolute;inset:0;z-index:20;pointer-events:none}');

  K.css('stage-art',
    '.sx{background:radial-gradient(ellipse at 50% 0%,#2a2144 0%,#12101f 55%,#07070e 100%)}' +
    '.sx-h:before{content:"";position:absolute;left:0;right:0;top:0;bottom:0;background:linear-gradient(180deg,rgba(255,226,160,.11),transparent 72%);clip-path:polygon(38% 0,62% 0,100% 100%,0 100%);pointer-events:none}' +
    '.sx-h:after{content:"";position:absolute;left:0;right:0;bottom:0;height:20px;background:repeating-linear-gradient(90deg,#3a2616 0 28px,#2b1b0f 28px 30px);opacity:.7;pointer-events:none}' +
    '.sx-g{padding:.28rem .95rem;border:1px solid rgba(242,200,121,.4);border-radius:999px;background:rgba(242,200,121,.08)}' +
    '.sx-t{text-shadow:0 0 18px rgba(242,200,121,.35),0 2px 4px rgba(0,0,0,.5)}' +
    '@media (max-height:620px){.sx-h{gap:.35rem;padding:.4rem .9rem}.sx-t{font-size:1.2rem}.sx-hold{min-height:70px;padding:.5rem .8rem}.sx-go{min-height:40px}.sx-cd{font-size:3.6rem}}' +
    '.sx-hold{background:linear-gradient(160deg,rgba(255,244,220,.07),rgba(10,12,24,.6));box-shadow:0 8px 24px rgba(0,0,0,.35)}' +
    '.sx-hold.open{background:linear-gradient(160deg,#f6ecd6,#e7dbbd);color:#2a2116;border-color:#b08a3c;box-shadow:0 10px 28px rgba(0,0,0,.5),inset 0 0 0 4px rgba(176,138,60,.2)}');

  function make(host, api) {
    var nm = api.names, S = root.CoupleContent.STAGE, NOTES = root.CoupleContent.STAGE_NOTES, layout = null, st = null, ui = null, cvs = null, stopLoop = null, tm = null, stopFx = null;

    function begin() { teardown(); host.innerHTML = ''; var last = K.get('sx.layout', null);
      K.picker(host, { title: 'Stage', sub: 'The phone is the director. You do the acting.', opts: [
        { id: 'across', title: 'Across' + (last === 'across' ? '  ·  last time' : ''), sub: 'Phone flat on the table between you. The top half is turned to face the other person.' },
        { id: 'beside', title: 'Side by side' + (last === 'beside' ? '  ·  last time' : ''), sub: 'Phone upright, propped up. One half each.' }] }, function (id) { layout = id; K.set('sx.layout', id); scene(false); }); }
    function teardown() { api.flagItem(null); if (tm) clearInterval(tm); tm = null; if (stopLoop) stopLoop(); stopLoop = null; if (stopFx) stopFx(); stopFx = null; }
    function pickScene() {
      var seen = K.get('sx.seen', []), set = {}; seen.forEach(function (h) { set[h] = 1; }); var fresh = S.filter(function (x) { return !set[K.hash(x.t)]; }); if (!fresh.length) { seen = []; fresh = S.slice(); }
      var x = fresh[K.ri(0, fresh.length - 1)]; seen.push(K.hash(x.t)); K.set('sx.seen', seen.slice(-100)); return x;
    }
    function scene(encore) {
      teardown(); host.innerHTML = '';
      if (!encore || !st) st = { sc: pickScene(), swap: Math.random() < 0.5 }; else st.swap = !st.swap;
      st.read = { a: false, b: false }; st.ready = { a: false, b: false }; st.phase = 'read'; st.t = LEN; st.note = NOTES[K.ri(0, NOTES.length - 1)]; st.noted = false;
      var box = K.el('div', 'sx ' + layout); ui = { box: box, h: {} }; host.appendChild(box); cvs = K.canvas(box);
      ['a', 'b'].forEach(function (s) { var h = K.el('div', 'sx-h ' + s); ui.h[s] = h; box.appendChild(h); }); reading(); api.status(st.sc.g + ': ' + st.sc.t); api.flagItem({ g: 'Stage', t: st.sc.t, n: 'Genre: ' + st.sc.g + ' | Part A: ' + st.sc.a + ' | Part B: ' + st.sc.b }); stopLoop = K.loop(draw);
    }
    function part(s) { var role = (s === 'a') !== st.swap ? 'a' : 'b'; return st.sc[role]; }
    function reading() {
      ['a', 'b'].forEach(function (s) {
        var h = ui.h[s]; h.innerHTML = ''; h.appendChild(K.el('div', 'sx-g', esc(st.sc.g))); h.appendChild(K.el('div', 'sx-t', esc(st.sc.t)));
        var hold = K.el('div', 'sx-hold', 'Hold here to read your part, ' + esc(nm[s].name) + '.<br>Don’t let them see.'), go = K.btn('sx-go', 'Ready', function () { st.ready[s] = true; go.disabled = true; go.textContent = 'Ready ✓'; K.chime([440, 554.37], 0.08, 'triangle'); if (st.ready.a && st.ready.b) countdown(); }); go.disabled = true;
        var t0 = 0, open = function () { if (st.phase !== 'read') return; hold.classList.add('open'); hold.innerHTML = esc(part(s)); t0 = performance.now(); }, close = function () { if (st.phase !== 'read') return; hold.classList.remove('open'); hold.innerHTML = 'Hold here to read your part, ' + esc(nm[s].name) + '.<br>Don’t let them see.'; if (t0 && performance.now() - t0 > 1500) { st.read[s] = true; go.disabled = st.ready[s]; } t0 = 0; };
        hold.addEventListener('pointerdown', function (e) { e.preventDefault(); try { hold.setPointerCapture(e.pointerId); } catch (x) {} open(); }); hold.addEventListener('pointerup', close); hold.addEventListener('pointercancel', close);
        h.appendChild(hold); h.appendChild(go); h.appendChild(K.el('div', 'sx-w', 'Read it, then both tap Ready.'));
      });
    }
    function countdown() {
      st.phase = 'count'; var n = 3; function show() { ['a', 'b'].forEach(function (s) { ui.h[s].innerHTML = '<div class="sx-g">' + esc(st.sc.t) + '</div><div class="sx-cd">' + (n || 'Action!') + '</div>'; }); K.blip(n ? 440 : 880, 0.18, 'triangle', 1.2); if (n === 0) { setTimeout(play, 700); return; } n--; setTimeout(show, 900); } show();
    }
    function play() {
      st.phase = 'play'; st.t = LEN; ['a', 'b'].forEach(function (s) { ui.h[s].innerHTML = '<div class="sx-g">' + esc(st.sc.t) + '</div><div class="sx-w">Play it. The spotlight is yours.</div>'; });
      tm = setInterval(function () { st.t--; if (st.t === LEN - NOTE_AT && !st.noted) { st.noted = true; ['a', 'b'].forEach(function (s) { ui.h[s].innerHTML = '<div class="sx-nl">Director’s note</div><div class="sx-note">' + esc(st.note) + '</div>'; }); K.chime([523.25, 783.99, 659.25], 0.14, 'triangle'); setTimeout(function () { if (st && st.phase === 'play') ['a', 'b'].forEach(function (s) { ui.h[s].innerHTML = '<div class="sx-nl">Director’s note</div><div class="sx-w">' + esc(st.note) + '</div>'; }); }, 7000); }
        if (st.t <= 0) cut(); }, 1000);
    }
    function cut() {
      clearInterval(tm); tm = null; st.phase = 'cut'; K.bump('played'); api.status('Cut!'); ['a', 'b'].forEach(function (s) { ui.h[s].innerHTML = '<div class="sx-cd">Cut!</div>'; }); K.chime([392, 523.25, 659.25, 783.99, 1046.5], 0.18, 'sine');
      for (var i = 0; i < 16; i++) setTimeout(function () { K.noise(0.22, 1800, 6500, 0.55); }, 300 + i * 190 + Math.random() * 120);
      stopFx = curtains(host);
      K.card(host, { title: 'Bravo!', sub: 'That was “' + st.sc.t + '”. Say one thing you loved about the other one’s performance.', color: '#F2C879', delay: 2.8, buttons: [{ label: 'Encore: swap parts', pri: 1, fn: function () { scene(true); } }, { label: 'A new scene', fn: function () { scene(false); } }, { label: 'Home', quiet: 1, fn: api.close }] });
    }
    // the stage: a warm spotlight cone that sways, dust in the beam, and the time left as a ring in the middle
    function draw(dt, t) {
      var c = cvs, g = c.ctx, W = c.W, H = c.H; g.clearRect(0, 0, W, H); var play = st.phase === 'play' || st.phase === 'count', k = play ? 1 : 0.35;
      var gr = g.createRadialGradient(W / 2, H * 0.55, 10, W / 2, H * 0.55, Math.max(W, H) * 0.8); gr.addColorStop(0, play ? '#2b2036' : '#1a1628'); gr.addColorStop(1, '#07080f'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      var sway = Math.sin(t * 0.7) * 0.05; g.save(); g.translate(W / 2, -10); g.rotate(sway); g.globalCompositeOperation = 'lighter'; var cg = g.createLinearGradient(0, 0, 0, H * 1.1); cg.addColorStop(0, 'rgba(255,225,160,' + 0.34 * k + ')'); cg.addColorStop(1, 'rgba(255,225,160,0)'); g.fillStyle = cg; g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.lineTo(W * 0.55, H * 1.1); g.lineTo(-W * 0.55, H * 1.1); g.closePath(); g.fill(); g.restore(); g.globalCompositeOperation = 'source-over';
      for (var i = 0; i < 26; i++) { var px = W / 2 + Math.sin(t * 0.3 + i * 7.1) * W * 0.35 * ((i % 7) / 7 + 0.2), py = ((t * 12 * (0.3 + (i % 5) * 0.2) + i * 53) % (H + 20)) - 10; g.fillStyle = 'rgba(255,235,190,' + 0.12 * k + ')'; g.beginPath(); g.arc(px, py, 1 + (i % 3) * 0.5, 0, 6.283); g.fill(); }
      if (st.phase === 'play') { var f = st.t / LEN, R = Math.min(W, H) * 0.12, cx = W / 2, cy = H / 2; g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.arc(cx, cy, R, 0, 6.283); g.stroke(); g.strokeStyle = f > 0.2 ? '#F2C879' : '#E9788A'; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + 6.283 * f); g.stroke(); g.fillStyle = 'rgba(237,232,220,.8)'; g.font = '600 ' + Math.round(R * 0.7) + 'px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(st.t, cx, cy + 2); }
    }
    // own celebration: the red curtains swing shut across the spotlight, then part again for the bow
    function curtains(h) {
      var cv = document.createElement('canvas'); cv.className = 'sx-fx'; h.appendChild(cv); var r = h.getBoundingClientRect(), d = Math.min(2, root.devicePixelRatio || 1), W = r.width, H = r.height; cv.width = W * d; cv.height = H * d; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      var g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); var t0 = 0;
      var stop = K.loop(function (dt, t) { if (!t0) t0 = t; var e = t - t0; g.clearRect(0, 0, W, H); var close = e < 1 ? e : e < 2.4 ? 1 : Math.max(0, 1 - (e - 2.4) / 1.2), w = W / 2 * close;
        function curtain(x0, dir) { var gr = g.createLinearGradient(x0, 0, x0 + dir * w, 0); gr.addColorStop(0, '#6a0f1f'); gr.addColorStop(0.5, '#a3182f'); gr.addColorStop(1, '#5a0c1a'); g.fillStyle = gr; if (dir > 0) g.fillRect(x0, 0, w, H); else g.fillRect(x0 - w, 0, w, H); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 2; for (var i = 1; i < 7; i++) { var xx = dir > 0 ? x0 + w * i / 7 : x0 - w * i / 7; g.beginPath(); g.moveTo(xx, 0); g.lineTo(xx + Math.sin(i + t * 2) * 3, H); g.stroke(); } }
        if (close > 0) { curtain(0, 1); curtain(W, -1); } if (e > 3.8) { stop(); cv.remove(); } });
      return function () { stop(); cv.remove(); };
    }
    begin();
    return { stop: teardown, resize: function () { if (cvs) cvs.size(); }, peek: function () { return { st: function () { return st; }, ui: function () { return ui; }, scene: scene, cut: cut, play: play } ; } };
  }

  root.CoupleStage = { id: 'stage', title: 'Stage', blurb: 'The phone is the director. You do the acting.', music: null, make: make };
})(window);
