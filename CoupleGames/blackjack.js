/* Couple Games — Blackjack (Duel room). The two of you against the dealer, with chips only (nothing real, nothing kept). Each starts with 200. Bet, play your own hand on your own half (hit, stand, or double),
   the dealer draws to seventeen, and you are paid or not. Five hands; whoever has more chips at the end wins and may claim a favour. Blackjack pays three to two. The dealer turns the hole card and draws slowly. The fifth and final hand pays double, wins and losses both. Across (the top half faces the other person
   and each half shows the dealer's cards the right way up for the person sitting there) or beside. */
(function (root) {
  'use strict';
  var K = root.CoupleKit, HANDS = 5, START = 200, SUITS = ['♠', '♥', '♦', '♣'], RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  function total(cards) { var t = 0, aces = 0; cards.forEach(function (c) { var r = c.r; if (r === 'A') { aces++; t += 11; } else if (r === 'J' || r === 'Q' || r === 'K') t += 10; else t += +r; }); while (t > 21 && aces) { t -= 10; aces--; } return t; }
  function isBJ(cards) { return cards.length === 2 && total(cards) === 21; }
  function cardHTML(c, hidden) { if (hidden) { c.h2 = 1; return '<div class="bj-c bk' + (c.hs ? '' : ' new') + '"></div>'; } c.h2 = 0; var red = c.s === '♥' || c.s === '♦', fx = c.shown ? '' : c.hs ? ' flip' : ' new', kind = (c.r === 'J' || c.r === 'Q' || c.r === 'K') ? ' fc' : c.r === 'A' ? ' ac' : ''; return '<div class="bj-c' + (red ? ' rd' : '') + kind + fx + '"><i>' + c.r + c.s + '</i><b>' + c.r + '</b><span>' + c.s + '</span><i class="z">' + c.r + c.s + '</i></div>'; }
  function stackHTML(b) { var out = [], cs = [[50, '#2f4f9f'], [25, '#2e8b57'], [10, '#c0392b']]; cs.forEach(function (q) { while (b >= q[0] && out.length < 14) { out.push('<i style="--cc:' + q[1] + '"></i>'); b -= q[0]; } }); return '<div class="bj-stk">' + out.join('') + '</div>'; }

  K.css('blackjack',
    '.bj{position:absolute;inset:0;display:flex;background:radial-gradient(ellipse at 50% 50%,#1b6a4a 0%,#12402e 55%,#06150e 100%)}.bj:before{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(45deg,rgba(255,255,255,.02) 0 2px,transparent 2px 5px)}.bj-mid{position:absolute;z-index:5;pointer-events:none;font-size:.6rem;letter-spacing:.16em;text-transform:uppercase;color:rgba(242,200,121,.85);white-space:nowrap}.bj.across .bj-mid{left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;background:linear-gradient(90deg,transparent,rgba(6,21,14,.85) 20%,rgba(6,21,14,.85) 80%,transparent);padding:.18rem 0}.bj.beside .bj-mid{top:0;bottom:0;left:50%;transform:translateX(-50%);writing-mode:vertical-rl;background:linear-gradient(180deg,transparent,rgba(6,21,14,.85) 20%,rgba(6,21,14,.85) 80%,transparent);padding:0 .18rem}.bj.across{flex-direction:column}.bj.beside{flex-direction:row}' +
    '.bj-h{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:.55rem;padding:.6rem .8rem;position:relative}.bj.across .bj-h.a{transform:rotate(180deg)}.bj.across .bj-h.a{border-bottom:1px solid rgba(242,200,121,.3)}.bj.beside .bj-h.a{border-right:1px solid rgba(242,200,121,.3)}' +
    '.bj-hd{display:flex;justify-content:space-between;align-items:baseline;font-size:.78rem;letter-spacing:.06em;text-transform:uppercase;font-weight:600}.bj-h.a .bj-hd{color:#f4a0ae}.bj-h.b .bj-hd{color:var(--sky)}.bj-hd b{font-family:var(--serif);font-weight:normal;font-size:1.15rem;letter-spacing:0;text-transform:none;color:var(--gold)}' +
    '.bj-row{display:flex;gap:.3rem;align-items:center;min-height:62px;flex-wrap:wrap}.bj-l{font-size:.66rem;letter-spacing:.1em;text-transform:uppercase;color:rgba(237,232,220,.55);width:100%;margin-bottom:-.2rem}' +
    '.bj-c{position:relative;width:44px;height:62px;border-radius:7px;background:linear-gradient(160deg,#fffaee,#ece2c8);color:#1b1b24;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:var(--serif);box-shadow:0 3px 7px rgba(0,0,0,.55);line-height:1}.bj-c.new{animation:bjDeal .38s cubic-bezier(.2,.9,.3,1)}.bj-c.flip{animation:bjFlip .55s ease-out}.bj-c i{position:absolute;top:3px;left:4px;font-style:normal;font-size:.52rem;opacity:.8}.bj-c i.z{top:auto;left:auto;bottom:3px;right:4px;transform:rotate(180deg)}' +
    '.bj-c b{font-size:1.05rem;margin-top:5px}.bj-c span{font-size:1.1rem}.bj-c.rd{color:#c2283c}.bj-c.bk{background:repeating-linear-gradient(45deg,#2c3678 0 5px,#252d68 5px 10px);border:2px solid #f2c879;box-shadow:0 3px 7px rgba(0,0,0,.55),inset 0 0 0 2px #1c2352}' +
    '@keyframes bjDeal{from{opacity:0;transform:translateY(-34px) rotate(-12deg) scale(.9)}to{opacity:1;transform:none}}@keyframes bjFlip{0%{transform:rotateY(90deg) scale(1.05)}100%{transform:rotateY(0)}}' +
    '.bj-t{font-family:var(--serif);font-size:1.1rem;color:var(--ink);margin-left:.3rem}' +
    '.bj-ch{display:flex;gap:.4rem;flex-wrap:wrap;align-items:center}.bj-ch button,.bj-ac button{min-height:44px;border-radius:12px;border:1px solid var(--border);background:var(--surface);color:var(--ink);font-size:.95rem;padding:0 .9rem;flex:1}' +
    '.bj-ch button.chip{flex:none;width:56px;height:56px;border-radius:50%;border:4px dashed rgba(255,255,255,.85);background:var(--cc);padding:0;color:#fff;font-weight:700;box-shadow:0 3px 6px rgba(0,0,0,.55),inset 0 0 0 3px var(--cc),inset 0 0 0 5px rgba(0,0,0,.25);text-shadow:0 1px 2px rgba(0,0,0,.7)}.bj-ch button.chip:active{transform:translateY(2px) scale(.95)}.bj-bt{display:flex;align-items:center;justify-content:center;gap:.7rem;min-height:46px}.bj-stk{display:flex;flex-direction:column-reverse;width:40px;margin-left:auto}.bj-stk i{display:block;height:14px;margin-top:-8px;border-radius:50%;background:var(--cc);border:2px dashed rgba(255,255,255,.8);box-shadow:0 2px 2px rgba(0,0,0,.55);animation:bjDeal .25s ease-out}.bj-fin{color:var(--gold);font-size:.8rem;letter-spacing:.08em;text-transform:uppercase}.bj-ch button:disabled,.bj-ac button:disabled{opacity:.3}' +
    '.bj-ac{display:flex;gap:.35rem}.bj-ac button{min-width:0;padding:0 .35rem!important;font-size:.9rem!important}.bj-ac button.pri{border:none;background:linear-gradient(180deg,#f6d38e,#e8b85c);color:#241a06;font-weight:600}' +
    '.bj-res{font-family:var(--serif);font-size:1.35rem;text-align:center}.bj-res.w{color:#9BE8B5}.bj-res.l{color:#f4a0ae}.bj-res.p{color:var(--gold)}.bj-bet{font-size:.95rem;color:var(--ink-muted)}' +
    '@keyframes bjRain{from{transform:translateY(-10vh) rotate(0)}to{transform:translateY(110vh) rotate(540deg)}}.bj-rain{position:absolute;top:0;pointer-events:none;z-index:40;animation:bjRain var(--d) linear forwards;font-size:var(--s)}');

  K.css('blackjack-art',
    '.bj{box-sizing:border-box;padding-bottom:var(--bot);box-shadow:inset 0 0 0 9px #4a2d18,inset 0 0 0 11px #1b0f08,inset 0 0 0 12px rgba(242,200,121,.5),inset 0 0 60px rgba(0,0,0,.7)}' +
    '.bj-h{padding:1.25rem 1rem .5rem;gap:.3rem;align-items:stretch;justify-content:center}.bj-h:before{content:"";position:absolute;left:7%;right:7%;top:5%;bottom:5%;border:1.5px solid rgba(242,200,121,.16);border-radius:50% / 22%;pointer-events:none}' +
    '.bj-hd{align-self:center;gap:.9rem;align-items:center;background:rgba(0,0,0,.38);border:1px solid rgba(255,255,255,.12);border-radius:999px;padding:.15rem .5rem .15rem .75rem;font-size:.74rem;letter-spacing:.08em}.bj-hd b{font-size:1.1rem}.bj-hd small{font-size:.7rem;opacity:.7;font-family:var(--sans,sans-serif)}' +
    '.bj-dot{display:inline-block;width:.6rem;height:.6rem;border-radius:50%;margin-right:.45rem;background:currentColor}' +
    '.bj-blk{display:flex;flex-direction:column;align-items:center;gap:.2rem;padding:.2rem .2rem;border-radius:18px;background:radial-gradient(ellipse at 50% 55%,rgba(0,0,0,.22),transparent 72%)}' +
    '.bj-l{width:auto;margin:0;text-align:center;font-size:.68rem;letter-spacing:.14em;color:rgba(242,200,121,.85)}.bj-l b{color:#fff;font-size:.95rem;letter-spacing:0}' +
    '.bj-row{justify-content:center;flex-wrap:nowrap;min-height:76px;gap:0;position:relative;width:100%}' +
    '.bj-c{width:50px;height:72px;border-radius:9px;flex:none;box-shadow:0 4px 10px rgba(0,0,0,.6),inset 0 0 0 1px rgba(0,0,0,.12)}.bj-row .bj-c+.bj-c{margin-left:-14px}.bj-row .bj-c:nth-child(2){transform:rotate(2.5deg) translateY(1px)}.bj-row .bj-c:nth-child(3){transform:rotate(-2deg)}.bj-row .bj-c:nth-child(4){transform:rotate(3deg) translateY(2px)}' +
    '.bj-c b{font-size:1.05rem;margin-top:0;order:1}.bj-c span{font-size:1.5rem;order:2;margin-top:.1rem}.bj-c i{font-size:.66rem;top:4px;left:5px;font-weight:700;line-height:1}.bj-c i.z{bottom:4px;right:5px}' +
    '.bj-c.ac span{font-size:2.1rem}.bj-c.fc{background:linear-gradient(160deg,#fffaee,#efe0bd)}.bj-c.fc:after{content:"";position:absolute;inset:9px 8px;border:1.5px solid currentColor;opacity:.3;border-radius:5px}' +
    '.bj-c.bk{background:radial-gradient(circle at 50% 50%,rgba(242,200,121,.35) 0 14%,transparent 15%),repeating-linear-gradient(45deg,#2c3678 0 5px,#252d68 5px 10px)}.bj-c.bk:after{content:"";position:absolute;inset:6px;border:1.5px solid rgba(242,200,121,.55);border-radius:5px}' +
    '.bj-t{font-family:var(--serif);color:#fff;font-size:.95rem;background:rgba(0,0,0,.45);border:1.5px solid var(--gold);border-radius:999px;padding:.1rem .55rem;margin-left:.55rem;white-space:nowrap}' +
    '@media (max-height:700px){.bj-h{padding-top:1rem;gap:.2rem}.bj-c{width:44px;height:64px}.bj-c b{font-size:.95rem}.bj-c span{font-size:1.3rem}.bj-c.ac span{font-size:1.8rem}.bj-row{min-height:66px}.bj-ac button{min-height:40px}.bj-hd{font-size:.68rem}.bj-ch button.chip{width:48px;height:48px}}' +
    '@media (max-height:600px){.bj-c{width:38px;height:56px}.bj-row{min-height:58px}.bj-l{font-size:.6rem}.bj-ac button{min-height:36px}}' +
    '.bj-stk{margin-left:.7rem}.bj-ac button{min-height:44px;border-radius:999px;font-size:1rem;letter-spacing:.03em;box-shadow:0 3px 8px rgba(0,0,0,.4)}.bj-res{text-shadow:0 2px 8px rgba(0,0,0,.7)}.bj-bet{text-align:center}');

  function make(host, api) {
    var nm = api.names, layout = null, st = null, ui = null, shoe = [];
    function newShoe() { shoe = []; for (var d = 0; d < 6; d++) SUITS.forEach(function (s) { RANKS.forEach(function (r) { shoe.push({ r: r, s: s }); }); }); K.shuffle(shoe); }
    function draw() { if (shoe.length < 30) newShoe(); return shoe.pop(); }

    function begin() { host.innerHTML = ''; var last = K.get('bj.layout', null);
      K.picker(host, { title: 'Blackjack', sub: 'The two of you against the dealer. Chips only.', opts: [{ id: 'across', title: 'Across' + (last === 'across' ? '  ·  last time' : ''), sub: 'Phone flat between you. Each half is turned to face you.' }, { id: 'beside', title: 'Side by side' + (last === 'beside' ? '  ·  last time' : ''), sub: 'Phone upright. One half each.' }] }, function (id) { layout = id; K.set('bj.layout', id); start(); }); }
    function start() {
      host.innerHTML = ''; newShoe(); st = { chips: { a: START, b: START }, hand: 0, phase: 'bet', bet: { a: 0, b: 0 }, ready: { a: false, b: false }, cards: { a: [], b: [] }, dealer: [], done: { a: false, b: false }, dbl: { a: false, b: false }, res: {}, over: false };
      var box = K.el('div', 'bj ' + layout); ui = { box: box, h: {} }; ['a', 'b'].forEach(function (s) { ui.h[s] = K.el('div', 'bj-h ' + s); box.appendChild(ui.h[s]); }); box.appendChild(K.el('div', 'bj-mid', 'Blackjack pays 3 to 2 · Dealer stands on 17')); host.appendChild(box); nextHand();
    }
    function nextHand() {
      if (st.hand >= HANDS || st.chips.a < 10 || st.chips.b < 10) { end(); return; } st.hand++; st.phase = 'bet'; st.bet = { a: 0, b: 0 }; st.ready = { a: false, b: false }; st.cards = { a: [], b: [] }; st.dealer = []; st.done = { a: false, b: false }; st.dbl = { a: false, b: false }; st.res = {}; api.status(st.hand === HANDS ? 'Final hand · pays double' : 'Hand ' + st.hand + ' of ' + HANDS); render();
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
        if (anyLive && total(st.dealer) < 17) { st.dealer.push(draw()); K.tick(1); render(); setTimeout(go, 1000); } else settle(); }; K.thump(0.3, 220); setTimeout(go, 1200);
    }
    function settle() {
      st.phase = 'result'; var dt = total(st.dealer), dbj = isBJ(st.dealer);
      ['a', 'b'].forEach(function (s) { var pt = total(st.cards[s]), pbj = isBJ(st.cards[s]), b = st.bet[s], d = 0, tx;
        if (pt > 21) { d = -b; tx = ['l', 'Bust']; } else if (pbj && !dbj) { d = Math.round(b * 1.5); tx = ['w', 'Blackjack!']; } else if (dbj && !pbj) { d = -b; tx = ['l', 'Dealer blackjack']; } else if (dt > 21) { d = b; tx = ['w', 'Dealer busts']; } else if (pt > dt) { d = b; tx = ['w', 'You win']; } else if (pt < dt) { d = -b; tx = ['l', 'Dealer wins']; } else { d = 0; tx = ['p', 'Push']; }
        if (st.hand === HANDS) d *= 2; d = Math.max(d, -st.chips[s]); st.chips[s] += d; st.res[s] = { d: d, c: tx[0], t: tx[1] }; });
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
        h.appendChild(K.el('div', 'bj-hd', '<span><i class="bj-dot"></i>' + nm[s].name + '</span><b>' + st.chips[s] + '<small> chips</small></b>'));
        if (st.phase !== 'bet') { h.appendChild(K.el('div', 'bj-blk', '<div class="bj-l">Dealer ' + (hiddenHole ? '' : '· <b>' + total(st.dealer) + '</b>') + '</div><div class="bj-row">' + st.dealer.map(function (c, i) { return cardHTML(c, hiddenHole && i === 1); }).join('') + '</div>')); }
        if (st.phase === 'bet') {
          h.appendChild(K.el('div', 'bj-bet', st.hand === HANDS ? '<span class="bj-fin">Final hand · wins and losses count double</span>' : 'Place your bet'));
          var ch = K.el('div', 'bj-ch'); [[10, '#c0392b'], [25, '#2e8b57'], [50, '#2f4f9f']].forEach(function (q) { var cb = K.btn('chip', q[0], function () { addBet(s, q[0]); }); cb.style.setProperty('--cc', q[1]); ch.appendChild(cb); }); h.appendChild(ch);
          h.appendChild(K.el('div', 'bj-bt', '<div class="bj-res p">Bet: ' + st.bet[s] + '</div>' + (st.bet[s] ? stackHTML(st.bet[s]) : ''))); var ac = K.el('div', 'bj-ac'); ac.appendChild(K.btn('', 'Clear', function () { if (!st.ready[s]) { st.bet[s] = 0; render(); } })); var rd = K.btn('pri', st.ready[s] ? 'Ready ✓' : 'Deal me in', function () { ready(s); }); rd.disabled = st.ready[s] || st.bet[s] < 10; ac.appendChild(rd); h.appendChild(ac);
        } else {
          h.appendChild(K.el('div', 'bj-blk', '<div class="bj-l">' + esc(nm[s].name) + ' · bet ' + st.bet[s] + (st.dbl[s] ? ' (doubled)' : '') + '</div><div class="bj-row">' + st.cards[s].map(function (c) { return cardHTML(c); }).join('') + '<span class="bj-t">' + total(st.cards[s]) + (isBJ(st.cards[s]) ? ' · blackjack' : total(st.cards[s]) > 21 ? ' · bust' : '') + '</span>' + stackHTML(st.bet[s]) + '</div>'));
          if (st.phase === 'play') { var ac2 = K.el('div', 'bj-ac'); if (st.done[s]) ac2.appendChild(K.el('div', 'bj-res p', 'Waiting for ' + esc(nm[s === 'a' ? 'b' : 'a'].name) + '…')); else { ac2.appendChild(K.btn('pri', 'Hit', function () { hit(s); })); ac2.appendChild(K.btn('', 'Stand', function () { stand(s); })); var db = K.btn('', 'Double', function () { dbl(s); }); db.disabled = st.cards[s].length !== 2 || st.chips[s] < st.bet[s] * 2; ac2.appendChild(db); } h.appendChild(ac2); }
          else if (st.phase === 'dealer') h.appendChild(K.el('div', 'bj-res p', 'Dealer plays…'));
          else if (st.phase === 'result') { var r = st.res[s]; h.appendChild(K.el('div', 'bj-res ' + r.c, r.t + (r.d ? ' · ' + (r.d > 0 ? '+' : '') + r.d : ''))); h.appendChild(K.btn('btn', st.hand >= HANDS ? 'See the result' : 'Next hand', nextHand)); }
        }
      });
      st.cards.a.concat(st.cards.b, st.dealer).forEach(function (c) { if (c.h2 === 1) c.hs = 1; else if (c.h2 === 0) c.shown = 1; });
    }
    function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    begin();
    return { stop: function () {}, peek: function () { return { st: function () { return st; }, addBet: addBet, ready: ready, hit: hit, stand: stand, dbl: dbl, next: nextHand, start: function (l) { layout = l; start(); }, total: total, push: function (s, cards) { st.cards[s] = cards; }, setDealer: function (c) { st.dealer = c; } }; } };
  }

  root.CoupleBlackjack = { id: 'blackjack', title: 'Blackjack', blurb: 'Two of you against the dealer, chips only.', music: null, make: make,
    how: ['Bet with chips, then play your own half: <b>Hit</b> for another card, <b>Stand</b> to stop, <b>Double</b> to double the bet for exactly one more card.', 'Closest to 21 without going over beats the dealer. Blackjack pays three to two. The dealer draws to 17.', 'Five hands. The last one pays double, win or lose. More chips at the end wins, and the winner can claim a favour.'] };
})(window);
