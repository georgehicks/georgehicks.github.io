/* Couple Games — Memory Cards (Duel room). Flip two cards; a match is yours and you go again, a miss goes face down and it is the other one's turn. Or play Together: one team against the clock, and the only
   score is whether you cleared the table. Three table sizes. Matched cards glow gold; the end rains the symbols down the screen. */
(function (root) {
  'use strict';
  var K = root.CoupleKit;
  var SYM = ['🌹', '🌙', '🔥', '🌴', '🐚', '🕯️', '🎻', '🚲', '🍰', '🍓', '🦋', '🌻', '🧸', '🎈', '🍷', '⛵', '☕', '🎲'];
  var SZ = { s: { n: 8, cols: 4, t: 70, l: 'A small table', d: 'Eight pairs.' }, m: { n: 10, cols: 4, t: 90, l: 'A medium table', d: 'Ten pairs.' }, l: { n: 15, cols: 5, t: 150, l: 'A big table', d: 'Fifteen pairs. Pay attention.' } };

  K.css('memory',
    '.mc{position:absolute;inset:0;display:flex;flex-direction:column;padding:.6rem .7rem calc(var(--bot) + .8rem);gap:.6rem}' +
    '.mc-hud{display:flex;gap:.5rem;align-items:center;justify-content:space-between;flex:none}' +
    '.mc-p{display:flex;align-items:center;gap:.5rem;min-width:0;flex:1;padding:.4rem .7rem;border-radius:999px;background:rgba(23,27,46,.9);border:1.5px solid rgba(255,255,255,.12);font-size:.92rem;transition:all .25s}' +
    '.mc-p.a.on{border-color:var(--rose);box-shadow:0 0 14px rgba(233,120,138,.45)}.mc-p.b.on{border-color:var(--sky);box-shadow:0 0 14px rgba(143,211,255,.45)}' +
    '.mc-p b{font-family:var(--serif);font-weight:normal;font-size:1.15rem;color:var(--gold);margin-left:auto}' +
    '.mc-tm{flex:none;height:6px;border-radius:3px;background:#1f2440;overflow:hidden}.mc-tm i{display:block;height:100%;background:var(--gold);transition:width .25s linear}' +
    '.mc-g{flex:1;min-height:0;display:grid;gap:.45rem;align-content:center}' +
    '.mc-c{position:relative;perspective:600px;min-height:0;cursor:pointer;touch-action:manipulation}' +
    '.mc-i{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .42s cubic-bezier(.3,1.2,.4,1)}.mc-c.up .mc-i{transform:rotateY(180deg)}' +
    '.mc-f,.mc-k{position:absolute;inset:0;border-radius:12px;display:flex;align-items:center;justify-content:center;backface-visibility:hidden;-webkit-backface-visibility:hidden}' +
    '.mc-k{background:repeating-linear-gradient(45deg,#2a3170 0 6px,#232a62 6px 12px);border:2px solid #4a55a8;box-shadow:0 3px 8px rgba(0,0,0,.4)}.mc-k:after{content:"";width:34%;aspect-ratio:1;border-radius:50%;border:2px solid rgba(242,200,121,.6)}' +
    '.mc-f{transform:rotateY(180deg);background:linear-gradient(160deg,#f6efe0,#e2d8c0);font-size:clamp(1.6rem,9vw,2.6rem);box-shadow:0 3px 8px rgba(0,0,0,.4)}' +
    '.mc-c.hit .mc-f{background:linear-gradient(160deg,#fff1c0,#f2c879);box-shadow:0 0 18px rgba(242,200,121,.9);animation:mcHit .6s ease-out}@keyframes mcHit{0%{transform:rotateY(180deg) scale(1)}50%{transform:rotateY(180deg) scale(1.12)}100%{transform:rotateY(180deg) scale(1)}}' +
    '.mc-c.hit.a .mc-f{box-shadow:0 0 16px rgba(233,120,138,.95)}.mc-c.hit.b .mc-f{box-shadow:0 0 16px rgba(143,211,255,.95)}' +
    '@keyframes mcRain{from{transform:translateY(-10vh) rotate(0)}to{transform:translateY(110vh) rotate(360deg)}}.mc-rain{position:absolute;top:0;pointer-events:none;z-index:40;animation:mcRain var(--d) linear forwards;font-size:var(--s)}');

  function make(host, api) {
    var nm = api.names, mode = null, size = null, st = null, ui = null, tm = null;

    function begin() { host.innerHTML = ''; clear(); var last = K.get('mc.mode', null);
      K.picker(host, { title: 'Memory Cards', sub: 'Flip pairs. Two ways to play.', opts: [{ id: 'turns', title: 'Take turns' + (last === 'turns' ? '  ·  last time' : ''), sub: 'A match is yours and you go again. Most pairs wins.' }, { id: 'together', title: 'Together' + (last === 'together' ? '  ·  last time' : ''), sub: 'One team, one clock. Clear the whole table.' }] }, function (id) { mode = id; K.set('mc.mode', id); sizes(); }); }
    function sizes() { host.innerHTML = ''; K.picker(host, { title: 'How big a table?', opts: Object.keys(SZ).map(function (k) { return { id: k, title: SZ[k].l, sub: SZ[k].d + (mode === 'together' ? ' ' + SZ[k].t + ' seconds.' : '') }; }) }, function (k) { size = k; start(); }); }
    function clear() { if (tm) clearInterval(tm); tm = null; }
    function start() {
      clear(); host.innerHTML = ''; var z = SZ[size], pool = K.shuffle(SYM.slice()).slice(0, z.n), deck = K.shuffle(pool.concat(pool));
      st = { deck: deck, up: [], done: {}, turn: Math.random() < 0.5 ? 'a' : 'b', score: { a: 0, b: 0 }, flips: 0, busy: false, left: z.t, over: false, owner: {} };
      var box = K.el('div', 'mc'), hud = K.el('div', 'mc-hud'), grid = K.el('div', 'mc-g'); ui = { box: box, hud: hud, grid: grid, cards: [], p: {} };
      if (mode === 'turns') ['a', 'b'].forEach(function (s) { var p = K.el('div', 'mc-p ' + s, '<span class="dot ' + s + '"></span>' + nm[s].name + '<b>0</b>'); ui.p[s] = p; hud.appendChild(p); });
      else { var p = K.el('div', 'mc-p', '<span class="dot a"></span><span class="dot b"></span> Together<b id="mcf">0 flips</b>'); ui.p.t = p; hud.appendChild(p); box.appendChild(hud); var tb = K.el('div', 'mc-tm', '<i style="width:100%"></i>'); ui.tb = tb; box.appendChild(tb); }
      if (mode === 'turns') box.appendChild(hud);
      var cols = z.cols, rows = Math.ceil(deck.length / cols); grid.style.gridTemplateColumns = 'repeat(' + cols + ',1fr)'; grid.style.gridTemplateRows = 'repeat(' + rows + ',minmax(0,' + (cols === 5 ? 84 : 98) + 'px))';
      deck.forEach(function (s, i) { var c = K.el('div', 'mc-c', '<div class="mc-i"><div class="mc-k"></div><div class="mc-f">' + s + '</div></div>'); c.addEventListener('pointerdown', function (e) { e.preventDefault(); flip(i); }); ui.cards.push(c); grid.appendChild(c); });
      box.appendChild(grid); host.appendChild(box); paint();
      if (mode === 'together') tm = setInterval(function () { if (st.over) return; st.left--; ui.tb.firstChild.style.width = Math.max(0, st.left / z.t * 100) + '%'; if (st.left <= 0) end(false); }, 1000);
    }
    function paint() { if (mode === 'turns') { ['a', 'b'].forEach(function (s) { ui.p[s].classList.toggle('on', st.turn === s && !st.over); ui.p[s].querySelector('b').textContent = st.score[s]; }); api.status(st.over ? '' : nm[st.turn].name + '’s turn'); } else { var f = host.querySelector('#mcf'); if (f) f.textContent = st.flips + ' flips'; api.status(Object.keys(st.done).length / 2 + ' of ' + SZ[size].n + ' pairs'); } }
    function flip(i) {
      if (st.over || st.busy || st.done[i] || st.up.indexOf(i) >= 0) return; st.up.push(i); ui.cards[i].classList.add('up'); K.tick(0.8); st.flips++;
      if (st.up.length < 2) { paint(); return; }
      st.busy = true; var a = st.up[0], b = st.up[1], hit = st.deck[a] === st.deck[b];
      setTimeout(function () {
        if (hit) { st.done[a] = st.done[b] = 1; [a, b].forEach(function (k) { ui.cards[k].classList.add('hit', st.turn); }); if (mode === 'turns') st.score[st.turn]++; K.chime([587.33, 880], 0.08, 'triangle'); }
        else { ui.cards[a].classList.remove('up'); ui.cards[b].classList.remove('up'); if (mode === 'turns') st.turn = st.turn === 'a' ? 'b' : 'a'; K.blip(240, 0.1, 'triangle', 0.8); }
        st.up = []; st.busy = false; paint(); if (Object.keys(st.done).length === st.deck.length) end(true);
      }, hit ? 500 : 950);
    }
    function rain() { var box = ui.box; for (var i = 0; i < 26; i++) { var e = K.el('div', 'mc-rain', SYM[K.ri(0, SYM.length - 1)]); e.style.left = K.rand(0, 94) + '%'; e.style.setProperty('--d', K.rand(2.2, 4.2) + 's'); e.style.setProperty('--s', K.rand(22, 44) + 'px'); e.style.animationDelay = K.rand(0, 1.4) + 's'; box.appendChild(e); } }
    function end(won) {
      st.over = true; clear(); paint(); K.bump('played'); if (won) { rain(); K.chime([392, 523.25, 659.25, 783.99, 1046.5], 0.14, 'sine'); }
      var again = start;
      if (mode === 'turns') { var a = st.score.a, b = st.score.b, w = a > b ? 'a' : b > a ? 'b' : null;
        setTimeout(function () { K.card(host, { title: w ? nm[w].name + ' wins!' : 'A perfect tie', sub: nm.a.name + ' ' + a + ' pairs, ' + nm.b.name + ' ' + b + '. ' + (w ? 'Good memory.' : 'You remember exactly as much as each other, which is rather sweet.'), color: w ? (w === 'a' ? '#E9788A' : '#8FD3FF') : '#F2C879',
          buttons: [w ? { label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, again); } } : { label: 'Play again', pri: 1, fn: again }, { label: w ? 'Play again' : 'Another size', fn: w ? again : sizes }, { label: 'Home', quiet: 1, fn: api.close }] }); }, 1600); }
      else { var n = SZ[size].n, stars = st.flips <= n * 2.6 ? 3 : st.flips <= n * 3.8 ? 2 : 1;
        setTimeout(function () { K.card(host, won ? { title: 'Table cleared!', sub: st.flips + ' flips with ' + st.left + ' seconds spare. You remember the same things.', stars: stars, color: '#F2C879', buttons: [{ label: 'Play again', pri: 1, fn: again }, { label: 'Another size', fn: sizes }, { label: 'Home', quiet: 1, fn: api.close }] } : { title: 'So close', sub: 'The clock won this time, with ' + (n - Object.keys(st.done).length / 2) + ' pairs still hidden. Again?', color: '#8FD3FF', buttons: [{ label: 'Try again', pri: 1, fn: again }, { label: 'A smaller table', fn: sizes }, { label: 'Home', quiet: 1, fn: api.close }] }); }, won ? 1600 : 300); }
    }
    begin();
    return { stop: clear, peek: function () { return { st: function () { return st; }, flip: flip, start: start, setMode: function (m, s) { mode = m; size = s; } }; } };
  }

  root.CoupleMemory = { id: 'memory', title: 'Memory Cards', blurb: 'Flip pairs, or beat the clock together.', music: null, make: make };
})(window);
