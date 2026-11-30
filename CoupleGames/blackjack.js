/* Couple Games — Blackjack (Duel room). The two of you against the dealer, with chips only (nothing real, nothing kept). Each starts with 200. Bet, play your own hand on your own half (hit, stand, or double),
   the dealer draws to seventeen, and you are paid or not. Eight hands; whoever has more chips at the end wins and may claim a favour. Blackjack pays three to two. Across (the top half faces the other person
   and each half shows the dealer's cards the right way up for the person sitting there) or beside. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, HANDS = 8, START = 200, SUITS = ['♠', '♥', '♦', '♣'], RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  function total(cards) { var t = 0, aces = 0; cards.forEach(function (c) { var r = c.r; if (r === 'A') { aces++; t += 11; } else if (r === 'J' || r === 'Q' || r === 'K') t += 10; else t += +r; }); while (t > 21 && aces) { t -= 10; aces--; } return t; }
  function isBJ(cards) { return cards.length === 2 && total(cards) === 21; }
  function cardHTML(c, hidden) { if (hidden) return '<div class="bj-c bk"></div>'; var red = c.s === '♥' || c.s === '♦'; return '<div class="bj-c' + (red ? ' rd' : '') + '"><b>' + c.r + '</b><span>' + c.s + '</span></div>'; }

  K.css('blackjack',
    '.bj{position:absolute;inset:0;display:flex;background:radial-gradient(circle at 50% 50%,#12402e,#081a12)}.bj.across{flex-direction:column}.bj.beside{flex-direction:row}' +
    '.bj-h{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:.55rem;padding:.6rem .8rem;position:relative}.bj.across .bj-h.a{transform:rotate(180deg)}.bj.across .bj-h.a{border-bottom:1px solid rgba(242,200,121,.3)}.bj.beside .bj-h.a{border-right:1px solid rgba(242,200,121,.3)}' +
    '.bj-hd{display:flex;justify-content:space-between;align-items:baseline;font-size:.78rem;letter-spacing:.06em;text-transform:uppercase;font-weight:600}.bj-h.a .bj-hd{color:#f4a0ae}.bj-h.b .bj-hd{color:var(--sky)}.bj-hd b{font-family:var(--serif);font-weight:normal;font-size:1.15rem;letter-spacing:0;text-transform:none;color:var(--gold)}' +
    '.bj-row{display:flex;gap:.3rem;align-items:center;min-height:62px;flex-wrap:wrap}.bj-l{font-size:.66rem;letter-spacing:.1em;text-transform:uppercase;color:rgba(237,232,220,.55);width:100%;margin-bottom:-.2rem}' +
    '.bj-c{width:42px;height:60px;border-radius:7px;background:#faf4e6;color:#1b1b24;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:var(--serif);box-shadow:0 2px 6px rgba(0,0,0,.5);animation:bjDeal .3s ease-out;line-height:1}' +
    '.bj-c b{font-size:1.15rem}.bj-c span{font-size:1.1rem}.bj-c.rd{color:#c2283c}.bj-c.bk{background:repeating-linear-gradient(45deg,#2a3170 0 5px,#232a62 5px 10px);border:2px solid #4a55a8}' +
    '@keyframes bjDeal{from{opacity:0;transform:translateY(-20px) rotate(-8deg)}to{opacity:1;transform:none}}' +
    '.bj-t{font-family:var(--serif);font-size:1.1rem;color:var(--ink);margin-left:.3rem}' +
    '.bj-ch{display:flex;gap:.4rem;flex-wrap:wrap;align-items:center}.bj-ch button,.bj-ac button{min-height:44px;border-radius:12px;border:1px solid var(--border);background:var(--surface);color:var(--ink);font-size:.95rem;padding:0 .9rem;flex:1}' +
    '.bj-ch button.chip{flex:none;width:52px;height:52px;border-radius:50%;border:3px dashed var(--gold);background:#20262e;font-weight:600;color:var(--gold)}.bj-ch button:disabled,.bj-ac button:disabled{opacity:.3}' +
    '.bj-ac{display:flex;gap:.4rem}.bj-ac button.pri{border:none;background:linear-gradient(180deg,#f6d38e,#e8b85c);color:#241a06;font-weight:600}' +
    '.bj-res{font-family:var(--serif);font-size:1.35rem;text-align:center}.bj-res.w{color:#9BE8B5}.bj-res.l{color:#f4a0ae}.bj-res.p{color:var(--gold)}.bj-bet{font-size:.95rem;color:var(--ink-muted)}' +
    '@keyframes bjRain{from{transform:translateY(-10vh) rotate(0)}to{transform:translateY(110vh) rotate(540deg)}}.bj-rain{position:absolute;top:0;pointer-events:none;z-index:40;animation:bjRain var(--d) linear forwards;font-size:var(--s)}');

  function make(host, api) {
    var nm = api.names, layout = null, st = null, ui = null, shoe = [];
    function newShoe() { shoe = []; for (var d = 0; d < 6; d++) SUITS.forEach(function (s) { RANKS.forEach(function (r) { shoe.push({ r: r, s: s }); }); }); K.shuffle(shoe); }
    function draw() { if (shoe.length < 30) newShoe(); return shoe.pop(); }

    function begin() { host.innerHTML = ''; var last = K.get('bj.layout', null);
      K.picker(host, { title: 'Blackjack', sub: 'The two of you against the dealer. Chips only.', opts: [{ id: 'across', title: 'Across' + (last === 'across' ? '  ·  last time' : ''), sub: 'Phone flat between you. Each half is turned to face you.' }, { id: 'beside', title: 'Side by side' + (last === 'beside' ? '  ·  last time' : ''), sub: 'Phone upright. One half each.' }] }, function (id) { layout = id; K.set('bj.layout', id); start(); }); }
    function start() {
      host.innerHTML = ''; newShoe(); st = { chips: { a: START, b: START }, hand: 0, phase: 'bet', bet: { a: 0, b: 0 }, ready: { a: false, b: false }, cards: { a: [], b: [] }, dealer: [], done: { a: false, b: false }, dbl: { a: false, b: false }, res: {}, over: false };
      var box = K.el('div', 'bj ' + layout); ui = { box: box, h: {} }; ['a', 'b'].forEach(function (s) { ui.h[s] = K.el('div', 'bj-h ' + s); box.appendChild(ui.h[s]); }); host.appendChild(box); nextHand();
    }
    function nextHand() {
      if (st.hand >= HANDS || st.chips.a < 10 || st.chips.b < 10) { end(); return; } st.hand++; st.phase = 'bet'; st.bet = { a: 0, b: 0 }; st.ready = { a: false, b: false }; st.cards = { a: [], b: [] }; st.dealer = []; st.done = { a: false, b: false }; st.dbl = { a: false, b: false }; st.res = {}; api.status('Hand ' + st.hand + ' of ' + HANDS); render();
    }
    function addBet(s, v) { if (st.phase !== 'bet' || st.ready[s]) return; if (st.bet[s] + v > st.chips[s]) { K.blip(180, 0.1, 'square', 0.8); return; } st.bet[s] += v; K.tick(0.9); render(); }
    function ready(s) { if (st.phase !== 'bet' || st.ready[s] || st.bet[s] < 10) return; st.ready[s] = true; K.chime([440, 554.37], 0.08, 'triangle'); render(); if (st.ready.a && st.ready.b) deal(); }
    function deal() {
      st.phase = 'play'; ['a', 'b'].forEach(function (s) { st.cards[s] = [draw(), draw()]; st.done[s] = isBJ(st.cards[s]); }); st.dealer = [draw(), draw()]; K.noise(0.12, 2000, 6000, 0.4); render(); if (st.done.a && st.done.b) dealerPlay();
    }
    function hit(s) { if (st.phase !== 'play' || st.done[s]) return; st.cards[s].push(draw()); K.tick(1); if (total(st.cards[s]) >= 21) st.done[s] = true; render(); if (st.done.a && st.done.b) setTimeout(dealerPlay, 500); }
    function stand(s) { if (st.phase !== 'play' || st.done[s]) return; st.done[s] = true; render(); if (st.done.a && st.done.b) setTimeout(dealerPlay, 500); }
    function dbl(s) { if (st.phase !== 'play' || st.done[s] || st.cards[s].length !== 2 || st.chips[s] < st.bet[s] * 2) return; st.bet[s] *= 2; st.dbl[s] = true; st.cards[s].push(draw()); st.done[s] = true; K.thump(0.5, 140); render(); if (st.done.a && st.done.b) setTimeout(dealerPlay, 600); }
    function dealerPlay() {
      st.phase = 'dealer'; render(); var go = function () { var anyLive = ['a', 'b'].some(function (s) { return total(st.cards[s]) <= 21 && !(isBJ(st.cards[s]) && !isBJ(st.dealer)); });
        if (anyLive && total(st.dealer) < 17) { st.dealer.push(draw()); K.tick(1); render(); setTimeout(go, 650); } else settle(); }; setTimeout(go, 650);
    }
    function settle() {
      st.phase = 'result'; var dt = total(st.dealer), dbj = isBJ(st.dealer);
      ['a', 'b'].forEach(function (s) { var pt = total(st.cards[s]), pbj = isBJ(st.cards[s]), b = st.bet[s], d = 0, tx;
        if (pt > 21) { d = -b; tx = ['l', 'Bust']; } else if (pbj && !dbj) { d = Math.round(b * 1.5); tx = ['w', 'Blackjack!']; } else if (dbj && !pbj) { d = -b; tx = ['l', 'Dealer blackjack']; } else if (dt > 21) { d = b; tx = ['w', 'Dealer busts']; } else if (pt > dt) { d = b; tx = ['w', 'You win']; } else if (pt < dt) { d = -b; tx = ['l', 'Dealer wins']; } else { d = 0; tx = ['p', 'Push']; }
        st.chips[s] += d; st.res[s] = { d: d, c: tx[0], t: tx[1] }; });
      var win = ['a', 'b'].some(function (s) { return st.res[s].d > 0; }); K.chime(win ? [523.25, 659.25, 783.99] : [330, 262], 0.12, win ? 'sine' : 'triangle'); render();
    }
    function end() {
      st.over = true; st.phase = 'over'; var a = st.chips.a, b = st.chips.b, w = a > b ? 'a' : b > a ? 'b' : null; K.bump('played'); api.status(a + ' · ' + b); host.querySelector('.bj').appendChild(K.el('div')); coins();
      K.card(host, { title: w ? nm[w].name + ' leaves with more' : 'Dead level', sub: nm.a.name + ' finished on ' + a + ' chips, ' + nm.b.name + ' on ' + b + '. ' + (w ? 'The house is not impressed. Nobody has lost anything real.' : 'Exactly equal, which is hard to do on purpose.'), color: w ? (w === 'a' ? '#E9788A' : '#8FD3FF') : '#F2C879', delay: 1,
        buttons: [w ? { label: 'Claim a favour', pri: 1, fn: function () { K.favour(host, w, nm, start); } } : { label: 'Play again', pri: 1, fn: start }, w ? { label: 'Play again', fn: start } : { label: 'Home', quiet: 1, fn: api.close }, w ? { label: 'Home', quiet: 1, fn: api.close } : null].filter(Boolean) });
    }
    function coins() { var box = ui.box; for (var i = 0; i < 22; i++) { var e = K.el('div', 'bj-rain', '🪙'); e.style.left = K.rand(0, 94) + '%'; e.style.setProperty('--d', K.rand(2, 3.8) + 's'); e.style.setProperty('--s', K.rand(22, 40) + 'px'); e.style.animationDelay = K.rand(0, 1.2) + 's'; box.appendChild(e); } }

    function render() {
      ['a', 'b'].forEach(function (s) {
        var h = ui.h[s], hiddenHole = st.phase === 'play' || st.phase === 'bet'; h.innerHTML = '';
        h.appendChild(K.el('div', 'bj-hd', '<span>' + nm[s].name + '</span><b>' + st.chips[s] + ' chips</b>'));
        if (st.phase !== 'bet') { h.appendChild(K.el('div', 'bj-row', '<div class="bj-l">Dealer ' + (hiddenHole ? '' : '· ' + total(st.dealer)) + '</div>' + st.dealer.map(function (c, i) { return cardHTML(c, hiddenHole && i === 1); }).join(''))); }
        if (st.phase === 'bet') {
          h.appendChild(K.el('div', 'bj-bet', 'Place your bet'));
          var ch = K.el('div', 'bj-ch'); [10, 25, 50].forEach(function (v) { ch.appendChild(K.btn('chip', v, function () { addBet(s, v); })); }); h.appendChild(ch);
          h.appendChild(K.el('div', 'bj-res p', 'Bet: ' + st.bet[s])); var ac = K.el('div', 'bj-ac'); ac.appendChild(K.btn('', 'Clear', function () { if (!st.ready[s]) { st.bet[s] = 0; render(); } })); var rd = K.btn('pri', st.ready[s] ? 'Ready ✓' : 'Deal me in', function () { ready(s); }); rd.disabled = st.ready[s] || st.bet[s] < 10; ac.appendChild(rd); h.appendChild(ac);
        } else {
          h.appendChild(K.el('div', 'bj-row', '<div class="bj-l">' + esc(nm[s].name) + ' · bet ' + st.bet[s] + (st.dbl[s] ? ' (doubled)' : '') + '</div>' + st.cards[s].map(function (c) { return cardHTML(c); }).join('') + '<span class="bj-t">' + total(st.cards[s]) + (isBJ(st.cards[s]) ? ' · blackjack' : total(st.cards[s]) > 21 ? ' · bust' : '') + '</span>'));
          if (st.phase === 'play') { var ac2 = K.el('div', 'bj-ac'); if (st.done[s]) ac2.appendChild(K.el('div', 'bj-res p', 'Waiting for ' + esc(nm[s === 'a' ? 'b' : 'a'].name) + '…')); else { ac2.appendChild(K.btn('pri', 'Hit', function () { hit(s); })); ac2.appendChild(K.btn('', 'Stand', function () { stand(s); })); var db = K.btn('', 'Double', function () { dbl(s); }); db.disabled = st.cards[s].length !== 2 || st.chips[s] < st.bet[s] * 2; ac2.appendChild(db); } h.appendChild(ac2); }
          else if (st.phase === 'dealer') h.appendChild(K.el('div', 'bj-res p', 'Dealer plays…'));
          else if (st.phase === 'result') { var r = st.res[s]; h.appendChild(K.el('div', 'bj-res ' + r.c, r.t + (r.d ? ' · ' + (r.d > 0 ? '+' : '') + r.d : ''))); h.appendChild(K.btn('btn', st.hand >= HANDS ? 'See the result' : 'Next hand', nextHand)); }
        }
      });
    }
    function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    begin();
    return { stop: function () {}, peek: function () { return { st: function () { return st; }, addBet: addBet, ready: ready, hit: hit, stand: stand, dbl: dbl, next: nextHand, start: function (l) { layout = l; start(); }, total: total, push: function (s, cards) { st.cards[s] = cards; }, setDealer: function (c) { st.dealer = c; } }; } };
  }

  root.CoupleBlackjack = { id: 'blackjack', title: 'Blackjack', blurb: 'Two of you against the dealer, chips only.', music: null, make: make };
})(window);
