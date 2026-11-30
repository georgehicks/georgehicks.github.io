/* Couple Games — Mind Meld. Six prompts. For each, one of you (the subject) picks their real answer and the other guesses it, both in secret on their own half
   of the screen, then both are revealed together. Score is the pair's: how often you read each other. A miss is where the talking starts.
   Layouts: "across" (phone flat between you; the top half is turned to face the person opposite) or "beside" (phone upright, a half each). */
(function (root) {
  'use strict';
  var K = root.CoupleKit, ROUNDS = 6;
  var WHY = ['Tell them the story behind your pick.', 'When did you last do that? Tell them.', 'What would have made the guess right?', 'Tell them what you almost picked.', 'Say what the other option was missing.'];

  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function fmt(t, name, you) {
    return cap(t.replace(/\{S’s\}/g, you ? 'your' : name + '’s').replace(/\{S\}/g, you ? 'you' : name).replace(/\{their\}/g, you ? 'your' : 'their').replace(/\{they\}/g, you ? 'you' : 'they').replace(/\{is\}/g, you ? 'are' : 'is').replace(/\{has\}/g, you ? 'have' : 'has')
      .replace(/\{does\}/g, you ? 'do' : 'does').replace(/\{es\}/g, you ? '' : 'es').replace(/\{s\}/g, you ? '' : 's'));
  }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  K.css('mindmeld',
    '.mm{position:absolute;inset:0;display:flex}.mm.across{flex-direction:column}.mm.beside{flex-direction:row}' +
    '.mm-h{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:.55rem;padding:.7rem .8rem;position:relative;overflow:hidden;transition:background .5s}' +
    '.mm-h.a{background:linear-gradient(180deg,rgba(233,120,138,.1),rgba(233,120,138,.03))}.mm-h.b{background:linear-gradient(180deg,rgba(143,211,255,.1),rgba(143,211,255,.03))}' +
    '.mm.across .mm-h.a{transform:rotate(180deg)}' +
    '.mm-h.glow{background:radial-gradient(circle at 50% 60%,rgba(242,200,121,.28),rgba(242,200,121,.04))}' +
    '.mm-hd{font-size:.78rem;letter-spacing:.06em;text-transform:uppercase;font-weight:600}.mm-h.a .mm-hd{color:var(--rose)}.mm-h.b .mm-hd{color:var(--sky)}' +
    '.mm-q{font-family:var(--serif);font-size:1.08rem;line-height:1.3;color:var(--ink)}.mm.beside .mm-q{font-size:1rem}' +
    '.mm-o{display:grid;grid-template-columns:1fr 1fr;gap:.4rem;flex:none}.mm.beside .mm-o{grid-template-columns:1fr}' +
    '.mm-o button{min-height:46px;padding:.35rem .55rem;border-radius:12px;border:1px solid var(--border);background:var(--surface);color:var(--ink);font-size:.9rem;line-height:1.2;text-align:center}' +
    '.mm-o button:active{background:var(--surface-2)}.mm-o button.sel{border-color:var(--gold);background:var(--surface-2);box-shadow:0 0 0 1px var(--gold) inset}' +
    '.mm-lk{min-height:46px;border-radius:13px;border:none;background:linear-gradient(180deg,#f6d38e,#e8b85c);color:#241a06;font-weight:600;font-size:1rem}.mm-lk:disabled{opacity:.35}' +
    '.mm-wait{text-align:center;color:var(--ink-muted);font-family:var(--serif);font-style:italic;padding:.6rem 0;font-size:1rem}' +
    '.mm-rv{display:flex;flex-direction:column;gap:.5rem;flex:1;justify-content:center;text-align:center}' +
    '.mm-v{font-family:var(--serif);font-size:1.5rem}.mm-v.hit{color:var(--gold);animation:mmHit .8s ease-out}.mm-v.miss{color:var(--ink)}' +
    '@keyframes mmHit{0%{transform:scale(.7);opacity:0}60%{transform:scale(1.12)}100%{transform:none;opacity:1}}' +
    '.mm-l{font-size:.95rem;line-height:1.35;color:var(--ink-muted)}.mm-l b{font-weight:normal;color:var(--ink)}.mm-l .dot{margin-right:.35em}' +
    '.mm-flip{animation:mmFlip .5s ease-out}@keyframes mmFlip{from{opacity:0;transform:rotateX(70deg)}to{opacity:1;transform:none}}' +
    '.mm-w{font-size:.85rem;color:var(--ink-muted);font-style:italic;font-family:var(--serif)}' +
    '.mm-nx{min-height:46px;border-radius:13px;border:1px solid var(--border);background:var(--surface);color:var(--ink);font-size:1rem}.mm-nx:active{background:var(--surface-2)}' +
    '.mm-mid{flex:none;display:flex;align-items:center;justify-content:center;gap:.32rem;background:#0A0C18;border:solid rgba(242,200,121,.25);border-width:1px 0}' +
    '.mm.across .mm-mid{height:22px}.mm.beside .mm-mid{width:20px;flex-direction:column;border-width:0 1px}' +
    '.mm-mid i{width:7px;height:7px;border-radius:50%;background:#2B3252}.mm-mid i.hit{background:var(--gold);box-shadow:0 0 6px var(--gold)}.mm-mid i.miss{background:#7A83A6}.mm-mid i.now{outline:1.5px solid var(--ink);outline-offset:1.5px}' +
    '.mm-fx{position:absolute;inset:0;z-index:20;pointer-events:none}');

  K.css('mindmeld-art',
    '.mm{background:#0b0d1c}.mm-h{background-image:radial-gradient(circle at 18% 18%,rgba(255,255,255,.05),transparent 42%)}' +
    '.mm-h:before{content:"";position:absolute;left:50%;top:50%;width:240px;height:150px;margin:-75px 0 0 -120px;background:radial-gradient(circle at 36% 50%,rgba(233,120,138,.13) 0 38%,transparent 39%),radial-gradient(circle at 64% 50%,rgba(143,211,255,.13) 0 38%,transparent 39%);pointer-events:none;opacity:.5}' +
    '.mm-h>*:not(.mm-fx){position:relative}' +
    '.mm-q{padding:.7rem .85rem;border-radius:16px;background:linear-gradient(160deg,rgba(255,255,255,.075),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.08);box-shadow:0 6px 18px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.08);text-shadow:0 1px 2px rgba(0,0,0,.4)}' +
    '.mm-h.a .mm-q{border-left:3px solid var(--rose)}.mm-h.b .mm-q{border-left:3px solid var(--sky)}' +
    '.mm-o{counter-reset:o}.mm-o button{counter-increment:o;position:relative;padding-left:2.2rem;text-align:left;border-radius:14px;background:linear-gradient(180deg,rgba(255,255,255,.075),rgba(255,255,255,.03));transition:transform .15s,box-shadow .2s}' +
    '.mm-o button:before{content:counter(o,upper-alpha);position:absolute;left:.45rem;top:50%;width:1.3rem;height:1.3rem;margin-top:-.65rem;border-radius:50%;background:rgba(255,255,255,.1);font-size:.7rem;line-height:1.3rem;text-align:center;color:var(--ink-muted);font-weight:600}' +
    '.mm-h.a .mm-o button.sel{border-color:var(--rose)}.mm-h.b .mm-o button.sel{border-color:var(--sky)}.mm-o button.sel{transform:translateY(-1px);box-shadow:0 4px 14px rgba(242,200,121,.22)}.mm-o button.sel:before{background:var(--gold);color:#241a06}' +
    '@media (max-height:620px){.mm-h{padding:.4rem .65rem;gap:.35rem}.mm-q{padding:.45rem .65rem;font-size:.95rem}.mm-o button{min-height:36px;font-size:.8rem}.mm-lk{min-height:38px}.mm-hd{font-size:.68rem}}' +
    '.mm-lk{box-shadow:0 4px 14px rgba(232,184,92,.35)}.mm-mid{background:linear-gradient(90deg,transparent,#14172d 15%,#14172d 85%,transparent);box-shadow:0 0 14px rgba(242,200,121,.15)}');

  function make(host, api) {
    var nm = api.names, C = root.CoupleContent.MIND, layout = null, st = null, ui = null, stopFx = null;

    function begin() {
      var last = K.get('mm.layout', null);
      K.picker(host, { title: 'Mind Meld', sub: 'Guess each other in secret, then reveal together.', opts: [
        { id: 'across', title: 'Across' + (last === 'across' ? '  ·  last time' : ''), sub: 'Phone flat between you. The top half is turned to face the other person.' },
        { id: 'beside', title: 'Side by side' + (last === 'beside' ? '  ·  last time' : ''), sub: 'Phone upright. One half each, left and right.' }] }, function (id) { layout = id; K.set('mm.layout', id); start(); });
    }

    function deck() {
      var seen = K.get('mm.seen', []), set = {}; seen.forEach(function (h) { set[h] = 1; });
      var fresh = C.filter(function (c) { return !set[K.hash(c.q)]; });
      if (fresh.length < ROUNDS) { seen = []; fresh = C.slice(); }
      var d = K.shuffle(fresh).slice(0, ROUNDS); d.forEach(function (c) { seen.push(K.hash(c.q)); }); K.set('mm.seen', seen.slice(-300)); return d;
    }
    function start() {
      if (stopFx) { stopFx(); stopFx = null; }
      st = { deck: deck(), i: 0, score: 0, subj: Math.random() < 0.5 ? 'a' : 'b', res: [], picks: { a: null, b: null }, lock: { a: false, b: false }, phase: 'pick' };
      host.innerHTML = ''; build(); round();
    }
    function build() {
      var box = K.el('div', 'mm ' + layout), mid = K.el('div', 'mm-mid'); ui = { box: box, mid: mid, h: {} };
      ['a', 'b'].forEach(function (s) { var h = K.el('div', 'mm-h ' + s); ui.h[s] = h; });
      box.appendChild(ui.h.a); box.appendChild(mid); box.appendChild(ui.h.b); host.appendChild(box);
    }
    function dots() { var h = ''; for (var i = 0; i < ROUNDS; i++) h += '<i class="' + (st.res[i] === 1 ? 'hit' : st.res[i] === 0 ? 'miss' : '') + (i === st.i && st.phase !== 'done' ? ' now' : '') + '"></i>'; ui.mid.innerHTML = h; }

    function round() {
      st.subj = st.i === 0 ? st.subj : (st.subj === 'a' ? 'b' : 'a'); st.picks = { a: null, b: null }; st.lock = { a: false, b: false }; st.phase = 'pick';
      var c = st.deck[st.i]; api.status('Round ' + (st.i + 1) + ' of ' + ROUNDS); dots(); api.flagItem({ g: 'Mind Meld', t: c.q, n: 'Options: ' + c.o.join(' / ') });
      ['a', 'b'].forEach(function (s) {
        var h = ui.h[s], isSub = s === st.subj, other = s === 'a' ? 'b' : 'a', subjName = nm[st.subj].name;
        h.classList.remove('glow'); h.innerHTML = '';
        h.appendChild(K.el('div', 'mm-hd', esc(nm[s].name) + (isSub ? ' · pick your real answer' : ' · guess ' + esc(subjName) + '’s answer')));
        h.appendChild(K.el('div', 'mm-q', esc(fmt(c.q, subjName, isSub))));
        var og = K.el('div', 'mm-o'), lk = K.btn('mm-lk', 'Lock it in', function () { lock(s); }); lk.disabled = true;
        c.o.forEach(function (o, k) { var b = K.btn('', esc(o), function () { if (st.lock[s]) return; st.picks[s] = k; [].forEach.call(og.children, function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); lk.disabled = false; K.tick(0.7); }); og.appendChild(b); });
        h.appendChild(og); h.appendChild(lk); h._og = og; h._lk = lk;
      });
    }
    function lock(s) {
      if (st.lock[s] || st.picks[s] == null) return; st.lock[s] = true; var h = ui.h[s]; K.chime([440, 554.37], 0.08, 'triangle');
      h._og.style.display = 'none'; h._lk.style.display = 'none'; h.appendChild(K.el('div', 'mm-wait', st.lock[s === 'a' ? 'b' : 'a'] ? 'Both locked…' : 'Locked in. Waiting for ' + esc(nm[s === 'a' ? 'b' : 'a'].name) + '…'));
      var o = ui.h[s === 'a' ? 'b' : 'a']; if (st.lock[s === 'a' ? 'b' : 'a'] && o.querySelector('.mm-wait')) o.querySelector('.mm-wait').textContent = 'Both locked…';
      if (st.lock.a && st.lock.b) setTimeout(reveal, 750);
    }
    function reveal() {
      var c = st.deck[st.i], subj = st.subj, gues = subj === 'a' ? 'b' : 'a', hit = st.picks[subj] === st.picks[gues]; st.phase = 'rev'; st.res[st.i] = hit ? 1 : 0; if (hit) st.score++; dots();
      var last = st.i === ROUNDS - 1, why = WHY[K.ri(0, WHY.length - 1)];
      ['a', 'b'].forEach(function (s) {
        var h = ui.h[s]; h.innerHTML = ''; if (hit) h.classList.add('glow');
        var rv = K.el('div', 'mm-rv mm-flip');
        rv.innerHTML = '<div class="mm-v ' + (hit ? 'hit' : 'miss') + '">' + (hit ? 'Meld. One mind.' : 'Not quite.') + '</div>' +
          '<div class="mm-l"><span class="dot ' + nm[subj].cls + '"></span>' + esc(nm[subj].name) + ' picked <b>' + esc(c.o[st.picks[subj]]) + '</b></div>' +
          '<div class="mm-l"><span class="dot ' + nm[gues].cls + '"></span>' + esc(nm[gues].name) + ' guessed <b>' + esc(c.o[st.picks[gues]]) + '</b></div>' +
          '<div class="mm-w">' + (hit ? 'Read each other like a book.' : esc(why)) + '</div>';
        h.appendChild(rv); h.appendChild(K.btn('mm-nx', last ? 'See how you did' : 'Next', next));
      });
      if (hit) K.chime([523.25, 659.25, 783.99], 0.1, 'sine'); else K.blip(300, 0.18, 'triangle', 1.2);
    }
    function next() { if (st.phase !== 'rev') return; st.i++; if (st.i >= ROUNDS) finish(); else round(); }

    function finish() {
      st.phase = 'done'; api.flagItem(null); dots(); K.bump('played'); var n = st.score, rt = n / ROUNDS, line = rt >= 0.9 ? 'Practically one mind.' : rt >= 0.7 ? 'You know each other well.' : rt >= 0.4 ? 'Plenty to learn, which is the fun part.' : 'A very good night to get curious.';
      api.status(n + ' of ' + ROUNDS + ' read');
      stopFx = meld(host, n / ROUNDS, nm); K.chime([392, 523.25, 659.25, 783.99, 1046.5], 0.16, 'sine');
      K.card(host, { title: n + ' of ' + ROUNDS, sub: line + ' The misses are where the good talking is.', color: '#F2C879', delay: 2.6, stars: rt >= 0.8 ? 3 : rt >= 0.5 ? 2 : 1,
        buttons: [{ label: 'Play again', pri: 1, fn: start }, { label: 'Change seating', fn: function () { host.innerHTML = ''; begin(); } }, { label: 'Home', quiet: 1, fn: api.close }] });
    }

    begin();
    return { stop: function () { if (stopFx) stopFx(); }, peek: function () { return { st: function () { return st; }, ui: function () { return ui; } }; } };
  }

  // Own celebration: a rose orb and a sky orb drift together and fuse into one gold light; the more you read each other, the bigger the bloom.
  function meld(host, k, nm) {
    var cv = document.createElement('canvas'); cv.className = 'mm-fx'; host.appendChild(cv); var r = host.getBoundingClientRect(), d = Math.min(2, root.devicePixelRatio || 1), W = r.width, H = r.height;
    cv.width = W * d; cv.height = H * d; cv.style.width = W + 'px'; cv.style.height = H + 'px'; var g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    var t0 = 0, sp = []; for (var i = 0; i < 24 + Math.round(k * 60); i++) sp.push({ a: Math.random() * 6.283, v: 40 + Math.random() * 160, r: 1 + Math.random() * 2.6, c: i % 3 });
    var stop = K.loop(function (dt, t) {
      if (!t0) t0 = t; var e = t - t0, m = Math.min(1, e / 1.7), ease = m * m * (3 - 2 * m); g.clearRect(0, 0, W, H);
      var cx = W / 2, cy = H / 2, off = (1 - ease) * W * 0.3, R = 34 + ease * 16;
      function orb(x, col) { var gr = g.createRadialGradient(x, cy, 2, x, cy, R * 2.4); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, cy, R * 2.4, 0, 6.283); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x, cy, R * 0.5, 0, 6.283); g.fill(); }
      g.globalCompositeOperation = 'lighter'; orb(cx - off, 'rgba(233,120,138,.9)'); orb(cx + off, 'rgba(143,211,255,.9)');
      if (e > 1.7) { var f = e - 1.7, br = (60 + k * 120) * (1 - Math.exp(-f * 2.4)), al = Math.max(0, 1 - f / 2.2);
        var gr = g.createRadialGradient(cx, cy, 4, cx, cy, br); gr.addColorStop(0, 'rgba(255,236,170,' + al + ')'); gr.addColorStop(0.5, 'rgba(242,200,121,' + al * 0.5 + ')'); gr.addColorStop(1, 'rgba(242,200,121,0)'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, br, 0, 6.283); g.fill();
        sp.forEach(function (s) { var x = cx + Math.cos(s.a) * s.v * f * (0.6 + k), y = cy + Math.sin(s.a) * s.v * f * (0.6 + k); g.fillStyle = s.c === 0 ? 'rgba(233,120,138,' + al + ')' : s.c === 1 ? 'rgba(143,211,255,' + al + ')' : 'rgba(255,230,160,' + al + ')'; g.beginPath(); g.arc(x, y, s.r, 0, 6.283); g.fill(); }); }
      g.globalCompositeOperation = 'source-over'; if (e > 4.6) { stop(); cv.remove(); }
    });
    return function () { stop(); cv.remove(); };
  }

  root.CoupleMindMeld = { id: 'mindmeld', title: 'Mind Meld', blurb: 'Guess each other in secret, then reveal together.', music: null, make: make };
})(window);
