/* Couple Games — Memory Cards (Duel room), rebuilt. Flip two cards; a match is yours and you go again, a miss goes face down and it is the other one's turn.
   Take turns: eight seconds per try; matches in a row build a streak (the second in a row is worth 2, the third 3); each of you gets one Sparkle, which shows every hidden card for a second and keeps your turn. Most points wins.
   Together: one team against the clock (a match adds two seconds back, one Sparkle costs five); the only score is whether you cleared the table. Three table sizes, cards with foil edges on a felt table. */
(function (root) {
  'use strict';
  var K = root.CoupleKit;
  var SYM = ['🌹', '🌙', '🔥', '🌴', '🐚', '🕯️', '🎻', '🚲', '🍰', '🍓', '🦋', '🌻', '🧸', '🎈', '🍷', '⛵', '☕', '🎲'];
  var SZ = { s: { n: 8, cols: 4, t: 70, l: 'A small table', d: 'Eight pairs.' }, m: { n: 10, cols: 4, t: 90, l: 'A medium table', d: 'Ten pairs.' }, l: { n: 15, cols: 5, t: 150, l: 'A big table', d: 'Fifteen pairs. Pay attention.' } };
  var TURN = 8;
  var BACK = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44'><path d='M22 6l3.4 9.6L35 19l-9.6 3.4L22 32l-3.4-9.6L9 19l9.6-3.4z' fill='none' stroke='%23f2c879' stroke-opacity='.55' stroke-width='1.4'/><circle cx='22' cy='19' r='2' fill='%23f2c879' fill-opacity='.7'/></svg>\")";

  K.css('memory',
    '.mc{position:absolute;inset:0;display:flex;flex-direction:column;padding:.6rem .7rem calc(var(--bot) + .8rem);gap:.6rem;background:radial-gradient(ellipse at 50% 38%,#1f5a4a 0%,#143c36 55%,#0b2422 100%)}' +
    '.mc:before{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(255,255,255,.018) 0 2px,transparent 2px 4px);mix-blend-mode:overlay}' +
    '.mc-hud{display:flex;gap:.5rem;align-items:center;justify-content:space-between;flex:none;position:relative}' +
    '.mc-p{display:flex;align-items:center;gap:.5rem;min-width:0;flex:1;padding:.4rem .7rem;border-radius:999px;background:rgba(14,17,32,.85);border:1.5px solid rgba(255,255,255,.14);font-size:.92rem;transition:all .25s}' +
    '.mc-p.a.on{border-color:var(--rose);box-shadow:0 0 14px rgba(233,120,138,.55)}.mc-p.b.on{border-color:var(--sky);box-shadow:0 0 14px rgba(143,211,255,.55)}' +
    '.mc-p b{font-family:var(--serif);font-weight:normal;font-size:1.15rem;color:var(--gold);margin-left:auto}' +
    '.mc-sp{flex:none;display:inline-flex;align-items:center;justify-content:center;width:1.9rem;height:1.9rem;border-radius:50%;background:rgba(242,200,121,.18);border:1.5px solid rgba(242,200,121,.7);font-size:.95rem;cursor:pointer;touch-action:manipulation}.mc-sp.used{opacity:.25;filter:grayscale(1)}' +
    '.mc-tm{flex:none;height:7px;border-radius:4px;background:rgba(0,0,0,.35);overflow:hidden;position:relative}.mc-tm i{display:block;height:100%;background:var(--gold);transition:width .12s linear}.mc-tm.a i{background:var(--rose)}.mc-tm.b i{background:var(--sky)}.mc-tm.low i{background:#ff6b6b}' +
    '.mc-g{flex:1;min-height:0;display:grid;gap:.45rem;align-content:center;position:relative}' +
    '.mc-c{position:relative;perspective:600px;min-height:0;cursor:pointer;touch-action:manipulation}' +
    '.mc-i{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .42s cubic-bezier(.3,1.2,.4,1)}.mc-c.up .mc-i{transform:rotateY(180deg)}' +
    '.mc-f,.mc-k{position:absolute;inset:0;border-radius:12px;display:flex;align-items:center;justify-content:center;backface-visibility:hidden;-webkit-backface-visibility:hidden}' +
    '.mc-k{background:' + BACK + ',repeating-linear-gradient(45deg,#2c3678 0 7px,#252d68 7px 14px);background-position:center;border:2px solid #f2c879;box-shadow:0 4px 9px rgba(0,0,0,.5),inset 0 0 0 3px #1c2352,inset 0 0 0 4px rgba(242,200,121,.4)}' +
    '.mc-f{transform:rotateY(180deg);background:linear-gradient(160deg,#fbf5e6,#e6dcc2);font-size:clamp(1.6rem,9vw,2.6rem);box-shadow:0 4px 9px rgba(0,0,0,.5),inset 0 0 0 3px #fbf5e6,inset 0 0 0 4.5px #c9a257;border:1px solid #b8923f}' +
    '.mc-f s{text-decoration:none;position:absolute;font-size:.3em;line-height:1;opacity:.75}.mc-f s.t{top:9%;left:10%}.mc-f s.b{bottom:9%;right:10%;transform:rotate(180deg)}' +
    '.mc-c.hit .mc-f{background:linear-gradient(160deg,#fff4cc,#f2c879);box-shadow:0 0 18px rgba(242,200,121,.9),inset 0 0 0 3px #fff4cc,inset 0 0 0 4.5px #c9a257;animation:mcHit .6s ease-out}@keyframes mcHit{0%{transform:rotateY(180deg) scale(1)}50%{transform:rotateY(180deg) scale(1.14)}100%{transform:rotateY(180deg) scale(1)}}' +
    '.mc-c.hit.a .mc-f{box-shadow:0 0 16px rgba(233,120,138,.95),inset 0 0 0 3px #fff4cc,inset 0 0 0 4.5px #e9788a}.mc-c.hit.b .mc-f{box-shadow:0 0 16px rgba(143,211,255,.95),inset 0 0 0 3px #fff4cc,inset 0 0 0 4.5px #8fd3ff}' +
    '.mc-c.gone{transition:opacity .6s,transform .6s}.mc-c.gone{opacity:.42;transform:scale(.93)}' +
    '.mc-ban{position:absolute;left:0;right:0;top:34%;text-align:center;font-family:var(--serif);font-size:1.7rem;color:#fff4cc;text-shadow:0 2px 12px rgba(0,0,0,.8);pointer-events:none;z-index:30;animation:mcBan 1.1s ease-out forwards}@keyframes mcBan{0%{opacity:0;transform:translateY(14px) scale(.8)}20%{opacity:1;transform:translateY(0) scale(1.08)}100%{opacity:0;transform:translateY(-26px)}}' +
    '@keyframes mcRain{from{transform:translateY(-10vh) rotate(0)}to{transform:translateY(110vh) rotate(360deg)}}.mc-rain{position:absolute;top:0;pointer-events:none;z-index:40;animation:mcRain var(--d) linear forwards;font-size:var(--s)}');

  function make(host, api) {
    var nm = api.names, mode = null, size = null, st = null, ui = null, tm = null, tos = [];

    function later(fn, ms) { var id = setTimeout(function () { tos = tos.filter(function (x) { return x !== id; }); fn(); }, ms); tos.push(id); return id; }
    function clear() { if (tm) clearInterval(tm); tm = null; tos.forEach(clearTimeout); tos = []; }
    function begin() { if (api.faceSeat) api.faceSeat(null); host.innerHTML = ''; clear(); var last = K.get('mc.mode', null);
      K.picker(host, { title: 'Memory Cards', sub: 'Flip pairs. Two ways to play.', opts: [{ id: 'turns', title: 'Take turns' + (last === 'turns' ? '  ·  last time' : ''), sub: 'Eight seconds a try, streaks score more, one Sparkle each. Most points wins.' }, { id: 'together', title: 'Together' + (last === 'together' ? '  ·  last time' : ''), sub: 'One team, one clock. Clear the whole table.' }] }, function (id) { mode = id; K.set('mc.mode', id); sizes(); }); }
    function sizes() { host.innerHTML = ''; K.picker(host, { title: 'How big a table?', opts: Object.keys(SZ).map(function (k) { return { id: k, title: SZ[k].l, sub: SZ[k].d + (mode === 'together' ? ' ' + SZ[k].t + ' seconds.' : '') }; }) }, function (k) { size = k; start(); }); }
    function start() {
      clear(); host.innerHTML = ''; var z = SZ[size], pool = K.shuffle(SYM.slice()).slice(0, z.n), deck = K.shuffle(pool.concat(pool));
      st = { deck: deck, up: [], done: {}, turn: Math.random() < 0.5 ? 'a' : 'b', score: { a: 0, b: 0 }, streak: 0, flips: 0, busy: false, peeking: false, left: z.t, tleft: TURN, over: false, spark: { a: 1, b: 1, t: 1 } };
      var box = K.el('div', 'mc'), hud = K.el('div', 'mc-hud'), grid = K.el('div', 'mc-g'); ui = { box: box, hud: hud, grid: grid, cards: [], p: {} };
      if (mode === 'turns') ['a', 'b'].forEach(function (s) { var p = K.el('div', 'mc-p ' + s, '<span class="dot ' + s + '"></span>' + nm[s].name + '<b>0</b><span class="mc-sp" aria-label="Sparkle">✨</span>'); p.querySelector('.mc-sp').addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); sparkle(s); }); ui.p[s] = p; hud.appendChild(p); });
      else { var p = K.el('div', 'mc-p', '<span class="dot a"></span><span class="dot b"></span> Together<b id="mcf">0 flips</b><span class="mc-sp" aria-label="Sparkle">✨</span>'); p.querySelector('.mc-sp').addEventListener('pointerdown', function (e) { e.preventDefault(); sparkle('t'); }); ui.p.t = p; hud.appendChild(p); }
      box.appendChild(hud); var tb = K.el('div', 'mc-tm', '<i style="width:100%"></i>'); ui.tb = tb; box.appendChild(tb);
      var cols = z.cols, rows = Math.ceil(deck.length / cols); grid.style.gridTemplateColumns = 'repeat(' + cols + ',1fr)'; grid.style.gridTemplateRows = 'repeat(' + rows + ',minmax(0,' + (cols === 5 ? 84 : 98) + 'px))';
      deck.forEach(function (s, i) { var c = K.el('div', 'mc-c', '<div class="mc-i"><div class="mc-k"></div><div class="mc-f"><s class="t">' + s + '</s>' + s + '<s class="b">' + s + '</s></div></div>'); c.addEventListener('pointerdown', function (e) { e.preventDefault(); flip(i); }); ui.cards.push(c); grid.appendChild(c); });
      box.appendChild(grid); host.appendChild(box); paint();
      tm = setInterval(function () { tick(0.1); }, 100);
    }
    function tick(dt) {
      if (!st || st.over) return; var z = SZ[size];
      if (mode === 'together') { if (st.peeking) return; st.left -= dt; ui.tb.classList.toggle('low', st.left < 10); ui.tb.firstChild.style.width = Math.max(0, st.left / z.t * 100) + '%'; if (st.left <= 0) end(false); return; }
      if (st.busy || st.peeking) return; st.tleft -= dt; ui.tb.className = 'mc-tm ' + st.turn + (st.tleft < 2.5 ? ' low' : ''); ui.tb.firstChild.style.width = Math.max(0, st.tleft / TURN * 100) + '%';
      if (st.tleft <= 0) { st.up.forEach(function (k) { ui.cards[k].classList.remove('up'); }); st.up = []; pass(); }
    }
    function pass() { st.streak = 0; st.turn = st.turn === 'a' ? 'b' : 'a'; st.tleft = TURN; K.blip(240, 0.1, 'triangle', 0.8); banner(nm[st.turn].name + '’s turn'); paint(); }
    function banner(t) { var b = K.el('div', 'mc-ban', t); ui.box.appendChild(b); later(function () { b.remove(); }, 1150); }
    function paint() {
      if (api.faceSeat) api.faceSeat(mode === 'turns' && !st.over ? st.turn : null);
      if (mode === 'turns') { ['a', 'b'].forEach(function (s) { ui.p[s].classList.toggle('on', st.turn === s && !st.over); ui.p[s].querySelector('b').textContent = st.score[s]; ui.p[s].querySelector('.mc-sp').classList.toggle('used', !st.spark[s]); }); ui.tb.className = 'mc-tm ' + st.turn; api.status(st.over ? '' : nm[st.turn].name + '’s turn'); }
      else { var f = host.querySelector('#mcf'); if (f) f.textContent = st.flips + ' flips'; ui.p.t.querySelector('.mc-sp').classList.toggle('used', !st.spark.t); api.status(Object.keys(st.done).length / 2 + ' of ' + SZ[size].n + ' pairs'); }
    }
    function sparkle(who) {
      if (!st || st.over || st.busy || st.peeking || !st.spark[who]) return; if (mode === 'turns' && (who !== st.turn || st.up.length)) return; if (mode === 'together' && st.up.length) return;
      st.spark[who] = 0; st.peeking = true; if (mode === 'together') st.left = Math.max(1, st.left - 5); K.chime([880, 1174.66, 1318.5], 0.07, 'sine');
      var hid = []; ui.cards.forEach(function (c, i) { if (!st.done[i]) { hid.push(i); c.classList.add('up'); } });
      banner('✨ Look!'); paint();
      later(function () { hid.forEach(function (i) { ui.cards[i].classList.remove('up'); }); st.peeking = false; if (mode === 'turns') st.tleft = TURN; paint(); }, 1300);
    }
    function flip(i) {
      if (st.over || st.busy || st.peeking || st.done[i] || st.up.indexOf(i) >= 0) return; st.up.push(i); ui.cards[i].classList.add('up'); K.tick(0.8); st.flips++;
      if (st.up.length < 2) { paint(); return; }
      st.busy = true; var a = st.up[0], b = st.up[1], hit = st.deck[a] === st.deck[b];
      later(function () {
        if (hit) {
          st.done[a] = st.done[b] = 1; st.streak++; var seat = st.turn;
          [a, b].forEach(function (k) { ui.cards[k].classList.add('hit'); if (mode === 'turns') ui.cards[k].classList.add(seat); });
          if (mode === 'turns') { st.score[seat] += st.streak; st.tleft = TURN; if (st.streak > 1) banner('Streak ×' + st.streak + '!'); } else st.left = Math.min(SZ[size].t, st.left + 2);
          K.chime(st.streak > 1 ? [587.33, 880, 1174.66] : [587.33, 880], 0.08, 'triangle'); later(function () { [a, b].forEach(function (k) { ui.cards[k].classList.add('gone'); }); }, 900);
        } else { ui.cards[a].classList.remove('up'); ui.cards[b].classList.remove('up'); st.streak = 0; if (mode === 'turns') { st.turn = st.turn === 'a' ? 'b' : 'a'; st.tleft = TURN; banner(nm[st.turn].name + '’s turn'); } K.blip(240, 0.1, 'triangle', 0.8); }
        st.up = []; st.busy = false; paint(); if (Object.keys(st.done).length === st.deck.length) end(true);
      }, hit ? 500 : 950);
    }
    function rain() { var box = ui.box; for (var i = 0; i < 26; i++) { var e = K.el('div', 'mc-rain', SYM[K.ri(0, SYM.length - 1)]); e.style.left = K.rand(0, 94) + '%'; e.style.setProperty('--d', K.rand(2.2, 4.2) + 's'); e.style.setProperty('--s', K.rand(22, 44) + 'px'); e.style.animationDelay = K.rand(0, 1.4) + 's'; box.appendChild(e); } }
    function end(won) {
      st.over = true; if (tm) clearInterval(tm); tm = null; paint(); K.bump('played'); if (won) { rain(); K.chime([392, 523.25, 659.25, 783.99, 1046.5], 0.14, 'sine'); }
      var again = start;
      if (mode === 'turns') { var a = st.score.a, b = st.score.b, w = a > b ? 'a' : b > a ? 'b' : null;
        later(function () { K.card(host, { title: w ? nm[w].name + ' wins!' : 'A perfect tie', sub: nm.a.name + ' ' + a + ' points, ' + nm.b.name + ' ' + b + '. ' + (w ? 'Good memory.' : 'You remember exactly as much as each other, which is rather sweet.'), color: w ? (w === 'a' ? '#E9788A' : '#8FD3FF') : '#F2C879',
          buttons: [w ? { label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, again); } } : { label: 'Play again', pri: 1, fn: again }, { label: w ? 'Play again' : 'Another size', fn: w ? again : sizes }, { label: 'Home', quiet: 1, fn: api.close }] }); }, 1600); }
      else { var n = SZ[size].n, stars = st.flips <= n * 2.6 ? 3 : st.flips <= n * 3.8 ? 2 : 1;
        later(function () { K.card(host, won ? { title: 'Table cleared!', sub: st.flips + ' flips with ' + Math.max(0, Math.round(st.left)) + ' seconds spare. You remember the same things.', stars: stars, color: '#F2C879', buttons: [{ label: 'Play again', pri: 1, fn: again }, { label: 'Another size', fn: sizes }, { label: 'Home', quiet: 1, fn: api.close }] } : { title: 'So close', sub: 'The clock won this time, with ' + (n - Object.keys(st.done).length / 2) + ' pairs still hidden. Again?', color: '#8FD3FF', buttons: [{ label: 'Try again', pri: 1, fn: again }, { label: 'A smaller table', fn: sizes }, { label: 'Home', quiet: 1, fn: api.close }] }); }, won ? 1600 : 300); }
    }
    begin();
    return { stop: clear, peek: function () { return { st: function () { return st; }, flip: flip, start: start, sparkle: sparkle, tick: tick, setMode: function (m, s) { mode = m; size = s; } }; } };
  }

  root.CoupleMemory = { id: 'memory', title: 'Memory Cards', blurb: 'Flip pairs, or beat the clock together.', music: null, make: make,
    how: ['Flip two cards. A match stays up and you go again; a miss goes face down and it is the other one’s turn.', '<b>Take turns:</b> eight seconds a try. Matches in a row build a streak, worth 2, then 3. Tap your ✨ once to see every hidden card for a second.', '<b>Together:</b> one clock for both of you. Each match gives two seconds back.'] };
})(window);
